import {sql} from "drizzle-orm";
import {db,hasDatabase} from "@/db";

export const dynamic="force-dynamic";

// Minimal health only: no versions, hostnames, counts or config details.
export async function GET(){
 const headers={"cache-control":"no-store"};
 if(!hasDatabase||!db)
  return Response.json({ok:true,database:"not_configured",realMoneyEnabled:false},{headers});
 try{
  await Promise.race([
   db.execute(sql`select 1`),
   new Promise((_,reject)=>setTimeout(()=>reject(new Error("timeout")),3000)),
  ]);
  return Response.json({ok:true,database:"up",realMoneyEnabled:false},{headers});
 }catch{
  return Response.json({ok:false,database:"down",realMoneyEnabled:false},{status:503,headers});
 }
}
