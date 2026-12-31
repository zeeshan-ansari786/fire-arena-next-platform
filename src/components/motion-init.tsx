"use client";import {useEffect} from "react";
export function MotionInit(){useEffect(()=>{
 const valid=["purple","emerald","white","night"];
 const q=new URLSearchParams(location.search).get("theme");
 const saved=localStorage.getItem("fire-arena-theme");
 const t=q&&valid.includes(q)?q:saved&&valid.includes(saved)?saved:document.documentElement.dataset.theme;
 document.documentElement.dataset.theme=t&&valid.includes(t)?t:"night";
 document.documentElement.dataset.motion="on";
 localStorage.setItem("fire-arena-motion","on");
},[]);return null}
