import Link from "next/link"; import {ArrowRight,ShieldCheck,Timer,Trophy} from "lucide-react";
import {listTournaments} from "@/lib/tournaments"; import {TournamentCard} from "@/components/tournament-card"; import {Reveal} from "@/components/reveal";
export default async function Home(){const{items,source}=await listTournaments();return <div className="wrap">
<section className="panel hero rise mt-8 p-8 md:p-14">
<div className="hero-grid"/><div className="hero-glow"/>
<svg className="hero-ring" viewBox="0 0 200 200" fill="none" aria-hidden="true">
 <g className="spin"><circle cx="100" cy="100" r="88" stroke="var(--border-strong)" strokeWidth="1.5" strokeDasharray="6 10"/>
 <circle className="orbit-dot" cx="100" cy="12" r="7" fill="var(--accent)"/></g>
 <g className="spin-rev"><circle cx="100" cy="100" r="62" stroke="var(--primary)" strokeOpacity=".8" strokeWidth="2.5" strokeDasharray="40 26"/>
 <circle className="orbit-dot-2" cx="162" cy="100" r="6" fill="var(--primary)"/></g>
 <circle cx="100" cy="100" r="34" fill="var(--well)" stroke="var(--border)"/>
 <text x="100" y="109" textAnchor="middle" fontSize="24" fontWeight="900" fill="var(--accent)">FA</text></svg>
<div className="relative max-w-3xl">
<span className="chip chip-live">Custom rooms open · {source} data</span>
<h1 className="text-5xl md:text-7xl font-black leading-[.95] mt-6">Your next room<br/>is <span className="grad-text">ready</span> when<br/>you are.</h1>
<p className="muted text-lg leading-relaxed max-w-2xl mt-5">Free Fire custom rooms with check-in, timed room ID release, placement + kill points and verified results.</p>
<div className="flex gap-3 flex-wrap mt-8"><Link className="btn btn-lg" href="/tournaments">Browse tournaments <ArrowRight className="arrow-move" size={17}/></Link><Link className="btn2 btn-lg" href="/register">Create account</Link></div>
<div className="grid grid-cols-3 gap-3 mt-10 max-w-xl">
 {[["48","Solo slots"],["Timed","Room release"],["Public","Points table"]].map(([a,b])=><div className="well text-center" key={b}><b className="text-base sm:text-xl whitespace-nowrap">{a}</b><div className="muted text-xs mt-1">{b}</div></div>)}
</div></div></section>
<section className="mt-16"><Reveal><div className="flex items-end justify-between gap-4"><div><span className="chip">Live now</span><h2 className="text-3xl md:text-4xl font-black mt-3">Open tournaments</h2></div>
<Link className="btn2 hide-mobile" href="/tournaments">View all <ArrowRight className="arrow-move" size={16}/></Link></div></Reveal>
<div className="grid md:grid-cols-3 gap-5 mt-7">{items.map((t,i)=><Reveal key={t.slug} delay={i*110}><TournamentCard t={t}/></Reveal>)}</div></section>
<section className="panel mt-16 p-8 md:p-10"><Reveal><h2 className="text-3xl font-black">How it works</h2></Reveal>
<div className="grid md:grid-cols-3 gap-5 mt-7">
{[[ShieldCheck,"Register & check in","Slot lock hota hai, waitlist fair rehta hai."],[Timer,"Room ID unlocks on time","Sirf checked-in players ko timed release."],[Trophy,"Points table stays public","Placement + kill points, verified results."]].map(([Icon,title,text],i)=>{
 const I=Icon as typeof ShieldCheck;return <Reveal key={title as string} delay={i*110}><div className="well h-full"><span className="chip">0{i+1}</span>
 <I className="float-slow text-accent mt-5" size={30}/><p className="font-black text-lg mt-3">{title as string}</p><p className="muted leading-relaxed">{text as string}</p></div></Reveal>})}
</div></section></div>}
