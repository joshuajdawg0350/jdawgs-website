'use strict'
// Real time, metres, seconds. Local forward is -Z, matching Van.place and
// Charger.place. Right steering turns clockwise on the north-up street map.
const CityMotor=(()=>{
 const mph=.44704,dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
 const pose=m=>({x:m.x,z:m.z,lift:m.lift,yaw:m.yaw,dx:m.dx,dz:m.dz,halfL:m.halfL})
 function start(r){
  const p=r.pose||driverPosition(r.path,r.s||0),charger=!!(r.path.destination||typeof van!=='undefined'&&van?.charger)
  const m=r.motor={x:p.x,z:p.z,dx:p.dx,dz:p.dz,yaw:Math.atan2(-p.dx,-p.dz),lift:p.lift||0,
   e:p.e,name:p.name,v:r.v||0,limit:p.e?.posted||p.e?.mph||25,steer:0,blink:0,events:[],notice:'',violations:0,
   clock:0,charger,halfW:charger?.94:1.01,halfL:charger?2.47:2.78,wheelbase:charger?3.05:3.24,
   goal:r.path.at(r.path.length),arrived:false,crash:null,signal:null,traffic:null,penalties:{},stops:new Map(),
   distance:0,shift:0,indicator:0,offRoad:false,leadYaw:0,lookDown:0}
  m.safe=pose(m);m.lastSafe=pose(m);m.leftBase=dist(m,m.goal)>42
  r.s=r.s||0
  return step(r,0,{})
 }
 function issue(m,key,reason){
  if(m.helped||m.penalties[key]>m.clock)return
  m.penalties[key]=m.clock+8
  m.events.push({type:'ticket',reason,mph:Math.round(Math.abs(m.v)/mph)})
  m.violations++;m.alert=reason;m.until=m.clock+2.8
 }
 function district(m){
  if(m.block&&dist(m,m.block)<20)return
  const block=m.block={x:m.x,z:m.z,roads:[],stop:[],heads:[],buildings:[]}
  const edges=new Set()
  Streets.nearby(m.x,m.z,235,k=>{
   for(const a of k.roads){
    if(dist(a,m)>175)continue
    block.roads.push(a)
    if(edges.has(a.e))continue
    edges.add(a.e)
    for(const c of a.e.controls||[])if(c.kind==='stop')block.stop.push(c)
   }
   for(const n of k.jct)if(n.signal&&dist(n,m)<163)for(const e of n.arms){
    if(n===e.a&&e.one)continue
    const u=n===e.a?e.ps[1]:e.ps.at(-2),len=dist(n,u)||1
    const half=Math.max(0,...n.arms.filter(o=>o.base!==e.base).map(o=>o.half))||e.half
    block.heads.push({node:n,e,x:n.x,z:n.z,dx:(n.x-u.x)/len,dz:(n.z-u.z)/len,base:e.base,bar:half+3.5})
   }
   for(const b of k.buildings){
    const [x,z,w,d]=b
    if(Math.hypot(x-m.x,z-m.z)<32+Math.hypot(w,d))block.buildings.push(b)
   }
  })
 }
 function pavement(m){
  let best=Infinity,seg=null,side=0,height=0,range=Infinity
  for(const a of m.block.roads){
   const x=m.x-a.x,z=m.z-a.z
   if(Math.abs(x)>a.len/2+38||Math.abs(z)>a.len/2+38)continue
   const along=x*a.dx+z*a.dz,across=z*a.dx-x*a.dz
   const t=sat(along,-a.len/2,a.len/2)
   const h=a.h+a.dy*t/a.len,d=Math.hypot(across,along-t)
   const diff=Math.abs(h-m.lift)
   // Select the same carriageway under a bridge, not the crossing above it.
   if(diff>2.1)continue
   const score=d+diff*2+1.7*(1-Math.abs(m.dx*a.dx+m.dz*a.dz))-(a.e===m.e?.45:0)
   if(score<best){best=score;seg=a;side=across;height=h;range=d}
  }
  m.seg=seg;m.range=range;m.side=side
  m.offRoad=!seg||range>seg.e.half+1.1
  if(seg){m.e=seg.e;m.name=seg.e.name}
  m.limit=m.offRoad?10:m.e.posted||m.e.mph||25
  // Lawns sit a little below the street. Ease down onto them and back up.
  const paved=range<=(seg?.e.half||0)+2
  m.lift=paved?(m.lift<height?Math.min(height,m.lift+.02):height):Math.max(-.085,m.lift-(m.lift>.05?.035:.006))
  if(Math.abs(m.x+396)<7&&Math.abs(m.z+2183)<7)m.lift=.094
 }
 // Project onto the current stretch first. A round trip often traverses the
 // same street twice, so the Euclidean nearest point alone jumps chapters.
 function route(r,m){
  const path=r.path,points=path.points
  let best=Infinity,s=r.s,away=Infinity
  function test(i){
   const a=points[i-1],b=points[i],dx=b.x-a.x,dz=b.z-a.z
   const t=sat(((m.x-a.x)*dx+(m.z-a.z)*dz)/(dx*dx+dz*dz))
   const d=Math.hypot(a.x+t*dx-m.x,a.z+t*dz-m.z)
   const u=mix(a.s,b.s,t),penalty=Math.max(0,-(dx*m.dx+dz*m.dz)/(b.s-a.s))*6
   const score=d+penalty+Math.min(5,Math.abs(u-r.s)*.015)
   if(score<best){best=score;s=u;away=d}
  }
  const lo=path.find(Math.max(0,r.s-85)),hi=path.find(Math.min(path.length,r.s+85))
  for(let i=lo;i<=hi;i++)test(i)
  if(away>18)for(let i=1;i<points.length;i++)if(i<lo||i>hi)test(i)
  if(s<r.s-.01)r.crossIndex=0
  if(away<30)r.s=s
  m.routeGap=away
  m.toGoal=dist(m,m.goal)
  if(m.toGoal>42)m.leftBase=true
  if(m.toGoal<(m.charger?6:5)&&(!m.charger||m.leftBase)&&Math.abs(m.v)<.32&&!m.crash){
   m.arrived=true;r.s=path.length;m.v=0
  }
 }
 // Separating axis test for the two road-aligned vehicle footprints.
 function hitBox(m,o){
  if(!o||Math.abs((o.lift||0)-m.lift)>2.2)return false
  const X=o.x-m.x,Z=o.z-m.z,l=(o.d||4.5)/2,w=(o.w||1.86)/2
  if(Math.abs(X)>m.halfL+w+l||Math.abs(Z)>m.halfL+w+l)return false
  const a=sin(o.yaw||0),b=cos(o.yaw||0),c=Math.abs(m.dx*a+m.dz*b),s=Math.abs(m.dx*b-m.dz*a)
  return Math.abs(X*m.dx+Z*m.dz)<m.halfL+l*c+w*s&&Math.abs(X*m.dz-Z*m.dx)<m.halfW+l*s+w*c&&
    Math.abs(X*a+Z*b)<l+m.halfL*c+m.halfW*s&&Math.abs(X*b-Z*a)<w+m.halfL*s+m.halfW*c
 }
 // Parcel outlines use decimetres relative to the mapped centre. Clip each
 // wall segment in car-local space to retain recessed doors and courtyards.
 function building(m,[x,z,w,d,deg,lv,kind,dm,ring]){
  if(Math.hypot(x-m.x,z-m.z)>Math.hypot(w,d)+4||m.lift>dm*.1+.2)return false
  if(!ring?.length)return hitBox(m,{x,z,w,d,yaw:-deg*PI/180})
  let inside=false,px,pz
  for(let i=-2;i<ring.length;i+=2){
   const j=i<0?ring.length-2:i,X=x+.1*ring[j]-m.x,Z=z+.1*ring[j+1]-m.z
   const u=X*m.dx+Z*m.dz,v=X*m.dz-Z*m.dx
   if(i>=0){
    if((pz>0)!==(v>0)&&px+(u-px)*pz/(pz-v)>0)inside=!inside
    const du=u-px,dv=v-pz
    if(Math.abs(du)<1e-8&&Math.abs(px)>m.halfL||Math.abs(dv)<1e-8&&Math.abs(pz)>m.halfW){px=u;pz=v;continue}
    const t=du?(-m.halfL-px)/du:0,j=du?(m.halfL-px)/du:1
    const a=dv?(-m.halfW-pz)/dv:0,b=dv?(m.halfW-pz)/dv:1
    if(Math.max(0,Math.min(t,j),Math.min(a,b))<=Math.min(1,Math.max(t,j),Math.max(a,b)))return true
   }
   px=u;pz=v
  }
  return inside
 }
 // Trunks, posts and fence panels against the car's own outline.
 function obstacle(m){
  for(const o of m.solids||[]){
   if(m.within?.has(o))continue
   m.touched=o
   if(o.x2===undefined){
    const X=o.x-m.x,Z=o.z-m.z,u=Math.abs(X*m.dx+Z*m.dz)-m.halfL,v=Math.abs(X*m.dz-Z*m.dx)-m.halfW
    if(Math.hypot(Math.max(0,u),Math.max(0,v))<o.r)return o.kind
   }else{
    // Clip the panel to the car-local rectangle.
    let a=0,b=1
    const U=(o.x-m.x)*m.dx+(o.z-m.z)*m.dz,V=(o.x-m.x)*m.dz-(o.z-m.z)*m.dx
    const du=(o.x2-m.x)*m.dx+(o.z2-m.z)*m.dz-U,dv=(o.x2-m.x)*m.dz-(o.z2-m.z)*m.dx-V
    let miss=false
    for(const [p,d,h] of [[U,du,m.halfL+o.r],[V,dv,m.halfW+o.r]]){
     if(Math.abs(d)<1e-6){if(Math.abs(p)>h)miss=true;continue}
     const s=(-h-p)/d,t=(h-p)/d
     a=Math.max(a,Math.min(s,t));b=Math.min(b,Math.max(s,t))
    }
    if(!miss&&a<=b)return o.kind
   }
  }
  return null
 }
 // Is this spot inside a house? Used to keep the camera out of them.
 function indoors(m,x,z){
  for(const b of m.block?.buildings||[]){
   const [bx,bz,w,d,deg,,,dm,ring]=b
   if(Math.hypot(x-bx,z-bz)>Math.hypot(w,d)||m.lift>dm*.1)continue
   if(!ring?.length){
    const a=deg*PI/180,c=cos(a),s=sin(a),X=x-bx,Z=z-bz
    if(Math.abs(X*c+Z*s)<w/2+.3&&Math.abs(Z*c-X*s)<d/2+.3)return true
    continue
   }
   let inside=false
   for(let i=0,j=ring.length-2;i<ring.length;j=i,i+=2){
    const u=bx+.1*ring[i],v=bz+.1*ring[i+1],U=bx+.1*ring[j],W=bz+.1*ring[j+1]
    if((v>z)!==(W>z)&&x<(U-u)*(z-v)/(W-v)+u)inside=!inside
   }
   if(inside)return true
  }
  return false
 }
 function collision(m){
  if(hitBox(m,m.traffic))return 'Traffic collision'
  for(const c of m.cars)if(hitBox(m,c))return 'Parked car'
  for(const b of m.block.buildings)if(building(m,b))return 'Building collision'
  for(const o of m.walls)if(hitBox(m,o))return 'Building collision'
  // Easy Drive keeps its own lane. Off the pavement everything standing counts.
  if(!m.easy&&(m.offRoad||m.range>(m.seg?.e.half||0)-.6)){
   const hit=obstacle(m)
   if(hit)return hit
  }
  if(m.offRoad&&world?.wet?.(m.x+m.dx*m.halfL*Math.sign(m.v||1),m.z+m.dz*m.halfL*Math.sign(m.v||1)))return 'Water'
  if(m.charger&&Math.abs(m.x+397)<8&&Math.abs(m.z+2183)<13){
   if(hitBox(m,{x:-397.58,z:-2183.32,w:2.08,d:5.55})||
     hitBox(m,{x:-397.1,z:m.goal.z< -2183?-2178.99:-2187.45,yaw:-PI/2,w:1.88,d:4.93}))return 'Parked car'
   if(hitBox(m,{x:-411,z:-2183,w:18,d:33}))return 'Building collision'
  }
  return null
 }
 // Approach distances are measured from the front bumper to the paint.
 function ahead(m,c,sign=1){return ((c.x-m.x)*c.dx+(c.z-m.z)*c.dz)*sign-(c.bar||0)-m.halfL}
 function aligned(m,c,sign=1){
  return (c.dx*m.dx+c.dz*m.dz)*sign>.72&&Math.abs((m.x-c.x)*c.dz-(m.z-c.z)*c.dx)<c.e.half+1
 }
 function intersection(m){
  let light=null,nearest=126
  for(const q of m.block.heads){
   if(Math.abs(m.lift-q.node.lift)>2||!aligned(m,q))continue
   const d=ahead(m,q)
   if(d< -q.bar-6||d>=nearest)continue
   if(m.seg&&m.e.base!==q.e.base&&d>18&&!m.offRoad)continue
   nearest=d;light=q
  }
  if(!light)return null
  if(m.signal?.node===light.node&&m.signal.e===light.e)return m.signal
  const q={...light,arm:throughStreet(light)}
  return q
 }
 function regulate(m,old,h){
  let notice=''
  const mphNow=Math.abs(m.v)/mph
  // Yards, lawns and alleys have no posted limit.
  if(!m.offRoad&&mphNow>m.limit+.9){
   notice='Speed limit '+m.limit+' mph'
   m.over=(m.over||0)+h
   if(m.over>.6)issue(m,'speed','Speeding · '+m.limit+' mph limit')
  }else m.over=0
  if(!m.offRoad&&m.v>1.2&&m.seg){
   const a=m.seg,e=a.e,dot=m.dx*a.dx+m.dz*a.dz
   const junction=[e.a,e.b].some(n=>n.arms.length>=3&&dist(m,n)<Math.max(10,...n.arms.map(o=>o.half+3)))
   const wrong=e.one?dot<-.66:e.lanes>1&&Math.abs(dot)>.78&&m.side*Math.sign(dot)<-.48
   if(wrong&&!junction){
    notice=e.one?'Wrong way · one-way street':'Keep right · opposing lane'
    m.wrong=(m.wrong||0)+h
    if(m.wrong>.72)issue(m,'wrong',notice)
   }else m.wrong=0
  }else m.wrong=0
  const q=m.signal=intersection(m)
  if(q){
   const d=q.distance=ahead(m,q)
   const phase=(m.clock+q.node.i%30+(Math.abs(q.dx)>Math.abs(q.dz)?15:0))%30
   q.age=phase
   q.color=phase<15?'red':phase<27?'green':phase<29?'amber':'red'
   q.crossColor=phase<12?'green':phase<14?'amber':'red'
   if(q.color==='red'&&d<0&&ahead(old,q)>=0&&m.v>.05)issue(m,'red'+q.node.i,'Red light')
   if(d>=0&&d<66&&q.color!=='green')notice=(q.color==='red'?'Red light':'Amber light')+' · '+Math.ceil(d)+' m'
  }
  for(const c of m.block.stop){
   const dir=c.dir||1
   if(Math.abs(c.y-m.lift)>1.9||!aligned(m,c,dir))continue
   const d=ahead(m,c,dir)-.91
   if(d>52||d< -4)continue
   if(q&&Math.abs(d-q.distance)<12)continue
   let held=m.stops.get(c)||0
   if(d>7){held=0;m.stops.delete(c)}
   if(d>=-.18&&d<5&&Math.abs(m.v)<.17){held+=h;m.stops.set(c,held)}
   if(d<-.18&&ahead(old,c,dir)-.91>=-.18&&held<.32&&m.v>0)issue(m,'stop'+c.nodeId,'Missed stop sign')
   if(d>=-.18&&held<.32)notice='Stop sign · '+Math.max(0,Math.ceil(d))+' m'
  }
  if(m.toGoal<10&&(!m.charger||m.leftBase))notice='Brake to park'
  m.notice=m.clock<m.until?m.alert:notice
 }
 // Use the same road geometry and vehicle descriptors the main renderer
 // draws. Cross traffic has its own clock, even if the player is stopped.
 function traffic(m,h){
  const cross=crossCar(m.signal)
  if(cross){m.oncoming=null;cross.speed=m.signal.arm.v;return cross}
  const a=m.seg
  // Keep the far lane clear while the helper crosses it to park.
  if(m.easy&&m.toGoal<230){m.oncoming=null;return null}
  if(!m.oncoming&&m.clock>=(m.nextCar||0)&&a&&!m.offRoad&&!a.e.one&&a.e.lanes>=2&&!a.e.circle&&!m.signal){
   m.nextCar=m.clock+2
   const dir=m.dx*a.dx+m.dz*a.dz>0?1:-1
   let s=0,best=Infinity,e=a.e
   for(let i=1,u=0;i<e.ps.length;i++){
    const b=e.ps[i-1],c=e.ps[i],l=dist(b,c)
    if(!l)continue
    const dx=(c.x-b.x)/l,dz=(c.z-b.z)/l,t=sat((m.x-b.x)*dx+(m.z-b.z)*dz,0,l)
    const gap=Math.hypot(b.x+dx*t-m.x,b.z+dz*t-m.z)
    if(gap<best){best=gap;s=u+t}
    u+=l
   }
   const room=dir>0?e.len-s:s
   if(room>42&&Math.abs(a.dx*m.dx+a.dz*m.dz)>.8){
    m.oncoming={e,dir:-dir,s:s+dir*Math.min(room-3,98),v:Math.min(17,e.mph*mph*.89),variant:e.id%5}
   }
  }
  const car=m.oncoming
  if(!car)return null
  car.s+=car.v*h*car.dir
  if(car.s<1||car.s>car.e.len-1){m.oncoming=null;m.nextCar=m.clock+3;return null}
  const p=Streets.station(car.e,car.s),x=p.dx*car.dir,z=p.dz*car.dir
  return {x:p.x-z*car.e.offset,z:p.z+x*car.e.offset,lift:p.y,yaw:Math.atan2(x,z),variant:car.variant,speed:car.v}
 }
 // A shallow brush along a wall or a parked car slides past it and scrubs off
 // speed. Allow at most 2.4 m/s into the surface, anything harder is a crash.
 function graze(m,h){
  const x=m.x,z=m.z,rx=-m.dz,rz=m.dx
  for(const part of [.4,.75,1])for(const side of [1,-1]){
   const give=side*part*(2.4*h+.003)
   m.x=x+rx*give;m.z=z+rz*give
   if(collision(m))continue
   m.v=Math.sign(m.v)*Math.max(0,Math.abs(m.v)-6.2*h)
   m.scrape=m.clock+.7
   return true
  }
  m.x=x;m.z=z
  return false
 }
 // Easy Drive. The car holds its lane, the speed limit, red lights and stop
 // signs on the guided route. The driver can nudge, brake or take over at any
 // moment. Pure pursuit: aim at a point ahead and take the one arc through it.
 function assist(r,m,input){
  const path=r.path,v=Math.max(0,m.v),reach=sat(4.6+.62*v,5,17),end=path.length
  const onRoute=(m.routeGap??0)<14
  let x,z
  if(onRoute){
   const s=r.s+reach,p=driverPosition(path,Math.min(s,end)),over=Math.max(0,s-end)
   x=p.x+p.dx*over;z=p.z+p.dz*over
  }else if(m.seg){
   // Away from the route, keep to the right-hand lane of the current street.
   const a=m.seg,dir=m.dx*a.dx+m.dz*a.dz>=0?1:-1,t=(m.x-a.x)*a.dx+(m.z-a.z)*a.dz+dir*reach
   x=a.x+a.dx*t-a.dz*dir*a.e.offset;z=a.z+a.dz*t+a.dx*dir*a.e.offset
  }else{x=m.x+m.dx*reach;z=m.z+m.dz*reach}
  // Steering in Easy Drive slides the car across its own side of the road, into
  // the next lane where there is one, and never over the curb or centre line.
  const hand=sat(+input.steer||0,-1,1),e=m.seg?.e
  let shift=0
  if(e&&onRoute&&m.toGoal>45&&!m.offRoad&&Math.abs(m.dx*m.seg.dx+m.dz*m.seg.dz)>.96){
   const right=Math.max(0,e.half-e.offset-m.halfW-.45)
   const left=Math.min(3.7,Math.max(0,(e.one?e.half+e.offset:e.offset)-m.halfW-(e.one?.45:.2)))
   shift=hand>0?hand*right:hand*left
   // Give an approaching car its room before it arrives.
   if(shift<0&&m.traffic&&dist(m,m.traffic)<95)shift=0
  }
  m.nudge=(m.nudge||0)+sat(shift-(m.nudge||0),-(shift?1.9:3.2)*input.dt,(shift?1.9:3.2)*input.dt)
  x-=m.dz*m.nudge;z+=m.dx*m.nudge
  const X=x-m.x,Z=z-m.z,side=Z*m.dx-X*m.dz,k=2*side/Math.max(9,X*X+Z*Z)
  const most=Math.min(Math.tan(.625)/m.wheelbase,8.2/(v*v+12)),q=sat(Math.abs(k)/most)
  // Invert the steering response so the wheels take exactly that arc.
  const lane=Math.sign(k)*(-.65+Math.sqrt(.4225+1.4*q))/.7
  const steer=sat(lane,-1,1)
  if(input.throttle<0||input.brake)return {steer,throttle:input.throttle,brake:input.brake}
  // Fastest speed now that still allows every slower place ahead.
  let goal=m.limit*mph*.96
  const slow=(speed,distance,rate=2.7)=>{goal=Math.min(goal,Math.sqrt(speed*speed+2*rate*Math.max(0,distance)))}
  if(onRoute){
   let from=driverPosition(path,Math.min(end,r.s))
   for(let u=3;u<=84&&r.s+u<=end;u+=3){
    const p=driverPosition(path,r.s+u),bend=Math.abs(angleDiff(Math.atan2(from.dx,from.dz),Math.atan2(p.dx,p.dz)))/3
    if(bend>.004)slow(Math.max(2.5,Math.sqrt(2.6/bend)),u-3)
    if(p.e)slow((p.e.posted||p.e.mph||25)*mph*.96,u)
    from=p
   }
   slow(0,end-r.s-.15,1.9)
  }else goal=Math.min(goal,11)
  const light=m.signal
  // Read every light ahead, not just the next. Divided roads have two close
  // together: enter only when both will still be open on arrival.
  const lights=[]
  for(const q of m.block.heads){
   if(Math.abs(m.lift-q.node.lift)>2||!aligned(m,q))continue
   const d=ahead(m,q)
   if(d>-.4&&d<100)lights.push({q,d})
  }
  lights.sort((a,b)=>a.d-b.d)
  lights.forEach(({q,d},n)=>{
   const phase=(m.clock+q.node.i%30+(Math.abs(q.dx)>Math.abs(q.dz)?15:0))%30
   const open=phase>=15&&phase<27,later=phase+(d+5)/Math.max(v,5)
   if(open&&later<28.2)return
   if(phase>=15&&phase<29&&d<v*v/6)return
   const first=lights[n-1]
   // Some pairs are never open together. Then wait in the median instead.
   let gap=99
   if(first){const p=q=>q.node.i%30+(Math.abs(q.dx)>Math.abs(q.dz)?15:0);gap=Math.abs(((p(q)-p(first.q)+(d-first.d+8)/7+45)%30+30)%30-15)}
   const hold=first&&d-first.d<42&&gap<8&&first.d>v*v/6?first.d:d
   slow(0,hold-1.2,3)
  })
  for(const c of m.block.stop){
   const dir=c.dir||1
   if(Math.abs(c.y-m.lift)>1.9||!aligned(m,c,dir))continue
   const d=ahead(m,c,dir)-.91
   if(d>52||d<-.1||light&&Math.abs(d-light.distance)<12||(m.stops.get(c)||0)>=.36)continue
   slow(0,d-.7,3)
  }
  const gap=goal-m.v
  if(goal<.12&&m.v<.6)return {steer,throttle:0,brake:true}
  return {steer,throttle:gap>=0?sat(gap*.7,0,.9):v>.3?sat(gap*.34,-1,0):0,brake:false}
 }
 function integrate(m,h,throttle,steer,brake){
  // Pedals have travel. Squeeze on and lift off instead of switching.
  const foot=m.pedal=mix(m.pedal||0,throttle,1-Math.exp(-h*(throttle?9:16)))
  const speed=Math.abs(m.v),sign=Math.sign(m.v)
  const opposite=m.v*throttle<0
  // A held opposite pedal stops first, then selects the other gear.
  if(opposite&&speed>.08)m.shift=.24
  if(!throttle)m.shift=0
  m.braking=!!brake||opposite||speed<.05&&!throttle
  const drag=.27+.0059*speed*speed+(m.offRoad?.35+speed*.2:0)
  if(brake||opposite||!throttle||m.shift>0){
   m.v=sign*Math.max(0,speed-h*(drag+(brake?10.6:opposite?8.3*Math.abs(throttle):.68)))
   if(!m.v)m.shift=Math.max(0,m.shift-h)
  }else{
   const power=throttle<0?3.9:m.charger?7.55:4.86
   const max=throttle<0?6.8:m.charger?54:40
   m.v=sat(m.v+h*((Math.sign(foot)===Math.sign(throttle)?foot:0)*power*(1-.34*speed/max)-sign*drag),-6.8,max)
  }
  const target=steer*(.65+.35*Math.abs(steer))
  m.steer=mix(m.steer,target,1-Math.exp(-h*(steer?6.6:10)))
  // Bicycle geometry with a lateral acceleration envelope for thumb controls.
  const curvature=m.steer*Math.min(Math.tan(.625)/m.wheelbase,(m.offRoad?6.6:8.2)/(speed*speed+12))
  const turn=-m.v*curvature*h
  // The road wheels point where this bicycle model says they do.
  m.wheelAngle=-Math.atan(curvature*m.wheelbase)
  const heading=m.yaw+turn*.5-Math.atan(curvature*m.wheelbase*.46)
  m.x-=sin(heading)*m.v*h;m.z-=cos(heading)*m.v*h
  m.yaw+=turn;m.dx=-sin(m.yaw);m.dz=-cos(m.yaw)
  m.distance+=Math.abs(m.v*h)
  const side=Math.abs(steer)>.23?Math.sign(steer):0
  if(side){if(m.indicator!==side)m.flash=m.clock;m.indicator=side;m.flashEnd=m.clock+.61}
  if(m.clock>m.flashEnd)m.indicator=0
  m.blink=m.indicator&&(m.clock-m.flash)%.68<.36?m.indicator:0
 }
 function step(r,dt,input={}){
  const m=r.motor
  if(!m)return start(r)
  m.events=[]
  if(m.crash||m.arrived)return m
  const scene=typeof world!=='undefined'?world:null
  m.cars=scene?.motorCars?.(m.x,m.z)||[]
  m.walls=(scene?.walls||[]).filter(o=>Math.abs(o.x-m.x)<o.w/2+30&&Math.abs(o.z-m.z)<o.d/2+30)
  m.people=scene?.people?.(m.x,m.z,46)||[]
  m.solids=scene?.solidsNear?.(m.x,m.z,14)||[]
  // Anything already overlapping, such as a planter beside a parking bay, is
  // ignored until the car is clear of it. A car can never begin stuck.
  m.within=new Set()
  while(m.within.size<24&&obstacle(m))m.within.add(m.touched)
  district(m);pavement(m)
  // The helper answers for its own driving. Tickets need the driver's hands.
  m.helped=!!input.easy&&!(input.throttle<0)
  m.easy=!!input.easy
  if(input.easy){input=assist(r,m,{...input,dt:sat(dt||0,0,.12)});m.handoff=false}
  else if(m.handoff){
   // Fresh from Easy Drive: slow down in a straight line until the driver acts.
   if(input.throttle||input.steer||input.brake)m.handoff=false
   else input={steer:0,throttle:m.v>.6?-.75:0,brake:m.v<=.6}
  }
  const throttle=sat(+input.throttle||0,-1,1),steer=sat(+input.steer||0,-1,1)
  // The car always stops for people, whoever is driving.
  const way=Math.abs(m.v)>.05?Math.sign(m.v):Math.sign(throttle)
  let waiting=false
  if(way)for(const q of m.people||[]){
   const X=q.x-m.x,Z=q.z-m.z,ahead=(X*m.dx+Z*m.dz)*way,side=Math.abs(X*m.dz-Z*m.dx)
   if(ahead>0&&ahead<m.halfL+1.5+m.v*m.v/17+Math.abs(m.v)*.12&&side<m.halfW+.75)waiting=true
  }
  if(waiting){input={...input,brake:true}}
  m.yielding=waiting
  // After a few seconds the person sees the car and walks on out of the way.
  m.patience=waiting?(m.patience||0)+sat(dt||0,0,.35):0
  if(m.patience>3.5){m.patience=0;scene?.shoo?.(m.x+m.dx*4*way,m.z+m.dz*4*way)}
  const time=sat(dt||0,0,.35),n=Math.max(1,Math.ceil(time*90)),h=time/n
  for(let i=0;i<n;i++){
   const old=pose(m)
   m.clock+=h
   integrate(m,h,waiting&&m.v*throttle>=0?0:throttle,steer,input.brake)
   district(m);pavement(m);regulate(m,old,h)
   m.traffic=traffic(m,h)
   let reason=collision(m)
   if(reason&&reason!=='Traffic collision'&&graze(m,h))reason=null
   if(reason){
    Object.assign(m,old)
    // A gentle touch in a yard just stops the car. A real hit is a crash.
    const soft={Object:6,Fence:9,Post:6,Tree:5,Water:99,'Building collision':m.offRoad?6.7:3.6,'Parked car':m.offRoad?4.5:2.6}[reason]??1.25
    if(Math.abs(m.v)>soft||reason==='Traffic collision'){
     const other=reason==='Traffic collision'?m.traffic:null
     const impact=other?Math.hypot(m.dx*m.v-sin(other.yaw)*other.speed,m.dz*m.v-cos(other.yaw)*other.speed):Math.abs(m.v)
     m.crash={reason,mph:Math.round(impact/mph)}
     m.events.push({type:'crash',...m.crash})
    }
    if(Math.abs(m.v)>.6&&!m.crash)m.events.push({type:'bump',reason,speed:Math.abs(m.v)})
    m.v=0;m.pedal=0;m.bumped=m.clock+1.4
    m.notice=m.bump={Object:'Blocked · back up and go around',Water:'Water · back up',Fence:'Fence · back up and go around',Tree:'Tree · back up and go around',Post:'Post · back up and go around','Building collision':'Wall · back up','Parked car':'Parked car · back up'}[reason]||reason
    break
   }
   if(dist(m,m.lastSafe)>5){
    m.safe=m.lastSafe;m.lastSafe=pose(m)
   }
  }
  if(m.clock<(m.scrape||0)&&!m.crash)m.notice='Too close · steer away'
  if(m.clock<(m.bumped||0)&&!m.crash)m.notice=m.bump
  if(m.yielding&&!m.crash)m.notice='Someone is walking · wait'
  if(m.handoff)m.notice='Your turn · slide the wheel and press Gas'
  route(r,m);r.v=Math.abs(m.v);r.signal=m.signal;r.pose=m
  return m
 }
 // A new set of controls starts with the wheels straight and no pedal pressed.
 function straighten(r,handoff){
  const m=r.motor
  if(m)Object.assign(m,{steer:0,pedal:0,wheelAngle:0,nudge:0,indicator:0,blink:0,handoff:!!handoff})
 }
 function recover(r){
  const m=r.motor
  Object.assign(m,m.safe,{v:0,steer:0,pedal:0,scrape:0,wheelAngle:0,camera:null,crash:null,traffic:null,oncoming:null,nextCar:m.clock+4,indicator:0,shift:0,notice:'',until:0})
  m.lastSafe=m.safe
  return step(r,0)
 }
 return {start,step,recover,straighten,indoors}
})()
function startMotor(ride){return CityMotor.start(ride)}
function stepMotor(ride,dt,controls){return CityMotor.step(ride,dt,controls)}
function recoverMotor(ride){return CityMotor.recover(ride)}
