import Link from "next/link";
import {headers} from "next/headers";
import {and,eq,isNull,sql} from "drizzle-orm";
import {Bell} from "lucide-react";
import {SearchDialog} from "./search-dialog";
import {MobileNav,SignOutButton,type NavLink} from "./mobile-nav";
import {Avatar} from "./avatar";
import {getSession} from "@/lib/auth";
import {db,hasDatabase} from "@/db";
import {notifications} from "@/db/schema";

export async function Header(){
 const session=await getSession(await headers());
 const user=session?.user as ({id:string;name?:string;username?:string|null;image?:string|null;role?:string}|undefined);
 let unread=0;
 if(user&&hasDatabase&&db){
  try{const [row]=await db.select({n:sql<number>`count(*)::int`}).from(notifications)
   .where(and(eq(notifications.userId,user.id),isNull(notifications.readAt)));
   unread=Number(row?.n??0);}catch{unread=0;}
 }
 const desktop:NavLink[]=[
  {href:"/tournaments",label:"Tournaments"},
  {href:"/leaderboard",label:"Leaderboard"},
  {href:"/teams",label:"Teams"},
  {href:"/guides",label:"Guides"},
  ...(user?[{href:"/dashboard",label:"Dashboard"}]:[]),
  ...(user&&(user.role==="organizer"||user.role==="admin")?[{href:"/organizer",label:"Organizer"}]:[]),
  ...(user&&user.role==="admin"?[{href:"/admin",label:"Admin"}]:[]),
 ];
 const mobile:NavLink[]=[
  ...desktop,
  {href:"/looking-for-team",label:"Looking for Team"},
  ...(user?[{href:"/my-matches",label:"My Matches"},
            {href:"/statistics",label:"Statistics"}]:[]),
  ...(user?[{href:"/notifications",label:"Notifications",badge:unread},{href:"/support",label:"Support"}]
        :[{href:"/login",label:"Login"},{href:"/register",label:"Register"}]),
 ];
 return <header className="site-header"><div className="wrap flex h-[68px] min-w-0 items-center gap-3 xl:gap-5">
  <Link href="/" aria-label="Fire Arena home" className="logo flex min-h-11 shrink-0 items-center gap-2.5 font-black text-lg md:text-xl whitespace-nowrap">
   <span className="logo-mark grid h-10 w-10 place-items-center rounded-xl text-white shadow-lg"
    style={{background:"linear-gradient(135deg,#f97316,#7c3aed)"}}>FA</span>
   <span className="hidden min-[480px]:inline">Fire <span className="text-accent">Arena</span></span></Link>
  <nav aria-label="Primary" className="hidden shrink-0 lg:flex gap-3 text-sm xl:gap-4 xl:text-base muted font-semibold">
   {desktop.map(l=><Link key={l.href} className="nav-link whitespace-nowrap" href={l.href}>{l.label}</Link>)}
  </nav>
  <div className="ml-auto flex min-w-0 items-center gap-2">
   <SearchDialog/>
   {user?<>
    <Link className="btn2 icon-btn relative shrink-0" href="/notifications"
     aria-label={unread>0?`Notifications, ${unread} unread`:"Notifications"}>
     <Bell size={18}/>
     {unread>0&&<span aria-hidden="true" className="badge-count num">{unread>99?"99+":unread}</span>}
    </Link>
    <Link href="/profile" aria-label={`Your profile${user.username?`, @${user.username}`:""}`}
     className="flex h-11 min-w-0 shrink-0 items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--well)] p-0.5 pr-0.5 transition hover:border-[var(--border-strong)] min-[1280px]:pr-4">
     <Avatar image={user.image} name={user.name} username={user.username} size={38}/>
     <span className="hidden max-w-28 truncate font-bold min-[1280px]:inline">
      {user.username?`@${user.username}`:(user.name??"Profile")}</span>
    </Link>
    <SignOutButton wrapperClassName="hidden shrink-0 items-center gap-2 lg:inline-flex"/>
   </>:<>
    <Link className="btn2 header-auth shrink-0" href="/login">Login</Link>
    <Link className="btn header-auth shrink-0" href="/register">Register</Link>
   </>}
   <MobileNav links={mobile} profile={user?{name:user.name??"Player",username:user.username??null,image:user.image??null}:null}/>
  </div>
 </div></header>;
}
