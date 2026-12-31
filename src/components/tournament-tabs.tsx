"use client";
import {useRef,useState,type KeyboardEvent,type ReactNode} from "react";
const TABS=[["overview","Overview"],["participants","Participants"],["results","Results"],["rules","Rules & scoring"]] as const;
export type TournamentTab=typeof TABS[number][0];
export function TournamentTabs({initial,panels}:{initial:TournamentTab;panels:Record<TournamentTab,ReactNode>}){
 const [tab,setTab]=useState<TournamentTab>(initial);
 const refs=useRef<(HTMLButtonElement|null)[]>([]);
 // Local state + replaceState: registration above stays mounted, scroll is
 // preserved, no document navigation; deep link still works on load.
 const choose=(v:TournamentTab)=>{setTab(v);const u=new URL(location.href);if(v==="overview")u.searchParams.delete("tab");else u.searchParams.set("tab",v);const url=u.pathname+u.search;history.replaceState(null,"",url);};
 const onKey=(e:KeyboardEvent,i:number)=>{
  const last=TABS.length-1;let n:number|null=null;
  if(e.key==="ArrowRight")n=i===last?0:i+1;
  else if(e.key==="ArrowLeft")n=i===0?last:i-1;
  else if(e.key==="Home")n=0;
  else if(e.key==="End")n=last;
  if(n===null)return;
  e.preventDefault();choose(TABS[n][0]);refs.current[n]?.focus();
 };
 return <><div className="tabs mt-8" aria-label="Tournament sections" role="tablist">
  {TABS.map(([v,l],i)=><button key={v} ref={el=>{refs.current[i]=el;}} type="button" role="tab"
   id={`tournament-tab-${v}`} aria-controls={`tournament-panel-${v}`} aria-selected={tab===v}
   tabIndex={tab===v?0:-1} onClick={()=>choose(v)} onKeyDown={e=>onKey(e,i)} className="tab">{l}</button>)}
 </div>{TABS.map(([v])=><section key={v} className="panel tab-panel mt-5 min-h-[320px] p-6 md:p-8" role="tabpanel"
  id={`tournament-panel-${v}`} aria-labelledby={`tournament-tab-${v}`} hidden={tab!==v} inert={tab!==v?true:undefined}>{panels[v]}</section>)}</>;
}
