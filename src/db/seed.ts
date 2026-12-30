import {db} from "./index"; import {tournaments} from "./schema"; import {demoTournaments} from "@/lib/demo";
async function main(){if(!db)throw new Error("DATABASE_URL required"); for(const t of demoTournaments)await db.insert(tournaments).values({slug:t.slug,title:t.title,description:t.description,mode:t.mode,map:t.map,slots:t.slots,startsAt:new Date(Date.now()+86400000)}).onConflictDoNothing(); console.log("Seeded demo tournaments")}
main();
