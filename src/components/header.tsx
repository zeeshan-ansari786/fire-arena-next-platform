import Link from "next/link"; import {ThemeMenu} from "./theme-menu";
export function Header(){return <header className="sticky top-0 z-40 backdrop-blur-xl" style={{background:"color-mix(in srgb,var(--bg) 82%,transparent)",borderBottom:"1px solid var(--border)"}}><div className="wrap flex h-[68px] items-center gap-6">
<Link href="/" className="flex items-center gap-2 font-black text-xl"><span className="grid h-10 w-10 place-items-center rounded-xl text-white" style={{background:"linear-gradient(135deg,#f97316,#7c3aed)"}}>FA</span>Fire Arena</Link>
<nav className="hidden md:flex gap-6 muted font-semibold"><Link href="/tournaments">Tournaments</Link><Link href="/dashboard">Dashboard</Link><Link href="/tournaments">Leaderboard</Link></nav>
<div className="ml-auto flex items-center gap-2"><ThemeMenu/><Link className="btn2 hidden sm:inline-flex" href="/login">Login</Link><Link className="btn" href="/register">Register</Link></div></div></header>}
