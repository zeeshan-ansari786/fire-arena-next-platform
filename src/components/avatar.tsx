// Profile avatar: photo when the user has set one, otherwise a gradient
// initial. Server-safe (no hooks) so the header and profile view can render
// it without shipping client JS. Only data-URL images we stored ourselves
// (or an https URL from an auth provider) are ever rendered as <img>.
const SAFE_IMAGE=/^(data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+|https:\/\/[^\s"'<>]+)$/;

export function avatarInitial(name?:string|null,username?:string|null){
 const source=(username||name||"").replace(/^@/,"").trim();
 const ch=source.match(/[A-Za-z0-9]/)?.[0];
 return (ch??"P").toUpperCase();
}

export function Avatar({image,name,username,size=40,className=""}:
 {image?:string|null;name?:string|null;username?:string|null;size?:number;className?:string}){
 const src=image&&SAFE_IMAGE.test(image)?image:null;
 return <span aria-hidden="true" className={`relative grid shrink-0 select-none place-items-center overflow-hidden rounded-full font-black text-white ${className}`}
  style={{width:size,height:size,fontSize:Math.max(12,Math.round(size*0.42)),
   background:"linear-gradient(135deg,#f97316,#ff5c6c 55%,#7c3aed)",
   boxShadow:"inset 0 1px 0 rgba(255,255,255,.35),0 6px 18px rgba(0,0,0,.35)"}}>
  {src
   // eslint-disable-next-line @next/next/no-img-element -- data-URL avatar; next/image cannot optimise it
   ?<img src={src} alt="" width={size} height={size} className="absolute inset-0 h-full w-full object-cover"/>
   :avatarInitial(name,username)}
 </span>;
}
