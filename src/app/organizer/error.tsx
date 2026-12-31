"use client";
import Link from "next/link";
import {useTransition} from "react";
export default function ErrorPage({error,reset}:{error:Error&{digest?:string};reset:()=>void}){
 const [pending,start]=useTransition();
 return <div className="wrap py-14 grid place-items-center">
  <section className="panel p-8 md:p-10 w-full max-w-lg text-center" role="alert">
   <span className="badge badge-danger">Something went wrong</span>
   <h1 className="text-3xl font-black mt-4">That action could not be completed</h1>
   <p className="muted mt-3 leading-relaxed">
    Nothing was saved by this attempt. Check the details and try again.
    {error.message?<> Reason: {error.message}</>:null}</p>
   <div className="flex flex-wrap justify-center gap-3 mt-6">
    <button type="button" className="btn" disabled={pending} aria-busy={pending||undefined} onClick={()=>start(()=>reset())}>{pending?"Retrying…":"Try again"}</button>
    <Link className="btn2" href="/support">Open support</Link>
   </div>
  </section>
 </div>;
}
