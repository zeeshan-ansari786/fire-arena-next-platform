import Link from "next/link";
import {SearchX} from "lucide-react";

export const metadata={title:"Page not found — Fire Arena"};

export default function NotFound(){
 return <div className="wrap py-16 grid place-items-center">
  <section className="panel hero p-10 md:p-14 w-full max-w-2xl text-center">
   <div className="hero-grid"/><div className="hero-glow"/>
   <div className="relative">
    <span className="chip"><SearchX size={14}/> 404</span>
    <h1 className="text-5xl font-black mt-4">This room does not exist</h1>
    <p className="muted text-lg mt-3 leading-relaxed">
     The page you opened is missing, moved, or the link was typed wrong.
     No slot was lost — pick a way back into the arena.</p>
    <div className="flex flex-wrap justify-center gap-3 mt-7">
     <Link className="btn" href="/tournaments">Find a tournament</Link>
     <Link className="btn2" href="/">Home</Link>
     <Link className="btn2" href="/guides">Guides</Link>
     <Link className="btn2" href="/support">Support</Link>
    </div>
    <p className="muted text-sm mt-6">
     Tip: press Ctrl+K anywhere to search tournaments, teams and guides.</p>
   </div>
  </section>
 </div>;
}
