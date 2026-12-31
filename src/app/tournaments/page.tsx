import Link from "next/link";
import {FilterForm} from "@/components/filter-form";
import {eq} from "drizzle-orm";
import {listTournaments} from "@/lib/tournaments";
import {TournamentCard} from "@/components/tournament-card";
import {db,hasDatabase} from "@/db";
import {savedTournaments} from "@/db/schema";
import {fieldCls,fieldStyle,getViewer,pageParam} from "./_server";

type SP={q?:string;mode?:string;map?:string;status?:string;sort?:string;page?:string};
const STATUSES=["open","checkin","live","completed"];
const SORTS=[["soonest","Starting soonest"],["latest","Recently added"]] as const;

export default async function Page({searchParams}:{searchParams:Promise<SP>}){
 const sp=await searchParams;
 const q=(sp.q??"").trim().slice(0,80);
 const mode=(sp.mode??"").slice(0,40), map=(sp.map??"").slice(0,40);
 const status=STATUSES.includes(sp.status??"")?sp.status!:"";
 const sort=sp.sort==="latest"?"latest":"soonest";
 const page=pageParam(sp.page);
 const [{items:rawItems,source,error},facets,viewer]=await Promise.all([
   listTournaments({q:q||undefined,mode:mode||undefined,map:map||undefined,status:status||undefined,sort,page}),
   listTournaments({}),
   getViewer(),
 ]);
 // Demo data has no ISO dates / server sort, so order it here; DB rows arrive sorted.
 const items=source==="demo"&&sort==="latest"?[...rawItems].reverse():rawItems;
 const modes=[...new Set(["Solo","Duo","Squad",...facets.items.map(t=>t.mode),...(mode?[mode]:[])])];
 const maps=[...new Set(["Bermuda","Purgatory","Kalahari","Alpine",...facets.items.map(t=>t.map),...(map?[map]:[])])];
 const hasFilters=Boolean(q||mode||map||status||sort!=="soonest");
 let savedIds=new Set<string>();
 if(viewer&&db&&hasDatabase){
   try{const rows=await db.select({id:savedTournaments.tournamentId}).from(savedTournaments).where(eq(savedTournaments.userId,viewer.id));
   savedIds=new Set(rows.map(r=>r.id));}catch{/* saved state is optional */}
 }
 const pageHref=(p:number)=>{const u=new URLSearchParams();if(q)u.set("q",q);if(mode)u.set("mode",mode);if(map)u.set("map",map);if(status)u.set("status",status);if(sort!=="soonest")u.set("sort",sort);if(p>1)u.set("page",String(p));const s=u.toString();return `/tournaments${s?`?${s}`:""}`;};

 return <div className="wrap py-12">
 <section className="panel hero p-8 md:p-12"><div className="hero-grid"/><div className="hero-glow"/>
 <div className="relative"><span className="chip chip-live">{source==="demo"?"Demo data — not live rooms":source==="error"?"Service issue":"Live rooms"}</span>
 <h1 className="text-5xl md:text-6xl font-black mt-4">Tournaments</h1>
 <p className="muted text-lg mt-3">Solo, duo and squad custom rooms — check-in, timed room release, public points. Free entry, no real money.</p></div></section>

 <FilterForm className="panel mt-8 p-5 md:p-6" ariaLabel="Filter tournaments">
  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
   <label className="lg:col-span-2">Search<input name="q" defaultValue={q} placeholder="Title, mode or map" maxLength={80}/></label>
   <label>Mode<select name="mode" defaultValue={mode} className={fieldCls} style={fieldStyle}><option value="">All modes</option>{modes.map(m=><option key={m} value={m}>{m}</option>)}</select></label>
   <label>Map<select name="map" defaultValue={map} className={fieldCls} style={fieldStyle}><option value="">All maps</option>{maps.map(m=><option key={m} value={m}>{m}</option>)}</select></label>
   <label>Status<select name="status" defaultValue={status} className={fieldCls} style={fieldStyle}><option value="">All statuses</option>{STATUSES.map(s=><option key={s} value={s}>{s[0].toUpperCase()+s.slice(1)}</option>)}</select></label>
   <label>Sort<select name="sort" defaultValue={sort} className={fieldCls} style={fieldStyle}>{SORTS.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label>
  </div>
  <div className="mt-5 flex flex-wrap items-center gap-3">
   <button className="btn" type="submit">Apply filters</button>
   {hasFilters?<Link scroll={false} className="btn2" href="/tournaments">Clear all</Link>:null}
   <span className="muted text-sm">Filters live in the URL — copy the link to share this exact view.</span>
  </div>
 </FilterForm>

 {source==="demo"?<div className="well mt-6" role="note"><b>Demo mode.</b> <span className="muted">No database is connected, so these are sample rooms for preview only. Joining, saving and room credentials need the live database.</span></div>:null}

 <div className="mt-8 min-h-[360px]">
 {source==="error"?<section className="panel p-8 text-center" role="alert">
   <h2 className="text-2xl font-black">Tournaments could not be loaded</h2>
   <p className="muted mt-2">{error??"Tournament service unavailable. Please retry."}</p>
   <Link className="btn mt-6" scroll={false} href={pageHref(page)}>Retry</Link></section>
 :items.length===0?<section className="panel p-8 text-center">
   <h2 className="text-2xl font-black">No tournaments match</h2>
   <p className="muted mt-2">{hasFilters?"Try a different search, mode, map or status.":"No rooms are scheduled yet. Check back soon."}</p>
   {hasFilters?<Link scroll={false} className="btn mt-6" href="/tournaments">Clear filters</Link>:null}</section>
 :<div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
   {items.map(t=><TournamentCard key={t.slug} t={t} saved={t.id?savedIds.has(t.id):false} canSave={Boolean(viewer&&t.id)}/>)}
  </div>}
 </div>

 {source!=="demo"&&source!=="error"&&(page>1||items.length>=24)?<nav className="mt-8 flex items-center justify-center gap-3" aria-label="Tournament pages">
  {page>1?<Link className="btn2" scroll={false} href={pageHref(page-1)}>← Previous</Link>:null}
  <span className="muted text-sm">Page {page}</span>
  {items.length>=24?<Link className="btn2" scroll={false} href={pageHref(page+1)}>Next →</Link>:null}
 </nav>:null}
 </div>}
