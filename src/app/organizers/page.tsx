import Link from "next/link";import {ArrowRight} from "lucide-react";
export const metadata={title:"Organizers — Fire Arena",description:"Create a match, publish slots, run check-in, release the room on time, verify results with proof and correct scores with a visible reason. P"};
export default function Page(){return <div className="wrap py-12">
<section className="panel hero p-8 md:p-12"><div className="hero-grid"/><div className="hero-glow"/>
<div className="relative"><span className="chip">Fire Arena</span>
<h1 className="font-black mt-4">For organizers</h1>
<p className="muted text-lg mt-3 max-w-2xl leading-relaxed">Create a match, publish slots, run check-in, release the room on time, verify results with proof and correct scores with a visible reason. Players see one clear next action at every step.</p>
<div className="flex flex-wrap gap-3 mt-6"><Link className="btn" href="/organizer">Host a tournament <ArrowRight className="arrow-move" size={16}/></Link><Link className="btn2" href="/tournaments">Browse tournaments</Link>
<Link className="btn2" href="/guides">Read guides</Link></div>
</div></section></div>}
