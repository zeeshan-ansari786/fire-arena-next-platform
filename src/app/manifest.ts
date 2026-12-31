import type {MetadataRoute} from "next";

// No icon files exist in the repo yet, so icons stays empty rather than pointing
// at files that would 404. Add real 192/512 PNG icons before promoting install.
export default function manifest():MetadataRoute.Manifest{
 return {
  name:"Fire Arena — Free Fire Tournaments",
  short_name:"Fire Arena",
  description:"Custom-room tournaments, timed room release, transparent points and verified results.",
  start_url:"/",
  scope:"/",
  display:"standalone",
  background_color:"#050607",
  theme_color:"#050607",
  lang:"en",
  categories:["games","sports"],
  icons:[],
 };
}
