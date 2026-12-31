import Link from "next/link";
import {headers} from "next/headers";
import {redirect} from "next/navigation";
import {revalidatePath} from "next/cache";
import {and,desc,eq,gt} from "drizzle-orm";
import {Users} from "lucide-react";
import {db,hasDatabase} from "@/db";
import * as s from "@/db/schema";
import {getSession} from "@/lib/auth";
import {createLft} from "@/app/actions";
import {formatIST} from "@/lib/domain";
import {SubmitButton} from "@/components/submit-button";

export const dynamic="force-dynamic";
export const metadata={title:"Looking for Team — Fire Arena",
 description:"Find duo and squad teammates by mode, role and language."};

const selectStyle={background:"var(--well)",border:"1px solid var(--border)",color:"var(--text)",
 borderRadius:14,padding:"13px 15px",width:"100%",marginTop:7} as const;
const MODES=["Solo","Duo","Squad"];
const ROLES=["Rusher","Sniper","Support","All-rounder","Captain / IGL"];
const LANGUAGES=["Hindi","English","Hinglish","Gujarati","Other"];

export default async function Page({searchParams}:
 {searchParams:Promise<{mode?:string;language?:string}>}){
 const sp=await searchParams;
 const mode=MODES.includes(sp.mode??"")?sp.mode!:"";
 const language=LANGUAGES.includes(sp.language??"")?sp.language!:"";
 const session=await getSession(await headers());
 const me=session?.user as ({id:string;banned?:boolean}|undefined);

 async function deletePost(formData:FormData){
  "use server";
  const sess=await getSession(await headers());
  const user=sess?.user as ({id:string;banned?:boolean}|undefined);
  if(!user)redirect("/login?returnTo=/looking-for-team");
  if(user.banned)throw new Error("Account restricted");
  if(!hasDatabase||!db)throw new Error("Database not configured. Nothing was changed.");
  const id=String(formData.get("id")??"");
  const deleted=await db.delete(s.lookingForTeam)
   .where(and(eq(s.lookingForTeam.id,id),eq(s.lookingForTeam.userId,user.id)))
   .returning({id:s.lookingForTeam.id});
  if(!deleted.length)throw new Error("Post not found, or it is not yours to delete");
  revalidatePath("/looking-for-team");
 }

 type Post={id:string;userId:string;mode:string;role:string|null;language:string|null;
  note:string;expiresAt:Date;createdAt:Date;name:string;username:string|null};
 let posts:Post[]=[];let loadError="";
 if(hasDatabase&&db){
  try{
   const conds=[gt(s.lookingForTeam.expiresAt,new Date())];
   if(mode)conds.push(eq(s.lookingForTeam.mode,mode));
   if(language)conds.push(eq(s.lookingForTeam.language,language));
   posts=await db.select({id:s.lookingForTeam.id,userId:s.lookingForTeam.userId,
     mode:s.lookingForTeam.mode,role:s.lookingForTeam.role,language:s.lookingForTeam.language,
     note:s.lookingForTeam.note,expiresAt:s.lookingForTeam.expiresAt,
     createdAt:s.lookingForTeam.createdAt,name:s.user.name,username:s.user.username})
    .from(s.lookingForTeam).innerJoin(s.user,eq(s.user.id,s.lookingForTeam.userId))
    .where(and(...conds)).orderBy(desc(s.lookingForTeam.createdAt)).limit(60);
  }catch{loadError="Looking for Team posts could not be loaded. Please retry in a moment.";}
 }
 const myActive=me?posts.filter(p=>p.userId===me.id):[];

 return <div className="wrap py-12">
  <section className="panel hero p-8 md:p-12"><div className="hero-grid"/><div className="hero-glow"/>
   <div className="relative">
    <span className="chip"><Users size={14}/> Looking for Team</span>
    <h1 className="text-5xl md:text-6xl font-black mt-4">Find your next teammate</h1>
    <p className="muted text-lg mt-3 max-w-2xl">
     Post your mode, role and language. Posts stay live for 7 days, then expire automatically
     so this board always shows players who are actually looking.</p>
   </div>
  </section>

  {!hasDatabase&&<p className="well mt-6" role="status">
   Database is not configured in this environment, so posts cannot be loaded or saved here.
   This is an honest empty state, not demo data.</p>}
  {loadError&&<p className="well mt-6" role="alert">{loadError}</p>}
  {me?.banned&&<p className="well mt-6" role="alert">
   Your account is restricted, so posting is blocked. Contact support if you think this is a mistake.</p>}

  <div className="grid lg:grid-cols-3 gap-5 mt-8 items-start">
   <section className="card">
    <h2 className="font-black text-2xl">Post that you are looking</h2>
    {me&&hasDatabase?<>
      {myActive.length>0&&<p className="well mt-4">
       You already have {myActive.length} active post{myActive.length===1?"":"s"}.
       Delete the old one below before posting again, so captains see one clear post.</p>}
      <form action={createLft} className="grid gap-4 mt-4">
       <label>Mode<select name="mode" required style={selectStyle} defaultValue="Squad">
        {MODES.map(m=><option key={m} value={m}>{m}</option>)}</select></label>
       <label>Your role<select name="role" style={selectStyle} defaultValue="All-rounder">
        {ROLES.map(r=><option key={r} value={r}>{r}</option>)}</select></label>
       <label>Voice language<select name="language" style={selectStyle} defaultValue="Hindi">
        {LANGUAGES.map(l=><option key={l} value={l}>{l}</option>)}</select></label>
       <label>Note (max 280 characters)
        <textarea name="note" maxLength={280} rows={3} style={selectStyle}
         placeholder="Example: Daily 8 PM squad, need rusher, mic on, serious for scrims."/></label>
       <SubmitButton className="btn justify-center" pendingText="Posting…">Post for 7 days</SubmitButton>
      </form>
     </>
     :<div className="mt-4">
       <p className="muted leading-relaxed">{hasDatabase
        ?"Login to post. Your email and game UID are never shown on this board."
        :"Posting needs the database, which is not configured here."}</p>
       {hasDatabase&&<Link className="btn mt-4" href="/login?returnTo=/looking-for-team">Login to post</Link>}
      </div>}
    <p className="muted mt-6 leading-relaxed">
     Found players? Create a team and send a private invite from the{" "}
     <Link href="/teams"><b>Teams page</b></Link>. Read the{" "}
     <Link href="/guides/find-teammates-looking-for-team"><b>teammate guide</b></Link> first.</p>
   </section>

   <section className="card lg:col-span-2">
    <div className="flex flex-wrap items-center gap-3 justify-between">
     <h2 className="font-black text-2xl">Players looking now</h2>
     <form method="get" className="flex flex-wrap gap-2" role="search" aria-label="Filter posts">
      <select name="mode" defaultValue={mode} aria-label="Filter by mode"
       style={{...selectStyle,width:"auto",marginTop:0,padding:"10px 12px"}}>
       <option value="">All modes</option>
       {MODES.map(m=><option key={m} value={m}>{m}</option>)}</select>
      <select name="language" defaultValue={language} aria-label="Filter by language"
       style={{...selectStyle,width:"auto",marginTop:0,padding:"10px 12px"}}>
       <option value="">All languages</option>
       {LANGUAGES.map(l=><option key={l} value={l}>{l}</option>)}</select>
      <button className="btn2">Filter</button>
      {(mode||language)&&<Link className="btn2" href="/looking-for-team" scroll={false}>Clear</Link>}
     </form>
    </div>
    {hasDatabase&&posts.length===0&&!loadError&&
     <p className="muted mt-5 leading-relaxed">
      {mode||language?"No active posts match these filters. Try clearing them."
       :"Nobody is looking right now. Be the first to post — captains check this board before squad matches."}</p>}
    <div className="grid md:grid-cols-2 gap-4 mt-5">
     {posts.map(p=><article key={p.id} className="well">
      <div className="flex flex-wrap items-center gap-2">
       <b className="text-lg">{p.name}</b>
       {p.username&&<span className="muted">@{p.username}</span>}
       {me?.id===p.userId&&<span className="chip">Your post</span>}
      </div>
      <div className="flex flex-wrap gap-2 mt-3">
       <span className="chip">{p.mode}</span>
       {p.role&&<span className="chip">{p.role}</span>}
       {p.language&&<span className="chip">{p.language}</span>}
      </div>
      {p.note&&<p className="muted leading-relaxed mt-3">{p.note}</p>}
      <p className="muted text-sm mt-3">
       Posted {formatIST(p.createdAt)} · expires {formatIST(p.expiresAt)}</p>
      {me?.id===p.userId&&<form action={deletePost} className="mt-4">
       <input type="hidden" name="id" value={p.id}/>
       <SubmitButton className="btn2" style={{padding:"8px 14px"}} pendingText="Deleting…">Delete my post</SubmitButton></form>}
     </article>)}
    </div>
    <p className="muted text-sm mt-5">
     Contact details are not shown publicly. Captains: invite through your team page
     after agreeing with the player in game.</p>
   </section>
  </div>
 </div>;
}
