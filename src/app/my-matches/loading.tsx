export default function Loading(){return <div className="wrap py-12" aria-label="Loading my matches">
<div aria-hidden="true" className="skeleton h-24"/><div className="grid gap-5 mt-8 lg:grid-cols-2">{[1,2].map(i=><div key={i} aria-hidden="true" className="skeleton h-72"/>)}</div></div>}
