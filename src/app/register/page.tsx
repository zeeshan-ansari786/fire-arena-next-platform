import Link from "next/link";
export default function Page(){return <div className="wrap py-14 grid place-items-center"><section className="panel p-8 w-full max-w-md rise"><h1 className="text-4xl font-black">Create player account</h1><p className="muted">Secure email/password auth with Better Auth database sessions.</p>
<form className="grid gap-4 mt-6"><label>Email<input type="email" required placeholder="Example: player@example.com"/></label><label>Password<input type="password" required minLength={10} placeholder="Create a password"/></label><button className="btn justify-center">Create account</button></form>
<p className="muted mt-5">Already registered? <Link href="/login"><b>Login</b></Link></p></section></div>}
