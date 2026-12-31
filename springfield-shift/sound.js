'use strict';
// Every voice in the mixer is an audio clip stored in sounds/. When a clip is
// missing from the server, a replacement is performed in code, so the game is
// never silent. A recording that is present always wins.
const SoundStage=(()=>{
 const rate=32000,beat=60/96
 const hz=n=>440*2**((n-69)/12)
 function stage(seconds){
  const Offline=window.OfflineAudioContext||window.webkitOfflineAudioContext
  const c=new Offline(2,Math.ceil(rate*seconds),rate),out=c.createDynamicsCompressor(),level=c.createGain()
  out.threshold.value=-15;out.ratio.value=3.2;out.attack.value=.006;out.release.value=.18
  level.gain.value=.86;level.connect(out);out.connect(c.destination)
  const noise=c.createBuffer(1,rate,rate),d=noise.getChannelData(0)
  let seed=7557
  for(let i=0;i<d.length;i++){seed=Math.imul(seed,1664525)+1013904223|0;d[i]=seed/2147483648}
  // Notes stop before the end of the buffer so sections join without a click.
  function voice(type,freq,at,len,vol,{attack=.006,cut=0,fall=0,pan=0,detune=0,to=level}={}){
   if(at>=seconds-.02)return
   const end=Math.min(seconds-.012,at+len),o=c.createOscillator(),g=c.createGain()
   o.type=type;o.frequency.setValueAtTime(freq,at);o.detune.value=detune
   if(fall)o.frequency.exponentialRampToValueAtTime(fall,at+len*.6)
   g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(vol,Math.min(end-.004,at+attack))
   g.gain.exponentialRampToValueAtTime(.0004,end)
   let node=o
   if(cut){const f=c.createBiquadFilter();f.type='lowpass';f.frequency.setValueAtTime(cut,at);f.frequency.exponentialRampToValueAtTime(Math.max(220,cut*.4),end);f.Q.value=.8;node.connect(f);node=f}
   node.connect(g);node=g
   if(pan&&c.createStereoPanner){const q=c.createStereoPanner();q.pan.value=pan;g.connect(q);node=q}
   node.connect(to);o.start(at);o.stop(end)
  }
  function hiss(at,len,vol,freq,type='highpass',q=.7){
   if(at>=seconds-.02)return
   const n=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),end=Math.min(seconds-.005,at+len)
   n.buffer=noise;n.loop=true;f.type=type;f.frequency.value=freq;f.Q.value=q
   g.gain.setValueAtTime(vol,at);g.gain.exponentialRampToValueAtTime(.0004,end)
   n.connect(f);f.connect(g);g.connect(level);n.start(at,(at*.37)%1);n.stop(end)
  }
  return {c,voice,hiss,level,noise}
 }
 // An original road tune at 96 BPM in D: warm chords, a picked guitar line, an
 // easy backbeat. Twenty eight-bar sections build, rest and return.
 const chords={D:[50,57,62,66,69],G:[43,55,59,62,67],Bm:[47,54,59,62,66],A:[45,57,61,64,69],Em:[40,55,59,64,67]}
 const progress=['D D G G Bm Bm A A','D G D A Bm G D A','G G D D Em Em A A','Bm G D A Bm G A A'].map(x=>x.split(' '))
 const licks=[[0,7,12,14,12,9,7,4],[12,9,7,9,4,7,2,0],[7,9,12,7,14,12,9,7],[4,7,9,12,9,7,4,2]]
 function song(section,bars=8,finale=false){
  const length=bars*4*beat,{c,voice,hiss,level}=stage(length)
  const echo=c.createDelay(1),back=c.createGain(),wet=c.createGain()
  echo.delayTime.value=beat*.75;back.gain.value=.27;wet.gain.value=.3
  echo.connect(back);back.connect(echo);echo.connect(wet);wet.connect(level)
  const guitar=c.createGain();guitar.connect(level);guitar.connect(echo)
  const form=section%5,quiet=finale||form===0&&section>0||form===4,full=!quiet&&form>1
  const changes=progress[finale?0:section%4]
  for(let b=0;b<bars;b++){
   const chord=chords[changes[b%8]],t=b*4*beat,last=b===bars-1
   for(const [i,n] of chord.slice(1).entries())for(const side of [-1,1])
    voice('sawtooth',hz(n),t,4.15*beat,.021,{attack:.24,cut:finale?900:1250,pan:side*(.25+i*.12),detune:side*6})
   for(const [at,len,up] of quiet?[[0,3.4,0]]:[[0,1.4,0],[1.5,.45,0],[2,1.2,0],[3.5,.45,b%2?7:0]])
    voice('triangle',hz(chord[0]-(chord[0]>47?12:0)+up),t+at*beat,len*beat,.27,{attack:.012,cut:620})
   // Picked eighths across the chord, a melody over every second pair of bars.
   for(let i=0;i<8;i++){
    const n=chord[1+[0,2,1,3,2,3,1,2][i]]+(i%4===3&&full?12:0)
    voice('triangle',hz(n),t+i*beat/2+(i%2?.018:0),.62,.074+(i%2?0:.02),{cut:2600,pan:i%2?.34:-.28,to:guitar})
    voice('sawtooth',hz(n),t+i*beat/2+(i%2?.018:0),.24,.018,{cut:3200,pan:i%2?.34:-.28,to:guitar})
   }
   if(!finale&&(b%4>1||full)){
    const lick=licks[(section+b)%4]
    for(let i=0;i<8;i+=(b%2?1:2))if((i*5+section+b)%7<5)
     voice('square',hz(74+lick[i]-(lick[i]===4&&changes[b%8]==='Em'?2:0)),t+i*beat/2,beat*(b%2?.62:1.1),.031,{attack:.02,cut:2100,pan:.1,to:guitar})
   }
   if(!finale&&!(quiet&&b<4)){
    for(const at of full?[0,1.5,2,3.75]:[0,2])voice('sine',118,t+at*beat,.27,.62,{attack:.002,fall:44})
    for(const at of [1,3]){hiss(t+at*beat,.17,.2,1700);voice('triangle',192,t+at*beat,.11,.15,{fall:130})}
    for(let i=0;i<8;i++)hiss(t+i*beat/2+(i%2?.018:0),i%2?.045:.03,full?.075:.045,7600)
    if(last)for(let i=0;i<4;i++)hiss(t+(3+i/4)*beat,.1,.07+i*.035,1500)
   }
   if(b===0&&!quiet)hiss(t,1.5,.09,5200)
   if(finale&&last)for(const [i,n] of [62,66,69,74,78].entries())voice('triangle',hz(n),t+i*.09,3.4,.09,{cut:2800,to:guitar})
  }
  return c.startRendering()
 }
 function steady(seconds,draw){const s=stage(seconds);draw(s);return s.c.startRendering()}
 // Seamless beds are drawn as samples: whole cycles only, noise folded on itself.
 function bed(seconds,draw){
  const n=Math.round(rate*seconds),fade=Math.round(rate*.25),raw=new Float32Array(n+fade),mem={a:0,b:0}
  let seed=4177;const noise=()=>((seed=Math.imul(seed,1664525)+1013904223|0)/2147483648)
  for(let i=0;i<n+fade;i++)raw[i]=draw(i/rate,noise,mem)
  for(let i=0;i<fade;i++){const u=i/fade;raw[i]=raw[i]*Math.sqrt(u)+raw[n+i]*Math.sqrt(1-u)}
  const buffer=new AudioBuffer({length:n,numberOfChannels:1,sampleRate:rate});buffer.copyToChannel(raw.subarray(0,n),0)
  return Promise.resolve(buffer)
 }
 const lowpass=(k,name='a')=>(noise,mem)=>mem[name]+=(noise()-mem[name])*k
 const soft=lowpass(.035),mid=lowpass(.16,'b')
 const engine=base=>bed(2,(t,n,m)=>{const w=2*Math.PI*base*t;return .34*Math.sin(w)+.2*Math.sin(2*w+.4)+.11*Math.sin(3*w)+.06*Math.sin(5.5*w)+.5*soft(n,m)})
 const knock=(freq,len,vol,tone)=>steady(.6,s=>{s.hiss(0,len,vol,freq,'bandpass',.9);if(tone)s.voice('sine',tone,0,len*1.4,vol,{attack:.002,fall:tone*.55})})
 function make(k){
  if(k==='grant')return song(2,12)
  if(k.startsWith('flight')){const i=+k.slice(6);return i===20?song(20,8,true):song(i)}
  if(k==='low'||k==='idle')return engine(k==='low'?46:34)
  if(k==='ride')return bed(3,(t,n,m)=>1.5*mid(n,m))
  if(k==='street')return bed(6,(t,n,m)=>(1.6+.6*Math.sin(2*Math.PI*t/6))*soft(n,m))
  if(k==='shore')return bed(6,(t,n,m)=>(.8+.55*Math.sin(2*Math.PI*t/3))*mid(n,m))
  if(k==='tick')return knock(3200,.035,.5)
  if(k==='shift'||k==='unlatch')return knock(1700,.07,.7,210)
  if(k==='shut')return knock(480,.2,.9,95)
  if(k==='stamp')return knock(900,.12,.8,130)
  if(/^(tile|sole)\d$/.test(k)){const i=+k.at(-1);return knock((k[0]==='t'?1250:820)+i*90,.075,.6,150+i*9)}
  return null
 }
 return {make}
})()
function Sound(){
 let ctx=null,main=null,buffers={},pending={},looping={},desired={},enabled=true
 const sources='tick unlatch shut sidewalk low ride stamp tile0 tile1 tile2 tile3 street park sole0 sole1 sole2 sole3 idle crowd claps shift'.split(' ')
 function get(k){
   if(!ctx)return
   if(buffers[k])return Promise.resolve(buffers[k])
   return pending[k] ||= fetch('sounds/'+k+'.mp3').then(r=>{if(!r.ok)throw Error('clip');return r.arrayBuffer()}).then(b=>ctx.decodeAudioData(b)).then(s=>buffers[k]=s)
    .catch(()=>SoundStage.make(k)?.then(s=>buffers[k]=s)).catch(()=>{delete pending[k]})
 }
 function wake(on=true){
  enabled=on
  try{
   if(on&&!ctx){
    ctx=new(window.AudioContext||window.webkitAudioContext)();main=ctx.createGain();main.connect(ctx.destination)
    for(let k of sources)get(k)
   }
   if(ctx){if(on)ctx.resume().catch(()=>{});main.gain.setTargetAtTime(on?.85:0,ctx.currentTime,.031)}
  }catch(e){}
 }
 let offsets={}
 function play(buffer,value,rate,looping=false,k=''){
  if(!buffer||!ctx||!enabled)return
  let s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=buffer;s.loop=looping;s.playbackRate.value=rate;g.gain.value=value;s.connect(g);g.connect(main);let offset=looping?(offsets[k]||0):({sole0:.051,sole1:.041,sole2:.101,sole3:.081,tile0:.042,tile1:.042,tile2:.042,tile3:.042,tick:.027}[k]||0);s.start(0,offset);let start=ctx.currentTime-offset
  s.onended=()=>{s.disconnect();g.disconnect()}
  return {s,g,start}
 }
 function fx(k,v=.5,r=1){
  if(!enabled||!ctx)return
  if(buffers[k])play(buffers[k],v,r,false,k)
  else{let a=ctx.currentTime;get(k)?.then(b=>{if(ctx.currentTime-a<.126)play(b,v,r,false,k)})}
 }
 function loop(k,v=0,r=1){
  if(!ctx)return
  if(!enabled)v=0
  if(desired[k]?.[0]===v&&desired[k]?.[1]===r&&looping[k])return
  let now=ctx.currentTime,o=looping[k]
  desired[k]=[v,r]
  if(!o&&v){
   if(!buffers[k]){if(!pending['wait'+k])pending['wait'+k]=get(k)?.then(b=>{delete pending['wait'+k];if(b&&desired[k]?.[0])loop(k,...desired[k])});return}
   looping[k]=o=play(buffers[k],0,r,true,k)
  }
  if(o){
   o.g.gain.setTargetAtTime(v,now,v&&['street','sidewalk','park'].includes(k)?.33:.073);o.s.playbackRate.setTargetAtTime(r,now,.09)
   if(!v){if(['street','sidewalk','park'].includes(k))offsets[k]=(now-o.start)%buffers[k].duration;o.s.stop(now+.34);delete looping[k]}
  }
 }
 function stop(){holdMusic();for(let k of Object.keys(desired))loop(k,0);desired={}}
 function city(area){
  // Long staggered recordings stay in phase across the curbside transition.
  const [tires,voices,birds,stands]=({
   air:[.079,0,.054,0],cab:[.274,.117,0,0],residential:[.12,.034,.17,0],square:[.279,.277,0,0],
   ballpark:[.237,.205,0,.095],downtown:[.331,.185,0,0]
  })[area]
  loop('street',tires);loop('sidewalk',voices);loop('park',birds);loop('crowd',stands)
 }
 function coast(){for(let k of ['low','ride','idle'])loop(k,0)}
 // The soundtrack is the clock. Pausing snapshots the sample position.
 function score(){
   const ready=get('grant')
   let source=null,offset=0,at=0
   function time(){return offset+(source?Math.max(0,ctx.currentTime-at):0)}
   function pause(){
     if(!source)return
     offset=time();source.stop();source.disconnect();source=null
   }
   function start(){
     if(source||!ctx||!buffers.grant||offset>=30)return
     source=ctx.createBufferSource();source.buffer=buffers.grant
     source.connect(main);at=ctx.currentTime+.045
     source.start(at,offset)
   }
   return {ready,time,pause,start}
 }
 // Keep only two adjacent sections in memory. Schedule on the audio clock,
 // independent of animation stalls, drive speed and the 30s Grant camera.
 let current=null,next=null,section=0,position=0,running=false,token=0,ending=false,retryAt=0
 function silence(node,fade=0){
   if(!node)return
   const now=ctx.currentTime
   node.src.onended=null
   if(fade){
     node.g.gain.cancelScheduledValues(now)
     node.g.gain.setTargetAtTime(0,now,fade/4)
   }
   node.src.stop(now+fade)
 }
 function holdMusic(reset=false){
   ++token;running=false
   if(current){
     position=Math.max(0,ctx.currentTime-current.at)
     silence(current,.055);current=null
   }
   silence(next);next=null
   if(reset){section=0;position=0;ending=false}
 }
 async function queue(i,offset,id){
   const k='flight'+i
   const data=await get(k)
   delete pending[k];delete buffers[k]
   if(id!==token||!running)return
   if(!data){retryAt=ctx.currentTime+4;running=false;if(current)holdMusic();return}
   const src=ctx.createBufferSource(),g=ctx.createGain()
   src.buffer=data;src.connect(g);g.connect(main)
   const at=Math.max(ctx.currentTime+.012,current?.end||0)
   const node={src,g,at:at-offset,end:at+data.duration-offset,i}
   g.gain.value=.69
   if(!current){
     g.gain.setValueAtTime(0,at)
     g.gain.linearRampToValueAtTime(.69,at+(ending?.65:.06))
   }
   src.onended=()=>{
     if(id!==token)return
     current=next;next=null;position=0
     if(i===20){position=20;return}
     section=(i+1)%20
     if(current)queue((section+1)%20,0,id)
   }
   src.start(at,offset)
   if(current)next=node
   else{
     current=node;section=i
     if(!ending)queue((i+1)%20,0,id)
   }
 }
 function tourMusic(finale=false){
   if(!enabled||!ctx)return
   if(finale!==ending){
     ++token;silence(current,.82);silence(next);current=next=null
     ending=finale;section=ending?20:0;position=0;running=false
   }
   if(running||ctx.currentTime<retryAt||ending&&position>=20)return
   running=true;queue(section,position,++token)
 }
 // Project the listener onto nearby shoreline segments. Distant flights
 // and dry city blocks never request or play the water sample.
 let banks
 function water(cam,rain){
   if(!ctx||!enabled||typeof BLOCKS==='undefined')return
   if(!banks)banks=BLOCKS.water.map(points=>{
     const x=points.map(p=>p[0]),z=points.map(p=>p[1])
     return {points,x0:Math.min(...x)-36,x1:Math.max(...x)+36,z0:Math.min(...z)-36,z1:Math.max(...z)+36}
   })
   let distance=36
   if(cam.y<36)for(const {points,x0,x1,z0,z1} of banks){
     if(cam.x<x0||cam.x>x1||cam.z<z0||cam.z>z1)continue
     let [x,z]=points.at(-1)
     for(const [u,v] of points){
       const dx=u-x,dz=v-z
       const t=Math.max(0,Math.min(1,((cam.x-x)*dx+(cam.z-z)*dz)/(dx*dx+dz*dz||1)))
       distance=Math.min(distance,Math.hypot(cam.x-x-t*dx,cam.y,cam.z-z-t*dz))
       x=u;z=v
     }
   }
   if(distance<36||desired.shore?.[0])loop('shore',(rain?.052:.09)*(1-distance/36)**2)
 }
 return {fx,wake,loop,stop,city,coast,score,tourMusic,holdMusic,water}
}
