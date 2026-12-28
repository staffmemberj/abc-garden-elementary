// How close is the next special sticker, and is today's homework done? For the sticker book (Brian, Dec 28: "trackers in the book so kids can see what they need") and the upgrade machine.
// Goals(app,code,G) -> {g,u,c: {n,of} or {n,of,late:1} = not this week any more, or {got:1} = already got it this week; play: may use the machine; unit: "u6"}
window.Goals=async(app,code,G)=>{
 const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}},c=code.replace(" ","_"),T=code==="teacher",iso=d=>d.toISOString().slice(0,10),today=iso(new Date(Date.now()+324e5)),plus=(s,n)=>iso(new Date(Date.parse(s)+n*864e5));
 const o={g:null,u:null,c:null,play:true,unit:null};let now;try{now=await(await fetch("/now.json",{cache:"no-store"})).json()}catch(e){now={step:[],fun:[]}}
 if(app==="step"){
  const cur=now.step.filter(x=>x.from<=today).pop()||(T?now.step[0]:null);
  if(cur){const s=get(`step-${cur.u}-${c}`,{}),n=s.n||0,wd=(new Date(today).getUTCDay()+6)%7,mon=plus(today,-wd),w=Prize.inWeek(G,mon),did=s.last===today,left=7-wd-(did?1:0);
   o.unit="step"+cur.u;if(n<cur.n)o.u={n,of:cur.n};o.g=G.sp&&G.sp["g"+mon]?{got:1}:{n:w,of:4,...(w+left<4?{late:1}:{})};o.play=T||did||w>=4||n>=cur.n}
 }else{
  const open=now.fun.filter(x=>x.o<=today&&(!x.to||today<x.to)),last=open.at(-1)||(T?now.fun[0]:null),D=get(`fun-done-${c}`,{});
  if(last){const w=last.k.replace(/d\d$/,"d"),u=last.k.replace(/w.*/,"w"),wk=now.fun.filter(x=>x.k.startsWith(w)),un=now.fun.filter(x=>x.k.startsWith(u)),k=L=>L.filter(x=>D[x.k]).length,st=wk[0].o;
   o.unit="fun"+u.slice(0,-1);if(k(un)<un.length)o.u={n:k(un),of:un.length};o.g=G.sp&&G.sp["g"+st]?{got:1}:{n:k(wk),of:wk.length,...(today>=plus(st,7)?{late:1}:{})};o.play=T||open.every(x=>D[x.k])||Object.values(D).includes(today)}
 }
 try{const {n}=await Prize.state(app);o.c={n:n%Prize.GOAL,of:Prize.GOAL}}catch(e){}
 return o};
