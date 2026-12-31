"use client";
import {useEffect,useRef,useState} from "react";
import {Check,Copy} from "lucide-react";

// Copy-to-clipboard with visible feedback. Falls back to selecting via a
// temporary textarea where the async clipboard API is unavailable, and
// reports failure instead of silently doing nothing.
export function CopyButton({text,label="Copy",className="btn2"}:
 {text:string;label?:string;className?:string}){
 const [state,setState]=useState<"idle"|"copied"|"failed">("idle");
 const timer=useRef<ReturnType<typeof setTimeout>|null>(null);
 useEffect(()=>()=>{if(timer.current)clearTimeout(timer.current);},[]);
 async function copy(){
  try{
   if(navigator.clipboard?.writeText)await navigator.clipboard.writeText(text);
   else{
    const ta=document.createElement("textarea");
    ta.value=text;ta.style.position="fixed";ta.style.opacity="0";
    document.body.appendChild(ta);ta.select();
    const ok=document.execCommand("copy");ta.remove();
    if(!ok)throw new Error("copy failed");
   }
   setState("copied");
  }catch{setState("failed");}
  if(timer.current)clearTimeout(timer.current);
  timer.current=setTimeout(()=>setState("idle"),2500);
 }
 return <span className="inline-flex flex-wrap items-center gap-2">
  <button type="button" className={className} onClick={copy}>
   {state==="copied"?<Check size={16}/>:<Copy size={16}/>}
   {state==="copied"?"Copied":label}</button>
  <span role="status" className="muted text-sm">
   {state==="copied"?"Link copied — share it privately with one player."
    :state==="failed"?"Copy failed — select the link above and copy it manually.":""}
  </span>
 </span>;
}
