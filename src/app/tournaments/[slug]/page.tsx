import Link from "next/link"; import {notFound} from "next/navigation"; import {ArrowLeft,ArrowRight} from "lucide-react";
import {listTournaments} from "@/lib/tournaments"; import {registerAction} from "@/app/actions"; import {Reveal} from "@/components/reveal";
export default async function Page({params}:{params:Promise<{slug:string}>}){const{slug}=await params;const{items}=await listTournaments();const t=items.find(x=>x.slug===slug);if(!t)notFound();
const pct=Math.min(100,Math.round((t.registered/t.slots)*100));
return <div className="wrap py-12"><Link className="btn2 mb-6" href="/tournaments"><ArrowLeft size={16}/> All tournaments</Link>
<section className="panel hero p-8 md:p-12"><div className="hero-grid"/><div className="hero-glow"/><div className="relative">
<span className="chip chip-live">{t.mode} · {t.map} · {t.status}</span>
<h1 className="text-5xl md:text-6xl font-black mt-4">{t.title}</h1><p className="muted text-lg leading-relaxed mt-3 max-w-2xl">{t.description}</p>
<div className="grid md:grid-cols-4 gap-4 mt-9">{[[t.entry,"Entry"],[`${t.registered}/${t.slots}`,"Slots"],[t.startsAt,"Starts"],[t.prize,"Prize / points"]].map(([a,b],i)=>
<Reveal key={b} delay={i*90}><div className="well h-full"><b className="text-lg">{a}</b><div className="muted mt-1">{b}</div></div></Reveal>)}</div>
<div className="well mt-5"><div className="flex justify-between text-sm"><b>Slots filling</b><span className="muted">{pct}%</span></div>
<div className="slot-bar mt-3"><div className="slot-fill" style={{width:`${pct}%`}}/></div></div>
<form action={registerAction}><input type="hidden" name="slug" value={t.slug}/>
<button className="btn mt-8">Register free <ArrowRight className="arrow-move" size={17}/></button></form>
</div></section></div>}
