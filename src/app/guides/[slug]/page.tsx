import Link from "next/link";
import {notFound} from "next/navigation";
import {ArrowLeft,ArrowRight,Clock,Sparkles} from "lucide-react";
import {guideBySlug,guides} from "../data";

export function generateStaticParams(){return guides.map(g=>({slug:g.slug}));}

export async function generateMetadata({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;const guide=guideBySlug(slug);
 if(!guide)return {title:"Guide not found — Fire Arena"};
 return {title:`${guide.title} — Fire Arena Guides`,description:guide.summary};
}

export default async function Page({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;const guide=guideBySlug(slug);
 if(!guide)notFound();
 const index=guides.findIndex(g=>g.slug===slug);
 const prev=guides[index-1];const next=guides[index+1];
 return <div className="wrap py-12">
  <Link className="btn2" href="/guides"><ArrowLeft size={16}/> All guides</Link>
  <article className="panel p-8 md:p-12 mt-6">
   <div className="flex flex-wrap gap-2">
    <span className="chip">{guide.category}</span>
    <span className="chip"><Clock size={13}/> {guide.minutes} min read</span>
   </div>
   <h1 className="text-4xl md:text-5xl font-black mt-4">{guide.title}</h1>
   <p className="muted text-lg mt-3 max-w-3xl">{guide.summary}</p>
   {guide.sections.map(section=><section key={section.heading} className="mt-10">
    <h2 className="font-black text-2xl">{section.heading}</h2>
    {section.body.map((p,i)=><p key={i} className="muted leading-relaxed mt-3 max-w-3xl">{p}</p>)}
    {section.bullets&&<ul className="well grid gap-2 mt-4 max-w-3xl">
     {section.bullets.map(b=><li key={b}>• {b}</li>)}
    </ul>}
   </section>)}
   <section className="card mt-10">
    <h2 className="font-black text-xl flex items-center gap-2">
     <Sparkles size={20} style={{color:"var(--accent)"}}/> Quick tips</h2>
    <ul className="grid gap-2 mt-3 muted">
     {guide.tips.map(t=><li key={t}>• {t}</li>)}
    </ul>
   </section>
  </article>
  <nav aria-label="More guides" className="grid md:grid-cols-2 gap-5 mt-6">
   {prev?<Link className="card" href={`/guides/${prev.slug}`}>
     <span className="chip">Previous guide</span>
     <b className="block text-xl mt-3">{prev.title}</b></Link>:<span/>}
   {next&&<Link className="card" href={`/guides/${next.slug}`}>
     <span className="chip">Next guide</span>
     <b className="block text-xl mt-3">{next.title}</b>
     <span className="muted inline-flex items-center gap-1 mt-2">Read next <ArrowRight size={15}/></span></Link>}
  </nav>
 </div>;
}
