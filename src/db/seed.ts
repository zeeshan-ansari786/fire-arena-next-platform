import {db} from "./index";import {achievements,tournaments} from "./schema";import {demoTournaments} from "@/lib/demo";import {ACHIEVEMENTS,teamSizeForMode} from "@/lib/domain";
async function main(){if(!db)throw new Error("DATABASE_URL required");
 for(const[id,name,description]of ACHIEVEMENTS)await db.insert(achievements).values({id,name,description}).onConflictDoNothing();
 for(const[i,t]of demoTournaments.entries())await db.insert(tournaments).values({slug:t.slug,title:t.title,description:t.description,mode:t.mode,map:t.map,slots:t.slots,teamSize:t.teamSize??teamSizeForMode(t.mode),rules:t.rules??"",startsAt:new Date(Date.now()+(i+1)*86400000)}).onConflictDoNothing();
 console.log("Seeded achievements + demo tournaments (repeatable)")}
main().then(()=>process.exit(0)).catch(e=>{console.error(e);process.exit(1)});
