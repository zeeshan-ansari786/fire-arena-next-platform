import Link from "next/link";
import {redirect} from "next/navigation";
import {and,asc,eq,sql} from "drizzle-orm";
import {db,hasDatabase} from "@/db";
import * as s from "@/db/schema";
import {ACHIEVEMENTS,achievementsFor,formatIST} from "@/lib/domain";
import {getViewer,recentVerified,verifiedStats} from "../tournaments/_server";

export default async function Page(){
 if(!hasDatabase||!db){
  return <div className="wrap py-12"><section className="panel p-8 md:p-12">
  <span className="chip chip-live">Demo mode</span><h1 className="text-5xl font-black mt-4">Statistics</h1>
  <p className="muted text-lg mt-3 max-w-2xl">No database is connected, so there are no verified results to analyse. Demo statistics are never invented.</p>
  <Link className="btn mt-8" href="/tournaments">Browse demo tournaments</Link></section></div>;
 }
 const viewer=await getViewer();
 if(!viewer) redirect(`/login?returnTo=${encodeURIComponent("/statistics")}`);

 const [stats,recent,byMode,checkins]=await Promise.all([
  verifiedStats(viewer.id),
  recentVerified(viewer.id,10),
  db.select({mode:s.tournaments.mode,matches:sql<number>`count(*)::int`,
     wins:sql<number>`count(*) filter (where ${s.results.placement}=1)::int`,
     kills:sql<number>`coalesce(sum(${s.results.kills}),0)::int`,
     points:sql<number>`coalesce(sum(${s.results.points}),0)::int`,
     bestPlacement:sql<number|null>`min(${s.results.placement})`})
    .from(s.results).innerJoin(s.tournaments,eq(s.tournaments.id,s.results.tournamentId))
    .where(and(eq(s.results.userId,viewer.id),eq(s.results.verified,true)))
    .groupBy(s.tournaments.mode).orderBy(asc(s.tournaments.mode)),
  db.select({n:sql<number>`count(*)::int`}).from(s.registrations)
    .where(and(eq(s.registrations.userId,viewer.id),sql`${s.registrations.checkedInAt} is not null`)),
 ]);
 const trend=[...recent].reverse(); // oldest → newest
 const maxPoints=Math.max(1,...trend.map(x=>x.r.points));
 const squadMatches=byMode.filter(m=>/squad|4v4/i.test(m.mode)).reduce((a,m)=>a+Number(m.matches),0);
 const earnedIds=new Set(achievementsFor({matches:stats.matches,wins:stats.wins,bestKills:stats.bestKills,
   bestPlacement:stats.bestPlacement,checkins:Number(checkins[0]?.n??0),squadMatches}));
 const placementBuckets=[["#1 (Booyah)",stats.wins],["Top 3",stats.podiums],["Matches",stats.matches]] as const;

 return <div className="wrap py-12">
 <span className="chip chip-live">Verified results only</span>
 <h1 className="text-5xl font-black mt-4">Your statistics</h1>
 <p className="muted text-lg mt-2">Provisional results are excluded until an organizer verifies them.</p>

 {stats.matches===0?<section className="panel mt-8 p-8 text-center">
   <h2 className="text-2xl font-black">No verified matches yet</h2>
   <p className="muted mt-2">Play a room, submit your result with screenshot proof, and your real stats will build here.</p>
   <Link className="btn mt-6" href="/tournaments">Find a tournament</Link></section>
 :<>
 <section className="card mt-8"><h2 className="font-black text-2xl">Overview</h2>
  <div className="well mt-4 grid grid-cols-2 gap-3 text-center sm:grid-cols-4 lg:grid-cols-8">
   {[[stats.matches,"Matches"],[stats.wins,"Wins"],[stats.podiums,"Podiums"],[stats.kills,"Kills"],[stats.points,"Points"],
     [stats.bestPlacement?`#${stats.bestPlacement}`:"—","Best place"],[stats.bestKills,"Best kills"],
     [stats.avgPlacement??"—","Avg place"]].map(([v,l])=>
   <div key={l as string}><b className="text-xl">{v}</b><div className="muted text-xs mt-1">{l}</div></div>)}
  </div>
  <div className="mt-5 grid gap-3 sm:grid-cols-3">
   {placementBuckets.map(([label,n])=><div key={label} className="well">
     <div className="flex justify-between text-sm"><b>{label}</b><span className="muted">{n}/{stats.matches}</span></div>
     <div className="slot-bar mt-3"><div className="slot-fill" style={{width:`${stats.matches?Math.round((Number(n)/stats.matches)*100):0}%`}}/></div>
   </div>)}
  </div>
 </section>

 <div className="grid gap-5 mt-6 lg:grid-cols-2">
  <section className="card"><h2 className="font-black text-xl">Points trend — last {trend.length} verified</h2>
   <div className="mt-6 flex h-44 items-end gap-2" role="img"
     aria-label={`Points per match, oldest to newest: ${trend.map(x=>x.r.points).join(", ")}`}>
    {trend.map(({r,t})=><div key={r.id} className="flex flex-1 flex-col items-center gap-2" title={`${t.title}: ${r.points} pts`}>
      <span className="text-xs font-bold">{r.points}</span>
      <div className="slot-fill w-full rounded-t-lg" style={{height:`${Math.max(6,Math.round((r.points/maxPoints)*120))}px`}}/>
      <span className="muted text-[10px]">#{r.placement??"—"}</span></div>)}
   </div>
   <p className="muted text-sm mt-3">Oldest → newest. Label under each bar is your placement.</p>
  </section>

  <section className="card"><h2 className="font-black text-xl">By mode</h2>
   <div className="mt-4 overflow-x-auto"><table className="w-full min-w-[420px] text-left">
    <thead><tr className="muted text-sm"><th className="py-2 pr-3">Mode</th><th className="py-2 pr-3">Matches</th><th className="py-2 pr-3">Wins</th><th className="py-2 pr-3">Kills</th><th className="py-2 pr-3">Points</th><th className="py-2">Best</th></tr></thead>
    <tbody>{byMode.map(m=><tr key={m.mode} className="border-t" style={{borderColor:"var(--border)"}}>
     <td className="py-3 pr-3 font-bold">{m.mode}</td><td className="py-3 pr-3">{m.matches}</td><td className="py-3 pr-3">{m.wins}</td>
     <td className="py-3 pr-3">{m.kills}</td><td className="py-3 pr-3 font-black">{m.points}</td>
     <td className="py-3">{m.bestPlacement?`#${m.bestPlacement}`:"—"}</td></tr>)}</tbody></table></div>
  </section>
 </div>

 <section className="card mt-6"><h2 className="font-black text-xl">Achievement progress</h2>
  <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
   {ACHIEVEMENTS.map(([id,name,desc])=><li key={id} className="well" style={{opacity:earnedIds.has(id)?1:.55}}>
    <b>{name}</b><span className="chip ml-2">{earnedIds.has(id)?"earned":"locked"}</span>
    <div className="muted text-sm mt-1">{desc}</div></li>)}
  </ul>
  <p className="muted text-sm mt-4">Derived from your verified results and {Number(checkins[0]?.n??0)} check-in(s).</p>
 </section>

 <section className="card mt-6"><h2 className="font-black text-xl">Recent verified matches</h2>
  <ul className="mt-4 space-y-3">{recent.map(({r,t})=>
   <li key={r.id} className="well flex flex-wrap justify-between gap-2">
    <span><Link className="font-bold underline" href={`/tournaments/${t.slug}?tab=results`}>{t.title}</Link>
    <span className="muted block text-sm">{t.mode} · {t.map} · {formatIST(t.startsAt)}</span></span>
    <b>#{r.placement??"—"} · {r.kills} kills · {r.points} pts</b></li>)}</ul>
 </section>
 </>}
 </div>}
