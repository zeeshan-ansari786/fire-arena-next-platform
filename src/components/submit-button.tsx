"use client";

import type {ButtonHTMLAttributes,ReactNode} from "react";
import {useFormStatus} from "react-dom";

type SubmitButtonProps=Omit<ButtonHTMLAttributes<HTMLButtonElement>,"type">&{
 children:ReactNode;
 pendingText?:string;
};

export function SubmitButton({children,pendingText="Please wait…",disabled,style,...props}:SubmitButtonProps){
 const {pending}=useFormStatus();
 return <button {...props} type="submit" disabled={disabled||pending}
  aria-busy={pending||undefined}
  style={pending?{...style,opacity:.65,cursor:"wait"}:style}>
  {pending?pendingText:children}
 </button>;
}
