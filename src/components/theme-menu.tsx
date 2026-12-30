"use client"; import {useEffect,useRef,useState} from "react"; import {Palette,Check} from "lucide-react";
const themes=[["purple","Purple","linear-gradient(135deg,#2a1850,#8b5cf6)"],["emerald","Emerald","linear-gradient(135deg,#0f4530,#10b981)"],["white","White","linear-gradient(135deg,#ffffff,#c4b5fd)"],["night","Night","linear-gradient(135deg,#05060a,#3a435c)"]] as const;
export function ThemeMenu(){const[open,setOpen]=useState(false);const[pinned,setPinned]=useState(false);const[theme,setTheme]=useState("purple");const timer=useRef<ReturnType<typeof setTimeout>|null>(null);const box=useRef<HTMLDivElement>(null);
useEffect(()=>{const q=new URLSearchParams(location.search).get("theme");const t=(q&&["purple","emerald","white","night"].includes(q)?q:localStorage.getItem("fire-arena-theme"))||"purple";setTheme(t);document.documentElement.dataset.theme=t;document.cookie=`fire-arena-theme=${t};path=/;max-age=31536000;samesite=lax`},[]);
useEffect(()=>{const close=(e:MouseEvent)=>{if(pinned&&box.current&&!box.current.contains(e.target as Node)){setPinned(false);setOpen(false)}};document.addEventListener("mousedown",close);return()=>document.removeEventListener("mousedown",close)},[pinned]);
const enter=()=>{if(timer.current)clearTimeout(timer.current);setOpen(true)};
const leave=()=>{if(!pinned)timer.current=setTimeout(()=>setOpen(false),180)};
const choose=(t:string)=>{setTheme(t);document.documentElement.dataset.theme=t;localStorage.setItem("fire-arena-theme",t);document.cookie=`fire-arena-theme=${t};path=/;max-age=31536000;samesite=lax`};
return <div ref={box} className="relative" onMouseEnter={enter} onMouseLeave={leave}>
<button aria-label="Colour theme" aria-haspopup="menu" aria-expanded={open} onClick={()=>{setPinned(p=>!p);setOpen(true)}} className="btn2" style={{padding:10}}><Palette size={19}/></button>
<div role="menu" className={`theme-menu absolute right-0 top-[calc(100%+10px)] w-48 z-50 ${open?"opacity-100 translate-y-0 scale-100 pointer-events-auto":"opacity-0 -translate-y-2 scale-95 pointer-events-none"}`}>
{themes.map(([id,label,color])=><button role="menuitemradio" aria-checked={theme===id} key={id} onClick={()=>choose(id)} className="theme-row flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left"><span className="theme-dot h-5 w-5 rounded-full border border-white/40 shadow" style={{background:color}}/><span className="flex-1 font-semibold">{label}</span>{theme===id&&<Check size={16}/>}</button>)}
</div></div>}
