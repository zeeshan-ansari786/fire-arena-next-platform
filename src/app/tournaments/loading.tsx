export default function Loading(){return <div className="wrap py-12" aria-label="Loading tournaments">
<div aria-hidden="true" className="skeleton h-40"/><div className="grid md:grid-cols-3 gap-5 mt-8">
{[1,2,3].map(i=><div key={i} aria-hidden="true" className="skeleton h-72"/>)}</div></div>}
