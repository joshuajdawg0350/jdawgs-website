'use strict'
// Directional prefixes matter on the corners where an address grid changes.
// Normalize spelling for display only. Never alter an edge used for routing.
const nameCache=new Map()
function streetPrint(name){
 if(!name)return ''
 if(!nameCache.has(name))nameCache.set(name,name.trim().replace(/\s+/g,' ')
   .replace(/\bRobb?erson\b/gi,'Robberson').replace('Campbell Aveue','Campbell Ave').replace('Mc Daniel St','McDaniel St')
   .replace('Oakwood Lanew','Oakwood Lane').replace('Dexter avenue','Dexter Ave')
   .replace('Wall street','Wall St').replace(/;/g,' / '))
 return nameCache.get(name)
}
function streetLabel(e){
 return e&&e.name!=='Access Rd'&&e.name!=='Connector'?streetPrint(e.name):''
}
function sameStreet(a,b){
 return a===b||streetPrint(a.base)===streetPrint(b.base)
}
// A crossing uses the arms at an actual junction. Looking up roads by
// proximity would pick up flyovers and parallel service streets.
function across(node,from,onto=null){
 let pick=null,best=-Infinity
 for(const e of node.arms){
  if(!streetLabel(e)||sameStreet(e,from))continue
  const p=e.a===node?e.ps[1]:e.ps.at(-2),q=from.a===node?from.ps[1]:from.ps.at(-2)
  const sin=Math.abs((p.x-node.x)*(q.z-node.z)-(p.z-node.z)*(q.x-node.x))/(Streets.d(node,p)*Streets.d(node,q)||1)
  const score=(e===onto?100:0)+sin*12+e.half-(e.ramp?10:0)
  if(score>best){best=score;pick=e}
 }
 return pick
}
function signedCrossings(path){
 const list=[]
 for(let i=1;i<path.way.length-1;i++){
  const q=path.way[i],from=path.way[i-1].e
  if(!q.node||q.bay||!from||from===q.e||q.node.arms.length<2)continue
  const e=across(q.node,from,q.e)
  if(!e)continue
  const last=list.at(-1)
  if(last&&q.atS-last.s<41&&sameStreet(last.edge,e))continue
  list.push({s:q.atS,x:q.x,z:q.z,name:streetLabel(e),edge:e})
 }
 return list
}

// A small, changing sheet of type stays at full resolution independently of
// the storefront atlas. Only the names close to the player occupy GPU space.
function StreetPlates({T,scene,box,clearRoad,stats,lensClearance}){
 const atlas=document.createElement('canvas')
 atlas.width=2048;atlas.height=1024
 const ctx=atlas.getContext('2d',{alpha:false})
 const tex=new T.CanvasTexture(atlas)
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 const cols=4,rows=12,W=atlas.width/cols,H=84
 const slots=new Map(),owners=[],live=new Set()
 const capacity=480,geo=new T.BufferGeometry()
 const pos=new T.BufferAttribute(new Float32Array(capacity*24),3).setUsage(T.DynamicDrawUsage)
 const uv=new T.BufferAttribute(new Float32Array(capacity*16),2).setUsage(T.DynamicDrawUsage)
 const ids=[]
 for(let i=0;i<capacity*8;i+=4)ids.push(i,i+1,i+2,i,i+2,i+3)
 geo.setAttribute('position',pos);geo.setAttribute('uv',uv);geo.setIndex(ids)
 geo.setDrawRange(0,0)
 const m=new T.Mesh(geo,new T.MeshBasicMaterial({map:tex,toneMapped:false}))
 m.material.onBeforeCompile=shader=>{
  shader.uniforms.lensClearance=lensClearance
  shader.fragmentShader='uniform float lensClearance;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(gl_FragCoord.w*lensClearance>1.)discard;')
 }
 m.name='Springfield street lettering';m.frustumCulled=false;scene.add(m)
 // A rounded reflective keyline, matte enamel and inset fasteners. The
 // font is measured before painting so wide names keep both endpoints.
 function type(name,index){
  const x=index%cols*W,y=Math.floor(index/cols)*H
  ctx.save();ctx.translate(x,y)
  const enamel=ctx.createLinearGradient(0,0,0,H)
  enamel.addColorStop(0,'#137554');enamel.addColorStop(.55,'#005336');enamel.addColorStop(1,'#003c2c')
  ctx.fillStyle=enamel;ctx.fillRect(0,0,W,H)
  ctx.strokeStyle='#e4fff3';ctx.lineWidth=2.5;ctx.beginPath();ctx.roundRect(7,5,W-14,H-10,7);ctx.stroke()
  for(const a of [17,W-17]){
   ctx.fillStyle='#00271e';ctx.beginPath();ctx.arc(a,43,3.7,0,Math.PI*2);ctx.fill()
   ctx.fillStyle='#bfcac6';ctx.beginPath();ctx.arc(a,42,2.6,0,Math.PI*2);ctx.fill()
  }
  ctx.textAlign='center';ctx.fillStyle='#fff'
  ctx.font='700 55px Manrope, Arial, sans-serif'
  const mt=ctx.measureText(name),up=mt.actualBoundingBoxAscent??49,down=mt.actualBoundingBoxDescent??10
  ctx.fillText(name,W*.5,(H+up-down)*.5,Math.min(W-82,mt.width*1.26))
  ctx.restore()
 }
 let X=Infinity,Z=Infinity
 function update(p,active){
  if((X-p.x)**2+(Z-p.z)**2<64)return
  X=p.x;Z=p.z
  const near=[]
  for(const cell of active.values()){
   if(Math.abs(cell.x-X)>240||Math.abs(cell.z-Z)>240)continue
   for(const a of cell.plates){
    a.dist=(a.x-X)**2+(a.z-Z)**2
    if(a.dist<156**2)near.push(a)
   }
  }
  near.sort((a,b)=>a.dist-b.dist)
  live.clear()
  for(const a of near)if(live.size<cols*rows)live.add(a.name)
  for(const name of live)if(!slots.has(name)){
   let i=0
   while(live.has(owners[i]))i++
   slots.delete(owners[i]);owners[i]=name;slots.set(name,i)
   type(name,i);tex.needsUpdate=true
  }
  let v=0
  for(const a of near){
   if(v>=8*capacity||!live.has(a.name))continue
   const i=slots.get(a.name),u=(i%cols*W+2)/atlas.width,t=1-(Math.floor(i/cols)*H+H-2)/atlas.height
   const s=u+(W-4)/atlas.width,b=t+(H-4)/atlas.height
   const {x,y,z,dx,dz,w,h}=a
   for(const sign of [1,-1]){
    const cx=x-dz*sign*.078,cz=z+dx*sign*.078,r=dx*sign*w*.5,k=dz*sign*w*.5
    pos.setXYZ(v,cx-r,y-h*.5,cz-k);uv.setXY(v++,u,t)
    pos.setXYZ(v,cx+r,y-h*.5,cz+k);uv.setXY(v++,s,t)
    pos.setXYZ(v,cx+r,y+h*.5,cz+k);uv.setXY(v++,s,b)
    pos.setXYZ(v,cx-r,y+h*.5,cz-k);uv.setXY(v++,u,b)
   }
  }
  geo.setDrawRange(0,v/4*6);pos.needsUpdate=uv.needsUpdate=true
  stats.streetFaces=v/4
 }
 // Capture the sign frames with the same streamed tile as the hardware.
 // The face on the far side has its own winding, never mirrored type.
 let sheet
 function begin(list){sheet=list}
 function plate(x,y,z,angle,e,h=.92,maxWidth=5.7){
  const name=streetLabel(e)
  if(!name)return
  const w=Math.min(maxWidth,Math.max(2.68,name.length*.302+.9)*h/.86)
  box(x,y,z,w+.045,h+.042,.09,'#537973',angle)
  sheet.push({x,y,z,dx:Math.cos(angle),dz:Math.sin(angle),w,h,name})
 }
 // Reuse a real octagon or yield support when it already stands on a
 // corner. Each compass direction gets the name of the street on its side.
 function pole(x,y,z,arms,attached=false){
  // The store parking aisles meet one continuous entrance walk. Keep signs at the ends.
  if(x>-390&&x< -354&&Math.abs(z-3209)<36&&arms.some(a=>/Outdoor World/i.test(streetLabel(a.e))))return
  if(!arms.length)return
  const top=attached?3.69:3.21
  const height=top+(arms.length-1)*1.01
  if(attached)box(x,y+3.37,z,.078,.63,.074,'#899392')
  if(!attached){
   box(x,y+height*.5,z,.096,height,.096,'#748083')
   box(x,y+.2,z,.156,.4,.156,'#9da6a1')
  }
  for(const [i,a] of arms.entries()){
   if(i)box(x,y+top+i*1.01-.51,z,.143,.21,.143,'#91a09c')
   plate(x,y+top+i*1.01,z,a.angle,a.e,a.e.wide?.963:.895)
  }
 }
 const arm=(node,e)=>{
  const tip=e.a===node?e.ps[1]:e.ps.at(-2)
  return {e,angle:Math.atan2(tip.z-node.z,tip.x-node.x)}
 }
 // Include named bends that aren't signal/traffic nodes. A road with
 // just driveways or two dead ends also gets a stand-alone marker.
 const extra=new Map(),mark=(p,item)=>{
  const k=Streets.partition(p.x,p.z).i
  if(!extra.has(k))extra.set(k,[])
  extra.get(k).push(item)
 }
 const segments=new Map()
 for(const n of Streets.nodes)if(n.arms.length===2&&!sameStreet(...n.arms))mark(n,n)
 for(const e of Streets.edges)if(streetLabel(e)&&!e.circle){
  if(!segments.has(e.name)||segments.get(e.name).len<e.len)segments.set(e.name,e)
  if(!e.ramp&&e.len>275)for(let d=137;d<e.len-60;d+=235){
   const p=Streets.station(e,d);mark(p,{p,e})
  }
 }
 for(const e of segments.values())if(![e.a,e.b].some(p=>p.arms.some(a=>streetLabel(a)&&!sameStreet(e,a)))){
  const p=Streets.station(e,e.len*.5)
  if(p&&e.len<=275)mark(p,{p,e})
 }
 function corner(n,occupied,used){
  const arms=n.arms.map(e=>arm(n,e)).sort((a,b)=>a.angle-b.angle)
  if(!arms.some(a=>streetLabel(a.e)))return
  const shown=new Set()
  function put(a,b,x,z){
   const list=[a,b].filter(t=>t&&streetLabel(t.e))
   if(!list.length)return
   const near=occupied.find(o=>Math.hypot(o.x-x,o.z-z)<3.8)
   if(near&&!near.stop||!near&&!clearRoad(x,z,.48))return
   if(near){
    if(used.has(near))return
    used.add(near)
    // Upper blade should sit perpendicular to the stop-sign face.
    list.sort((a,b)=>Math.abs(Math.cos(b.angle-near.heading))-Math.abs(Math.cos(a.angle-near.heading)))
    pole(near.x,near.y,near.z,list,true)
   }else{
    occupied.push({x,z});pole(x,n.lift,z,list)
   }
   for(const a of list)shown.add(streetLabel(a.e))
   return true
  }
  // The offset lines of both road edges intersect at the corner. Acute
  // splits need a set-back post rather than a post out in the lane.
  for(let j=0;j<arms.length;j++){
   const a=arms[j],b=arms[(j+1)%arms.length]
   const gap=b.angle-a.angle+(j===arms.length-1?Math.PI*2:0)
   if(gap<.52||gap>2.85||sameStreet(a.e,b.e))continue
   const dx=Math.cos(a.angle),dz=Math.sin(a.angle)
   for(const setback of [1.38,1.98,2.7,3.6,5.1]){
    const f=a.e.half+setback,s=(b.e.half+setback+Math.cos(gap)*f)/Math.sin(gap)
    if(s>Math.max(26,a.e.half*2.8))break
    if(put(a,b,n.x+s*dx-f*dz,n.z+s*dz+f*dx))break
   }
  }
  // A name change, shallow fork or very tight median can have no usable
  // corner. Search the outside shoulder of that same approach.
  for(const a of arms){
   if(!streetLabel(a.e)||shown.has(streetLabel(a.e)))continue
   const dx=Math.cos(a.angle),dz=Math.sin(a.angle)
   const other=arms.find(b=>streetLabel(b.e)&&!sameStreet(a.e,b.e)&&Math.abs(Math.sin(a.angle-b.angle))<.5)
   shoulder:for(const d of [7,11,15,20,26,34])for(const side of [1,-1]){
    const f=(a.e.half+1.5)*side
    if(put(a,other,n.x+d*dx-f*dz,n.z+d*dz+f*dx))break shoulder
   }
  }
 }
 function populate(k,occupied){
  const used=new Set()
  for(const n of k.jct)corner(n,occupied,used)
  for(const o of extra.get(k.i)||[]){
   if(o.arms){corner(o,occupied,used);continue}
   const {p,e}=o
   for(const side of [1,-1]){
    const f=side*(e.half+1.26),x=p.x-f*p.dz,z=p.z+f*p.dx
    if(occupied.some(v=>Math.hypot(x-v.x,z-v.z)<5)||!clearRoad(x,z,.45))continue
    pole(x,p.y,z,[{e,angle:Math.atan2(p.dz,p.dx)+Math.PI*.5}])
    occupied.push({x,z});break
   }
  }
 }
 return {begin,plate,populate,update}
}
