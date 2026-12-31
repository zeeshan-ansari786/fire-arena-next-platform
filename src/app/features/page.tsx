import Link from "next/link";import {ArrowRight} from "lucide-react";
export const metadata={title:"Features — Fire Arena",description:"Solo, Duo and Squad custom rooms with waitlist and check-in; timed room ID release only to confirmed players; open points table with correct"};
export default function Page(){return <div className="wrap py-12">
<section className="panel hero p-8 md:p-12"><div className="hero-grid"/><div className="hero-glow"/>
<div className="relative"><span className="chip">Fire Arena</span>
<h1 className="font-black mt-4">Features</h1>
<p className="muted text-lg mt-3 max-w-2xl leading-relaxed">Solo, Duo and Squad custom rooms with waitlist and check-in; timed room ID release only to confirmed players; open points table with correction history; teams and looking-for-team; leaderboards, statistics and achievements; organizer tools with audit log.</p>
<div className="flex flex-wrap gap-3 mt-6"><Link className="btn" href="/tournaments">Browse tournaments <ArrowRight className="arrow-move" size={16}/></Link>
<Link className="btn2" href="/guides">Read guides</Link></div>
</div></section></div>}
