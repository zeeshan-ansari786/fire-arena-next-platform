"use client"; import {useEffect,useRef,useState} from "react"; import {Palette,Check} from "lucide-react";
const themes=[["purple","Purple","#7c3aed"],["emerald","Emerald","#059669"],["white","White","#f8fafc"],["night","Night","#111827"]] as const;
export function ThemeMenu(){const[open,setOpen]=useState(false);const[pinned,setPinned]=useState(false);const[theme,setTheme]=useState("purple");const timer=useRef<ReturnType<typeof setTimeout>|null>(null);
useEffect(()=>{const t=localStorage.getItem("fire-arena-theme")||"purple";setTheme(t);document.documentElement.dataset.theme=t},[]);
const enter=()=>{if(timer.current)clearTimeout(timer.current);setOpen(true)};const leave=()=>{if(!pinned)timer.current=setTimeout(()=>setOpen(false),160)};
const choose=(t:string)=>{setTheme(t);document.documentElement.dataset.theme=t;localStorage.setItem("fire-arena-theme",t)};
return <div className="relative" onMouseEnter={enter} onMouseLeave={leave}>
<button aria-label="Colour theme" aria-expanded={open} onClick={()=>{setPinned(p=>!p);setOpen(true)}} className="btn2" style={{padding:10}}><Palette size={19}/></button>
<div className={`absolute right-0 top-[calc(100%+10px)] w-44 panel p-2 z-50 transition-all duration-200 ${open?"opacity-100 translate-y-0 pointer-events-auto":"opacity-0 -translate-y-1 pointer-events-none"}`}>
{themes.map(([id,label,color])=><button key={id} onClick={()=>choose(id)} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-[var(--hover)]"><span className="h-4 w-4 rounded-full border border-white/30" style={{background:color}}/><span className="flex-1 font-semibold">{label}</span>{theme===id&&<Check size={16}/>}</button>)}
</div></div>}
