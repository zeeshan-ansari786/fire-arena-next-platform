import Link from "next/link";
import {redirect} from "next/navigation";
import {desc,eq,sql} from "drizzle-orm";
import {ArrowRight,Bell,CalendarClock,Trophy} from "lucide-react";
import {markNotificationsRead} from "@/app/actions";
import {db,hasDatabase} from "@/db";
import * as s from "@/db/schema";
import {formatIST} from "@/lib/domain";
import {SubmitButton} from "@/components/submit-button";
import {actionFor,getViewer,myRegistrations,verifiedStats} from "../tournaments/_server";

export default async function Page(){
 if(!hasDatabase||!db){
  return <div className="wrap py-12"><section className="panel hero p-8 md:p-12"><div className="hero-grid"/><div className="hero-glow"/>
  <div className="relative"><span className="chip chip-live">Demo mode</span>
  <h1 className="text-5xl font-black mt-4">Player dashboard</h1>
  <p className="muted text-lg mt-3 max-w-2xl">No database is connected, so there is no account, match or notification data to show — nothing here is faked. Connect the database and sign in to see your real next match, check-in and results.</p>
  <div className="mt-8 flex flex-wrap gap-3"><Link className="btn" href="/tournaments">Browse demo tournaments <ArrowRight className="arrow-move" size={17}/></Link>
  <Link className="btn2" href="/leaderboard">Leaderboard</Link></div></div></section></div>;
 }
 const viewer=await getViewer();
 if(!viewer) redirect(`/login?returnTo=${encodeURIComponent("/dashboard")}`);

 const now=new Date();
 const [regs,notes,stats,savedCount]=await Promise.all([
  myRegistrations(viewer.id),
  db.select().from(s.notifications).where(eq(s.notifications.userId,viewer.id)).orderBy(desc(s.notifications.createdAt)).limit(8),
  verifiedStats(viewer.id),
  db.select({n:sql<number>`count(*)::int`}).from(s.savedTournaments).where(eq(s.savedTournaments.userId,viewer.id)),
 ]);
 const active=regs.filter(({reg,t})=>reg.status!=="cancelled"&&t.status!=="cancelled"&&t.startsAt.getTime()>now.getTime()-60*60000);
 const next=active[0]??null;
 const upcoming=active.slice(0,4);
 const unread=notes.filter(n=>!n.readAt).length;

 return <div className="wrap density-compact py-12">
 <span className="chip chip-live">Player command center</span>
 <h1 className="text-5xl font-black mt-4">Welcome, {viewer.name}</h1>
 <p className="muted text-lg mt-2">Your real next action, matches and notifications.</p>

 <section className="panel hero mt-8 p-6 md:p-8"><div className="hero-grid"/><div className="hero-glow"/><div className="relative">
  <h2 className="font-black text-2xl flex items-center gap-2"><CalendarClock size={24}/> Next action</h2>
  {next?<div className="mt-4">
    <p className="text-xl font-bold">{next.t.title} <span className="chip capitalize ml-1">{next.reg.status}</span></p>
    <p className="muted mt-1">{next.t.mode} · {next.t.map} · {formatIST(next.t.startsAt)}{next.reg.checkedInAt?" · checked in":""}</p>
    <p className="mt-3 font-bold">{actionFor(next.t,next.reg,now).label}</p>
    <div className="mt-5 flex flex-wrap gap-3">
     <Link className="btn" href={`/tournaments/${next.t.slug}`}>Open tournament <ArrowRight className="arrow-move" size={17}/></Link>
     <Link className="btn2" href="/my-matches">My Matches</Link>
    </div></div>
  :<div className="mt-4"><p className="muted">No upcoming match. Join a free room to get your next check-in here.</p>
    <Link className="btn mt-5" href="/tournaments">Find a tournament <ArrowRight className="arrow-move" size={17}/></Link></div>}
 </div></section>

 <div className="grid gap-5 mt-6 md:grid-cols-3">
  <section className="card">
   <h2 className="font-black text-xl">My matches</h2>
   {upcoming.length?<ul className="mt-4 space-y-3">{upcoming.map(({reg,t})=>
    <li key={reg.id} className="well"><Link className="font-bold underline" href={`/tournaments/${t.slug}`}>{t.title}</Link>
    <div className="muted text-sm mt-1 capitalize">{reg.status} · {formatIST(t.startsAt)}</div>
    <div className="text-sm mt-1">{actionFor(t,reg,now).label}</div></li>)}</ul>
   :<p className="muted mt-3">Nothing scheduled yet.</p>}
   <Link className="btn2 mt-5" href="/my-matches">All my matches</Link>
  </section>

  <section className="card">
   <h2 className="font-black text-xl flex items-center gap-2"><Bell size={20}/> Notifications{unread?` (${unread} new)`:""}</h2>
   {notes.length?<><ul className="mt-4 space-y-3">{notes.map(n=>
    <li key={n.id} className="well"><b>{n.title}</b>{!n.readAt?<span className="chip ml-2">new</span>:null}
    <div className="muted text-sm mt-1">{n.body}</div>
    <div className="muted text-xs mt-1">{formatIST(n.createdAt)}</div>
    {n.href&&n.href.startsWith("/")&&!n.href.startsWith("//")?<Link className="underline text-sm font-bold" href={n.href}>Open</Link>:null}</li>)}</ul>
    {unread?<form action={markNotificationsRead} className="mt-5"><SubmitButton className="btn2" pendingText="Marking read…">Mark all read</SubmitButton></form>:null}</>
   :<p className="muted mt-3">No notifications yet. Slot, check-in and result updates will appear here.</p>}
  </section>

  <section className="card">
   <h2 className="font-black text-xl flex items-center gap-2"><Trophy size={20}/> Verified performance</h2>
   {stats.matches?<div className="well mt-4 grid grid-cols-3 gap-2 text-center">
     <div><b className="text-xl">{stats.points}</b><div className="muted text-xs mt-1">Points</div></div>
     <div><b className="text-xl">{stats.kills}</b><div className="muted text-xs mt-1">Kills</div></div>
     <div><b className="text-xl">{stats.wins}</b><div className="muted text-xs mt-1">Wins</div></div>
     <div><b>{stats.matches}</b><div className="muted text-xs mt-1">Matches</div></div>
     <div><b>{stats.bestPlacement?`#${stats.bestPlacement}`:"—"}</b><div className="muted text-xs mt-1">Best place</div></div>
     <div><b>{Number(savedCount[0]?.n??0)}</b><div className="muted text-xs mt-1">Saved rooms</div></div></div>
   :<p className="muted mt-3">No verified results yet — stats appear only after an organizer verifies a result. Nothing is estimated.</p>}
   <div className="mt-5 flex flex-wrap gap-2">
    <Link className="btn2" href="/statistics">Statistics</Link>
    <Link className="btn2" href="/profile">Profile</Link>
    <Link className="btn2" href="/leaderboard">Leaderboard</Link>
   </div>
  </section>
 </div>
 </div>}
