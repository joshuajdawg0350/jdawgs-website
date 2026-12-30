'use strict'
// Company-supplied artwork. The door uses the owner photo at its natural aspect.
const studioMedia=['j-icon-512.png','jdawgs-entrance-nov.jpg','jdawgs-storefront.jpg'].map(file=>{
 const image=new Image();image.src=file;return image
})
function MainStudio({T,scene}){
 const root=new T.Group()
 const X=-401.6,Z=-2182.83
 root.name='Human Hands by J-Dawgs Industries LLC'
 root.position.set(X,0,Z);root.rotation.y=Math.PI/2;scene.add(root)
 const carbon='#20252b',dark='#13181e',stone='#b7b1a6',steel='#b5bdc3',cream='#fff4dc'
 const local=(o,x,y,z)=>{root.add(o);o.position.set(x,y,z);return o}
 const images=studioMedia.map(i=>{
   const t=new T.Texture(i);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8
   if(i.complete)t.needsUpdate=true
   else i.onload=()=>{t.needsUpdate=true}
   return t
 })
 const [logo,door,store]=images
 // Constrain each patch of concrete to a few square metres. The saw cuts
 // and grain continue from the promenade into the recessed entrance.
 const floor=Shop.texture(1024,1024,(c,w,h)=>{
  c.fillStyle='#c2bdb2';c.fillRect(0,0,w,h)
  let rng=71
  const r=()=>((rng=Math.imul(rng,1664525)+1013904223>>>0)/4294967296)
  for(let i=0;i<54000;i++){
   c.fillStyle=i%2?'#77695637':'#fff9e852';c.fillRect(r()*w,r()*h,r()*3,r()*3)
  }
  // Flared tire rubs where the fleet noses out, with broken edges.
  for(let track=0;track<2;track++){
   for(let i=0;i<7900;i++){
     const z=r()*h,x=244+track*347+.00018*(z-572)**2+45*(r()+r()-1)
     c.fillStyle=i%4?'rgba(44,41,36,.035)':'rgba(76,67,58,.055)'
     c.fillRect(x,z,1+r()*3,2+r()*10)
   }
  }
  for(let j=0;j<w;j+=256){c.fillStyle='#746c5f';c.fillRect(j,0,2,h);c.fillRect(0,j,w,2)
   c.fillStyle='#e4dfd6';c.fillRect(j+2,0,2,h);c.fillRect(0,j+2,w,2)}
 })
 floor.wrapS=floor.wrapT=T.RepeatWrapping;floor.repeat.set(2.8,4.6)
 const apron=local(new T.Mesh(new T.PlaneGeometry(13.7,23.8),new T.MeshStandardMaterial({map:floor,bumpMap:floor,bumpScale:.006,roughness:.84,envMapIntensity:.45})),0,.109,.81)
 apron.rotation.x=-Math.PI/2;apron.receiveShadow=true
 const shell=Shop.shape(root,({box:b,cyl,ell,dot})=>{
  for(const side of [-1,1]){
   const u=6.315*side
   b(u,3.99,-9.84,.23,8.01,9.72,carbon)
   b(u,4.16,-2.5,.26,1.12,5.18,carbon)
   b(u,7.84,-2.42,.26,.48,5.18,carbon)
   b(u,.12,-2.51,.28,.23,5.15,dark)
   for(let i=0;i<=3;i++)b(u,3.96,-i*1.68,.19,7.88,.125,dark)
   for(let i=0;i<49;i++)b(u+side*.13,3.99,-5.08-i*.197,.045,7.87,.039,'#3c4247')
   for(let i=0;i<2;i++){
    b(u+side*.19,4.09,-6.5-i*5.6,.24,.44,.54,dark)
    b(u+side*.19,3.88,-6.5-i*5.6,.21,.064,.49,cream)
   }
  }
  b(0,4.01,-12.27,12.5,8,4.49,carbon)
  b(0,3.82,-9.999,12.39,7.64,.059,'#b5a189')
  b(-.32,6.62,-9.969,2.793,.969,.032,dark)
  b(0,4.245,-5,12.62,1.05,10.06,'#bfa98d')
  b(0,7.779,-5,12.62,.4,10.21,'#c3b9ae')
  b(0,8,-7.23,12.935,.135,14.76,carbon)
  b(0,7.82,.08,12.81,.45,.2,carbon)
  b(0,.135,0,12.66,.15,.19,carbon)
  // Cap flashing, drain shoes and a pair of ribbed bronze downpipes.
  for(const j of [-1,1]){
   b(6.36*j,8.102,-7.28,.187,.102,14.56,'#595959')
   b(6.465*j,3.98,-5.44,.13,7.89,.135,'#635650')
   for(let k=0;k<5;k++)b(6.47*j,.4+k*1.81,-5.44,.174,.058,.181,steel)
   b(6.52*j,.21,-5.44,.252,.128,.16,'#3a3632')
  }
  // Wide storefront lights keep the sight lines to both work areas clear.
  // The steel spandrel carries the offset mullions above the entrance.
  function mullion(x,y,h){
   b(x,y,.035,.105,h,.177,dark)
   b(x-.041,y,.128,.013,h,.012,'#81888d')
  }
  for(const x of [-6.28,-4.45,2.83,6.28])mullion(x,4.04,7.78)
  for(const x of [-1.015,.67])mullion(x,1.85,3.42)
  for(const x of [-.36,1.21,4.57])mullion(x,6.23,2.93)
  // Recess, frame and vertical door pull, aligned with the photographed stile.
  b(1.75,3.43,0,2.22,.099,.211,dark)
  b(1.75,.181,.072,2.17,.07,.171,steel)
  b(1.75,3.14,-.036,2.17,.53,.14,carbon)
  b(1.75,2.904,.1,2.2,.065,.067,'#605952')
  cyl(2.196,1.437,.145,.026,1.34,steel)
  for(let h of [.86,2.02])b(2.196,h,.096,.033,.036,.14,steel)
  // Return the fascia over the corners, with individual soffit lights.
  b(0,4.17,.478,12.94,1.69,1.28,carbon)
  b(0,5.028,.478,13.01,.048,1.31,'#737577')
  b(0,3.334,.486,13.01,.037,1.29,dark)
  for(let x=-5.7;x<6;x+=1.42){
   cyl(x,3.306,.87,.113,.028,dark);cyl(x,3.29,.87,.074,.017,'#fff6cc')
  }
  // The projecting chrome mark reads in both travel directions.
  for(const h of [3.74,4.62])b(-5.87,h,1.53,.086,.076,1.01,dark)
  b(-5.87,4.18,2.41,.15,1.69,1.69,'#424950')
  // Planters and trunks. Crowns and grasses share the studio leaf batch.
  for(let u of [.32,3.18]){
   b(u,.515,.7,.62,.814,.62,dark)
   b(u,.904,.7,.646,.076,.643,'#373b40')
   b(u,.944,.7,.566,.012,.56,'#382828')
   cyl(u,1.355,.7,.035,.82,'#825d30')

  }
  for(let u of [-5.92,5.8]){
   b(u,.273,2.15,1.167,.355,4.03,stone)
   b(u,.453,2.15,1.091,.033,3.944,'#43382d')

  }
  for(let u of [3.36,5.15])b(u,.331,3.24,.141,.439,.582,dark)
  for(let j=0;j<6;j++)b(4.25,.571,3.24+(j-2.5)*.099,2.04,.091,.088,['#ab6838','#8a5130','#9a5a32'][j%3])
 },new T.MeshStandardMaterial({vertexColors:true,roughness:.6,metalness:.08,envMapIntensity:.55}))
 shell.name='Pressed metal, reveals, entrance and landscape'
 // 2K raised lettering with a brushed face and a sharp edge shadow.
 const marquee=Shop.texture(2048,256,(c,w,h)=>{
  const bg=c.createLinearGradient(0,0,w,h)
  bg.addColorStop(0,'#1e252d');bg.addColorStop(.46,'#434548');bg.addColorStop(1,'#171b21')
  c.fillStyle=bg;c.fillRect(0,0,w,h)
  for(let y=0;y<h;y+=2){c.fillStyle=y%3?'#ffffff05':'#19171617';c.fillRect(0,y,w,1)}
  c.textAlign='center'
  const line=(text,size,y,space)=>{
   c.font='700 '+size+'px Manrope, Arial, sans-serif'
   const chars=Array.from(text),start=chars.reduce((s,v)=>s+c.measureText(v).width+space,-space)
   const chrome=c.createLinearGradient(0,y-size*.76,0,y+2)
   chrome.addColorStop(0,'#fffdf4');chrome.addColorStop(.5,'#f4f2ef');chrome.addColorStop(.54,'#d0d8df');chrome.addColorStop(1,'#f5eee4')
   let x=(w-start)/2
   for(let a of chars){
    const k=c.measureText(a).width;x+=k/2
    c.fillStyle='#07090a';c.shadowColor='#000c';c.shadowBlur=size*.07;c.fillText(a,x+2,y+6);c.shadowBlur=0
    c.fillStyle='#878788';c.fillText(a,x+1,y+2)
    c.fillStyle=chrome;c.fillText(a,x,y);x+=k/2+space
   }
  }
  line('HUMAN HANDS',159,145,18);line('by J-Dawgs Industries LLC',73,229,5)
 })
 Shop.card(root,0,4.17,1.123,12.94,1.69,marquee,0,true)
 for(let s of [-1,1])Shop.card(root,-5.87+s*.079,4.18,2.41,1.643,1.643,logo,s*Math.PI*.5,true)
 Shop.card(root,1.75,1.534,.006,2.104,2.687,door,0,true).geometry.attributes.uv.set([.20,1,.803,1,.20,0,.803,0])
 // The original website photograph also appears as a framed print inside.
 Shop.card(root,-.32,6.62,-9.95,2.74,.911,store,0,true)
 studioRoof(T,root)
 studioTech(T,root)
 const loadScreens=studioInside(T,root,logo)
 const glass=studioGlazing(T,root,scene,X,Z)
 root.userData.reflect=(renderer,cam,time,cab)=>{
   if(cam.position.y<14&&Math.hypot(cam.position.x-X,cam.position.z-Z)<29){
     loadScreens(['screen-brand.jpg','screen-map.jpg','screen-dispatch.jpg'])
   }
   glass(renderer,cam,time,cab)
 }
 root.traverse(o=>{o.updateMatrix();o.matrixAutoUpdate=false})
 return root
}

// Mirror the live street about the glass plane. An oblique near plane removes
// everything behind that plane. The interior remains a full-resolution
// opaque render. Only the reflection uses the smaller secondary buffer.
function studioGlazing(T,root,scene,X,Z){
 const eye=new T.PerspectiveCamera(),dir=new T.Vector3(),up=new T.Vector3()
 const plane=new T.Plane(),clip=new T.Vector4(),corner=new T.Vector4(),normal=new T.Vector3(1,0,0)
 const narrow=typeof matchMedia==='function'&&matchMedia('(pointer: coarse)').matches
 const transform=new T.Matrix4(),buffer=new T.WebGLRenderTarget(narrow?768:1344,narrow?1024:896,{depthBuffer:true})
 const uniforms={mirror:{value:buffer.texture},reflection:{value:transform},gain:{value:0}}
 const glass=new T.ShaderMaterial({
  uniforms,transparent:true,depthWrite:false,
  vertexShader:`uniform mat4 reflection;
   varying vec4 projected;varying vec3 location;varying vec2 paneUV;
   void main(){
    vec4 point=modelMatrix*vec4(position,1.);
    paneUV=uv;projected=reflection*point;location=point.xyz;
    gl_Position=projectionMatrix*viewMatrix*point;
   }`,
  fragmentShader:`uniform sampler2D mirror;uniform float gain;
   varying vec4 projected;varying vec3 location;varying vec2 paneUV;
   void main(){
    vec3 v=normalize(cameraPosition-location);
    vec2 uv=projected.xy/max(.01,projected.w)*.5+.5;
    float mask=smoothstep(.0,.02,min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y)));
    float front=clamp(v.x,0.,1.);
    float f=.061+.68*pow(1.-front,5.)+.043*smoothstep(2.6,5.,location.y);
    // Cool reflected sky in the coating, plus the faint ghost of a second pane.
    float edge=1.-smoothstep(.0,.046,min(paneUV.x,1.-paneUV.x));
    f+=.075*edge;
    vec3 ghost=texture2D(mirror,uv+vec2(.002,.001)*(1.-front)).rgb;
    vec3 street=mix(texture2D(mirror,uv).rgb,ghost,.115);
    vec3 reflectionColor=mix(vec3(.49,.62,.73),street,mask*gain);
    gl_FragColor=vec4(reflectionColor*vec3(.87,.96,1.)+.016,f);
    #include <colorspace_fragment>
   }`
 })
 const side=new T.MeshBasicMaterial({color:0x9dc5d6,transparent:true,opacity:.19,depthWrite:false})
 function pane(material,x,y,z,w,h,angle=0){
   const face=new T.Mesh(new T.PlaneGeometry(w,h),material)
   face.position.set(x,y,z);face.rotation.y=angle;face.renderOrder=4;root.add(face)
 }
 pane(glass,-2.805,1.74,.021,6.93,3.23)
 pane(glass,1.75,1.534,.024,2.104,2.687)
 pane(glass,4.56,1.74,.021,3.45,3.23)
 pane(glass,0,6.26,.021,12.53,2.69)
 for(const sign of [-1,1]){
  pane(side,6.29*sign,1.93,-2.5,5,3.63,Math.PI*.5*sign)
  pane(side,6.29*sign,6.2,-2.5,5,2.85,Math.PI*.5*sign)
 }
 let stamp=-1
 const front=new T.Box3(new T.Vector3(X-5.3,0,Z-6.5),new T.Vector3(X+.2,7.9,Z+6.5)),seen=new T.Frustum(),sight=new T.Matrix4()
 return (renderer,cam,time,cab)=>{
  const distance=Math.hypot(cam.position.x-X,cam.position.z-Z)
  cam.getWorldDirection(dir)
  if(distance>64||cam.position.y>16||cam.position.x<X+.1||dir.x>.32){
   uniforms.gain.value=0;stamp=-1;return
  }
  uniforms.gain.value=ease((64-distance)/18)
  // Glass behind the camera or outside the frame needs no second street.
  cam.updateMatrixWorld()
  seen.setFromProjectionMatrix(sight.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
  if(!seen.intersectsBox(front)){stamp=-1;return}
  if(time>=stamp&&time-stamp<(distance>26?.10:.036))return
  stamp=time
  eye.position.copy(cam.position);eye.position.x=2*X-cam.position.x
  dir.x*=-1;eye.up.copy(up.set(0,1,0).applyQuaternion(cam.quaternion));eye.up.x*=-1
  eye.lookAt(dir.add(eye.position));eye.updateMatrixWorld()
  eye.projectionMatrix.copy(cam.projectionMatrix)
  plane.set(normal,-X-.04).applyMatrix4(eye.matrixWorldInverse)
  clip.set(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant)
  const p=eye.projectionMatrix.elements
  corner.set((Math.sign(clip.x)+p[8])/p[0],(Math.sign(clip.y)+p[9])/p[5],-1,(1+p[10])/p[14])
  const span=clip.dot(corner)
  if(span<=.0001){uniforms.gain.value=0;stamp=-1;return}
  clip.multiplyScalar(2/span)
  p[2]=clip.x;p[6]=clip.y;p[10]=clip.z+1;p[14]=clip.w
  eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert()
  transform.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse)
  const target=renderer.getRenderTarget(),shade=renderer.shadowMap,refresh=shade.needsUpdate
  const cabinWasVisible=cab?.visible
  try{
   root.visible=false;if(cab)cab.visible=false
   shade.needsUpdate=false
   renderer.setRenderTarget(buffer);renderer.render(scene,eye)
  }finally{
   renderer.setRenderTarget(target);shade.needsUpdate=refresh
   root.visible=true;if(cab)cab.visible=cabinWasVisible
  }
 }
}

// Schedule a crossing on each approach, independently of camera changes.
// Losing sight of the leading axle does not stop or restart the consist.
function trackEncounter(ride,p,seconds){
 const along=p.z+2343.05+.081*(p.x+517.8)
 const d=Math.abs(along)
 const near=Math.abs(p.x+517.8-.043*along)<9&&d<124&&Math.abs(p.dz)>.87
 if(ride.freight&&d>145)ride.freight=null
 if(near&&!ride.freight&&d<83&&along*p.dz<0){
  ride.freight={lead:-24,dir:along>0?1:-1}
 }
 const f=ride.freight
 if(f)p.freight=f
}
// Move across the frontage, then come close enough to look into the lobby.
// World east is the front normal. Local +x on the storefront points north.
const studioViews=[
 ['Human Hands by J-Dawgs Industries LLC',-388.5,2.72,-2173.08,-401.6,3.74,-2182.85,15.5],
 ['1639 N Main Ave',-384.3,2.26,-2182.83,-401.6,3.69,-2182.83,14.8],
 ['Upstairs workstation',-397.64,6.56,-2180.37,-402.52,6.12,-2180.44,4.3],
 ['The entrance',-393.2,2.06,-2190.4,-401.6,2.6,-2184.32,9.2],
 ['Springfield dispatch',-400.27,1.81,-2187.23,-405.9,1.99,-2187.23,4.52],
 ['Inside the studio',-400.27,1.62,-2180.15,-405,1.61,-2180.5,5.8]
]
function studioLens(cam,p,a,b,t,pan,tilt){
 const w=mix(a[7],b[7],t)
 const x=mix(a[4],b[4],t),y=mix(a[5],b[5],t),z=mix(a[6],b[6],t)
 const dist=Math.hypot(p.x-x,p.z-z)
 const fov=2*Math.atan(w*.53/Math.max(.1,cam.aspect*dist))
 const vfov=Math.min(1.99,Math.max(fov,mix(.91,.66,ease((cam.aspect-1)/1.1))))
 cam.fov=vfov*180/Math.PI
 cam.rotation.set(Math.atan2(y-p.y,Math.hypot(x-p.x,z-p.z))-.047+tilt,Math.atan2(p.x-x,p.z-z)+pan,0,'YXZ')
 cam.updateProjectionMatrix()
}
function studioClose(p){return !!p&&Math.abs(p.x+402)<44&&Math.abs(p.z+2183)<43}
function neighborhoodPace(r,rate){
 if(rate!==1||!r.pose)return normalDrive
 const {x,z,e}=r.pose
 if(!e||x< -546||x> -363||z> -2120||z< -2405)return normalDrive
 const d=e.name==='N Main Ave'?Math.abs(z+2183):e.name==='W Commercial St'?Math.abs(x+424):e.name==='N Grant Ave'?Math.abs(z+2315):999
 return mix(1.12,normalDrive,ease((d-32)/28))
}
function studioLook(p){
 if(job||!scenicEnabled()||driveRate!==1||drag||looking||overview||Math.abs(orbit)>.015||keys.arrowleft||keys.arrowright||keys.a||keys.d)return
 let x,z,y,span,lead,width,name
 if(p.e?.name==='N Main Ave'&&p.dz<-.93&&studioClose(p)){
  if(p.z< -2200.83){
   x=-418;z=-2217;y=6.32;span=13;lead=p.z-z;width=34;name='Fire Station 2 · tower'
  }else{
   x=-401.6;z=-2182.83;y=3.51;span=18;lead=p.z-z;width=15.4;name='Human Hands'
  }
 }else if(p.e?.name==='W Commercial St'&&p.dx<-.93&&Math.abs(p.x+423)<55){
  x=-422;z=-2237;y=2.83;span=25;lead=p.x-x;width=42;name='Fire Station 2'
 }else return
 const w=ease((span+13-lead)/16)*ease((lead+span)/13)*(name==='Fire Station 2 · tower'?ease((-2200.83-p.z)/8)*ease((p.z+2226)/7):1)
 if(w<.001)return
 const d=Math.hypot(x-p.x,z-p.z)
 const angle=angleDiff(Math.atan2(p.dx,p.dz),Math.atan2(p.x-x,p.z-z))
 return {name,w,angle,x,y,z,d,width}
}
function northMainView(p,cam,dt){
 // The showcase pan belongs only to the optional outside camera.
 const view=!driverCamera()&&studioLook(p)
 if(view){
  const q=cam.quaternion.clone(),aim=new T.Vector3(view.x,view.y,view.z)
  const margin=sat((cam.aspect-.45)/1.25)
  cam.lookAt(aim)
  // Keep the vehicle inside the narrowest phone framing throughout a pan.
  cam.quaternion.rotateTowards(q,Math.max(0,cam.quaternion.angleTo(q)-view.w*mix(.034,.073,margin)))
  if(view.w>.44)$('brief').textContent=view.name
 }
 if(Math.abs(p.x+518)>22||Math.abs(p.z+2343)>98)return
 const along=cam.position.z+2343.05+.081*(cam.position.x+517.8)
 const under=ease((25-Math.abs(along))/14)
 if(!driverCamera()&&under>0){
  const center=-517.695-.042*along,north=p.dz<0
  cam.position.y=mix(cam.position.y,Math.min(2.94,cam.position.y),under)
  cam.position.x=mix(cam.position.x,sat(cam.position.x,center+(north?1.25:-5.22),center+(north?5.22:-2.57)),under)
  const before=cam.quaternion.clone()
  cam.lookAt(p.x,(p.lift||0)+1.62,p.z)
  cam.quaternion.slerp(before,1-under)
 }
 if(p.e?.name==='N Grant Ave'&&!job){
  if(Math.abs(along)<68)$('brief').textContent='Grant Avenue underpass'
  if(!driverCamera()&&!looking&&!drag&&Math.abs(orbit)<.018&&along*p.dz<0){
   const amount=ease((94-Math.abs(along))/31)*ease((Math.abs(along)-8)/18)
   cam.rotateX(amount*.035)
  }
 }
}


// The operations wall uses the same Springfield street grid as the van.
function studioTech(T,root){
 const dark='#171f25',al='#657177',cyan='#85ecff'
 const atlas=Shop.texture(1536,768,(q,w,h)=>{
  q.fillStyle='#0e212e';q.fillRect(0,0,w,h)
  q.fillStyle='#193845';q.fillRect(0,103,1020,665)
  q.lineJoin='round';q.lineCap='round'
  q.save();q.beginPath();q.rect(0,103,1020,665);q.clip()
  for(const major of [false,true]){
   q.strokeStyle=major?'#6c989e':'#335664';q.lineWidth=major?6:2;q.beginPath()
   Streets.nearby(-420,-2165,1930,k=>{
    for(const t of k.roads){
     if(t.e.major!==major)continue
     const x=(t.x+420)*.38+508,y=(t.z+2165)*.38+430
     const s=t.len*.19
     q.moveTo(x-t.dx*s,y-t.dz*s);q.lineTo(x+t.dx*s,y+t.dz*s)
    }
   })
   q.stroke()
  }
  q.strokeStyle='#61f4b9';q.lineWidth=10;q.beginPath()
  const path=[[-395,-1919],[-385,-2265],[-521,-2262],[-507,-2721]]
  for(const [x,z] of path)q.lineTo((x+420)*.38+508,(z+2165)*.38+430)
  q.stroke()
  for(const [i,[x,z]] of [[-395,-1919],[-507,-2721],[-620,-1060],[112,-2352],[398,-1828],[-1408,-2555]].entries()){
   const u=(x+420)*.38+508,v=(z+2165)*.38+430
   q.fillStyle='#092430';q.strokeStyle=i===0?'#fff':'#69f3c9';q.lineWidth=7
   q.beginPath();q.arc(u,v,14,0,Math.PI*2);q.fill();q.stroke()
  }
  q.font='700 50px Manrope, sans-serif';q.fillStyle='#fff';q.fillText('Springfield',47,708)
  q.restore()
  q.fillStyle='#effdf9';q.font='700 56px Manrope, sans-serif';q.fillText('HUMAN HANDS',44,73)
  q.fillStyle='#9ae9dc';q.font='700 38px Manrope, sans-serif';q.fillText('Route planning',1075,70)
  for(const [i,txt] of ['North Main','Commercial','Grant Ave'].entries()){
   const y=180+i*118
   q.fillStyle='#75edd0';q.beginPath();q.arc(1095,y,15,0,Math.PI*2);q.fill()
   q.font='700 42px Manrope, sans-serif';q.fillStyle='#f7f7ef';q.fillText(txt,1148,y+11)
   q.fillStyle='#315361';q.fillRect(1070,y+45,418,3)
  }
  for(let i=0;i<26;i++){
   const h=25+106*Math.abs(Math.sin(i*.42)*Math.cos(i*1.2))
   q.fillStyle=i%4?'#52acc0':'#8febc7';q.fillRect(1071+16*i,699-h,11,h)
  }
 })
 const lamps=luminous(new T.MeshBasicMaterial({vertexColors:true}),1.5)
 Shop.shape(root,({box:b,cyl})=>{
  // A suspended display frame, VESA mount and brushed metal cable runners.
  b(4.36,2.27,-6.11,3.14,1.601,.096,dark)
  for(let x of [3.21,5.52])b(x,3.33,-6.11,.049,.78,.062,al)
  for(let side of [-1,1])b(4.36+side*.72,2.28,-6.285,.098,.44,.29,dark)
  // Half-depth server cabinet, recessed sliding trays, redundant power,
  // hot-swap storage sleds, access switch and side cable troughs.
  const x=5.494,y=4.78,z=-.72
  b(x,y+1.127,z-.418,1.102,2.254,.854,'#0e161c')
  for(let s of [-1,1]){
   b(x+s*.523,y+1.144,z+.044,.048,2.187,.14,'#50616c')
   b(x+s*.469,y+1.155,z+.086,.032,2.13,.07,al)
  }
  for(let i=0;i<12;i++){
   const Y=y+.192+i*.166
   b(x,Y,z+.023,.89,.153,.051,i%3?'#253442':'#354852')
   b(x,Y+.077,z+.055,.91,.008,.033,al)
   for(let j=0;j<6;j++){
    const u=x+(j-2.5)*.121
    b(u,Y,z+.064,.112,.105,.044,'#12191f')
    b(u,Y-.019,z+.093,.076,.02,.013,'#4d6065')
   }
   for(const s of [-1,1])b(x+s*.412,Y,z+.089,.02,.121,.092,al)
  }
  // Scanner, charging dock and two miniature radios by the dispatch desk.
  b(5.4,.97,-2.56,.316,.129,.28,dark)
  for(let i=0;i<2;i++){
   const x=5.333+.138*i
   b(x,1.116,-2.56,.107,.247,.066,dark)
   b(x,1.15,-2.521,.081,.047,.015,'#6ed0b3')
   cyl(x+.029,1.311,-2.56,.01,.166,dark)
  }
 },new T.MeshStandardMaterial({vertexColors:true,roughness:.6,metalness:.08,envMapIntensity:.55}))
 const led=Shop.shape(root,({box:b})=>{
  for(let i=0;i<12;i++)for(let j=0;j<6;j++){
   b(5.494+(j-2.5)*.121,5.002+i*.166,-.627,.038,.016,.012,(i+j)%8===3?'#ffb36a':i%3?cyan:'#50ffc3')
  }
  b(5.494,6.931,-.648,.91,.027,.012,'#51bade')
 },lamps)
 led.castShadow=false
 Shop.card(root,4.36,2.27,-6.054,3.073,1.531,atlas,0,true)
}

