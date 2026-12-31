"use client";import {useEffect} from "react";
export function MotionInit(){useEffect(()=>{
 document.documentElement.dataset.theme="night";
 document.documentElement.dataset.motion="on";
 localStorage.setItem("fire-arena-theme","night");
 localStorage.setItem("fire-arena-motion","on");
 document.cookie="fire-arena-theme=night;path=/;max-age=31536000;samesite=lax";
 const hero=document.querySelector<HTMLElement>(".hero");
 if(!hero||matchMedia("(pointer:coarse)").matches)return;
 const move=(e:PointerEvent)=>{const r=hero.getBoundingClientRect();
  hero.style.setProperty("--tilt-y",`${((e.clientX-r.left)/r.width-.5)*3}deg`);
  hero.style.setProperty("--tilt-x",`${-((e.clientY-r.top)/r.height-.5)*3}deg`)};
 const leave=()=>{hero.style.setProperty("--tilt-x","0deg");hero.style.setProperty("--tilt-y","0deg")};
 hero.addEventListener("pointermove",move);hero.addEventListener("pointerleave",leave);
 return()=>{hero.removeEventListener("pointermove",move);hero.removeEventListener("pointerleave",leave)};
},[]);return null}
