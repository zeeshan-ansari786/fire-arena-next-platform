import {headers} from "next/headers";import {mkdir,writeFile} from "node:fs/promises";import path from "node:path";import {randomUUID} from "node:crypto";import {getSession} from "@/lib/auth";import {db,hasDatabase} from "@/db";import {uploads} from "@/db/schema";
export async function POST(req:Request){const session=await getSession(await headers());if(!session?.user)return Response.json({error:"Login required"},{status:401});
 const form=await req.formData();const file=form.get("file");if(!(file instanceof File))return Response.json({error:"File required"},{status:400});
 if(file.size>5*1024*1024)return Response.json({error:"Max 5MB"},{status:413});if(!["image/png","image/jpeg","image/webp"].includes(file.type))return Response.json({error:"PNG/JPEG/WebP only"},{status:415});
 const ext=file.type.split("/")[1];const name=`${randomUUID()}.${ext}`;const dir=path.join(process.cwd(),".local-uploads");await mkdir(dir,{recursive:true});await writeFile(path.join(dir,name),Buffer.from(await file.arrayBuffer()));
 const stored=`private://${name}`;if(hasDatabase&&db)await db.insert(uploads).values({ownerId:session.user.id,path:stored,mime:file.type,size:file.size});
 return Response.json({path:stored,note:"Local private storage; production requires object storage"})}
