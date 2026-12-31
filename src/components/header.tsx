import Link from "next/link";
import {headers} from "next/headers";
import {and,eq,isNull,sql} from "drizzle-orm";
import {Bell} from "lucide-react";
import {ThemeMenu} from "./theme-menu";
import {SearchDialog} from "./search-dialog";
import {MobileNav,SignOutButton,type NavLink} from "./mobile-nav";
import {getSession} from "@/lib/auth";
import {db,hasDatabase} from "@/db";
import {notifications} from "@/db/schema";

export async function Header(){
 const session=await getSession(await headers());
 const user=session?.user as ({id:string;name?:string;username?:string|null;role?:string}|undefined);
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
  ...(user?[{href:"/my-matches",label:"My Matches"},{href:"/profile",label:"Profile"},
            {href:"/statistics",label:"Statistics"}]:[]),
  ...(user?[{href:"/notifications",label:"Notifications",badge:unread},{href:"/support",label:"Support"}]
        :[{href:"/login",label:"Login"},{href:"/register",label:"Register"}]),
 ];
 return <header className="site-header"><div className="wrap flex h-[68px] min-w-0 items-center gap-3 xl:gap-5">
  <Link href="/" aria-label="Fire Arena home" className="logo flex min-h-11 shrink-0 items-center gap-2.5 font-black text-lg md:text-xl whitespace-nowrap">
   <span className="logo-mark grid h-10 w-10 place-items-center rounded-xl text-white shadow-lg"
    style={{background:"linear-gradient(135deg,#f97316,#7c3aed)"}}>FA</span>
   <span className="hidden min-[480px]:inline">Fire <span style={{color:"var(--accent)"}}>Arena</span></span></Link>
  <nav aria-label="Primary" className="hidden shrink-0 lg:flex gap-3 text-sm xl:gap-4 xl:text-base muted font-semibold">
   {desktop.map(l=><Link key={l.href} className="nav-link whitespace-nowrap" href={l.href}>{l.label}</Link>)}
  </nav>
  <div className="ml-auto flex min-w-0 items-center gap-2">
   <SearchDialog/>
   <ThemeMenu/>
   {user?<>
    <Link className="btn2 relative min-h-11 min-w-11 shrink-0" style={{padding:10}} href="/notifications"
     aria-label={unread>0?`Notifications, ${unread} unread`:"Notifications"}>
     <Bell size={18}/>
     {unread>0&&<span aria-hidden="true" style={{position:"absolute",top:-5,right:-5,minWidth:20,height:20,
       padding:"0 5px",borderRadius:999,background:"var(--accent)",color:"#111827",fontSize:11,
       fontWeight:900,display:"grid",placeItems:"center"}}>{unread>99?"99+":unread}</span>}
    </Link>
    <Link className="btn2 header-user min-w-0 truncate" style={{padding:"10px 14px"}} href="/dashboard">
     {user.username?`@${user.username}`:(user.name??"Dashboard")}</Link>
    <SignOutButton wrapperClassName="hidden shrink-0 items-center gap-2 lg:inline-flex"/>
   </>:<>
    <Link className="btn2 header-auth shrink-0" href="/login">Login</Link>
    <Link className="btn header-auth shrink-0" style={{padding:"10px 14px"}} href="/register">Register</Link>
   </>}
   <MobileNav links={mobile} userName={user?(user.username?`@${user.username}`:(user.name??"Player")):null}/>
  </div>
 </div></header>;
}
