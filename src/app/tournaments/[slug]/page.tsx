import {notFound} from "next/navigation"; import {listTournaments} from "@/lib/tournaments"; import {registerAction} from "@/app/actions";
export default async function Page({params}:{params:Promise<{slug:string}>}){const{slug}=await params;const{items}=await listTournaments();const t=items.find(x=>x.slug===slug);if(!t)notFound();
return <div className="wrap py-12"><section className="panel p-8 md:p-12"><span className="chip">{t.mode} · {t.map} · {t.status}</span><h1 className="text-5xl font-black">{t.title}</h1><p className="muted text-lg">{t.description}</p>
<div className="grid md:grid-cols-4 gap-4 mt-8">{[[t.entry,"Entry"],[`${t.registered}/${t.slots}`,"Slots"],[t.startsAt,"Starts"],[t.prize,"Prize / points"]].map(([a,b])=><div className="well" key={b}><b>{a}</b><div className="muted">{b}</div></div>)}</div>
<form action={registerAction}><input type="hidden" name="slug" value={t.slug}/><button className="btn mt-8">Register free</button></form></section></div>}
