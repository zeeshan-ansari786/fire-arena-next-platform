"use client";
import Link from "next/link"; import {ArrowRight,Clock,Users} from "lucide-react"; import type {Tournament} from "@/lib/demo";
export function TournamentCard({t}:{t:Tournament}){
 const pct=Math.min(100,Math.round((t.registered/t.slots)*100));
 const move=(e:React.MouseEvent<HTMLElement>)=>{const r=e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx",`${((e.clientX-r.left)/r.width)*100}%`);
  e.currentTarget.style.setProperty("--my",`${((e.clientY-r.top)/r.height)*100}%`)};
 return <article className="card" onMouseMove={move}>
 <div className="relative flex justify-between gap-2"><span className="chip">{t.mode} · {t.map}</span><span className="chip chip-live">{t.status}</span></div>
 <h3 className="relative text-2xl font-black mt-5">{t.title}</h3><p className="relative muted leading-relaxed">{t.description}</p>
 <div className="relative well grid grid-cols-3 gap-2 text-center mt-5">
  <div><b>{t.entry}</b><div className="muted text-xs mt-1">Entry</div></div>
  <div><b className="inline-flex items-center gap-1"><Users size={14}/>{t.registered}/{t.slots}</b><div className="muted text-xs mt-1">Slots</div></div>
  <div><b className="inline-flex items-center gap-1"><Clock size={14}/>{t.startsAt.split("·")[0]}</b><div className="muted text-xs mt-1">Starts</div></div></div>
 <div className="relative mt-4"><div className="slot-bar"><div className="slot-fill" style={{width:`${pct}%`}}/></div>
 <div className="muted text-xs mt-2">{pct}% slots filled</div></div>
 <Link className="btn relative mt-5" href={`/tournaments/${t.slug}`}>View tournament <ArrowRight className="arrow-move" size={17}/></Link></article>}
