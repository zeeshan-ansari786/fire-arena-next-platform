"use client";
import {useEffect,useRef,useState} from "react";
import Link from "next/link";
import {LogOut,Menu,X} from "lucide-react";

export type NavLink={href:string;label:string;badge?:number};

export function SignOutButton({className="btn2 hide-mobile"}:{className?:string}){
 const [busy,setBusy]=useState(false);const [error,setError]=useState("");
 async function signOut(){
  if(busy)return;setBusy(true);setError("");
  try{const r=await fetch("/api/auth/sign-out",{method:"POST",headers:{"content-type":"application/json"},body:"{}"});
   if(!r.ok)throw new Error("Sign out failed");
   location.href="/";}
  catch{setError("Could not sign out. Please retry.");setBusy(false);}
 }
 return <span className="inline-flex items-center gap-2">
  <button type="button" className={className} style={{padding:"10px 14px"}} onClick={signOut} disabled={busy}>
   <LogOut size={15}/>{busy?"Signing out…":"Sign out"}</button>
  {error&&<span role="alert" className="text-sm" style={{color:"#fbbf24"}}>{error}</span>}
 </span>;
}

export function MobileNav({links,userName}:{links:NavLink[];userName?:string|null}){
 const [open,setOpen]=useState(false);
 const buttonRef=useRef<HTMLButtonElement>(null);
 const panelRef=useRef<HTMLDivElement>(null);

 useEffect(()=>{if(!open)return;
  panelRef.current?.querySelector<HTMLElement>("a,button")?.focus();
  const onKey=(e:KeyboardEvent)=>{if(e.key==="Escape"){setOpen(false);buttonRef.current?.focus();}};
  const onClick=(e:MouseEvent)=>{if(panelRef.current&&!panelRef.current.contains(e.target as Node)
    &&buttonRef.current&&!buttonRef.current.contains(e.target as Node))setOpen(false);};
  document.addEventListener("keydown",onKey);document.addEventListener("mousedown",onClick);
  return()=>{document.removeEventListener("keydown",onKey);document.removeEventListener("mousedown",onClick);};
 },[open]);

 return <div className="relative md:hidden">
  <button ref={buttonRef} type="button" className="btn2" style={{padding:10}}
   aria-label={open?"Close menu":"Open menu"} aria-expanded={open} aria-controls="fa-mobile-nav"
   onClick={()=>setOpen(o=>!o)}>{open?<X size={19}/>:<Menu size={19}/>}</button>
  {open&&<div ref={panelRef} id="fa-mobile-nav" className="theme-menu absolute right-0 z-50"
    style={{top:"calc(100% + 10px)",width:"min(78vw,300px)",padding:10}}>
   {userName&&<p className="muted text-sm px-3 py-2">Signed in as <b style={{color:"var(--text)"}}>{userName}</b></p>}
   <nav aria-label="Mobile" className="grid gap-1">
    {links.map(l=><Link key={l.href+l.label} href={l.href} onClick={()=>setOpen(false)}
      className="theme-row flex items-center justify-between rounded-xl px-3 py-2.5 font-semibold">
      <span>{l.label}</span>
      {typeof l.badge==="number"&&l.badge>0&&<span className="chip">{l.badge>99?"99+":l.badge}</span>}
     </Link>)}
   </nav>
   {userName&&<div className="px-3 py-2"><SignOutButton className="btn2 w-full"/></div>}
  </div>}
 </div>;
}
