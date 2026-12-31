import Link from "next/link";
import {headers} from "next/headers";
import {asc,desc,eq,ilike,or,sql} from "drizzle-orm";
import {Flag,History,LifeBuoy,ShieldAlert,Trophy,UserCog} from "lucide-react";
import {db,hasDatabase} from "@/db";
import * as s from "@/db/schema";
import {getSession} from "@/lib/auth";
import {adminAction,replySupport} from "@/app/actions";
import {formatIST} from "@/lib/domain";
import {SubmitButton} from "@/components/submit-button";
import {FilterForm} from "@/components/filter-form";

export const dynamic="force-dynamic";
export const metadata={title:"Admin — Fire Arena",
 description:"Roles, bans, result verification, disputes, support and audit logs."};

const TABS=[["overview","Overview"],["users","Users & roles"],["results","Results"],
 ["disputes","Disputes"],["support","Support queue"],["audit","Audit log"]] as const;

export default async function Page({searchParams}:
 {searchParams:Promise<{tab?:string;q?:string;ticket?:string;status?:string}>}){
 const sp=await searchParams;
 const tab=TABS.some(([id])=>id===sp.tab)?sp.tab!:"overview";
 const q=(sp.q??"").trim().slice(0,80);
 const resultStatus=["provisional","verified"].includes(sp.status??"")?sp.status!:"";
 const session=await getSession(await headers());
 const me=session?.user as ({id:string;name?:string;role?:string;banned?:boolean}|undefined);
 const isAdmin=me?.role==="admin";

 let loadError="";
 let counts={users:0,tournaments:0,registrations:0,provisional:0,disputes:0,support:0,teams:0};
 let users:(typeof s.user.$inferSelect)[]=[];
 let results:{r:typeof s.results.$inferSelect;tournament:string;player:string|null}[]=[];
 let disputes:{d:typeof s.disputes.$inferSelect;tournament:string;opener:string}[]=[];
 let tickets:{t:typeof s.supportTickets.$inferSelect;player:string}[]=[];
 let messages:{id:string;authorId:string;body:string;createdAt:Date;authorName:string}[]=[];
 let selectedTicket:(typeof s.supportTickets.$inferSelect)|null=null;
 let audit:{a:typeof s.auditLogs.$inferSelect;actor:string|null}[]=[];

 if(isAdmin&&hasDatabase&&db){
  try{
   if(tab==="overview"){
    const num=(rows:{n:number}[])=>Number(rows[0]?.n??0);
    const c=sql<number>`count(*)::int`;
    counts={
     users:num(await db.select({n:c}).from(s.user)),
     tournaments:num(await db.select({n:c}).from(s.tournaments)),
     registrations:num(await db.select({n:c}).from(s.registrations)),
     provisional:num(await db.select({n:c}).from(s.results)
      .where(eq(s.results.status,"provisional"))),
     disputes:num(await db.select({n:c}).from(s.disputes)
      .where(eq(s.disputes.status,"open"))),
     support:num(await db.select({n:c}).from(s.supportTickets)
      .where(eq(s.supportTickets.status,"open"))),
     teams:num(await db.select({n:c}).from(s.teams)),
    };
   }
   if(tab==="users"){
    users=await db.select().from(s.user)
     .where(q?or(ilike(s.user.name,`%${q}%`),ilike(s.user.email,`%${q}%`),
       ilike(s.user.username,`%${q}%`)):undefined)
     .orderBy(desc(s.user.createdAt)).limit(50);
   }
   if(tab==="results"){
    results=await db.select({r:s.results,tournament:s.tournaments.title,player:s.user.name})
     .from(s.results)
     .innerJoin(s.tournaments,eq(s.tournaments.id,s.results.tournamentId))
     .leftJoin(s.user,eq(s.user.id,s.results.userId))
     .where(resultStatus?eq(s.results.status,resultStatus):undefined)
     .orderBy(desc(s.results.createdAt)).limit(60);
   }
   if(tab==="disputes"){
    disputes=await db.select({d:s.disputes,tournament:s.tournaments.title,opener:s.user.name})
     .from(s.disputes)
     .innerJoin(s.tournaments,eq(s.tournaments.id,s.disputes.tournamentId))
     .innerJoin(s.user,eq(s.user.id,s.disputes.openedBy))
     .orderBy(asc(s.disputes.status),desc(s.disputes.createdAt)).limit(60);
   }
   if(tab==="support"){
    tickets=await db.select({t:s.supportTickets,player:s.user.name})
     .from(s.supportTickets).innerJoin(s.user,eq(s.user.id,s.supportTickets.userId))
     .orderBy(desc(s.supportTickets.updatedAt)).limit(60);
    const wanted=sp.ticket?tickets.find(x=>x.t.id===sp.ticket):tickets[0];
    if(wanted){
     selectedTicket=wanted.t;
     messages=await db.select({id:s.supportMessages.id,authorId:s.supportMessages.authorId,
       body:s.supportMessages.body,createdAt:s.supportMessages.createdAt,
       authorName:s.user.name})
      .from(s.supportMessages).innerJoin(s.user,eq(s.user.id,s.supportMessages.authorId))
      .where(eq(s.supportMessages.ticketId,wanted.t.id))
      .orderBy(asc(s.supportMessages.createdAt)).limit(200);
    }
   }
   if(tab==="audit"||tab==="overview"){
    audit=await db.select({a:s.auditLogs,actor:s.user.name}).from(s.auditLogs)
     .leftJoin(s.user,eq(s.user.id,s.auditLogs.actorId))
     .orderBy(desc(s.auditLogs.createdAt)).limit(tab==="audit"?100:8);
   }
  }catch{loadError="Admin data could not be loaded. Please retry in a moment.";}
 }

 return <div className="wrap density-compact py-12">
  <section className="panel hero p-8 md:p-12"><div className="hero-grid"/><div className="hero-glow"/>
   <div className="relative">
    <span className="chip"><UserCog size={14}/> Admin</span>
    <h1 className="text-5xl md:text-6xl font-black mt-4">Platform control</h1>
    <p className="muted text-lg mt-3 max-w-2xl">
     Roles and bans, result verification and corrections, disputes, the support queue
     and the audit log. Every action here is recorded.</p>
   </div>
  </section>

  {!hasDatabase&&<p className="alert alert-info mt-6" role="status">
   Database is not configured in this environment, so admin data cannot be loaded or changed here.</p>}
  {loadError&&<p className="alert alert-error mt-6" role="alert">{loadError}</p>}

  {!me&&hasDatabase&&<section className="card mt-8 text-center p-10">
   <h2 className="font-black text-2xl">Login as an admin</h2>
   <p className="muted mt-2">This area needs an account with the admin role.</p>
   <Link className="btn mt-5" href="/login?returnTo=/admin">Login</Link>
  </section>}

  {me&&!isAdmin&&<section className="card mt-8 p-10">
   <h2 className="font-black text-2xl flex items-center gap-2">
    <ShieldAlert size={24} className="text-accent"/> Admin role required</h2>
   <p className="muted mt-3 leading-relaxed">
    Your account role is <b>{me.role??"player"}</b>. Admin data is not shown to non-admin
    accounts. If you need help with a match or result, use support instead.</p>
   <div className="flex flex-wrap gap-3 mt-5">
    <Link className="btn" href="/support">Open support</Link>
    <Link className="btn2" href="/dashboard">Back to dashboard</Link>
   </div>
  </section>}

  {isAdmin&&<>
   <nav aria-label="Admin sections" className="tabs mt-8">
    {TABS.map(([id,label])=><Link key={id} href={`/admin?tab=${id}`} scroll={false}
      className="tab"
      aria-current={tab===id?"page":undefined}>{label}</Link>)}
   </nav>

   {tab==="overview"&&<section className="mt-6 grid gap-5">
    <div className="grid md:grid-cols-4 gap-5">
     {([["Users",counts.users,"/admin?tab=users"],["Tournaments",counts.tournaments,"/organizer"],
        ["Registrations",counts.registrations,null],["Teams",counts.teams,"/teams"],
        ["Provisional results",counts.provisional,"/admin?tab=results"],["Open disputes",counts.disputes,"/admin?tab=disputes"],
        ["Open support tickets",counts.support,"/admin?tab=support"]] as const)
      .map(([label,n,target])=>target
       ?<Link key={label} className="card" href={target} scroll={false}>
        <span className="muted text-sm">{label}</span>
        <b className="stat-value block text-4xl mt-2">{hasDatabase?n:"—"}</b></Link>
       :<div key={label} className="card">
        <span className="muted text-sm">{label}</span>
        <b className="stat-value block text-4xl mt-2">{hasDatabase?n:"—"}</b></div>)}
    </div>
    <div className="card">
     <h2 className="font-black text-2xl flex items-center gap-2">
      <History size={22} className="text-accent"/> Latest audit entries</h2>
     {audit.length===0?<p className="muted mt-3">No audit entries yet.</p>
      :<ul className="grid gap-2 mt-4">{audit.map(({a,actor})=>
       <li key={a.id} className="well flex flex-wrap gap-2 items-center">
        <span className="chip">{a.action}</span><span>{a.entityType}</span>
        <span className="muted text-sm">by {actor??"system"} · {formatIST(a.createdAt)}</span>
       </li>)}</ul>}
    </div>
   </section>}

   {tab==="users"&&<section className="card mt-6">
    <div className="flex flex-wrap items-center gap-3 justify-between">
     <h2 className="font-black text-2xl">Users &amp; roles</h2>
     <FilterForm className="flex flex-wrap items-center gap-2" ariaLabel="Search users">
      <input type="hidden" name="tab" value="users"/>
      <input name="q" defaultValue={q} placeholder="Name, email or username"
       aria-label="Search users" className="field-inline" style={{width:230}}/>
      <button className="btn2" type="submit">Search</button>
      {q?<Link scroll={false} className="btn2" href="/admin?tab=users">Clear</Link>:null}
     </FilterForm>
    </div>
    {hasDatabase&&users.length===0&&!loadError&&
     <p className="muted mt-4">{q?`No users match “${q}”.`:"No users yet."}</p>}
    <div className="grid gap-4 mt-5">
     {users.map(u=>{const self=u.id===me.id;return <article key={u.id} className="well">
      <div className="flex flex-wrap items-center gap-2">
       <b className="text-lg">{u.name}</b>
       {u.username&&<span className="muted">@{u.username}</span>}
       <span className="chip">{u.role}</span>
       {u.banned&&<span className="chip">banned</span>}
       {self&&<span className="chip">you</span>}
      </div>
      <p className="muted text-sm mt-1">{u.email}
       {u.gameUid&&<> · game UID {u.gameUid}</>} · joined {formatIST(u.createdAt)}</p>
      {self?<p className="muted text-sm mt-3">
        You cannot change your own role or ban yourself from this screen,
        so the platform always keeps at least one working admin.</p>
       :<div className="flex flex-wrap gap-4 mt-4 items-end">
        <form action={adminAction} className="flex gap-2 items-end">
         <input type="hidden" name="action" value="role"/>
         <input type="hidden" name="id" value={u.id}/>
         <label>Role<select name="role" defaultValue={u.role}
          className="field field-inline">
          <option value="player">player</option>
          <option value="organizer">organizer</option>
          <option value="admin">admin</option></select></label>
         <SubmitButton className="btn2" pendingText="Saving role…">Save role</SubmitButton>
        </form>
        <form action={adminAction}>
         <input type="hidden" name="action" value={u.banned?"unban":"ban"}/>
         <input type="hidden" name="id" value={u.id}/>
         <SubmitButton className="btn2" pendingText={u.banned?"Unbanning…":"Banning…"}>{u.banned?"Unban account":"Ban account"}</SubmitButton>
        </form>
       </div>}
     </article>;})}
    </div>
   </section>}

   {tab==="results"&&<section className="card mt-6">
    <div className="flex flex-wrap items-center gap-3 justify-between">
     <h2 className="font-black text-2xl flex items-center gap-2">
      <Trophy size={22} className="text-accent"/> Results verification</h2>
     <div className="flex gap-2">
      {[["","All"],["provisional","Provisional"],["verified","Verified"]].map(([v,label])=>
       <Link key={label} className="btn2 btn-sm" scroll={false}
        aria-current={resultStatus===v?"true":undefined}
        style={resultStatus===v?{borderColor:"var(--border-strong)"}:undefined}
        href={`/admin?tab=results${v?`&status=${v}`:""}`}>{label}</Link>)}
     </div>
    </div>
    {hasDatabase&&results.length===0&&!loadError&&
     <p className="muted mt-4">No results in this view yet.</p>}
    <div className="grid gap-4 mt-5">
     {results.map(({r,tournament,player})=><article key={r.id} className="well">
      <div className="flex flex-wrap items-center gap-2">
       <b className="text-lg">{player??"Team result"}</b>
       <span className="muted">{tournament}</span>
       <span className="chip">{r.status}</span>
       {r.verified&&<span className="chip">verified</span>}
       <span className="chip">v{r.version}</span>
      </div>
      <p className="muted mt-2">
       Placement {r.placement??"—"} · {r.kills} kills · {r.points} points
       ({r.placementPoints} placement + {r.killPoints} kill
       {r.penaltyPoints>0&&<> − {r.penaltyPoints} penalty</>})</p>
      {r.proofPath&&<p className="muted text-sm mt-1">Proof: {r.proofPath}</p>}
      {r.correctionReason&&<p className="muted text-sm mt-1">
       Last correction: {r.correctionReason}</p>}
      <div className="grid md:grid-cols-2 gap-5 mt-4 items-start">
       {!r.verified?<form action={adminAction}>
         <input type="hidden" name="action" value="verify-result"/>
         <input type="hidden" name="id" value={r.id}/>
         <SubmitButton className="btn" pendingText="Verifying…">Verify result</SubmitButton>
         <p className="muted text-sm mt-2">
          Check the screenshot proof and room record first. Verification also awards achievements.</p>
        </form>
        :<p className="muted text-sm">Already verified. Correct it below only with a clear reason.</p>}
       <details>
        <summary className="font-bold cursor-pointer">Correct this result</summary>
        <form action={adminAction} className="grid gap-3 mt-3">
         <input type="hidden" name="action" value="correct-result"/>
         <input type="hidden" name="id" value={r.id}/>
         <div className="grid grid-cols-3 gap-3">
          <label>Placement<input name="placement" type="number" required min={1} max={48}
           defaultValue={r.placement??""}/></label>
          <label>Kills<input name="kills" type="number" required min={0} max={100}
           defaultValue={r.kills}/></label>
          <label>Penalty<input name="penalty" type="number" min={0} max={100}
           defaultValue={r.penaltyPoints}/></label>
         </div>
         <label>Correction reason<input name="reason" required maxLength={300}
          placeholder="Example: Screenshot shows 3rd place, not 6th"/></label>
         <SubmitButton className="btn2 justify-center" pendingText="Saving correction…">Save correction</SubmitButton>
         <p className="muted text-sm">
          Points are recalculated with the standard formula and the before/after
          values are kept in result history.</p>
        </form>
       </details>
      </div>
     </article>)}
    </div>
   </section>}

   {tab==="disputes"&&<section className="card mt-6">
    <h2 className="font-black text-2xl flex items-center gap-2">
     <Flag size={22} className="text-accent"/> Disputes</h2>
    {hasDatabase&&disputes.length===0&&!loadError&&
     <p className="muted mt-4">No disputes. Clean matches, happy players.</p>}
    <div className="grid gap-4 mt-5">
     {disputes.map(({d,tournament,opener})=><article key={d.id} className="well">
      <div className="flex flex-wrap items-center gap-2">
       <b className="text-lg">{tournament}</b><span className="chip">{d.status}</span>
       <span className="muted text-sm">by {opener} · {formatIST(d.createdAt)}</span>
      </div>
      <p className="muted leading-relaxed mt-2" style={{whiteSpace:"pre-wrap"}}>{d.reason}</p>
      {d.evidencePath&&<p className="muted text-sm mt-1">Evidence: {d.evidencePath}</p>}
      {d.decision&&<p className="well mt-3">Decision: {d.decision}
       {d.resolvedAt&&<> · {formatIST(d.resolvedAt)}</>}</p>}
      {d.status!=="resolved"&&<form action={adminAction} className="grid gap-3 mt-4">
       <input type="hidden" name="action" value="resolve-dispute"/>
       <input type="hidden" name="id" value={d.id}/>
       <label>Decision (shown in the record)
        <textarea name="decision" required maxLength={1000} rows={3}
         placeholder="What you checked, what you decided, and whether the result changed."/></label>
       <SubmitButton className="btn justify-center" pendingText="Resolving…">Resolve dispute</SubmitButton>
       <p className="muted text-sm">
        If the result itself must change, correct it in the Results tab as well —
        resolving a dispute does not edit points.</p>
      </form>}
     </article>)}
    </div>
   </section>}

   {tab==="support"&&<section className="mt-6 grid lg:grid-cols-3 gap-5 items-start">
    <div className="card">
     <h2 className="font-black text-2xl flex items-center gap-2">
      <LifeBuoy size={22} className="text-accent"/> Support queue</h2>
     {hasDatabase&&tickets.length===0&&!loadError&&
      <p className="muted mt-3">No support tickets yet.</p>}
     <div className="grid gap-3 mt-4">
      {tickets.map(({t,player})=><Link key={t.id} href={`/admin?tab=support&ticket=${t.id}`} scroll={false}
        className="well block" aria-current={selectedTicket?.id===t.id?"true":undefined}
        style={selectedTicket?.id===t.id?{borderColor:"var(--border-strong)"}:undefined}>
        <b className="block">{t.subject}</b>
        <span className="muted text-sm block mt-1">{player} · updated {formatIST(t.updatedAt)}</span>
        <span className="chip mt-2">{t.status}</span>
       </Link>)}
     </div>
    </div>
    <div className="card lg:col-span-2">
     {selectedTicket?<>
      <div className="flex flex-wrap items-center gap-3">
       <h2 className="font-black text-2xl">{selectedTicket.subject}</h2>
       <span className="chip">{selectedTicket.status}</span>
      </div>
      <div className="grid gap-4 mt-6">
       {messages.map(m=><article key={m.id} className="well"
         style={m.authorId===me.id?{borderColor:"var(--border-strong)"}:undefined}>
         <div className="flex flex-wrap gap-2 items-center">
          <b>{m.authorId===me.id?"You (admin)":m.authorName}</b>
          <span className="muted text-sm">{formatIST(m.createdAt)}</span>
         </div>
         <p className="muted leading-relaxed mt-2" style={{whiteSpace:"pre-wrap"}}>{m.body}</p>
        </article>)}
       {messages.length===0&&<p className="muted">No messages in this ticket yet.</p>}
      </div>
      <form action={replySupport} className="grid gap-4 mt-6">
       <input type="hidden" name="ticketId" value={selectedTicket.id}/>
       <label>Reply to player
        <textarea name="body" required maxLength={2000} rows={4}
         placeholder="Clear answer, what you changed, and the next step for the player."/></label>
       <label>Ticket status after this reply
        <select name="status" defaultValue={selectedTicket.status}>
         <option value="open">Open</option>
         <option value="pending">Pending — waiting for player</option>
         <option value="resolved">Resolved</option>
         <option value="closed">Closed</option>
        </select></label>
       <SubmitButton className="btn justify-center" pendingText="Sending reply…">Send reply</SubmitButton>
      </form>
     </>:<div className="text-center p-8">
      <h2 className="font-black text-2xl">No ticket selected</h2>
      <p className="muted mt-2">Pick a ticket from the queue to read and reply.</p>
     </div>}
    </div>
   </section>}

   {tab==="audit"&&<section className="card mt-6">
    <h2 className="font-black text-2xl flex items-center gap-2">
     <History size={22} className="text-accent"/> Audit log</h2>
    <p className="muted mt-2">Latest 100 recorded actions, newest first. Read-only.</p>
    {hasDatabase&&audit.length===0&&!loadError&&
     <p className="muted mt-4">No audit entries yet.</p>}
    <div className="grid gap-3 mt-5">
     {audit.map(({a,actor})=><article key={a.id} className="well">
      <div className="flex flex-wrap items-center gap-2">
       <span className="chip">{a.action}</span>
       <span>{a.entityType}</span>
       <span className="muted text-sm break-all">{a.entityId}</span>
       <span className="muted text-sm ml-auto">
        {actor??"system"} · {formatIST(a.createdAt)}</span>
      </div>
      {a.metadata!=null&&JSON.stringify(a.metadata)!=="{}"&&
       <p className="muted text-sm mt-2 break-all">{JSON.stringify(a.metadata)}</p>}
     </article>)}
    </div>
   </section>}
  </>}
 </div>;
}
