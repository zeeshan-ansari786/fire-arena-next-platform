"use client";import {useEffect,useRef,useState} from "react";import {Check,Palette} from "lucide-react";
const themes=[["purple","Purple","linear-gradient(135deg,#2a1850,#8b5cf6)"],["emerald","Emerald","linear-gradient(135deg,#0f4530,#10b981)"],["white","White","linear-gradient(135deg,#ffffff,#c4b5fd)"],["night","Night","linear-gradient(135deg,#05060a,#3a435c)"]] as const;
export function ThemeMenu(){const[open,setOpen]=useState(false);const[pinned,setPinned]=useState(false);const[theme,setTheme]=useState("purple");const timer=useRef<ReturnType<typeof setTimeout>|null>(null);const box=useRef<HTMLDivElement>(null);const btn=useRef<HTMLButtonElement>(null);
useEffect(()=>{const q=new URLSearchParams(location.search).get("theme");const t=(q&&themes.some(x=>x[0]===q)?q:localStorage.getItem("fire-arena-theme"))||"purple";document.documentElement.dataset.theme=t;const id=requestAnimationFrame(()=>setTheme(t));return()=>cancelAnimationFrame(id)},[]);
useEffect(()=>{const close=(e:MouseEvent)=>{if(pinned&&box.current&&!box.current.contains(e.target as Node)){setPinned(false);setOpen(false)}};const key=(e:KeyboardEvent)=>{if(e.key==="Escape"){setPinned(false);setOpen(false);btn.current?.focus()}};document.addEventListener("mousedown",close);document.addEventListener("keydown",key);return()=>{document.removeEventListener("mousedown",close);document.removeEventListener("keydown",key)}},[pinned]);
const enter=()=>{if(timer.current)clearTimeout(timer.current);setOpen(true)};
const leave=()=>{if(!pinned)timer.current=setTimeout(()=>setOpen(false),180)};
const toggle=()=>{if(pinned){setPinned(false);setOpen(false)}else{setPinned(true);setOpen(true)}};
const blur=(e:React.FocusEvent)=>{if(!pinned&&!box.current?.contains(e.relatedTarget as Node))setOpen(false)};
// eslint-disable-next-line react-hooks/immutability -- theme is an external DOM preference
const choose=(t:string)=>{setTheme(t);document.documentElement.dataset.theme=t;localStorage.setItem("fire-arena-theme",t);document.cookie=`fire-arena-theme=${t};path=/;max-age=31536000;samesite=lax`};
return <div ref={box} className="relative shrink-0" onMouseEnter={enter} onMouseLeave={leave} onBlur={blur}>
<button ref={btn} aria-label="Colour theme" aria-haspopup="menu" aria-expanded={open} onClick={toggle} onFocus={enter} className="btn2" style={{padding:10,minWidth:44,minHeight:44}}><Palette size={19}/></button>
<div role="menu" aria-hidden={!open} className={`theme-menu absolute right-0 top-[calc(100%+10px)] w-48 z-50 ${open?"opacity-100 translate-y-0 scale-100 pointer-events-auto":"opacity-0 -translate-y-2 scale-95 pointer-events-none"}`}>
{themes.map(([id,name,bg])=><button key={id} role="menuitemradio" aria-checked={theme===id} tabIndex={open?0:-1} onClick={()=>choose(id)} className="theme-row flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left font-semibold" style={{minHeight:44}}>
<span className="theme-dot h-6 w-6 rounded-full border" style={{background:bg}}/><span className="min-w-0 flex-1">{name}</span>{theme===id&&<Check size={17}/>}</button>)}
</div></div>}
