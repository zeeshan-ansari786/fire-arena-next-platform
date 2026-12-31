import {headers} from "next/headers";
import {and,asc,desc,eq,inArray,sql} from "drizzle-orm";
import {db,hasDatabase} from "@/db";
import * as s from "@/db/schema";
import {getSession} from "@/lib/auth";
import {nextAction,type NextAction} from "@/lib/domain";

export const isDemo = () => !hasDatabase || process.env.DEMO_MODE === "true";
export const fieldCls = "w-full mt-[7px] rounded-[14px] border px-[15px] py-[13px]";
export const fieldStyle = {background:"var(--well)",borderColor:"var(--border)",color:"var(--text)"} as const;

export type Viewer = {id:string;name:string;email:string;username?:string|null;gameUid?:string|null;bio?:string|null;preferredMode?:string|null;language?:string|null;profilePublic?:boolean;role?:string;banned?:boolean};

export async function getViewer():Promise<Viewer|null>{
  if(!hasDatabase) return null;
  const session = await getSession(await headers());
  return (session?.user as Viewer|undefined) ?? null;
}

/** Room credentials are fetched only after every server-side check passes. */
export async function roomCredentialsFor(tournamentIds:string[],viewerId:string,now=new Date()){
  const out = new Map<string,{roomId:string;roomPassword:string;matchId:string}>();
  if(!db || !tournamentIds.length) return out;
  const regs = await db.select({reg:s.registrations,t:s.tournaments})
    .from(s.registrations)
    .innerJoin(s.tournaments,eq(s.tournaments.id,s.registrations.tournamentId))
    .where(and(eq(s.registrations.userId,viewerId),inArray(s.registrations.tournamentId,tournamentIds)));
  const eligible = regs.filter(({reg,t})=>{
    if(reg.status!=="confirmed" || !reg.checkedInAt) return false;
    if(t.status==="cancelled") return false;
    const release = t.roomReleaseAt ?? new Date(t.startsAt.getTime()-10*60000);
    const closes = new Date(t.startsAt.getTime()+60*60000);
    return now>=release && now<=closes;
  }).map(({t})=>t.id);
  if(!eligible.length) return out;
  // Credentials columns are selected only for the eligible tournament ids above.
  const rows = await db.select({id:s.matches.id,tournamentId:s.matches.tournamentId,roomId:s.matches.roomId,roomPassword:s.matches.roomPassword})
    .from(s.matches).where(inArray(s.matches.tournamentId,eligible));
  for(const r of rows){
    if(r.roomId && r.roomPassword) out.set(r.tournamentId,{roomId:r.roomId,roomPassword:r.roomPassword,matchId:r.id});
  }
  if(out.size){
    try{ await db.insert(s.roomAccessLog).values([...out.values()].map(v=>({matchId:v.matchId,userId:viewerId}))); }catch{ /* logging must not block access */ }
  }
  return out;
}

export function roomWindow(t:{startsAt:Date;roomReleaseAt?:Date|null}){
  const release = t.roomReleaseAt ?? new Date(t.startsAt.getTime()-10*60000);
  return {release,closes:new Date(t.startsAt.getTime()+60*60000)};
}

export function actionFor(t:typeof s.tournaments.$inferSelect,reg:typeof s.registrations.$inferSelect|null|undefined,now=new Date()):NextAction{
  const need = t.teamSize ?? 1;
  const rosterMissing = reg ? Math.max(0,need-(reg.roster?.length||0)) : 0;
  return nextAction({status:t.status,startsAt:t.startsAt,checkinOpensAt:t.checkinOpensAt,roomReleaseAt:t.roomReleaseAt,
    checkedIn:Boolean(reg?.checkedInAt),rosterMissing,delayReason:t.delayReason,now});
}

export async function myRegistrations(userId:string){
  if(!db) return [];
  return db.select({reg:s.registrations,t:s.tournaments})
    .from(s.registrations)
    .innerJoin(s.tournaments,eq(s.tournaments.id,s.registrations.tournamentId))
    .where(eq(s.registrations.userId,userId))
    .orderBy(asc(s.tournaments.startsAt));
}

export type VerifiedStats = {matches:number;wins:number;podiums:number;kills:number;points:number;bestPlacement:number|null;bestKills:number;avgPlacement:number|null};

export async function verifiedStats(userId:string):Promise<VerifiedStats>{
  const empty:VerifiedStats={matches:0,wins:0,podiums:0,kills:0,points:0,bestPlacement:null,bestKills:0,avgPlacement:null};
  if(!db) return empty;
  const [row] = await db.select({
    matches:sql<number>`count(*)::int`,
    wins:sql<number>`count(*) filter (where ${s.results.placement}=1)::int`,
    podiums:sql<number>`count(*) filter (where ${s.results.placement}<=3)::int`,
    kills:sql<number>`coalesce(sum(${s.results.kills}),0)::int`,
    points:sql<number>`coalesce(sum(${s.results.points}),0)::int`,
    bestPlacement:sql<number|null>`min(${s.results.placement})`,
    bestKills:sql<number>`coalesce(max(${s.results.kills}),0)::int`,
    avgPlacement:sql<number|null>`avg(${s.results.placement})`,
  }).from(s.results).where(and(eq(s.results.userId,userId),eq(s.results.verified,true)));
  if(!row) return empty;
  return {...row,bestPlacement:row.bestPlacement==null?null:Number(row.bestPlacement),
    avgPlacement:row.avgPlacement==null?null:Math.round(Number(row.avgPlacement)*10)/10};
}

export async function recentVerified(userId:string,limit=10){
  if(!db) return [];
  return db.select({r:s.results,t:s.tournaments}).from(s.results)
    .innerJoin(s.tournaments,eq(s.tournaments.id,s.results.tournamentId))
    .where(and(eq(s.results.userId,userId),eq(s.results.verified,true)))
    .orderBy(desc(s.results.createdAt)).limit(limit);
}

export function competitionRanks<T>(rows:T[],key:(r:T)=>string){
  const ranks:number[]=[]; let rank=0; let prev="";
  rows.forEach((r,i)=>{const k=key(r); if(k!==prev){rank=i+1;prev=k;} ranks.push(rank);});
  return ranks;
}

export const pageParam = (v:string|undefined)=>{const n=Number.parseInt(v??"1",10);return Number.isFinite(n)&&n>0?Math.min(n,1000):1;};
