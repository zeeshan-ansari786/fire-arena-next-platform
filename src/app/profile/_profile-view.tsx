import Link from "next/link";
import {and,eq,sql} from "drizzle-orm";
import {toggleFollow} from "@/app/actions";
import {db} from "@/db";
import * as s from "@/db/schema";
import {ACHIEVEMENTS,formatIST} from "@/lib/domain";
import {recentVerified,verifiedStats} from "../tournaments/_server";
import {SubmitButton} from "@/components/submit-button";
import {Avatar} from "@/components/avatar";

export type ProfileUser={id:string;name:string;username:string|null;image?:string|null;bio:string|null;preferredMode:string|null;language:string|null;profilePublic:boolean;createdAt:Date};

export async function ProfileView({profile,viewerId}:{profile:ProfileUser;viewerId:string|null}){
 const [stats,recent,awarded,followCounts,isFollowing]=await Promise.all([
  verifiedStats(profile.id),
  recentVerified(profile.id,8),
  db?db.select({id:s.userAchievements.achievementId,at:s.userAchievements.awardedAt}).from(s.userAchievements)
     .where(eq(s.userAchievements.userId,profile.id)):Promise.resolve([]),
  db?Promise.all([
     db.select({n:sql<number>`count(*)::int`}).from(s.follows).where(eq(s.follows.followingId,profile.id)),
     db.select({n:sql<number>`count(*)::int`}).from(s.follows).where(eq(s.follows.followerId,profile.id)),
   ]):Promise.resolve([[{n:0}],[{n:0}]]),
  viewerId&&db?db.select().from(s.follows).where(and(eq(s.follows.followerId,viewerId),eq(s.follows.followingId,profile.id))).limit(1)
     .then(r=>Boolean(r[0])):Promise.resolve(false),
 ]);
 const earned=new Map(awarded.map(a=>[a.id,a.at]));
 const isOwn=viewerId===profile.id;
 return <div>
  <section className="panel hero p-8 md:p-10"><div className="hero-grid"/><div className="hero-glow"/><div className="relative">
   <div className="flex flex-wrap items-center gap-5">
    <Avatar image={profile.image} name={profile.name} username={profile.username} size={88}/>
    <div className="min-w-0">
     <span className="chip chip-live">{profile.profilePublic?"Public profile":"Private profile"}{isOwn?" · yours":""}</span>
     <h1 className="text-4xl font-black mt-3 sm:text-5xl">{profile.name}</h1>
    </div>
   </div>
   <p className="muted mt-2">{profile.username?`@${profile.username} · `:""}{profile.preferredMode?`${profile.preferredMode} · `:""}Member since {formatIST(profile.createdAt).split(",")[0]}</p>
   {profile.bio?<p className="muted text-lg mt-3 max-w-2xl">{profile.bio}</p>:null}
   <p className="muted mt-3 text-sm">{Number(followCounts[0][0]?.n??0)} followers · {Number(followCounts[1][0]?.n??0)} following</p>
   <div className="mt-6 flex flex-wrap gap-3">
    {viewerId&&!isOwn?<form action={toggleFollow}><input type="hidden" name="followingId" value={profile.id}/>
      <SubmitButton className="btn" aria-pressed={isFollowing} pendingText="Saving…">{isFollowing?"Following":"Follow"}</SubmitButton></form>:null}
    {isOwn?<><Link className="btn2" href="/statistics">My statistics</Link><Link className="btn2" href="/my-matches">My Matches</Link></>:null}
   </div>
  </div></section>

  <section className="card mt-6">
   <h2 className="font-black text-2xl">Verified stats</h2>
   {stats.matches?<div className="well mt-4 grid grid-cols-2 gap-3 text-center sm:grid-cols-4 lg:grid-cols-7">
     {[[stats.matches,"Matches"],[stats.wins,"Wins"],[stats.podiums,"Podiums"],[stats.kills,"Kills"],[stats.points,"Points"],
       [stats.bestPlacement?`#${stats.bestPlacement}`:"—","Best place"],[stats.avgPlacement??"—","Avg place"]].map(([v,l])=>
     <div key={l as string}><b className="text-xl">{v}</b><div className="muted text-xs mt-1">{l}</div></div>)}
    </div>
   :<p className="muted mt-3">No verified results yet — stats are never estimated or filled with demo numbers.</p>}
  </section>

  <div className="grid gap-5 mt-6 lg:grid-cols-2">
   <section className="card">
    <h2 className="font-black text-xl">Achievements</h2>
    <ul className="mt-4 grid gap-3 sm:grid-cols-2">
     {ACHIEVEMENTS.map(([id,name,desc])=>{const at=earned.get(id);return <li key={id} className="well" style={{opacity:at?1:.55}}>
      <b>{name}</b>{at?<span className="chip ml-2">earned</span>:<span className="chip ml-2">locked</span>}
      <div className="muted text-sm mt-1">{desc}{at?` · ${formatIST(at)}`:""}</div></li>;})}
    </ul>
    <p className="muted text-sm mt-4">Awarded from verified results only.</p>
   </section>
   <section className="card">
    <h2 className="font-black text-xl">Recent verified matches</h2>
    {recent.length?<ul className="mt-4 space-y-3">{recent.map(({r,t})=>
     <li key={r.id} className="well flex flex-wrap justify-between gap-2">
      <span><Link className="font-bold underline" href={`/tournaments/${t.slug}`}>{t.title}</Link>
      <span className="muted block text-sm">{t.mode} · {t.map} · {formatIST(t.startsAt)}</span></span>
      <b>#{r.placement??"—"} · {r.kills} kills · {r.points} pts</b></li>)}</ul>
    :<p className="muted mt-3">Nothing verified yet.</p>}
   </section>
  </div>
 </div>;
}
