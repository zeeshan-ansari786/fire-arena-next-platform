"use client";
import {useEffect,useRef} from "react";
export function Reveal({children,delay=0,className=""}:{children:React.ReactNode;delay?:number;className?:string}){
 const ref=useRef<HTMLDivElement>(null);
 useEffect(()=>{const el=ref.current;if(!el)return;
  if(matchMedia("(prefers-reduced-motion: reduce)").matches){el.classList.add("is-visible");return}
  el.classList.add("pending");const io=new IntersectionObserver(([e])=>{if(e.isIntersecting){el.classList.remove("pending");el.classList.add("is-visible");io.disconnect()}},{threshold:.12});
  io.observe(el);return()=>io.disconnect()},[]);
 return <div ref={ref} className={`reveal ${className}`} style={{transitionDelay:`${delay}ms`}}>{children}</div>;
}
