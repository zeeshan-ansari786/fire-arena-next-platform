import Link from "next/link"; import type {Tournament} from "@/lib/demo";
export function TournamentCard({t}:{t:Tournament}){return <article className="card rise"><div className="flex justify-between"><span className="chip">{t.mode} · {t.map}</span><span className="chip">{t.status}</span></div>
<h3 className="text-2xl font-black mt-5">{t.title}</h3><p className="muted">{t.description}</p>
<div className="well grid grid-cols-3 gap-2 text-center mt-5"><div><b>{t.entry}</b><div className="muted text-xs">Entry</div></div><div><b>{t.registered}/{t.slots}</b><div className="muted text-xs">Slots</div></div><div><b>{t.startsAt.split("·")[0]}</b><div className="muted text-xs">Starts</div></div></div>
<Link className="btn mt-5" href={`/tournaments/${t.slug}`}>View tournament</Link></article>}
