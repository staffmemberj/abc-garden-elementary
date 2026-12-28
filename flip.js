// A book with pages that turn (the same way as the class sticker book): swipe, arrows, page edge, or go(page) = one turn, however far.
// pick: target => thing the finger can lift out of the book, grab: (event, thing) => {} (hold still, or pull down; sideways turns the page)
// Flip(box, {count, page: k => element, tap: (target) => handled?, moved: page => {}})
window.Flip=(b,o)=>{
 const wait=ms=>new Promise(r=>setTimeout(r,ms)),calm=matchMedia("(prefers-reduced-motion:reduce)").matches,frame=()=>Promise.race([new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))),wait(120)]),A=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
 b.innerHTML=`<div class="slot l"></div><div class="slot r"></div><button class="nav l" aria-label="Back">${A("M15 5l-7 7 7 7")}</button><button class="nav r" aria-label="Next">${A("M9 5l7 7-7 7")}</button>`;
 const q=s=>b.querySelector(s);let two=false,view=0,leaf=null,turning=false;
 const viewOf=p=>two?p+1>>1:p,last=()=>viewOf(o.count-1),left=v=>two?2*v-1:-1,right=v=>two?2*v:v,cur=()=>Math.max(0,two&&view?left(view):right(view));
 const P=[],page=k=>{if(k<0||k>=o.count)return null;const e=P[k]=P[k]||o.page(k);e.classList.toggle("left",two&&k%2===1);return e},put=(s,k)=>{const e=page(k);e?s.replaceChildren(e):s.replaceChildren()};
 function lay(){leaf?.el.remove();leaf=null;b.classList.remove("turning");put(q(".slot.l"),left(view));put(q(".slot.r"),right(view));q(".nav.l").hidden=view<=0;q(".nav.r").hidden=view>=last();o.moved&&o.moved(cur(),two?right(view):cur())}
 // The leaf goes from view a to view z (a < z): front = the right page of a, back = the left page of z.
 function lift(to){const a=Math.min(view,to),z=Math.max(view,to);if(a<0||z>last()||a===z)return null;const el=document.createElement("div");el.className="leaf";el.innerHTML='<div class="f"><i class="sh"></i></div><div class="b"><i class="sh"></i></div>';b.classList.add("turning");
  const [f,k]=el.children;f.prepend(page(right(a)));if(two)k.prepend(page(left(z)));else k.insertAdjacentHTML("afterbegin",'<div class="pg left blank"></div>');
  put(q(".slot.l"),left(a));put(q(".slot.r"),right(z));b.append(el);leaf={el,a:to>view?0:1,lo:a,hi:z,sh:el.querySelectorAll(".sh"),faces:[f,k]};bend(leaf.a);return leaf}
 const tf=a=>`rotateY(${-a*(two?180:125)}deg)`,dark=a=>.28*Math.sin(Math.PI*Math.min(1,a*(two?1:.7))),fade=a=>two?1:Math.min(1,(1-a)*4);
 function bend(a){leaf.a=a;leaf.el.style.transform=tf(a);leaf.faces.forEach(s=>s.style.opacity=fade(a));leaf.sh.forEach(s=>s.style.opacity=dark(a))}
 async function fall(to,ms){const l=leaf,from=l.a,K=[0,.25,.5,.75,1].map(t=>from+(to-from)*t),x={duration:Math.max(160,ms*Math.abs(to-from)),easing:"cubic-bezier(.45,.05,.4,1)",fill:"forwards"};
  const L=[l.el.animate(K.map(a=>({transform:tf(a)})),x),...(two?[]:l.faces.map(s=>s.animate(K.map(a=>({opacity:fade(a)})),x))),...[...l.sh].map(s=>s.animate(K.map(a=>({opacity:dark(a)})),x))];await Promise.race([L[0].finished.catch(()=>{}),wait(x.duration+400)]);if(leaf!==l)return;view=to?l.hi:l.lo;lay()}
 async function to(v,ms=750){if(turning||leaf||v===view||v<0||v>last())return;if(calm){view=v;return lay()}turning=true;try{if(lift(v)){await frame();await fall(v>view?1:0,ms)}}finally{turning=false}}
 const turn=d=>to(view+d);
 let e0=null,x0=0,dir=0,it=null,tm=0;const grab=e=>{const t=it;clearTimeout(tm);it=null;e0=null;o.grab(e,t)};const w=()=>q(".slot.r").offsetWidth;
 b.onpointerdown=e=>{if(turning||leaf||e0||e.target.closest(".nav"))return;e0=e;x0=e.clientX;dir=0;clearTimeout(tm);it=o.pick?o.pick(e.target):null;if(it)tm=setTimeout(()=>{if(e0===e&&it&&!dir)grab(e)},260)};
 b.onpointermove=e=>{if(!e0||e.pointerId!==e0.pointerId)return;const d=e.clientX-x0;if(!dir){const dy=e.clientY-e0.clientY;if(it&&dy>10&&dy>Math.abs(d)*.45)return grab(e);if(Math.abs(d)>=12)it=null;if(Math.abs(d)<12||Math.abs(d)<Math.abs(e.clientY-e0.clientY))return;dir=d<0?1:-1;x0=e.clientX;try{b.setPointerCapture(e.pointerId)}catch(_){}if(!lift(view+dir)){e0=null;return}}
  const a=Math.max(0,Math.min(1,(x0-e.clientX)*dir/(w()*(two?1.7:.9))));if(leaf)bend(dir>0?a:1-a)};
 b.onpointerup=b.onpointercancel=async e=>{if(!e0||e.pointerId!==e0.pointerId)return;const s=e0;e0=null;it=null;clearTimeout(tm);if(dir){if(!leaf)return;const a=dir>0?leaf.a:1-leaf.a,fast=(x0-e.clientX)*dir/Math.max(1,e.timeStamp-s.timeStamp)>.35,on=e.type==="pointerup"&&(a>.3||fast);turning=true;try{await fall(on?dir>0?1:0:dir>0?0:1,750)}finally{turning=false}return}
  if(e.type!=="pointerup"||o.tap&&o.tap(s.target))return;const r=b.getBoundingClientRect(),x=(e.clientX-r.left)/r.width;if(x<.1)turn(-1);else if(x>.9||!view)turn(1)};
 q(".nav.l").onclick=()=>turn(-1);q(".nav.r").onclick=()=>turn(1);
 const shape=()=>{if(turning)return;const p=cur(),t=innerWidth>innerHeight&&innerWidth>=560;two=t;view=viewOf(p);b.classList.toggle("two",two);lay()};addEventListener("resize",shape);shape();
 return {go:p=>to(viewOf(p)),turn,page:cur,busy:()=>turning||!!leaf,fresh:()=>{P.length=0;if(!turning&&!leaf)lay()}}};
