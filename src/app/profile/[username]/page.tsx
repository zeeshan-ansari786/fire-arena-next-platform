import Link from "next/link";
import {notFound,redirect} from "next/navigation";
import {eq} from "drizzle-orm";
import {db,hasDatabase} from "@/db";
import * as s from "@/db/schema";
import {getViewer} from "../../tournaments/_server";
import {ProfileView} from "../_profile-view";

export default async function Page({params}:{params:Promise<{username:string}>}){
 const {username}=await params;
 if(!hasDatabase||!db){
  return <div className="wrap py-12"><section className="panel p-8 md:p-12">
  <span className="chip chip-live">Demo mode</span><h1 className="text-5xl font-black mt-4">Player profile</h1>
  <p className="muted text-lg mt-3">No database is connected, so public profiles cannot be loaded — and demo profiles are never invented.</p>
  <Link className="btn mt-8" href="/leaderboard">Leaderboard</Link></section></div>;
 }
 const [profile]=await db.select({id:s.user.id,name:s.user.name,username:s.user.username,image:s.user.image,bio:s.user.bio,
   preferredMode:s.user.preferredMode,language:s.user.language,profilePublic:s.user.profilePublic,createdAt:s.user.createdAt})
   .from(s.user).where(eq(s.user.username,decodeURIComponent(username))).limit(1);
 if(!profile) notFound();
 const viewer=await getViewer();
 if(viewer?.id===profile.id) redirect("/profile");
 if(!profile.profilePublic){
  return <div className="wrap py-12"><section className="panel p-8 md:p-12 text-center">
  <h1 className="text-4xl font-black">This profile is private</h1>
  <p className="muted mt-3">The player has chosen not to share their stats publicly. No details are shown.</p>
  <Link className="btn mt-7" href="/leaderboard">Back to leaderboard</Link></section></div>;
 }
 return <div className="wrap py-12"><ProfileView profile={profile} viewerId={viewer?.id??null}/></div>;
}
