"use client";
import {useEffect,useRef} from "react";
export function Reveal({children,delay=0,className=""}:{children:React.ReactNode;delay?:number;className?:string}){
 const ref=useRef<HTMLDivElement>(null);
 useEffect(()=>{const el=ref.current;if(!el)return;
  // Content is visible by default (no-JS safe); only hide once we know we
  // can reveal it. Reduced motion or no IntersectionObserver: show at once.
  if(matchMedia("(prefers-reduced-motion: reduce)").matches||!("IntersectionObserver" in window)){
   el.classList.remove("pending");el.classList.add("is-visible");return}
  el.classList.add("pending");
  let clearDelay:ReturnType<typeof setTimeout>|undefined;
  // threshold 0, not a ratio: a taller-than-viewport block can never reach
  // e.g. 12% visibility and would stay hidden forever.
  const io=new IntersectionObserver(([e])=>{if(e.isIntersecting){
   el.classList.remove("pending");el.classList.add("is-visible");io.disconnect();
   // Drop the stagger delay afterwards so later hover transitions on the
   // wrapper are not permanently delayed.
   clearDelay=setTimeout(()=>{el.style.transitionDelay="0ms"},delay+700);
  }},{threshold:0,rootMargin:"0px 0px -6% 0px"});
  io.observe(el);
  return()=>{io.disconnect();if(clearDelay)clearTimeout(clearDelay)}},[delay]);
 return <div ref={ref} className={`reveal min-w-0 ${className}`} style={{transitionDelay:`${delay}ms`}}>{children}</div>;
}
