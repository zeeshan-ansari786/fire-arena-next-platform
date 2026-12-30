"use server"; import {z} from "zod"; import {redirect} from "next/navigation";
const schema=z.object({slug:z.string().min(1)});
export async function registerAction(formData:FormData){const parsed=schema.safeParse({slug:formData.get("slug")}); if(!parsed.success)redirect("/tournaments"); redirect(`/login?returnTo=/tournaments/${parsed.data.slug}`)}
