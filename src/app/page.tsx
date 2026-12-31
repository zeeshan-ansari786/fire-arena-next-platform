import Link from "next/link"; import {ArrowRight,ShieldCheck,Timer,Trophy} from "lucide-react";
import {listTournaments} from "@/lib/tournaments"; import {TournamentCard} from "@/components/tournament-card"; import {Reveal} from "@/components/reveal"; import {HeroTilt} from "@/components/hero-tilt";
import {joinableLabel,modeInfo,statusLabel} from "@/lib/domain";
export default async function Home(){const{items,source}=await listTournaments();const joinable=items.filter(t=>["open","checkin"].includes(t.status)&&t.registered<t.slots);const featured=joinable[0]??items[0];const anyLive=items.some(t=>t.status==="live");return <div className="wrap">
<HeroTilt className="panel hero rise mt-5 p-6 md:p-9">
<div className="hero-grid"/><div className="hero-glow"/>
<svg className="hero-ring" viewBox="0 0 200 200" fill="none" aria-hidden="true">
 <g className="spin"><circle cx="100" cy="100" r="88" stroke="var(--border-strong)" strokeWidth="1.5" strokeDasharray="6 10"/>
 <circle className="orbit-dot" cx="100" cy="12" r="7" fill="var(--accent)"/></g>
 <g className="spin-rev"><circle cx="100" cy="100" r="62" stroke="var(--primary)" strokeOpacity=".8" strokeWidth="2.5" strokeDasharray="40 26"/>
 <circle className="orbit-dot-2" cx="162" cy="100" r="6" fill="var(--primary)"/></g>
 <circle cx="100" cy="100" r="34" fill="var(--well)" stroke="var(--border)"/>
 <text x="100" y="109" textAnchor="middle" fontSize="24" fontWeight="900" fill="var(--accent)">FA</text></svg>
<div className="relative max-w-3xl">
<span className="chip chip-live">{joinableLabel(joinable.length,source)}</span>
<h1 className="text-4xl md:text-6xl font-black leading-[.98] mt-4">Your next room is <span className="grad-text">ready</span> when you are.</h1>
<p className="muted text-base md:text-lg leading-relaxed max-w-2xl mt-3">Free Fire custom rooms with check-in, timed room ID release, placement + kill points and verified results.</p>
<div className="flex gap-3 flex-wrap mt-5"><Link className="btn btn-lg" href="/tournaments">Browse tournaments <ArrowRight className="arrow-move" size={17}/></Link><Link className="btn2 btn-lg" href="/register">Create account</Link></div>
<div className="grid grid-cols-3 gap-3 mt-6 max-w-xl">
 {[["48","Solo slots"],["Timed","Room release"],["Public","Points table"]].map(([a,b])=><div className="well text-center" key={b}><b className="text-base sm:text-xl whitespace-nowrap">{a}</b><div className="muted text-xs mt-1">{b}</div></div>)}
</div>{featured?<div className="well relative mt-5 max-w-xl"><span className="chip">{statusLabel(featured.status)} · {modeInfo(featured.mode).label} · {featured.map}</span>
<p className="font-black text-xl mt-2">{featured.title}</p><p className="muted text-sm mt-1">{featured.startsAt} · {featured.registered}/{featured.slots} {modeInfo(featured.mode).unit} filled</p>
<Link className="btn mt-3" href={`/tournaments/${featured.slug}`}>Open match <ArrowRight className="arrow-move" size={16}/></Link></div>:null}
</div></HeroTilt>
<section className="mt-8"><Reveal><div className="flex items-end justify-between gap-4"><div><span className="chip">{anyLive?"Live now":"Upcoming"}</span><h2 className="text-3xl md:text-4xl font-black mt-3">Open tournaments</h2></div>
<Link className="btn2 hide-mobile" href="/tournaments">View all <ArrowRight className="arrow-move" size={16}/></Link></div></Reveal>
<div className="grid md:grid-cols-3 gap-5 mt-5">{items.map((t,i)=><Reveal key={t.slug} delay={i*110}><TournamentCard t={t}/></Reveal>)}</div></section>
<section className="panel mt-10 p-8 md:p-10"><Reveal><h2 className="text-3xl font-black">How it works</h2></Reveal>
<div className="grid md:grid-cols-3 gap-5 mt-5">
{[[ShieldCheck,"Register & check in","Slot lock hota hai, waitlist fair rehta hai."],[Timer,"Room ID unlocks on time","Sirf checked-in players ko timed release."],[Trophy,"Points table stays public","Placement + kill points, verified results."]].map(([Icon,title,text],i)=>{
 const I=Icon as typeof ShieldCheck;return <Reveal key={title as string} delay={i*110}><div className="well h-full"><span className="chip">0{i+1}</span>
 <I className="float-slow text-accent mt-5" size={30}/><p className="font-black text-lg mt-3">{title as string}</p><p className="muted leading-relaxed">{text as string}</p></div></Reveal>})}
</div></section>
<div className="marquee" aria-hidden="true"><div className="marquee-track">{[0,1].map(n=><span key={n}>Solo <b>•</b> Duo <b>•</b> Squad <b>•</b> Check-in <b>•</b> Timed room ID <b>•</b> Public points <b>•</b> Verified results <b>•</b>&nbsp;</span>)}</div></div>
<section className="home-section"><Reveal><span className="chip">Choose your mode</span><h2 className="text-3xl md:text-4xl font-black mt-3">Solo, Duo or Squad</h2><p className="muted mt-2 max-w-2xl">Har mode ke slots aur roster alag hote hain. Apna mode chuno, open rooms dekho, slot lock karo.</p></Reveal>
<div className="grid md:grid-cols-3 gap-5 mt-5">{[["Solo","1 player","/tournaments?mode=solo"],["Duo","Team of 2","/tournaments?mode=duo"],["Squad","Team of 4","/tournaments?mode=squad"]].map(([t,d,h],i)=><Reveal key={t} delay={i*110}><Link className="card block h-full" href={h}><b className="text-2xl">{t}</b><p className="muted mt-2">{d} · custom room · placement + kill points</p><span className="btn2 mt-4">See {t} rooms <ArrowRight className="arrow-move" size={16}/></span></Link></Reveal>)}</div></section>
<section className="panel home-section p-8 md:p-10"><Reveal><span className="chip">Fair play first</span><h2 className="text-3xl font-black mt-3">Room ID sirf checked-in players ko</h2><p className="muted leading-relaxed mt-3 max-w-3xl">Registration, check-in aur timed room release ek hi flow me hai. Waitlist fair rehti hai, points table public rehti hai, aur results verify hone ke baad hi final hote hain.</p>
<div className="flex gap-3 flex-wrap mt-5"><Link className="btn" href="/features">See features</Link><Link className="btn2" href="/guides">Read guides</Link><Link className="btn2" href="/leaderboard">Leaderboard</Link></div></Reveal></section>
<section className="home-section grid md:grid-cols-2 gap-5">
<Reveal><div className="card h-full"><span className="chip">For organizers</span><h2 className="text-2xl font-black mt-3">Apna tournament host karo</h2><p className="muted mt-2">Slots, check-in, room release aur results ek jagah manage karo.</p><Link className="btn mt-4" href="/organizers">Organizer page <ArrowRight className="arrow-move" size={16}/></Link></div></Reveal>
<Reveal delay={110}><div className="card h-full"><span className="chip">Need a team?</span><h2 className="text-2xl font-black mt-3">Teammates dhundo</h2><p className="muted mt-2">Duo ya Squad ke liye Looking for Team aur Teams pages use karo.</p><div className="flex gap-3 flex-wrap mt-4"><Link className="btn" href="/looking-for-team">Looking for Team</Link><Link className="btn2" href="/teams">Teams</Link></div></div></Reveal>
</section>
<section className="panel home-section p-8 md:p-10"><Reveal><h2 className="text-3xl font-black">Common questions</h2></Reveal>
<div className="grid gap-3 mt-5">{[["Entry free hai?","Haan, abhi free entry only hai. Real money disabled hai."],["Room ID kab milega?","Check-in ke baad, match time se pehle timed release hota hai."],["Points kaise bante hain?","Placement points + kill points. Table public rehti hai."],["Team nahi hai to?","Solo khelo, ya Looking for Team se teammates dhundo."]].map(([q,a])=><details className="well" key={q}><summary className="font-black cursor-pointer">{q}</summary><p className="muted mt-2">{a}</p></details>)}</div>
<div className="flex gap-3 flex-wrap mt-6"><Link className="btn btn-lg" href="/tournaments">Browse tournaments</Link><Link className="btn2 btn-lg" href="/register">Create account</Link></div></section>
</div>}