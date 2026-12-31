import Link from "next/link";
import {headers} from "next/headers";
import {and,asc,desc,eq} from "drizzle-orm";
import {LifeBuoy,Send} from "lucide-react";
import {db,hasDatabase} from "@/db";
import * as s from "@/db/schema";
import {getSession} from "@/lib/auth";
import {createSupport,replySupport} from "@/app/actions";
import {formatIST} from "@/lib/domain";

export const dynamic="force-dynamic";
export const metadata={title:"Support — Fire Arena",
 description:"Open a support ticket for match, account, team or result problems."};

const fieldStyle={background:"var(--well)",border:"1px solid var(--border)",color:"var(--text)",
 borderRadius:14,padding:"13px 15px",width:"100%",marginTop:7} as const;

export default async function Page({searchParams}:
 {searchParams:Promise<{ticket?:string}>}){
 const sp=await searchParams;
 const session=await getSession(await headers());
 const me=session?.user as ({id:string;name?:string;role?:string;banned?:boolean}|undefined);

 type Ticket=typeof s.supportTickets.$inferSelect;
 type Message=typeof s.supportMessages.$inferSelect&{authorName:string};
 let tickets:Ticket[]=[];let selected:Ticket|null=null;let messages:Message[]=[];let loadError="";
 if(me&&hasDatabase&&db){
  try{
   tickets=await db.select().from(s.supportTickets)
    .where(eq(s.supportTickets.userId,me.id))
    .orderBy(desc(s.supportTickets.updatedAt)).limit(50);
   const wanted=sp.ticket?tickets.find(t=>t.id===sp.ticket):tickets[0];
   if(wanted){
    selected=wanted;
    messages=await db.select({id:s.supportMessages.id,ticketId:s.supportMessages.ticketId,
      authorId:s.supportMessages.authorId,body:s.supportMessages.body,
      attachmentPath:s.supportMessages.attachmentPath,createdAt:s.supportMessages.createdAt,
      authorName:s.user.name})
     .from(s.supportMessages).innerJoin(s.user,eq(s.user.id,s.supportMessages.authorId))
     .where(and(eq(s.supportMessages.ticketId,wanted.id)))
     .orderBy(asc(s.supportMessages.createdAt)).limit(200);
   }
  }catch{loadError="Support tickets could not be loaded. Please retry in a moment.";}
 }

 return <div className="wrap py-12">
  <section className="panel hero p-8 md:p-12"><div className="hero-grid"/><div className="hero-glow"/>
   <div className="relative">
    <span className="chip"><LifeBuoy size={14}/> Support</span>
    <h1 className="text-5xl md:text-6xl font-black mt-4">We will sort it out</h1>
    <p className="muted text-lg mt-3 max-w-2xl">
     Match problem, wrong result, team invite trouble or account issue — open a ticket with
     the tournament name and your game UID, and keep the whole conversation in one thread.</p>
   </div>
  </section>

  {!hasDatabase&&<p className="well mt-6" role="status">
   Database is not configured in this environment, so tickets cannot be loaded or saved here.
   Nothing you type on this page will be stored until the database is connected.</p>}
  {loadError&&<p className="well mt-6" role="alert">{loadError}</p>}
  {me?.banned&&<p className="well mt-6" role="alert">
   Your account is restricted. You can still read your tickets; new actions may be blocked.</p>}
  {me?.role==="admin"&&<p className="well mt-6">
   You are an admin. This page shows your own tickets — handle player tickets in the{" "}
   <Link href="/admin?tab=support"><b>admin support queue</b></Link>.</p>}

  {!me&&hasDatabase&&<section className="card mt-8 text-center p-10">
   <h2 className="font-black text-2xl">Login to open a ticket</h2>
   <p className="muted mt-2">Tickets are private, so replies always reach the right player.</p>
   <Link className="btn mt-5" href="/login?returnTo=/support">Login</Link>
   <p className="muted mt-5">Quick answers first: <Link href="/guides"><b>read the guides</b></Link></p>
  </section>}

  {me&&<div className="grid lg:grid-cols-3 gap-5 mt-8 items-start">
   <section className="card">
    <h2 className="font-black text-2xl">Open a new ticket</h2>
    {hasDatabase?<form action={createSupport} className="grid gap-4 mt-4">
      <label>Subject<input name="subject" required minLength={3} maxLength={120}
       placeholder="Example: Room not visible — Squad Scrims Night"/></label>
      <label>What happened?
       <textarea name="body" required minLength={3} maxLength={2000} rows={5} style={fieldStyle}
        placeholder="Tournament name, your game UID, what you expected, and what actually happened."/></label>
      <button className="btn justify-center"><Send size={16}/> Send ticket</button>
      <p className="muted text-sm">One ticket per problem. Never share your password or OTP in a ticket.</p>
     </form>
     :<p className="muted mt-3">Ticket creation needs the database, which is not configured here.</p>}

    <h2 className="font-black text-2xl mt-8">My tickets</h2>
    {hasDatabase&&tickets.length===0&&!loadError&&
     <p className="muted mt-3">No tickets yet. Hopefully it stays that way.</p>}
    <div className="grid gap-3 mt-4">
     {tickets.map(t=><Link key={t.id} href={`/support?ticket=${t.id}`} scroll={false}
       className="well block" aria-current={selected?.id===t.id?"true":undefined}
       style={selected?.id===t.id?{borderColor:"var(--border-strong)"}:undefined}>
       <b className="block">{t.subject}</b>
       <span className="flex flex-wrap gap-2 mt-2">
        <span className="chip">{t.status}</span>
        <span className="muted text-sm">Updated {formatIST(t.updatedAt)}</span>
       </span>
      </Link>)}
    </div>
   </section>

   <section className="card lg:col-span-2">
    {selected?<>
     <div className="flex flex-wrap items-center gap-3">
      <h2 className="font-black text-2xl">{selected.subject}</h2>
      <span className="chip">{selected.status}</span>
     </div>
     <p className="muted text-sm mt-2">
      Opened {formatIST(selected.createdAt)} · last updated {formatIST(selected.updatedAt)}</p>
     <div className="grid gap-4 mt-6">
      {messages.map(m=><article key={m.id} className="well"
        style={m.authorId===me.id?{borderColor:"var(--border-strong)"}:undefined}>
        <div className="flex flex-wrap gap-2 items-center">
         <b>{m.authorId===me.id?"You":m.authorName}</b>
         <span className="muted text-sm">{formatIST(m.createdAt)}</span>
        </div>
        <p className="muted leading-relaxed mt-2" style={{whiteSpace:"pre-wrap"}}>{m.body}</p>
       </article>)}
      {messages.length===0&&<p className="muted">No messages in this ticket yet.</p>}
     </div>
     {hasDatabase&&<form action={replySupport} className="grid gap-4 mt-6">
      <input type="hidden" name="ticketId" value={selected.id}/>
      <label>Reply
       <textarea name="body" required minLength={1} maxLength={2000} rows={4} style={fieldStyle}
        placeholder="Add details, answer the support question, or confirm the problem is solved."/></label>
      <label>Ticket status after this reply
       <select name="status" style={fieldStyle} defaultValue={selected.status==="closed"?"open":selected.status}>
        <option value="open">Open — still need help</option>
        <option value="closed">Closed — problem solved</option>
       </select></label>
      <button className="btn justify-center"><Send size={16}/> Send reply</button>
     </form>}
    </>:<div className="text-center p-8">
     <h2 className="font-black text-2xl">No ticket selected</h2>
     <p className="muted mt-2 leading-relaxed">
      {hasDatabase?"Open a ticket on the left, or pick an existing one to read the replies."
       :"Tickets will appear here once the database is connected."}</p>
    </div>}
   </section>
  </div>}
 </div>;
}
