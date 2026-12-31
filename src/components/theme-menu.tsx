"use client";
import {useEffect,useRef,useState} from "react";
import {Check,Palette} from "lucide-react";

export const THEMES=[
 ["purple","Purple","linear-gradient(135deg,#0d0819,#a855f7 60%,#22d3ee)"],
 ["emerald","Emerald","linear-gradient(135deg,#06150e,#10b981 60%,#fb7185)"],
 ["white","White","linear-gradient(135deg,#f7f2e7,#1e3a5f 65%,#c2410c)"],
 ["night","Night","linear-gradient(135deg,#050607,#9a9d93 65%,#ff5c6c)"],
] as const;
export type ThemeId=typeof THEMES[number][0];
const EVENT="fire-arena-theme-change";
export function currentTheme():ThemeId{
 const v=document.documentElement.dataset.theme;
 return THEMES.some(t=>t[0]===v)?v as ThemeId:"night";
}
export function chooseTheme(t:ThemeId){
 document.documentElement.dataset.theme=t;
 localStorage.setItem("fire-arena-theme",t);
 document.cookie="fire-arena-theme="+t+";path=/;max-age=31536000;samesite=lax";
 window.dispatchEvent(new CustomEvent(EVENT,{detail:t}));
}
function useTheme(){
 const[theme,setTheme]=useState<ThemeId>("night");
 useEffect(()=>{setTheme(currentTheme());
  const on=(e:Event)=>setTheme((e as CustomEvent<ThemeId>).detail);
  window.addEventListener(EVENT,on);return()=>window.removeEventListener(EVENT,on);},[]);
 return theme;
}
export function ThemeOptions({onChoose}:{onChoose?:()=>void}){
 const theme=useTheme();
 return <div role="group" aria-label="Colour theme">
  <p className="px-3 pt-2 pb-1 text-xs font-bold uppercase tracking-wider muted">Theme</p>
  {THEMES.map(([id,name,bg])=><button key={id} type="button" role="menuitemradio" aria-checked={theme===id}
   onClick={()=>{chooseTheme(id);onChoose?.();}} className="menu-item theme-row">
   <span className="theme-dot h-6 w-6 shrink-0 rounded-full border" style={{background:bg}}/>
   <span className="min-w-0 flex-1">{name}</span>{theme===id&&<Check size={17}/>}</button>)}
 </div>;
}
export function ThemeMenu(){
 const[open,setOpen]=useState(false);const[pinned,setPinned]=useState(false);
 const timer=useRef<ReturnType<typeof setTimeout>|null>(null);
 const box=useRef<HTMLDivElement>(null);const btn=useRef<HTMLButtonElement>(null);
 useEffect(()=>{const close=(e:MouseEvent)=>{if(pinned&&box.current&&!box.current.contains(e.target as Node)){setPinned(false);setOpen(false)}};
  const key=(e:KeyboardEvent)=>{if(e.key==="Escape"){setPinned(false);setOpen(false);btn.current?.focus()}};
  document.addEventListener("mousedown",close);document.addEventListener("keydown",key);
  return()=>{document.removeEventListener("mousedown",close);document.removeEventListener("keydown",key)}},[pinned]);
 const enter=()=>{if(timer.current)clearTimeout(timer.current);setOpen(true)};
 const leave=()=>{if(!pinned)timer.current=setTimeout(()=>setOpen(false),180)};
 const toggle=()=>{if(pinned){setPinned(false);setOpen(false)}else{setPinned(true);setOpen(true)}};
 const blur=(e:React.FocusEvent)=>{if(!pinned&&!box.current?.contains(e.relatedTarget as Node))setOpen(false)};
 return <div ref={box} className="relative shrink-0" onMouseEnter={enter} onMouseLeave={leave} onBlur={blur}>
  <button ref={btn} type="button" aria-label="Colour theme" aria-haspopup="menu" aria-expanded={open}
   onClick={toggle} className="btn2 icon-btn"><Palette size={19}/></button>
  <div role="menu" aria-label="Theme options" aria-hidden={!open}
   className={`theme-menu absolute right-0 top-[calc(100%+10px)] w-48 z-50 ${open?"opacity-100 translate-y-0 scale-100 pointer-events-auto":"opacity-0 -translate-y-2 scale-95 pointer-events-none"}`}>
   <ThemeOptions/></div></div>;
}
