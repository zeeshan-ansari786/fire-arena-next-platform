import Link from "next/link";
export function Footer(){return <footer className="mt-24" style={{background:"linear-gradient(180deg,var(--panel),var(--well))",borderTop:"1px solid var(--border)"}}><div className="wrap py-14">
<div className="grid md:grid-cols-4 gap-8"><div><b className="text-xl">Fire Arena</b><p className="muted">Free Fire custom-room tournaments with transparent points and verified results.</p></div>
<div><b>Play</b><p><Link href="/tournaments">Tournaments</Link></p><p><Link href="/dashboard">Dashboard</Link></p></div>
<div><b>Account</b><p><Link href="/login">Login</Link></p><p><Link href="/register">Register</Link></p></div>
<div><b>Status</b><p className="muted">Staging build · real money disabled</p></div></div>
<div className="mt-12 overflow-hidden text-center font-black leading-none" style={{fontSize:"clamp(54px,11vw,150px)",color:"color-mix(in srgb,var(--primary) 28%,transparent)"}}>FIRE ARENA</div>
<div className="well mt-6 flex justify-between muted text-sm"><span>© 2026 Fire Arena</span><span>Fair play · Support · Guides</span></div></div></footer>}
