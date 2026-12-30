"use client";
import {useRef,useState} from "react";
export function DashboardArena({children}:{children:React.ReactNode}){
 const ref=useRef<HTMLDivElement>(null);const[pos,setPos]=useState({x:50,y:30,show:false});
 const move=(e:React.MouseEvent)=>{const r=ref.current?.getBoundingClientRect();if(!r)return;
  setPos({x:e.clientX-r.left,y:e.clientY-r.top,show:true})};
 return <div ref={ref} onMouseMove={move} onMouseLeave={()=>setPos(p=>({...p,show:false}))} className="dash-arena panel p-6 md:p-10">
 <div className="dash-grid"/><div className="dash-sweep"/>
 <div className="pointer-glow" style={{left:pos.x,top:pos.y,opacity:pos.show?1:0}}/>
 <div className="relative">{children}</div></div>}
