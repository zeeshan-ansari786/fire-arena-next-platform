import Link from "next/link"; import {ArrowRight,CalendarClock,CheckCircle2,Trophy} from "lucide-react";
import {DashboardArena} from "@/components/dashboard-arena"; import {Reveal} from "@/components/reveal";
export default function Page(){return <div className="wrap py-12">
<DashboardArena><span className="chip chip-live">Player command center</span>
<h1 className="text-5xl font-black mt-4">Player dashboard</h1>
<p className="muted text-lg mt-2">Next match, check-in, team and results in one place.</p>
<div className="grid md:grid-cols-3 gap-5 mt-9">
{[[CalendarClock,"Next tournament","Free Solo Clash · Today 8 PM"],[CheckCircle2,"Check-in","Opens 30 minutes before start"],[Trophy,"Performance","Verified kills and points"]].map(([Icon,title,text],i)=>{
 const I=Icon as typeof Trophy;return <Reveal key={title as string} delay={i*110}><div className="card h-full">
 <I className="float-slow" size={28} style={{color:"var(--accent)"}}/>
 <h3 className="font-black text-xl mt-4">{title as string}</h3><p className="muted leading-relaxed">{text as string}</p></div></Reveal>})}
</div>
<Link className="btn mt-9" href="/tournaments">Find a tournament <ArrowRight className="arrow-move" size={17}/></Link>
</DashboardArena></div>}
