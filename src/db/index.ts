import {drizzle} from "drizzle-orm/node-postgres"; import {Pool} from "pg"; import * as schema from "./schema";
export const hasDatabase=Boolean(process.env.DATABASE_URL);
const pool=hasDatabase?new Pool({connectionString:process.env.DATABASE_URL,max:5}):null;
export const db=pool?drizzle(pool,{schema}):null;
export {schema};
