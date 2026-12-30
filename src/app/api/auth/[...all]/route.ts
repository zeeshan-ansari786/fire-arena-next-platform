import {auth} from "@/lib/auth"; import {toNextJsHandler} from "better-auth/next-js";
const handler=auth?toNextJsHandler(auth):null;
export async function GET(req:Request){return handler?handler.GET(req):Response.json({error:"DATABASE_URL not configured"},{status:503})}
export async function POST(req:Request){return handler?handler.POST(req):Response.json({error:"DATABASE_URL not configured"},{status:503})}
