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
 function spot(G,p,z){const its=Garden.ITEMS.slice(p*8,p*8+8).filter(x=>x[2]>190).map((x,j)=>{const q=G.pos["i"+(p*8+j)]||[x[1],x[2]];return [q[0],q[1]-24]}).concat(list(G).filter(x=>x.p===p&&G.pos[x.k]).map(x=>[G.pos[x.k][0],G.pos[x.k][1]-x.h/2]));
  its.push([216,290]); // the bush
  let best=[170,300],b=-1;for(let y=z.h>90?250:215;y<=320;y+=10)for(let x=z.w/2+4;x<=336-z.w/2;x+=10){const m=Math.min(...its.map(q=>Math.hypot(q[0]-x,(q[1]-(y-z.h/2))*1.1)));if(m>b){b=m;best=[Math.round(x),y]}}return best}
 // G.log = when and for what each sticker was earned, for the sticker book: {i0: "2027-01-06u05d1", gfox..}. Written once, never changed.
 const jst=()=>new Date(Date.now()+324e5).toISOString().slice(0,10),note=(G,k,src,day)=>{G.log=G.log||{};G.log[k]=G.log[k]||(day||jst())+(src||"")};
 const daily=(G,src,pal)=>{note(G,"i"+(G.n-1),src);if(pal)note(G,"v"+pal,src)}; // one finished day: its sticker, and the animal that was hiding
 function add(G,k,day){G.sp=G.sp||{};if(G.sp[k])return false;note(G,k,"",day);const p=Garden.placeOf(Math.max(0,G.n-1));G.sp[k]={p};const z=list(G).find(x=>x.k===k);G.pos[k]=spot(G,p,z);return true}
 const next=G=>list(G).find(x=>!x.s);
 const why=z=>z.type==="e"?z.r||z.up?`You came to ${EVENTS[z.i].name}!`:`You spoke English at ${EVENTS[z.i].name}!`:z.type==="g"?"You did every day this week!":z.type==="u"?"You finished the unit!":`Your class did ${GOAL*(z.i+1)} days together!`;
 const state=async app=>{const r=await(await fetch(`${API}/app/class?app=${app}`,{cache:"no-store",signal:AbortSignal.timeout?.(6000)})).json(),ok=a=>(Array.isArray(a)?a:[]).filter(x=>Number.isInteger(x)&&x>0).slice(0,40);if(!Number.isInteger(r.n))throw 0;return {n:r.n,g:ok(r.g),u:ok(r.u)}};
 // Goals the class has reached: this kid gets the present too. True = something new.
 async function cls(app,G,save){if(!ON)return false;try{const {n}=await state(app);let y=false;for(let i=1;i<=Math.min(99,Math.floor(n/GOAL));i++)y=add(G,"c"+String(i).padStart(2,"0"))||y;if(y)save();return y}catch(e){return false}}
 // This week's finished Step days: G.wk = [Monday, how many]
 const inWeek=(G,mon)=>G.wk&&G.wk[0]===mon?G.wk[1]:0;
 // The button that opens the kid's sticker book: in the white strip, only while the garden shows. SAMPLE: only for the test code until Brian says yes (then: BOOK=true).
 const BOOK=false;function bookBtn(a,c){if(!c||!BOOK&&c!=="teacher")return;let b=document.getElementById("bk");if(!b){const h=document.querySelector("header");if(!h)return;b=document.createElement("button");b.id="bk";b.type="button";b.setAttribute("aria-label","My sticker book");b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6.500C10 4.800 7 4.300 3 4.500v13.500c4-.2 7 .3 9 2c2-1.700 5-2.200 9-2V4.500c-4-.2-7 .3-9 2zM12 6.500V20"/></svg>';
  const s=document.createElement("style");s.textContent="#bk{flex:none;width:40px;height:40px;min-height:0;padding:0;margin:0 6px 0 auto;border:0;border-radius:50%;background:#2b5f9c;display:grid;place-items:center;box-shadow:0 2px 0 #1d4475;cursor:pointer}#bk svg{width:24px;height:24px;fill:none;stroke:#fff;stroke-width:2;stroke-linejoin:round;stroke-linecap:round}body:not(:has(.gbox)) #bk{display:none}header:has(#bk) img{margin-right:0}";document.head.append(s);const l=h.querySelector("img");l.after(b)}
  b.onclick=()=>{try{sessionStorage.setItem("abc-book",JSON.stringify({a,c}))}catch(e){}location.href="/book/"}}
 return {GOAL,EVENTS,bookBtn,note,daily,ART,art,img,list,add,next,why,state,cls,inWeek,tick:(G,mon)=>(G.wk=[mon,inWeek(G,mon)+1])[1]}})();

// Picture cards: every picture gets the same AREA, so a tall cat isn't twice as big as a wide bat (Brian, Dec 28: "cat picture is too big").
// --q = root of width/height, set as the picture loads. 1.31 and 1.22 = the widest and tallest pictures still fit the card.
document.addEventListener("load",e=>{const i=e.target;if(i.matches&&i.matches(".pics img,.gopts img,.quad img"))i.style.setProperty("--q",Math.min(1.31,Math.max(.82,Math.sqrt(i.naturalWidth/i.naturalHeight))))},true);
(()=>{const s=document.createElement("style");s.textContent=`@supports(width:1cqw){.pics button{container-type:size}body .choices.pics img{inset:0;margin:auto;height:100%;width:calc(min(94cqw/1.31,90cqh/1.22)*var(--q,1))}
.gopts.pic button{container-type:inline-size}.gopts.pic img{margin:auto;width:calc(min(100cqw/1.31,68px)*var(--q,1))}
main .quad button{container-type:size}main .quad img{margin:auto;width:calc(min(100cqw/1.31,100cqh/1.22)*var(--q,1))}}`;(document.head||document.documentElement).append(s)})();
