"use client";
export default function Error({reset}:{error:Error;reset:()=>void}){
 return <div className="wrap py-12"><section className="panel min-h-[320px] p-8 text-center" role="alert">
 <h1 className="text-3xl font-black">Something went wrong</h1>
 <p className="muted mt-3">The tournament could not be loaded or the action was rejected (for example, registration closed or roster incomplete). Nothing was changed.</p>
 <div className="mt-7 flex flex-wrap justify-center gap-3">
  <button className="btn" type="button" onClick={()=>reset()}>Try again</button>
  <a className="btn2" href="/tournaments">All tournaments</a>
 </div></section></div>}
