import Link from "next/link"; import {ArrowRight} from "lucide-react";
export default function Page(){return <div className="wrap py-14 grid place-items-center">
<section className="panel auth-card rise p-8 md:p-10 w-full max-w-md">
<span className="chip">Fire Arena account</span>
<h1 className="text-4xl font-black mt-4">Create player account</h1><p className="muted leading-relaxed mt-2">Free account banao, slot lock karo, room time par unlock hoga.</p>
<form className="grid gap-4 mt-7"><label>Email<input type="email" required placeholder="Example: player@example.com" autoComplete="email"/></label>
<label>Password<input type="password" required minLength={10} placeholder="Create a password" autoComplete="new-password"/></label>
<button className="btn justify-center w-full">Create account <ArrowRight className="arrow-move" size={17}/></button></form>
<p className="muted mt-6">Already registered? <Link href="/login"><b style={{color:"var(--accent)"}}>Login</b></Link></p>
</section></div>}
