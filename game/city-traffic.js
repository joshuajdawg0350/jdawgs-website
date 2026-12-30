'use strict'
// Cars on the streets below the drone. One instanced mesh follows the mapped
// roads: each car keeps to its own lane, takes the speed of its street and
// carries on through the junctions, so the town is alive from the air.
function CityTraffic(T,scene,count=170){
 const parts=[]
 const add=(x,y,z,w,h,d,tone)=>{
  const g=new T.BoxGeometry(w,h,d).toNonIndexed();g.translate(x,y,z)
  const c=new Float32Array(g.attributes.position.count*3).fill(0).map((_,i)=>tone[i%3])
  g.setAttribute('color',new T.BufferAttribute(c,3));g.deleteAttribute('uv');parts.push(g)
 }
 const paint=[1,1,1],glass=[.09,.13,.17],tyre=[.03,.03,.035],head=[1.5,1.45,1.3],tail=[.75,.04,.03]
 add(0,.62,0,1.82,.56,4.5,paint);add(0,1.06,.15,1.66,.36,2.5,glass);add(0,1.27,.2,1.56,.09,2.1,paint)
 for(const j of [-1,1]){
  for(const k of [-1,1])add(j*.82,.33,k*1.42,.24,.66,.66,tyre)
  add(j*.62,.7,-2.26,.36,.16,.06,head);add(j*.64,.74,2.26,.38,.15,.06,tail)
 }
 const n=parts.reduce((s,g)=>s+g.attributes.position.count,0),geometry=new T.BufferGeometry()
 for(const name of ['position','normal','color']){
  const all=new Float32Array(n*3);let at=0
  for(const g of parts){all.set(g.attributes[name].array,at);at+=g.attributes[name].array.length}
  geometry.setAttribute(name,new T.BufferAttribute(all,3))
 }
 for(const g of parts)g.dispose()
 const mesh=new T.InstancedMesh(geometry,new T.MeshStandardMaterial({vertexColors:true,roughness:.38,metalness:.15,envMapIntensity:.7}),count)
 mesh.name='Springfield · street traffic';mesh.frustumCulled=false;mesh.castShadow=false;mesh.visible=false
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 const tones=['#d8dbdc','#1d2126','#8f979d','#eceae4','#7d1f1d','#1f3a5f','#4a4f55','#b9bcbd','#2d4a3a','#c9a24a'],ink=new T.Color()
 let seed=90211
 const rand=()=>((seed=Math.imul(seed,48271)%2147483647)&2147483647)/2147483647
 const cars=Array.from({length:count},(_,i)=>{mesh.setColorAt(i,ink.set(tones[Math.floor(rand()*tones.length)]));return {e:null,s:0,dir:1,yaw:0,x:0,z:0,y:0,v:0,size:0,big:rand()>.72?1.1:1}})
 scene.add(mesh)
 const REACH=540,matrix=new T.Matrix4(),spin=new T.Quaternion(),up=new T.Vector3(0,1,0),where=new T.Vector3(),scale=new T.Vector3()
 let roads=[],cx=1e9,cz=1e9,last=null
 function survey(x,z){
  cx=x;cz=z;const seen=new Set();roads=[]
  Streets.nearby(x,z,REACH,k=>{for(const a of k.roads){
   const e=a.e
   if(seen.has(e)||e.cls>6||e.len<45||e.circle)continue
   seen.add(e)
   // Busier streets hold more cars.
   for(let n=Math.max(1,Math.round(e.len/90*(e.lanes||2)*(e.mph>=35?1.8:.4)));n>0;n--)roads.push(e)
  }})
 }
 function enter(car){
  if(!roads.length){car.e=null;return}
  const e=car.e=roads[Math.floor(rand()*roads.length)]
  car.dir=e.one||rand()>.5?1:-1;car.s=rand()*e.len;car.v=e.mph*.44704*(.72+.2*rand());car.size=0;car.fresh=true
 }
 function onward(car){
  // Straight ahead if there is a road, otherwise the gentlest turn.
  const e=car.e,node=car.dir>0?e.b:e.a
  let best=null,score=.05
  for(const o of node?.arms||[]){
   if(o===e||o.cls>6||o.circle||o.len<8)continue
   const out=o.a===node?1:-1
   if(o.one&&out<0)continue
   const q=o.a===node?o.ps[1]:o.ps[o.ps.length-2],l=Math.hypot(q.x-node.x,q.z-node.z)||1
   const straight=((q.x-node.x)*car.dx+(q.z-node.z)*car.dz)/l+rand()*.55
   if(straight>score){score=straight;best=[o,out]}
  }
  if(!best){enter(car);return}
  car.e=best[0];car.dir=best[1];car.s=car.dir>0?0:car.e.len
 }
 return {update(p,cam,time,quiet){
  if(!p.air||quiet){mesh.visible=false;last=null;return}
  mesh.visible=true
  const dt=last===null?0:Math.min(.12,Math.max(0,time-last)),x=mix(cam.x,p.x,.55),z=mix(cam.z,p.z,.55);last=time
  if(Math.hypot(x-cx,z-cz)>150)survey(x,z)
  cars.forEach((car,i)=>{
   if(!car.e||Math.hypot(car.x-x,car.z-z)>REACH*1.25&&!car.fresh)enter(car)
   if(!car.e){matrix.makeScale(0,0,0);mesh.setMatrixAt(i,matrix);return}
   const goal=car.e.mph*.44704*.86
   car.v+=Math.max(-3*dt,Math.min(2*dt,goal-car.v))
   car.s+=car.v*dt*car.dir
   if(car.s>=car.e.len||car.s<=0){onward(car);if(!car.e)return}
   const q=Streets.station(car.e,Math.max(0,Math.min(car.e.len,car.s))),dx=q.dx*car.dir,dz=q.dz*car.dir
   const tx=q.x-dz*car.e.offset,tz=q.z+dx*car.e.offset,heading=Math.atan2(-dx,-dz)
   // Lanes and headings change a little at a junction. Steer across, not jump.
   const k=car.fresh?1:1-Math.exp(-dt*4.5)
   if(car.fresh){car.ox=car.oz=0;car.yaw=heading}
   else{car.ox=(car.ox+(car.tx-tx+car.dx*car.v*dt))*(1-k);car.oz=(car.oz+(car.tz-tz+car.dz*car.v*dt))*(1-k);if(Math.hypot(car.ox,car.oz)>14)car.ox=car.oz=0;car.yaw=angleTo(car.yaw,heading,k)}
   car.tx=tx;car.tz=tz;car.dx=dx;car.dz=dz;car.x=tx+car.ox;car.z=tz+car.oz;car.fresh=false
   const far=Math.hypot(car.x-cam.x,car.z-cam.z)
   car.size=Math.min(1,car.size+dt*1.4)*(far>REACH*1.5?0:1)
   spin.setFromAxisAngle(up,car.yaw)
   matrix.compose(where.set(car.x,.05+(q.y||0),car.z),spin,scale.setScalar(Math.max(.001,car.size)*car.big))
   mesh.setMatrixAt(i,matrix)
  })
  mesh.instanceMatrix.needsUpdate=true
 },mesh}
}
