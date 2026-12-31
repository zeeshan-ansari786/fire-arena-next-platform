"use client";
import Link from "next/link";
import {useRef} from "react";
import {ArrowUp} from "lucide-react";
import {BrandMark} from "./brand-mark";

const columns:{title:string;links:[string,string][]}[]=[
 {title:"Play",links:[["/tournaments","Tournaments"],["/leaderboard","Leaderboard"],
  ["/teams","Teams"],["/looking-for-team","Looking for Team"],["/guides","Guides"]]},
 {title:"Account",links:[["/dashboard","Dashboard"],["/my-matches","My Matches"],
  ["/profile","Profile"],["/statistics","Statistics"],["/notifications","Notifications"],
  ["/support","Support"],["/login","Login"],["/register","Register"]]},
 {title:"Host",links:[["/about","About"],["/features","Features"],["/organizers","For organizers"],["/organizer","Host a tournament"],["/guides/organizer-hosting-checklist","Organizer guide"],["/support","Support"]]},
];

export function Footer(){
 const word=useRef<HTMLDivElement>(null);
 const move=(e:React.MouseEvent)=>{const el=word.current;if(!el)return;const r=el.getBoundingClientRect();
  el.style.setProperty("--fx",`${((e.clientX-r.left)/r.width)*100}%`);
  el.style.setProperty("--fy",`${((e.clientY-r.top)/r.height)*100}%`);};
 return <footer className="site-footer"><div className="wrap py-8">
  <div className="footer-panel p-6 sm:p-8 md:p-10"><div className="grid gap-6 md:grid-cols-5 md:gap-8">
   <div className="min-w-0 md:col-span-2">
    <span className="flex items-center gap-2.5"><BrandMark className="logo-mark-svg h-11 w-11"/><b className="text-xl">Fire <span className="text-accent">Arena</span></b></span>
    <p className="mt-3 footer-muted">
     Free Fire custom-room tournaments with transparent points and verified results.</p>
    <p className="mt-3 text-sm footer-muted">
     Staging build · real money disabled · free entry only</p>
    <button type="button" className="btn2 footer-top-btn mt-4" onClick={()=>window.scrollTo({top:0,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"})}>
     <ArrowUp size={16}/> Back to top</button>
   </div>
   {columns.map(col=><nav key={col.title} aria-label={col.title} className="min-w-0">
    <b>{col.title}</b>
    {col.links.map(([href,label])=><p key={href+label}>
     <Link className="footer-link" href={href}>{label}</Link></p>)}
   </nav>)}
  </div></div>
  <div className="giant-wrap"><div ref={word} onMouseMove={move} className="giant-word max-w-full overflow-hidden" aria-hidden="true">FIRE ARENA</div></div>
  <div className="legal-bar footer-muted mt-4 flex flex-wrap gap-2 justify-between px-5 py-4 text-sm">
   <span className="min-w-0">© 2026 Fire Arena</span>
   <span className="flex min-w-0 flex-wrap gap-x-4">
    <Link className="footer-link" href="/guides">Fair play guides</Link>
    <Link className="footer-link" href="/support">Support</Link>
    <Link className="footer-link" href="/tournaments">Tournaments</Link>
   </span>
  </div>
 </div></footer>;
}
