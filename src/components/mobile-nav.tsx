"use client";
import {useEffect,useRef,useState} from "react";
import Link from "next/link";
import {usePathname,useRouter} from "next/navigation";
import {ChevronRight,LogOut,Menu,X} from "lucide-react";
import {Avatar} from "./avatar";
import {ThemeOptions} from "./theme-menu";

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
  <button type="button" className={className} onClick={signOut} aria-busy={busy||undefined} disabled={busy}>
   <LogOut size={15}/>{busy?"Signing out…":"Sign out"}</button>
  {error&&<span role="alert" className="text-sm" style={{color:"var(--warning-fg)"}}>{error}</span>}
 </span>;
}

export type MobileProfile={name:string;username:string|null;image:string|null};
export function MobileNav({links,profile}:{links:NavLink[];profile?:MobileProfile|null}){
 const [open,setOpen]=useState(false);const [closing,setClosing]=useState(false);
 const buttonRef=useRef<HTMLButtonElement>(null);
 const panelRef=useRef<HTMLDivElement>(null);
 const pathname=usePathname();

 const close=()=>{if(!open||closing)return;setClosing(true);setTimeout(()=>{setOpen(false);setClosing(false);},260);};
 useEffect(()=>{if(!open)return;
  panelRef.current?.querySelector<HTMLElement>("a,button")?.focus();
  const onKey=(e:KeyboardEvent)=>{if(e.key==="Escape"){close();buttonRef.current?.focus();}};
  const onClick=(e:MouseEvent)=>{if(panelRef.current&&!panelRef.current.contains(e.target as Node)
    &&buttonRef.current&&!buttonRef.current.contains(e.target as Node))close();};
  document.addEventListener("keydown",onKey);document.addEventListener("mousedown",onClick);
  return()=>{document.removeEventListener("keydown",onKey);document.removeEventListener("mousedown",onClick);};
 },[open]);

 // Same-page tap: close and scroll top intentionally. Other pages navigate
 // normally (Next scrolls to top itself); never force a scroll mid-route.
 const onLink=(e:React.MouseEvent,href:string)=>{
  close();
  if(href===pathname){e.preventDefault();scrollTop();buttonRef.current?.focus();}
 };

 // lg:hidden, not md: desktop nav only appears at lg, so 768-1023px
 // (tablet / small laptop) previously had no primary navigation at all.
 return <div className="relative shrink-0 lg:hidden">
  <button ref={buttonRef} type="button" className={`btn2 icon-btn mobile-menu-btn ${open?"is-open":""}`}
   aria-label={open?"Close menu":"Open menu"} aria-expanded={open} aria-controls="fa-mobile-nav"
   onClick={()=>open?close():setOpen(true)}>{open?<X size={19}/>:<Menu size={19}/>}</button>
  {open&&<div ref={panelRef} id="fa-mobile-nav" className={`menu mobile-nav-panel absolute right-0 z-50 ${closing?"is-closing":"is-open"}`}
    style={{top:"calc(100% + 10px)",width:"min(78vw,300px)",padding:10}}>
   {profile&&<Link href="/profile" onClick={e=>onLink(e,"/profile")}
     className="mobile-nav-item mb-2 flex items-center gap-3 rounded-2xl p-3"
     style={{background:"linear-gradient(135deg,rgba(249,115,22,.22),rgba(255,92,108,.16) 55%,rgba(124,58,237,.24))",
      border:"1px solid rgba(255,92,108,.5)"}}>
     <Avatar image={profile.image} name={profile.name} username={profile.username} size={52}/>
     <span className="min-w-0 flex-1">
      <b className="block truncate text-base">{profile.name}</b>
      <span className="block truncate text-sm muted">
       {profile.username?`@${profile.username} · `:""}View profile</span>
     </span>
     <ChevronRight size={20} aria-hidden="true" className="shrink-0"/>
    </Link>}
   <nav aria-label="Mobile" className="grid gap-1">
    {links.map((l,i)=><Link style={{animationDelay:`${i*45}ms`}} key={l.href+l.label} href={l.href} onClick={e=>onLink(e,l.href)}
      className="menu-item mobile-nav-item justify-between gap-2">
      <span className="min-w-0 break-words">{l.label}</span>
      {typeof l.badge==="number"&&l.badge>0&&<span className="badge shrink-0">{l.badge>99?"99+":l.badge}</span>}
     </Link>)}
   </nav>
   <div className="mt-2 border-t border-[var(--border)] pt-1"><ThemeOptions/></div>
   {profile&&<div className="px-3 py-2"><SignOutButton className="btn2 w-full" onDone={close}/></div>}
  </div>}
 </div>;
}
