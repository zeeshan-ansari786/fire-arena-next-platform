import type {MetadataRoute} from "next";
import {desc,inArray} from "drizzle-orm";
import {db,hasDatabase} from "@/db";
import {tournaments} from "@/db/schema";
import {siteIndexable} from "@/lib/env";
import {guides} from "./guides/data";

const base=(process.env.NEXT_PUBLIC_APP_URL??"https://ffarena.in").replace(/\/$/,"");

// Staging returns an empty sitemap so nothing is submitted for indexing.
export default async function sitemap():Promise<MetadataRoute.Sitemap>{
 if(!siteIndexable)return [];
 const entries:MetadataRoute.Sitemap=[
  {url:`${base}/`,changeFrequency:"daily",priority:1},
  {url:`${base}/tournaments`,changeFrequency:"hourly",priority:0.9},
  {url:`${base}/teams`,changeFrequency:"daily",priority:0.6},
  {url:`${base}/looking-for-team`,changeFrequency:"hourly",priority:0.6},
  {url:`${base}/about`,changeFrequency:"monthly",priority:0.6},
  {url:`${base}/features`,changeFrequency:"monthly",priority:0.7},
  {url:`${base}/organizers`,changeFrequency:"monthly",priority:0.7},
  {url:`${base}/guides`,changeFrequency:"weekly",priority:0.7},
  ...guides.map(g=>({url:`${base}/guides/${g.slug}`,
   changeFrequency:"monthly" as const,priority:0.6})),
 ];
 if(hasDatabase&&db){
  try{
   const rows=await db.select({slug:tournaments.slug,updatedAt:tournaments.updatedAt})
    .from(tournaments)
    .where(inArray(tournaments.status,["open","checkin","live","completed"]))
    .orderBy(desc(tournaments.startsAt)).limit(500);
   entries.push(...rows.map(r=>({url:`${base}/tournaments/${r.slug}`,
    lastModified:r.updatedAt,changeFrequency:"hourly" as const,priority:0.8})));
  }catch{/* sitemap still serves the static routes */}
 }
 return entries;
}
