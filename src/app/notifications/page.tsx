import Link from "next/link";
import {headers} from "next/headers";
import {redirect} from "next/navigation";
import {revalidatePath} from "next/cache";
import {and,desc,eq,isNull} from "drizzle-orm";
import {Bell,CheckCheck} from "lucide-react";
import {db,hasDatabase} from "@/db";
import * as s from "@/db/schema";
import {getSession} from "@/lib/auth";
import {markNotificationsRead} from "@/app/actions";
import {formatIST} from "@/lib/domain";
import {SubmitButton} from "@/components/submit-button";

export const dynamic="force-dynamic";
export const metadata={title:"Notifications — Fire Arena",
 description:"Slot confirmations, check-in reminders, room release and result updates."};

export default async function Page(){
 const session=await getSession(await headers());
 const me=session?.user as ({id:string;banned?:boolean}|undefined);

 async function markOneRead(formData:FormData){
  "use server";
  const sess=await getSession(await headers());
  const user=sess?.user as ({id:string}|undefined);
  if(!user)redirect("/login?returnTo=/notifications");
  if(!hasDatabase||!db)throw new Error("Database not configured. Nothing was changed.");
  const id=String(formData.get("id")??"");
  await db.update(s.notifications).set({readAt:new Date()})
   .where(and(eq(s.notifications.id,id),eq(s.notifications.userId,user.id),
    isNull(s.notifications.readAt)));
  revalidatePath("/notifications");
 }

 type Note=typeof s.notifications.$inferSelect;
 let notes:Note[]=[];let loadError="";
 if(me&&hasDatabase&&db){
  try{
   notes=await db.select().from(s.notifications)
    .where(eq(s.notifications.userId,me.id))
    .orderBy(desc(s.notifications.createdAt)).limit(100);
  }catch{loadError="Notifications could not be loaded. Please retry in a moment.";}
 }
 const unread=notes.filter(n=>!n.readAt).length;

 return <div className="wrap py-12">
  <section className="panel hero p-8 md:p-12"><div className="hero-grid"/><div className="hero-glow"/>
   <div className="relative flex flex-wrap items-end justify-between gap-5">
    <div>
     <span className="chip"><Bell size={14}/> Notifications</span>
     <h1 className="text-5xl md:text-6xl font-black mt-4">Match updates</h1>
     <p className="muted text-lg mt-3 max-w-2xl">
      Slot confirmations, waitlist promotions, check-in and room-release reminders,
      delays and result updates — in one place.</p>
    </div>
    {me&&hasDatabase&&unread>0&&<form action={markNotificationsRead}>
     <SubmitButton className="btn" pendingText="Marking read…"><CheckCheck size={17}/> Mark all {unread} read</SubmitButton></form>}
   </div>
  </section>

  {!hasDatabase&&<p className="well mt-6" role="status">
   Database is not configured in this environment, so notifications cannot be loaded here.
   This is an honest empty state, not demo data.</p>}
  {loadError&&<p className="well mt-6" role="alert">{loadError}</p>}

  {!me&&hasDatabase&&<section className="card mt-8 text-center p-10">
   <h2 className="font-black text-2xl">Login to see your notifications</h2>
   <p className="muted mt-2">Notifications are private to your account.</p>
   <Link className="btn mt-5" href="/login?returnTo=/notifications">Login</Link>
  </section>}

  {me&&hasDatabase&&!loadError&&notes.length===0&&
   <section className="card mt-8 text-center p-10">
    <h2 className="font-black text-2xl">No notifications yet</h2>
    <p className="muted mt-2 leading-relaxed">
     Join a tournament and slot, check-in and room updates will appear here.</p>
    <Link className="btn mt-5" href="/tournaments">Find a tournament</Link>
   </section>}

  {notes.length>0&&<div className="grid gap-4 mt-8">
   {notes.map(n=>{
    const href=n.href&&n.href.startsWith("/")&&!n.href.startsWith("//")?n.href:null;
    return <article key={n.id} className="card"
     style={n.readAt?{opacity:.78}:{borderColor:"var(--border-strong)"}}>
     <div className="flex flex-wrap items-center gap-2">
      <span className="chip">{n.type}</span>
      {!n.readAt&&<span className="chip chip-live">Unread</span>}
      <span className="muted text-sm ml-auto">{formatIST(n.createdAt)}</span>
     </div>
     <h2 className="font-black text-xl mt-3">{n.title}</h2>
     <p className="muted leading-relaxed mt-1">{n.body}</p>
     <div className="flex flex-wrap gap-3 mt-4">
      {href&&<Link className="btn2" style={{padding:"8px 14px"}} href={href}>Open</Link>}
      {!n.readAt&&<form action={markOneRead}>
       <input type="hidden" name="id" value={n.id}/>
       <SubmitButton className="btn2" style={{padding:"8px 14px"}} pendingText="Marking…">Mark read</SubmitButton></form>}
     </div>
    </article>;})}
  </div>}
  {notes.length>=100&&<p className="muted text-sm mt-5">Showing your latest 100 notifications.</p>}
 </div>;
}
