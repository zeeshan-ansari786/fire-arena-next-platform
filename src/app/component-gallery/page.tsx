import {notFound} from "next/navigation";
export const metadata={title:"Component gallery (dev only)",robots:{index:false,follow:false}};
export default function Page(){if(process.env.NODE_ENV==="production")notFound();
return <div className="wrap py-10"><h1 className="text-4xl font-black">Component gallery</h1>
<p className="muted mt-2">Development-only harness for A16: variants, states, labels, keyboard and busy behaviour.</p>
<section className="panel mt-6 p-6 grid gap-4"><h2 className="font-black text-xl">Actions</h2>
<div className="flex flex-wrap gap-3"><button className="btn" type="button">Primary</button>
<button className="btn2" type="button">Secondary</button>
<button className="btn" type="button" disabled>Disabled</button>
<button className="btn" type="button" aria-busy="true">Joining…</button></div></section>
<section className="panel mt-6 p-6 grid gap-4"><h2 className="font-black text-xl">Forms</h2>
<label>Free Fire UID<input name="uid" inputMode="numeric" placeholder="e.g. 123456789"/></label>
<label>Nickname<input name="nickname" aria-invalid="true" aria-describedby="nick-err" defaultValue="x"/>
<span id="nick-err" className="text-sm" role="alert">Nickname needs at least 2 characters.</span></label></section>
<section className="panel mt-6 p-6 grid gap-4"><h2 className="font-black text-xl">Feedback</h2>
<p className="alert alert-success" role="status">Success: registration confirmed.</p>
<p className="alert alert-warning" role="status">Warning: check-in closes soon.</p>
<p className="alert alert-error" role="alert">Error: could not save. Retry.</p>
<p className="state state-empty">Empty: no tournaments match.</p>
<div className="slot-bar" role="progressbar" aria-label="Tournament capacity, 3 of 12 squads filled" aria-valuetext="Tournament capacity, 3 of 12 squads filled" aria-valuenow={25} aria-valuemin={0} aria-valuemax={100}><div className="slot-fill" style={{width:"25%"}}/></div>
</section></div>}
