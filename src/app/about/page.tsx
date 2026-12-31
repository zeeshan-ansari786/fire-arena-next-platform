import Link from "next/link";import {ArrowRight} from "lucide-react";
export const metadata={title:"About — Fire Arena",description:"Fire Arena is a free custom-room tournament platform for Indian mobile players: timed room release, check-in, transparent placement + kill p"};
export default function Page(){return <div className="wrap py-12">
<section className="panel hero p-8 md:p-12"><div className="hero-grid"/><div className="hero-glow"/>
<div className="relative"><span className="chip">Fire Arena</span>
<h1 className="font-black mt-4">About Fire Arena</h1>
<p className="muted text-lg mt-3 max-w-2xl leading-relaxed">Fire Arena is a free custom-room tournament platform for Indian mobile players: timed room release, check-in, transparent placement + kill points and verified results. No real-money entry, no fake counters — every number comes from real match records.</p>
<div className="flex flex-wrap gap-3 mt-6"><Link className="btn" href="/tournaments">Browse tournaments <ArrowRight className="arrow-move" size={16}/></Link>
<Link className="btn2" href="/guides">Read guides</Link></div>
</div></section></div>}
