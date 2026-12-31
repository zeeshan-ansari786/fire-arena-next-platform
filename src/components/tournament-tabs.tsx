"use client";
import {useState,type ReactNode} from "react";
const TABS=[["overview","Overview"],["participants","Participants"],["results","Results"],["rules","Rules & scoring"]] as const;
export type TournamentTab=typeof TABS[number][0];
export function TournamentTabs({initial,panels}:{initial:TournamentTab;panels:Record<TournamentTab,ReactNode>}){
 const [tab,setTab]=useState<TournamentTab>(initial);
 const choose=(v:TournamentTab)=>{setTab(v);const url=v==="overview"?location.pathname:`${location.pathname}?tab=${v}`;history.replaceState(null,"",url);};
 return <><nav className="mt-8 flex flex-wrap gap-2" aria-label="Tournament sections" role="tablist">
  {TABS.map(([v,l])=><button key={v} type="button" role="tab" aria-selected={tab===v} onClick={()=>choose(v)} className={tab===v?"btn":"btn2"}>{l}</button>)}
 </nav><section className="panel mt-5 min-h-[320px] p-6 md:p-8" role="tabpanel">{panels[tab]}</section></>;
}
