import Link from "next/link"; import {listTournaments} from "@/lib/tournaments"; import {TournamentCard} from "@/components/tournament-card";
export default async function Home(){const{items,source}=await listTournaments();return <div className="wrap">
<section className="panel rise mt-8 p-8 md:p-14"><span className="chip">Next.js full-stack · {source} data</span>
<h1 className="text-5xl md:text-7xl font-black leading-[.95] mt-6">Your next room<br/>is ready when<br/>you are.</h1>
<p className="muted text-lg max-w-2xl">Free Fire custom rooms with check-in, timed room ID release, placement + kill points and verified results.</p>
<div className="flex gap-3 flex-wrap mt-7"><Link className="btn" href="/tournaments">Browse tournaments</Link><Link className="btn2" href="/register">Create account</Link></div></section>
<section className="mt-14"><h2 className="text-3xl font-black">Open tournaments</h2><div className="grid md:grid-cols-3 gap-5 mt-6">{items.map(t=><TournamentCard key={t.slug} t={t}/>)}</div></section>
<section className="panel mt-14 p-8"><h2 className="text-3xl font-black">How it works</h2><div className="grid md:grid-cols-3 gap-5 mt-6">{["Register & check in","Room ID unlocks on time","Points table stays public"].map((x,i)=><div className="well" key={x}><b className="text-3xl">0{i+1}</b><p className="font-bold">{x}</p></div>)}</div></section></div>}
