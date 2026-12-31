"use client";
import Link from "next/link"; import {ArrowRight,Bookmark,BookmarkCheck,Clock,Users} from "lucide-react"; import type {Tournament} from "@/lib/demo";
import {capacityText,modeInfo,statusLabel} from "@/lib/domain";
import {toggleSave} from "@/app/actions";
import {SubmitButton} from "@/components/submit-button";
import {applyPointerTilt,resetPointerTilt} from "@/components/pointer-tilt";
export function TournamentCard({t,saved,canSave}:{t:Tournament;saved?:boolean;canSave?:boolean}){
 const pct=t.slots>0?Math.min(100,Math.round((t.registered/t.slots)*100)):0;
 const left=Math.max(0,t.slots-t.registered);const mi=modeInfo(t.mode);
 // Kanban-style pointer-direction tilt (mouse/pen only; touch never tilts).
 const move=(e:React.PointerEvent<HTMLElement>)=>applyPointerTilt(e.currentTarget,e,{maxRotateX:5,maxRotateY:7,maxRotateZ:0.8});
 const leave=(e:React.PointerEvent<HTMLElement>)=>resetPointerTilt(e.currentTarget);
 return <article className="card tilt-card flex h-full min-h-[340px] flex-col" onPointerMove={move} onPointerLeave={leave} onPointerCancel={leave}>
 <div className="relative flex flex-wrap justify-between gap-2"><span className="chip">{mi.label} · {t.map}{mi.teamSize&&mi.teamSize>1?` · team of ${mi.teamSize}`:""}</span><span className="badge badge-info capitalize"><span aria-hidden="true">●</span> {statusLabel(t.status)}</span></div>
 <h3 className="relative text-2xl font-black mt-5">{t.title}</h3>
 <p className="relative muted leading-relaxed line-clamp-3 min-h-[72px]">{t.description}</p>
 <div className="relative well num grid grid-cols-3 gap-2 text-center mt-5">
  <div><b>{t.entry}</b><div className="muted text-xs mt-1">Entry</div></div>
  <div><b className="inline-flex items-center gap-1"><Users size={14}/>{t.registered}/{t.slots}</b><div className="muted text-xs mt-1">{mi.unit}</div></div>
  <div><b className="inline-flex items-center gap-1"><Clock size={14}/>{t.startsAt.split("·")[0]}</b><div className="muted text-xs mt-1">Starts</div></div></div>
 <div className="relative mt-4"><div className="slot-bar" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={capacityText(t.registered,t.slots,t.mode)} aria-valuetext={capacityText(t.registered,t.slots,t.mode)}><div className="slot-fill" style={{width:`${pct}%`}}/></div>
 <div className="muted num text-xs mt-2">{pct}% filled · {left>0?`${left} ${mi.unit} left`:"full — waitlist open"} · {t.startsAt}</div></div>
 <div className="relative mt-auto flex flex-wrap items-center gap-2 pt-5">
  <Link className="btn" href={`/tournaments/${t.slug}`}>View tournament <ArrowRight className="arrow-move" size={17}/></Link>
  {canSave&&t.id?<form action={toggleSave}><input type="hidden" name="tournamentId" value={t.id}/>
   <SubmitButton className="btn2" pendingText={saved?"Removing…":"Saving…"} aria-pressed={Boolean(saved)} aria-label={saved?`Remove ${t.title} from saved`:`Save ${t.title}`}>
   {saved?<BookmarkCheck size={16}/>:<Bookmark size={16}/>} {saved?"Saved":"Save"}</SubmitButton></form>:null}
 </div></article>}
