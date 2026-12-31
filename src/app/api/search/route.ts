import {and,asc,ilike,inArray,or} from "drizzle-orm";
import {db,hasDatabase} from "@/db";
import * as s from "@/db/schema";
import {demoTournaments} from "@/lib/demo";
import {formatIST,modeInfo,statusLabel,tournamentPhase} from "@/lib/domain";
import {guides} from "@/app/guides/data";

export const dynamic="force-dynamic";

type Result={type:string;title:string;subtitle:string;href:string};

const PAGES:Result[]=[
 {type:"Page",title:"Tournaments",subtitle:"Solo, duo and squad custom rooms",href:"/tournaments"},
 {type:"Page",title:"Teams",subtitle:"Your squad, invites and roster",href:"/teams"},
 {type:"Page",title:"Looking for Team",subtitle:"Find duo and squad teammates",href:"/looking-for-team"},
 {type:"Page",title:"Guides",subtitle:"Custom rooms, points, proof and fair play",href:"/guides"},
 {type:"Page",title:"Dashboard",subtitle:"Next match, check-in and results",href:"/dashboard"},
 {type:"Page",title:"Notifications",subtitle:"Slot, check-in and room updates",href:"/notifications"},
 {type:"Page",title:"Support",subtitle:"Open a ticket for match or account help",href:"/support"},
 {type:"Page",title:"Organizer",subtitle:"Create and run tournaments",href:"/organizer"},
 {type:"Page",title:"Leaderboard",subtitle:"Verified points and top players",href:"/leaderboard"},
 {type:"Page",title:"My Matches",subtitle:"Your registrations, check-in and room",href:"/my-matches"},
 {type:"Page",title:"Profile",subtitle:"Your player profile and game UID",href:"/profile"},
 {type:"Page",title:"Statistics",subtitle:"Your verified match performance",href:"/statistics"},
];
const guideResults=(q:string):Result[]=>guides
 .filter(g=>!q||`${g.title} ${g.summary} ${g.category}`.toLowerCase().includes(q))
 .map(g=>({type:"Guide",title:g.title,subtitle:g.summary,href:`/guides/${g.slug}`}));

export async function GET(req:Request){
 const headers={"cache-control":"no-store"};
 const q=(new URL(req.url).searchParams.get("q")??"").trim().slice(0,60).toLowerCase();

 if(q.length<2){
  return Response.json({results:[...PAGES.slice(0,5),...guideResults("").slice(0,3)],
   degraded:false},{headers});
 }

 const results:Result[]=[
  ...PAGES.filter(p=>`${p.title} ${p.subtitle}`.toLowerCase().includes(q)),
  ...guideResults(q),
 ];
 let degraded=false;

 if(hasDatabase&&db&&process.env.DEMO_MODE!=="true"){
  try{
   const like=`%${q}%`;
   const tournaments=await db.select({slug:s.tournaments.slug,title:s.tournaments.title,
     mode:s.tournaments.mode,map:s.tournaments.map,status:s.tournaments.status,
     startsAt:s.tournaments.startsAt})
    .from(s.tournaments)
    .where(and(inArray(s.tournaments.status,["open","checkin","live","completed"]),
     or(ilike(s.tournaments.title,like),ilike(s.tournaments.mode,like),
        ilike(s.tournaments.map,like))))
    .orderBy(asc(s.tournaments.startsAt)).limit(8);
   results.push(...tournaments.map(t=>({type:"Tournament",title:t.title,
    subtitle:`${modeInfo(t.mode).label} · ${t.map} · ${statusLabel(tournamentPhase({status:t.status,startsAt:t.startsAt}))} · ${formatIST(t.startsAt)}`,
    href:`/tournaments/${t.slug}`})));

   const teams=await db.select({name:s.teams.name,tag:s.teams.tag}).from(s.teams)
    .where(or(ilike(s.teams.name,like),ilike(s.teams.tag,like)))
    .orderBy(asc(s.teams.name)).limit(5);
   results.push(...teams.map(t=>({type:"Team",
    title:t.tag?`${t.name} [${t.tag}]`:t.name,
    subtitle:"Joining is invite-only — ask the captain",href:"/teams"})));
  }catch{degraded=true;}
 }else{
  // No database: clearly-labelled demo tournaments only, never presented as live data.
  results.push(...demoTournaments
   .filter(t=>`${t.title} ${t.mode} ${t.map}`.toLowerCase().includes(q))
   .map(t=>({type:"Tournament (demo)",title:t.title,
    subtitle:`${t.mode} · ${t.map} · demo listing`,href:`/tournaments/${t.slug}`})));
 }

 return Response.json({results:results.slice(0,20),degraded},{headers});
}
