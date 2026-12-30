import {listTournaments} from "@/lib/tournaments"; import {TournamentCard} from "@/components/tournament-card"; import {Reveal} from "@/components/reveal";
export default async function Page(){const{items,source}=await listTournaments();return <div className="wrap py-12">
<section className="panel hero p-8 md:p-12"><div className="hero-grid"/><div className="hero-glow"/>
<div className="relative"><span className="chip chip-live">{source} data · rooms open</span>
<h1 className="text-5xl md:text-6xl font-black mt-4">Tournaments</h1>
<p className="muted text-lg mt-3">Solo, duo and squad custom rooms — check-in, timed release, public points.</p></div></section>
<div className="grid md:grid-cols-3 gap-5 mt-8">{items.map((t,i)=><Reveal key={t.slug} delay={i*110}><TournamentCard t={t}/></Reveal>)}</div></div>}
