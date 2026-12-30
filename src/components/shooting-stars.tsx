export function ShootingStars(){
 const meteors=[
  {top:"8%",left:"72%",delay:"0s",dur:"7s"},
  {top:"18%",left:"88%",delay:"2.4s",dur:"8.5s"},
  {top:"4%",left:"45%",delay:"4.6s",dur:"7.8s"},
  {top:"26%",left:"96%",delay:"6.2s",dur:"9s"},
  {top:"12%",left:"60%",delay:"8.4s",dur:"8s"},
 ];
 return <div className="shooting-stars" aria-hidden="true">
  <div className="star-field"/>
  {meteors.map((m,i)=><span key={i} className="meteor" style={{top:m.top,left:m.left,animationDelay:m.delay,animationDuration:m.dur}}/>)}
 </div>;
}
