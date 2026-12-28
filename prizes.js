// Special garden things, for both apps and the class tablet (Brian, Dec 28: "show off to friends", "something we work on together").
// g = every day of a week, u = a whole unit, c = the class goal. A kid's 1st, 2nd, 3rd ... one of a kind follows the lists below, then the list starts again.
// Saved with the garden: G.sp = {id: {p: place, s: 1 when opened}}. ids: g2027-01-11 (that week), u05 (unit), c01 (class goal 1). Nothing is ever taken away.
window.Prize=(()=>{
 const GOAL=20; // finished days of the whole class together. About 60% of 8 kids x 4 open days a week. The count never goes back.
 const ART={g:["fox","owl","rabbit","turtle","penguin","hedgehog","squirrel"].map(a=>[`a golden ${a}`,"g-"+a,66,68]),
  u:[["a treehouse","treehouse",104,120],["a castle","castle",108,113],["a carousel","carousel",104,118],["a slide","slide",96,87],["a train","train",124,71]],c:[["a fountain","fountain",106,120]]};
 const API=window.ABC_API||"https://abc-reminders-test.staffmemberj.workers.dev",ON=location.hostname==="elementary.abcgarden.jp"||!!window.ABC_API;
 const art=(t,i)=>{const [n,f,w,h]=ART[t][i%ART[t].length];return {type:t,i,t:n,src:`/stickers/${f}.webp`,m:`/stickers/${f}${t==="g"?"":"-b"}.webp`,w,h}};
 const list=G=>{const n={g:0,u:0,c:0};return Object.keys(G.sp||{}).sort().filter(k=>ART[k[0]]).map(k=>({k,...G.sp[k],...art(k[0],n[k[0]]++)}))};
 // one special sticker in a garden picture; all are foil, and light runs over it now and then: the golden animals all over, the unit and class things on the border only (Brian, Dec 28: "All shiny pack stickers should have a foil element somewhere")
 let ids=0;const img=z=>{const a=`x="${-z.w/2-6}" y="${-z.h-6}" width="${z.w+12}" height="${z.h+12}"`,i=`<image href="${z.src}" ${a} preserveAspectRatio="xMidYMax meet"/>`;const m="foil"+ ++ids;
  return `${i}<mask id="${m}"><image href="${z.m}" ${a} preserveAspectRatio="xMidYMax meet"/></mask><linearGradient id="${m}g" x2="1" y2=".35"><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".95"/><stop offset=".7" stop-color="#fff" stop-opacity="0"/></linearGradient><g mask="url(#${m})" class="gfoil"><rect ${a} fill="url(#${m}g)"/></g>`};
 // the emptiest spot of that place, so nothing is covered
 function spot(G,p,z){const its=Garden.ITEMS.slice(p*8,p*8+8).filter(x=>x[2]>190).map((x,j)=>{const q=G.pos["i"+(p*8+j)]||[x[1],x[2]];return [q[0],q[1]-24]}).concat(list(G).filter(x=>x.p===p&&G.pos[x.k]).map(x=>[G.pos[x.k][0],G.pos[x.k][1]-x.h/2]));
  its.push([216,290]); // the bush
  let best=[170,300],b=-1;for(let y=z.h>90?250:215;y<=320;y+=10)for(let x=z.w/2+4;x<=336-z.w/2;x+=10){const m=Math.min(...its.map(q=>Math.hypot(q[0]-x,(q[1]-(y-z.h/2))*1.1)));if(m>b){b=m;best=[Math.round(x),y]}}return best}
 function add(G,k){G.sp=G.sp||{};if(G.sp[k])return false;const p=Garden.placeOf(Math.max(0,G.n-1));G.sp[k]={p};const z=list(G).find(x=>x.k===k);G.pos[k]=spot(G,p,z);return true}
 const next=G=>list(G).find(x=>!x.s);
 const why=z=>z.type==="g"?"You did every day this week!":z.type==="u"?"You finished the unit!":`Your class did ${GOAL*(z.i+1)} days together!`;
 const state=async app=>{const r=await(await fetch(`${API}/app/class?app=${app}`,{cache:"no-store",signal:AbortSignal.timeout?.(6000)})).json(),ok=a=>(Array.isArray(a)?a:[]).filter(x=>Number.isInteger(x)&&x>0).slice(0,40);if(!Number.isInteger(r.n))throw 0;return {n:r.n,g:ok(r.g),u:ok(r.u)}};
 // Goals the class has reached: this kid gets the present too. True = something new.
 async function cls(app,G,save){if(!ON)return false;try{const {n}=await state(app);let y=false;for(let i=1;i<=Math.min(99,Math.floor(n/GOAL));i++)y=add(G,"c"+String(i).padStart(2,"0"))||y;if(y)save();return y}catch(e){return false}}
 // This week's finished Step days: G.wk = [Monday, how many]
 const inWeek=(G,mon)=>G.wk&&G.wk[0]===mon?G.wk[1]:0;
 return {GOAL,ART,art,img,list,add,next,why,state,cls,inWeek,tick:(G,mon)=>(G.wk=[mon,inWeek(G,mon)+1])[1]}})();
