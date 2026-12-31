"use client";
import {useTransition} from "react";
import Link from "next/link";
export default function Error({reset}:{error:Error;reset:()=>void}){
 const [pending,start]=useTransition();
 return <div className="wrap py-12"><section className="panel min-h-[320px] p-8 text-center" role="alert">
 <h1 className="text-3xl font-black">Something went wrong</h1>
 <p className="muted mt-3">The tournament could not be loaded or the action was rejected (for example, registration closed or roster incomplete). Nothing was changed.</p>
 <div className="mt-7 flex flex-wrap justify-center gap-3">
  <button className="btn" type="button" disabled={pending} aria-busy={pending||undefined} onClick={()=>start(()=>reset())}>{pending?"Retrying…":"Try again"}</button>
  <Link className="btn2" href="/tournaments">All tournaments</Link>
 </div></section></div>}
