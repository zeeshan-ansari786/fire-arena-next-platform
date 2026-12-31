"use client";import {useEffect,useRef,useState} from "react";import {passwordRules} from "@/lib/domain";
async function post(path:string,body:unknown){const r=await fetch(path,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(body)});const data=await r.json().catch(()=>({}));if(!r.ok)throw new Error(data.message??data.error??"Request failed. Database/email may not be configured locally.");return data}
export function AuthForm({mode,returnTo="/dashboard"}:{mode:"login"|"register";returnTo?:string}){
 const [name,setName]=useState("");const [email,setEmail]=useState("");const [username,setUsername]=useState("");const [gameUid,setGameUid]=useState("");const [password,setPassword]=useState("");const [msg,setMsg]=useState("");const [busy,setBusy]=useState(false);const lock=useRef(false);
 useEffect(()=>{const id=requestAnimationFrame(()=>{try{const d=JSON.parse(sessionStorage.getItem("fa-auth-draft")??"{}");setName(d.name??"");setEmail(d.email??"");setUsername(d.username??"");setGameUid(d.gameUid??"")}catch{}});return()=>cancelAnimationFrame(id)},[]);
 useEffect(()=>{sessionStorage.setItem("fa-auth-draft",JSON.stringify({name,email,username,gameUid}))},[name,email,username,gameUid]);
 async function submit(e:React.FormEvent){e.preventDefault();if(lock.current)return;lock.current=true;setBusy(true);setMsg("");
  try{if(mode==="register"){await post("/api/auth/sign-up/email",{name,email,password,username,gameUid});sessionStorage.removeItem("fa-auth-draft");location.href=`/verify-otp?email=${encodeURIComponent(email)}&returnTo=${encodeURIComponent(returnTo)}`}
  else{await post("/api/auth/sign-in/email",{email,password});sessionStorage.removeItem("fa-auth-draft");location.href=returnTo}}
  catch(err){setMsg(err instanceof Error?err.message:"Failed")}finally{lock.current=false;setBusy(false)}}
 return <form className="grid gap-4 mt-7" onSubmit={submit} aria-busy={busy}>
 {mode==="register"&&<><label>Full name<input name="name" required value={name} onChange={e=>setName(e.target.value)} placeholder="Example: Zeeshan Ansari" autoComplete="name"/></label>
 <label>Username<input name="username" required value={username} onChange={e=>setUsername(e.target.value)} placeholder="Example: fireplayer07" autoComplete="username"/></label>
 <label>Free Fire UID<input name="gameUid" required inputMode="numeric" pattern="[0-9]{5,20}" value={gameUid} onChange={e=>setGameUid(e.target.value)} placeholder="Example: 123456789" autoComplete="off"/></label></>}
 <label>Email<input name="email" type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="Example: player@example.com" autoComplete="email"/></label>
 <label>Password<input name="password" type="password" required minLength={10} value={password} onChange={e=>setPassword(e.target.value)} placeholder={mode==="register"?"Create a password":"Your password"} autoComplete={mode==="register"?"new-password":"current-password"}/></label>
 {mode==="register"&&<ul className="well grid gap-1 text-sm" aria-live="polite">{passwordRules(password).map(r=><li key={r.label}>{r.ok?"✓":"○"} {r.label}</li>)}</ul>}
 {msg&&<p role="alert" className="well" style={{color:"#fbbf24"}}>{msg}</p>}
 <button className="btn justify-center w-full" disabled={busy}>{busy?"Please wait…":mode==="register"?"Create account":"Login"}</button></form>}
export function OtpForm({email,returnTo}:{email:string;returnTo:string}){const [otp,setOtp]=useState("");const [msg,setMsg]=useState("");const [cool,setCool]=useState(60);const lock=useRef(false);
 useEffect(()=>{const id=setInterval(()=>setCool(c=>Math.max(0,c-1)),1000);return()=>clearInterval(id)},[]);
 async function verify(e:React.FormEvent){e.preventDefault();if(lock.current)return;lock.current=true;try{await post("/api/auth/email-otp/verify-email",{email,otp});location.href=returnTo}catch(err){setMsg(err instanceof Error?err.message:"Invalid code")}finally{lock.current=false}}
 async function resend(){if(cool>0)return;try{await post("/api/auth/email-otp/send-verification-otp",{email,type:"email-verification"});setCool(60);setMsg("New code sent. Old code will not work.")}catch(err){setMsg(err instanceof Error?err.message:"Could not resend")}}
 return <form className="grid gap-4 mt-7" onSubmit={verify}><label>6-digit code<input required inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" value={otp} onChange={e=>setOtp(e.target.value)} placeholder="Example: 123456"/></label>
 {msg&&<p role="alert" className="well">{msg}</p>}<button className="btn justify-center w-full">Verify email</button>
 <button type="button" className="btn2" disabled={cool>0} onClick={resend}>{cool>0?`Resend available in ${cool}s`:"Resend code"}</button></form>}
export function SimpleAuthAction({kind,token}:{kind:"forgot"|"reset";token?:string}){const [email,setEmail]=useState("");const [password,setPassword]=useState("");const [msg,setMsg]=useState("");
 async function submit(e:React.FormEvent){e.preventDefault();try{if(kind==="forgot"){await post("/api/auth/forget-password",{email,redirectTo:"/reset-password"});setMsg("If the account exists, a reset link has been sent.")}else{await post("/api/auth/reset-password",{newPassword:password,token});setMsg("Password updated. Please login again.");setTimeout(()=>location.href="/login",800)}}catch(err){setMsg(err instanceof Error?err.message:"Failed")}}
 return <form className="grid gap-4 mt-7" onSubmit={submit}>{kind==="forgot"?<label>Email<input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="Example: player@example.com"/></label>:
 <><label>New password<input type="password" required minLength={10} value={password} onChange={e=>setPassword(e.target.value)} placeholder="Create a new password" autoComplete="new-password"/></label><ul className="well grid gap-1 text-sm">{passwordRules(password).map(r=><li key={r.label}>{r.ok?"✓":"○"} {r.label}</li>)}</ul></>}
 {msg&&<p role="status" className="well">{msg}</p>}<button className="btn justify-center w-full">{kind==="forgot"?"Send reset link":"Update password"}</button></form>}
