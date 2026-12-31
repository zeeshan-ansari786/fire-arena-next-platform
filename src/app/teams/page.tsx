import Link from "next/link";
import {headers} from "next/headers";
import {redirect} from "next/navigation";
import {revalidatePath} from "next/cache";
import {asc,eq,ilike,inArray,or,sql} from "drizzle-orm";
import {Crown,Users} from "lucide-react";
import {db,hasDatabase} from "@/db";
import * as s from "@/db/schema";
import {getSession} from "@/lib/auth";
import {acceptInvite,createInvite,createTeam,teamMemberAction} from "@/app/actions";
import {SubmitButton} from "@/components/submit-button";
import {FilterForm} from "@/components/filter-form";
import {CopyButton} from "@/components/copy-button";

export const dynamic="force-dynamic";
export const metadata={title:"Teams — Fire Arena",
 description:"Create a team, invite teammates, transfer captaincy and manage your roster."};

export default async function Page({searchParams}:
 {searchParams:Promise<{invite?:string;q?:string}>}){
 const sp=await searchParams;
 const inviteToken=(sp.invite??"").slice(0,200);
 const q=(sp.q??"").trim().slice(0,60);
 const hdrs=await headers();
 const session=await getSession(hdrs);
 const me=session?.user as ({id:string;name?:string;role?:string;banned?:boolean}|undefined);
 const origin=`${hdrs.get("x-forwarded-proto")??"http"}://${hdrs.get("host")??"localhost:3000"}`;

 // Captain-only rename/tag. Scoped here because the shared actions have no team-edit.
 async function updateTeam(formData:FormData){
  "use server";
  const sess=await getSession(await headers());
  const user=sess?.user as ({id:string;banned?:boolean}|undefined);
  if(!user)redirect("/login?returnTo=/teams");
  if(user.banned)throw new Error("Account restricted");
  if(!hasDatabase||!db)throw new Error("Database not configured. Nothing was saved.");
  const teamId=String(formData.get("teamId")??"");
  const name=String(formData.get("name")??"").trim();
  const tag=String(formData.get("tag")??"").trim().toUpperCase().slice(0,8)||null;
  if(name.length<2||name.length>50)throw new Error("Team name must be 2–50 characters");
  const [team]=await db.select().from(s.teams).where(eq(s.teams.id,teamId));
  if(!team||team.captainId!==user.id)throw new Error("Only the team captain can edit this team");
  await db.update(s.teams).set({name,tag}).where(eq(s.teams.id,teamId));
  await db.insert(s.auditLogs).values({actorId:user.id,action:"team.update",
   entityType:"team",entityId:teamId,metadata:{name,tag}});
  revalidatePath("/teams");
 }

 type TeamRow={team:typeof s.teams.$inferSelect;captainName:string|null;members:number};
 type MemberRow={teamId:string;userId:string;role:string;name:string;username:string|null};
 let allTeams:TeamRow[]=[];let myTeamIds:string[]=[];let members:MemberRow[]=[];let loadError="";
 if(hasDatabase&&db){
  try{
   const rows=await db.select({team:s.teams,captainName:s.user.name,
     members:sql<number>`count(${s.teamMembers.id})::int`})
    .from(s.teams)
    .leftJoin(s.user,eq(s.user.id,s.teams.captainId))
    .leftJoin(s.teamMembers,eq(s.teamMembers.teamId,s.teams.id))
    .where(q?or(ilike(s.teams.name,`%${q}%`),ilike(s.teams.tag,`%${q}%`)):undefined)
    .groupBy(s.teams.id,s.user.name).orderBy(asc(s.teams.createdAt)).limit(60);
   allTeams=rows.map(r=>({...r,members:Number(r.members)}));
   if(me){
    const mine=await db.select({teamId:s.teamMembers.teamId}).from(s.teamMembers)
     .where(eq(s.teamMembers.userId,me.id));
    myTeamIds=mine.map(m=>m.teamId);
    if(myTeamIds.length){
     members=await db.select({teamId:s.teamMembers.teamId,userId:s.teamMembers.userId,
       role:s.teamMembers.role,name:s.user.name,username:s.user.username})
      .from(s.teamMembers).innerJoin(s.user,eq(s.user.id,s.teamMembers.userId))
      .where(inArray(s.teamMembers.teamId,myTeamIds)).orderBy(asc(s.teamMembers.createdAt));
    }
   }
  }catch{loadError="Teams could not be loaded from the database. Please retry in a moment.";}
 }
 const myTeams=allTeams.filter(t=>myTeamIds.includes(t.team.id));
 const browseTeams=allTeams.filter(t=>!myTeamIds.includes(t.team.id));

 return <div className="wrap py-12">
  <section className="panel hero p-8 md:p-12"><div className="hero-grid"/><div className="hero-glow"/>
   <div className="relative">
    <span className="chip"><Users size={14}/> Teams</span>
    <h1 className="text-5xl md:text-6xl font-black mt-4">Your squad, organised</h1>
    <p className="muted text-lg mt-3 max-w-2xl">
     Create a team, invite players with a private single-use link, and keep the roster
     match-ready. Captains can remove members or transfer captaincy.</p>
   </div>
  </section>

  {!hasDatabase&&<p className="alert alert-info mt-6" role="status">
   Database is not configured in this environment, so teams cannot be loaded or saved here.
   Nothing on this page is demo data — connect the database to use teams.</p>}
  {loadError&&<p className="alert alert-error mt-6" role="alert">{loadError}</p>}
  {me?.banned&&<p className="alert alert-error mt-6" role="alert">
   Your account is restricted, so team changes are blocked. Contact support if you think this is a mistake.</p>}

  {inviteToken&&<section className="card mt-6">
   <h2 className="font-black text-2xl">Team invite link</h2>
   <p className="muted mt-2 leading-relaxed">
    Share this link privately with one player. It is single-use and expires in 7 days.
    If you created this invite, do not accept it yourself — send it to your teammate.</p>
   <label className="block mt-4">Invite link
    <input readOnly value={`${origin}/teams?invite=${inviteToken}`}
     aria-label="Team invite link"/></label>
   <CopyButton className="btn2 mt-3" text={`${origin}/teams?invite=${inviteToken}`}
    label="Copy invite link"/>
  </section>}

  <div className="grid lg:grid-cols-3 gap-5 mt-8 items-start">
   <section className="card">
    <h2 className="font-black text-2xl">Create a team</h2>
    {me&&hasDatabase?<form action={createTeam} className="grid gap-4 mt-4">
      <label>Team name<input name="name" required minLength={2} maxLength={50}
       placeholder="Example: Night Wolves"/></label>
      <SubmitButton className="btn justify-center" pendingText="Creating team…">Create team</SubmitButton>
      <p className="muted text-sm">You become the captain. Add a short tag after creating.</p>
     </form>
     :<div className="mt-4">
       <p className="muted leading-relaxed">{hasDatabase
        ?"Login to create a team and invite your squad."
        :"Team creation needs the database, which is not configured here."}</p>
       {hasDatabase&&<Link className="btn mt-4" href="/login?returnTo=/teams">Login to continue</Link>}
      </div>}
    <h2 className="font-black text-2xl mt-8">Accept an invite</h2>
    {me&&hasDatabase?<form action={acceptInvite} className="grid gap-4 mt-4">
      <label>Invite token<input name="token" required defaultValue={inviteToken}
       placeholder="Paste the token from your captain" autoComplete="off"/></label>
      <SubmitButton className="btn2 justify-center" pendingText="Joining…">Join team</SubmitButton>
      <p className="muted text-sm">A team holds at most 6 members. Expired or used invites cannot be reused.</p>
     </form>
     :<p className="muted mt-3 leading-relaxed">{hasDatabase
       ?"Login first, then paste the invite token your captain sent you."
       :"Invite acceptance needs the database, which is not configured here."}</p>}
    <p className="muted mt-6">No squad yet? <Link href="/looking-for-team"><b>Post on Looking for Team</b></Link></p>
   </section>

   <section className="lg:col-span-2 grid gap-5">
    <div className="card">
     <h2 className="font-black text-2xl">My teams</h2>
     {!me&&<p className="muted mt-3">Login to see the teams you belong to.</p>}
     {me&&hasDatabase&&myTeams.length===0&&!loadError&&
      <p className="muted mt-3">You are not in a team yet. Create one, accept an invite,
       or find teammates on <Link href="/looking-for-team"><b>Looking for Team</b></Link>.</p>}
     <div className="grid gap-5 mt-4">
      {myTeams.map(({team,members:count})=>{
       const isCaptain=team.captainId===me?.id;
       const roster=members.filter(m=>m.teamId===team.id);
       return <article key={team.id} className="well">
        <div className="flex flex-wrap items-center gap-3">
         <h3 className="font-black text-xl">{team.name}</h3>
         {team.tag&&<span className="chip">{team.tag}</span>}
         <span className="chip">{count} member{count===1?"":"s"}</span>
         {isCaptain&&<span className="chip"><Crown size={13}/> You are captain</span>}
        </div>
        <ul className="grid gap-2 mt-4">
         {roster.map(m=><li key={m.userId} className="flex flex-wrap items-center gap-3">
          <span className="font-semibold">{m.name}</span>
          {m.username&&<span className="muted">@{m.username}</span>}
          <span className="chip">{m.role}</span>
          {isCaptain&&m.userId!==me?.id&&<span className="flex flex-wrap gap-2 ml-auto">
           <form action={teamMemberAction}>
            <input type="hidden" name="teamId" value={team.id}/>
            <input type="hidden" name="userId" value={m.userId}/>
            <input type="hidden" name="action" value="transfer"/>
            <SubmitButton className="btn2 btn-sm" pendingText="Saving…">Make captain</SubmitButton></form>
           <form action={teamMemberAction}>
            <input type="hidden" name="teamId" value={team.id}/>
            <input type="hidden" name="userId" value={m.userId}/>
            <input type="hidden" name="action" value="remove"/>
            <SubmitButton className="btn2 btn-sm" pendingText="Removing…">Remove</SubmitButton></form>
          </span>}
         </li>)}
        </ul>
        {isCaptain&&<div className="grid md:grid-cols-2 gap-4 mt-5">
         <form action={createInvite} className="grid gap-3">
          <input type="hidden" name="teamId" value={team.id}/>
          <SubmitButton className="btn justify-center" pendingText="Creating invite…">Create invite link</SubmitButton>
          <p className="muted text-sm">Single-use, expires in 7 days. One link per player.</p>
         </form>
         <form action={updateTeam} className="grid gap-3">
          <input type="hidden" name="teamId" value={team.id}/>
          <label>Team name<input name="name" required minLength={2} maxLength={50}
           defaultValue={team.name}/></label>
          <label>Tag (optional, max 8)<input name="tag" maxLength={8}
           defaultValue={team.tag??""} placeholder="Example: NW"/></label>
          <SubmitButton className="btn2 justify-center" pendingText="Saving…">Save team details</SubmitButton>
         </form>
        </div>}
        {!isCaptain&&me&&<form action={teamMemberAction} className="mt-5">
         <input type="hidden" name="teamId" value={team.id}/>
         <input type="hidden" name="userId" value={me.id}/>
         <input type="hidden" name="action" value="leave"/>
         <SubmitButton className="btn2" pendingText="Leaving…">Leave team</SubmitButton></form>}
        {isCaptain&&<p className="muted text-sm mt-4">
         Captains cannot leave directly — transfer captaincy to a member first,
         so the team is never left without a captain.</p>}
       </article>;})}
     </div>
    </div>

    <div className="card">
     <div className="flex flex-wrap items-center gap-3 justify-between">
      <h2 className="font-black text-2xl">Browse teams</h2>
      <FilterForm className="flex flex-wrap items-center gap-2" ariaLabel="Search teams">
       {inviteToken?<input type="hidden" name="invite" value={inviteToken}/>:null}
       <input name="q" defaultValue={q} placeholder="Search name or tag" aria-label="Search teams"
        className="field-inline" style={{width:200}}/>
       <button className="btn2" type="submit">Search</button>
       {q?<Link scroll={false} className="btn2" href={inviteToken?`/teams?invite=${encodeURIComponent(inviteToken)}`:"/teams"}>Clear</Link>:null}
      </FilterForm>
     </div>
     {hasDatabase&&browseTeams.length===0&&!loadError&&
      <p className="muted mt-4">{q?`No teams match “${q}”.`:"No other teams yet — yours could be the first."}</p>}
     <div className="grid md:grid-cols-2 gap-4 mt-4">
      {browseTeams.map(({team,captainName,members:count})=>
       <article key={team.id} className="well">
        <div className="flex flex-wrap items-center gap-2">
         <h3 className="font-black text-lg">{team.name}</h3>
         {team.tag&&<span className="chip">{team.tag}</span>}
        </div>
        <p className="muted text-sm mt-2">
         Captain: {captainName??"Unknown"} · {count} member{count===1?"":"s"}</p>
        <p className="muted text-sm mt-1">Joining is invite-only — ask the captain for a link.</p>
       </article>)}
     </div>
    </div>
   </section>
  </div>
 </div>;
}
