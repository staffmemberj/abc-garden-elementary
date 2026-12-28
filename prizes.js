// Special garden things, for both apps and the class tablet (Brian, Dec 28: "show off to friends", "something we work on together").
// g = every day of a week, u = a whole unit, c = the class goal. A kid's 1st, 2nd, 3rd ... one of a kind follows the lists below, then the list starts again.
// Saved with the garden: G.sp = {id: {p: place, s: 1 when opened}}. ids: g2027-01-11 (that week), u05 (unit), c01 (class goal 1). Nothing is ever taken away.
// ONE VOICE for the whole app (Brian, Dec 28: "Use the same TTS for the sticker book as you do the exercises" ... "or really any part of the app"). The same choice and speed as the exercises. New pages: u.voice=abcVoice(), u.rate=abcVoice.rate.
window.abcVoice=()=>{if(!("speechSynthesis"in window))return null;const L=speechSynthesis.getVoices().filter(v=>/^en[-_]/i.test(v.lang)),us=L.filter(v=>/en[-_]US/i.test(v.lang));return us.find(v=>/Samantha|Google US|Aria|Jenny|Ava/i.test(v.name))||us[0]||L[0]||null};abcVoice.rate=.75;abcVoice(); // the first call wakes the list on Android
window.Prize=(()=>{
 const GOAL=20; // finished days of the whole class together. About 60% of 8 kids x 4 open days a week. The count never goes back.
 const EVENTS=[{id:"e01",name:"Board Game Day",day:"2027-01-30",t:"a Board Game sticker",f:"boardgame",w:112,h:100}];
 const ART={g:["fox","owl","rabbit","turtle","penguin","hedgehog","squirrel"].map(a=>[`a golden ${a}`,"g-"+a,66,68]),
  u:[["a treehouse","treehouse",104,120],["a castle","castle",108,113],["a carousel","carousel",104,118],["a slide","slide",96,87],["a train","train",124,71]],c:[["a fountain","fountain",106,120],["a Ferris wheel","ferris",106,120],["an ice cream truck","icecream",116,112],["a circus tent","circus",112,118],["a dinosaur","dinosaur",92,118]],
  // Event stickers (Brian, Dec 28: "if kids come to events they can get a sticker"). The place in this list is the number in the id: e01 = the first one. Only add at the end.
  // Two versions (Brian, Dec 28: "regular stickers or shiny stickers depending on trying to speak English" at the event): G.sp.e01.r = 1 is the regular one (NAME-r.webp, yellow pack).
  e:EVENTS.map(x=>[x.t,x.f,x.w,x.h])};
 const API=window.ABC_API||"https://abc-reminders-test.staffmemberj.workers.dev",ON=location.hostname==="elementary.abcgarden.jp"||!!window.ABC_API;
 const art=(t,i)=>{const [n,f,w,h]=ART[t][i%ART[t].length];return {type:t,i,t:n,src:`/stickers/${f}.webp`,m:`/stickers/${f}${t==="g"||t==="e"?"":"-b"}.webp`,w,h}},plain=z=>z.type==="e"&&z.r?{...z,src:z.src.replace(".webp","-r.webp"),m:""}:z.type==="e"?{...z,t:"a shiny sticker"}:z;
 const list=G=>{const n={g:0,u:0,c:0};return Object.keys(G.sp||{}).sort().filter(k=>k[0]==="e"?EVENTS[+k.slice(1)-1]:ART[k[0]]).map(k=>plain({k,...G.sp[k],...art(k[0],k[0]==="e"?k.slice(1)-1:n[k[0]]++)}))};
 // one special sticker in a garden picture; all are foil, and light runs over it now and then: the golden animals all over, the unit and class things on the border only (Brian, Dec 28: "All shiny pack stickers should have a foil element somewhere")
 let ids=0;const img=z=>{const a=`x="${-z.w/2-6}" y="${-z.h-6}" width="${z.w+12}" height="${z.h+12}"`,i=`<image href="${z.src}" ${a} preserveAspectRatio="xMidYMax meet"/>`;if(!z.m)return i;const m="foil"+ ++ids;
  return `${i}<mask id="${m}"><image href="${z.m}" ${a} preserveAspectRatio="xMidYMax meet"/></mask><linearGradient id="${m}g" x2="1" y2=".35"><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".95"/><stop offset=".7" stop-color="#fff" stop-opacity="0"/></linearGradient><g mask="url(#${m})" class="gfoil"><rect ${a} fill="url(#${m}g)"/></g>`};
 // the emptiest spot of that place, so nothing is covered
 function spot(G,p,z){const V=Garden.lay(G),its=V.it.map(([q,j],i)=>q===p&&[V.pl[p].items[j],i]).filter(x=>x&&x[0][2]>190).map(([x,i])=>{const q=G.pos["i"+i]||[x[1],x[2]];return [q[0],q[1]-24]}).concat(list(G).filter(x=>Garden.where(G,x,V)===p&&G.pos[x.k]).map(x=>[G.pos[x.k][0],G.pos[x.k][1]-x.h/2]));
  its.push([216,290]); // the bush
  let best=[170,300],b=-1;for(let y=z.h>90?250:215;y<=320;y+=10)for(let x=z.w/2+4;x<=336-z.w/2;x+=10){const m=Math.min(...its.map(q=>Math.hypot(q[0]-x,(q[1]-(y-z.h/2))*1.1)));if(m>b){b=m;best=[Math.round(x),y]}}return best}
 // G.log = when and for what each sticker was earned, for the sticker book: {i0: "2027-01-06u05d1", gfox..}. Written once, never changed.
 const jst=()=>new Date(Date.now()+324e5).toISOString().slice(0,10),note=(G,k,src,day)=>{G.log=G.log||{};G.log[k]=G.log[k]||(day||jst())+(src||"")};
 const daily=(G,src,pal)=>{note(G,"i"+(G.n-1),src);if(pal)note(G,"v"+pal,src)}; // one finished day: its sticker, and the animal that was hiding
 function add(G,k,day){G.sp=G.sp||{};if(G.sp[k])return false;note(G,k,"",day);const p=Garden.placeOf(Math.max(0,G.n-1));G.sp[k]={p};const z=list(G).find(x=>x.k===k);G.pos[k]=spot(G,Garden.where(G,z),z);return true}
 const next=G=>list(G).find(x=>!x.s);
 const why=z=>z.type==="e"?z.r||z.up?`You came to ${EVENTS[z.i].name}!`:`You spoke English at ${EVENTS[z.i].name}!`:z.type==="g"?"You did every day this week!":z.type==="u"?"You finished the unit!":`Your class did ${GOAL*(z.i+1)} days together!`;
 const state=async app=>{const r=await(await fetch(`${API}/app/class?app=${app}`,{cache:"no-store",signal:AbortSignal.timeout?.(6000)})).json(),ok=a=>(Array.isArray(a)?a:[]).filter(x=>Number.isInteger(x)&&x>0).slice(0,40);if(!Number.isInteger(r.n))throw 0;return {n:r.n,g:ok(r.g),u:ok(r.u)}};
 // Goals the class has reached: this kid gets the present too. True = something new.
 async function cls(app,G,save){if(!ON)return false;try{const {n}=await state(app);let y=false;for(let i=1;i<=Math.min(99,Math.floor(n/GOAL));i++)y=add(G,"c"+String(i).padStart(2,"0"))||y;if(y)save();return y}catch(e){return false}}
 // This week's finished Step days: G.wk = [Monday, how many]
 const inWeek=(G,mon)=>G.wk&&G.wk[0]===mon?G.wk[1]:0;
 // FINDING THE WAY (Brian, Dec 28: "Kids are going to have a hard time understanding how things work or where to go if they take a wrong turn"): the same 3 picture buttons at the bottom of the garden, the book and the machine. Yellow = you are here.
 // No other way in or out of these places. The bar is away during homework and games (there: one X). SAMPLE: only for the test code until Brian says yes (then: BOOK=true).
 const BOOK=false,PIC={garden:'<path d="M2 34Q24 22 46 34V46H2z" fill="#8fce7a"/><path d="M22 38V24h5v14z" fill="#9a6a3f"/><circle cx="24.500" cy="16" r="12" fill="#4fa64a"/><circle cx="20" cy="13" r="2.300" fill="#e5483f"/><circle cx="29" cy="17" r="2.300" fill="#e5483f"/><circle cx="23" cy="22" r="2.300" fill="#e5483f"/>',
  book:'<path d="M24 11C18 7 10 6 3 7v31c7-1 15 0 21 4c6-4 14-5 21-4V7c-7-1-15 0-21 4z" fill="#2b5f9c"/><path d="M24 13C19 10 12 9 6 9.500V35c6-.5 13 .5 18 3.500c5-3 12-4 18-3.500V9.500C36 9 29 10 24 13z" fill="#fff"/><path d="M24 13v25.500" stroke="#cfdbe4" stroke-width="2"/><circle cx="14.500" cy="22" r="5.500" fill="#ffbe00"/><path d="M33.500 29s-6-3.600-6-7.300c0-3.700 4.600-4.300 6-1.200c1.400-3.100 6-2.500 6 1.200c0 3.700-6 7.300-6 7.300z" fill="#e5483f"/>',
  machine:'<rect x="5" y="4" width="38" height="40" rx="8" fill="#2b5f9c"/><g fill="#ffbe00"><rect x="10" y="8" width="8" height="5" rx="2.500"/><rect x="20" y="8" width="8" height="5" rx="2.500"/></g><rect x="30" y="8" width="8" height="5" rx="2.500" fill="#1d4475"/><rect x="10" y="17" width="28" height="22" rx="5" fill="#fff"/><path d="M24 18.500q1.500 8 9.500 9.500q-8 1.500-9.500 9.500q-1.500-8-9.500-9.500q8-1.500 9.500-9.500z" fill="#ffbe00"/>'};
 const NAME={garden:"Garden",book:"Book",machine:"Shine"},see=(a,c)=>BOOK||c==="teacher";
 // here = garden, book or machine. o = {demo, again: what a tap on "you are here" does}
 function nav(here,a,c,o={}){if(!o.demo&&(!c||!see(a,c)))return;let old={};try{old=JSON.parse(sessionStorage.getItem("abc-book"))||{}}catch(e){}
  const p=here==="garden"?(a==="fun"?location.pathname+"?home":location.pathname):old.a===a&&old.p||`/${a}/`,keep=()=>{try{sessionStorage.setItem("abc-book",JSON.stringify({a,c,p}))}catch(e){}};if(!o.demo)keep();let n=document.getElementById("nv");if(!n){n=document.createElement("nav");n.id="nv";document.body.append(n);
   const s=document.createElement("style"),ON='body:has(#nv.at-garden):has(.gbox):is(:has(main.homemode),:has(main.restmode),.homepage),body:has(#nv.at-book),body:has(#nv.at-machine):not(:has(main.game))';
   s.textContent=`html{--nv:72px;--vn:calc(var(--vh,1svh) - .72px)}@media(max-height:620px){html{--nv:56px;--vn:calc(var(--vh,1svh) - .56px)}}#nv{display:none}
:is(${ON}){--vh:var(--vn);padding-bottom:var(--nv)!important}body:has(#nv.at-garden):is(:has(main.homemode),:has(main.restmode)){box-sizing:border-box}:is(${ON}) #nv{position:fixed;left:0;right:0;bottom:0;height:var(--nv);z-index:8;display:flex;justify-content:center;gap:8px;padding:6px 10px;background:#fff;box-shadow:0 -3px 14px rgba(43,95,156,.16);box-sizing:border-box}
:is(${ON}) #quiet{bottom:calc(var(--nv) + 20px)}
body.homepage:has(#nv){padding-bottom:0!important}
#nv button{flex:1 1 0;max-width:170px;min-height:0;height:100%;border:0;border-radius:16px;background:#eaf3fb;color:#1e272e;font:800 14px/1 "M PLUS Rounded 1c",system-ui,sans-serif;display:grid;grid-template-rows:minmax(0,1fr) auto;justify-items:center;gap:2px;padding:4px 4px 6px;cursor:pointer}#nv svg{height:100%;width:44px;stroke:none!important;fill:none}#nv .on{background:#ffbe00}
#nv #mb{position:relative;height:calc(100% + 14px);margin-top:-14px;border-radius:20px 20px 16px 16px;box-shadow:0 0 0 3px #fff;transform-origin:100% 100%;transition:transform .2s cubic-bezier(.3,1.5,.5,1),background .2s}#nv #mb svg{width:56px}#nv #mb.open{background:none;box-shadow:none;font-size:0;transform:scale(1.5);grid-template:1fr/1fr;gap:0;padding:0;justify-items:end}#nv #mb.open{pointer-events:none}#nv #mb.open svg{pointer-events:auto;width:auto;height:100%;filter:drop-shadow(0 3px 5px rgba(30,39,46,.4))}#nv #mb:is(.open,.full) svg path{display:none}#nv #mb.near{transform:scale(1.95)}#nv #mb.full{animation:mfull .5s}#nv #mb.no{animation:mno .4s}@keyframes mfull{40%{transform:scale(1.55,1.2)}}@keyframes mno{25%,75%{transform:translateX(-7px)}50%{transform:translateX(7px)}}
.held{position:fixed;z-index:30;pointer-events:none;object-fit:contain;filter:drop-shadow(0 8px 8px rgba(30,39,46,.35))}@media(max-height:620px){#nv button{grid-template:1fr/auto auto;align-items:center;justify-content:center;gap:6px;padding:4px;font-size:13px}#nv svg{width:32px}}`;document.head.append(s)}
  n.className="at-"+here;n.setAttribute("aria-label","Places");n.innerHTML=Object.keys(PIC).map(k=>`<button type="button" id="${{garden:"gn",book:"bk",machine:"mb"}[k]}"${k===here?' class="on" aria-current="page"':""}><svg viewBox="0 0 48 48" aria-hidden="true">${PIC[k]}</svg>${NAME[k]}</button>`).join("");
  const go=k=>{if(k===here)return o.again&&o.again();if("speechSynthesis"in window)speechSynthesis.cancel();if(o.demo)return location.href=k==="garden"?"/tester/":`/${k}/?demo`;keep();
   if(k==="garden"){try{if(a==="fun")localStorage.setItem("funNow",JSON.stringify({c,t:Date.now()}));else sessionStorage.setItem("abc-go",c)}catch(e){}return location.href=p}location.href=`/${k}/`};
  n.querySelectorAll("button").forEach((b,i)=>b.onclick=()=>go(Object.keys(PIC)[i]));into=k=>{if("speechSynthesis"in window)speechSynthesis.cancel();if(!o.demo)keep();location.href=`/machine/?${o.demo?"demo&":""}k=${k}`}}
 // DRAG A STICKER INTO THE MACHINE (Brian, Dec 28: "I like the idea of the machine being in a corner and you drag and drop the sticker into the box"): the machine is the button in the bottom corner. From the garden, the book and the machine's own list. A tap on the machine still opens it.
 let into=k=>{location.href="/machine/?k="+k};const box=()=>{const b=document.getElementById("mb");return b&&b.offsetWidth?b:null};
 // Can this sticker still be made shiny?
 const canShine=(G,k)=>k[0]==="i"?+k.slice(1)<G.seen&&!(G.sh||[]).includes(k):!!(k[0]==="e"&&G.sp&&G.sp[k]&&G.sp[k].r&&G.sp[k].s);
 // A copy of the sticker under the finger. r = where it was. end() says if it went in.
 function hold(src,r,x0,y0){const b=box();if(!b)return null;const i=new Image(),w=Math.max(r.width,56),h=Math.max(r.height,56);i.src=src;i.alt="";i.className="held";i.style.cssText=`left:${r.left+(r.width-w)/2}px;top:${r.top+(r.height-h)/2}px;width:${w}px;height:${h}px`;document.body.append(i);b.classList.add("open");let dx=0,dy=0;
  const near=(x,y)=>{const q=b.parentNode.getBoundingClientRect(),z=b.getBoundingClientRect();return y>q.top-40&&x>z.left-20},fly=(to,ms)=>i.animate([{transform:`translate(${dx}px,${dy}px) scale(1.12)`},{transform:to}],{duration:ms,easing:"ease-in",fill:"forwards"}).finished.catch(()=>{});
  return {el:i,to(x,y){dx=x-x0;dy=y-y0;i.style.transform=`translate(${dx}px,${dy}px) scale(1.12)`;b.classList.toggle("near",near(x,y))},
   async end(x,y,ok){const n=near(x,y);b.classList.remove("open","near");if(n&&ok){const q=b.querySelector("svg").getBoundingClientRect();await fly(`translate(${q.left+q.width/2-r.left-r.width/2}px,${q.top+q.height*.58-r.top-r.height/2}px) scale(${26/Math.max(w,h)})`,240);i.remove();b.classList.add("full");await new Promise(r=>setTimeout(r,420));b.classList.remove("full");return true}
    if(n){b.classList.add("no");setTimeout(()=>b.classList.remove("no"),420)}await fly("translate(0,0)",n?200:160);i.remove();return false}}}
 // The whole drag after the sticker is picked up (book, machine list). it = {k, src, el}. done(k) when it is in the machine.
 function carry(e,it,done){const r=it.el.getBoundingClientRect(),H=hold(it.src,r,e.clientX,e.clientY);if(!H)return false;it.el.style.opacity=.25;let x=e.clientX,y=e.clientY;H.to(x,y);const id=e.pointerId,A=(f,g)=>["pointermove","pointerup","pointercancel"].forEach(t=>window[f](t,g,true)),on=async v=>{if(v.pointerId!==id)return;if(v.type==="pointermove"){x=v.clientX;y=v.clientY;return H.to(x,y)}A("removeEventListener",on);addEventListener("click",stop,true);setTimeout(()=>removeEventListener("click",stop,true),60);
   if(await H.end(x,y,v.type==="pointerup"))done(it.k);else it.el.style.opacity=""},stop=c=>{c.stopPropagation();c.preventDefault()};A("addEventListener",on);return true}
 // Show how, without words: a pale copy of the sticker glides into the machine again and again, until the kid touches something.
 async function hint(el,src){let on=true;const off=()=>on=false;addEventListener("pointerdown",off,{once:true,capture:true});await new Promise(r=>setTimeout(r,500));while(on&&el.isConnected){const b=box();if(!b)return;const r=el.getBoundingClientRect(),q=b.querySelector("svg").getBoundingClientRect(),i=new Image();i.src=src;i.className="held ghost";i.style.cssText=`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;document.body.append(i);b.classList.add("open");
   const t=(k,s)=>`translate(${k*(q.left+q.width/2-r.left-r.width/2)}px,${k*(q.top+q.height*.58-r.top-r.height/2)}px) scale(${s})`,a=i.animate([{transform:t(0,1),opacity:0},{transform:t(0,1.15),opacity:.9,offset:.18},{transform:t(1,.6),opacity:.9,offset:.85},{transform:t(1,.2),opacity:0}],{duration:1900,easing:"ease-in-out"}),x=setInterval(()=>{if(!on||!el.isConnected)a.finish()},60);await a.finished.catch(()=>{});clearInterval(x);i.remove();b.classList.remove("open");if(on)await new Promise(r=>setTimeout(r,700))}}
 // ONE FREE TURN in the shine machine for each unit, on the unit's first sticker (Brian, Dec 28: "like a free upgrade or something every unit"). after:1 = right after the 1st sticker of the unit; after:4 = after the 4th; on:false = no free turn.
 // Used = that sticker is shiny, so nothing more has to be saved. Gives the sticker's key or null.
 const FREE_TURN={on:true,after:1};
 function free(G,a,c){if(!FREE_TURN.on||!see(a,c)||!Themes.on()||!G.seen||G.n>G.seen)return null;const it=Garden.lay(G).it.slice(0,G.seen),p=it[G.seen-1][0],k=it.map((x,i)=>x[0]===p?"i"+i:0).filter(Boolean)[FREE_TURN.after-1];return k&&!(G.sh||[]).includes(k)?k:null}
 const bookBtn=(a,c)=>nav("garden",a,c);
 return {GOAL,EVENTS,nav,free,plain:canShine,hold,carry,hint,into:k=>into(k),bookBtn,note,daily,ART,art,img,list,add,next,why,state,cls,inWeek,tick:(G,mon)=>(G.wk=[mon,inWeek(G,mon)+1])[1]}})();

// Picture cards: every picture gets the same AREA, so a tall cat isn't twice as big as a wide bat (Brian, Dec 28: "cat picture is too big").
// --q = root of width/height, set as the picture loads. 1.31 and 1.22 = the widest and tallest pictures still fit the card.
document.addEventListener("load",e=>{const i=e.target;if(i.matches&&i.matches(".pics img,.gopts img,.quad img"))i.style.setProperty("--q",Math.min(1.31,Math.max(.82,Math.sqrt(i.naturalWidth/i.naturalHeight))))},true);
(()=>{const s=document.createElement("style");s.textContent=`@supports(width:1cqw){.pics button{container-type:size}body .choices.pics img{inset:0;margin:auto;height:100%;width:calc(min(94cqw/1.31,90cqh/1.22)*var(--q,1))}
.gopts.pic button{container-type:inline-size}.gopts.pic img{margin:auto;width:calc(min(100cqw/1.31,68px)*var(--q,1))}
main .quad button{container-type:size}main .quad img{margin:auto;width:calc(min(100cqw/1.31,100cqh/1.22)*var(--q,1))}}`;(document.head||document.documentElement).append(s)})();

// UNIT GARDENS (Brian, Dec 28: "make the sticker background match the unit theme" ... "Yes the stickers should match the unit too").
// Each unit = one place with its own background and one sticker for each homework day, from the unit's words. s5 = Step Unit 5, f8 = Fun Unit 8.
// NEW UNIT: art with themes/cut.py, a line here, then stickers.py. A unit without a line gets one of the old places.
// A sticker keeps its number (i0, i1 ... = the order it was earned); G.log says which day it was for, and that gives its place and picture.
window.Themes=(()=>{
 const LIVE=true; // Brian, Dec 28: "Yes, put them live". false = only the test code
 // V = where the hiding animals stand. L = the stickers, in homework order: [name, picture, wide, high, x, y, 1 = an action: no "Look!"]
 const T={
 s5:{name:"The forest",V:[[110,264],[160,262],[212,260],[196,316],[106,320],[218,206],[152,316],[232,156]],L:[["a crab","crab",66,63,266,322],["a nest","nest",80,54,50,196],["a chick","chick",44,64,46,312],["a hive","hive",72,70,64,112],["an eagle","eagle",100,79,184,98],["a honeybee","honeybee",58,55,292,136],["an opossum","opossum",84,62,146,206],["a tree hollow","tree-hollow",68,98,288,242]]},
 s6:{name:"The rainforest",V:[[70,258],[116,256],[162,258],[208,258],[254,256],[300,258],[24,262],[240,304],[86,122],[168,122],[252,122],[88,304]],L:[["an orangutan","orangutan",62,74,44,206],["a rainforest","rainforest",68,69,44,106],["a reserve","reserve",70,68,294,106],["teach","teach",64,73,210,206,1],["take care of","take-care-of",64,67,294,206,1],["miss","miss",56,69,210,104,1],["take a nap","take-a-nap",80,57,288,322,1],["put out","put-out",58,69,126,106,1],["a log","log",68,47,44,320],["a hut","hut",66,65,126,202],["a nut","nut",32,34,210,320],["a van","van",82,51,136,322]]},
 f8:{name:"The playground",V:[[122,262],[172,264],[224,268],[120,318],[172,320],[226,320],[92,96],[246,102]],L:[["I can blow bubbles","bubbles",80,81,48,186],["I can roll a hoop","hoop",80,79,284,210],["I can bounce a balloon","bounce",46,95,130,200],["I can stack cups","cups",70,88,206,214],["a bird can fly","bird",84,62,166,84],["a fish can swim","fish",66,52,60,250],["I can hop","hop",52,77,292,314],["a spider can crawl","spider",66,56,56,322]]},
 f9:{name:"The picnic",V:[[24,322],[70,318],[312,322],[262,322],[110,182],[172,184],[232,182],[212,108]],L:[["an apple","apple",50,57,40,262],["grapes","grapes",52,62,112,274],["a strawberry","strawberry",44,58,176,268],["a banana","banana",70,68,46,180],["pizza","pizza",68,69,236,272],["cheese","cheese",66,64,300,186],["cookies","cookies",58,50,170,325],["pancakes","pancakes",74,64,296,262]]}};
 let code="",app="step",cur="";const CLASS=/^\/class\//.test(location.pathname),on=()=>!CLASS&&(LIVE||code==="teacher"); // the class book keeps its 6 places
 const im=(k,w,h)=>`<image href="/stickers/t-${k}.webp" x="${-w/2-6}" y="${-h-6}" width="${w+12}" height="${h+12}" preserveAspectRatio="xMidYMax meet"/>`,memo={};
 // {key,name,bg,dark,items:[[name,x,y,drawing,action]]}
 const place=k=>{if(memo[k])return memo[k];const t=T[k],n=+k.slice(1);if(t&&t.L.length)return memo[k]={key:k,name:t.name,vis:t.V,bg:`<image href="/stickers/bg-${k}.webp" width="340" height="330" preserveAspectRatio="none"/>`,items:t.L.map(([a,f,w,h,x,y,v])=>[a,x,y,im(f,w,h),v])};
  const o=(n+1)%6;return memo[k]={key:k,name:Garden.PLACES[o].name,bg:Garden.PLACES[o].bg,dark:o===5,items:Garden.ITEMS.slice(o*8,o*8+8)}};
 const src=s=>{const m=/u(\d+)(?:w(\d+))?d(\d+)$/.exec(s||"");return m&&[(m[2]?"f":"s")+m[1],m[2]?(m[2]-1)*4+ +m[3]-1:m[3]-1]};
 // which place and which sticker each finished day has: {pl:[places],it:[[place,sticker]]}
 function view(G){const L=G.log||{},keys=[],used={},it=[],order=Object.keys(T).filter(k=>k[0]===app[0]&&T[k].L.length),put=(k,j)=>{if(!keys.includes(k)){keys.push(k);used[k]=[]}used[k].push(j);it.push([keys.indexOf(k),j])};
  for(let i=0;i<G.n;i++){const s=src(L["i"+i]);if(s&&s[1]<place(s[0]).items.length&&!(used[s[0]]||[]).includes(s[1])){put(...s);continue}
   // no note about the day (the tester's gardens): the next free sticker
   let n=0,k,j=-1;for(;j<0;n++){k=order[n]||app[0]+(20+n);j=place(k).items.findIndex((_,x)=>!(used[k]||[]).includes(x))}put(k,j)}
  if(cur&&!keys.includes(cur)&&(!keys.length||it.length===G.seen))keys.push(cur);if(!keys.length)keys.push(order[0]||app[0]+"20");
  return {pl:keys.map(place),it}}
 // the place of anything with a day in the log (animals, special stickers): where the kid was then
 const when=(G,k,v)=>{const L=G.log||{},d=L[k]||"",s=src(d);if(s){const p=v.pl.findIndex(x=>x.key===s[0]);if(p>=0)return p}let p=0;v.it.forEach(([q],i)=>{const x=(L["i"+i]||"").slice(0,10);if(!x||!d||x<=d.slice(0,10))p=q});return p};
 return {T,on,view,when,place,set:(a,c,u)=>{app=a||"step";code=c||"";cur=u||""}}})();
