import type {MetadataRoute} from "next";
import {siteIndexable} from "@/lib/env";

const base=(process.env.NEXT_PUBLIC_APP_URL??"https://ffarena.in").replace(/\/$/,"");

// Staging (SITE_INDEXABLE not true in production) is fully noindex: disallow everything.
export default function robots():MetadataRoute.Robots{
 if(!siteIndexable)return {rules:{userAgent:"*",disallow:"/"}};
 return {
  rules:{userAgent:"*",allow:"/",
   disallow:["/admin","/organizer","/notifications","/support","/dashboard","/api/"]},
  sitemap:`${base}/sitemap.xml`,
 };
}
