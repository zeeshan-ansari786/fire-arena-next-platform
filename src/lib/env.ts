export const realMoneyEnabled=false; // hard-disabled until legal/payment approval; env cannot enable it
export const siteIndexable=process.env.SITE_INDEXABLE==="true"&&process.env.NODE_ENV==="production";
export function assertLocalSafety(){if(process.env.NODE_ENV!=="production"&&process.env.DATABASE_URL&&/neon\.tech|vercel|prod/i.test(process.env.DATABASE_URL)&&process.env.ALLOW_REMOTE_DB!=="true")throw new Error("Refusing remote/production database in local mode")}
