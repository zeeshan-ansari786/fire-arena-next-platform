"use server";
import {z} from "zod";import {redirect} from "next/navigation";import {headers} from "next/headers";import {revalidatePath} from "next/cache";
import {and,asc,eq,sql} from "drizzle-orm";import {db,hasDatabase} from "@/db";import * as s from "@/db/schema";import {getSession} from "@/lib/auth";import {checkInWindow,isValidGameUid,isValidIgn,modeInfo,parseRoster,scoreBR,teamSizeForMode} from "@/lib/domain";import {createHash,randomBytes} from "node:crypto";
async function requireUser(returnTo="/dashboard"){const session=await getSession(await headers());if(!session?.user)redirect(`/login?returnTo=${encodeURIComponent(returnTo)}`);if((session.user as any).banned)throw new Error("Account restricted");return session.user as any}
function requireDb(){if(!hasDatabase||!db)throw new Error("Database not configured. Local demo is read-only for this action.");return db}
async function notify(tx:any,userId:string,title:string,body:string,href:string,dedupeKey:string){await tx.insert(s.notifications).values({userId,title,body,href,dedupeKey}).onConflictDoNothing()}
async function audit(tx:any,actorId:string,action:string,entityType:string,entityId:string,metadata={}){await tx.insert(s.auditLogs).values({actorId,action,entityType,entityId,metadata})}
export async function registerAction(formData:FormData){const slug=String(formData.get("slug")??"");redirect(`/tournaments/${slug}`)}
export async function joinTournament(formData:FormData){
 const slug=String(formData.get("slug"));const user=await requireUser(`/tournaments/${slug}`);const database=requireDb();
 const back=(code:string):never=>redirect(`/tournaments/${encodeURIComponent(slug)}?error=${code}`);
 const gameUid=String(formData.get("gameUid")??"");const nickname=String(formData.get("nickname")??"");
 if(!isValidGameUid(gameUid))back("invalid-uid");
 if(!isValidIgn(nickname))back("invalid-ign");
 const rosterRaw=parseRoster(String(formData.get("roster")??""))??back("invalid-roster");
 const parsed={gameUid,nickname,idempotencyKey:String(formData.get("idempotencyKey")||randomBytes(12).toString("hex")).slice(0,80)};
 const result=await database.transaction(async tx=>{
  const [t]=await tx.select().from(s.tournaments).where(eq(s.tournaments.slug,slug)).for("update");if(!t)throw new Error("Tournament not found");
  if(!["open","checkin"].includes(t.status))throw new Error("Registration is closed");
  if(t.registrationClosesAt&&new Date()>=t.registrationClosesAt)throw new Error("Registration is closed");
  if(new Date()>=t.startsAt)throw new Error("Registration is closed — match has started");
  const mi=modeInfo(t.mode);if(!mi.teamSize)throw new Error("Tournament mode unavailable — contact organizer");
  const need=mi.teamSize;
  if(rosterRaw.length!==need-1)back("invalid-roster-count");
  const roster=[{uid:parsed.gameUid,nickname:parsed.nickname},...rosterRaw];
  if(new Set(roster.map(r=>r.uid)).size!==roster.length)back("duplicate-uid");
  const existing=await tx.select().from(s.registrations).where(and(eq(s.registrations.tournamentId,t.id),eq(s.registrations.userId,user.id)));
  if(existing[0])return existing[0];
  const confirmed=await tx.select({n:sql<number>`count(*)::int`}).from(s.registrations).where(and(eq(s.registrations.tournamentId,t.id),eq(s.registrations.status,"confirmed")));
  const status=Number(confirmed[0].n)<t.slots?"confirmed":"waitlisted";
  const wait=await tx.select({n:sql<number>`count(*)::int`}).from(s.registrations).where(and(eq(s.registrations.tournamentId,t.id),eq(s.registrations.status,"waitlisted")));
  const [reg]=await tx.insert(s.registrations).values({tournamentId:t.id,userId:user.id,status,waitlistPosition:status==="waitlisted"?Number(wait[0].n)+1:null,gameUid:parsed.gameUid,nickname:parsed.nickname,roster,idempotencyKey:parsed.idempotencyKey}).returning();
  await notify(tx,user.id,status==="confirmed"?"Slot confirmed":"Waitlisted",`${t.title}: ${status}`,`/tournaments/${slug}`,`join:${reg.id}`);await audit(tx,user.id,"registration.join","registration",reg.id,{status});return reg});
 revalidatePath(`/tournaments/${slug}`);redirect(`/my-matches?joined=${result.status}`)}
export async function cancelRegistration(formData:FormData){const user=await requireUser("/my-matches");const database=requireDb();const id=String(formData.get("id"));
 await database.transaction(async tx=>{const [reg]=await tx.select().from(s.registrations).where(and(eq(s.registrations.id,id),eq(s.registrations.userId,user.id))).for("update");if(!reg)return;
  await tx.update(s.registrations).set({status:"cancelled",updatedAt:new Date()}).where(eq(s.registrations.id,id));
  if(reg.status==="confirmed"){const [next]=await tx.select().from(s.registrations).where(and(eq(s.registrations.tournamentId,reg.tournamentId),eq(s.registrations.status,"waitlisted"))).orderBy(asc(s.registrations.createdAt)).limit(1).for("update");
   if(next){await tx.update(s.registrations).set({status:"confirmed",waitlistPosition:null,updatedAt:new Date()}).where(eq(s.registrations.id,next.id));await notify(tx,next.userId,"Slot confirmed","Waitlist se slot mil gaya. Check-in time dekho.","/my-matches",`promote:${next.id}`)}}
  await audit(tx,user.id,"registration.cancel","registration",id)});revalidatePath("/my-matches")}
export async function checkIn(formData:FormData){const user=await requireUser("/my-matches");const database=requireDb();const id=String(formData.get("id"));
 const slug=String(formData.get("slug")??"");const back=(code:string):never=>redirect(/^[a-z0-9-]+$/.test(slug)?`/tournaments/${slug}?error=${code}`:`/my-matches?error=${code}`);
 const [row]=await database.select({reg:s.registrations,t:s.tournaments}).from(s.registrations).innerJoin(s.tournaments,eq(s.tournaments.id,s.registrations.tournamentId)).where(and(eq(s.registrations.id,id),eq(s.registrations.userId,user.id)));
 if(!row||row.reg.status!=="confirmed"||row.t.status==="cancelled")back("checkin-not-confirmed");
 if(row.reg.checkedInAt)redirect("/my-matches?checkedin=1");
 const now=new Date();const win=checkInWindow({startsAt:row.t.startsAt,checkinOpensAt:row.t.checkinOpensAt,checkinClosesAt:row.t.checkinClosesAt,now});
 if(win.state==="before")back("checkin-early");
 if(win.state==="closed")back("checkin-closed");
 await database.update(s.registrations).set({checkedInAt:now,updatedAt:now}).where(and(eq(s.registrations.id,id),eq(s.registrations.userId,user.id)));
 revalidatePath("/my-matches");revalidatePath(`/tournaments/${row.t.slug}`);redirect("/my-matches?checkedin=1")}
export async function toggleSave(formData:FormData){const user=await requireUser("/tournaments");const database=requireDb();const tournamentId=String(formData.get("tournamentId"));
 const existing=await database.select().from(s.savedTournaments).where(and(eq(s.savedTournaments.userId,user.id),eq(s.savedTournaments.tournamentId,tournamentId)));
 if(existing[0])await database.delete(s.savedTournaments).where(and(eq(s.savedTournaments.userId,user.id),eq(s.savedTournaments.tournamentId,tournamentId)));
 else await database.insert(s.savedTournaments).values({userId:user.id,tournamentId});revalidatePath("/tournaments")}
export async function toggleFollow(formData:FormData){const user=await requireUser("/leaderboard");const database=requireDb();const followingId=String(formData.get("followingId"));if(followingId===user.id)return;
 const existing=await database.select().from(s.follows).where(and(eq(s.follows.followerId,user.id),eq(s.follows.followingId,followingId)));
 if(existing[0])await database.delete(s.follows).where(and(eq(s.follows.followerId,user.id),eq(s.follows.followingId,followingId)));else await database.insert(s.follows).values({followerId:user.id,followingId});revalidatePath("/leaderboard")}
export async function createTeam(formData:FormData){const user=await requireUser("/teams");const database=requireDb();const name=z.string().min(2).max(50).parse(formData.get("name"));
 await database.transaction(async tx=>{const [team]=await tx.insert(s.teams).values({name,captainId:user.id}).returning();await tx.insert(s.teamMembers).values({teamId:team.id,userId:user.id,role:"captain"})});revalidatePath("/teams")}
export async function createInvite(formData:FormData){const user=await requireUser("/teams");const database=requireDb();const teamId=String(formData.get("teamId"));const token=randomBytes(24).toString("base64url");
 const [team]=await database.select().from(s.teams).where(eq(s.teams.id,teamId));if(!team||team.captainId!==user.id)throw new Error("Captain only");
 await database.insert(s.teamInvites).values({teamId,tokenHash:createHash("sha256").update(token).digest("hex"),createdBy:user.id,expiresAt:new Date(Date.now()+7*86400000)});redirect(`/teams?invite=${token}`)}
export async function acceptInvite(formData:FormData){const user=await requireUser("/teams");const database=requireDb();const token=String(formData.get("token"));const hash=createHash("sha256").update(token).digest("hex");
 await database.transaction(async tx=>{const [inv]=await tx.select().from(s.teamInvites).where(eq(s.teamInvites.tokenHash,hash)).for("update");if(!inv||inv.usedAt||inv.expiresAt<new Date())throw new Error("Invite expired or used");
  const members=await tx.select().from(s.teamMembers).where(eq(s.teamMembers.teamId,inv.teamId));if(members.length>=6)throw new Error("Team full");
  await tx.insert(s.teamMembers).values({teamId:inv.teamId,userId:user.id}).onConflictDoNothing();await tx.update(s.teamInvites).set({usedAt:new Date()}).where(eq(s.teamInvites.id,inv.id))});revalidatePath("/teams")}
export async function teamMemberAction(formData:FormData){const user=await requireUser("/teams");const database=requireDb();const teamId=String(formData.get("teamId"));const target=String(formData.get("userId"));const action=String(formData.get("action"));
 const [team]=await database.select().from(s.teams).where(eq(s.teams.id,teamId));if(!team)throw new Error("Team not found");
 if(action==="leave"&&target===user.id&&team.captainId!==user.id){await database.delete(s.teamMembers).where(and(eq(s.teamMembers.teamId,teamId),eq(s.teamMembers.userId,user.id)))}
 else if(team.captainId===user.id&&action==="remove"){await database.delete(s.teamMembers).where(and(eq(s.teamMembers.teamId,teamId),eq(s.teamMembers.userId,target)))}
 else if(team.captainId===user.id&&action==="transfer"){await database.transaction(async tx=>{await tx.update(s.teams).set({captainId:target}).where(eq(s.teams.id,teamId));await tx.update(s.teamMembers).set({role:"captain"}).where(and(eq(s.teamMembers.teamId,teamId),eq(s.teamMembers.userId,target)));await tx.update(s.teamMembers).set({role:"member"}).where(and(eq(s.teamMembers.teamId,teamId),eq(s.teamMembers.userId,user.id)))})}
 else throw new Error("Not allowed");revalidatePath("/teams")}
export async function createLft(formData:FormData){const user=await requireUser("/looking-for-team");const database=requireDb();
 await database.insert(s.lookingForTeam).values({userId:user.id,mode:String(formData.get("mode")),role:String(formData.get("role")||""),language:String(formData.get("language")||""),note:String(formData.get("note")||"").slice(0,280),expiresAt:new Date(Date.now()+7*86400000)});revalidatePath("/looking-for-team")}
export async function markNotificationsRead(){const user=await requireUser("/notifications");const database=requireDb();await database.update(s.notifications).set({readAt:new Date()}).where(eq(s.notifications.userId,user.id));revalidatePath("/notifications")}
export async function createSupport(formData:FormData){const user=await requireUser("/support");const database=requireDb();const subject=z.string().min(3).max(120).parse(formData.get("subject"));const body=z.string().min(3).max(2000).parse(formData.get("body"));
 await database.transaction(async tx=>{const [ticket]=await tx.insert(s.supportTickets).values({userId:user.id,subject}).returning();await tx.insert(s.supportMessages).values({ticketId:ticket.id,authorId:user.id,body})});revalidatePath("/support")}
export async function replySupport(formData:FormData){const user=await requireUser("/support");const database=requireDb();const ticketId=String(formData.get("ticketId"));
 const [ticket]=await database.select().from(s.supportTickets).where(eq(s.supportTickets.id,ticketId));if(!ticket||(ticket.userId!==user.id&&user.role!=="admin"))throw new Error("Not allowed");
 await database.insert(s.supportMessages).values({ticketId,authorId:user.id,body:String(formData.get("body")).slice(0,2000)});
 await database.update(s.supportTickets).set({status:["open","closed"].includes(String(formData.get("status")))?String(formData.get("status")):"open",updatedAt:new Date()}).where(eq(s.supportTickets.id,ticketId));revalidatePath("/support")}
export async function submitResult(formData:FormData){const user=await requireUser("/my-matches");const database=requireDb();const tournamentId=String(formData.get("tournamentId"));
 const placement=Number(formData.get("placement"));const kills=Number(formData.get("kills"));const sc=scoreBR(placement,kills);
 const [reg]=await database.select().from(s.registrations).where(and(eq(s.registrations.tournamentId,tournamentId),eq(s.registrations.userId,user.id),eq(s.registrations.status,"confirmed")));
 if(!reg)throw new Error("Confirmed registration required");
 await database.insert(s.results).values({tournamentId,userId:user.id,teamId:reg.teamId,placement,kills,...sc,status:"provisional",proofPath:String(formData.get("proofPath")||"")||null}).onConflictDoNothing();revalidatePath("/my-matches")}
export async function disputeResult(formData:FormData){const user=await requireUser("/my-matches");const database=requireDb();
 await database.insert(s.disputes).values({tournamentId:String(formData.get("tournamentId")),resultId:String(formData.get("resultId")||"")||null,openedBy:user.id,reason:String(formData.get("reason")).slice(0,1000)});revalidatePath("/my-matches")}
export async function organizerTournament(formData:FormData){const user=await requireUser("/organizer");if(!["organizer","admin"].includes(user.role))throw new Error("Organizer role required");const database=requireDb();
 const title=z.string().min(3).max(100).parse(formData.get("title"));const slug=title.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")+"-"+randomBytes(3).toString("hex");
 const startsAt=new Date(String(formData.get("startsAt")));const mode=String(formData.get("mode"));
 await database.insert(s.tournaments).values({slug,title,description:String(formData.get("description")||""),mode,map:String(formData.get("map")),slots:Number(formData.get("slots")),teamSize:teamSizeForMode(mode),startsAt,checkinOpensAt:new Date(startsAt.getTime()-30*60000),roomReleaseAt:new Date(startsAt.getTime()-10*60000),rules:String(formData.get("rules")||""),status:(String(formData.get("status")||"draft") as any),organizerId:user.id});revalidatePath("/organizer");revalidatePath("/tournaments")}
export async function organizerUpdate(formData:FormData){const user=await requireUser("/organizer");const database=requireDb();const id=String(formData.get("id"));const action=String(formData.get("action"));
 const [t]=await database.select().from(s.tournaments).where(eq(s.tournaments.id,id));if(!t||(t.organizerId!==user.id&&user.role!=="admin"))throw new Error("Not your tournament");if(["completed","cancelled"].includes(t.status)&&action!=="room")throw new Error("Tournament already finished");
 await database.transaction(async tx=>{
  if(action==="delay"){const mins=Number(formData.get("minutes")||15);const startsAt=new Date(t.startsAt.getTime()+mins*60000);await tx.update(s.tournaments).set({startsAt,checkinOpensAt:new Date(startsAt.getTime()-30*60000),roomReleaseAt:new Date(startsAt.getTime()-10*60000),delayReason:String(formData.get("reason")||"Host delayed"),updatedAt:new Date()}).where(eq(s.tournaments.id,id))}
  else if(action==="cancel"){await tx.update(s.tournaments).set({status:"cancelled",cancelReason:String(formData.get("reason")||"Cancelled by organizer"),updatedAt:new Date()}).where(eq(s.tournaments.id,id))}
  else if(action==="room"){const roomId=String(formData.get("roomId"));const roomPassword=String(formData.get("roomPassword"));
   const [m]=await tx.select().from(s.matches).where(eq(s.matches.tournamentId,id));
   if(m)await tx.update(s.matches).set({roomId,roomPassword,roomUpdatedAt:new Date(),status:"room_released"}).where(eq(s.matches.id,m.id));
   else await tx.insert(s.matches).values({tournamentId:id,startsAt:t.startsAt,roomId,roomPassword,roomUpdatedAt:new Date(),status:"room_released"})}
  else if(action==="publish"){await tx.update(s.tournaments).set({status:"open",updatedAt:new Date()}).where(eq(s.tournaments.id,id))}
  await audit(tx,user.id,`organizer.${action}`,"tournament",id)});revalidatePath("/organizer")}
export async function adminAction(formData:FormData){const user=await requireUser("/admin");if(user.role!=="admin")throw new Error("Admin only");const database=requireDb();const action=String(formData.get("action"));const id=String(formData.get("id"));
 await database.transaction(async tx=>{
  if(id===user.id&&(action==="ban"||action==="role"))throw new Error("Cannot change your own admin access");
  if(action==="role")await tx.update(s.user).set({role:String(formData.get("role")) as any,updatedAt:new Date()}).where(eq(s.user.id,id));
  if(action==="ban")await tx.update(s.user).set({banned:true,updatedAt:new Date()}).where(eq(s.user.id,id));
  if(action==="unban")await tx.update(s.user).set({banned:false,updatedAt:new Date()}).where(eq(s.user.id,id));
  if(action==="verify-result"){const [r]=await tx.select().from(s.results).where(eq(s.results.id,id)).for("update");if(r){await tx.update(s.results).set({verified:true,status:"verified",updatedAt:new Date()}).where(eq(s.results.id,id));
   if(r.userId){const all=await tx.select().from(s.results).where(and(eq(s.results.userId,r.userId),eq(s.results.verified,true)));const {achievementsFor}=await import("@/lib/domain");
    for(const a of achievementsFor({matches:all.length+1,wins:all.filter(x=>x.placement===1).length+(r.placement===1?1:0),bestKills:Math.max(r.kills,...all.map(x=>x.kills)),bestPlacement:Math.min(r.placement??99,...all.map(x=>x.placement??99)),checkins:0,squadMatches:0}))
     await tx.insert(s.userAchievements).values({userId:r.userId,achievementId:a}).onConflictDoNothing()}}}
  if(action==="correct-result"){const [r]=await tx.select().from(s.results).where(eq(s.results.id,id)).for("update");if(r){const placement=Number(formData.get("placement"));const kills=Number(formData.get("kills"));const sc=scoreBR(placement,kills,Number(formData.get("penalty")||0));
   await tx.insert(s.resultHistory).values({resultId:id,before:r,after:{placement,kills,...sc},reason:String(formData.get("reason")||"Correction"),actorId:user.id});
   await tx.update(s.results).set({placement,kills,...sc,version:r.version+1,correctionReason:String(formData.get("reason")||"Correction"),updatedAt:new Date()}).where(eq(s.results.id,id))}}
  if(action==="resolve-dispute")await tx.update(s.disputes).set({status:"resolved",decision:String(formData.get("decision")||""),resolvedAt:new Date()}).where(eq(s.disputes.id,id));
  await audit(tx,user.id,`admin.${action}`,"entity",id)});revalidatePath("/admin")}
export async function updateProfile(formData:FormData){const user=await requireUser("/profile");const database=requireDb();
 const username=String(formData.get("username")??"");const gameUid=String(formData.get("gameUid")??"");
 if(gameUid&&!isValidGameUid(gameUid))redirect("/profile?error=invalid-uid");
 if(username&&!/^[A-Za-z0-9_.-]{1,40}$/.test(username))redirect("/profile?error=invalid-username");
 // Photo: "keep"/absent leaves user.image untouched, "" removes it, a data
 // URL replaces it. Only raster types the client produces, decoded size
 // capped at 256 KB, magic bytes must match the declared type (no spoofed
 // MIME, no SVG/script payloads stored as avatars).
 const imageField=formData.get("image");
 let imagePatch:{image:string|null}|Record<string,never>={};
 if(typeof imageField==="string"&&imageField!=="keep"){
  if(imageField==="")imagePatch={image:null};
  else{
   const m=/^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(imageField);
   if(!m)redirect("/profile?error=invalid-image");
   const bytes=Buffer.from(m![2],"base64");
   const magicOk=bytes.length>0&&bytes.length<=256*1024&&(m![1]==="png"
    ?bytes.subarray(0,8).equals(Buffer.from([0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a]))
    :m![1]==="jpeg"?(bytes[0]===0xff&&bytes[1]===0xd8&&bytes[2]===0xff)
    :(bytes.subarray(0,4).toString("ascii")==="RIFF"&&bytes.subarray(8,12).toString("ascii")==="WEBP"));
   if(!magicOk)redirect("/profile?error=invalid-image");
   imagePatch={image:imageField};
  }
 }
 // Friendly taken-checks before the unique constraints bite.
 if(username){const [taken]=await database.select({id:s.user.id}).from(s.user)
   .where(and(eq(s.user.username,username),sql`${s.user.id} <> ${user.id}`)).limit(1);
  if(taken)redirect("/profile?error=username-taken");}
 if(gameUid){const [taken]=await database.select({id:s.user.id}).from(s.user)
   .where(and(eq(s.user.gameUid,gameUid),sql`${s.user.id} <> ${user.id}`)).limit(1);
  if(taken)redirect("/profile?error=uid-taken");}
 let conflict=false;
 try{
  await database.update(s.user).set({name:String(formData.get("name")||user.name),username:username||user.username,gameUid:gameUid||user.gameUid,bio:String(formData.get("bio")||"").slice(0,280),preferredMode:String(formData.get("preferredMode")||""),language:String(formData.get("language")||"en"),profilePublic:formData.get("profilePublic")==="on",...imagePatch,updatedAt:new Date()}).where(eq(s.user.id,user.id));
 }catch{conflict=true;} // unique-constraint race after the checks above
 if(conflict)redirect("/profile?error=conflict");
 revalidatePath("/profile");revalidatePath("/","layout");
 if(username)revalidatePath(`/profile/${username}`);
 redirect("/profile?saved=1")}
