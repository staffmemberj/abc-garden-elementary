// The microphone, the same way as in the class pages: the recording is only a variable here. Never saved, never sent, never scored. Only "was there a voice?".
// Mic.hear(ms, level => {}) -> {heard, play()}; it throws when there is no microphone.
window.Mic=(()=>{
 const wait=ms=>new Promise(r=>setTimeout(r,ms)),SET={echoCancellation:false,noiseSuppression:false,autoGainControl:false}; // all off = Android stays in normal sound, not call mode
 let AC,stop=null;const ctx=()=>AC=AC||new (window.AudioContext||window.webkitAudioContext)(),session=t=>{try{if(navigator.audioSession)navigator.audioSession.type=t}catch(e){}};
 async function playBuf(buf,from=0,gain=1,to=buf.duration){const c=ctx();await Promise.race([c.resume(),wait(400)]);await new Promise(r=>{const s=c.createBufferSource(),g=c.createGain();s.buffer=buf;g.gain.value=gain;s.connect(g).connect(c.destination);s.onended=r;s.start(0,from,to-from);setTimeout(r,(to-from)*1000+500)})}
 // Phones change their sound path when the mic closes. Close our sound, wait, open it and play silence, so the next sound isn't cut.
 async function reopen(){const c=ctx();await Promise.race([c.suspend().catch(()=>{}),wait(300)]);await wait(500);await playBuf(c.createBuffer(1,Math.round(c.sampleRate*.35),c.sampleRate))}
 function listenFor(buf){const x=buf.getChannelData(0),n=Math.round(buf.sampleRate*.03),v=[];for(let i=0;i+n<=x.length;i+=n){let t=0;for(let j=i;j<i+n;j++)t+=x[j]*x[j];v.push(Math.sqrt(t/n))}
  const top=Math.max(0,...v),floor=[...v].sort((a,b)=>a-b)[Math.floor(v.length*.2)]||0,first=v.findIndex(a=>a>top*.25);let last=v.length-1,peak=0;while(last>0&&v[last]<top*.12)last--;for(const a of x)peak=Math.max(peak,Math.abs(a));
  return {heard:top>.006&&top>floor*2.2,from:Math.max(0,first*.03-.15),gain:Math.min(12,.85/(peak||1)),to:Math.min(buf.duration,last*.03+.35)}}
 async function hear(ms,level){let stream,on=true;const c=ctx();c.resume();
  try{if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw Error("none");session("play-and-record");stream=await navigator.mediaDevices.getUserMedia({audio:SET});
   try{const a=c.createAnalyser(),d=new Uint8Array(a.fftSize=512);c.createMediaStreamSource(stream).connect(a);const f=()=>{if(!on)return;a.getByteTimeDomainData(d);let t=0;for(const x of d)t+=(x-128)**2;level(Math.min(1,Math.sqrt(t/d.length)/22));setTimeout(f,60)};f()}catch(e){}
   const mr=new MediaRecorder(stream),parts=[];mr.ondataavailable=e=>{if(e.data.size)parts.push(e.data)};const end=new Promise(r=>mr.onstop=r);mr.start();await Promise.race([wait(ms),new Promise(r=>stop=r)]);stop=null;if(mr.state!=="inactive")mr.stop();await end;on=false;stream.getTracks().forEach(t=>t.stop());session("playback");
   const buf=await new Blob(parts,{type:mr.mimeType}).arrayBuffer().then(b=>c.decodeAudioData(b));if(!buf.getChannelData(0).some(a=>Math.abs(a)>.0002))throw Error("dead microphone");
   const v=listenFor(buf);return {heard:v.heard,play:()=>playBuf(buf,v.from,v.gain,Math.max(v.from+.2,v.to)),reopen}
  }finally{on=false;if(stream)stream.getTracks().forEach(t=>t.stop());session("playback")}}
 return {hear,stop:()=>stop&&stop()}})();
