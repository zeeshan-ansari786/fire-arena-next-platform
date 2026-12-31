import Link from "next/link";
import {redirect} from "next/navigation";
import {eq} from "drizzle-orm";
import {updateProfile} from "@/app/actions";
import {db,hasDatabase} from "@/db";
import * as s from "@/db/schema";
import {fieldCls,getViewer} from "../tournaments/_server";
import {ProfileView} from "./_profile-view";
import {SubmitButton} from "@/components/submit-button";
import {NoSpaceInput,ProfilePhotoField} from "./_profile-form-client";

const ERRORS:Record<string,string>={
 name:"Display name is required (80 characters max).",
 "invalid-username":"Username cannot contain spaces — use letters, numbers, dot, dash or underscore (40 max).",
 "username-taken":"That username is already taken. Choose another one.",
 "invalid-uid":"Free Fire UID cannot contain spaces — digits only, 5 to 20 numbers.",
 "uid-taken":"That Free Fire UID is already linked to another account.",
 "invalid-image":"That photo could not be saved. Choose a JPG, PNG, WebP or GIF under 8 MB.",
 conflict:"Those details clash with another account. Check username and UID, then retry.",
};

export default async function Page({searchParams}:{searchParams:Promise<{error?:string;saved?:string}>}){
 const {error,saved}=await searchParams;
 if(!hasDatabase||!db){
  return <div className="wrap py-12"><section className="panel p-8 md:p-12">
  <span className="chip chip-live">Demo mode</span><h1 className="text-5xl font-black mt-4">Profile</h1>
  <p className="muted text-lg mt-3 max-w-2xl">No database is connected, so there is no account profile to show or edit — demo profiles are never invented. Connect the database and sign in.</p>
  <Link className="btn mt-8" href="/tournaments">Browse demo tournaments</Link></section></div>;
 }
 const viewer=await getViewer();
 if(!viewer) redirect(`/login?returnTo=${encodeURIComponent("/profile")}`);
 const [me]=await db.select({id:s.user.id,name:s.user.name,username:s.user.username,image:s.user.image,bio:s.user.bio,
   preferredMode:s.user.preferredMode,language:s.user.language,profilePublic:s.user.profilePublic,
   createdAt:s.user.createdAt,gameUid:s.user.gameUid,email:s.user.email})
   .from(s.user).where(eq(s.user.id,viewer.id)).limit(1);
 if(!me) redirect(`/login?returnTo=${encodeURIComponent("/profile")}`);

 return <div className="wrap py-12">
 {saved&&<p role="status" className="panel mb-6 p-4 font-semibold">Profile saved. Your photo and details are updated everywhere, including the header.</p>}
 {error&&ERRORS[error]&&<p role="alert" className="panel mb-6 p-4 font-semibold" style={{borderColor:"var(--accent)"}}>{ERRORS[error]}</p>}
 <ProfileView profile={me} viewerId={viewer.id}/>
 <section className="panel mt-6 p-6 md:p-8">
  <h2 className="font-black text-2xl">Edit profile</h2>
  <p className="muted mt-2">Email ({me.email}) and game UID stay private. A public profile shows your photo, name, username, bio and verified stats — never your email or UID.</p>
  <form action={updateProfile} className="mt-6 grid gap-5 sm:grid-cols-2">
   <div className="sm:col-span-2"><ProfilePhotoField initialImage={me.image} name={me.name} username={me.username}/></div>
   <label>Display name<input name="name" required maxLength={80} defaultValue={me.name}/></label>
   <label>Username<NoSpaceInput name="username" maxLength={40} pattern="[A-Za-z0-9_.\-]+"
     title="No spaces — letters, numbers, dot, dash or underscore only"
     defaultValue={me.username??""} placeholder="for /profile/username"/>
     <span className="muted mt-1 block text-xs font-normal">No spaces allowed.</span></label>
   <label>Free Fire UID (private)<NoSpaceInput name="gameUid" pattern="[0-9]{5,20}" inputMode="numeric"
     title="No spaces — digits only, 5 to 20 numbers" defaultValue={me.gameUid??""}/>
     <span className="muted mt-1 block text-xs font-normal">No spaces allowed. Digits only.</span></label>
   <label>Preferred mode<select name="preferredMode" defaultValue={me.preferredMode??""} className={fieldCls}>
     <option value="">No preference</option>{["Solo","Duo","Squad"].map(m=><option key={m} value={m}>{m}</option>)}</select></label>
   <label>Language<select name="language" defaultValue={me.language??"en"} className={fieldCls}>
     <option value="en">English</option><option value="hi">Hindi / Hinglish</option><option value="gu">Gujarati</option></select></label>
   <label className="flex items-center gap-3 pt-8"><input type="checkbox" name="profilePublic" defaultChecked={me.profilePublic}/>
     Public profile (stats visible to everyone)</label>
   <label className="sm:col-span-2">Bio<textarea name="bio" rows={3} maxLength={280} defaultValue={me.bio??""} className={fieldCls} placeholder="Tell other players about your play style"/></label>
   <div className="sm:col-span-2"><SubmitButton className="btn" pendingText="Saving profile…">Save profile</SubmitButton></div>
  </form>
 </section>
 </div>}
