import {timingSafeEqual} from "node:crypto";
import {and,eq,inArray,lte,sql} from "drizzle-orm";
import {db,hasDatabase} from "@/db";
import * as s from "@/db/schema";

export const dynamic="force-dynamic";

// Idempotent status transitions. Every UPDATE is guarded by the current status and a
// time condition, so running this twice (or late) can never double-apply a transition:
//   open -> checkin   when check-in time arrives (start - 30m, or checkinOpensAt)
//   open/checkin -> live      at start time
//   open/checkin/live -> completed   at start + 20 minutes
// Notifications use a per-tournament dedupe key, and expired LFT posts are cleaned up.
function authorized(req:Request){
 const secret=process.env.CRON_SECRET;
 if(!secret)return null; // not configured
 const provided=req.headers.get("authorization")?.replace(/^Bearer\s+/i,"")
  ??req.headers.get("x-cron-secret")??"";
 const a=Buffer.from(provided);const b=Buffer.from(secret);
 return a.length===b.length&&timingSafeEqual(a,b);
}

async function run(req:Request){
 const headers={"cache-control":"no-store"};
 const auth=authorized(req);
 if(auth===null)
  return Response.json({ok:false,error:"cron_not_configured"},{status:503,headers});
 if(!auth)
  return Response.json({ok:false,error:"unauthorized"},{status:401,headers});
 if(!hasDatabase||!db)
  return Response.json({ok:false,error:"database_not_configured"},{status:503,headers});

 const now=new Date();
 const completedBefore=new Date(now.getTime()-20*60000);
 const transitions:{to:string;ids:{id:string;title:string;slug:string}[]}[]=[];

 try{
  // Completed first, so a long-missed tournament lands directly in completed
  // instead of flashing through live/checkin in the same run.
  const completed=await db.update(s.tournaments)
   .set({status:"completed",updatedAt:now})
   .where(and(inArray(s.tournaments.status,["open","checkin","live"]),
    lte(s.tournaments.startsAt,completedBefore)))
   .returning({id:s.tournaments.id,title:s.tournaments.title,slug:s.tournaments.slug});
  transitions.push({to:"completed",ids:completed});

  const live=await db.update(s.tournaments)
   .set({status:"live",updatedAt:now})
   .where(and(inArray(s.tournaments.status,["open","checkin"]),
    lte(s.tournaments.startsAt,now),
    sql`${s.tournaments.startsAt} > ${completedBefore}`))
   .returning({id:s.tournaments.id,title:s.tournaments.title,slug:s.tournaments.slug});
  transitions.push({to:"live",ids:live});

  const checkin=await db.update(s.tournaments)
   .set({status:"checkin",updatedAt:now})
   .where(and(eq(s.tournaments.status,"open"),
    sql`coalesce(${s.tournaments.checkinOpensAt}, ${s.tournaments.startsAt} - interval '30 minutes') <= ${now}`,
    sql`${s.tournaments.startsAt} > ${now}`))
   .returning({id:s.tournaments.id,title:s.tournaments.title,slug:s.tournaments.slug});
  transitions.push({to:"checkin",ids:checkin});

  const copy:Record<string,{title:string;body:(t:string)=>string}>={
   checkin:{title:"Check-in is open",body:t=>`${t}: check in now so your slot stays confirmed.`},
   live:{title:"Match is live",body:t=>`${t} has started. Join the room now if you checked in.`},
   completed:{title:"Match completed",body:t=>`${t} is finished. Submit your result screenshot for verification.`},
  };
  let notified=0;
  for(const {to,ids} of transitions){
   for(const t of ids){
    await db.insert(s.auditLogs).values({actorId:null,action:"cron.transition",
     entityType:"tournament",entityId:t.id,metadata:{to}});
    const regs=await db.select({userId:s.registrations.userId}).from(s.registrations)
     .where(and(eq(s.registrations.tournamentId,t.id),
      eq(s.registrations.status,"confirmed")));
    for(const r of regs){
     const inserted=await db.insert(s.notifications).values({
      userId:r.userId,type:"tournament",title:copy[to].title,body:copy[to].body(t.title),
      href:`/tournaments/${t.slug}`,dedupeKey:`cron:${t.id}:${to}`})
      .onConflictDoNothing().returning({id:s.notifications.id});
     notified+=inserted.length;
    }
   }
  }

  const expiredLft=await db.delete(s.lookingForTeam)
   .where(lte(s.lookingForTeam.expiresAt,now))
   .returning({id:s.lookingForTeam.id});

  return Response.json({ok:true,at:now.toISOString(),
   transitions:Object.fromEntries(transitions.map(t=>[t.to,t.ids.length])),
   notified,expiredLookingForTeam:expiredLft.length},{headers});
 }catch{
  return Response.json({ok:false,error:"cron_failed"},{status:500,headers});
 }
}

export const GET=run;
export const POST=run;
