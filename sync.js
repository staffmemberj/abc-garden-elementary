// Finished days, saved by code word on the reminder sender (never names), so a phone, a new phone and the icon app all know them.
// The garden count g only grows, so the copy with the bigger g wins. Everything still works without the internet.
window.abcSync=(()=>{
 const API=window.ABC_API||"https://abc-reminders-test.staffmemberj.workers.dev",ON=location.hostname==="elementary.abcgarden.jp"||!!window.ABC_API;
 const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
 const D=/^20\d\d-\d\d-\d\d$/,int=x=>Number.isInteger(x)&&x>=0&&x<=400,today=()=>new Date(Date.now()+324e5).toISOString().slice(0,10),us=c=>c.replace(" ","_");
 const garden=(a,c)=>a==="fun"?`fun-garden-${us(c)}`:`step-garden-${us(c)}`;
 // Where the stickers sit (Brian, Dec 28: his "Yes" to "so sticker spots and shiny stickers always match on every device"). Animals go by name, because their number can differ between two devices. pt = when something was last moved: the newer device wins.
 const XY=v=>Array.isArray(v)&&v.length===2&&v.every(int),out=G=>Object.fromEntries(Object.entries(G.pos||{}).map(([k,v])=>[k[0]==="v"?"v"+(G.vis||[])[+k.slice(1)]:k,v]).filter(([k,v])=>LK.test(k)&&XY(v))),into=(pos,vis)=>Object.fromEntries(Object.entries(pos).map(([k,v])=>[k[0]==="v"?"v"+vis.indexOf(k.slice(1)):k,v]).filter(([k])=>k!=="v-1"));
 const lastDay=G=>Object.entries(G.log||{}).filter(([k])=>k[0]==="i").map(([,v])=>v.slice(0,10)).sort().pop();
 let tm=0,job=null;const flush=()=>{clearTimeout(tm);const j=job;job=null;j&&send(...j)};addEventListener("pagehide",flush);
 const moved=(app,code)=>{if(code==="teacher")return;job=[app,code,""];clearTimeout(tm);tm=setTimeout(flush,4000)}; // a few seconds after the last move, or when the page closes
 function send(app,code,unit,day){
  if(!ON)return;const G=get(garden(app,code),{}),b={app,code,g:G.n||0,vis:G.vis||[],log:G.log||{},sh:G.sh||[],up:G.up,pos:out(G),pt:G.pt||0,sp:Object.fromEntries(Object.entries(G.sp||{}).map(([k,x])=>[k,x.p]))}; // sp = special things
  if(app==="step"){b.unit=unit;b.st=get(`step-${unit}-${us(code)}`,{})}else b.done=get(`fun-done-${us(code)}`,{});
  b.day=day||(app==="step"?b.st.last:Object.values(b.done).sort().pop())||lastDay(G);
  if(b.g&&D.test(b.day||""))fetch(API+"/app/done",{method:"POST",body:JSON.stringify(b),keepalive:true}).catch(()=>{}) // offline: load() sends it the next time
 }
 // Event stickers that Brian sent (r.ev = {e01: day}, or day + "s" = the shiny one) and, on a new phone, when each sticker was earned. True = something new.
 const LOG=/^20\d\d-\d\d-\d\d(u\d{1,2}(w\d{1,2})?d\d{1,2})?$/,LK=/^(i\d{1,3}|v[a-z ]{1,20}|g20\d\d-\d\d-\d\d|[uce]\d\d)$/;
 function events(G,r){let y=false;for(const k in r.ev||{}){const m=/^(20\d\d-\d\d-\d\d)(s?)$/.exec(r.ev[k]),e=/^e\d\d$/.test(k)&&window.Prize&&Prize.EVENTS[+k.slice(1)-1];if(!m||!e)continue;
   if(Prize.add(G,k,e.day))y=true;else if(!m[2]===!!G.sp[k].r||!m[2]&&G.sp[k].s)continue; // an opened shiny one is never taken away
   if(m[2]){delete G.sp[k].r;delete G.sp[k].s}else G.sp[k].r=1;y=true} // regular, then shiny later = a new pack to open
  return y}
 // True when this phone was behind and now has the newer days: the page then opens again.
 async function pull(app,code,unit){
  if(!ON)return false;let r;
  try{r=await(await fetch(`${API}/app/state?app=${app}&code=${encodeURIComponent(code)}`,{cache:"no-store"})).json()}catch(e){return false}
  const G={n:0,seen:0,pos:{},vis:[],bush:"",done:[],hard:[],...get(garden(app,code),{})},g=G.n||0,s=int(r&&r.g)?r.g:0,ev=events(G,r||{});if(ev)put(garden(app,code),G);
  if(code==="teacher")return ev;
  if(s<g){send(app,code,unit);return ev}
  // shiny stickers, the machine's bar, animals and places: also when both have the same number of days
  const sh=[...new Set([...(G.sh||[]),...(Array.isArray(r.sh)?r.sh:[]).filter(k=>/^(i\d{1,3}|e\d\d)$/.test(k))])],more=sh.length>(G.sh||[]).length,rs=new Set(r.sh||[]);
  const x=r.up||{},c0=G.up&&G.up.c||0,up=int(x.n)&&x.n<6&&int(x.c)&&(x.c>c0||x.c===c0&&more)?{n:x.n,m:int(x.m)&&x.m<6?x.m:0,c:x.c,d:D.test(x.d)?x.d:"",k:/^(i\d{1,3}|e\d\d)$/.test(x.k)?x.k:""}:G.up;
  const vis=[...new Set([...(G.vis||[]),...(Array.isArray(r.vis)?r.vis:[]).filter(x=>/^[a-z ]{1,20}$/.test(x))])],rp=into(Object.fromEntries(Object.entries(r.pos||{}).filter(([k,v])=>LK.test(k)&&XY(v))),vis),rt=Number.isInteger(r.pt)?r.pt:0,lt=G.pt||0,pos=rt>lt?{...G.pos,...rp}:{...rp,...G.pos},pt=Math.max(rt,lt);
  if(s===g){const sp={...G.sp};for(const k of sh)if(sp[k]&&sp[k].r){sp[k]={...sp[k],up:1};delete sp[k].r}
   const N={...G,sh,vis,pos,pt,sp,...(up?{up}:{})},new1=JSON.stringify([sh,vis,pos,up])!==JSON.stringify([G.sh||[],G.vis,G.pos,G.up]);if(new1)put(garden(app,code),N);
   if(lt>rt||(G.sh||[]).some(k=>!rs.has(k))||c0>(int(x.c)?x.c:0))send(app,code,unit); // this device knows more: tell the sender
   return ev||new1}
  if(app==="step"){for(const u in r.u||{}){const x=r.u[u];if(!/^u\d{1,2}$/.test(u)||!int(x.n))continue;put(`step-${u}-${us(code)}`,{n:x.n,last:D.test(x.last)?x.last:"",pick:/^[a-z]{1,8}$/.test(x.pick)?x.pick:"",pickDay:D.test(x.pickDay)?x.pickDay:"",...(x.fin?{fin:1}:{})})}}
  else{const d=get(`fun-done-${us(code)}`,{});for(const k in r.done||{})if(/^u\d{1,2}w\d{1,2}d\d$/.test(k)&&D.test(r.done[k]))d[k]=d[k]||r.done[k];put(`fun-done-${us(code)}`,d)}
  const sp={...G.sp},log={...Object.fromEntries(Object.entries(r.log||{}).filter(([k,v])=>LK.test(k)&&LOG.test(v))),...G.log},P=/^(g20\d\d-\d\d-\d\d|[uce]\d\d)$/;for(const k in r.sp||{})if(P.test(k)&&int(r.sp[k])&&r.sp[k]<6&&!sp[k])sp[k]={p:r.sp[k],s:1};
  for(const k of sh)if(sp[k]){sp[k]={...sp[k],up:1};delete sp[k].r}
  const mon=(d=>{d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7);return d.toISOString().slice(0,10)})(new Date(today())),wk=[mon,(Array.isArray(r.days)?r.days:[]).filter(d=>D.test(d)&&d>=mon).length];
  put(garden(app,code),{seen:0,vis:[],pos:{},bush:"",done:[],hard:[],...G,n:s,seen:s,vis,sp,log,sh,pos,pt,...(up?{up}:{}),...(app==="step"?{wk}:{})});return true
 }
 return {moved,done:(app,code,unit)=>send(app,code,unit,today()),save:(app,code,unit)=>send(app,code,(unit||"").replace(app,"")),pull}
})();
