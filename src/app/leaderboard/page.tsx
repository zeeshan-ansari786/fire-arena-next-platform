import Link from "next/link";
import {FilterForm} from "@/components/filter-form";
import {and,eq,sql} from "drizzle-orm";
import {toggleFollow} from "@/app/actions";
import {db,hasDatabase} from "@/db";
import * as s from "@/db/schema";
import {competitionRanks,fieldCls,fieldStyle,getViewer,pageParam} from "../tournaments/_server";

const PAGE_SIZE=20;
type Row={userId:string;name:string;username:string|null;profilePublic:boolean;points:number;kills:number;wins:number;matches:number;bestPlacement:number|null};

export default async function Page({searchParams}:{searchParams:Promise<{mode?:string;page?:string}>}){
 const sp=await searchParams;
 const mode=(sp.mode??"").slice(0,40);
 const page=pageParam(sp.page);
 const viewer=await getViewer();

 let rows:Row[]=[]; let total=0; let error=false; let following=new Set<string>();
 if(hasDatabase&&db){
  try{
   const conds=[eq(s.results.verified,true),...(mode?[eq(s.tournaments.mode,mode)]:[])];
   const agg=db.select({
     userId:s.results.userId,name:s.user.name,username:s.user.username,profilePublic:s.user.profilePublic,
     points:sql<number>`coalesce(sum(${s.results.points}),0)::int`,
     kills:sql<number>`coalesce(sum(${s.results.kills}),0)::int`,
     wins:sql<number>`count(*) filter (where ${s.results.placement}=1)::int`,
     matches:sql<number>`count(*)::int`,
     bestPlacement:sql<number|null>`min(${s.results.placement})`,
   }).from(s.results)
     .innerJoin(s.user,eq(s.user.id,s.results.userId))
     .innerJoin(s.tournaments,eq(s.tournaments.id,s.results.tournamentId))
     .where(and(...conds))
     .groupBy(s.results.userId,s.user.name,s.user.username,s.user.profilePublic);
   const [pageRows,countRows]=await Promise.all([
     agg.orderBy(sql`sum(${s.results.points}) desc`,sql`sum(${s.results.kills}) desc`,
       sql`count(*) filter (where ${s.results.placement}=1) desc`,s.user.name)
       .limit(PAGE_SIZE).offset((page-1)*PAGE_SIZE),
     db.select({n:sql<number>`count(distinct ${s.results.userId})::int`}).from(s.results)
       .innerJoin(s.tournaments,eq(s.tournaments.id,s.results.tournamentId)).where(and(...conds)),
   ]);
   rows=pageRows.filter((r):r is Row=>Boolean(r.userId));
   total=Number(countRows[0]?.n??0);
   if(viewer){
     const f=await db.select({id:s.follows.followingId}).from(s.follows).where(eq(s.follows.followerId,viewer.id));
     following=new Set(f.map(x=>x.id));
   }
  }catch{ error=true; }
 }
 // Ties: equal points + kills + wins share a rank (competition ranking, offset by page).
 const localRanks=competitionRanks(rows,r=>`${r.points}:${r.kills}:${r.wins}`);
 const ranks=localRanks.map(r=>r+(page-1)*PAGE_SIZE);
 const pages=Math.max(1,Math.ceil(total/PAGE_SIZE));
 const href=(p:number)=>`/leaderboard?${new URLSearchParams({...(mode?{mode}:{}),...(p>1?{page:String(p)}:{})}).toString()}`.replace(/\?$/,"");

 return <div className="wrap py-12">
 <section className="panel hero p-8 md:p-12"><div className="hero-grid"/><div className="hero-glow"/><div className="relative">
 <span className="chip chip-live">Verified results only</span>
 <h1 className="text-5xl md:text-6xl font-black mt-4">Leaderboard</h1>
 <p className="muted text-lg mt-3">Ranked by verified points, then kills, then wins. Equal points, kills and wins share the same rank. Provisional results never count.</p>
 </div></section>

 <FilterForm className="panel mt-8 p-5 flex flex-wrap items-end gap-4" ariaLabel="Filter leaderboard">
  <label className="min-w-[200px]">Mode<select name="mode" defaultValue={mode} className={fieldCls} style={fieldStyle}>
   <option value="">All modes</option>{["Solo","Duo","Squad"].map(m=><option key={m} value={m}>{m}</option>)}</select></label>
  <button className="btn" type="submit">Apply</button>
  {mode?<Link scroll={false} className="btn2" href="/leaderboard">Clear</Link>:null}
 </FilterForm>

 <section className="panel mt-6 min-h-[320px] p-6 md:p-8">
 {!hasDatabase?<div className="text-center py-8"><h2 className="text-2xl font-black">No leaderboard in demo mode</h2>
   <p className="muted mt-2">No database is connected, so there are no verified results to rank. Demo players are never invented.</p>
   <Link className="btn mt-6" href="/tournaments">Browse demo tournaments</Link></div>
 :error?<div className="text-center py-8" role="alert"><h2 className="text-2xl font-black">Leaderboard could not be loaded</h2>
   <p className="muted mt-2">Please retry in a moment.</p><Link className="btn mt-6" scroll={false} href={href(page)}>Retry</Link></div>
 :rows.length===0?<div className="text-center py-8"><h2 className="text-2xl font-black">No verified results{mode?` in ${mode}`:""} yet</h2>
   <p className="muted mt-2">Players appear here after their first result is verified.</p>
   <Link className="btn mt-6" href="/tournaments">Find a tournament</Link></div>
 :<div className="overflow-x-auto"><table className="w-full min-w-[680px] text-left">
   <thead><tr className="muted text-sm"><th className="py-2 pr-3">Rank</th><th className="py-2 pr-3">Player</th><th className="py-2 pr-3">Points</th><th className="py-2 pr-3">Kills</th><th className="py-2 pr-3">Wins</th><th className="py-2 pr-3">Matches</th><th className="py-2 pr-3">Best</th><th className="py-2">Follow</th></tr></thead>
   <tbody>{rows.map((r,i)=><tr key={r.userId} className="border-t" style={{borderColor:"var(--border)"}}>
    <td className="py-3 pr-3 font-black text-lg">{ranks[i]}</td>
    <td className="py-3 pr-3">{r.profilePublic
      ?<>{r.username?<Link className="underline font-bold" href={`/profile/${encodeURIComponent(r.username)}`}>{r.name}</Link>:<span className="font-bold">{r.name}</span>}
        {r.username?<span className="muted"> @{r.username}</span>:null}{viewer?.id===r.userId?<span className="chip ml-2">you</span>:null}</>
      :<span className="font-bold">Private player</span>}</td>
    <td className="py-3 pr-3 font-black">{r.points}</td><td className="py-3 pr-3">{r.kills}</td>
    <td className="py-3 pr-3">{r.wins}</td><td className="py-3 pr-3">{r.matches}</td>
    <td className="py-3 pr-3">{r.bestPlacement?`#${r.bestPlacement}`:"—"}</td>
    <td className="py-3">{viewer&&viewer.id!==r.userId&&r.profilePublic
      ?<form action={toggleFollow}><input type="hidden" name="followingId" value={r.userId}/>
        <button className="btn2" type="submit" aria-pressed={following.has(r.userId)}>{following.has(r.userId)?"Following":"Follow"}</button></form>
      :<span className="muted text-sm">{viewer?.id===r.userId?"—":viewer?"—":"Login to follow"}</span>}</td>
   </tr>)}</tbody></table></div>}
 </section>

 {total>PAGE_SIZE?<nav className="mt-8 flex items-center justify-center gap-3" aria-label="Leaderboard pages">
  {page>1?<Link className="btn2" scroll={false} href={href(page-1)}>← Previous</Link>:null}
  <span className="muted text-sm">Page {page} of {pages} · {total} ranked players</span>
  {page<pages?<Link className="btn2" scroll={false} href={href(page+1)}>Next →</Link>:null}
 </nav>:null}
 </div>}
