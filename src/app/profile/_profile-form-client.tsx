"use client";
import {useRef,useState} from "react";
import {Camera,Trash2} from "lucide-react";
import {Avatar} from "@/components/avatar";

// Client pieces of the edit-profile form: photo picker (resize/compress to
// a small data URL before it ever reaches the server) and no-space inputs
// for username / game UID. The server re-validates everything.

const MAX_SOURCE_BYTES=8*1024*1024; // original file picked by the user
const MAX_DATA_URL_CHARS=340_000;   // stays under the server's 256 KB cap

async function fileToAvatarDataUrl(file:File):Promise<string>{
 const url=URL.createObjectURL(file);
 try{
  const img=await new Promise<HTMLImageElement>((resolve,reject)=>{
   const el=new Image();
   el.onload=()=>resolve(el);
   el.onerror=()=>reject(new Error("That file could not be read as an image."));
   el.src=url;
  });
  // Centre-crop to a square, then shrink. 256px is plenty for every place
  // the avatar is shown (header 40px, profile 88px, retina included).
  for(const [size,quality] of [[256,.85],[256,.7],[192,.7],[160,.65]] as const){
   const canvas=document.createElement("canvas");
   canvas.width=size;canvas.height=size;
   const ctx=canvas.getContext("2d");
   if(!ctx)throw new Error("Image processing is not available in this browser.");
   const side=Math.min(img.naturalWidth,img.naturalHeight);
   if(!side)throw new Error("That file could not be read as an image.");
   ctx.drawImage(img,(img.naturalWidth-side)/2,(img.naturalHeight-side)/2,side,side,0,0,size,size);
   let out=canvas.toDataURL("image/webp",quality);
   if(!out.startsWith("data:image/webp"))out=canvas.toDataURL("image/jpeg",quality);
   if(out.length<=MAX_DATA_URL_CHARS)return out;
  }
  throw new Error("That photo is still too large after compression. Try a simpler image.");
 }finally{URL.revokeObjectURL(url);}
}

export function ProfilePhotoField({initialImage,name,username}:
 {initialImage:string|null;name:string;username:string|null}){
 // "keep" = untouched, "" = remove on save, data URL = new photo on save.
 const [value,setValue]=useState<string>("keep");
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState("");
 const fileRef=useRef<HTMLInputElement>(null);
 const preview=value==="keep"?initialImage:(value||null);
 const status=value==="keep"?""
  :value?"New photo ready — press Save profile to apply it."
  :"Photo will be removed when you save.";

 async function onPick(file:File|undefined){
  if(!file)return;
  setError("");
  if(!/^image\/(png|jpeg|webp|gif)$/.test(file.type)){
   setError("Choose a JPG, PNG, WebP or GIF image.");return;
  }
  if(file.size>MAX_SOURCE_BYTES){
   setError("That image is over 8 MB. Choose a smaller one.");return;
  }
  setBusy(true);
  try{setValue(await fileToAvatarDataUrl(file));}
  catch(e){setError(e instanceof Error?e.message:"Could not process that image.");}
  finally{setBusy(false);if(fileRef.current)fileRef.current.value="";}
 }

 return <div>
  <span className="text-sm font-[650]">Profile photo</span>
  <div className="mt-2 flex flex-wrap items-center gap-4">
   <Avatar image={preview} name={name} username={username} size={72}/>
   <div className="min-w-0">
    <div className="flex flex-wrap gap-2">
     <button type="button" className="btn2" disabled={busy} aria-busy={busy||undefined}
      onClick={()=>fileRef.current?.click()}>
      <Camera size={16}/>{busy?"Processing…":preview?"Change photo":"Upload photo"}</button>
     {preview&&<button type="button" className="btn2" disabled={busy}
      onClick={()=>{setValue("");setError("");}}>
      <Trash2 size={16}/>Remove</button>}
     {value!=="keep"&&<button type="button" className="btn2" disabled={busy}
      onClick={()=>{setValue("keep");setError("");}}>Undo</button>}
    </div>
    <p className="muted mt-2 text-sm">JPG, PNG, WebP or GIF, up to 8 MB. It is cropped square and
     resized to 256×256 on your device before saving. Shown in the header and on your profile.</p>
    {status&&<p role="status" className="mt-1 text-sm font-semibold">{status}</p>}
    {error&&<p role="alert" className="mt-1 text-sm font-semibold" style={{color:"var(--accent)"}}>{error}</p>}
   </div>
  </div>
  <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif"
   className="sr-only" tabIndex={-1} aria-hidden="true"
   onChange={e=>void onPick(e.target.files?.[0])}/>
  <input type="hidden" name="image" value={value}/>
 </div>;
}

// Username / game UID can never contain spaces: strip them as the user
// types or pastes (pattern + server check remain as backstops).
export function NoSpaceInput(props:React.InputHTMLAttributes<HTMLInputElement>){
 const [value,setValue]=useState(String(props.defaultValue??""));
 const {defaultValue:_ignored,...rest}=props;
 return <input {...rest} value={value} autoComplete="off" autoCapitalize="none" spellCheck={false}
  onChange={e=>setValue(e.target.value.replace(/\s+/g,""))}/>;
}
