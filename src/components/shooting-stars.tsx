export function ShootingStars(){
 const meteors=[
  {top:"8%",left:"72%",delay:"0s",dur:"4.5s"},
  {top:"18%",left:"88%",delay:"1.2s",dur:"5.5s"},
  {top:"4%",left:"45%",delay:"2.4s",dur:"5s"},
  {top:"26%",left:"96%",delay:"3.4s",dur:"6s"},
  {top:"12%",left:"60%",delay:"4.4s",dur:"5.2s"},
 ];
 return <div className="shooting-stars" aria-hidden="true">
  <div className="star-field"/>
  {meteors.map((m,i)=><span key={i} className="meteor" style={{top:m.top,left:m.left,animationDelay:m.delay,animationDuration:m.dur}}/>)}
 </div>;
}
