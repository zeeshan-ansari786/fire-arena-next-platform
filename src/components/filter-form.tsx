"use client";
import {useEffect,useRef,useTransition,type FormEvent,type ReactNode} from "react";
import {usePathname,useRouter} from "next/navigation";
export function FilterForm({children,className,ariaLabel}:{children:ReactNode;className?:string;ariaLabel:string}){
 const router=useRouter(),pathname=usePathname(),[pending,start]=useTransition(),timer=useRef<ReturnType<typeof setTimeout>|null>(null);
 useEffect(()=>()=>{if(timer.current)clearTimeout(timer.current);},[]);
 const go=(form:HTMLFormElement)=>{const u=new URLSearchParams();new FormData(form).forEach((v,k)=>{if(String(v))u.set(k,String(v))});u.delete("page");start(()=>router.replace(`${pathname}${u.size?`?${u}`:""}`,{scroll:false}));};
 return <form className={className} aria-label={ariaLabel} aria-busy={pending} style={pending?{opacity:.75}:undefined}
  onSubmit={(e:FormEvent<HTMLFormElement>)=>{e.preventDefault();go(e.currentTarget);}}
  onChange={(e)=>{const el=e.target as HTMLElement;if(el.tagName==="SELECT")go(el.closest("form")!);}}
  onInput={(e)=>{const el=e.target as HTMLInputElement;if(el.type!=="search"&&el.name!=="q")return;if(timer.current)clearTimeout(timer.current);const f=el.closest("form")!;timer.current=setTimeout(()=>go(f),350);}}>
  {children}{pending?<span className="muted text-sm inline-flex items-center gap-2" role="status"><span className="spinner" aria-hidden="true"/>Updating…</span>:null}</form>;
}
