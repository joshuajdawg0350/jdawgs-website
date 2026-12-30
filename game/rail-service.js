'use strict'
// Centreline, grade and gauge are shared by Grant's deck and the trains.
const grantEnds=[[-945,-2308],[-936,-2304],[-264,-2367],[-265,-2362]].map(([u,v])=>{
 const x=u+517.8,z=v+2343.05,C=Math.cos(.081),S=Math.sin(.081)
 return [x*C-z*S,z*C+x*S]
})
function grantStation(x,side){
 const [end,offset]=grantEnds[(x>0?2:0)+(side>0?1:0)]
 const t=Math.min(1,Math.max(0,(Math.abs(x)-175)/55)),f=t*t*(3-2*t)
 const z=2.5*side+(offset-2.5*side)*Math.min(1,x/end)*f
 const y=5.2-f*5.155
 return {x,z,y,bed:y-(.245-.202*f),gauge:.718+.032*f}
}
function grantStations(side){
 const start=grantEnds[side>0?1:0][0],end=grantEnds[side>0?3:2][0]
 const xs=[start]
 for(let x=-230-Math.floor((-233-start)/7)*7;x<=-230;x+=7)xs.push(x)
 for(let i=-32;i<=32;i++)xs.push(i*7)
 for(let x=230;x<end-3;x+=7)xs.push(x)
 xs.push(end)
 return xs.map(x=>grantStation(x,side))
}
// Two short switch leads connect the map fragments to the double track.
const turnouts=[[[-1426,-2267],[-1120,-2288]],[[-945,-2308],[-965,-2305],[-986,-2300],[-1011,-2292],[-1069,-2281]]]
function railwayPath(dir){
 const p=[],C=Math.cos(.081),S=Math.sin(.081)
 let origin
 function add([x,z,y=.045]){
  const q=p.at(-1),d=q?Math.hypot(x-q.x,z-q.z,y-q.y):0
  if(!q||d>.002)p.push({x,z,y,s:q?q.s+d:0})
 }
 function line(id,reverse=false){
  const data=BLOCKS.rails[id]
  for(let i=0;i<data.length;i++)add(data[reverse?data.length-i-1:i])
 }
 if(dir>0){
  line(3,true)
  for(const id of [30,29,27,28,57])line(id)
  line(55,true);line(54,true)
  turnouts[0].forEach(add);line(36,true)
 }else for(const id of [10,15,47,48,17,16,18,21])line(id)
 const deck=grantStations(dir)
 if(dir<0)deck.reverse()
 for(const {x,z,y} of deck){
  add([-517.8+x*C+z*S,-2343.05-x*S+z*C,y])
  if(!x)origin=p.at(-1).s
 }
 if(dir>0)for(const id of [24,13,19,20,43,44,14,12,11])line(id,true)
 else{
  turnouts[1].forEach(add)
  BLOCKS.rails[38].slice(0,-2).reverse().forEach(add)
  for(const id of [50,49,40,39,5,4])line(id,true)
  line(6);line(7)
 }
 for(const q of p)q.s-=origin
 // Distance is signed from Grant, increasing in the direction of travel.
 function at(s,out){
  let l=0,h=p.length-1
  while(h-l>1){let k=(l+h)>>1;if(p[k].s<s)l=k;else h=k}
  const a=p[l],b=p[h],t=(s-a.s)/(b.s-a.s)
  return out.set(a.x+t*(b.x-a.x),a.y+t*(b.y-a.y),a.z+t*(b.z-a.z))
 }
 return {at,start:p[0].s,end:p.at(-1).s,points:p,dir}
}
const railLines=[railwayPath(1),railwayPath(-1)]
const railSpeed=9.75
function GrantFreight(T,scene){
 const pool=[],q=new T.Vector3()
 const services=railLines.map((track,i)=>({track,gap:i?3530:3120,phase:i?1240:-740}))
 // One earlier departure for the landmark circuit. Its middle cars pass
 // under Jefferson (802 m east of Grant) halfway through the bridge shot.
 // A fixed timetable keeps the same train in place across camera cuts.
 let earlyHead,encounter
 return (p,time)=>{
  let used=0
  function draw(track,s){
   track.at(s-68,q)
   if((q.x-p.x)**2+(q.z-p.z)**2>(p.air?416:376)**2)return
   if(!pool[used]){const g=makeFreightTrain(T);pool.push(g);scene.add(g)}
   const group=pool[used++]
   group.visible=true
   group.userData.follow(track,s)
  }
  // Prefer the near track. Replays can leave a previous train within
  // sight, so use the opposite track when the first is still occupied.
  if(p.freight&&p.freight!==encounter){
   encounter=p.freight
   const clear=svc=>{
    const head=railSpeed*time+svc.phase
    return Math.abs(head-svc.gap*Math.round(head/svc.gap))>530
   }
   const available=services.find(s=>s.track.dir===encounter.dir&&clear(s))||services.find(clear)
   if(available)available.phase=encounter.lead-railSpeed*time
  }
  for(const svc of services){
   const {track,gap}=svc,dir=track.dir
   // Dedicated follow uses zero phase and stays with just the westbound train.
   if(p.air&&p.railTime!==undefined&&p.westPhase===0){
    if(dir===-1)draw(track,p.railTime*railSpeed)
    continue
   }
   if(p.railTime!==undefined)svc.phase=(p.railTime-time)*railSpeed+(dir===1?11:p.westPhase)
   const lead=time*railSpeed+svc.phase
   // Always advance along the whole corridor. Camera range affects drawing only.
   const first=lead+Math.ceil((track.start-lead)/gap)*gap
   for(let s=first;s<track.end+136;s+=gap)draw(track,s)
   if(dir===1&&p.air&&!p.touring&&p.westPhase&&p.railTime!==undefined){
    if(earlyHead===undefined){
     const stops=airCircuit.positions
     const grant=stops.find(a=>a.index===1),bridge=stops.find(a=>a.index===11)
     earlyHead=802+68-(bridge.start+bridge.hold/2-grant.start)*railSpeed
    }
    const s=p.railTime*railSpeed+earlyHead
    if(s>=track.start&&s<track.end+136)draw(track,s)
   }
  }
  for(let i=used;i<pool.length;i++)pool[i].visible=false
 }
}
// Cache the right of way in the same 144 m cells as the streets. Shrubbery
// is scattered in patches outside the clearance envelope of every track.
function railroadGardens({clearRoad,imprint,lotScene}){
 const places=Streets.grid
 const cells=[]
 for(const block of places.values()){
  if(block.rails.length)cells.push(block)
  block.verge=[]
 }
 function clear(x,z,r,checkBuildings){
  let ok=true
  Streets.nearby(x,z,checkBuildings?118:36,k=>{
   if(!ok)return
   for(const [u,v,l,A] of k.rails){
    const dx=x-u,dz=z-v,c=Math.cos(A),s=Math.sin(A)
    if(Math.abs(dx*c+dz*s)<l/2+r+2.6&&Math.abs(dx*s-dz*c)<r+2.65){ok=false;return}
   }
   if(checkBuildings)for(const [u,v,w,d,a] of k.buildings){
    const dx=x-u,dz=z-v,c=Math.cos(a*.0174533),s=Math.sin(a*.0174533)
    if(Math.abs(dx*c+dz*s)<w/2+r&&Math.abs(dz*c-dx*s)<d/2+r){ok=false;return}
   }
  })
  return ok
 }
 for(const block of cells){
  if(block.canopy)block.canopy=block.canopy.filter(([x,z,h])=>clear(x,z,h*.27,false))
 }
 let seed=24317
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const a=new V(),b=new V(),p=new V()
 for(const track of railLines){
  for(let s=track.start+27;s<track.end-17;s+=11+rnd()*19){
   track.at(s,p);track.at(s-4,a);track.at(s+4,b)
   const A=Math.atan2(b.z-a.z,b.x-a.x),dx=Math.cos(A),dz=Math.sin(A)
   const double=Math.abs(s)<4100&&(track.dir===1||s<422)
   const sides=double?[-1]:[-1,1]
   for(let side of sides){
    if(s> -100&&s<110||rnd()>.84)continue
    const j=double?-side:side
    const offset=j*(p.y>1?9+rnd()*5:4.93+rnd()*6.95)
    const x=p.x-dz*offset,z=p.z+dx*offset
    if(x>1000&&x<1240&&z> -389&&z< -195||x>240&&x<310&&z< -2250)continue
    if(!clearRoad(x,z,5.2)||!clear(x,z,3.56,true)||lotScene.near(x,z,4))continue
    const signal=rnd()<.047&&p.y<.06
    const k=Streets.partition(x,z),h=signal?-1:rnd()<.32?3.5+rnd()*4.2:0
    ;(k.verge||=[]).push([x,z,A,h,j,rnd()])
    imprint(x+1,z-.74,Math.max(7,h*1.2),h>0?194:117)
   }
  }
 }
}

