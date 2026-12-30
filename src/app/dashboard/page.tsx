import Link from "next/link";
export default function Page(){return <div className="wrap py-12"><h1 className="text-5xl font-black">Player dashboard</h1><p className="muted">Next match, check-in, team and results in one place.</p>
<div className="grid md:grid-cols-3 gap-5 mt-8">{[["Next tournament","Free Solo Clash · Today 8 PM"],["Check-in","Opens 30 minutes before start"],["Performance","Verified kills and points"]].map(([a,b])=><div className="card" key={a}><h3 className="font-black text-xl">{a}</h3><p className="muted">{b}</p></div>)}</div>
<Link className="btn mt-8" href="/tournaments">Find a tournament</Link></div>}
