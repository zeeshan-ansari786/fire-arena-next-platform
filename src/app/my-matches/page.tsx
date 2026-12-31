import Link from "next/link";
import {redirect} from "next/navigation";
import {eq} from "drizzle-orm";
import {KeyRound,Lock} from "lucide-react";
import {cancelRegistration,checkIn,disputeResult,submitResult} from "@/app/actions";
import {db,hasDatabase} from "@/db";
import * as s from "@/db/schema";
import {checkInWindow,formatIST,statusLabel,tournamentPhase} from "@/lib/domain";
import {SubmitButton} from "@/components/submit-button";
import {actionFor,getViewer,myRegistrations,roomCredentialsFor,roomWindow} from "../tournaments/_server";

export default async function Page({searchParams}:{searchParams:Promise<{joined?:string;checkedin?:string;error?:string}>}){
 const {joined,checkedin,error}=await searchParams;
 const errorMsg=({"checkin-early":"Check-in is not open yet — the Check in button enables at the opens time shown on your match below.",
  "checkin-closed":"Check-in window has closed for that match.",
  "checkin-not-confirmed":"Only confirmed players can check in."} as Record<string,string>)[error??""];
 if(!hasDatabase||!db){
  return <div className="wrap py-12"><section className="panel p-8 md:p-12">
  <span className="chip chip-live">Demo mode</span><h1 className="text-5xl font-black mt-4">My Matches</h1>
  <p className="muted text-lg mt-3 max-w-2xl">No database is connected, so registrations, check-in and room details cannot be shown or faked. Connect the database and sign in for your real matches.</p>
  <Link className="btn mt-8" href="/tournaments">Browse demo tournaments</Link></section></div>;
 }
 const viewer=await getViewer();
 if(!viewer) redirect(`/login?returnTo=${encodeURIComponent("/my-matches")}`);
 const now=new Date();
 const regs=await myRegistrations(viewer.id);
 const [creds,myResults]=await Promise.all([
  roomCredentialsFor(regs.map(r=>r.t.id),viewer.id,now),
  db.select().from(s.results).where(eq(s.results.userId,viewer.id)),
 ]);
 const resultByTournament=new Map(myResults.map(r=>[r.tournamentId,r]));
 const upcoming=regs.filter(({t})=>t.startsAt.getTime()>now.getTime()-60*60000);
 const past=regs.filter(({t})=>t.startsAt.getTime()<=now.getTime()-60*60000).reverse();

 const card=({reg,t}:{reg:typeof s.registrations.$inferSelect;t:typeof s.tournaments.$inferSelect})=>{
  const room=creds.get(t.id);
  const win=roomWindow(t);
  const result=resultByTournament.get(t.id);
  const canSubmit=reg.status==="confirmed"&&now>=t.startsAt&&!result&&t.status!=="cancelled";
  return <article key={reg.id} className="card">
   <div className="flex flex-wrap items-start justify-between gap-3">
    <div><h3 className="text-2xl font-black"><Link className="underline" href={`/tournaments/${t.slug}`}>{t.title}</Link></h3>
    <p className="muted mt-1">{t.mode} · {t.map} · {formatIST(t.startsAt)}</p></div>
    <span className="chip">{statusLabel(tournamentPhase({status:t.status,startsAt:t.startsAt}))} · {reg.status}{reg.checkedInAt?" · checked in":""}</span>
   </div>
   <p className="mt-4 font-bold">{reg.status==="cancelled"?"Registration cancelled":actionFor(t,reg,now).label}</p>
   {reg.status==="waitlisted"&&reg.waitlistPosition?<p className="muted mt-1">Waitlist position #{reg.waitlistPosition} — you will be notified if a slot opens.</p>:null}
   {reg.roster?.length?<p className="muted mt-2 text-sm">Roster: {reg.roster.map(r=>r.nickname).join(", ")}</p>:null}

   <div className="well mt-4">
    <b className="flex items-center gap-2">{room?<KeyRound size={17}/>:<Lock size={17}/>} Room details</b>
    {room?<p className="mt-2">Room ID <b className="select-all">{room.roomId}</b> · Password <b className="select-all">{room.roomPassword}</b>
      <span className="muted block text-sm mt-1">Only for you — do not share. Access is logged.</span></p>
    :<p className="muted mt-1 text-sm">{reg.status!=="confirmed"?"Only confirmed players receive room details."
      :!reg.checkedInAt?"Check in first — details unlock at release time."
      :now<win.release?`Releases ${formatIST(win.release)} for checked-in players.`
      :now>win.closes?"Release window closed."
      :"Not published yet — refresh near start time."}</p>}
   </div>

   {result?<p className="well mt-4">Result: #{result.placement??"—"} · {result.kills} kills · {result.points} pts · <b>{result.verified?"verified":"provisional — awaiting verification"}</b></p>:null}

   <div className="mt-5 flex flex-wrap gap-3">
    {reg.status==="confirmed"&&!reg.checkedInAt&&t.status!=="cancelled"?(()=>{const win=checkInWindow({startsAt:t.startsAt,checkinOpensAt:t.checkinOpensAt,checkinClosesAt:t.checkinClosesAt,now});
     return win.canCheckIn?<form action={checkIn}><input type="hidden" name="id" value={reg.id}/><SubmitButton className="btn" pendingText="Checking in…">Check in</SubmitButton></form>
     :<span><button className="btn" type="button" disabled aria-describedby={`checkin-opens-${reg.id}`}>{win.state==="closed"?"Check-in closed":"Check in"}</button>
      <span id={`checkin-opens-${reg.id}`} className="muted text-sm block mt-2">{win.state==="closed"?`Check-in closed at ${formatIST(win.closesAt)}.`:`Check-in opens ${formatIST(win.opensAt)} — button enables then.`}</span></span>})():null}
    <Link className="btn2" href={`/tournaments/${t.slug}`}>Tournament page</Link>
    {reg.status!=="cancelled"&&now<t.startsAt?<form action={cancelRegistration}><input type="hidden" name="id" value={reg.id}/><SubmitButton className="btn2" pendingText="Cancelling…">Cancel registration</SubmitButton></form>:null}
   </div>

   {canSubmit?<form action={submitResult} className="well mt-5 grid gap-4 sm:grid-cols-3">
    <input type="hidden" name="tournamentId" value={t.id}/>
    <label>Your placement<input name="placement" type="number" min={1} max={48} required placeholder="1"/></label>
    <label>Your kills<input name="kills" type="number" min={0} max={100} required placeholder="0"/></label>
    <label>Screenshot proof path<input name="proofPath" placeholder="Uploaded proof reference"/></label>
    <div className="sm:col-span-3 flex flex-wrap items-center gap-3"><SubmitButton className="btn" pendingText="Submitting result…">Submit result</SubmitButton>
    <span className="muted text-sm">Stays provisional until an organizer verifies it.</span></div></form>:null}

   {result?<form action={disputeResult} className="mt-4 flex flex-wrap items-end gap-3">
    <input type="hidden" name="tournamentId" value={t.id}/><input type="hidden" name="resultId" value={result.id}/>
    <label className="min-w-[240px] flex-1">Dispute this result<input name="reason" required maxLength={1000} placeholder="What is wrong?"/></label>
    <SubmitButton className="btn2" pendingText="Opening dispute…">Open dispute</SubmitButton></form>:null}
  </article>;
 };

 return <div className="wrap py-12">
 <span className="chip chip-live">Your registrations</span>
 <h1 className="text-5xl font-black mt-4">My Matches</h1>
 <p className="muted text-lg mt-2">Check-in, room release, results and disputes — only your own data.</p>
 {joined?<p className="alert alert-success mt-6" role="status">{joined==="waitlisted"?"You are on the waitlist. We will notify you if a slot opens.":"Slot confirmed. Watch the check-in time below."}</p>:null}
 {checkedin==="1"?<p className="alert alert-success mt-6" role="status"><b>Checked in ✓</b> Next step: room ID/password appear on your match below at room release (10 minutes before start) for checked-in players — refresh this page then and join the room with your registered UID and nickname.</p>:null}
 {errorMsg?<p className="alert alert-error mt-6" role="alert">{errorMsg}</p>:null}

 <h2 className="text-2xl font-black mt-10">Upcoming &amp; live</h2>
 {upcoming.length?<div className="grid gap-5 mt-5 lg:grid-cols-2">{upcoming.map(card)}</div>
 :<section className="panel mt-5 p-8 text-center"><p className="muted">No upcoming matches.</p>
   <Link className="btn mt-5" href="/tournaments">Find a tournament</Link></section>}

 <h2 className="text-2xl font-black mt-12">Past</h2>
 {past.length?<div className="grid gap-5 mt-5 lg:grid-cols-2">{past.map(card)}</div>
 :<p className="muted mt-4">No past matches yet.</p>}
 </div>}
