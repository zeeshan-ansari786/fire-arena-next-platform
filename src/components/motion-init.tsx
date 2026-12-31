"use client";import {useEffect} from "react";
export function MotionInit(){useEffect(()=>{
 const off=localStorage.getItem("fire-arena-motion")==="off";
 document.documentElement.dataset.motion=off?"off":"on";
 if(off)return;
 const hero=document.querySelector<HTMLElement>(".hero");
 if(!hero||matchMedia("(pointer:coarse)").matches)return;
 const move=(e:PointerEvent)=>{if(document.documentElement.dataset.motion==="off"){leave();return}const r=hero.getBoundingClientRect();
  hero.style.setProperty("--tilt-y",`${((e.clientX-r.left)/r.width-.5)*3}deg`);
  hero.style.setProperty("--tilt-x",`${-((e.clientY-r.top)/r.height-.5)*3}deg`)};
 const leave=()=>{hero.style.setProperty("--tilt-x","0deg");hero.style.setProperty("--tilt-y","0deg")};
 hero.addEventListener("pointermove",move);hero.addEventListener("pointerleave",leave);
 return()=>{hero.removeEventListener("pointermove",move);hero.removeEventListener("pointerleave",leave)};
},[]);return null}
