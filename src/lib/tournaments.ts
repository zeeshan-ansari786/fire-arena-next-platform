import {asc} from "drizzle-orm"; import {db,hasDatabase} from "@/db"; import {tournaments} from "@/db/schema"; import {demoTournaments,type Tournament} from "./demo";
export async function listTournaments():Promise<{items:Tournament[];source:"database"|"demo"}>{
 if(hasDatabase&&db){try{const rows=await db.select().from(tournaments).orderBy(asc(tournaments.startsAt)).limit(50); if(rows.length)return{source:"database",items:rows.map(r=>({slug:r.slug,title:r.title,mode:r.mode,map:r.map,slots:r.slots,registered:0,startsAt:r.startsAt.toLocaleString("en-IN"),status:r.status,prize:r.prizePoolPaise?`₹${r.prizePoolPaise/100}`:"Free entry",entry:r.entryFeePaise?`₹${r.entryFeePaise/100}`:"Free",description:r.description}))};}catch{}}
 return{items:demoTournaments,source:"demo"};
}
