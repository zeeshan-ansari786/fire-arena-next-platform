import Link from "next/link";
import {ArrowRight,BookOpen,Clock} from "lucide-react";
import {guides} from "./data";

export const metadata={title:"Guides — Fire Arena",
 description:"Original Fire Arena guides: custom rooms, check-in, points, teams, proof, fair play and hosting."};

export default function Page(){
 const categories=[...new Set(guides.map(g=>g.category))];
 return <div className="wrap py-12">
  <section className="panel hero p-8 md:p-12"><div className="hero-grid"/><div className="hero-glow"/>
   <div className="relative">
    <span className="chip"><BookOpen size={14}/> {guides.length} original guides</span>
    <h1 className="text-5xl md:text-6xl font-black mt-4">Guides</h1>
    <p className="muted text-lg mt-3 max-w-2xl">
     Simple, practical guides for players, captains and organizers — written for Fire Arena matches.</p>
    <div className="flex flex-wrap gap-2 mt-5">
     {categories.map(c=><span key={c} className="chip">{c}</span>)}
    </div>
   </div>
  </section>
  <div className="grid md:grid-cols-2 gap-5 mt-8">
   {guides.map((g,i)=><article key={g.slug} className="card rise" style={{animationDelay:`${i*60}ms`}}>
    <div className="flex flex-wrap gap-2">
     <span className="chip">{g.category}</span>
     <span className="chip"><Clock size={13}/> {g.minutes} min read</span>
    </div>
    <h2 className="font-black text-2xl mt-4">{g.title}</h2>
    <p className="muted leading-relaxed mt-2">{g.summary}</p>
    <Link className="btn2 mt-5" href={`/guides/${g.slug}`}>Read guide <ArrowRight className="arrow-move" size={16}/></Link>
   </article>)}
  </div>
 </div>;
}
