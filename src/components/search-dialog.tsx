"use client";
import {useCallback,useEffect,useRef,useState} from "react";
import {useRouter} from "next/navigation";
import {Search,X} from "lucide-react";

type Result={type:string;title:string;subtitle:string;href:string};

export function SearchDialog(){
 const [open,setOpen]=useState(false);
 const [query,setQuery]=useState("");
 const [results,setResults]=useState<Result[]>([]);
 const [active,setActive]=useState(0);
 const [loading,setLoading]=useState(false);
 const [error,setError]=useState("");
 const [degraded,setDegraded]=useState(false);
 const inputRef=useRef<HTMLInputElement>(null);
 const triggerRef=useRef<HTMLButtonElement>(null);
 const listRef=useRef<HTMLUListElement>(null);
 const router=useRouter();

 const close=useCallback(()=>{setOpen(false);setQuery("");setResults([]);setError("");setDegraded(false);setActive(0);
  // Return focus to the trigger so keyboard users land where they started.
  requestAnimationFrame(()=>triggerRef.current?.focus());},[]);

 // Ctrl+K / Cmd+K toggles from anywhere.
 useEffect(()=>{const onKey=(e:KeyboardEvent)=>{
   if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){e.preventDefault();setOpen(o=>!o);}
  };document.addEventListener("keydown",onKey);return()=>document.removeEventListener("keydown",onKey);},[]);

 // Focus the input on open; lock body scroll while open.
 useEffect(()=>{if(!open)return;const t=setTimeout(()=>inputRef.current?.focus(),30);
  const prev=document.body.style.overflow;document.body.style.overflow="hidden";
  return()=>{clearTimeout(t);document.body.style.overflow=prev;};},[open]);

 // Debounced search against /api/search (also returns suggestions for empty query).
 useEffect(()=>{if(!open)return;const ctrl=new AbortController();
  const t=setTimeout(async()=>{setLoading(true);setError("");
   try{const r=await fetch(`/api/search?q=${encodeURIComponent(query.trim())}`,{signal:ctrl.signal});
    if(!r.ok)throw new Error("Search failed");
    const data=await r.json() as {results?:Result[];degraded?:boolean};
    setResults(Array.isArray(data.results)?data.results:[]);setDegraded(Boolean(data.degraded));setActive(0);}
   catch(err){if(!(err instanceof DOMException&&err.name==="AbortError")){setResults([]);setError("Search is unavailable right now. Please retry.");}}
   finally{if(!ctrl.signal.aborted)setLoading(false);}},query.trim()?220:0);
  return()=>{clearTimeout(t);ctrl.abort();};},[open,query]);

 const go=(r:Result)=>{close();router.push(r.href);};

 const onInputKey=(e:React.KeyboardEvent)=>{
  if(e.key==="Escape"){e.preventDefault();close();}
  else if(e.key==="ArrowDown"){e.preventDefault();setActive(a=>{const n=Math.min(a+1,results.length-1);
    listRef.current?.children[n]?.scrollIntoView({block:"nearest"});return n;});}
  else if(e.key==="ArrowUp"){e.preventDefault();setActive(a=>{const n=Math.max(a-1,0);
    listRef.current?.children[n]?.scrollIntoView({block:"nearest"});return n;});}
  else if(e.key==="Enter"){e.preventDefault();const r=results[active];if(r)go(r);}
 };

 return <>
  <button ref={triggerRef} type="button" className="btn2" style={{padding:"10px 14px"}}
   aria-haspopup="dialog" aria-expanded={open} aria-label="Search Fire Arena (Ctrl K)" onClick={()=>setOpen(true)}>
   <Search size={16}/><span className="hide-mobile">Search</span>
   <kbd className="hide-mobile chip" style={{padding:"2px 7px",fontSize:11}}>Ctrl K</kbd>
  </button>
  {open&&<div role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)close();}}
    style={{position:"fixed",inset:0,zIndex:80,background:"rgba(0,0,0,.55)",backdropFilter:"blur(6px)",display:"grid",placeItems:"start center",padding:"10vh 16px 16px"}}>
   <div role="dialog" aria-modal="true" aria-label="Search Fire Arena" className="panel rise"
    style={{width:"min(620px,100%)",padding:18}}>
    <div className="flex items-center gap-3">
     <Search size={20} style={{color:"var(--accent)",flexShrink:0}}/>
     <input ref={inputRef} value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={onInputKey}
      placeholder="Search tournaments, teams, guides…" aria-label="Search"
      role="combobox" aria-expanded={results.length>0} aria-controls="fa-search-list"
      aria-activedescendant={results[active]?`fa-search-${active}`:undefined}
      style={{marginTop:0}} autoComplete="off"/>
     <button type="button" className="btn2" style={{padding:10}} aria-label="Close search" onClick={close}><X size={17}/></button>
    </div>
    <p className="muted text-sm mt-3">↑ ↓ to move · Enter to open · Esc to close</p>
    {loading&&<p className="muted mt-3" role="status">Searching…</p>}
    {error&&<p className="well mt-3" role="alert">{error}</p>}
    {degraded&&!error&&<p className="well mt-3" role="status">Live tournament/team search is unavailable; showing pages and guides only.</p>}
    {!loading&&!error&&results.length===0&&
     <p className="well mt-3">No matches for “{query.trim()}”. Try a tournament name, map, team or guide topic.</p>}
    {results.length>0&&<ul ref={listRef} id="fa-search-list" role="listbox" aria-label="Search results"
      className="grid gap-2 mt-3" style={{maxHeight:"52vh",overflowY:"auto"}}>
     {results.map((r,i)=><li key={`${r.href}-${r.title}`} id={`fa-search-${i}`} role="option" aria-selected={i===active}>
      <button type="button" onClick={()=>go(r)} onMouseEnter={()=>setActive(i)}
       className="well w-full text-left flex items-center gap-3"
       style={i===active?{borderColor:"var(--border-strong)",background:"var(--hover)"}:undefined}>
       <span className="chip" style={{flexShrink:0}}>{r.type}</span>
       <span className="min-w-0"><b className="block truncate">{r.title}</b>
       <span className="muted text-sm block truncate">{r.subtitle}</span></span>
      </button></li>)}
    </ul>}
   </div>
  </div>}
 </>;
}
