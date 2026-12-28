// Finished days, saved by code word on the reminder sender (never names), so a phone, a new phone and the icon app all know them.
// The garden count g only grows, so the copy with the bigger g wins. Everything still works without the internet.
window.abcSync=(()=>{
 const API=window.ABC_API||"https://abc-reminders-test.staffmemberj.workers.dev",ON=location.hostname==="elementary.abcgarden.jp"||!!window.ABC_API;
 const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
 const D=/^20\d\d-\d\d-\d\d$/,int=x=>Number.isInteger(x)&&x>=0&&x<=400,today=()=>new Date(Date.now()+324e5).toISOString().slice(0,10),us=c=>c.replace(" ","_");
 const garden=(a,c)=>a==="fun"?`fun-garden-${us(c)}`:`step-garden-${us(c)}`;
 function send(app,code,unit,day){
  if(!ON)return;const G=get(garden(app,code),{}),b={app,code,g:G.n||0,vis:G.vis||[],sp:Object.fromEntries(Object.entries(G.sp||{}).map(([k,x])=>[k,x.p]))}; // sp = special things
  if(app==="step"){b.unit=unit;b.st=get(`step-${unit}-${us(code)}`,{})}else b.done=get(`fun-done-${us(code)}`,{});
  b.day=day||(app==="step"?b.st.last:Object.values(b.done).sort().pop());
  if(b.g&&D.test(b.day||""))fetch(API+"/app/done",{method:"POST",body:JSON.stringify(b),keepalive:true}).catch(()=>{}) // offline: load() sends it the next time
 }
 // True when this phone was behind and now has the newer days: the page then opens again.
 async function pull(app,code,unit){
  if(!ON||code==="teacher")return false;let r;
  try{r=await(await fetch(`${API}/app/state?app=${app}&code=${encodeURIComponent(code)}`,{cache:"no-store"})).json()}catch(e){return false}
  const G=get(garden(app,code),{}),g=G.n||0,s=int(r&&r.g)?r.g:0;
  if(s<g){send(app,code,unit);return false}
  if(s===g)return false;
  if(app==="step"){for(const u in r.u||{}){const x=r.u[u];if(!/^u\d{1,2}$/.test(u)||!int(x.n))continue;put(`step-${u}-${us(code)}`,{n:x.n,last:D.test(x.last)?x.last:"",pick:/^[a-z]{1,8}$/.test(x.pick)?x.pick:"",pickDay:D.test(x.pickDay)?x.pickDay:"",...(x.fin?{fin:1}:{})})}}
  else{const d=get(`fun-done-${us(code)}`,{});for(const k in r.done||{})if(/^u\d{1,2}w\d{1,2}d\d$/.test(k)&&D.test(r.done[k]))d[k]=d[k]||r.done[k];put(`fun-done-${us(code)}`,d)}
  const sp={...G.sp},P=/^(g20\d\d-\d\d-\d\d|u\d\d|c\d\d)$/;for(const k in r.sp||{})if(P.test(k)&&int(r.sp[k])&&r.sp[k]<6&&!sp[k])sp[k]={p:r.sp[k],s:1};
  const mon=(d=>{d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7);return d.toISOString().slice(0,10)})(new Date(today())),wk=[mon,(Array.isArray(r.days)?r.days:[]).filter(d=>D.test(d)&&d>=mon).length];
  const vis=[...new Set([...(G.vis||[]),...(Array.isArray(r.vis)?r.vis:[]).filter(x=>/^[a-z ]{1,20}$/.test(x))])];
  put(garden(app,code),{seen:0,vis:[],pos:{},bush:"",done:[],hard:[],...G,n:s,seen:s,vis,sp,...(app==="step"?{wk}:{})});return true
 }
 return {done:(app,code,unit)=>send(app,code,unit,today()),pull}
})();
