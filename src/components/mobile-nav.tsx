"use client";
import {useEffect,useRef,useState} from "react";
import Link from "next/link";
import {usePathname,useRouter} from "next/navigation";
import {LogOut,Menu,X} from "lucide-react";

export type NavLink={href:string;label:string;badge?:number};

const scrollTop=()=>window.scrollTo({top:0,
 behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});

export function SignOutButton({className="btn2",wrapperClassName="inline-flex items-center gap-2",onDone}:
 {className?:string;wrapperClassName?:string;onDone?:()=>void}){
 const [busy,setBusy]=useState(false);const [error,setError]=useState("");
 const router=useRouter();const pathname=usePathname();
 async function signOut(){
  if(busy)return;setBusy(true);setError("");
  try{const r=await fetch("/api/auth/sign-out",{method:"POST",headers:{"content-type":"application/json"},body:"{}"});
   if(!r.ok)throw new Error("Sign out failed");
   onDone?.();
   // Client navigation, no full reload. Scroll-to-top is intentional only
   // when already home; a real route change scrolls to top by itself.
   if(pathname==="/"){router.refresh();scrollTop();}
   else{router.replace("/");router.refresh();}}
  catch{setError("Could not sign out. Please retry.");}
  finally{setBusy(false);}
 }
 return <span className={wrapperClassName}>
  <button type="button" className={className} style={{padding:"10px 14px"}} onClick={signOut} disabled={busy}>
   <LogOut size={15}/>{busy?"Signing out…":"Sign out"}</button>
  {error&&<span role="alert" className="text-sm" style={{color:"#fbbf24"}}>{error}</span>}
 </span>;
}

export function MobileNav({links,userName}:{links:NavLink[];userName?:string|null}){
 const [open,setOpen]=useState(false);
 const buttonRef=useRef<HTMLButtonElement>(null);
 const panelRef=useRef<HTMLDivElement>(null);
 const pathname=usePathname();

 useEffect(()=>{if(!open)return;
  panelRef.current?.querySelector<HTMLElement>("a,button")?.focus();
  const onKey=(e:KeyboardEvent)=>{if(e.key==="Escape"){setOpen(false);buttonRef.current?.focus();}};
  const onClick=(e:MouseEvent)=>{if(panelRef.current&&!panelRef.current.contains(e.target as Node)
    &&buttonRef.current&&!buttonRef.current.contains(e.target as Node))setOpen(false);};
  document.addEventListener("keydown",onKey);document.addEventListener("mousedown",onClick);
  return()=>{document.removeEventListener("keydown",onKey);document.removeEventListener("mousedown",onClick);};
 },[open]);

 // Same-page tap: close and scroll top intentionally. Other pages navigate
 // normally (Next scrolls to top itself); never force a scroll mid-route.
 const onLink=(e:React.MouseEvent,href:string)=>{
  setOpen(false);
  if(href===pathname){e.preventDefault();scrollTop();buttonRef.current?.focus();}
 };

 // lg:hidden, not md: desktop nav only appears at lg, so 768-1023px
 // (tablet / small laptop) previously had no primary navigation at all.
 return <div className="relative shrink-0 lg:hidden">
  <button ref={buttonRef} type="button" className="btn2 min-h-11 min-w-11" style={{padding:10}}
   aria-label={open?"Close menu":"Open menu"} aria-expanded={open} aria-controls="fa-mobile-nav"
   onClick={()=>setOpen(o=>!o)}>{open?<X size={19}/>:<Menu size={19}/>}</button>
  {open&&<div ref={panelRef} id="fa-mobile-nav" className="theme-menu mobile-nav-panel absolute right-0 z-50"
    style={{top:"calc(100% + 10px)",width:"min(78vw,300px)",padding:10}}>
   {userName&&<p className="muted text-sm px-3 py-2 break-words">Signed in as <b style={{color:"var(--text)"}}>{userName}</b></p>}
   <nav aria-label="Mobile" className="grid gap-1">
    {links.map(l=><Link key={l.href+l.label} href={l.href} onClick={e=>onLink(e,l.href)}
      className="theme-row flex min-h-11 items-center justify-between gap-2 rounded-xl px-3 py-2.5 font-semibold">
      <span className="min-w-0 break-words">{l.label}</span>
      {typeof l.badge==="number"&&l.badge>0&&<span className="chip shrink-0">{l.badge>99?"99+":l.badge}</span>}
     </Link>)}
   </nav>
   {userName&&<div className="px-3 py-2"><SignOutButton className="btn2 w-full" onDone={()=>setOpen(false)}/></div>}
  </div>}
 </div>;
}
