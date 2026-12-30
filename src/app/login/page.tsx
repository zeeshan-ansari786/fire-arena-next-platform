import Link from "next/link"; import {ArrowRight} from "lucide-react";
export default function Page(){return <div className="wrap py-14 grid place-items-center">
<section className="panel auth-card rise p-8 md:p-10 w-full max-w-md">
<span className="chip">Fire Arena account</span>
<h1 className="text-4xl font-black mt-4">Welcome back</h1><p className="muted leading-relaxed mt-2">Login karke apna next match, check-in aur results dekho.</p>
<form className="grid gap-4 mt-7"><label>Email<input type="email" required placeholder="Example: player@example.com" autoComplete="email"/></label>
<label>Password<input type="password" required minLength={10} placeholder="Your password" autoComplete="current-password"/></label>
<button className="btn justify-center w-full">Login <ArrowRight className="arrow-move" size={17}/></button></form>
<p className="muted mt-6">New here? <Link href="/register"><b style={{color:"var(--accent)"}}>Register</b></Link></p>
</section></div>}
