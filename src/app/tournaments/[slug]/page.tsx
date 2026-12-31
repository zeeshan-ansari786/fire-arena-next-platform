import Link from "next/link";
import {notFound} from "next/navigation";
import {randomUUID} from "node:crypto";
import {and,asc,desc,eq,inArray} from "drizzle-orm";
import {ArrowLeft,Bookmark,BookmarkCheck,KeyRound,Lock} from "lucide-react";
import {getTournament} from "@/lib/tournaments";
import {GAME_UID_PATTERN,IGN_PATTERN,PLACEMENT_POINTS,capacityText,checkInWindow,formatIST,modeInfo,statusLabel} from "@/lib/domain";
import {checkIn,cancelRegistration,joinTournament,toggleSave} from "@/app/actions";
import {db,hasDatabase} from "@/db";
import * as s from "@/db/schema";
import {TournamentTabs} from "@/components/tournament-tabs";
import {SubmitButton} from "@/components/submit-button";
import {actionFor,competitionRanks,fieldCls,getViewer,isDemo,roomCredentialsFor,roomWindow} from "../_server";

const TABS=[["overview","Overview"],["participants","Participants"],["results","Results"],["rules","Rules & scoring"]] as const;
type Tab=typeof TABS[number][0];

export default async function Page({params,searchParams}:{params:Promise<{slug:string}>;searchParams:Promise<{tab?:string;error?:string}>}){
 const {slug}=await params;
 const sp=await searchParams;
 const tab:Tab=(TABS.some(([v])=>v===sp.tab)?sp.tab:"overview") as Tab;
 const t=await getTournament(slug);
 if(!t) notFound();
 const viewer=await getViewer();
 const demo=isDemo()||!t.id;
 const now=new Date();

 // Live extras (all read-only here; credentials fetched separately, only if eligible).
 let row:typeof s.tournaments.$inferSelect|null=null;
 let mine:typeof s.registrations.$inferSelect|null=null;
 let saved=false;
 let participants:{nickname:string|null;status:string;checkedInAt:Date|null;username:string|null;name:string;profilePublic:boolean;isMine:boolean}[]=[];
 let verified:{id:string;placement:number|null;kills:number;points:number;placementPoints:number;killPoints:number;penaltyPoints:number;name:string;username:string|null;profilePublic:boolean}[]=[];
 let myProvisional:typeof s.results.$inferSelect|null=null;
 let room:{roomId:string;roomPassword:string}|null=null;
 let loadError=false;
 if(!demo&&db&&t.id){
  try{
   const [rows,parts,res]=await Promise.all([
    db.select().from(s.tournaments).where(eq(s.tournaments.id,t.id)).limit(1),
    db.select({nickname:s.registrations.nickname,status:s.registrations.status,checkedInAt:s.registrations.checkedInAt,
      username:s.user.username,name:s.user.name,profilePublic:s.user.profilePublic,userId:s.registrations.userId})
      .from(s.registrations).innerJoin(s.user,eq(s.user.id,s.registrations.userId))
      .where(and(eq(s.registrations.tournamentId,t.id),inArray(s.registrations.status,["confirmed","waitlisted"])))
      .orderBy(asc(s.registrations.createdAt)).limit(100),
    db.select({id:s.results.id,placement:s.results.placement,kills:s.results.kills,points:s.results.points,
      placementPoints:s.results.placementPoints,killPoints:s.results.killPoints,penaltyPoints:s.results.penaltyPoints,
      name:s.user.name,username:s.user.username,profilePublic:s.user.profilePublic})
      .from(s.results).innerJoin(s.user,eq(s.user.id,s.results.userId))
      .where(and(eq(s.results.tournamentId,t.id),eq(s.results.verified,true)))
      .orderBy(desc(s.results.points),desc(s.results.kills),asc(s.results.placement)).limit(100),
   ]);
   row=rows[0]??null;
   participants=parts.map(p=>({nickname:p.nickname,status:p.status,checkedInAt:p.checkedInAt,username:p.username,name:p.name,profilePublic:p.profilePublic,isMine:p.userId===viewer?.id}));
   verified=res;
   if(viewer){
    const [myRegs,mySaved,myRes,creds]=await Promise.all([
     db.select().from(s.registrations).where(and(eq(s.registrations.tournamentId,t.id),eq(s.registrations.userId,viewer.id))).limit(1),
     db.select().from(s.savedTournaments).where(and(eq(s.savedTournaments.tournamentId,t.id),eq(s.savedTournaments.userId,viewer.id))).limit(1),
     db.select().from(s.results).where(and(eq(s.results.tournamentId,t.id),eq(s.results.userId,viewer.id))).limit(1),
     roomCredentialsFor([t.id],viewer.id,now),
    ]);
    mine=myRegs[0]??null; saved=Boolean(mySaved[0]);
    myProvisional=myRes[0]&&!myRes[0].verified?myRes[0]:null;
    room=creds.get(t.id)??null;
   }
  }catch{ loadError=true; }
 }
 const mi=modeInfo(t.mode);const teamSize=mi.teamSize??t.teamSize??1;
 const registered=row?participants.filter(p=>p.status==="confirmed").length||t.registered:t.registered;
 const pct=t.slots>0?Math.min(100,Math.round((registered/t.slots)*100)):0;
 const startsAt=row?.startsAt??(t.startsAtIso?new Date(t.startsAtIso):null);
 const next=row?actionFor(row,mine,now):null;
 const win=row?roomWindow(row):null;
 const joinOpen=row?["open","checkin"].includes(row.status)&&(!row.registrationClosesAt||now<row.registrationClosesAt):t.status==="open";
 const ranks=competitionRanks(verified,r=>`${r.points}:${r.kills}`);
 // Match timeline derived only from server/demo state already on this page.
 const checkinAt=row?.checkinOpensAt??(startsAt?new Date(startsAt.getTime()-30*60000):null);
 const checkinWin=row?checkInWindow({startsAt:row.startsAt,checkinOpensAt:row.checkinOpensAt,checkinClosesAt:row.checkinClosesAt,now}):null;
 const errorMsg=({ "invalid-uid":"Free Fire UID must be 5-20 digits, with no spaces. Check it and join again.",
  "invalid-ign":"In-game nickname must be 2-40 characters with no spaces (one word, exactly as in game). Fix it and join again.",
  "invalid-roster":"Teammate lines must be exactly: UID + one-word nickname, e.g. 234567890 TeammateOne. Nicknames cannot contain spaces.",
  "invalid-roster-count":`Enter exactly ${Math.max(0,teamSize-1)} teammate line(s), one per line: UID Nickname.`,
  "duplicate-uid":"Duplicate UID in roster — every player needs their own UID.",
  "checkin-early":`Check-in is not open yet${checkinAt?` — it opens ${formatIST(checkinAt)}`:""}. The Check in button enables then.`,
  "checkin-closed":"Check-in window has closed for this match.",
  "checkin-not-confirmed":"Only confirmed players can check in."} as Record<string,string>)[sp.error??""];
 const cancelled=t.status==="cancelled"||row?.status==="cancelled";
 const timeline:{label:string;meta:string;state:"done"|"current"|"upcoming"|"blocked"}[]=[
  {label:"Registration",meta:row?.registrationClosesAt?`Closes ${formatIST(row.registrationClosesAt)}`:joinOpen?"Open now":"Closed",
   state:cancelled?"blocked":joinOpen?"current":"done"},
  {label:"Check-in",meta:mine?.checkedInAt?`Checked in ${formatIST(mine.checkedInAt)}`:checkinAt?`Opens ${formatIST(checkinAt)}`:"30 min before start",
   state:cancelled?"blocked":mine?.checkedInAt?"done":checkinAt&&now>=checkinAt&&(!startsAt||now<startsAt)?"current":"upcoming"},
  {label:"Room release",meta:room?"Released to you":win?formatIST(win.release):"10 min before start, checked-in only",
   state:cancelled?"blocked":room?"done":win&&now>=win.release?"current":"upcoming"},
  {label:"Match start",meta:startsAt?formatIST(startsAt):t.startsAt,
   state:cancelled?"blocked":startsAt&&now>=startsAt?"done":win&&now>=win.release?"current":"upcoming"},
  {label:"Results",meta:verified.length?"Verified results published":t.status==="completed"?"Verification pending":"After the match",
   state:cancelled?"blocked":verified.length?"done":t.status==="completed"?"current":"upcoming"},
 ];
 const idempotencyKey=randomUUID();

 return <div className="wrap py-6">
 <Link className="btn2 mb-3" href="/tournaments"><ArrowLeft size={16}/> All tournaments</Link>
 <section className="panel hero p-5 md:p-6"><div className="hero-grid"/><div className="hero-glow"/><div className="relative">
 <span className="chip chip-live capitalize">{mi.label} · {t.map} · {statusLabel(t.status)}{demo?" · demo":""}</span>
 <h1 className="text-4xl md:text-5xl font-black mt-3">{t.title}</h1>
 <p className="muted leading-relaxed mt-2 max-w-2xl">{t.description}</p>
 <div className="num grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
  {[[t.entry,"Entry"],[`${registered}/${t.slots}`,"Confirmed "+mi.unit],[t.startsAt,"Starts (IST)"],[mi.teamSize?`${mi.label} · team of ${mi.teamSize}`:"Mode unavailable","Format"]].map(([a,b])=>
  <div key={b} className="well"><b className="text-lg">{a}</b><div className="muted mt-1">{b}</div></div>)}
 </div>
 <div className="well mt-4"><div className="flex justify-between text-sm"><b>Slots filling</b><span className="muted">{pct}% · {Math.max(0,t.slots-registered)} left{registered>=t.slots?" · waitlist open":""}</span></div>
 <div className="slot-bar mt-3" role="progressbar" aria-label={capacityText(registered,t.slots,t.mode)} aria-valuetext={capacityText(registered,t.slots,t.mode)} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}><div className="slot-fill" style={{width:`${pct}%`}}/></div></div>
 <div className="well mt-4"><h2 className="font-black text-lg">Match timeline</h2>
 <ol className="timeline mt-2" aria-label="Match timeline">
  {timeline.map(step=><li key={step.label} className={`timeline-step is-${step.state}`}
    aria-current={step.state==="current"?"step":undefined}>
   <span className="timeline-marker" aria-hidden="true">{step.state==="done"?"✓":step.state==="blocked"?"!":""}</span>
   <span className="min-w-0"><span className="timeline-label block">{step.label}
    <span className="sr-only"> ({step.state})</span></span>
   <span className="timeline-meta block">{step.meta}</span></span></li>)}
 </ol></div>
 {row?.delayReason?<p className="alert alert-warning mt-5" role="status"><b>Delayed:</b> {row.delayReason}</p>:null}
 {row?.cancelReason?<p className="alert alert-error mt-5" role="status"><b>Cancelled:</b> {row.cancelReason}</p>:null}
 {errorMsg?<p className="alert alert-error mt-5" role="alert">{errorMsg}</p>:null}
 {loadError?<p className="alert alert-error mt-5" role="alert">Live details (participants, results, your registration) could not be loaded. Refresh to retry — nothing was changed.</p>:null}

 {/* Next action / join */}
 <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_auto] lg:items-start">
  <div className="well next-action">
   <h2 className="font-black text-xl">Your next step</h2>
   {demo?<p className="muted mt-2">Demo preview only — joining, check-in and room credentials need the live database and a signed-in account.</p>
   :!viewer?<><p className="muted mt-2">Sign in to join{registered>=t.slots?" the waitlist":""}, check in and receive room details at release time.</p>
     <Link className="btn mt-4" href={`/login?returnTo=${encodeURIComponent(`/tournaments/${slug}`)}`}>Login to join</Link></>
   :mine&&mine.status!=="cancelled"?<>
     <p className="mt-2"><span className={`badge capitalize ${mine.status==="confirmed"?"badge-success":mine.status==="waitlisted"?"badge-warning":""}`}>{mine.status}</span>{" "}
     <span className="muted">{mine.checkedInAt?`Checked in ${formatIST(mine.checkedInAt)}`:"Not checked in yet"}{mine.status==="waitlisted"&&mine.waitlistPosition?` · waitlist #${mine.waitlistPosition}`:""}</span></p>
     {next?<p className="muted mt-2">{next.label}{next.at?` (${formatIST(next.at)})`:""}</p>:null}
     <div className="mt-4 flex flex-wrap gap-3">
      {mine.status==="confirmed"&&!mine.checkedInAt?(checkinWin?.canCheckIn&&!cancelled
       ?<form action={checkIn}><input type="hidden" name="id" value={mine.id}/><input type="hidden" name="slug" value={slug}/><SubmitButton className="btn btn-lg" pendingText="Checking in…">Check in</SubmitButton></form>
       :<span><button className="btn btn-lg" type="button" disabled aria-describedby="checkin-opens">{cancelled?"Check-in unavailable":checkinWin?.state==="closed"?"Check-in closed":"Check in"}</button>
        <span id="checkin-opens" className="muted text-sm block mt-2">{cancelled?"Tournament cancelled.":checkinWin?.state==="closed"?`Check-in closed at ${formatIST(checkinWin.closesAt)}.`:checkinWin?`Check-in opens ${formatIST(checkinWin.opensAt)} — button enables then.`:"Check-in opens 30 minutes before start."}</span></span>):null}
      <Link className="btn2" href="/my-matches">Open in My Matches</Link>
      <form action={cancelRegistration}><input type="hidden" name="id" value={mine.id}/><button className="btn2" type="submit">Cancel registration</button></form>
     </div></>
   :joinOpen?<form action={joinTournament} className="mt-2 grid gap-4 sm:grid-cols-2">
     <input type="hidden" name="slug" value={slug}/>
     <input type="hidden" name="idempotencyKey" value={idempotencyKey}/>
     <label>Your Free Fire UID<input name="gameUid" required pattern={GAME_UID_PATTERN} title="Free Fire UID: 5-20 digits, no spaces" aria-describedby="uid-help" inputMode="numeric" autoComplete="off" defaultValue={viewer.gameUid??""} placeholder="e.g. 123456789"/>
      <span id="uid-help" className="muted text-sm block mt-1">Digits only, no spaces.</span></label>
     <label>Your in-game nickname<input name="nickname" required pattern={IGN_PATTERN} title="In-game nickname: 2-40 characters, no spaces" aria-describedby="ign-help" minLength={2} maxLength={40} autoComplete="off" placeholder="e.g. ShadowX"/>
      <span id="ign-help" className="muted text-sm block mt-1">One word, exactly as in game — no spaces.</span></label>
     {teamSize>1?<label className="sm:col-span-2">Teammates — {teamSize-1} required, one per line: <span className="muted">UID Nickname</span>
       <textarea name="roster" required rows={teamSize-1} className={fieldCls} title="One teammate per line: UID + one-word nickname, no spaces in nicknames" aria-describedby="roster-help" placeholder={"234567890 TeammateOne\n345678901 TeammateTwo"}/>
       <span id="roster-help" className="muted text-sm block mt-1">Exactly UID + one-word nickname per line. Nicknames cannot contain spaces.</span></label>:null}
     <div className="sm:col-span-2 flex flex-wrap items-center gap-3">
      <button className="btn btn-lg" type="submit">{registered>=t.slots?"Join waitlist":"Join free"}</button>
      <span className="muted text-sm">Double-tapping Join is safe — one registration per account.</span>
     </div></form>
   :<p className="muted mt-2">Registration is closed for this tournament{t.status==="completed"?" — see Results":""}.</p>}
  </div>
  {!demo&&viewer&&t.id?<form action={toggleSave}><input type="hidden" name="tournamentId" value={t.id}/>
   <button className="btn2" type="submit" aria-pressed={saved}>{saved?<BookmarkCheck size={16}/>:<Bookmark size={16}/>} {saved?"Saved":"Save tournament"}</button></form>:null}
 </div>

 {/* Room credentials: rendered only when the server check passed */}
 <div className={`well mt-5${room?" next-action":""}`}>
  <h2 className="font-black text-xl flex items-center gap-2">{room?<KeyRound size={20}/>:<Lock size={20}/>} Room details</h2>
  {room?<div className="mt-3 grid gap-3 sm:grid-cols-2">
    <div><div className="muted text-sm">Room ID</div><b className="num text-2xl tracking-wide select-all break-all">{room.roomId}</b></div>
    <div><div className="muted text-sm">Password</div><b className="num text-2xl tracking-wide select-all break-all">{room.roomPassword}</b></div>
    <p className="muted text-sm sm:col-span-2">Only for you — do not share. Access is logged.</p></div>
  :<p className="muted mt-2">{demo?"Hidden in demo mode."
     :!viewer?"Sign in, join and check in to see room details at release time."
     :mine?.status!=="confirmed"?"Only confirmed players receive room details."
     :!mine.checkedInAt?"Check in first — room details unlock for checked-in players at release time."
     :win&&now<win.release?`Room details release at ${formatIST(win.release)} for checked-in players.`
     :win&&now>win.closes?"The room release window has closed."
     :"Room details are not published yet. Refresh near start time."}</p>}
 </div>
 </div></section>

 <TournamentTabs initial={tab} panels={{
 overview:<div>
  <h2 className="text-2xl font-black">Overview</h2>
  <dl className="mt-5 grid gap-4 sm:grid-cols-2">
   {[["Mode / map",`${mi.label} · ${t.map}`],["Starts",startsAt?formatIST(startsAt):t.startsAt],
     ["Check-in opens",row?.checkinOpensAt?formatIST(row.checkinOpensAt):startsAt?formatIST(new Date(startsAt.getTime()-30*60000)):"30 minutes before start"],
     ["Room release",win?formatIST(win.release):"10 minutes before start, checked-in players only"],
     ["Registration closes",row?.registrationClosesAt?formatIST(row.registrationClosesAt):"At start / when slots fill (waitlist after)"],
     ["Entry / prize","Free entry · points table · no real money"]].map(([k,v])=>
   <div key={k} className="well"><dt className="muted text-sm">{k}</dt><dd className="font-bold mt-1">{v}</dd></div>)}
  </dl>
  <p className="muted mt-5 leading-relaxed">{t.description}</p>
 </div>,
 participants:<div>
  <h2 className="text-2xl font-black">Participants</h2>
  <p className="muted mt-2">Nicknames and check-in state only. Game UIDs and emails are never shown to other players.</p>
  {demo?<p className="muted mt-5">Participant list needs the live database.</p>
  :participants.length===0?<p className="state state-empty mt-5"><b>No registrations yet</b><br/>Be the first to join from “Your next step” above.</p>
  :<ul className="mt-5 grid gap-3 sm:grid-cols-2">
    {participants.map((p)=><li key={`${p.username??p.name}-${p.nickname??""}`} className="well flex items-center justify-between gap-3">
     <span><b>{p.nickname||"Player"}</b>{p.isMine?" (you)":""}
      {p.profilePublic&&p.username?<span className="muted"> · <Link className="underline" href={`/profile/${encodeURIComponent(p.username)}`}>@{p.username}</Link></span>:null}</span>
     <span className={`badge capitalize shrink-0 ${p.checkedInAt?"badge-success":p.status==="waitlisted"?"badge-warning":""}`}>{p.status}{p.checkedInAt?" · checked in":""}</span></li>)}
   </ul>}
 </div>,
 results:<div>
  <h2 className="text-2xl font-black">Results</h2>
  <p className="muted mt-2">Verified results only. Equal points and kills share the same rank.</p>
  {myProvisional?<p className="well mt-4">Your submitted result (#{myProvisional.placement??"—"}, {myProvisional.kills} kills, {myProvisional.points} pts) is <b>provisional</b> until an organizer verifies it.</p>:null}
  {demo?<p className="muted mt-5">Results need the live database.</p>
  :verified.length===0?<p className="state state-empty mt-5">No verified results yet{t.status==="completed"?" — verification is pending.":" — results appear after the match is verified."}</p>
  :<div className="table-wrap mt-5"><table className="data-table min-w-[560px]">
    <thead><tr className="muted text-sm"><th className="py-2 pr-3">Rank</th><th className="py-2 pr-3">Player</th><th className="py-2 pr-3">Placement</th><th className="py-2 pr-3">Kills</th><th className="py-2 pr-3">Breakdown</th><th className="py-2">Points</th></tr></thead>
    <tbody>{verified.map((r,i)=><tr key={r.id}>
     <td className="py-3 pr-3 font-black">{ranks[i]}</td>
     <td className="py-3 pr-3">{r.profilePublic&&r.username?<Link className="underline font-bold" href={`/profile/${encodeURIComponent(r.username)}`}>{r.name}</Link>:<span className="font-bold">{r.profilePublic?r.name:"Private player"}</span>}</td>
     <td className="py-3 pr-3">#{r.placement??"—"}</td><td className="py-3 pr-3">{r.kills}</td>
     <td className="py-3 pr-3 muted">{r.placementPoints} place + {r.killPoints} kills{r.penaltyPoints?` − ${r.penaltyPoints} penalty`:""}</td>
     <td className="py-3 font-black">{r.points}</td></tr>)}</tbody></table></div>}
 </div>,
 rules:<div>
  <h2 className="text-2xl font-black">Rules &amp; scoring</h2>
  <p className="muted mt-4 whitespace-pre-line leading-relaxed">{t.rules||"Standard Fire Arena rules: join with your registered UID, no teaming or hacks, screenshot proof required for results, organizer decision is final on disputes."}</p>
  <h3 className="font-black text-lg mt-7">Placement points (br-v1)</h3>
  <div className="mt-3 grid grid-cols-4 gap-3 sm:grid-cols-8">
   {Object.entries(PLACEMENT_POINTS).map(([place,pts])=><div key={place} className="well num text-center"><b>#{place}</b><div className="muted text-sm mt-1">{pts} pts</div></div>)}
  </div>
  <ul className="muted mt-5 list-disc space-y-2 pl-5 leading-relaxed">
   <li>Each kill = 1 point. Placements below #8 score 0 placement points.</li>
   <li>Total = placement points + kill points − penalty points (never below 0).</li>
   <li>Results stay provisional until verified against screenshot proof.</li>
   <li>Room ID/password release only to confirmed, checked-in players, inside the release window.</li>
  </ul>
 </div>}} />
 </div>}
