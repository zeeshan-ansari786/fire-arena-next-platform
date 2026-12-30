"use client";
import Link from "next/link"; import {useRef} from "react"; import {ArrowUp} from "lucide-react";
export function Footer(){const word=useRef<HTMLDivElement>(null);
const move=(e:React.MouseEvent)=>{const el=word.current;if(!el)return;const r=el.getBoundingClientRect();
 el.style.setProperty("--fx",`${((e.clientX-r.left)/r.width)*100}%`);
 el.style.setProperty("--fy",`${((e.clientY-r.top)/r.height)*100}%`)};
return <footer className="site-footer"><div className="wrap py-12">
<div className="footer-panel p-8 md:p-10"><div className="grid md:grid-cols-4 gap-8">
<div><b className="text-xl">Fire <span style={{color:"var(--accent)"}}>Arena</span></b><p className="mt-3" style={{color:"#c9b8ec"}}>Free Fire custom-room tournaments with transparent points and verified results.</p></div>
<div><b>Play</b><p><Link className="footer-link" href="/tournaments">Tournaments</Link></p><p><Link className="footer-link" href="/dashboard">Dashboard</Link></p></div>
<div><b>Account</b><p><Link className="footer-link" href="/login">Login</Link></p><p><Link className="footer-link" href="/register">Register</Link></p></div>
<div><b>Status</b><p style={{color:"#c9b8ec"}}>Staging build · real money disabled</p>
<button className="btn2 mt-3" onClick={()=>window.scrollTo({top:0,behavior:"smooth"})}><ArrowUp size={16}/> Back to top</button></div>
</div></div>
<div ref={word} onMouseMove={move} className="giant-word mt-10 overflow-hidden" aria-hidden="true">FIRE ARENA</div>
<div className="legal-bar mt-6 flex flex-wrap gap-2 justify-between px-5 py-4 text-sm" style={{color:"#c9b8ec"}}><span>© 2026 Fire Arena</span><span>Fair play · Support · Guides</span></div>
</div></footer>}
