import Link from "next/link";
import {headers} from "next/headers";
import {redirect} from "next/navigation";
import {revalidatePath} from "next/cache";
import {randomBytes} from "node:crypto";
import {asc,desc,eq,inArray,sql} from "drizzle-orm";
import {CalendarClock,DoorOpen,Megaphone,ShieldAlert} from "lucide-react";
import {db,hasDatabase} from "@/db";
import * as s from "@/db/schema";
import {getSession} from "@/lib/auth";
import {organizerUpdate} from "@/app/actions";
import {formatIST,teamSizeForMode} from "@/lib/domain";
import {SubmitButton} from "@/components/submit-button";

export const dynamic="force-dynamic";
export const metadata={title:"Organizer — Fire Arena",
 description:"Create, publish and run your Fire Arena tournaments."};

const fieldStyle={background:"var(--well)",border:"1px solid var(--border)",color:"var(--text)",
 borderRadius:14,padding:"13px 15px",width:"100%",marginTop:7} as const;
const MODES=["Solo","Duo","Squad"];
const MAPS=["Bermuda","Purgatory","Kalahari","Alpine","NeXTerra"];
// India has no daylight saving, so IST wall time converts with a fixed +05:30 offset.
const istInputValue=(d:Date)=>new Date(d.getTime()+330*60000).toISOString().slice(0,16);

async function requireOrganizer(){
 "use server";
 const sess=await getSession(await headers());
 const user=sess?.user as ({id:string;role?:string;banned?:boolean}|undefined);
 if(!user)redirect("/login?returnTo=/organizer");
 if(user.banned)throw new Error("Account restricted");
 if(user.role!=="organizer"&&user.role!=="admin")
  throw new Error("Organizer role required. Ask an admin to upgrade your account.");
 if(!hasDatabase||!db)throw new Error("Database not configured. Nothing was saved.");
 return user;
}
function parseIst(value:string){
 const v=value.trim();
 const iso=v.length===16?`${v}:00+05:30`:v.length===19?`${v}+05:30`:v;
 const d=new Date(iso);
 if(Number.isNaN(d.getTime()))throw new Error("Start time is not a valid date and time");
 return d;
}
function readTournamentForm(formData:FormData){
 const title=String(formData.get("title")??"").trim();
 const mode=String(formData.get("mode")??"");
 const map=String(formData.get("map")??"");
 const slots=Number(formData.get("slots"));
 const startsAt=parseIst(String(formData.get("startsAt")??""));
 if(title.length<3||title.length>100)throw new Error("Title must be 3–100 characters");
 if(!MODES.includes(mode))throw new Error("Choose a valid mode");
 if(!MAPS.includes(map))throw new Error("Choose a valid map");
 if(!Number.isInteger(slots)||slots<2||slots>200)
  throw new Error("Slots must be a whole number between 2 and 200");
 return{title,mode,map,slots,startsAt,
  description:String(formData.get("description")??"").trim().slice(0,2000),
  rules:String(formData.get("rules")??"").trim().slice(0,4000)};
}


export default async function Page(){
 const session=await getSession(await headers());
 const me=session?.user as ({id:string;name?:string;role?:string;banned?:boolean}|undefined);
 const isOrganizer=me&&(me.role==="organizer"||me.role==="admin");

 // Create/edit/delete live here (scoped to the owner or an admin) because the shared
 // actions have no edit/delete and parse start times in the server timezone, not IST.
 async function createTournament(formData:FormData){
  "use server";
  const user=await requireOrganizer();
  const input=readTournamentForm(formData);
  const status=String(formData.get("status")??"draft")==="open"?"open":"draft";
  if(input.startsAt.getTime()<=Date.now())
   throw new Error("Start time must be in the future (IST)");
  const slug=input.title.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")
   +"-"+randomBytes(3).toString("hex");
  const [created]=await db!.insert(s.tournaments).values({
   slug,...input,teamSize:teamSizeForMode(input.mode),status,organizerId:user.id,
   checkinOpensAt:new Date(input.startsAt.getTime()-30*60000),
   checkinClosesAt:input.startsAt,
   roomReleaseAt:new Date(input.startsAt.getTime()-10*60000),
   registrationClosesAt:input.startsAt,
   entryFeePaise:0,prizePoolPaise:0,
  }).returning({id:s.tournaments.id});
  await db!.insert(s.auditLogs).values({actorId:user.id,action:"organizer.create",
   entityType:"tournament",entityId:created.id,metadata:{slug,status}});
  revalidatePath("/organizer");revalidatePath("/tournaments");
 }
 async function editTournament(formData:FormData){
  "use server";
  const user=await requireOrganizer();
  const id=String(formData.get("id")??"");
  const [t]=await db!.select().from(s.tournaments).where(eq(s.tournaments.id,id));
  if(!t||(t.organizerId!==user.id&&user.role!=="admin"))
   throw new Error("Not your tournament");
  if(["live","completed","cancelled"].includes(t.status))
   throw new Error(`A ${t.status} tournament cannot be edited`);
  const input=readTournamentForm(formData);
  if(input.startsAt.getTime()<=Date.now())
   throw new Error("Start time must be in the future (IST)");
  const [confirmed]=await db!.select({n:sql<number>`count(*)::int`}).from(s.registrations)
   .where(sql`${s.registrations.tournamentId}=${id} and ${s.registrations.status}='confirmed'`);
  if(input.slots<Number(confirmed.n))
   throw new Error(`Slots cannot go below the ${confirmed.n} already-confirmed players`);
  await db!.update(s.tournaments).set({...input,teamSize:teamSizeForMode(input.mode),
   checkinOpensAt:new Date(input.startsAt.getTime()-30*60000),
   checkinClosesAt:input.startsAt,
   roomReleaseAt:new Date(input.startsAt.getTime()-10*60000),
   registrationClosesAt:input.startsAt,updatedAt:new Date()})
   .where(eq(s.tournaments.id,id));
  await db!.insert(s.auditLogs).values({actorId:user.id,action:"organizer.edit",
   entityType:"tournament",entityId:id,metadata:{title:input.title}});
  revalidatePath("/organizer");revalidatePath("/tournaments");
 }
 async function deleteTournament(formData:FormData){
  "use server";
  const user=await requireOrganizer();
  const id=String(formData.get("id")??"");
  const [t]=await db!.select().from(s.tournaments).where(eq(s.tournaments.id,id));
  if(!t||(t.organizerId!==user.id&&user.role!=="admin"))
   throw new Error("Not your tournament");
  if(t.status!=="draft")
   throw new Error("Only draft tournaments can be deleted. Cancel a published tournament instead.");
  const [regs]=await db!.select({n:sql<number>`count(*)::int`}).from(s.registrations)
   .where(eq(s.registrations.tournamentId,id));
  if(Number(regs.n)>0)
   throw new Error("This draft already has registrations, so it cannot be deleted");
  await db!.insert(s.auditLogs).values({actorId:user.id,action:"organizer.delete",
   entityType:"tournament",entityId:id,metadata:{slug:t.slug,title:t.title}});
  await db!.delete(s.tournaments).where(eq(s.tournaments.id,id));
  revalidatePath("/organizer");revalidatePath("/tournaments");
 }

 type Row={t:typeof s.tournaments.$inferSelect;confirmed:number;waitlisted:number;
  checkedIn:number;roomId:string|null;roomUpdatedAt:Date|null};
 type Reg={tournamentId:string;status:string;nickname:string|null;gameUid:string|null;
  checkedInAt:Date|null;playerName:string};
 let rows:Row[]=[];let regs:Reg[]=[];let loadError="";
 if(me&&isOrganizer&&hasDatabase&&db){
  try{
   const found=await db.select({t:s.tournaments,
     confirmed:sql<number>`count(distinct ${s.registrations.id}) filter (where ${s.registrations.status}='confirmed')::int`,
     waitlisted:sql<number>`count(distinct ${s.registrations.id}) filter (where ${s.registrations.status}='waitlisted')::int`,
     checkedIn:sql<number>`count(distinct ${s.registrations.id}) filter (where ${s.registrations.checkedInAt} is not null)::int`,
     roomId:s.matches.roomId,roomUpdatedAt:s.matches.roomUpdatedAt})
    .from(s.tournaments)
    .leftJoin(s.registrations,eq(s.registrations.tournamentId,s.tournaments.id))
    .leftJoin(s.matches,eq(s.matches.tournamentId,s.tournaments.id))
    .where(me.role==="admin"?undefined:eq(s.tournaments.organizerId,me.id))
    .groupBy(s.tournaments.id,s.matches.id)
    .orderBy(desc(s.tournaments.startsAt)).limit(50);
   rows=found.map(r=>({...r,confirmed:Number(r.confirmed),
    waitlisted:Number(r.waitlisted),checkedIn:Number(r.checkedIn)}));
   if(rows.length){
    regs=await db.select({tournamentId:s.registrations.tournamentId,
      status:s.registrations.status,nickname:s.registrations.nickname,
      gameUid:s.registrations.gameUid,checkedInAt:s.registrations.checkedInAt,
      playerName:s.user.name})
     .from(s.registrations).innerJoin(s.user,eq(s.user.id,s.registrations.userId))
     .where(inArray(s.registrations.tournamentId,rows.map(r=>r.t.id)))
     .orderBy(asc(s.registrations.createdAt)).limit(500);
   }
  }catch{loadError="Organizer data could not be loaded. Please retry in a moment.";}
 }
 // eslint-disable-next-line react-hooks/purity -- server component request time
 const defaultStart=istInputValue(new Date(Date.now()+86400000));

 return <div className="wrap py-12">
  <section className="panel hero p-8 md:p-12"><div className="hero-grid"/><div className="hero-glow"/>
   <div className="relative">
    <span className="chip"><Megaphone size={14}/> Organizer</span>
    <h1 className="text-5xl md:text-6xl font-black mt-4">Host clean tournaments</h1>
    <p className="muted text-lg mt-3 max-w-2xl">
     Create a draft, publish when the details are final, release the room on time,
     and delay or cancel with a clear reason. Free entry only — real money is disabled.</p>
   </div>
  </section>

  {!hasDatabase&&<p className="well mt-6" role="status">
   Database is not configured in this environment, so tournaments cannot be created or
   managed here. Nothing typed on this page will be saved.</p>}
  {loadError&&<p className="well mt-6" role="alert">{loadError}</p>}

  {!me&&hasDatabase&&<section className="card mt-8 text-center p-10">
   <h2 className="font-black text-2xl">Login as an organizer</h2>
   <p className="muted mt-2">Organizer tools need an account with the organizer role.</p>
   <Link className="btn mt-5" href="/login?returnTo=/organizer">Login</Link>
  </section>}

  {me&&!isOrganizer&&<section className="card mt-8 p-10">
   <h2 className="font-black text-2xl flex items-center gap-2">
    <ShieldAlert size={24} style={{color:"var(--accent)"}}/> Organizer role required</h2>
   <p className="muted mt-3 leading-relaxed">
    Your account role is <b>{me.role??"player"}</b>, so tournament creation is not available.
    This is a permission limit, not an error. Ask an admin to upgrade your account,
    or open a support ticket explaining the tournaments you want to host.</p>
   <div className="flex flex-wrap gap-3 mt-5">
    <Link className="btn" href="/support">Ask via support</Link>
    <Link className="btn2" href="/guides/organizer-hosting-checklist">Read the hosting checklist</Link>
   </div>
  </section>}

  {me&&isOrganizer&&<div className="grid lg:grid-cols-3 gap-5 mt-8 items-start">
   <section className="card">
    <h2 className="font-black text-2xl">Create tournament</h2>
    {hasDatabase?<form action={createTournament} className="grid gap-4 mt-4">
      <label>Title<input name="title" required minLength={3} maxLength={100}
       placeholder="Example: Sunday Squad Scrims"/></label>
      <label>Description
       <textarea name="description" rows={3} maxLength={2000} style={fieldStyle}
        placeholder="Who is this match for, and what should players expect?"/></label>
      <div className="grid grid-cols-2 gap-3">
       <label>Mode<select name="mode" required style={fieldStyle} defaultValue="Squad">
        {MODES.map(m=><option key={m} value={m}>{m}</option>)}</select></label>
       <label>Map<select name="map" required style={fieldStyle} defaultValue="Bermuda">
        {MAPS.map(m=><option key={m} value={m}>{m}</option>)}</select></label>
      </div>
      <div className="grid grid-cols-2 gap-3">
       <label>Slots<input name="slots" type="number" required min={2} max={200} defaultValue={12}/></label>
       <label>Publish as<select name="status" style={fieldStyle} defaultValue="draft">
        <option value="draft">Draft (hidden)</option>
        <option value="open">Open for registration</option></select></label>
      </div>
      <label>Start time (IST)<input name="startsAt" type="datetime-local" required
       defaultValue={defaultStart}/></label>
      <p className="muted text-sm">Check-in opens 30 minutes before start; the room releases
       10 minutes before. Entry is free and the prize is points-table standing.</p>
      <label>Rules
       <textarea name="rules" rows={4} maxLength={4000} style={fieldStyle}
        placeholder="Roster rule, substitutes, screenshot proof, dispute window…"/></label>
      <SubmitButton className="btn justify-center" pendingText="Creating tournament…">Create tournament</SubmitButton>
     </form>
     :<p className="muted mt-3">Creation needs the database, which is not configured here.</p>}
    <p className="muted mt-6">New to hosting?{" "}
     <Link href="/guides/organizer-hosting-checklist"><b>Organizer hosting checklist</b></Link></p>
   </section>

   <section className="lg:col-span-2 grid gap-5">
    <div className="card">
     <h2 className="font-black text-2xl">
      {me.role==="admin"?"All tournaments":"My tournaments"}</h2>
     {hasDatabase&&rows.length===0&&!loadError&&
      <p className="muted mt-3">No tournaments yet. Create your first draft on the left,
       check the details, then publish it.</p>}
    </div>
    {rows.map(({t,confirmed,waitlisted,checkedIn,roomId,roomUpdatedAt})=>{
     const roster=regs.filter(r=>r.tournamentId===t.id);
     const manageable=["draft","open","checkin"].includes(t.status);
     return <article key={t.id} className="card">
      <div className="flex flex-wrap items-center gap-2">
       <h3 className="font-black text-2xl">{t.title}</h3>
       <span className="chip">{t.status}</span>
       <span className="chip">{t.mode} · {t.map}</span>
      </div>
      <p className="muted mt-2 flex flex-wrap items-center gap-2">
       <CalendarClock size={16}/> Starts {formatIST(t.startsAt)} · {confirmed}/{t.slots} confirmed
       {waitlisted>0&&<> · {waitlisted} waitlisted</>} · {checkedIn} checked in</p>
      {t.delayReason&&<p className="well mt-3">Delay notice: {t.delayReason}</p>}
      {t.cancelReason&&<p className="well mt-3">Cancel reason: {t.cancelReason}</p>}
      <p className="muted text-sm mt-2">
       <DoorOpen size={14} className="inline"/> Room: {roomId?`ID ${roomId} saved`:"not saved yet"}
       {roomUpdatedAt&&<> · updated {formatIST(roomUpdatedAt)}</>}
       {" "}· password is never shown in this list</p>
      <div className="flex flex-wrap gap-3 mt-4">
       <Link className="btn2" style={{padding:"8px 14px"}} href={`/tournaments/${t.slug}`}>
        Public page</Link>
       {t.status==="draft"&&<form action={organizerUpdate}>
        <input type="hidden" name="id" value={t.id}/>
        <input type="hidden" name="action" value="publish"/>
        <SubmitButton className="btn" style={{padding:"9px 16px"}} pendingText="Publishing…">Publish</SubmitButton></form>}
      </div>

      <details className="well mt-5">
       <summary className="font-bold cursor-pointer">Room, delay and cancel</summary>
       <div className="grid md:grid-cols-3 gap-5 mt-4">
        <form action={organizerUpdate} className="grid gap-3">
         <input type="hidden" name="id" value={t.id}/>
         <input type="hidden" name="action" value="room"/>
         <b>Save room details</b>
         <label>Room ID<input name="roomId" required maxLength={40}
          placeholder="Example: 1234567" autoComplete="off"/></label>
         <label>Room password<input name="roomPassword" required maxLength={40}
          placeholder="Room password" autoComplete="off"/></label>
         <SubmitButton className="btn2 justify-center" pendingText="Saving room…">Save room</SubmitButton>
         <p className="muted text-sm">Save close to release time. Only checked-in,
          confirmed players should receive these details.</p>
        </form>
        <form action={organizerUpdate} className="grid gap-3">
         <input type="hidden" name="id" value={t.id}/>
         <input type="hidden" name="action" value="delay"/>
         <b>Delay match</b>
         <label>Delay by (minutes)<input name="minutes" type="number" min={5} max={240}
          defaultValue={15} required/></label>
         <label>Reason<input name="reason" required maxLength={200}
          placeholder="Example: Previous room running long"/></label>
         <SubmitButton className="btn2 justify-center" disabled={!manageable} pendingText="Delaying…">Delay</SubmitButton>
         <p className="muted text-sm">Start, check-in and room times move together.</p>
        </form>
        <form action={organizerUpdate} className="grid gap-3">
         <input type="hidden" name="id" value={t.id}/>
         <input type="hidden" name="action" value="cancel"/>
         <b>Cancel tournament</b>
         <label>Reason<input name="reason" required maxLength={200}
          placeholder="Example: Not enough squads"/></label>
         <label className="flex gap-2 items-start text-sm">
          <input type="checkbox" required style={{width:"auto",marginTop:3}}/>
          I understand players will see this cancellation.</label>
         <SubmitButton className="btn2 justify-center" disabled={!manageable} pendingText="Cancelling…">Cancel tournament</SubmitButton>
        </form>
       </div>
       {!manageable&&<p className="muted text-sm mt-3">
        Delay and cancel are disabled for a {t.status} tournament.</p>}
      </details>

      <details className="well mt-4">
       <summary className="font-bold cursor-pointer">Edit details</summary>
       {manageable?<form action={editTournament} className="grid gap-4 mt-4">
        <input type="hidden" name="id" value={t.id}/>
        <label>Title<input name="title" required minLength={3} maxLength={100}
         defaultValue={t.title}/></label>
        <label>Description<textarea name="description" rows={3} maxLength={2000}
         style={fieldStyle} defaultValue={t.description}/></label>
        <div className="grid grid-cols-2 gap-3">
         <label>Mode<select name="mode" required style={fieldStyle} defaultValue={t.mode}>
          {MODES.map(m=><option key={m} value={m}>{m}</option>)}</select></label>
         <label>Map<select name="map" required style={fieldStyle} defaultValue={t.map}>
          {MAPS.map(m=><option key={m} value={m}>{m}</option>)}</select></label>
        </div>
        <div className="grid grid-cols-2 gap-3">
         <label>Slots<input name="slots" type="number" required min={2} max={200}
          defaultValue={t.slots}/></label>
         <label>Start time (IST)<input name="startsAt" type="datetime-local" required
          defaultValue={istInputValue(t.startsAt)}/></label>
        </div>
        <label>Rules<textarea name="rules" rows={4} maxLength={4000}
         style={fieldStyle} defaultValue={t.rules}/></label>
        <SubmitButton className="btn justify-center" pendingText="Saving changes…">Save changes</SubmitButton>
       </form>
       :<p className="muted mt-3">A {t.status} tournament cannot be edited.</p>}
       {t.status==="draft"&&<form action={deleteTournament} className="mt-5 grid gap-3">
        <input type="hidden" name="id" value={t.id}/>
        <label className="flex gap-2 items-start text-sm">
         <input type="checkbox" required style={{width:"auto",marginTop:3}}/>
         Delete this draft permanently. This only works while it has no registrations.</label>
        <SubmitButton className="btn2 justify-center" pendingText="Deleting…">Delete draft</SubmitButton>
       </form>}
      </details>

      <details className="well mt-4">
       <summary className="font-bold cursor-pointer">
        Roster ({roster.length} registration{roster.length===1?"":"s"})</summary>
       {roster.length===0?<p className="muted mt-3">No registrations yet.</p>
        :<ul className="grid gap-2 mt-3">
         {roster.map((r,i)=><li key={i} className="flex flex-wrap items-center gap-2">
          <b>{r.nickname??r.playerName}</b>
          {r.gameUid&&<span className="muted text-sm">UID {r.gameUid}</span>}
          <span className="chip">{r.status}</span>
          {r.checkedInAt&&<span className="chip">checked in</span>}
         </li>)}
        </ul>}
      </details>
     </article>;})}
   </section>
  </div>}
 </div>;
}
