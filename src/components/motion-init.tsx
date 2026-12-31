"use client";import {useEffect} from "react";
export function MotionInit(){useEffect(()=>{
 document.documentElement.dataset.theme="night";
 document.documentElement.dataset.motion="on";
 localStorage.setItem("fire-arena-theme","night");
 localStorage.setItem("fire-arena-motion","on");
 document.cookie="fire-arena-theme=night;path=/;max-age=31536000;samesite=lax";
 // Hero tilt lives in HeroTilt (pointer-direction, no automatic float);
 // this component only pins the Night theme + always-on motion.
},[]);return null}
