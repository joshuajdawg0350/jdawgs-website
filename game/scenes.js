'use strict';
// Blender models use the same local origins as the animation rigs. Keep the
// component geometry cached, then batch all its finishes into one draw.
const taskMeshCache=new Map()
function taskModel(parent,name,x=0,y=0,z=0,mat=Shop.paint){
 // A second, broad specular highlight belongs on enamel, not rake wood,
 // soil, trays or the worker's clothing.
 if(mat===Shop.paint && ['Mower','Toolbox','Watering can'].includes(name)){
   mat=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.39,metalness:.21,
     clearcoat:.72,clearcoatRoughness:.12,envMapIntensity:.82})
 }
 if(!taskMeshCache.has(name)){
  const pieces=taskParts[name].map(([finish,n,encoded])=>{
    const bytes=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0))
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.BufferAttribute(Float32Array.from(new Int16Array(bytes.buffer,0,3*n),v=>v*.001),3))
    g.setIndex(new T.BufferAttribute(new Uint16Array(bytes.buffer,n*6),1))
    const solid=g.toNonIndexed()
    solid.computeVertexNormals();g.dispose()
    return [solid,finish]
  })
  taskMeshCache.set(name,pieces)
 }
 const obj=Shop.shape(parent,({add})=>{
  for(const [g,finish] of taskMeshCache.get(name))add(g,0,0,0,1,1,1,finish)
 },mat)
 obj.name=name
 obj.position.set(x,y,z)
 return obj
}
// Keep the source pixels between stops, while allowing each site's GPU copies
// to be released with Shop.release. World-space UVs keep the grain at one scale.
const jobSurfacePixels=new Map()
// One pair of small, untagged linear maps per finish for the entire shift.
// Derive both from the very same grain as the diffuse paint. The roughness
// channel is green, and the V derivative follows the flipped canvas rows.
const jobFinishCache=new Map()
function jobFinish(kind,canvas){
 if(jobFinishCache.has(kind))return jobFinishCache.get(kind)
 const size=256,side=768
 const source=canvas.getContext('2d').getImageData?.(0,0,side,side)?.data
 if(!source)return {}
 const normal=new Uint8Array(size*size*4),rough=new Uint8Array(normal.length)
 const field=new Float32Array(size*size)
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
   let value=0
   for(let i=0;i<3;i++)for(let j=0;j<3;j++)
     value+=source[((y*3+i)*side+x*3+j)*4+1]
   field[y*size+x]=value/9
 }
 const at=(x,y)=>field[(x&255)+(y&255)*size]
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
   const i=(y*size+x)*4
   const dx=(at(x-1,y)-at(x+1,y))*.024,dy=(at(x,y+1)-at(x,y-1))*.024
   const a=127/Math.hypot(dx,dy,1)
   normal[i]=128+dx*a;normal[i+1]=128+dy*a;normal[i+2]=128+a;normal[i+3]=255
   rough[i+1]=Math.round(255*sat(.84+.011*(at(x,y)-(kind==='grass'?140:kind==='concrete'?186:106)),.58,1))
   rough[i+3]=255
 }
 function surfaceMap(bytes){
   const tex=new T.DataTexture(bytes,size,size)
   tex.flipY=true;tex.wrapS=tex.wrapT=T.RepeatWrapping
   tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter
   tex.generateMipmaps=true;tex.needsUpdate=true
   return tex
 }
 const finish={normalMap:surfaceMap(normal),roughnessMap:surfaceMap(rough)}
 jobFinishCache.set(kind,finish)
 return finish
}
function jobSurface(parent,kind,panels,wet=false){
 const sod=kind==='grass',tar=kind==='asphalt',size=768
 let map
 if(!jobSurfacePixels.has(kind)){
  let seed=sod?711:tar?409:253
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  map=Shop.texture(size,size,(q,w,h)=>{
   const pixels=q.createImageData(w,h),data=pixels.data
   const wave=Array.from({length:w},(_,n)=>sin(TW*n/w))
   // Periodic variations in drainage, exposed aggregate and mineral staining.
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const k=4*(x+y*w),coarse=wave[(x*2+y)%w]+wave[(x+3*y)%w]+.7*wave[(x*9+y*4)%w]
    const detail=wave[(x*31+y*13)%w]+wave[(x*17+y*41)%w]+wave[(x*63+y*64)%w]
    const grain=(random()+random()-1)*(sod?34:tar?50:26)
    const value=grain+detail*2+coarse*(sod?6:3)
    data[k]=(sod?104:tar?105:192)+value
    data[k+1]=(sod?140:tar?106:186)+value
    data[k+2]=(sod?68:tar?107:174)+value-(sod?coarse*6:0)
    data[k+3]=255
   }
   q.putImageData(pixels,0,0)
   if(sod){
    for(let i=0;i<110;i++){
     q.fillStyle=['#d9e98359','#233f1b51','#c9a9514a','#2d542751'][i%4]
     q.beginPath()
     for(let j=0;j<440;j++){
      const x=random()*w,y=random()*h
      q.moveTo(x,y);q.lineTo(x+1.8,y);q.lineTo(x+6*random()-3+sin(TW*x/w),y-3-random()*8)
     }
     q.fill()
    }
   }else{
    for(let i=0;i<8500;i++){
     q.fillStyle=i%2?'#fff8df48':'#35282041'
     q.fillRect(random()*w,random()*h,random()*2+.4,random()*1.6+.3)
    }
    // Fine branching cracks and wheel scuffs, subdued to avoid obvious repeats.
    for(let i=0;i<6;i++){
     let x=110+random()*510,y=100+random()*420
     q.strokeStyle='#241c153f';q.lineWidth=.8+random()
     q.beginPath();q.moveTo(x,y)
     for(let j=0;j<17;j++){
      x+=random()*14-6;y+=random()*9
      q.lineTo(x,y)
      if(j===8){q.lineTo(x-11,y+4);q.lineTo(x-14,y+12);q.moveTo(x,y)}
     }
     q.stroke()
    }
    if(tar)for(let i=0;i<12;i++){
     q.strokeStyle='#161c2312';q.lineWidth=1+random()*3
     q.beginPath();q.arc(65,680,410+random()*24,-1.42,-.41);q.stroke()
    }
   }
  })
  jobSurfacePixels.set(kind,map.image)
 }else{
  map=new T.CanvasTexture(jobSurfacePixels.get(kind));map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 }
 map.wrapS=map.wrapT=T.RepeatWrapping
 const pos=[],rgb=[],idx=[],uv=[],pitch=sod?5.89:8.4
 for(const [x,y,z,w,d,tint] of panels){
  const n=pos.length/3,c=new T.Color(tint)
  for(const [u,v] of [[-1,-1],[-1,1],[1,1],[1,-1]]){
   const px=x+u*w*.5,pz=z+v*d*.5
   pos.push(px,y,pz);rgb.push(c.r,c.g,c.b);uv.push(px/pitch,-pz/pitch)
  }
  idx.push(n,n+1,n+2,n,n+2,n+3)
 }
 const g=new T.BufferGeometry()
 g.setIndex(idx)
 for(const [name,a,n] of [['position',pos,3],['color',rgb,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(a,n))
 g.computeVertexNormals()
 const strength=sod?.55:wet?.38:.32
 const surface={map,vertexColors:true,...jobFinish(kind,map.image),
   roughness:wet?.43:tar?.86:.98,normalScale:new T.Vector2(strength,strength),
   envMapIntensity:wet?.88:.46}
 const finish=wet?new T.MeshPhysicalMaterial({...surface,clearcoat:.52,clearcoatRoughness:.22}):
   new T.MeshStandardMaterial(surface)
 const obj=new T.Mesh(g,finish)
 obj.name='Worksite • '+kind+(wet?' • rain':'')
 obj.receiveShadow=true;parent.add(obj)
}
// A roof panel's local +X runs downhill. Sunlight catches the lower lip
// of each course while its uphill edge sits in the next course's shadow.
function jobShingles(random){
 return Shop.texture(1024,1024,(q,w,h)=>{
  q.fillStyle='#202831';q.fillRect(0,0,w,h)
  for(let row=0;row<31;row++)for(let col=-1;col<15;col++){
   const x=row*34,y=col*72+(row%3)*24
   const tone=['#475562','#4d5c68','#48515a','#424d57','#3e474f'][Math.floor(random()*5)]
   q.fillStyle=tone;q.fillRect(x,y,33,70.8)
   q.fillStyle='#000c2138';q.fillRect(x,y,4,70.8)
   q.fillStyle='#06132317';q.fillRect(x+4,y,6,70.8)
   q.fillStyle='#ebeeec32';q.fillRect(x+30,y,2.6,70.8)
   q.fillStyle='#fbf2e816';q.fillRect(x+9,y+1,21,1.8)
  }
  for(let i=0;i<4000;i++){
   q.fillStyle=i%2?'#15252e32':'#c2c6be22';q.fillRect(random()*w,random()*h,2.8,3.8)
  }
  // Mineral granules and soft streaks have their own seed so they don't
  // change the cottage's existing glass, brick and planting variants.
  let seed=8031
  const r=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  for(let n=0;n<36;n++){
   const x=r()*w,y=r()*h,spot=q.createRadialGradient(x,y,0,x,y,80+r()*120)
   spot.addColorStop(0,n%2?'#101b2a34':'#a7977822');spot.addColorStop(1,'#00000000')
   q.fillStyle=spot;q.fillRect(x-200,y-200,400,400)
  }
  for(let n=0;n<62000;n++){
   q.fillStyle=n%3?'#07132158':'#efe9d445';q.fillRect(r()*w,r()*h,1.6,1.7)
  }
 })
}
function jobPitchedRoof(group,x,y,z,w,d,pitch,shingles,wet=false){
 for(const j of [-1,1]){
  const mesh=Shop.card(group,j*x,y,z,w,d,shingles)
  mesh.rotation.set(-PI/2,0,-j*pitch,'ZXY')
  if(j<0)mesh.rotateZ(PI)
  mesh.material.dispose()
  mesh.material=new T.MeshStandardMaterial({map:shingles,bumpMap:shingles,bumpScale:.048,roughness:wet?.41:.85})
 }
}
function jobMetalCap(group,x,y,z,width,depth,pitch,panels){
 const map=Shop.texture(1024,128,(q,w,h)=>{
  const step=w/panels
  for(let i=0;i<panels;i++){
   const x=i*step
   q.fillStyle=['#45545e','#414f59','#485760'][i%3];q.fillRect(x,0,step+1,h)
   q.fillStyle='#202933';q.fillRect(x,0,2,h)
   q.fillStyle='#a5abb2';q.fillRect(x+2,0,1.35,h)
   for(const j of [7,h-8]){
    q.fillStyle='#1e2c36';q.fillRect(x+5,j,2,3)
    q.fillStyle='#a6b3b8';q.fillRect(x+5,j,1.7,1.5)
   }
  }
  const wash=q.createLinearGradient(0,0,0,h)
  wash.addColorStop(0,'#0e182b73');wash.addColorStop(.56,'#93a3a914');wash.addColorStop(1,'#191f263b')
  q.fillStyle=wash;q.fillRect(0,0,w,h)
 })
 const cap=new T.Mesh(new T.PlaneGeometry(width,depth),new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.026,roughness:.57,metalness:.24}))
 cap.position.set(x,y,z);cap.rotation.x=pitch-PI/2;cap.receiveShadow=true;group.add(cap)
}
// A single reflected streetscape per facade. Pan its UVs at the vertices
// instead of rendering a second camera or sampling the screen on mobile.
let jobGlassPixels
function jobGlass(parent,panes,opacity,storm=false){
 if(!jobGlassPixels){
  jobGlassPixels=Shop.texture(768,256,(q,w,h)=>{
   let seed=365
   const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
   const sky=q.createLinearGradient(0,0,0,h)
   for(const [t,c] of [[0,'#5f8eb0'],[.45,'#c0dded'],[.62,'#d4dbde'],[.64,'#3e5058'],[1,'#162633']])sky.addColorStop(t,c)
   q.fillStyle=sky;q.fillRect(0,0,w,h)
   for(let i=0;i<14;i++){
    const x=random()*w,y=25+random()*79
    for(let n=0;n<8;n++){
     q.fillStyle='#fff6eb21';q.beginPath()
     q.ellipse(x+random()*93,y+random()*12,8+random()*34,3+random()*9,0,0,TW);q.fill()
    }
   }
   for(let x=0;x<w;){
    const width=19+Math.floor(random()*47),height=22+Math.floor(random()*57)
    q.fillStyle=random()<.5?'#475966':'#73818a';q.fillRect(x,169-height,width,height)
    q.fillStyle='#344653';q.fillRect(x,169-height,width,2.5)
    q.fillRect(x+6,165-height,8,4)
    for(let u=4;u<width-3;u+=7)for(let v=7;v<height;v+=10){
     q.fillStyle=random()<.11?'#e4ceb2':'#2f4452';q.fillRect(x+u,169-height+v,4.5,6)
    }
    x+=width+2
   }
   for(let i=0;i<38;i++){
    const x=random()*w,y=139+random()*38
    q.fillStyle='#1f353b';q.fillRect(x, y, 2, 186-y)
    for(let n=0;n<26;n++){
     q.fillStyle=n%3?'#304944a8':'#44645596';q.beginPath()
     q.arc(x+random()*32-16,y+random()*23-15,2+random()*8,0,TW);q.fill()
    }
   }
   for(let i=0;i<10;i++){
    const x=random()*w
    q.fillStyle='#e4f3ff1b';q.beginPath();q.moveTo(x,0);q.lineTo(x+21,0)
    q.lineTo(x-44,h);q.lineTo(x-72,h);q.fill()
   }
  }).image
 }
 const map=new T.CanvasTexture(jobGlassPixels)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const pos=[],uv=[],idx=[]
 for(const [x,y,z,w,h] of panes){
  const n=pos.length/3
  for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
   const a=x+u*w/2,b=y+v*h/2
   pos.push(a,b,z);uv.push(.5+a*.048,.48+(b-1.7)*.257)
  }
  idx.push(n,n+1,n+2,n,n+2,n+3)
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geometry.setIndex(idx)
 const mat=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,opacity,color:storm?'#8294a4':'#ffffff'})
 mat.onBeforeCompile=shader=>{
  shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
    vec3 viewer = normalize(cameraPosition - (modelMatrix*vec4(position,1.)).xyz);
    vMapUv -= vec2(dot(viewer,modelMatrix[0].xyz),viewer.y)*vec2(.19,.105);`)
 }
 const mesh=new T.Mesh(geometry,mat)
 mesh.name='Street reflections'
 mesh.renderOrder=-1 // Draw before the bakery's transparent soap and droplets.
 parent.add(mesh)
}
function Worksite(city,place,job,bus,notify){
 const {shape,group,label,shadow,card,texture,simple,paint}=Shop;
 const {yaw,parkX:ux,parkZ:vz}=place,id=place.variant;
 let root=group(city.scene,place.x,.09,place.z);root.rotation.y=yaw;
 const wood='#ad6532',honey='#ecaf5b',oat='#fff1c9',jade='#0a7564',navy='#193150',red='#e33f2b',steel='#85919c',sun='#ffc137',blue='#1052bf',pink='#f5a4a4'
 let actors=[],walls=[],props=[],moves=[],jobtime=0,done=false,delivering=false,palm=null,tools=null,talk=null,started=false,extra=()=>{},special='',active=false,held=null,current=null,counter=0;
 const player=Actor(root,-1),p=player.root.position
 let contact=()=>{},installing=null
 const say=(text)=>notify(text)
 const cast=(id,x,z,a=0,size=.98)=>{
   let m=Actor(root,id,size);m.root.position.set(x,0,z);m.root.rotation.y=a;m.base=a;actors.push(m);return m
 }
 function wall(x,z,w,d){walls.push({x,z,w,d})}
 function prop(x,y,z){let g=group(root,x,y,z);props.push(g);return g}
 function lift(g,dx,dy,dz,yaw=0,duration=.56,after=null){
  moves.push({g,s:g.position.clone(),d:new V(dx,dy,dz),start:g.rotation.y,end:yaw,t:0,duration,after})
 }
 const v=(x,z,h=0)=>new V(x,h,z)
 function offer(label,x,z,action,angle=PI,showX=x,showZ=z,high=1.9,mode='touch'){
   return {label,x,z,action,angle,focus:v(showX,showZ,high),mode}
 }
 function set(text,choices=[],count=''){
  api.info=text;api.choices=choices;api.progress=count;api.rev++
 }
 function carry(obj){held=obj;bus.fx('stamp',.24,.86)}
 // Items remain at the pickup point while the Hand squats. Both palms
 // stay on the package through the lift and the final set-down.
 function fetchItem(g,label,where,focus,then,correct=true,tray=false){
  const o=offer(label,where[0],where[1],()=>{
   if(!correct){then();return}
   if(g.userData.shade)g.userData.shade.visible=false
   g.userData.tray=tray;carry(g);then()
  },PI,...focus,tray?'tray':'gather')
  o.when=.431;o.grasp=g;o.from=g.position.clone();o.correct=correct
  return o
 }
 function deliver(label,x,z,angle,focus,to,then,correct=true,guest=null){
  const o=offer(label,x,z,()=>{
   if(!correct){then();return}
   const obj=held;held=null
   obj.position.copy(o.to);obj.rotation.y=angle+PI
   bus.fx('stamp',guest?.121:.337,guest?1.23:.82)
   then(obj)
  },angle,...focus,guest?'serve':'place')
  o.to=new V(...to);o.when=.701;o.grasp=held;o.correct=correct;o.receiver=guest
  return o
 }
 function handleItem(dt,speed,o,t){
  const grabbing=o?.from,placing=o?.to,obj=o?.grasp||held
  const tray=obj.userData.tray||o?.mode==='tray',a=player.root.rotation.y
  let reach=1,bend=0,k=0
  if(grabbing){
    k=1-ease((t-.431)/.493)
    reach=ease((t-.056)/.36)*(!o.correct?1-ease((t-.43)/.38):1)
    bend=ease(t/.413)*k*(tray?.344:id>=29?.108:1)
  }else if(placing){
    k=ease((t-.074)/.621)
    if(!o.correct)k*=.195*(1-ease((t-.7)/.275))
    bend=k*(1-ease((t-.71)/.267))*(tray?.135:id>=29?.119:sat(1.14-o.to.y*.628,.38,.84))
    reach=!o.correct?1:1-ease((t-.69)/.3)
  }
  const target=grabbing||placing,d=tray?.528:.511
  if(held===obj){
   obj.position.set(p.x+sin(a)*d, (tray?1.13:id>=29?1.177:1.026)+.009*sin(jobtime*4),p.z+cos(a)*d)
   obj.rotation.y=a+PI
   if(target)obj.position.lerp(target,k)
   if(placing&&o.correct&&!tray)obj.position.y+=.067*sin(k*PI)
  }
  player.pose(dt,speed,bend?'scoop':'carry',bend)
  player.head.rotation.x+=bend*.213+.089
  for(let j of [-1,1]){
    player.reach(j,obj,-j*(tray?.321:.322),tray?-.014:.034,tray?.087:.104,reach)
    if(o?.receiver)o.receiver.reach(j,obj,j*.238,-.014,-.139,ease((t-.228)/.378))
  }
 }
 function counterTop(x,z,width,height=.94,finish=wood){
  wall(x,z,width,.91)
  shape(root,({box})=>{
   // Laminated edging and a recessed kickplate.
   box(x,.056,z+.409,width-.042,.094,.037,'#432d23')
   box(x,height-.071,z+.497,width+.114,.014,.011,'#875331')
   for(let n=0;n<28;n++){
    const strip=.96/28
    box(x,height+.006,z-.48+(n+.5)*strip,width+.107,.002,strip+.0002,['#ce924e','#cf9550','#d09551','#cc904b'][n%4])
   }
   box(x,height/2,z,width,height,.82,finish);box(x,height-.04,z,width+.12,.09,.99,honey)
   for(let y of [.12,height-.17])box(x,y,z+.423,width,.049,.034,'#714532')
   for(let i=-width*.48;i<width*.48;i+=.28)box(x+i,height*.45,z+.416,.007,height*.64,.015,'#86401d')
  },simple)
  shadow(root,x,z,width*1.4,2.06)
 }
 // Fold each blade along the pale midrib and bend its tip toward the ground.
 // Leaves share a draw call per bed. Dew follows the same curved surface.
 const dripTips=[]
 function foliage(parent,draw){
  const xyz=[],rgb=[],ix=[],dew=[],color=new T.Color()
  const damp=job.yard==='storm'
  function leaf(x,y,z,a,length,rise,tint){
   const base=xyz.length/3,dx=sin(a),dz=cos(a)
   color.set(tint)
   for(let i=0;i<=4;i++){
    const t=i*.25,w=length*(.014+.21*sin(t*PI)),h=y+t*rise+length*.17*sin(t*PI)
    const u=x+dx*t*length,v=z+dz*t*length
    for(const s of [-1,-.05,.05,1]){
     xyz.push(u+s*w*dz,h-Math.abs(s)*w*.31,v-s*w*dx)
     const k=(.6+.55*t)*(Math.abs(s)<.1?1.46:s<0?.89:1)
     rgb.push(color.r*k,color.g*k,color.b*k)
    }
    if(i)for(let j=0;j<3;j++){
     const n=base+i*4+j
     ix.push(n-4,n,n+1,n-4,n+1,n-3)
    }
    if(damp&&i===4&&parent===root&&rise<.09&&(base/20)%7===0)dripTips.push([u,h,v])
    if(i===2&&(base/20)%(damp?4:19)===0)dew.push([u,h,v,.046*length])
   }
  }
  draw(leaf)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.setIndex(ix);g.computeVertexNormals()
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:damp?.26:.45}))
  mesh.receiveShadow=true;parent.add(mesh)
  if(dew.length)shape(parent,({dot})=>{
   for(const [x,y,z,r] of dew){
    dot(x,y,z,r,.84*r,r,'#87b9a3')
    dot(x-r*.32,y+r*.69,z+r*.31,r*.29,r*.19,r*.26,'#f5ffff')
   }
  },new T.MeshStandardMaterial({vertexColors:true,roughness:.12}))
 }
 function planter(x,z,flowers=true){
  taskModel(root,'Planter',x,0,z,simple)
  shape(root,({loft,dot,cyl})=>{

   for(let i=0;i<17;i++){let a=i*2.4,k=.05+.155*sin(i*4)**2,h=.51+.238*(.5+.5*cos(i*4.3))
    cyl(x+k*sin(a),h,z+k*cos(a),.009,2*(h-.396),'#427046')
    if(flowers)dot(x+1.38*k*sin(a),h*2-.4,z+1.38*k*cos(a),.069,.053,.067,[red,'#ffd832',pink,'#e35282'][i%4])
   }
  },simple)
  foliage(root,leaf=>{
   for(let i=0;i<17;i++){
    const a=i*2.4,k=.05+.155*sin(i*4)**2
    for(let j=0;j<4;j++)leaf(x+k*sin(a),.408+j*.055,z+k*cos(a),a+j*2.4,.218-.026*j,.03+j*.028,['#497436','#68923c','#355b30','#81a852'][j])
   }
  })
  shadow(root,x,z,.86,.73)
 }
 function fascia(title,col,subtitle=''){
  jobMetalCap(root,0,3.986,.094,10.96,.35,0,28)
  const lights=[]
  for(let i=-5;i<5;i++){
   lights.push([i+.5,1.585,.064,.957,2.027],[i+.5,2.812,.064,.957,.282])
  }
  jobGlass(root,lights,.31)
  shape(root,({box,cyl})=>{
   box(0,1.805,-.14,10.87,3.66,.33,'#264763')
   for(let i=-5;i<=5;i++){
    box(i,1.54,.033,.07,3.09,.09,'#dfc79a')
    box(i+.52,2.63,.046,.96,.057,.114,'#dfc79a')
    for(let k=0;k<3;k++)box(i+.24+k*.227,.88,.05,.19,.39+.086*k,.092,['#7e493d','#eca143','#4f7962'][k])
   }
   // Recessed rubber seals, satin beads and a folded sill. The glass stays
   // behind the soap layer and the task placards.
   for(let i=-5;i<=5;i++){
    box(i,1.747,.084,.055,2.435,.039,'#293740')
    box(i-.013,1.747,.105,.018,2.435,.009,'#a6acaa')
   }
   for(const y of [.545,2.633,2.962]){
    box(0,y,.083,10.07,.061,.041,'#31424a')
    box(0,y+.021,.106,10.07,.012,.009,'#bac7c7')
   }
   box(0,.529,.112,10.24,.046,.137,'#798386')
   box(0,.486,.108,10.24,.027,.024,'#283338')
   box(0,.27,.053,10.85,.54,.095,col)
   box(0,3.48,.094,10.96,1,.35,col)
   for(let j of [-1,1])box(0,3.48+j*.479,.28,10.91,.035,.047,'#e9ca86')
   for(let i=0;i<24;i++){let q=-5.27+i*.458,k=i%2?oat:col
    box(q,2.977,.676,.46,.085,1.24,k,.215);box(q,2.755,1.27,.46,.207,.073,k)}
  },simple)
  if(detailImage.naturalWidth){
   for(let j of [-1,1])card(root,j*2.55,1.505,.048,5.034,2.96,texture(768,512,(q,w,h)=>{let a=detailImage.width/2,b=detailImage.height/2;q.drawImage(detailImage,(col===jade?0:1)*a+4,b+4,a-8,b-8,0,0,w,h)}))
  }
  shape(root,({box,cyl,pipe})=>{
   for(const j of [-1,1]){
    // Fluted posts, stone plinths, metal awning brackets and downlights.
    box(j*5.18,1.52,.144,.216,3.02,.204,'#304047')
    for(const y of [.15,2.62])box(j*5.18,y,.15,.308,.183,.292,'#9d9788')
    for(const k of [-1,0,1]) box(j*5.18+k*.054,1.38,.25,.013,2.25,.014,'#65706e')
    pipe([[j*5.17,2.04,.19],[j*5.17,2.35,.68],[j*5.17,2.69,1.21]],.026,'#374449')
    for(let k=0;k<3;k++){
     const x=j*(.87+k*1.73)
     cyl(x,2.868,.772,.112,.063,'#39424a')
     cyl(x,2.83,.772,.089,.018,'#ffe5af')
    }
   }
  },paint)
  label(root,0,3.48,.281,7.76,.844,title,col,'#fff6d6')
  if(subtitle)label(root,0,2.335,.12,3.62,.469,subtitle,'#122543')
  planter(-4.74,1.32);planter(4.74,1.32)
 }
 function parcel(x,y,z,name='FRAGILE',c=blue,sz=1){
  let g=prop(x,y,z);g.scale.setScalar(sz)
  shape(g,({box})=>{
   box(0,0,0,.659,.477,.502,'#cc8b47')
   for(let i of [-1,1]){
    box(i*.253,.001,0,.067,.487,.51,'#ffcd78')
    box(0,.021,.253*i,.311,.184,.014,oat)
    for(let k=-5;k<=5;k++)box(k*.02,-.016,.263*i,k%2?.012:.004,.05,.008,'#201b20')
   }
   for(const j of [-1,1]){
    box(.327*j,0,0,.007,.47,.498,'#b17b45')
    box(.332*j,.016,0,.003,.208,.254,'#f7ebd6')
    for(let k=-3;k<=3;k++)box(.335*j,.014,k*.022,.003,.091,k%2?.014:.006,navy)
    box(0,.236,.148*j,.65,.009,.197,'#d39a59')
    box(j*.304,0,.252,.009,.462,.003,'#b67640')
   }
   box(0,.25,0,.648,.003,.003,'#9b6835')
   box(0,.238,0,.656,.02,.059,'#efb963')
  },simple)
  const docket=card(g,-.063,.251,.081,.277,.174,texture(256,160,q=>{
   q.fillStyle='#f4ecda';q.fillRect(0,0,256,160)
   q.fillStyle=c;q.fillRect(0,0,256,39);q.fillStyle='#fff'
   q.font='bold 24px sans-serif';q.fillText(name,14,29,214)
   q.fillStyle='#393938'
   for(let i=0;i<4;i++)q.fillRect(12,52+10*i,[118,149,95,130][i],4)
   for(let i=0;i<36;i++)q.fillRect(13+6*i,106,1+(i*5)%4,37)
   for(const x of [190,219]){
     q.fillRect(x,69,6,22);q.beginPath();q.moveTo(x-9,73);q.lineTo(x+3,54);q.lineTo(x+15,73);q.fill()
   }
  }))
  docket.rotation.x=-PI/2
  label(g,0,.063,.269,.289,.082,name,c,'white')
  return g
 }
 function trimPanel(g){
  shape(g,({box,cyl})=>{
   for(const j of [-1,1]){
    box(j*.462,0,.049,.021,.708,.026,'#875327')
    box(0,j*.35,.049,.945,.021,.026,'#d7a368')
    for(const k of [-1,1]){
     cyl(j*.424,k*.306,.064,.017,.014,steel,PI/2)
     box(j*.424,k*.306,.072,.023,.003,.003,navy,0,0,j*k*.53)
    }
   }
  },paint)
  return g
 }
 function peach(x,y,z,...args){return trimPanel(produceBoard(prop(x,y,z),...args))}
 function greet(person,line,next,text='Talk to '+job.person,offset=-.42){
  let x=person.root.position.x,z=person.root.position.z;
  current=person;person.calling=true
  set(line,[offer(text,x+offset,z+1.35,()=>{person.calling=false;active=true;next()},PI-.18,x,z,2.22,'talk')])
 }
 function finish(what,angle=0){
  done=true;counter=0;special='proof';if(current)current.calling=false;
  const frameZ=id===1?12.9:id===11?5.45:Math.min(5.67,vz-1.71)
  const photo=offer('Take photo',.26,frameZ,()=>{api.proof=true},PI+.044,0,.4,2,'snap')
  if(id===9)photo.via=[[p.x,4.24]]
  if(id===1)photo.via=[[2.6,11.99]]
  set(what,[photo],'Ready for review')
 }
 const api={loaded:false,rev:0,choices:[],info:'',progress:'',root,player,walls,get mode(){return special},get hold(){return !!held},get happy(){return done},get active(){return active},get tools(){return tools},get time(){return jobtime},get moving(){return !!transfer||moves.length>0},setPose(k){palm=k},touch:null}
 // Each plot is a real curb cut. Thin expansion joints, cream brick edging and contact occlusion.
 let depth=vz-1.24
 shape(root,({box})=>{
  if(id===15){
    // Keep the permanent striped bay visible after parking.
    box(0,-.092,(depth+2.68)/2,9.28,.17,depth-2.68,'#84817b')
    return
  }
  box(0,-.09,depth/2,11.52,.169,depth,'#d2c9b6')
  for(let a=-5.5;a<=5.51;a+=1.375)box(a,-.004,depth/2,.012,.006,depth,'#afa18a')
  for(let a=.34;a<depth;a+=1.43)box(0,-.004,a,11.46,.006,.012,'#afa18a')
  box(0,-.042,depth,11.5,.077,.119,'#f7e8c7')
 },simple)
 if(id===15){
  if(depth>2.68)jobSurface(root,'asphalt',[[0,-.004,(depth+2.68)/2,9.28,depth-2.68,'#ffffff']])
 }else{
  const apron=[[0,-.0026,depth/2,11.52,depth,job.yard==='storm'?'#c1c7cb':'#fffdf9']]
  if(id===1)for(const j of [-1,1])for(let i=0;i<6;i++)
    apron.push([j*4.414,.037,2.68+i*1.45,1.83,1.343,i%3===0?'#f5e6d0':'#fff1db'])
  jobSurface(root,'concrete',apron,job.yard==='storm')
 }
 wall(ux,vz,5,2.18)
 // Loading dock and cab are accessible from either end of the apron.
 const rearX=ux-4.037,doorX=ux+.713
 // The entire exchange is one action. Allow the hinges to clear the carrier
 // before walking in. Both stops use the same deck datum and sign stack.
 let transfer=null
 api.gate=[0,0]
 function freight(unload,bundle,next){
   const task=offer(id===5?'Pick up box':unload?'Unload':'Load signs',rearX,vz+.057,()=>{
    const pack=unload?bundle:held
    transfer={t:0,unload,pack,next}
    if(unload){pack.visible=true;api.loaded=false}
    held=null;special='cargo'
    player.root.rotation.y=PI/2;p.set(rearX,0,vz+.057)
    set('Power doors opening. Stand clear.',[],unload?'Delivery':'Pickup')
    bus.fx('unlatch',.43)
   },PI/2,ux-2.528,vz,1.995,'cargo')
   task.via=[[rearX,vz-2.29]]
   return task
 }
 function exchange(dt){
   const a=transfer,{pack,unload,next}=a,last=a.t,t=a.t+=dt
   api.gate[0]=ease((t-.085)/.983)*(1-ease((t-4.28)/.905))
   api.gate[1]=ease((t-.384)/1.033)*(1-ease((t-3.975)/.88))
   if(last<.388&&t>=.388)bus.fx('unlatch',.23,.934)
   if(last<1.26&&t>=1.26)set(id===5?'Lifting Sam’s box from the van.':unload?'Lifting both signs out of the rack.':'Sliding both signs into the rack.',[],id===5?'1 box':'2 signs')
   const approach=ease((t-1.136)/.987),back=ease((t-3.095)/.957)
   const prev=p.x
   p.y=-.042
   p.x=mix(rearX,ux-2.821,approach-back);p.z=vz+.057*(1-approach+back)
   // Lower the bundle into the slot, or lift it clear before withdrawing.
   const w=ease((t-2.204)/.807),rack=unload?1-w:w
   const bend=ease((t-1.771)/.464)*(1-ease((t-2.966)/.477))
   const grip=unload?ease((t-1.751)/.473):1-ease((t-2.987)/.381)
   pack.position.set(mix(p.x+(id===5?.511:.424),ux-2.09,rack),mix(id===5?1.026:1.228,id===5?.925:1.087,rack)+.053*sin(rack*PI),mix(p.z,vz,rack))
   pack.rotation.set(0,-PI/2,0)
   let d=Math.abs(p.x-prev)
   player.pose(dt,d/Math.max(.00001,dt),'stow',bend,0,back>0?-1:1)
   if(grip)for(let j of [-1,1])player.reach(j,pack,-j*(id===5?.322:.411),id===5?.034:-.119+.076*rack,id===5?.104:.012,grip)
   if(last<2.94&&t>=2.94)bus.fx('stamp',.29,.88)
   if(last<3.923&&t>=3.923)set('Closing the rear doors.',[],id===5?'1 box':'2 signs')
   if(last<4.77&&t>=4.77)bus.fx('shut',.38,.91)
   if(last<5.124&&t>=5.124)bus.fx('shut',.48,1.025)
   if(t>=5.363){
    api.gate.fill(0);transfer=null;special=''
    if(unload)held=pack
    else{pack.visible=false;api.loaded=true}
    next()
    const choice=api.choices[0]
    choice.via=[[rearX,vz-2.29],[choice.x,vz-2.29]]
   }
 }
 function loadSigns(){
   set('Stow both signs in the back of the van.',[freight(false,null,()=>{
    set('Both signs are secure. Drive to Battlefield Mall.',[offer('Get in',doorX,vz-2.211,()=>{api.returnTrip=true},PI,doorX,vz-1.16,2.25,'enter')])
   })],'2 signs')
 }
 if(id===8||id===2){
  fascia(id===8?'PARK WEST   •   SIGNS':'PARK WEST   •   PRINT','#016869',id===8?'PREPAID PICKUP':'PRINT PROOFS')
  let jo=cast(2,3.39,1.38,-.32,.99)
  counterTop(0,.89,5.73,.925,'#a46839')
  for(let i=0;i<5;i++)shape(root,({cyl})=>{cyl(-3.8+i*.11,.79,.51+(i%2)*.28,.102,1.18+.13*(i%3),[oat,sun,blue,red,'#eee8db'][i],0,0,.09)},simple)
  if(id===8){
   label(root,0,.49,1.319,3.02,.524,'HUMAN HANDS   •   PICKUP','#1550ba')
   let signs=[peach(-1.78,1.313,.87),peach(-.593,1.313,.87,'PEARS','#bee585'),peach(.593,1.313,.87,'APPLES','#ffe5a1'),peach(1.78,1.313,.87)]
   signs.forEach((o,k)=>{if(k===1||k===2){
   let fruit=['', '#9ac225','#b31327'][k];shape(o,({ell,dot})=>{ell(0,-.142,.132,.155,.15,.073,fruit);if(k===1)dot(0,-.039,.139,.077,.1,.06,fruit);dot(.052,.021,.165,.065,.024,.019,'#446a32',0,0,.45)},simple)
  }})
  let picked=0;
   const collect=()=>{
    let choices=[]
    signs.forEach((g,i)=>{if(g.userData.taken)return;let x=g.position.x;
     const choice=offer(['Peaches','Pears','Apples','Peaches'][i],x,1.645,()=>{
      if(i===1||i===2){say(i===1?'That one says pears. Nia needs peaches.':'Those are apples. Look for peaches.');return}
      g.userData.taken=true;picked++;
      if(picked===1){carry(g);collect()}else{held.attach(g);g.position.set(.058,.041,-.135);g.rotation.set(0,0,0);loadSigns()}
     },PI,x,.97,1.91,'lift')
     choice.panel=g;choices.push(choice)
    })
    set('Choose '+(picked?'the other':'the first')+' FRESH PEACHES sign on the counter.',choices,picked+' of 2 signs')
   }
   current=jo;active=true;collect()
  }else{
   let data=[['GATES OPEN AT 6','GATES OPEN AT 8'],['SATURDAY • MAY 9','SUNDAY • MAY 9'],['BOOTH 417','BOOTH 471'],['FREE PARKING','FREE PAKRING']],k=0
   let panels=[],correction,applied=0
   function nextPair(){
    if(k===0)api.printReady=true
    if(k===1){finish('Both copies match the order. Photograph the corrected proofs.');return}
    panels.forEach(o=>{Shop.release(o)});panels=[]
    let bad=[1,0,0,1][k]
    for(let j of [0,1]){
     let g=prop(-1.37+2.74*j,1.586,.794);panels.push(g)
     shape(g,({box,cyl})=>{
       box(0,0,0,2.56,1.31,.081,jade)
       for(const j of [-1,1]){
         box(j*1.244,0,.035,.034,1.293,.052,honey)
         box(j*.923,.642,.047,.209,.092,.058,navy)
         cyl(j*.923,.652,.077,.026,.009,steel,PI/2)
         box(j*.96,-.61,-.151,.146,.125,.38,'#5f4537')
       }
     })
     label(g,0,.291,.044,2.398,.58,'FESTIVAL   •   66','#472583','#ffe277')
     label(g,0,-.273,.045,2.398,.49,data[k][+(j===bad)],oat,navy)
    }
    set('Order says “'+data[k][0]+'”. Which poster needs a correction?',[0,1].map(j=>offer(j?'Right':'Left',j?1.37:-1.37,1.611,()=>{
      if(j!==bad)return say('That copy matches the order. Check the other one.')
      bus.fx('stamp');correction=label(panels[j],0,-.273,.06,2.398,.49,data[k][0],jade,'white')
      correction.scale.x=.001;applied=jobtime;k++
      nextPair()
     },PI,j?1.37:-1.37,.8,2.39,'point')),'Check the time')
   }
   // Apply a new strip from left to right, keeping the printed characters at full size.
   extra=()=>{
     if(!correction)return
     const t=ease((jobtime-applied)/.435)
     correction.scale.x=Math.max(.001,t);correction.position.x=-1.199*(1-t)
     correction.material.map.repeat.x=Math.max(.001,t)
     if(t===1)correction=null
   }
   const pencil=prop(0,0,0);pencil.visible=false
   shape(pencil,({cyl})=>{
    cyl(0,0,0,.017,.241,sun,PI/2);cyl(0,0,-.111,.016,.049,navy,PI/2)
   })
   contact=kind=>{
    pencil.visible=kind==='point'
    if(pencil.visible){
     const t=api.fraction||0,k=ease(t/.377)*(1-ease((t-.723)/.267))
     pencil.position.set(p.x+.155-.235*ease((t-.32)/.384),1.347-.125*(1-k),1.17-.191*k)
     player.reach(-1,pencil,0,0,.068,ease(t/.25)*(1-ease((t-.812)/.166)))
    }
   }
   current=jo;active=true;nextPair()
  }
 }
 if(id===9){
  const nia=cast(8,0,.39,0,1);current=nia;api.poster=nia
  const fresh=group(nia.root,.276,1.287,.514)
  shape(fresh,({ell,dot,cyl})=>{
   ell(-.022,0,0,.068,.083,.076,'#ff821b')
   ell(.026,0,0,.064,.082,.073,'#f26021')
   cyl(0,.079,0,.006,.045,'#72422e')
   dot(.037,.094,0,.044,.016,.019,'#4e8b31',0,0,.28)
  },simple)
  counterTop(0,1.284,4.69,1.008);let waiting=[]
  shape(root,({box,dot,cyl})=>{
   for(let j of [-1,1])cyl(2.358*j,1.536,.533,.049,3.089,wood)
   for(let i=0;i<16;i++){let k=i%2?'#fcf2d1':red;let x=(i-7.5)*.365;
    box(x,3.01,.596,.366,.095,2.921,k,.11)
    box(x,2.737,2.017,.366,.229,.089,k);dot(x,2.621,2.019,.181,.11,.046,k)}
   for(let i=0;i<4;i++){
    let u=(i-1.5)*1.12
    for(let d of [-1,1])box(u,1.089,1.298+.351*d,1.08,.16,.046,honey)
    for(let j=0;j<23;j++){let a=u-.422+j%5*.196+.016*cos(j),b=1.033+(j%3)*.238,h=1.183+.051*sin(i*j)
     dot(a,h,b,.115,.108,.117,[red,'#ff7e1b','#efa529','#fb6726'][j%4]);dot(a+.031,h+.106,b,.048,.021,.023,jade)}
   }
   for(let j of [-1,1]){box(2.93*j,.684,1.566,.091,1.356,.091,wood);box(2.93*j,.058,1.577,.618,.088,.547,wood)}
  },simple)
  for(let i=0;i<3;i++)waiting.push(cast([1,6,7][i],-.399+i*.674,2.409+i*.395,-PI+.324,.967+.035*i))
  planter(-2.367,1.885);planter(2.37,1.875)
  const bundle=prop(ux-2.09,1.087,vz)
  trimPanel(produceBoard(group(bundle)));trimPanel(produceBoard(group(bundle,.058,.041,-.135)))
  bundle.visible=false;api.loaded=true;let index=0
  // The two screw slots let the panel tilt. The spirit level tilts with the frame.
  taskModel(root,'Toolbox',-2.67,.002,.71)
  shadow(root,-2.67,.71,.92,.66)
  const level=prop(0,0,0),bubble=group(level,0,.017,.044)
  level.visible=false
  shape(level,({box,cyl,ell})=>{
   box(0,0,0,.751,.089,.065,'#f8ad20')
   box(0,-.041,0,.742,.012,.072,navy)
   for(let j of [-1,1]){
    box(j*.367,.003,0,.034,.098,.077,navy)
    box(j*.249,.003,.034,.137,.041,.013,'#5d351b')
    box(j*.249,.003,.043,.127,.026,.011,'#273651')
    cyl(j*.337,.005,.036,.009,.012,steel,PI/2)
   }
   box(0,.015,.034,.259,.066,.021,navy)
   cyl(0,.017,.044,.024,.227,'#adf541',0,0,PI/2)
   for(let j of [-1,1])box(j*.032,.017,.069,.005,.055,.004,'#152934')
  },paint)
  shape(bubble,({ell})=>ell(0,0,.024,.026,.016,.006,'#fffef3'),simple)
  let stage='',timer=0,board=null
  contact=(kind,power)=>{
    fresh.position.y=done?1.467+.049*sin(3.31*jobtime):1.291+.012*sin(4*jobtime)
    fresh.position.z=done?.532:.558
    nia.reach(1,fresh,0,-.078,-.028)
    if(transfer)return
    // Once the second walk begins, grip the remaining panel instead of reaching back.
    const item=held&&installing&&!api.fraction?held:installing||held
    if(item){
     for(let j of [-1,1])player.reach(j,item,-j*.411,-.119,.012)
    }else if(kind==='level'&&board){
      player.reach(1,board,.421,-.137,.064,sat(power*2.82))
    }
  }
  function tilt(a){
   board.rotation.z=a
   bubble.position.x=sat(a*.433,-.081,.081)
   api.signAngle=a
  }
  function inspect(g){
   board=g;board.add(level);level.position.set(0,.417,0);level.visible=true
   stage='settle';timer=0;special='inspect'
   set('One sign slipped on its bracket. Check the bubble. ',[],'Final check')
  }
  function spot(){
   stage='choose'
   set('Which edge needs a lift to get the sign straight?',[
    offer('Left edge',3.757,2.475,()=>say('That edge is high. Give the other side a lift.'),-2.275,2.552,1.636,1.478,'look'),
    offer('Right edge',3.624,2.18,()=>{stage='lock';timer=0;tilt(0);bus.fx('tick',.26,.92);set('The bubble is centered. Tightening the bracket.',[],'Level')},PI,3.311,1.636,1.324,'level')
   ],'Final check')
  }
  const install=()=>{
   let side=index?1:-1
   set(index?'Set up the other sign on the right stand.':'Put up the first sign on the left stand.',[offer('Mount sign',side*2.93,2.179,()=>{
    let piece=held.children.at(-1);root.attach(piece);piece.rotation.set(0,0,0);lift(piece,side*2.93,1.565,1.561,0);index++;bus.fx('stamp',.66)
    installing=piece;moves.at(-1).after=()=>installing=null
    if(index===2){
     held=null;set('Check that both signs are secure.',[],'2 of 2 signs')
     moves.at(-1).after=()=>{installing=null;inspect(piece)}
     return
    }
    install()
   },PI,side*2.93,1.561,1.842,'lift')],index+' of 2 signs')
  }
  set('Take Nia’s signs out of the van.',[freight(true,bundle,install)])
  extra=(dt,kind,power)=>{
   timer+=dt
   if(stage==='settle'){
    const a=ease(timer/1.05)
    tilt(-.178*ease(timer/.36)-.029*sin(PI*sat((timer-.27)/.25)));p.x=mix(2.93,3.757,a);p.z=mix(2.179,2.475,a)
    player.root.rotation.y=angleTo(PI,4.008,a)
    api.sideStep=1.6*sin(a*PI)
    if(a>=1){api.sideStep=0;spot()}
   }else if(stage==='choose'&&kind==='level'){
    tilt(-.178*(1-ease((power-.2)/.755)))
   }else if(stage==='lock'){
    bubble.position.x=.024*Math.exp(-timer*10)*sin(timer*34)
    level.position.y=.417+.39*ease((timer-.29)/.32)
    level.position.z=.168*ease((timer-.29)/.32)
    if(timer>.594){
     level.visible=false;stage='finished';finish('Both signs are straight. Get the whole booth in the photo.')
    }
   }
   if(done)for(let i=0;i<3;i++){
    let c=waiting[i];c.root.position.x=mix(c.root.position.x,-.096+i*.641,sat(dt*3));c.root.position.z=mix(c.root.position.z,2.202+i*.361,sat(dt*3))
   }
  }
 }

 if(id===0||id===5){
  const moving=id===0
  fascia(moving?'PARK EAST   •   LOFTS':'C-STREET   •   SHIPPING',moving?'#18465c':'#85343a',moving?'RESIDENT LOADING':'SUPPLY DELIVERY')
  current=moving?cast(0,-3.86,1.22,.4):cast(5,1.68,.61,-.37)
  active=true
  if(moving){
   shape(root,({box,pipe,cyl})=>{
    for(let n=-7;n<=7;n++)box(2.09+.125*n,.313,1.16,.01,.006,.975,'#526f84')
    for(const j of [-1,1])for(const k of [-1,1]){
     const x=2.09+k*.81,z=1.16+j*.45
     box(x,.175,z,.157,.096,.104,steel)
     cyl(x,.107,z+j*.041,.064,.014,steel,PI/2)
     cyl(x,.107,z+j*.053,.024,.017,navy,PI/2)
    }
    box(2.09,.25,1.16,2.07,.123,1.084,'#2e5474')
    for(let j of [-1,1]){pipe([[3,.2,1.17+.4*j],[3.02,1.21,1.17+.4*j],[2.83,1.28,1.17+.4*j]],.041,steel)
     for(let a of [-1,1])cyl(2.09+a*.81,.107,1.16+j*.45,.113,.074,navy,PI/2)}
    box(2.837,1.274,1.17,.091,.09,.846,red)
   },paint)
   wall(2,1.16,2.05,1.12);shadow(root,2.1,1.18,3.23,1.65)
   const prior=parcel(2.739,.511,1.21,'LINENS',jade,.8)
   prior.rotation.y=-.043
   shadow(root,2.739,1.21,.84,.71,.325)
   const box=parcel(-2.34,.244,1.4,'DISHES',red)
   box.userData.shade=shadow(root,-2.34,1.4,1.05,.92)
   set('Lift Mia’s last box of dishes.',[fetchItem(box,'Pick up box',[-2.34,2.055],[-2.34,1.4,.88],()=>{
    set('Place the box on the blue cart.',[deliver('Stack box',2.09,2.022,PI,[2.09,1.34,1.4],[2.09,.555,1.34],()=>finish('That’s the last box. Show Mia the cart.'))],'Last box')
   })],'Moving day')
  }else{
   counterTop(.3,1.03,3.94,.868,'#85432e')
   label(root,.3,.433,1.466,2.796,.447,'C-STREET   •   SUPPLIES',navy)
   shape(root,({box,cyl})=>{
    box(1.378,1.033,1.051,.536,.285,.303,navy)
    box(1.378,1.063,1.209,.456,.133,.022,'#8bd4c8')
    for(let i=0;i<3;i++)cyl(-1.36+i*.236,1.19,.974,.09,.635,i?oat:honey)
   })
   const receipt=prop(1.378,1.175,1.047)
   shape(receipt,({box})=>{
     box(0,.113,0,.308,.227,.005,oat)
     for(let i=0;i<6;i++)box(-.026,.036+i*.031,.004,i%2?.198:.214,.008,.003,navy)
   },simple)
   receipt.visible=false
   let printed=0
   extra=()=>{
     if(!receipt.visible)return
     const f=ease((jobtime-printed)/.52)
     receipt.scale.y=.01+.99*f;receipt.rotation.x=-.229*f
   }
   const pack=parcel(ux-2.09,.925,vz,'MAILERS',blue)
   pack.visible=false
   set('Get Sam’s box of mailers from the back of the van.',[freight(true,pack,()=>{
    set('Carry the box to Sam’s counter.',[deliver('Deliver box',.06,1.936,PI,[.06,1.06,1.7],[.06,1.121,1.194],()=>{
      printed=jobtime;receipt.visible=true
      finish('One box delivered. Send Sam a photo.')
    })],'C-Street delivery')
   })],'One box')
  }
 }
 function seasonalYard(type){
  current=cast({leaves:14,lights:15,tree:16,storm:13}[type],-4.44,2.05,.54)
  active=true
  shape(root,({box})=>{
   box(0,.009,6.36,6.72,.054,8.88,type==='leaves'?'#85823d':'#587c48')
   for(let j of [-1,1])for(let i=0;i<6;i++)box(j*4.414,.011,2.68+i*1.45,1.83,.046,1.343,'#bdaf97')
  },simple)
  const action=(label,x,z,angle,duration,run)=>{
   const o=offer(label,x,z,run,angle,x,z,1.35,'yard')
   o.duration=duration;o.when=.999
   return o
  }
  const progress=()=>api.intent?.mode==='yard'?api.fraction:0
  if(type==='leaves'){
   const rows=[],rake=prop(0,0,0)
   rake.visible=false
   taskModel(rake,'Rake')
   const colors=['#a94721','#d68426','#dcab38','#924028','#e46c22'].map(c=>new T.Color(c))
   for(let j=0;j<3;j++){
    const count=111,geo=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(count*15),3)
    const rgb=[],idx=[],leaves=[]
    for(let k=0;k<count;k++){
     const a=k*2.39996+j*7,r=.66*Math.sqrt((k+1)/count),h=.454*(1-r/1.13)
     const base=5*k,c=colors[k%colors.length]
     for(const shade of [.82,.88,.96,.7,1.14])rgb.push(shade*c.r,shade*c.g,shade*c.b)
     idx.push(base,base+1,base+4,base+1,base+2,base+4,base+2,base+3,base+4,base+3,base,base+4)
     leaves.push({x:(j-1)*1.55+.793*sin(k*32.71+j),z:6.026+.738*cos(k*14.11),a,r,
      X:r*cos(a),Z:6.69+r*.79*sin(a),Y:.051+h*(.5+.5*sin(k*5+j)),
      radius:.075+.044*sin(k*13.41),start:(k%3+.135+.144*cos(k))/3})
    }
    geo.setAttribute('position',pos);geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.setIndex(idx)
    const leavesMesh=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
    leavesMesh.frustumCulled=false;root.add(leavesMesh)
    rows.push({leaves,pos,previous:-1})
   }
   let lane=0
   function sweep(){
    const task=action('Rake leaves',-1.55+lane*1.55,7.42,PI,2.76,()=>{
     if(++lane===3){rake.visible=false;finish('The leaves are piled up. Get a photo of the clean yard.')}
     else sweep()
    })
    set('Pull the loose leaves into one pile.',[task],'Raking · '+(lane+1)+' of 3')
   }
   extra=()=>{
    const f=progress(),stroke=f*3%1,pull=ease(stroke/.68)*(1-ease((stroke-.68)/.32))
    // Lead with the rake head on each stroke. Lift the tines on recovery.
    const lift=sin(PI*sat((stroke-.68)/.32)),fan=(lane-1)*pull
    api.crouch=f&&lane<3?.135*(1-pull)*sin(PI*f)**.35:null
    rake.visible=lane<3&&!!f
    rake.position.set(p.x+.117*cos(3*TW*f)-.184*fan,.082+.211*lift,p.z-1.18+.64*pull)
    rake.rotation.set(.645-.45*pull,.187*cos(TW*stroke),-.265*fan)
    if(rake.visible)rake.position.y+=.12*Math.abs(fan)
    rows.forEach((row,i)=>{
     const t=i<lane?1:i===lane?f:0
     if(t===row.previous)return
     row.previous=t
     const {pos,leaves}=row
     for(let k=0;k<leaves.length;k++){
      const v=leaves[k],m=ease((t-v.start)/.202),flutter=sin(PI*m)
      const a=v.a+m*2.13,x=mix(v.x,v.X,m)+.14*sin(a*2)*flutter,z=mix(v.z,v.Z,m)
      const y=mix(.057,v.Y,m)+(.19+.146*cos(v.a))*flutter
      const dx=v.radius*cos(a),dz=v.radius*sin(a),n=k*5
      pos.setXYZ(n,x-dx,y,z-dz);pos.setXYZ(n+1,x-.57*dz,y+.026*flutter,z+.57*dx)
      pos.setXYZ(n+2,x+dx,y+.009+.072*flutter,z+dz);pos.setXYZ(n+3,x+.48*dz,y,z-.48*dx)
      pos.setXYZ(n+4,x,y+.027,z)
     }
     pos.needsUpdate=true
    })
   }
   contact=()=>{if(rake.visible)for(let j of [-1,1])player.reach(j,rake,0,1.26+j*.144,0)}
   extra();sweep()
  }else if(type==='lights'){
   const cords=[],bins=[]
   for(let j=0;j<3;j++){
    const strand=prop((j-1)*2.08,1.94,1.36)
    cords.push(strand)
    shape(strand,({pipe,dot,cyl})=>{
     pipe([[-1.04,0,0],[0,-.23,0],[1.04,0,0]],.014,'#21342e')
     for(const j of [-1,1])cyl(j*1.036,0,0,.032,.078,'#999891')
     for(let i=0;i<10;i++){
      const x=-.94+i*.208,y=.21*x*x-.26
      cyl(x,y,0,.021,.073,'#203631')
      dot(x,y-.079,0,.052,.083,.052,['#ce2839','#efb73a','#288467','#427aab'][i%4])
      dot(x-.019,y-.068,.046,.009,.022,.008,'#fff6db')
     }
    })
    const coil=prop(-.24+j*.24,.44,2.86);bins.push(coil);coil.visible=false
    shape(coil,({pipe,dot,cyl})=>{
     for(let i=0;i<3;i++)pipe(Array.from({length:16},(_,k)=>[.113*cos(k*TW/15),i*.024,.174*sin(k*TW/15)]),.015,'#243a31',16)
     for(let i=0;i<10;i++){
      const x=.104*cos(i*TW/10),z=.178*sin(i*TW/10)
      dot(x,.058+.018*sin(i*3),z,.029,.031,.042,['#ce2839','#efb73a','#288467','#427aab'][i%4],0,i*TW/10)
     }
     cyl(0,.049,0,.026,.34,'#b6925a',PI/2)
    })
   }
   shape(root,({box})=>{
    for(let x of [-3.12,-1.04,1.04,3.12])box(x,1,1.36,.069,2.02,.069,wood)
    box(0,.238,2.86,1.05,.421,.65,'#18665e')
    for(let j of [-1,1]){
     box(.538*j,.46,2.86,.047,.044,.719,'#114344')
     box(0,.46,2.86+.339*j,1.12,.044,.044,'#114344')
     box(0,.377,2.86+.335*j,.272,.061,.038,'#0c3c38')
    }
   })
   let i=0,strand=null
   function unhook(){
    const o=action('Unclip strand',(i-1)*2.08,1.99,PI,i===1?3.1:4.14,()=>{
     cords[i].visible=false;bins[i].visible=true
     bins[i].position.set((i-1)*.24,.458,2.86);bins[i].scale.setScalar(1);bins[i].rotation.set(0,0,0)
     bus.fx('tick',.13,.96)
     if(++i<3)unhook()
     else finish('All three strands are packed. Photograph the porch.')
    })
    strand=o
    set('Take down the unplugged Christmas lights.',[o],'Porch lights · '+(i+1)+' of 3')
   }
   // Release one clip at a time, wind the lights, carry the loose coil
   // to the tote, then crouch and let go. The tote remains on the porch.
   let grip=0
   extra=dt=>{
    const f=progress(),r=cords[i],coil=bins[i]
    api.sideStep=0;api.crouch=null
    // The strand just finished still owns the last frame of its own motion.
    if(!r||!f||api.intent!==strand)return
    const side=i-1,u=2.08*side,wind=ease((f-.195)/.215),walk=ease((f-.44)/.32)
    const turn=ease((f-.36)/.17),face=ease((f-.66)/.103),drop=ease((f-.747)/.172)
    const a=angleTo(PI,-side*PI/2,turn)
    const yaw=angleTo(a,0,face),x=mix(u,.24*side,walk),z=mix(1.99,2.244,walk)
    api.sideStep=Math.hypot(x-p.x,z-p.z)/Math.max(.001,dt)
    p.x=x;p.z=z;player.root.rotation.y=yaw;api.intent.angle=yaw
    const left=ease((f-.043)/.145),right=ease((f-.128)/.133)
    r.rotation.z=.255*(left-right)
    r.position.set(u+.17*(left-right),1.94-.133*(left+right)-.31*wind,1.36+.197*left)
    r.scale.set(1-.447*(left+right),1-.66*wind,1)
    r.visible=wind<1
    coil.visible=wind>.04
    coil.scale.setScalar(.28+.72*wind)
    coil.rotation.set(.47*(1-drop),yaw,.128*sin(12*PI*f)*(1-drop))
    const dist=mix(.458,.616,drop)
    coil.position.set(x+dist*sin(yaw),1.206+.026*sin(f*PI*12)*(1-drop)-.748*drop,z+dist*cos(yaw))
    grip=ease(f/.12)*(1-ease((f-.898)/.078))
    if(f>.747)api.crouch=.82*drop*(1-ease((f-.909)/.091))
   }
   contact=()=>{
    if(i>=3||!progress())return
    const f=progress()
    for(const j of [-1,1]){
     if(f<.33)player.reach(j,cords[i],-j*.43,-.11,0,grip)
     else player.reach(j,bins[i],j*.126,.019,0,grip)
    }
   }
   unhook()
  }else if(type==='tree'){
   const tree=prop(-2.12,.12,7.06)
   shape(tree,({cyl,pipe,dot})=>{
    cyl(0,1,0,.065,2,wood)
    for(let i=0;i<12;i++)for(let k=0;k<8;k++){
     const a=k*PI/4+i*1.8,r=.47-i*.034,h=.42+i*.14
     pipe([[0,h,0],[.58*r*sin(a),h-.043,.58*r*cos(a)],[r*sin(a),h+.056,r*cos(a)]],.028,'#34452d',4)
     dot(r*sin(a)*.58,h,r*cos(a)*.58,r*.53,.164,r*.52,['#245843','#163f33','#316449'][i%3])
     for(let j of [-1,1]){
       const t=a+.22*j
       dot(r*.9*sin(t),h+.063,r*.9*cos(t),.049,.048,r*.45,j===1?'#376f52':'#26573d',-.29,t)
     }
    }
   })
   const load=action('Load tree',rearX,vz,PI/2,4.71,()=>{
    tree.visible=false;api.gate=[0,0];api.treeLoaded=true;bus.fx('shut',.42)
    finish('The tree is in the van. Photograph the cleared yard.')
   })
   load.via=[[-4.12,9.48],[-4.12,vz-2.72],[rearX,vz-2.36]]
   let carrying=false
   const liftTree=action('Pick up tree',-2.12,7.59,PI,1.52,()=>{
    carrying=true;set('Carry the fir to the rear doors.',[load],'Tree pickup · 2 of 2')
   })
   set('Haul away the Christmas tree for recycling.',[liftTree],'Tree pickup · 1 of 2')
   const center=new V()
   let release=0,previousLoad=0
   extra=dt=>{
    api.sideStep=0;api.crouch=null
    if(api.treeLoaded)return
    const f=progress(),t=carrying?1:ease((f-.172)/.782),loading=api.intent===load?f:0
    if(!carrying&&!f)return
    if(!carrying&&f)api.crouch=.446*sin(PI*ease(f/.96))
    const a=player.root.rotation.y,k=ease((loading-.447)/.227)
    const approach=ease((loading-.255)/.223),retreat=ease((loading-.646)/.17)
    if(loading){
     const x=mix(rearX,ux-2.84,approach-retreat)
     api.sideStep=Math.abs(x-p.x)/Math.max(.001,dt);p.x=x
     api.crouch=.27*approach*(1-retreat)
     if(!previousLoad)bus.fx('unlatch',.31)
     if(previousLoad<.64&&loading>=.64)bus.fx('stamp',.19,.82)
    }
    previousLoad=loading
    release=ease((loading-.45)/.109)
    api.gate[0]=ease(loading/.216)*(1-ease((loading-.815)/.166))
    api.gate[1]=ease((loading-.044)/.211)*(1-ease((loading-.777)/.182))
    tree.rotation.order='YXZ'
    tree.rotation.y=angleTo(a+PI/2,PI/2,ease((loading-.271)/.19))
    tree.rotation.x=t*PI/2
    tree.rotation.z=.057*sin(PI*t)+.019*sin(jobtime*7)*t*(1-k)
    center.set(0,1,0).applyEuler(tree.rotation)
    const bob=.024*sin(jobtime*8)*t*(1-k),d=.53+.047*t
    const y=1.12+bob+.089*sin(PI*t)+.12*approach*(1-k)-.218*k
    tree.position.set(mix(p.x+d*sin(a),ux-1.15,k)-center.x,y-center.y,mix(p.z+d*cos(a),vz,k)-center.z)
   }
   contact=()=>{
    if(api.treeLoaded||(!carrying&&!progress()))return
    const grip=(carrying?1:ease(progress()/.196))*(1-release)
    // While turning the tree end-first, slide the far hand down the
    // trunk so the arms stay within reach until the tree slides into the van.
    const turn=api.intent===load?ease((progress()-.271)/.19):0
    const tilt=tree.rotation.x/(PI/2)
    for(const j of [-1,1])player.reach(j,tree,0,1+j*.24-(j===1?.25:0)*turn,(.074*j*(1-tilt)+.118*tilt),grip)
   }
  }else{
   // Inspect from the ground as a shower passes. The proof camera records each hazard.
   shape(root,({box,pipe,dot})=>{
    for(let i=0;i<12;i++)box(1.08+i*.29,.71,4.06,.256,1.39,.075,'#96775a',0,0,i>5?-.64:0)
    for(const y of [.42,1.04])box(1.85,y,4,1.85,.123,.09,wood)
    pipe([[-3.1,.19,6.6],[-2.1,.21,6.02],[-.88,.16,6.19]],.093,'#543828')
    for(let i=0;i<7;i++){
     pipe([[-2.1,.22,6.02],[-1.38,.21,6+i*.11],[-.82+i*.21,.17,5.2+i*.32]],.031,wood)
     dot(-.82+i*.21,.21,5.2+i*.32,.25,.18,.24,'#475936')
    }
   })
   // A continuous skin of shallow rainwater, with the existing impact
   // rings just above it. Soften the shore against the grass and let the
   // overcast environment reflect at glancing angles on mobile too.
   const waterSkin=new T.MeshPhysicalMaterial({color:0x355052,roughness:.165,metalness:.04,
     clearcoat:.86,clearcoatRoughness:.13,envMapIntensity:1.14,transparent:true,
     opacity:.71,depthWrite:false,side:T.FrontSide})
   const waterVerts=[],waterFaces=[]
   // Trace the outer envelope of the five pools without overlapping faces.
   for(let i=0;i<=112;i++){
     const x=-2.88+5.76*i/112
     let lo=Infinity,hi=-Infinity
     for(let k=0;k<5;k++){
       const r=(x+2-k)/.9
       if(Math.abs(r)>1)continue
       const mid=8.86+.37*sin(k*4),half=.472*Math.sqrt(1-r*r)
       lo=Math.min(lo,mid-half);hi=Math.max(hi,mid+half)
     }
     for(let k=0;k<=5;k++)waterVerts.push(x,.061+.003*sin(i*1.27+k*1.71),
       mix(lo,hi,k/5)+.041*sin(i*.825+k)+.019*cos(1.87*i))
     if(i)for(let k=0;k<5;k++){
       const n=(i-1)*6+k
       waterFaces.push(n,n+1,n+6,n+6,n+1,n+7)
     }
   }
   const pool=new T.BufferGeometry()
   pool.setAttribute('position',new T.Float32BufferAttribute(waterVerts,3))
   pool.setIndex(waterFaces);pool.computeVertexNormals()
   const puddle=new T.Mesh(pool,waterSkin)
   puddle.receiveShadow=true;puddle.name='Rainwater';root.add(puddle)
   // A broken spray of leaves flutters at the exposed tip of the limb.
   const spray=prop(-1.16,.19,5.87)
   shape(spray,({pipe,dot})=>{
    for(let j=0;j<4;j++){
     const t=j*.79-.51
     pipe([[0,0,0],[.41*sin(t),.16,-.41*cos(t)],[.72*sin(t),.33,-.72*cos(t)]],.017,wood,5)
     for(let k=0;k<7;k++){
      const d=.31+.069*k
      dot(d*sin(t)+.069*cos(k*PI),d*.43,-d*cos(t),.072,.019,.142,k%2?'#738541':'#4b662a',-.48,-t,k)
     }
    }
   },simple)
   api.storm=true;city.scene.userData.storm=true
   const rain=new T.BufferGeometry(),drops=new T.BufferAttribute(new Float32Array((780+dripTips.length*2)*6),3)
   rain.setAttribute('position',drops.setUsage(T.DynamicDrawUsage))
   const shower=new T.LineSegments(rain,new T.LineBasicMaterial({color:0xcfe9fd,transparent:true,opacity:.58,depthWrite:false}))
   shower.name='Storm streaks';shower.frustumCulled=false;root.add(shower)
   // The parked vehicle faces +X in the worksite frame. Stop rain at its
   // panels instead of letting bright streaks pass through cabin windows.
   const skin=typeof save!=='undefined'?save.skin:5
   const roofHeight=2.415+(skin===4?.169:skin===6?.399:0)
   const showerField=Array.from({length:780},(_,i)=>{
    const groundX=22*((i*.754877666)%1)-10,z=20*((i*.569840291)%1)
    const tilt=.21+.046*sin(i*2.74),bottom=groundX-tilt*roofHeight-ux
    const roof=Math.abs(z-vz)<.97&&bottom>-2.35&&bottom<1.46
    const hood=Math.abs(z-vz)<.98&&groundX-tilt*1.22-ux>-2.35&&groundX-tilt*1.22-ux<2.58
    return {groundX,z,tilt,base:roof?roofHeight:hood?1.22:.048,speed:11+3*((i*.4571)%1)}
   })
   // Short-lived impact rings on the shallow puddles, in one line batch.
   const rings=new T.BufferGeometry(),splash=new T.BufferAttribute(new Float32Array(20*9*6),3)
   rings.setAttribute('position',splash.setUsage(T.DynamicDrawUsage))
   const streaks=new T.LineSegments(rings,new T.LineBasicMaterial({color:0xdde9f4,transparent:true,opacity:.51,depthWrite:false}))
   streaks.frustumCulled=false;root.add(streaks)
   extra=()=>{
    const gust=.58*sin(jobtime*2.63)+.26*sin(jobtime*6.21)
    spray.rotation.set(.106*gust,.211*gust,.074*sin(jobtime*7.28))
    const wind=.21+.083*gust
    for(let i=0;i<20;i++){
     const u=i%5,q=(jobtime*2.08+.618*i)%1
     const x=u-2+.39*sin(i*2.93),z=8.86+.37*sin(u*4)+.17*cos(i*4.18)
     for(let j=0;j<9;j++){
       const a=j*TW/9,b=a+.61*(1-q*q),k=2*(i*9+j)
       splash.setXYZ(k,x+.214*q*cos(a),.076,z+.151*q*sin(a))
       splash.setXYZ(k+1,x+.214*q*cos(b),.076,z+.151*q*sin(b))
     }
    }
    splash.needsUpdate=true
    for(let i=0;i<780;i++){
     const {groundX,z,tilt,base,speed}=showerField[i]
     const y=10-((jobtime*speed+i*.719)%(10-base))
     const length=Math.min(y-base,speed*.024)
     drops.setXYZ(2*i,groundX-y*tilt,y,z);drops.setXYZ(2*i+1,groundX-(y-length)*tilt,y-length,z)
    }
    // Water clings to the lower leaf tips before gravity pulls it away.
    // Use the shower's line buffer for both the meniscus and its glint.
    for(let i=0;i<dripTips.length;i++){
      const [x,h,z]=dripTips[i],k=1560+i*4
      const t=(jobtime+i*1.617)%(1.42+.61*sin(i*2.11))
      const free=Math.max(0,t-.69),y=Math.max(.044,h-4.905*free*free)
      const r=y>.045?Math.min(.012,t*.017):0
      const u=x+wind*free*free*2
      drops.setXYZ(k,u,y,z);drops.setXYZ(k+1,u,y-r*(1.5+free*8),z)
      drops.setXYZ(k+2,u-r*.62,y-r,z);drops.setXYZ(k+3,u+r*.62,y-r,z)
    }
    drops.needsUpdate=true
   }
   const checks=[['fallen limb',-1.73,6,.46],['damaged fence',2.7,4.06,.84],['whole property',0,1,2]]
   function check(){
    const [title,x,z,y]=checks[counter]
    api.previewShot=counter===2?null:{x,z,y,d:3.38,rise:.7,look:title}
    set('Photograph the '+title+' from a safe distance.',[offer('Take photo',x,counter===2?12:z+2.93,()=>{
     if(counter===2)api.proof=true
     else{api.snapshot=api.previewShot;counter++;check()}
    },PI,x,z,y,'snap')],'Storm check · '+(counter+1)+' of 3')
   }
   check()
  }
 }
 // The .826 m steel deck overlaps its neighbor by 26 mm. All three
 // standing rows, their tire marks and the steering arcs share this grid.
 const lanePitch=.8,lawnFront=2.833,lawnBack=9.834
 function cottage(){
  const siding=['#718f9a','#b1a480','#849982'][[1,6,11].indexOf(id)]
  const wet=job.yard==='storm',fall=job.yard==='leaves',winter=job.yard==='tree'||job.yard==='lights'
  // Use a repeatable grain so the job and its before/after photos match.
  let seed=id*57+1
  function grain(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const slate=jobShingles(grain)
  jobPitchedRoof(root,2.812,4.435,-1.98,5.858,6.14,.306,slate,wet)
  jobMetalCap(root,0,3.008,.567,3.39,1.68,.1,14)
  const glazing=texture(256,256,q=>{
    const g=q.createLinearGradient(0,0,27,256)
    g.addColorStop(0,wet?'#485561':'#9cb9c9');g.addColorStop(.58,'#607e89');g.addColorStop(1,'#243839')
    q.fillStyle=g;q.fillRect(0,0,256,256)
    for(let i=0;i<44;i++){
      const x=i*6,y=143+27*sin(i*.14)-grain()*14
      q.fillStyle=i%2?'#273d3755':'#36494359';q.beginPath();q.arc(x,y,12+grain()*29,0,TW);q.fill()
    }
    for(let side of [0,1])for(let k=0;k<10;k++){
      q.fillStyle=k%2?'#edd2a539':'#d5bb912d'
      q.fillRect(side?252-k*5:k*5,0,5,256)
    }
    q.fillStyle='#ffedc724'
    for(let k=0;k<31;k++)q.fillRect(0,k*8,256,1)
  })
  const panes=[]
  for(let j of [-1,1]){
   panes.push([j*2.994,1.931,.215,1.71,1.68],[j*.276,1.982,.274,.425,.674])
   card(root,j*2.994,1.931,.208,1.712,1.686,glazing)
  }
  jobGlass(root,panes,.46,wet)
  shape(root,({box,cyl,dot})=>{
   box(0,1.78,-2.46,10.44,3.73,4.96,siding)
   for(let i=0;i<18;i++){
    box(0,.12+i*.194,.03,10.45,.018,.031,'#50636a')
    box(0,.136+i*.194,.03,10.45,.013,.039,'#a3b3ae')
   }
   // Ridge flashing, brick stack, cap, and two clay chimney pots.
   box(0,5.271,-1.986,.347,.114,6.19,'#38414a')
   box(-3.39,4.705,-2.86,.912,1.62,.85,'#b6957a')
   for(let k=0;k<11;k++)for(let i=0;i<3;i++){
    const w=k%2?[.228,.456,.228]:[.35,.212,.35]
    const u=-3.846+(i===0?0:i===1?w[0]:w[0]+w[1])+w[i]/2
    box(u,3.98+.144*k,-2.86,w[i]-.009,.133,.87,['#925245','#8e493e','#ac6652'][Math.floor(grain()*3)])
   }
   box(-3.39,5.553,-2.86,1.023,.138,.969,'#a29a8e')
   for(let j of [-1,1]){
    cyl(-3.39+j*.21,5.737,-2.86,.138,.275,'#a56043')
    cyl(-3.39+j*.21,5.878,-2.86,.106,.012,'#322926')
   }
   box(0,2.773,1.36,3.39,.142,.124,oat)
   for(let i=-6;i<=6;i++)box(i*.255,3.005,.556,.019,.055,1.684,'#576a72',.1)
   for(let j of [-1,1]){
    box(2.77*j,4.305,-1.98,5.85,.251,6.14,'#30465a',0,0,-j*.306)
    box(2.77*j,4.256,1.107,5.875,.204,.152,oat,0,0,-j*.306)
    box(5.13*j,1.756,.037,.17,3.56,.23,oat)
    box(j*.936,1.943,.16,.133,.387,.093,'#313d43')
    cyl(j*.936,1.962,.28,.079,.237,'#ffe2a1')
    for(const k of [-1,1])cyl(j*.936,1.962+k*.125,.28,.099,.037,'#27353c')
    // Eaves, copper downspouts, sills and turned porch trim.
    box(j*5.528,3.431,-1.98,.191,.143,6.167,'#778082')
    cyl(j*5.226,1.76,.199,.066,3.38,'#707d7d')
    for(let k of [.74,2.78])box(j*5.222,k,.177,.186,.062,.222,'#56636a')
    box(j*5.387,3.37,.199,.415,.124,.127,'#707d7d',0,0,j*.29)
    box(j*5.226,.097,.369,.146,.113,.42,'#6c7a7a',.21)
    for(let k of [.414,.507,2.549,2.634])box(j*1.32,k,1.16,.209,.062,.217,oat)
    box(j*1.103,2.528,1.16,.107,.687,.105,oat,0,0,j*.76)
    let x=j*2.994;
    box(x,2.894,.132,2.043,.112,.292,oat)
    box(x,1.01,.149,2.106,.104,.346,oat)
    box(x,2.962,.147,2.14,.035,.33,'#ddd1b4')
    box(x,.932,.127,1.929,.054,.211,'#bdb39c')
    for(const s of [-1,1]){
     box(x+s*.901,1.93,.177,.084,1.795,.128,oat)
     box(x+s*.852,1.93,.215,.019,1.729,.019,'#33404a')
     box(x,1.93+s*.865,.194,1.722,.056,.087,oat)
     box(x,1.93+s*.827,.22,1.705,.019,.017,'#44545a')
     box(j*.276+s*.227,1.982,.269,.024,.718,.035,'#6e251b')
     box(j*.276,1.982+s*.35,.269,.47,.024,.036,'#772f22')
    }
    box(j*.276,1.982,.282,.021,.678,.017,'#b05140')
    for(let k=0;k<15;k++)box(x,1.132+k*.113,.205,1.65,.014,.005,'#496676')
    for(let k=0;k<6;k++)box(x-.635+k*.022,1.93,.207,.009,1.62,.006,'#63798a')
    box(x,1.926,.085,1.89,1.829,.139,oat);box(x,1.931,.168,1.713,1.69,.067,'#315568')
    for(let a of [-1,0,1]){
     box(x+a*.423,1.93,.207,.048,1.67,.054,oat)
     box(x,1.927+a*.419,.207,1.69,.048,.052,oat)
    }
    for(let s of [-1,1]){
     box(x+s*1.229,1.926,.108,.415,1.86,.127,jade)
     for(let a=0;a<17;a++)box(x+s*1.229,1.127+a*.1,.18,.361,.028,.059,'#4e8577',-.17)
    }
   }
   for(let i=0;i<11;i++)box(0,3.587+i*.138,.024,9.4-.90*i,.142,.136,siding)
   box(0,1.32,.052,1.49,2.644,.184,oat);box(0,1.275,.17,1.283,2.543,.124,'#a53324')
   for(let i of [-1,1]){box(.276*i,.819,.242,.43,1.24,.048,'#782519');box(.276*i,1.982,.239,.43,.679,.056,'#325670')}
   dot(.496,1.123,.329,.082,.076,.092,honey)
   box(0,.072,.541,2.26,.158,1.08,'#ae9673')
   box(0,.142,.82,.96,.073,.465,'#815031')
   box(0,2.897,.556,3.29,.206,1.68,'#3a4d59',.1)
   for(let j of [-1,1]){box(1.32*j,1.371,1.16,.134,2.804,.143,oat);cyl(1.32*j,.173,1.16,.168,.346,wood)}
   cyl(0,3.822,.132,.318,.081,oat,PI/2);cyl(0,3.822,.188,.238,.048,navy,PI/2)
  },simple)
  const sides=[]
  for(const j of [-1,1]){
   sides.push([j*6.58,.012,3.7,2.97,14.93,winter?'#fcdfcd':fall?'#ffd08e':wet?'#b1c3cf':j>0?'#edffda':'#d6f7fa'])
   if(id===6)sides.push([j*3.127,.032,6.67,4.086,11.011,j>0?'#fafff0':'#e5f1d4'])
  }
  jobSurface(root,'grass',sides)
  // Layered borders keep the foreground readably separate from the city blocks.
  shape(root,({box,cyl,dot})=>{
   for(let j of [-1,1]){
    box(j*6.58,-.029,3.7,2.97,.075,14.93,'#668843')
    for(let i=0;i<22;i++){
     let a=i*1.69,b=i*.482-.489,u=5.685*j;box(u,.396,b,.096,.812,.397,'#d9c899')
     if(i%5===0){
       box(u,.481,b,.159,.961,.162,'#dfcda6')
       box(u,.97,b,.206,.056,.211,oat)
     }
     if(i<18){let x=j*(5.309+.089*sin(a)),h=.378+.104*cos(a)
      dot(x,h-.054,b,.344,h+.016,.351,i%2?'#33562c':'#405f2d')
      cyl(x,.16,b,.038,.32,'#624331')
      for(let k=0;k<3;k++)dot(x-.24*j,h+.196+.043*sin(i),b+k*.124,.082,.066,.082,[oat,pink,'#ef8959'][i%3])}
    }
    box(j*5.688,.72,4.541,.158,.111,10.947,oat)
    box(j*5.688,.244,4.541,.152,.099,10.947,'#bda77f')
    // Staggered stone edging, bark mulch and arched foliage under each bay.
    const u=j*2.94
    box(u,.053,.55,2.52,.121,.814,'#563b2d')
    for(let k=0;k<12;k++){
      const x=u+(k-5.5)*.21
      box(x,.097,.988,.199,.152+.043*grain(),.132,k%2?'#a68e75':'#b49b7e',0,.074*sin(k),0)
      for(let a=0;a<5;a++){
        const h=.12+grain()*.11,t=a*2.41+k*1.71
        dot(x+.088*cos(t),.157+h*.61,.526+.194*sin(t),.048,h,.058,['#345431','#608446','#759258'][a%3],.53*sin(t),0,-.62*cos(t))
      }
      if(!winter&&k%2)for(let n=0;n<4;n++){
        const a=n*PI/2
        dot(x+.033*cos(a),.508,.58+.033*sin(a),.042,.031,.043,fall?'#e1a142':'#f2dbbd')
      }
    }
    for(let i=0;i<2;i++)box(2.994*j,.91-i*.136,.124,2.434,.149,.337,i?wood:honey)
    for(let i=0;i<10;i++)dot(j*2.983+.16*(i-4.5),1.041,.215,.158,.123+.045*sin(i),.122,i%2?'#56974b':'#427443')
   }
  },simple)
  foliage(root,leaf=>{
   for(const j of [-1,1]){
    for(let i=0;i<18;i++){
     const x=j*(5.309+.089*sin(i*1.69)),h=.378+.104*cos(i*1.69),b=i*.482-.489
     for(let k=0;k<89;k++){
      const t=k/89,a=k*2.39996+i,r=.297*Math.sqrt(1-t*t)
      leaf(x+r*sin(a),h-.054+(h+.022)*t,b+r*cos(a),a+.53*cos(k),.133+.061*sin(k*8),.042+.092*t+.078*cos(k*3.3),
       (winter?['#566332','#5d7039','#819053']:['#3e692c','#658c38','#87a843'])[Math.floor(2*t+.99*grain())])
     }
    }
    for(let k=0;k<12;k++)for(let n=0;n<9;n++){
     const a=n*2.4+k
     leaf(j*2.94+(k-5.5)*.21,.164,.53,a,.217+.083*cos(a),.173+.108*sin(a*3),n%2?'#537834':'#739f47')
    }
   }
  })
  if(id===1){
   const mow=!job.yard||job.yard==='mow'
   const turf=texture(1024,1360,(q,w,h)=>{
    q.fillStyle=fall?'#838047':wet?'#4f6b45':winter?'#738360':'#5b823e'
    q.fillRect(0,0,w,h)
    if(mow)for(let k=-3;k<=3;k++){
      const x=(.5+k*lanePitch/6.49)*w,d=lanePitch*w/6.49
      const y=(lawnFront-1.94)*h/8.84,len=(lawnBack-lawnFront)*h/8.84
      q.fillStyle=k%2?'#86a850':'#67903f';q.fillRect(x-d*.5,y,d+.4,len)
      // Alternating nap and a thin highlight beside each pressed tire line.
      for(let j of [-1,1]){
        const wheel=x+j*.439*w/6.49
        q.fillStyle='#324f2f3c';q.fillRect(wheel-3,y,6,len)
        q.fillStyle='#dfef9831';q.fillRect(wheel+3,y,1.7,len)
      }
      for(let n=0;n<720;n++){
        const u=x+d*(grain()-.5),v=y+grain()*len
        q.fillStyle=n%2?'#d1dc733d':'#27492039'
        q.fillRect(u,v,1.4,1.3+grain()*4.3)
      }
    }
    // A sunlit crown and damp clumps break up the stripes without hiding
    // the three lanes the mower follows. The seed is stable for proof photos.
    for(let i=0;i<65;i++){
     const x=grain()*w,y=grain()*h,r=42+grain()*147
     const patch=q.createRadialGradient(x,y,0,x,y,r)
     patch.addColorStop(0,i%3===0?'#eee68337':'#1b341328')
     patch.addColorStop(1,'#38582600')
     q.fillStyle=patch;q.fillRect(x-r,y-r,2*r,2*r)
    }
    // Directional tufts and irregular patches persist under the cut rows.
    for(let i=0;i<160;i++){
     const x=grain()*w,y=grain()*h
     q.fillStyle=i%2?'#f2e19431':'#1128133c'
     q.beginPath()
     for(let k=0;k<520;k++){
      const u=x+grain()*120-60,v=y+grain()*160-80,d=grain()*6-3+2*sin(u*.027+v*.013)
      q.moveTo(u,v);q.lineTo(u+1.9,v);q.lineTo(u+d,v-3-grain()*8)
     }
     q.fill()
    }
   })
   const lawn=card(root,0,.0435,6.36,mow?6.49:6.7,8.84,turf)
   lawn.rotation.x=-PI/2
  }
  wall(0,.3,10.48,.626);label(root,0,2.689,.174,.56,.187,'4 1 7',navy)
  for(let j of [-1,1]){
   planter(4.31*j,1.24,!winter);shadow(root,j*3,.69,4.1,1.68)
   if(id===1)shadow(root,5.34*j,5.78,1.27,11.02,.041)
  }
 }
 if(id===1||id===6||id===11){
  cottage()
  if(id===1&&job.yard&&job.yard!=="mow")seasonalYard(job.yard)
  else if(id===1){
   const ben=cast(13,-4.277,5.761,.31)
   shape(root,({box})=>{box(-3.79,.74,2.498,.081,1.58,.096,wood);box(-3.79,1.232,2.478,1.51,.526,.074,navy)})
   label(root,-3.79,1.245,2.526,1.447,.464,'FOR RENT','#0e4f99')
   let cuts=[],k=0
   const mower=prop(0,.041,9.834)
   taskModel(mower,'Mower')
   const tires=[]
   for(let j of [-1,1])for(let a of [-1,1]){
    const w=group(mower,j*.439,.151,a*.348);tires.push(w)
    shape(w,({box,cyl})=>{
     cyl(0,0,0,.145,.097,'#222a35',0,0,PI/2)
     cyl(j*.053,0,0,.101,.020,'#aeb2b3',0,0,PI/2)
     cyl(j*.067,0,0,.043,.014,red,0,0,PI/2)
     for(let i=0;i<16;i++){
      const t=i*TW/16
      box(0,.145*cos(t),.145*sin(t),.101,.012,.035,'#354255',t)
      if(i%2===0)box(j*.064,.073*cos(t),.073*sin(t),.009,.036,.024,'#364053',t)
     }
    },paint)
   }
   shadow(mower,0,0,1.45,1.29)
   // Launch grass from the side port into site space. Released fragments
   // finish their own arcs even after the deck stops or begins turning.
   shape(mower,({box})=>{
    box(.442,.179,0,.132,.095,.286,'#222b2a')
    box(.504,.221,0,.151,.038,.313,'#373e39',0,0,-.163)
    box(.511,.169,0,.008,.064,.214,'#15221a')
   },paint)
   const flecks=56,flicks=new T.BufferGeometry(),grassBits=new T.BufferAttribute(new Float32Array(flecks*9),3)
   flicks.setAttribute('position',grassBits.setUsage(T.DynamicDrawUsage))
   const tint=[],airborne=[]
   for(let j=0;j<flecks;j++){
    const t=.8+.2*sin(j*4.11)
    tint.push(.08*t,.22*t,.032,.21*t,.42*t,.056,.49*t,.65*t,.096)
    airborne.push({age:1,x:0,z:0,vx:0,vz:0,vy:0})
   }
   flicks.setAttribute('color',new T.Float32BufferAttribute(tint,3))
   const clippings=new T.Mesh(flicks,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
   clippings.name='Grass spray';clippings.visible=false;clippings.frustumCulled=false;root.add(clippings)
   let discharge=0,seed=0
   function scatter(dt,roll){
    const released=roll*61
    discharge+=released
    const a=mower.rotation.y,c=cos(a),s=sin(a)
    while(discharge>=1){
     discharge--
     const n=seed++,f=airborne[n%flecks],lateral=1.33+.63*sin(7.31*n),forward=-.42+.62*cos(4.06*n)
     f.x=mower.position.x+.536*c+.091*s*sin(9*n)
     f.z=mower.position.z-.536*s+.091*c*sin(9*n)
     f.vx=lateral*c+forward*s;f.vz=forward*c-lateral*s
     // Distribute births along the actual distance cut during this frame.
     // This avoids a single clump at low frame rates and on 3x playback.
     const behind=discharge/released
     f.x-=behind*roll*s;f.z-=behind*roll*c
     f.vy=1.38+.71*sin(n*6.99);f.age=(behind-1)*dt
    }
    let count=0
    for(let j=0;j<flecks;j++){
     const f=airborne[j]
     if(f.age>.56)continue
     const t=f.age+=dt,y=.207+t*(f.vy-4.905*t)
     if(y<.046){f.age=1;continue}
     const x=f.x+t*f.vx,z=f.z+t*f.vz,r=28*t+3*j
     grassBits.setXYZ(count++,x,y,z);grassBits.setXYZ(count++,x+.041*cos(r),y+.049*sin(r),z-.036)
     grassBits.setXYZ(count++,x+.018*sin(r),y-.012*cos(r),z+.013)
    }
    flicks.setDrawRange(0,count);clippings.visible=count>0
    if(count)grassBits.needsUpdate=true
   }
   shape(root,({box})=>{
    box(0,.014,6.36,6.579,.046,8.885,'#60902e')
    for(let j of [-1,1]){box(3.28*j,.081,j>0?6.86:6.36,.076,.18,j>0?7.933:8.933,wood);for(let i=0;i<6;i++)box(j*4.414,.011,2.68+i*1.45,1.83,.046,1.343,'#d1b68b')}
   },simple)
   // Only the three still-tall swaths need blade geometry. Sort by
   // distance along each row so the cut travels exactly with the deck.
   const blades=3510,front=lawnFront,back=lawnBack
   for(let i=2;i<5;i++){
    const strip=prop((i-2)*lanePitch,.0435,(front+back)/2);cuts[i]=strip
    strip.name='Standing grass '+(i-1)

    let verts=[],colors=[],indices=[]
    for(let j=0;j<blades;j++){
     const x=(lanePitch-.022)*((j*.61803399+i*.179)%1-.5),z=((j+.5)/blades-.5)*(back-front)
     const h=.177+.067*cos(j*13.86+i*2)+.043*sin(z*5.1+x*3.87),s=j*5+i,n=j*5
     const u=.016*cos(s),v=.016*sin(s),tone=.79+.18*sin(j*21.76)+.105*sin(x*7.2+z*4.34)
     const dx=.092*sin(s),dz=.048*cos(s)
     verts.push(x-u,0,z-v,x+u,0,z+v,x+dx*.2-u*.6,h*.65,z+dz*.2-v*.6,x+dx*.2+u*.6,h*.65,z+dz*.2+v*.6,x+dx,h,z+dz)
     colors.push(.03,.089,.019,.064,.134,.023,.11*tone,.24*tone,.029,.15*tone,.31*tone,.042,.31*tone,.47*tone,.079)
     indices.push(n,n+1,n+2,n+2,n+1,n+3,n+2,n+3,n+4)
    }
    let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(indices)
    strip.add(new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})))
   }
   let cutting=false
   const span=1.374
   mower.position.set(0,.041,back);mower.rotation.y=PI
   function steer(from,to,edge,north){
    // Pivot past the grass edge without spinning the mower through the operator.
    const r=(to-from)*.5
    return sec=>{
     const v=sat(sec/(to>4?4.5:3.5))
     const t=PI*(v-.42*sin(TW*v)/TW)
     const angle=north?PI-t:t
     const cx=from+r*(1-cos(t)),cz=edge+(north?-1:1)*r*sin(t)
     p.x=cx-span*sin(angle);p.z=cz-span*cos(angle)
     player.root.rotation.y=angle
     return v>=1
    }
   }
   function next(){
    if(k===5){
     bus.loop('idle',0);cutting=false
     const park=offer('Park mower',4.15,13.34-span,()=>{
      tools=null;bus.fx('tick',.16,.91)
      finish('The path is clear. Take a wide photo for Ben.')
     },0,4.15,13.34,1.12,'push')
     park.turn=steer(2*lanePitch,4.15,front,true)
     park.via=[]
     set('Move the mower off the lawn before the showing.',[park],'Lawn complete')
     return
    }
    const row=k,north=k%2===0,x=(row-2)*lanePitch
    const task=offer('Mow strip',x,north?front+span:back-span,()=>{
      cuts[row].visible=false;cutting=false;bus.loop('idle',0);k++;next()
    },north?PI:0,x,north?back:front,1.31,'mow')
    if(row===2)task.via=[[x,back+span]]
    else{task.turn=steer(x-lanePitch,x,north?back:front,!north);task.via=[]}
    task.startCut=()=>{cutting=true;tools=mower;bus.loop('idle',.19,1.28)}
    set('Follow the next stripe across the lawn.',[task],'Pass '+(row-1)+' of 3')
   }
   extra=dt=>{
    if(!tools){if(clippings.visible)scatter(dt,0);return}
    const a=player.root.rotation.y,x=p.x+span*sin(a),z=p.z+span*cos(a)
    const roll=(x-mower.position.x)*sin(a)+(z-mower.position.z)*cos(a),steer=angleDiff(mower.rotation.y,a)
    for(let w of tires)w.rotation.x+=(roll-w.position.x*steer)/.151
    mower.position.set(x,.041,z);mower.rotation.y=a
    scatter(dt,cutting&&k<5?Math.max(0,roll):0)
    if(cutting&&k<5){
     const g=cuts[k].children[0].geometry,m=sat((z-front)/(back-front)),n=Math.round(blades*m)*9
     g.setDrawRange(k%2?n:0,k%2?blades*9-n:n)
    }
   }
   contact=()=>{
    if(tools)for(let j of [-1,1])player.reach(j,mower,j*.223,1.027,-.914)
   }
   // Three alternating passes, starting in the middle and ending beside the path.
   k=2;current=ben;active=true;next()
  }
  if(id===6){
   shape(root,({box,cyl})=>{
    for(let j of [-1,1]){box(j*3.127,.01,6.67,4.086,.039,11.011,'#689a46');box(j*3.093,.05,1.075,4.053,.124,1.345,'#877045')}
    box(-2.85,1.296,3.513,.128,2.59,.12,oat);box(-2.36,2.34,3.513,1.61,.141,.122,oat)
    box(-2.17,1.692,3.513,1.13,.818,.12,navy)
    for(let x of [-2.52,-1.82])cyl(x,2.16,3.513,.018,.226,steel)
   },paint)
   // A closed lockbox with sheltered dials. No opening code is shown.
   shape(root,({box,cyl,pipe,ell})=>{
    const chrome='#b8cad7',rim='#3e4d62',graphite='#1b2d44'
    cyl(.496,1.123,.269,.091,.018,'#926234',PI/2)
    cyl(.496,1.123,.29,.037,.058,honey,PI/2)
    ell(.496,1.123,.352,.074,.073,.077,'#cf8b36')
    const loop=[[.434,1.018,.333],[.431,1.082,.293],[.438,1.151,.285],[.458,1.175,.281],[.495,1.184,.281],[.537,1.175,.281],[.556,1.143,.283],[.563,1.083,.296],[.563,1.018,.333]]
    pipe(loop,.012,chrome,28)
    for(const k of [0,1])cyl(.435+.128*k,1.029,.327,.021,.036,rim)
    box(.499,.915,.334,.203,.232,.125,graphite)
    box(.499,.915,.394,.183,.217,.013,rim)
    box(.499,.915,.403,.175,.21,.01,'#1c273a')
    box(.499,.954,.41,.157,.081,.012,'#8196a7')
    for(let j=0;j<4;j++){
     let u=.445+j*.036
     cyl(u,.954,.415,.029,.028,'#1a2230',0,0,PI/2)
     for(let i=-3;i<=3;i++){
      let a=i*.456
      box(u,.954+.0295*sin(a),.415+.0295*cos(a),.022,.002,.003,i===0?'#d9d7c8':'#777980',-a)
     }
    }
    box(.499,.994,.423,.163,.009,.027,'#566c81')
    box(.499,.855,.41,.155,.084,.013,'#4e6477')
    box(.499,.855,.419,.146,.072,.011,'#293d50')
    box(.499,.88,.427,.086,.023,.014,'#0c1c2c')
    box(.499,.88,.436,.059,.012,.004,'#a8b6bc')
    for(let j of [-1,1]){
      cyl(.499+j*.067,.833,.427,.005,.005,chrome,PI/2)
      box(.499+j*.098,.915,.342,.012,.18,.091,'#33465c')
    }
    cyl(.499,.811,.424,.007,.099,'#748896',0,0,PI/2)
   },paint)
   label(root,-2.17,1.693,3.584,1.061,.689,'FOR SALE|OPEN SUNDAY','#145097')
   for(let x of [-1,1])for(let j=0;j<5;j++)planter(x*(1.91+.548*j),.913)
   const targets=[['For Sale sign',-2.17,3.51,1.765],['lockbox',.499,.378,1.002],['front exterior',0,.4,1.9]]
   function snap(){
    let [title,x,z,h]=targets[counter],big=counter===2;
    api.previewShot=big?null:{x,y:h,z,d:counter===1?.626:2.97,side:counter===1?-.224:0,rise:counter===1?.05:0,look:title}
    set('Dee needs a photo of the '+title+'.',[offer('Photograph',x,z+(big?7.926:counter?1.584:2.58),()=>{
     if(!big){api.snapshot=api.previewShot;counter++;snap()}
     else api.proof=true
    },PI,x,z,h+.7,'snap')],(counter+1)+' of 3 photos')
   }
   snap()
  }
  if(id===11){
   let gardens=[],water=prop(0,0,0),spout=prop(0,0,0);water.visible=spout.visible=false;
   taskModel(water,'Watering can')
   shape(spout,({dot})=>{for(let i=0;i<35;i++)dot(.121*sin(i),.023*i,.11*cos(5*i),.013,.036,.015,'#b5eeff')},simple)
   for(let i=0;i<3;i++){
    let x=-1.9+i*1.9,bed=prop(x,.46,2.12);gardens.push(bed);wall(x,2.12,1.49,.57)
    shape(root,({box})=>{box(x,.241,2.12,1.48,.47,.644,'#b06030');box(x,.447,2.12,1.56,.104,.7,'#c78547');box(x,.495,2.12,1.455,.03,.609,'#594733')},simple)
    shape(bed,({dot,cyl})=>{for(let q=0;q<16;q++){
     let u=q%8*.173-.6,v=q<8?.162:-.143,h=.41+.149*sin(q*4)
     cyl(u,h*.5,v,.009,h,'#43632e')
     for(let j=0;j<5;j++)dot(u+.073*sin(j*1.257),h+.084*cos(j*1.257),v,.067,.063,.048,[red,pink,'#f5b51c'][i])
     dot(u,h,v+.03,.061,.063,.067,honey)
    }},simple);bed.scale.y=i===1?.64:1
    foliage(bed,leaf=>{
     for(let q=0;q<16;q++)for(let n=0;n<6;n++)
      leaf(q%8*.173-.6,(.19+n*.085)*(.41+.149*sin(q*4)),q<8?.162:-.143,q+n*2.4,.156-n*.011,.067,n%2?'#406c2c':'#73a23e')
    })
   }
   set('Water Ruth’s pink flowers by the front door.',[offer('Water',0,3.02,()=>{
     bus.fx('tick',.11);gardens[1].userData.bloom=true
     finish('The pink flowers are watered. Send Ruth a picture.')
    },PI,0,2.12,1.56,'water')],'Porch garden')
   extra=(dt,kind,power)=>{
    water.visible=kind==='water';spout.visible=water.visible&&power>.48
    const f=api.fraction||0,tip=ease(f/.32)*(1-ease((f-.727)/.266))
    const roll=-.116+.234*ease((f-.25)/.557)
    water.rotation.set(.97*tip,PI,0,'YXZ')
    water.position.set(p.x+roll,1.162+.102*tip,p.z-.365)
    spout.position.set(0,.24,.502).applyQuaternion(water.quaternion).add(water.position)
    spout.position.y-=.792
    spout.scale.set(.534,.987,.671)
    spout.rotation.y=jobtime*4.312
    for(let o of gardens)if(o.userData.bloom)o.scale.y=mix(o.scale.y,1,sat(dt*4))
   }
   contact=()=>{
    if(water.visible){
     player.reach(-1,water,-.046,.244,-.066)
     player.reach(1,water,.174,-.091,-.031)
     player.head.rotation.x=.35
    }
   }
  }
 }
 if(id===3){
  fascia('SPRINGFIELD   •   SNACKS','#a62626','PICKUP LINE')
  const clerk=cast(3,-3.746,1.165,.4);counterTop(-.586,1.01,4.724)
  let guest=cast(4,3.14,1.575,-.603);
  const steam=[]
  function food(x,dog){
   let g=prop(x,.988,1.209)
   taskModel(g,'Tray',0,-.026,0).scale.set(1.35,1.8,1.28)
   shape(g,({box,ell,cyl,pipe})=>{

    for(let j of [-1,1]){

      for(let i=-4;i<=4;i++)box(i*.069,.053,.181*j,.034,.002,.033,'#cd4e36')
    }
    if(dog){for(let j of [-1,1])ell(0,.132,.087*j,.29,.087,.069,'#eca847')
     ell(0,.167,0,.305,.063,.057,'#b43915')
     for(let i=-3;i<=3;i++){
      box(i*.069,.225,.003,.011,.005,.057,'#722819',0,.422,0)
      for(let j of [-1,1])ell(i*.06,.217,j*.083,.014,.005,.006,oat,0,i*.312,0)
     }
     pipe(Array.from({length:15},(_,j)=>[j*.033-.226,.224,.029*sin(j*1.9)]),.01,'#ffc500',28)
    }else{
     for(let j of [-1,1])cyl(0,.239+.059*j,0,.142,.013,oat)
     cyl(0,.392,0,.154,.021,'#fff6e7')
     cyl(0,.212,0,.138,.327,blue);cyl(0,.382,0,.148,.033,oat);cyl(0,.24,0,.14,.079,red);cyl(.026,.475,0,.013,.168,oat,0,0,-.27)
    }
   },simple)
   if(dog){
     const mist=card(g,0,.377,-.046,.542,.344,texture(128,128,q=>{
       q.lineCap='round'
       for(let k=0;k<3;k++){
         for(let j=0;j<2;j++){
           q.strokeStyle=j?'#fff9df96':'#fffce546';q.lineWidth=j?6:13
           q.beginPath()
           for(let i=0;i<70;i++)q.lineTo(23+42*k+7*sin(.085*i+k*2),119-i*1.38)
           q.stroke()
         }
       }
     }),0,true,true)
     mist.material.depthWrite=false;steam.push(mist)
   }
   return g
  }
  let order=[1],items=[food(.345,false),food(-1.535,true)]
  // Physical order slips flip to the served side as each order leaves the counter.
  const tickets=order.map((n,i)=>{
    const slip=prop(-1.804+i*1.242,.511,1.454)
    shape(slip,({box})=>{box(0,0,0,1.084,.562,.029,'#eab366');box(0,.219,0,.313,.097,.05,steel)},simple)
    label(slip,0,-.035,.016,1.016,.427,'#'+(417+i)+'|'+(n?'HOT DOG':'DRINK'),oat,navy)
    label(slip,0,-.035,-.016,1.016,.427,'#'+(417+i)+'|SERVED',jade,'white',PI)
    return slip
  })
  let served=null,ticket=null,turn=0,fan=0
  const fans=[guest,cast(6,4.633,2.599,-1.244),cast(1,5.793,3.347,-1.384)]
  const queue=fans.map(a=>a.root.position.clone())
  function serve(){
   const t=order[counter]
   const choices=[1,0].map(n=>{
    const tray=items[n],x=tray.position.x
    return fetchItem(tray,n?'Hot dog':'Drink',[x,1.974],[x,1.2,1.83],()=>{
     if(n!==t)return say(t?'This ticket is for a hot dog.':'This guest ordered a drink.')
     items[n]=food(x,!!n);items[n].visible=false
     const give=deliver('Serve',2.229,2.386,2.304,[3.14,1.57,2.19],[2.689,1.158,1.979],ob=>{
      served=ob;ticket=tickets[counter];turn=0;fan=counter++
      finish('Order served. Send Luis the photo.')
     },true,guest)
     set('Hand the tray to the fan.',[give],'Order 417')
    },n===t,true)
   })
   set('Next order is '+(t?'a hot dog.':'a cold drink.'),choices,'Order 417')
  }
  extra=dt=>{
   for(const mist of steam){
     const t=jobtime*.91%1
     mist.position.y=.341+.162*t;mist.position.x=.022*sin(TW*t)
     mist.material.opacity=.61*sin(PI*t)
     mist.scale.set(.76+.35*t,.67+.38*t,1)
   }
   for(let g of items)if(!g.visible&&held&&Math.hypot(p.x-g.position.x,p.z-g.position.z)>1.179)g.visible=true
   if(!served)return
   turn+=dt
   const who=fans[fan],shift=ease((turn-.31)/1.103),spin=ease((turn-.23)/.62)
   ticket.rotation.y=PI*ease((turn-.122)/.543)
   ticket.position.z=1.454+.579*sin(ticket.rotation.y)
   who.root.rotation.y=angleTo(-.836,1.053,spin)
   const old=who.root.position.clone()
   who.root.position.set(3.14+2.757*shift,0,1.575+2.627*shift)
   who.pose(dt,old.distanceTo(who.root.position)/Math.max(dt,.001),'carry',0,.916)
   let a=who.root.rotation.y,l=.605-.115*ease(turn/.243)
   served.position.set(who.root.position.x+l*sin(a),1.158-.066*spin,who.root.position.z+l*cos(a))
   served.rotation.y=a
   for(let j of [-1,1])who.reach(j,served,j*.248,-.014,-.133+.165*spin)
   for(let i=fan+1;i<3;i++){
    const next=fans[i],at=i-fan,move=ease((turn-.45)/.85)
    const old=next.root.position.clone()
    next.root.position.lerpVectors(queue[at],queue[at-1],move)
    next.root.rotation.y=angleTo(-1.244,-.836,move)
    next.pose(dt,old.distanceTo(next.root.position)/Math.max(dt,.001))
   }
   guest=fans[fan+1]
   if(guest&&api.choices.length===1&&api.choices[0].mode==='serve')api.choices[0].receiver=guest
   if(turn>1.643){served.visible=who.root.visible=false;served=null}
  }
  guest.root.rotation.y=-.836
  current=clerk;active=true;serve()
 }
 if(id===4){
  fascia('AVA’S   •   BAKEHOUSE','#893831')
  let ava=cast(4,3.5,1,-.36)
  let panes=[],wiper=prop(0,0,0);wiper.visible=false;
  if(setsImage.naturalWidth)card(root,0,1.484,.128,5.431,2.44,texture(1024,512,(q,w,h)=>{let s=setsImage.width/2,t=setsImage.height/2;q.drawImage(setsImage,s+5,6,s-10,t-12,0,0,w,h)}))
  shape(root,({box})=>{for(let j=0;j<=3;j++)box(-2.717+j*1.815,1.427,.176,.057,2.59,.096,wood)
   box(0,.219,.209,5.69,.263,.38,honey)
  })
  taskModel(wiper,'Squeegee')
  taskModel(root,'Bucket',-3.08,.006,.88)
  shadow(root,-3.08,.88,.71,.63)
  for(let i=0;i<3;i++){
   let pane=card(root,(i-1)*1.809,1.501,.209,1.757,2.338,texture(384,512,(q,w,h)=>{
    const haze=q.createLinearGradient(0,0,0,h)
    haze.addColorStop(0,'#716955de');haze.addColorStop(.55,'#ab9d84bd');haze.addColorStop(1,'#8b7858e8')
    q.fillStyle=haze;q.fillRect(0,0,w,h)
    for(let k=0;k<63;k++){
     const x=w*(.5+.5*sin(k*17.1+i)),y=h*(.5+.5*cos(k*31.9+i))
     q.fillStyle=k%2?'#55473551':'#fff5dc69'
     q.fillRect(x,y,1+k%5,14+k%9*12)
     q.beginPath();q.ellipse(x,y,3+k%7,3+k%9,.3,0,TW);q.fill()
    }
    q.fillStyle='#ffffff30'
    for(let j=0;j<196;j++){q.beginPath();q.ellipse(w*.5+194*sin(j*43.7),h*.5+273*cos(j*3),2+j%9,17+j%51,.23,0,TW);q.fill()}
    for(let j=0;j<79;j++){
     const x=191+175*sin(j*32.1),y=249+234*cos(j*1.47),r=4+j%11
     q.beginPath();q.arc(x,y,r,0,TW);q.strokeStyle='#52809c89';q.lineWidth=1.8;q.stroke()
     q.beginPath();q.arc(x,y,r-2,3.41,5.09);q.strokeStyle='#ffffffec';q.stroke()
    }
    q.fillStyle='#ffffff55';q.rotate(.6);q.fillRect(213,-180,59,734);q.fillRect(283,-180,19,734);q.setTransform(1,0,0,1,0,0)
   }),0,false,true);pane.visible=true;panes.push(pane)
  }
  const beads=group(wiper,0,.077,.026)
  shape(beads,({dot})=>{
    for(let j=-13;j<=13;j++)dot(j*.022,.008*sin(j),0,.013,.007+.012*sin(j*7)**2,.011,'#d5faff')
  },paint)
  function clean(){
   const task=offer('Clean glass',-2.392,.985,()=>{
     for(const pane of panes)pane.visible=false
     finish('The glass is spotless. Show Ava the bakery window.')
   },PI,0,.24,6.35,'wipe')
   // Nine unhurried strokes, with the body side-stepping steadily along.
   task.duration=7.4;task.when=.985
   set('Wipe all three panes above the display.',[task],'Bakery window')
  }
  // Sweep three blade-width strips per pane. Finish skipped strips even on a slow frame.
  extra=(dt,kind)=>{
   wiper.visible=kind==='wipe';api.crouch=null;api.sideStep=0
   if(!wiper.visible)return
   const t=api.fraction||0,task=api.intent
   if(!task)return
   const f=9*sat((t-.02)/.96),pass=Math.min(8,Math.floor(f)),strip=pass%3,w=f-pass
   const panel=Math.floor(pass/3)
   for(let i=0;i<panel;i++)panes[i].visible=false
   const advance=ease((w-.67)/.33),height=ease(w/.666)*(1-advance)
   const x=(panel-1)*1.809,old=p.x,blade=x-.734+.576*strip+(pass===8?0:strip===2?.657:.576)*advance
   const along=sat((t-.05)/.9),gentle=.06
   p.x=mix(-2.392,2.076,along<gentle?along*along/(2*gentle*(1-gentle)):along>1-gentle?1-(1-along)**2/(2*gentle*(1-gentle)):(along-gentle/2)/(1-gentle))
   api.sideStep=Math.abs(p.x-old)/Math.max(.001,dt)
   api.crouch=.42*height
   wiper.position.set(blade+.151,1.903-1.053*height,.258+.105*advance)
   wiper.rotation.z=.03-.046*height
   beads.scale.y=.12+(1.15+.604*sin(w*PI))*height
   beads.visible=w<.697
   const pane=panes[panel],tex=pane.material.map,img=tex.image
   if(w<.706&&img?.getContext){
    const row=Math.ceil((1.965-wiper.position.y)*278)
    if(pane.userData.row!==row){
     const brush=img.getContext('2d')
     if(strip)brush.clearRect(0,0,128*strip,img.height)
     brush.clearRect(128*strip,0,130,155+row)
     tex.needsUpdate=true;pane.userData.row=row
    }
   }
   if(strip===2)pane.material.opacity=1-ease((w-.61)/.32)
  }
  contact=()=>{
   if(wiper.visible)player.reach(-1,wiper,0,-.129,.047)
  }
  current=ava;active=true;clean()
 }
 if(id===7||id===10){
  const pro=id===10,colors=pro?['#ffe494','#ffe494']:['#54afff','#ec73d1','#ffe383']
  const chief=cast(pro?11:7,3.719,1.403,-.5)
  let lamps=[],fx=[],hood=[]
  if(pro)fascia('THE CORNER   •   CAFÉ','#315251','EVENING SERVICE')
  else{
   shape(root,({box,cyl})=>{
    box(0,1.898,.101,9.45,3.741,.491,'#1b1d34');box(0,.188,.951,6.696,.37,1.717,'#493149')
    for(let j of [-1,1])for(let i=0;i<9;i++)cyl((2.894+i*.211)*j,1.958,.47+.056*cos(i*4),.163,3.88,i%2?'#741238':'#971e42')
    for(let i of [-1,1]){
     box(i*2.247,.861,.853,.644,.953,.575,navy)
     for(let y of [.702,1.111])cyl(i*2.247,y,1.174,.172,.089,'#0b1327',PI/2)
     cyl(.797*i,.901,.99,.031,1.085,steel);cyl(.797*i,1.418,.99,.363,.041,'#d59231',.127)
     cyl(.536*i,.862,1.205,.223,.301,red)
    }
    cyl(0,.81,1.2,.467,.65,'#a4373b',PI/2);cyl(0,.81,1.539,.452,.044,oat,PI/2)
   })
   label(root,0,2.38,.37,4.06,.52,'WALNUT STREET LIVE','#242549')
   wall(0,1.061,6.696,1.69)
   shape(root,({box,cyl})=>{
    for(let i=0;i<3;i++){
     const x=(i-1)*1.298
     box(x,.555,1.987,.058,1.112,.061,steel);box(x,.036,1.987,.402,.048,.329,navy)
     box(x,1.082,2.048,.617,.108,.332,navy)
     for(let j=0;j<4;j++)box(x-.239+j*.051,1.146,2.05,.023,.025,.225,steel)
     cyl(x+.092,1.161,2.051,.091,.054,colors[i]);cyl(x+.092,1.189,2.051,.069,.006,oat)
    }
   })
  }
  let transition=0
  contact=(kind,power)=>{
   if(kind==='point'||kind==='fixture'){
    const d=api.fraction||0,k=ease(d/.323)*(1-ease((d-.73)/.239))
    if(pro){
      player.head.rotation.x=-.339*k
      player.reach(-1,root,p.x+.139,1.841+.052*power,.544,k)
      player.reach(1,root,p.x-.032,1.726,.466,k*.961)
    }else{
      player.reach(-1,root,p.x+.092,1.199,2.071,k)
      player.head.rotation.x=.265*k-.143*ease((d-.628)/.26)
    }
   }
  }
  for(let i=0;i<colors.length;i++){
   let x=pro?(i?1.979:-1.979):(i-1)*1.78,y=pro?2.111:3.26,z=pro?.4:1.052
   shape(root,({box,cyl})=>{
    if(pro){
      box(x,2.091,.136,.21,.412,.199,navy);box(x,2.341,.321,.081,.082,.482,navy)
      for(let j of [-1,1])cyl(x,y+j*.207,z,j<0?.151:.199,.069,navy)
      for(let j of [-1,1])box(x+.111*j,y,z+.104,.029,.439,.027,navy)
    }else{box(x,y+.213,z,.21,.49,.156,navy);cyl(x,y,z,.238,.417,'#160f23',-.413)}
   },paint)
   let rig=prop(x,y,z)
   let bulb=new T.Mesh(new T.SphereGeometry(.15,14,10),luminous(new T.MeshBasicMaterial({color:'#666471'}),2.4,.5,.95));bulb.position.y=pro?0:-.151;rig.add(bulb);lamps.push(bulb)
   let glow=card(rig,0,pro?0:-.176,.215,1.316,1.316,texture(128,128,q=>{let g=q.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#fff');g.addColorStop(.3,colors[i]+'88');g.addColorStop(1,colors[i]+'00');q.fillStyle=g;q.fillRect(0,0,128,128)}),0,true,true)
   glow.material.blending=T.AdditiveBlending;glow.material.depthWrite=false;glow.visible=false;hood.push(glow)
   if(!pro){
    let cone=new T.Mesh(new T.ConeGeometry(.715,2.849,18,1,true),new T.MeshBasicMaterial({color:colors[i],transparent:true,opacity:.32,depthWrite:false,blending:T.AdditiveBlending}))
    rig.add(cone);cone.position.set(0,-1.396,.268);cone.rotation.x=-.19;cone.visible=false;fx.push(cone)
   }
  }
  function cue(){
   let i=counter,x=pro?i===0?-1.979:1.979:(i-1)*1.78
   set(pro?'You’re the verified electrician. Service the '+(i?'right':'left')+' lantern.':'Kai calls for '+['blue','pink','amber'][i]+'. Tap the matching cue.',pro?[offer('Restore light',x-.092,.899,()=>light(i),PI,x,.421,2.376,'fixture')]:['Blue','Pink','Amber'].map((color,j)=>offer(color,(j-1)*1.298,2.6,()=>{
    if(i!==j)return say('Watch Kai’s cue. Try '+['blue','pink','amber'][i]+'.')
    light(i)
   },PI,(j-1)*1.78,1.27,3.726,'point')),i+' of '+colors.length)
  }
  function light(i){
   lamps[i].material.color.set(colors[i]);hood[i].visible=true;if(!pro)fx[i].visible=true;bus.fx('tick',.223,.915);counter++
   if(counter<colors.length)cue()
   else if(!pro&&job.refundDemo){
     transition=.83;set('The last cue flickers. The venue’s light bank cuts out.',[],'Show delayed')
   }else{finish(pro?'Both lanterns are on for dinner service. Send proof.':'All three cues held. Show Kai the stage.');if(!pro)bus.fx('claps',.4)}
  }
  extra=dt=>{
   for(let i=0;i<hood.length;i++)if(hood[i].visible){
    hood[i].scale.setScalar(.94+.034*cos(3*jobtime+i))
    if(!pro){
      const sway=.087*sin(jobtime*1.31+i*2)
      fx[i].rotation.z=sway;fx[i].position.x=1.396*sin(sway)
      fx[i].material.opacity=.216+.04*cos(jobtime*2.74+i)
    }
   }
   if(transition>0){
    transition-=dt;let on=transition>0&&Math.floor(transition*12)%3>0
    lamps.forEach((o,i)=>{o.material.color.set(on?colors[i]:'#55546a');fx[i].visible=hood[i].visible=on})
    if(transition<=0){api.failed=true;current.calling=false;api.rev++;set('No lights for the show. Send a photo of the outage.',[offer('Document issue',p.x,p.z,()=>api.proof=true,PI,0,.941,2,'snap')],'Job incomplete')}
   }
  }
  greet(chief,pro?'Vic needs two working lanterns before the patio opens.':job.repaired?'The venue has restored power. Kai needs another rehearsal.':'Kai needs all three stage lights on before curtain call.',cue,pro?'Check fixtures':'Meet Kai')
 }
 if(id===12){
  fascia('MCDANIEL   •   DESIGN STUDIO','#1d5974','STUDIO DELIVERY')
  taskModel(root,'Toolbox',-2.12,.005,1.54)
  shadow(root,-2.12,1.54,.89,.61)
  let izzy=cast(12,3.41,1.316,-.35),parts=[]
  for(let i=0;i<3;i++){
   let a=prop(-1.914+i*1.43,.04,1.13);parts.push(a)
   shape(a,({box,cyl})=>{
    if(i<2){for(let j of [-1,1])box(0,.405,.407*j,.098,.809,.115,navy)
     for(let y of [.083,.743])box(0,y,0,.12,.097,.916,navy)
     for(const j of [-1,1]){
       box(0,.012,.407*j,.119,.024,.139,'#333a41')
       box(0,.809,.373*j,.193,.016,.165,steel)
       for(const y of [.083,.743])cyl(.061*j,y,.405,.019,.013,steel,0,0,PI/2)
     }
    }else{box(0,0,0,2.854,.132,1.077,honey);box(0,-.083,0,2.822,.052,1.043,wood)
     for(let j=0;j<11;j++){
       box(0,.068,.093*j-.465,2.769,.004,.006,'#bc793e')
       box(.482*cos(j*4),.068,.093*j-.415,.711+.362*sin(j),.003,.006,'#d59648',0,.018*sin(j),0)
     }
     for(let j of [-1,1])box(0,.031,.537*j,2.847,.017,.009,'#e8b774')}
   },paint)
   if(i<2){a.rotation.z=i?1.047:-1.047;a.position.set(i?1.11:-1.11,.055,1.25)}
   else{a.position.set(0,.682,.298);a.rotation.x=-PI/2}
  }
  function build(){
   const i=counter,x=[-1.11,1.11,0][i],part=parts[i]
   const task=offer(['Left frame','Right frame','Fit desktop'][i],i<2?x+(i?-.214:.214):0,i<2?2.074:.898,()=>{
    part.rotation.set(0,0,0);part.position.set(x,i<2?0:.917,1.25)
    bus.fx('stamp',.336,.878);counter++;if(counter===3)finish('The desk is ready for Izzy’s first order. Take a photo.');else build()
   },PI,x,1.213,1.438,'build')
   task.part=i;task.when=.817;task.duration=i===2?2.122:1.374
   if(i===2)task.via=[[0,2.289]]
   set(['Fit the left frame.','Attach the right frame.','Fasten the oak desktop.'][i],[task],'Final piece')
  }
  extra=(dt,kind)=>{
   api.crouch=null;api.sideStep=0
   if(kind!=='build'||!api.intent)return
   const i=api.intent.part,g=parts[i],t=api.fraction||0
   if(i<2){
    const k=ease((t-.277)/.536)
    g.rotation.z=(i?1:-1)*1.047*(1-k);g.position.y=.055*(1-k)
    api.crouch=ease(t/.238)*(1.024-.253*k)*(1-ease((t-.839)/.152))
   }else{
    const pull=ease((t-.132)/.43),flat=ease((t-.299)/.434),set=ease((t-.608)/.212)
    const prev=p.z
    g.rotation.x=-PI/2*(1-flat)
    g.position.set(0,.682+.268*pull+.21*sin(PI*flat)-.033*set,.298+.952*pull)
    g.rotation.z=.026*sin(PI*pull)*(1-set)
    p.z=g.position.z+cos(g.rotation.x)*.538+.596-.133*pull
    api.sideStep=Math.abs(p.z-prev)/Math.max(.001,dt);api.crouch=.199*set
   }
  }
  contact=()=>{
    if(api.intent?.mode!=='build'||!api.fraction)return
    const i=api.intent.part,k=ease(api.fraction/.226)*(1-ease((api.fraction-.817)/.179))
    if(i<2)player.reach(i?1:-1,parts[i],0,.606,.449,k)
    else for(let j of [-1,1])player.reach(j,parts[i],-j*.313,-.022,.525,k)
  }
  current=izzy;active=true
  for(let j=0;j<2;j++){parts[j].rotation.set(0,0,0);parts[j].position.set(j?1.11:-1.11,0,1.25)}
  counter=2;build()
 }
 if(id>=29&&id<=32){
  const n=id-29
  const item=['books','ferns','order','toolbox'][n],slot=['donation table','display','pickup counter','service counter'][n]
  const cargo=n===2?parcel(-1.82,1.124,.965,'PICKUP',jade):prop(-1.82,1.098,.965)
  active=true
  wall(0,-.25,10.5,1)
  for(let side of [-1,1])wall(1.82*side,.65,1.84,1.18)
  if(n!==2)shape(cargo,({box,pipe,ell,dot})=>{
    if(n===3){
      box(0,0,0,.68,.434,.452,'#aa1f14')
      for(let y of [.017,.196,-.183])box(0,y,0,.691,.043,.467,y>.05?'#f04726':'#292c33')
      for(let i of [-1,1]){
        box(i*.22,.003,.242,.083,.138,.032,steel);box(i*.22,.012,.263,.051,.081,.022,navy)
      }
      pipe([[-.13,.211,0],[-.119,.303,0],[.119,.303,0],[.13,.211,0]],.023,navy)
      return
    }
    box(0,-.188,0,.647,.061,.452,honey)
    for(let j of [-1,1]){
      box(j*.311,-.005,0,.049,.419,.44,n?'#956439':'#ba8041')
      for(let k=0;k<3;k++)box(0,-.148+k*.123,.207*j,.64,.091,.029,n?wood:'#d09b60')
    }
    if(n===0){
      for(let i=0;i<8;i++){
       const x=(i-3.5)*.069,h=.377+.13*cos(i*3)
       box(x,h/2-.145,0,.061,h,.29,[red,navy,jade,honey][i%4])
       box(x,h-.144,-.006,.047,.006,.268,oat)
       box(x,h-.197,.145,.043,.013,.01,oat)
      }
    }else for(let i of [-1,1])for(let j=0;j<15;j++){
       const a=j*2.4,l=.042+j*.011
       ell(.153*i+l*sin(a),.362-j*.006,l*cos(a),.034,.154,.054,['#44652c','#608a36','#9ab850'][j%3],.64*cos(a),0,-.64*sin(a))
    }
  },n===3?paint:simple)
  if(n!==2)label(cargo,0,-.053,.248,.37,.103,['BOOK DRIVE','FERNS','','TOOLS'][n],n===1?jade:navy)
  set(job.help,[fetchItem(cargo,'Lift '+item,[-1.82,1.72],[-1.82,.965,1.52],()=>{
   set('Put the '+item+' on the '+slot+'.',[deliver('Place '+item,1.82,1.72,PI,[1.82,.965,1.39],[1.82,n===2?1.124:1.098,.965],()=>finish('Show '+job.person+' the '+item+' on the '+slot+'.'))],'One short carry')
  })],'Move one item')
 }

 if(job.type==='check'){
  // Each shot is a real view of the same subject that was visible from the road.
  const [subject,h,z,d,x,ax,side]=[
    ['the front of the rental',2.839,0,10.56,0,-1.154,-1.14],
    ['the white box truck',1.612,.27,6.18,-.16,-.6,-2.87],
    ['the red pickup',.962,.02,5.62,-.461,-.219,-4.655],
    ['the OPEN sign',2.069,.088,5.63,-.196,-.766,.63],
    ['the closed garage',1.792,.03,7.011,0,-.59,1.7],
    ['the front gate',1.37,.08,6.975,0,-.452,-1.476],
    ['the lock on unit 17',1.36,.36,3.45,-.27,-.35,.224],
    ['the flower cart',1.51,.55,4.92,0,-.543,.645],
    ['the patio tables',1.53,.48,5.24,0,-.415,-.49],
    ['the turquoise bike',1.07,.67,3.64,0,-.113,.362]
  ][id>=25?id-19:id-13]
  api.subject=subject;api.framing={x,h,z,d,ax,side}
  wall(0,.12,9.5,id>=25?3:id===14||id===15?2.6:.92)
  const shot=offer('Take photo',x+.32,Math.min(vz-1.95,z+d),()=>{api.proof=true},PI,x,z,h,'snap')
  set(job.help,[shot],'Photo check · 1 shot')
 }
 api.step=(dt,speed,kind,power=0)=>{
  jobtime+=dt
  for(let i=moves.length-1;i>=0;i--){let m=moves[i];m.t+=dt;let t=ease(m.t/m.duration)
   m.g.position.lerpVectors(m.s,m.d,t);m.g.position.y+=.21*sin(t*PI);m.g.rotation.y=angleTo(m.start,m.end,t)
   if(t>=1){moves.splice(i,1);m.after?.()}
  }
  for(let a of actors){
   const pt=a.root.position
   if(a===current){
    const look=Math.atan2(p.x-pt.x,p.z-pt.z)
    a.root.rotation.y=angleTo(a.root.rotation.y,(done||api.failed)?.114*a.base:sat(look,-1.15,1.15),dt*5)
    if(done||api.failed){
     if(a.reaction==null)api.response={person:a,when:jobtime}
     a.reaction=(a.reaction||0)+dt
     a.react(a.reaction,!!api.failed)
     continue
    }
   }
   const salute=a.calling?ease(jobtime/.453)*(1-ease((jobtime-3.922)/.476)):0
   a.pose(dt,0,salute?'wave':'idle',salute,0)
  }
  if(transfer){exchange(dt);if(id===9)contact('cargo',0);return}
  if((id===8||id===9||id===5)&&kind!=='sit')p.y=-.042*ease((p.z-vz+1.27)/.37)
  if(id===1&&kind!=='sit')p.y=.04*ease((p.z-1.44)/.46)*(1-ease((p.z-10.557)/.511))
  let a=player.root.rotation.y
  const collecting=id===8&&kind==='lift'&&api.intent?.panel
  if(held&&(id===9||id===8)){
    held.position.set(p.x+sin(a)*.432,1.228+.009*sin(jobtime*4),p.z+cos(a)*.432);held.rotation.y=a+PI
  }
  if((id===0||id===3||id===5||job.type==='carry')&&(held||api.intent?.grasp&&kind)){
    extra(dt,kind,power)
    handleItem(dt,speed,kind?api.intent:null,api.fraction||0)
    return
  }
  if(collecting){
   // Carry the first board to the second, then take both in one grip.
   // Preserve the panel orientation across the handoff at the counter.
   const take=api.intent.panel,contact=ease((power-.15)/.831)
   if(held){
    const stack=take!==held
    const z=stack?1.005:.87
    held.position.z=mix(held.position.z,z,contact)
    held.position.y=mix(held.position.y,stack?1.282:1.313,contact)
   }
   player.pose(dt,0,'stow',contact*.822)
   for(let j of [-1,1])player.reach(j,held||take,-j*.411,-.087,.012,held?1:contact)
   return
  }
  extra(dt,kind,power)
  if(kind==='snap')kind='phone';if(kind==='water')kind='carry'
  if(api.crouch!=null&&kind){power=api.crouch;kind='scoop'}
  if(id===9&&(installing||held)&&kind==='lift')kind='carry'
  player.pose(dt,api.sideStep||speed,kind|| (held?'carry':tools?'push':'idle'),power,done?1:0)
  if(id===8&&held)for(let j of [-1,1])player.reach(j,held,-j*.411,-.119,.012)
  if(kind==='phone'){
   const focus=ease((api.fraction||0)/.483)
   player.phone.position.set(0,.13+.316*focus,.295+.174*focus)
   player.phone.rotation.x=.487*(1-focus)
   player.head.rotation.x=mix(player.head.rotation.x,.335-.238*focus,ease((api.fraction||0)/.24))
   for(let j of [-1,1])player.reach(j,player.phone,j*.081,-.011,-.012)
  }
  contact(kind,power)
 }
 api.hidePeople=()=>{
   const visibility=[player,...actors].map(({root})=>[root,root.visible])
   for(const [root] of visibility)root.visible=false
   return ()=>{for(const [root,visible] of visibility)root.visible=visible}
 }
 api.dispose=()=>{if(api.storm)city.scene.userData.storm=false;Shop.release(root)}
 return api
}


// Original full-size crew cab, measured in meters. Nose points toward -X.
// Loft the sheet metal around open wheel wells. Paint, glazing and tires
// share indexed sections. Rigid fittings are batched separately.
function fleetPickup(parent){
 const {group,shape,paint,shadow}=Shop,root=group(parent)
 root.name='Campbell • red crew cab'
 const base='#c51a16',red='#db231d',hot='#f2412e',ruby='#951218',lip='#77121a',gasket='#131b22',coal='#0c1015',black='#202128',chrome='#c5d0d6',steel='#8597a4'
 const axles=[-1.847,1.781],wheelY=.368
 const xyz=[],rgb=[],gloss=[],faces=[],v=new V(),w=new V(),col=new T.Color()
 // Rows of points with optional per-vertex paint and clearcoat.
 function skin(rows,facing,color,sheen=.085){
  const first=xyz.length/3,wide=rows[0].length
  let reverse
  for(let r=0;r<rows.length;r++)for(let c=0;c<wide;c++){
   const [x,y,z,k=color,g=sheen]=rows[r][c]
   xyz.push(x,y,z);col.set(k);rgb.push(col.r,col.g,col.b);gloss.push(g)
   if(!r||!c)continue
   const d=first+r*wide+c,a=d-wide-1,b=d-1,e=d-wide
   if(reverse===undefined){
    const p=rows[r-1][c-1],u=rows[r][c-1],q=rows[r-1][c]
    v.set(u[0]-p[0],u[1]-p[1],u[2]-p[2]);w.set(q[0]-p[0],q[1]-p[1],q[2]-p[2])
    reverse=v.cross(w).dot(new V(...facing))<0
   }
   if(reverse)faces.push(a,e,b,e,d,b)
   else faces.push(a,b,e,e,b,d)
  }
 }
 const steps=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n))
 const width=x=>1.001-.088*ease((-x-2.53)/.375)-.047*ease((x-2.616)/.29)
 const shoulder=x=>1.258-.093*ease((-x-1.25)/1.77)+.035*ease((x+.82)/1.5)
 const arch=x=>Math.min(...axles.map(q=>Math.abs(q-x)))
 const edge=x=>wheelY+Math.sqrt(Math.max(0,.505**2-arch(x)**2))
 const windowZ=y=>.939-.238*(y-1.26)
 // Front fenders, twin cab doors and separate bed sides.
 for(const j of [-1,1]){
  const out=[0,0,j]
  for(let [start,end] of [[-2.864,.92],[.94,2.875]]){
   const xx=[start,end,-2.811,-2.715,-2.6,-1.23,.09,.838,1.015,2.5,2.69,2.786]
   for(let a of axles)xx.push(a-.64,a-.561,...steps(24,t=>a-.505*cos(PI*t)),a+.561,a+.64)
   let line=[...new Set(xx)].filter(x=>x>=start&&x<=end).sort((a,b)=>a-b)
   const body=line.map(x=>{
    const y=shoulder(x),w=width(x),low=Math.max(.448,edge(x)),bulge=.041*(1-ease((arch(x)-.45)/.205))
    return [[x,low,j*(w-.048+bulge),lip],[x,low+.054,j*(w-.019+bulge),ruby],
     [x,mix(low,y-.169,.41),j*(w+.002+bulge),base],[x,y-.202,j*(w+.006+bulge),red],
     [x,y-.157,j*(w+bulge),base],[x,y-.117,j*(w+.002+bulge),red],
     [x,y-.083,j*(w-.002),hot],[x,y-.044,j*(w-.021),red],[x,y,j*(w-.063),base]]
   })
   skin(body,out,base)
  }
  // Flared lips continue all the way into the shadowed wheel tubs.
  for(const a of axles){
   let ring=steps(34,t=>{
    const u=cos(PI*t),v=sin(PI*t),p=(r,z,k)=>[a+u*r,wheelY+r*v,z*j,k]
    return [p(.479,.70,coal),p(.483,1.046,coal),p(.489,1.065,gasket),p(.52,1.071,black),p(.541,1.056,'#40444a'),p(.548,1.054,ruby),p(.576,1.023,red),p(.621,1.006,base)]
   })
   skin(ring,out,ruby,.024)
  }
  // Hem the hood down to the curved fenders. Leave a fine panel line.
  skin([[-2.894,.876,1.166],[-2.8,.908,1.207],[-2.62,.931,1.219],[-1.59,.937,1.278],[-1.313,.933,1.294]].map(([x,w,y])=>[
    [x,shoulder(x)-.037,j*(width(x)-.052),lip],[x,shoulder(x)-.001,j*(width(x)-.054),ruby],
    [x,y-.008,j*w,base],[x,y+.001,j*w,lip]
  ]),out,base)
  // A continuous, inward-leaning side profile with separate panes and black pillars.
  const side=(a,b,d,k,s=.051)=>skin([a,b].map((row,r)=>row.map(([x,y])=>[x,y,j*(windowZ(y)+d),k,s])),out,k)
  side([[-1.34,1.246],[-.773,1.92]],[[.917,1.249],[.845,1.919]],0,base)
  side([[-1.295,1.248],[-.756,1.871]],[[.829,1.284],[.785,1.868]],.012,gasket,.007)
  for(let [u,l,i,o,k] of [[-1.221,-.723,-.129,-.138,1],[-.01,-.03,.735,.703,0]]){
    const pane=steps(5,t=>{
     let y=1.301+.521*t
     let lo=mix(u,l,t)+.033*(t===1),hi=mix(i,o,t)-.035*(t===1)
     return [[lo,y,j*(windowZ(y)+.021),t<.5?'#132432':'#223c50'],[hi,y,j*(windowZ(y)+.021),t<.5?'#101c28':k?'#254052':'#1e313f']]
    })
    skin(pane,out,null,.164)
  }
 }
 // Crown the hood, windshield and roof in both directions.
 const profile=(x,y,w,h,c)=>steps(16,t=>{
   const p=t*2-1;return [x,y+h*(1-p*p),p*w,c]
 })
 skin([[-2.903,1.139,.86,.03,ruby],[-2.88,1.184,.887,.027,base],[-2.803,1.206,.907,.024,hot],[-2.624,1.219,.93,.033,red],[-1.588,1.278,.937,.027,base],[-1.319,1.294,.935,.026,red]].map(a=>profile(...a)),[0,1,0],base)
 skin([[-.824,1.874,.761,.021,ruby],[-.79,1.911,.784,.028,hot],[-.703,1.939,.801,.031,red],[-.454,1.947,.81,.037,base],[.695,1.946,.809,.026,red],[.82,1.934,.793,.021,hot],[.872,1.896,.782,.014,ruby]].map(a=>profile(...a)),[0,1,0],red)
 for(let j of [-1,1]){
  const front=j<0
  for(let reveal of [false,true]){
   skin(steps(5,t=>{
    const f=reveal?.057+.867*t:t
    const x=front?mix(-1.358,-.795,f):mix(.921,.838,f)
    const y=mix(1.277,1.91,f)
    return steps(14,l=>{
     const a=l*2-1,bend=(1-a*a)*(front?.063:.025)
     return [x+j*(bend+(reveal?.041:0)),y,a*(windowZ(y)-(reveal?.073:.005)),
       reveal?(t<.55?'#0c1a26':'#21354b'):gasket]
    })
   }),[j,0,0],gasket,reveal?.215:.02)
  }
 }
 // Turned all-terrain tires with raised sidewalls, bead, rim and brake rotor.
 for(let j of [-1,1])for(let x of axles){
  const turn=(list,reflect)=>skin(steps(40,t=>list.map(([r,z,c])=>[x+cos(TW*t)*r,wheelY+sin(TW*t)*r,j*z,c])),[0,0,j],black,reflect)
  turn([[.265,1.018,coal],[.291,1.033,black],[.306,1.036,coal],[.36,1.039,'#202227'],[.391,1.027,'#151618'],[.409,1.009,black],[.418,.973,coal],[.418,.804,black],[.402,.769,coal],[.267,.744,coal]],.004)
  turn([[.001,.988,black],[.166,.988,'#252a2f'],[.218,.988,'#465462'],[.246,1.013,gasket],[.249,1.038,steel],[.26,1.043,chrome],[.27,1.037,'#a4b0b8'],[.274,1.017,gasket]],.065)
 }
 const geo=new T.BufferGeometry()
 for(const [name,data,size] of [['position',xyz,3],['color',rgb,3],['coat',gloss,1]])geo.setAttribute(name,new T.Float32BufferAttribute(data,size))
 geo.setIndex(faces);geo.computeVertexNormals()
 const enamel=new T.MeshPhysicalMaterial({
  vertexColors:true,roughness:.315,metalness:.14,side:T.DoubleSide,
  clearcoat:.82,clearcoatRoughness:.09,envMapIntensity:.6
 })
 // A camera-dependent reflection of the bright sky and dark treeline.
 // No environment probe or extra per-frame draw pass is needed.
 enamel.onBeforeCompile=s=>{
  s.vertexShader='attribute float coat; varying float clearFilm;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n clearFilm=coat;')
  s.fragmentShader='varying float clearFilm;\n'+s.fragmentShader.replace('#include <lights_physical_fragment>',`
    #include <lights_physical_fragment>
    #ifdef USE_CLEARCOAT
     material.clearcoat*=clamp(clearFilm*4.,0.,1.);
    #endif
  `).replace('#include <opaque_fragment>',`
    vec3 ray=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
    float fres=1.0-max(dot(normal,normalize(vViewPosition)),0.0);
    float rise=ray.y+.052*sin(14.0*ray.x)+.027*sin(67.0*ray.x+11.0*ray.z);
    if(clearFilm>.13){
     float tree=.17+.045*sin(23.0*ray.x)+.093*sin(7.0*ray.x)+.032*sin(113.0*ray.z+21.0*ray.x);
     float band=smoothstep(.0,.19,ray.y-tree);
     outgoingLight*=vec3(.45,.55,.67);
     outgoingLight+=vec3(.043,.061,.087)*band;
     rise-=.225+tree;
    }
    float rimLight=smoothstep(.03,.145,rise)*(1.0-smoothstep(.14,.59,rise)*.74);
    vec3 bounce=mix(vec3(.14,.11,.09),vec3(.41,.57,.82),smoothstep(.04,.48,rise));
    outgoingLight+=clearFilm*(1.0+1.85*pow(fres,3.0))*(bounce*.54+rimLight*vec3(.93,1.0,1.14));
    #include <opaque_fragment>`)
 }
 let shell=new T.Mesh(geo,enamel);shell.castShadow=shell.receiveShadow=true;root.add(shell)
 shape(root,({box:b,cyl,pipe,ell})=>{
  const strip=(a,r,k)=>pipe(a,r,k,Math.max(4,a.length*2))
  const creamLight='#ecf6fa'
  b(0,.412,0,5.284,.19,1.33,coal)
  b(-.909,.781,0,3.665,.629,1.542,lip)
  b(-.183,.856,0,2.169,.819,1.923,base)
  b(-.269,1.23,0,2.24,.11,1.848,red)
  b(-.016,1.53,0,1.69,.696,1.535,gasket)
  b(-.063,1.899,0,1.741,.067,1.573,base)
  b(.869,1.484,0,.071,.823,1.528,base)
  b(.896,1.829,0,.042,.077,.512,gasket)
  b(.921,1.833,0,.028,.052,.443,'#ff332a')
  // Open cargo box with protective caps, liners, wheel humps and a ribbed bed floor.
  b(1.856,.782,0,1.91,.102,1.956,black)
  b(.982,1.031,0,.089,.524,1.872,lip)
  for(let k=-10;k<=10;k++)b(1.863,.841,k*.078,1.81,.021,.034,'#343b42')
  b(2.815,.873,0,.138,.813,1.854,ruby)
  b(2.884,.966,0,.038,.559,1.518,base)
  b(2.809,1.293,0,.133,.039,1.883,gasket)
  b(2.917,1.139,0,.044,.111,.407,black)
  b(2.948,1.15,0,.021,.038,.235,chrome)
  b(2.887,.505,0,.17,.169,1.947,steel)
  b(2.91,.605,0,.184,.048,1.916,gasket)
  // Front end, recessed grille, lower valance and tow points.
  b(-2.738,.792,0,.247,.744,1.846,base)
  b(-2.786,.407,0,.205,.177,1.835,gasket)
  b(-2.862,.556,0,.197,.193,1.913,steel)
  b(-2.883,.645,0,.143,.062,1.89,chrome)
  b(-2.967,.509,0,.039,.178,1.137,coal)
  b(-2.884,.912,0,.076,.543,1.196,chrome)
  b(-2.934,.924,0,.038,.461,1.111,gasket)
  for(let i=-8;i<=8;i++)b(-2.953,.918,i*.061,.023,.411,.012,'#374051')
  for(let k=0;k<5;k++){
    b(-2.958,.736+k*.094,0,.044,.025,1.096,steel)
    b(-2.974,.744+k*.094,0,.022,.011,1.098,chrome)
  }
  b(-2.99,.92,0,.033,.143,.264,gasket)
  b(-3.011,.93,0,.022,.075,.182,'#bdc9cf')
  b(-2.99,.533,0,.046,.14,.352,'#e1e4e3')
  b(-3.017,.58,0,.009,.023,.341,'#325174')
  for(let i=-3;i<=3;i++)if(i)b(-3.017,.526,i*.041,.011,.043,.022,'#486376')
  for(const j of [-1,1]){
    const z=t=>j*t
    b(1.887,1.049,z(.909),1.863,.483,.094,black)
    b(1.911,1.293,z(.936),1.942,.042,.143,gasket)
    b(1.813,.903,z(.804),.912,.16,.21,'#32383f')
    // D pillars, raked A pillars, drip gutter and stamped character lines.
    strip([[-1.386,1.251,z(.925)],[-1.108,1.579,z(.854)],[-.786,1.903,z(.777)],[-.629,1.918,z(.779)]],.047,red)
    strip([[.88,1.273,z(.924)],[.85,1.899,z(.777)],[.718,1.913,z(.78)]],.047,base)
    strip([[-.692,1.889,z(.808)],[.02,1.902,z(.805)],[.772,1.885,z(.804)]],.012,ruby)
    strip([[-1.288,1.256,z(.962)],[-.423,1.262,z(.957)],[.811,1.283,z(.95)]],.013,chrome)
    strip([[-2.73,1.222,z(.606)],[-2.295,1.267,z(.631)],[-1.429,1.299,z(.736)]],.018,hot)
    strip([[-1.334,1.313,z(.025)],[-1.341,1.312,z(.372)],[-1.314,1.317,z(.682)]],.016,gasket)
    for(let a of [-1.23,-.069,.851]){
      strip([[a,.5,z(.992)],[a-.017,.75,z(1.004)],[a,1.065,z(1.009)],[a,1.196,z(1.002)],[a+.012,1.278,z(.946)]],.008,lip)
    }
    for(let x of [-.241,.682]){
      b(x,1.094,z(1.011),.195,.047,.036,lip)
      b(x,1.11,z(1.038),.189,.038,.045,chrome)
      b(x+.053,1.111,z(1.059),.008,.031,.005,steel)
    }
    b(-1.478,1.031,z(1.047),.194,.079,.044,gasket)
    b(-1.478,1.044,z(1.072),.162,.023,.009,chrome)
    // Running board, mirror arm and cap.
    b(-.093,.389,z(1.008),2.452,.073,.227,gasket)
    b(-.093,.381,z(1.118),2.413,.039,.028,steel)
    b(-.099,.576,z(.998),2.21,.023,.04,ruby)
    strip([[-1.122,1.313,z(.934)],[-1.122,1.367,z(1.048)],[-1.126,1.421,z(1.161)]],.038,gasket)
    b(-1.126,1.462,z(1.174),.178,.151,.247,black,0,.138*j)
    b(-1.138,1.526,z(1.18),.179,.059,.224,red,0,.138*j)
    b(-1.039,1.463,z(1.178),.019,.122,.202,chrome,0,.138*j)
    b(-1.218,1.444,z(1.198),.026,.018,.169,creamLight,0,.138*j)
    // Wiper arms, a small sill reveal and stamped door pulls.
    strip([[-1.417,1.345,z(.726)],[-1.434,1.338,z(.514)],[-1.438,1.33,z(.135)]],.014,coal)
    strip([[-1.394,1.362,z(.644)],[-1.437,1.356,z(.288)]],.01,gasket)
    strip([[-.728,1.932,z(.672)],[.095,1.962,z(.681)],[.758,1.935,z(.666)]],.011,ruby)
    b(-.048,1.153,z(1.007),2.211,.009,.021,hot)
    b(.932,.879,z(.989),.021,.806,.021,gasket)
    // C-shaped LED outlines with dark projector wells and amber corner lamps.
    b(-2.884,.921,z(.771),.111,.373,.357,gasket,0,j*.114)
    for(let k of [.841,1.002]){
      b(-2.937,k,z(.749),.05,.123,.261,steel)
      b(-2.962,k,z(.747),.027,.068,.191,chrome)
      cyl(-2.987,k,z(.73),.055,.029,gasket,0,0,PI/2)
      cyl(-3.003,k,z(.73),.034,.015,'#a5c4d4',0,0,PI/2)
    }
    for(let y of [.749,1.092])b(-2.964,y,z(.752),.044,.03,.301,creamLight)
    b(-2.953,.922,z(.898),.036,.368,.031,creamLight)
    b(-2.836,.915,z(.944),.178,.084,.052,'#f88824',0,j*.193)
    b(-2.958,.529,z(.758),.039,.134,.224,gasket)
    b(-2.981,.546,z(.758),.026,.055,.147,creamLight)
    b(-2.924,.336,z(.457),.128,.072,.116,steel)
    b(2.818,.951,z(.934),.181,.483,.123,'#81101a')
    for(let i=0;i<4;i++)b(2.828,.804+.108*i,z(.961),.178,.071,.08,i===1?creamLight:'#fa3731')
    b(2.925,.492,z(.804),.118,.078,.263,black)
    for(let a of axles){
      // Six split spokes, machined rim faces and a ring of lug nuts.
      cyl(a,wheelY,z(1.043),.091,.052,'#71818a',PI/2)
      cyl(a,wheelY,z(1.079),.046,.025,gasket,PI/2)
      for(let i=0;i<6;i++){
       const r=i*PI/3
       for(let m of [-1,1]){
         const t=r+m*.137
         b(a+.156*cos(t),wheelY+.156*sin(t),z(1.035),.192,.035,.043,chrome,0,0,r+m*.258)
       }
       cyl(a+.067*cos(r),wheelY+.067*sin(r),z(1.074),.012,.018,'#303a43',PI/2)
      }
      for(let i=0;i<38;i++){
        const t=TW*i/38
        b(a+.411*cos(t),wheelY+.411*sin(t),z(.898),.024,.051,.253,'#212327',.072,0,t)
      }
    }
  }
  for(let x of axles)cyl(x,wheelY,0,.077,1.8,gasket,PI/2)
 },paint)
 for(let x of axles)for(let j of [-1,1]){
  shadow(root,x,j*.898,1.707,1.148,-.05)
  shadow(root,x,j*.898,.72,.694,-.044)
 }
 shadow(root,0,0,7.82,3.239,-.046)
 return root
}

// Persistent curbside properties. The van, scene camera and proof camera use
// the same world coordinates. Never substitute a stock picture for the proof.
function photoPlots(scene,locations=stops.slice(13),prototypes=new Map()){
 const shopCheck=makeShops()
 const {group,shape,shadow,paint,label}=Shop
 const cream='#f3e9d3',slate='#293745',moss='#47683b',metal='#a1abae',glass='#294863',red='#b42521'
 for(const lot of locations){
  const id=lot.variant
  if(lot.task&&prototypes.has(id)){
    const copy=prototypes.get(id).clone()
    // Cloning a west-facing prototype can leave the Euler X and Z
    // angles at π. Replace the entire orientation for this driveway.
    copy.position.set(lot.x,.09,lot.z);copy.rotation.set(0,lot.yaw,0);scene.add(copy)
    continue
  }
  const g=group(scene,lot.x,.09,lot.z)
  if(lot.task)prototypes.set(id,g)
  g.rotation.y=lot.yaw
  if(id===13||id===17){
   let seed=3301+id
   const shingles=jobShingles(()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296))
   jobPitchedRoof(g,2.873,4.998,-2.76,6.36,7.376,.394,shingles)
   if(id===13)jobMetalCap(g,0,3.278,.985,9.685,2.232,.168,25)
   const grass=[]
   for(const j of [-1,1]){
    grass.push([j*4.346,.039,4.69,3.27,9.611,'#cee2d3'])
    if(id===13)grass.push([j*2.53,.068,5.44,3.337,7.34,'#f8ffe8'])
   }
   jobSurface(g,'grass',grass)
  }
  if(id===13)jobGlass(g,[[-2.89,2.047,.16,1.74,1.78],[2.89,2.047,.16,1.74,1.78],[0,1.976,.297,.944,.79]],.61)
  if(id===17)jobGlass(g,[-2,-1,0,1,2].map(j=>[j*1.164,2.502,.322,1.017,.356]),.58)
  if(id===15)jobSurface(g,'asphalt',[[0,-.053,.045,9.384,5.343,'#ffffff']])
  if(id===16){shopCheck(g,lot);continue}
  if(id>=29){errandPlot(g,lot.task?{...lot,id}:lot);continue}
  if(id>=25){newCheckPlot(g,lot.task?{...lot,id}:lot);continue}
  shape(g,({box,cyl,dot,ell,pipe})=>{
   const b=box
   if(id===13||id===17){
    const house=id===13
    const siding=house?'#628591':'#b89970'
    b(0,1.82,-3,10.8,3.72,6,siding)
    for(let i=0;i<22;i++)b(0,.12+i*.168,.021,10.79,.035,.05,'#decfaf')
    for(let i=0;i<17;i++)b(0,3.7+.138*i,0,10.77-i*.616,.159,.14,siding)
    for(let j of [-1,1]){
     b(j*2.83,4.893,-2.76,6.36,.21,7.376,slate,0,0,-.394*j)
     b(j*2.83,4.838,.939,6.39,.23,.113,cream,0,0,-.394*j)
     b(j*5.31,1.856,.011,.213,3.712,.22,cream)
     b(j*4.346,0,4.69,3.27,.071,9.611,moss)
     for(let k=0;k<14;k++){
      const x=j*(4.397+.305*sin(k*2)),z=.783+.444*k
      dot(x,.31,z,.514,.465,.425,k%2?'#6a9745':'#5a8033')
      dot(x-j*.25,.613,z,.128,.116,.112,k%2?cream:'#f19779')
     }
     if(house){
      b(j*2.89,2.047,.023,1.925,1.983,.125,cream)
      b(j*2.89,2.047,.108,1.744,1.786,.095,glass)
      for(const side of [-1,1]){
       b(j*2.89+side*.921,2.047,.136,.09,1.907,.153,cream)
       b(j*2.89+side*.871,2.047,.168,.018,1.795,.024,slate)
       b(j*2.89,2.047+side*.936,.14,1.93,.092,.154,cream)
      }
      b(j*2.89,1.035,.158,2.075,.086,.315,'#ddd0ad')
      b(j*2.89,3.074,.118,2.011,.071,.261,'#f8eed4')
      for(const i of [-1,0,1]){
       b(j*2.89+i*.435,2.047,.17,.048,1.825,.054,cream)
       b(j*2.89,2.047+i*.442,.17,1.774,.055,.055,cream)
      }
      b(j*4.387,1.444,1.338,.181,2.91,.178,cream)
      b(j*4.387,.626,1.338,.421,1.24,.435,'#995d48')
      b(j*3.04,.908,1.335,2.762,.104,.111,cream)
      for(let i=0;i<10;i++)b(j*(1.756+.26*i),.548,1.34,.061,.717,.061,cream)
      b(j*2.53,.032,5.44,3.337,.065,7.34,'#79a453')
     }else{
      b(j*3.575,2.134,.164,.173,.505,.241,slate)
      b(j*3.575,2.123,.194,.128,.314,.273,'#ffd781')
     }
    }
    b(-3.477,4.428,-2.541,.941,2.696,.858,'#a3624d')
    b(-3.477,5.756,-2.541,1.085,.178,1.006,slate)
    b(0,4.592,.101,1.39,.758,.108,cream)
    for(let i=0;i<6;i++)b(0,4.342+.098*i,.178,1.21,.055,.053,slate)
    if(house){
     b(0,3.19,.971,9.685,.161,2.232,slate,.168)
     b(0,2.941,1.96,9.723,.221,.104,cream)
     b(0,.084,1,9.417,.163,2.024,'#bb9777')
     b(0,1.421,.068,1.735,2.79,.224,cream)
     b(0,1.364,.193,1.474,2.482,.121,'#a33b28')
     b(0,1.976,.267,.947,.798,.05,glass)
     for(let j of [-1,1]){
      b(.499*j,1.976,.291,.045,.878,.054,'#74281e')
      b(0,1.976+j*.419,.291,1.021,.04,.054,'#792d1f')
     }
     b(0,1.976,.305,.031,.798,.028,cream)
     dot(.463,1.156,.322,.082,.085,.084,'#d3a055')
     for(let j of [-1,1]){
       b(j*1.159,2.106,.142,.252,.387,.236,slate)
       b(j*1.159,2.096,.197,.177,.246,.252,'#ffe2a1')
       for(let x of [-1,1])b(j*2.89+x*1.221,2.04,.12,.401,1.942,.14,'#274d51')
       for(let z=0;z<6;z++)b(j*1.127,.086,z*.802+2.498,.128,.109,.78,'#a39278')
       b(j*4.11,.453,1.895,.416,.62,.416,'#a65837')
       for(let i=0;i<12;i++)dot(j*4.11+.23*sin(i*1.42),.88+.202*sin(i*2.2),1.871+.183*cos(i),.118,.144,.125,i%3?'#527344':'#e3876e')
     }
     b(0,.187,1.616,1.476,.032,.654,'#66412b')
    }else{
     b(0,1.414,.067,6.249,2.86,.327,slate)
     for(let i=0;i<5;i++){
      b(0,.302+i*.55,.227,5.979,.537,.091,cream)
      for(let j=-2;j<=2;j++)b(j*1.164,.302+i*.55,.287,1.021,.361,.062,i===4?glass:'#cec6af')
     }
     b(0,.939,.361,.33,.052,.074,slate)
    }
   }else if(id===15){
    b(0,-.102,.045,9.384,.091,5.343,'#737478')
    for(let j of [-1,1]){
      b(j*3.466,-.045,0,.109,.014,4.242,cream)
      b(j*1.754,-.044,-2.069,3.518,.014,.09,cream)
      b(j*3.503,.047,.034,.174,.193,1.284,'#c9c6b3')
      for(let k of [-1,1])b(j*3.503,.149,k*.413+.034,.162,.012,.105,'#e0a71e')
    }
   }else if(id===14){
    const c='#ebece8',chrome='#c6d0d2',l=3.11
    b(0,.489,0,l*1.819,.29,1.756,slate)
    b(0,.847,0,l*2,.579,1.968,c)
    const windowTint='#23394c'
    b(-l+.822,1.645,0,1.582,1.161,1.896,windowTint)
    b(-l+.869,2.21,0,1.756,.138,1.973,c)
    b(.902,1.959,0,4.271,2.584,2.116,c)
    b(.902,3.225,0,4.329,.125,2.18,chrome)
    for(let i=0;i<22;i++)b(-1.094+i*.19,1.991,1.067,.011,2.354,.032,'#c6cacf')
    for(let j of [-1,1]){
     for(let k of [-1,1]){
      const x=(k<0?-.659:.654)*l
      cyl(x,.464,j*.926,.452,.276,'#18232f',PI/2)
      cyl(x,.464,j*1.072,.294,.042,metal,PI/2)
      cyl(x,.464,j*1.107,.122,.045,slate,PI/2)
      for(let i=0;i<6;i++)cyl(x+.193*sin(i*PI/3),.464+.193*cos(i*PI/3),1.112*j,.038,.036,slate,PI/2)
      b(k*(l-.083),.553,0,.185,.254,2.057,chrome)
      b(k*(l-.137),1.003,j*.992,.246,.204,.068,k===1?red:'#ffce7b')
     }
     b(-1.325,1.253,j*.985,.261,.053,.06,slate)
     b(-1.967,1.647,j*1.119,.251,.157,.237,slate)
     b(-1.119,1.702,j*.939,.102,.971,.082,c)
     b(-1.654,2.093,j*.961,.869,.042,.063,metal)
     b(j*3.502,.009,.128,.07,.014,3.271,cream)
    }
    {
     b(-l+.17,1.607,0,.125,.967,1.938,c,0,0,-.191)
     b(-l+.16,1.635,0,.143,.731,1.64,glass,0,0,-.191)
     b(-l+1.68,1.615,0,.112,1.178,1.962,c)
    }
    b(-l-.022,.912,0,.11,.475,1.151,slate)
    for(let k=0;k<4;k++)b(-l-.086,.742+k*.114,0,.025,.035,1.08,chrome)
    b(-l-.091,.516,0,.032,.213,.457,cream)
    for(let j of [-1,1]){
     b(-l-.039,.957,j*.791,.096,.219,.376,'#f7f4e5')
     b(-l-.052,.786,j*.791,.065,.069,.359,'#e59949')
     b(-l+.947,1.334,j*1.046,.054,.322,.208,slate)
     b(-l+.913,1.505,j*1.167,.117,.288,.262,slate)
     for(let u of [-.659,.654]){
       const cx=u*l
       for(let k=0;k<12;k++){
        const theta=(k+.5)*PI/12
        b(cx+.51*cos(theta),.472+.513*sin(theta),j*1.019,.143,.073,.106,slate,0,0,theta-PI/2)
       }
     }
    }
    b(.919,1.216,1.081,4.137,.228,.052,'#e4b64b')
   }else{
    for(let j of [-1,1]){
     b(j*2.144,1.264,.075,4.182,2.432,.135,slate)
     for(let i=0;i<22;i++)b(j*(.15+.186*i),1.258,.118,.133,2.339,.077,'#637379')
     for(let y of [.222,2.255])b(j*2.188,y,.207,4.262,.12,.094,slate)
     b(j*4.385,1.46,.128,.283,2.927,.258,metal)
     b(j*4.385,2.894,.128,.338,.18,.317,'#e5af4b')
     b(j*5.619,1.41,-.388,2.288,2.82,.366,'#ae7656')
     for(let y=.2;y<2.78;y+=.216)b(j*5.619,y,-.189,2.288,.017,.025,'#d5bfa3')
    }
    b(0,1.112,.309,.789,.096,.092,metal)
    b(0,1.027,.424,.168,.236,.103,'#ecb342')
   }
  },paint)
  if(id===14)label(g,.935,2.25,1.107,3.432,.886,'417   •   DELIVERY','#17406b')
  if(id===18)label(g,1.366,1.634,.277,1.73,.421,'DELIVERIES',slate,cream)
  if(id===15)fleetPickup(g)
  else shadow(g,0,.126,id===14?8.58:11,3.77)
 }
}
