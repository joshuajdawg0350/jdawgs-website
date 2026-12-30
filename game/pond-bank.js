'use strict'
// East Bradford Parkway pond. Follow the mapped shore; all distances are
// metres. Bake into the existing static cells, including reflection geometry.
function pondBank(P,{post,quad,batch,ball,crown}){
 const {sin,cos,hypot,ceil,PI}=Math,water=-.011
 if(!P||P.length<4)return
 const N=P.length-(P[0][0]===P.at(-1)[0]&&P[0][1]===P.at(-1)[1]?1:0)
 let seed=347773
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const pick=a=>a[Math.floor(r()*a.length)]
 const mud=['#7d6448','#846b4d','#877355','#907b5d'],turf=['#748943','#83974a','#809449','#8c9d53']
 const stone=['#968977','#887f75','#aa9d87','#b2a694','#7b7269']
 const reed=['#a2a253','#a3b960','#778d3a','#627936','#849648','#b5a259']
 const direction=Math.sign(P.slice(0,N).reduce((a,[x,z],i)=>a+x*P[(i+1)%N][1]-z*P[(i+1)%N][0],0))||1
 const edge=Array.from({length:N},(_,i)=>{
   const [x,z]=P[i],[X,Z]=P[(i+1)%N],l=hypot(X-x,Z-z)||1
   return {x,z,l,u:(X-x)/l,v:(Z-z)/l}
 })
 // Shared, capped mitres prevent gaps at sharp inlets. The toe is under
 // water and the outside descends through the existing grass at -0.088.
 const samples=[]
 for(let i=0;i<N;i++){
   const {x,z,u,v,l}=edge[i],prev=edge[(i+N-1)%N],count=ceil(l/1.92)
   for(let j=0;j<count;j++){
     const X=x+l*u*j/count,Z=z+l*v*j/count
     const d=!j?direction/Math.max(.75,1+u*prev.u+v*prev.v):direction
     const nx=!j?d*(v+prev.v):d*v,nz=!j?-d*(u+prev.u):-d*u
     const width=1.76+.58*sin(X*.106+Z*.176)+.46*r(),h=.137+.083*r()
     const pt=(t,y)=>[X+nx*t,y,Z+nz*t]
     samples.push({X,Z,nx,nz,pt,levels:[pt(-.48-.36*r(),water-.087),pt(-.13,.068+r()*.036),pt(width*.47,h),pt(width,-.118)]})
   }
 }
 // Double-sided pointed strips give blades a legible silhouette above
 // the water and in the mirror view without per-stem meshes.
 function blade(x,z,a,h,w,lean,y,c,tip=.19){
   const bin=batch(x,z),u=w*cos(a),v=w*sin(a),X=x+lean*v/w,Z=z-lean*u/w
   const A=[x-u,y,z-v],B=[x+u,y,z+v],C=[X+u*tip,y+h,Z+v*tip],D=[X-u*tip,y+h,Z-v*tip]
   quad(bin,[...A,...B,...C,...D],[-sin(a)*.94,.34,cos(a)*.94],c)
   quad(bin,[...A,...D,...C,...B],[sin(a)*.94,.34,-cos(a)*.94],c)
 }
 for(let i=0;i<samples.length;i++){
   const a=samples[i],b=samples[(i+1)%samples.length],{X,Z,nx,nz,pt}=a
   for(let k=0;k<3;k++){
     const A=a.levels[k],B=b.levels[k],C=b.levels[k+1],D=a.levels[k+1]
     const slope=[-.28,-.095,.22][k],n=[nx*slope,.96,nz*slope]
     quad(batch(X,Z),direction>0?[...A,...B,...C,...D]:[...A,...D,...C,...B],n,k?pick(turf):pick(mud))
   }
   const patch=sin(X*.19+Z*.048)+cos(Z*.42-X*.095)
   if(patch<-.64||r()<.116){
     const [x,,z]=pt(.24-.79*r(),0),rad=.171+.421*r()
     ball(x,.063,z,rad,pick(stone),.34+.41*r())
     if(r()>.61)ball(x+.41,.043,z+.17,rad*.51,pick(stone),.56)
   }
   if(patch>.28){
     const [u,,v]=pt(-.34-.467*r(),0)
     for(let j=0;j<3;j++){
       const x=u+r()-.5,z=v+r()-.5,h=.36+.66*r()
       for(let k=0;k<5;k++)blade(x,z,k*2.4+i+j,h*(.64+.48*r()),.022+.023*r(),.11+.29*r(),-.044,pick(reed))
       if(r()>.59){
         const a=r()*PI,H=h+.194
         blade(x,z,a,H,.015,0,-.043,'#677040',.78)
         for(const t of [a,a+PI/2])blade(x,z,t,.198,.034,0,H-.053,'#6a4028',.74)
       }
     }
   }
 }
 // Surveyed building, access-road and canopy clearances limit the larger
 // clusters to the north and east. Keep the view across to Cox South open.
 const foliage=crown||ball
 const colors=['#568044','#60854b','#6b8d42','#789948','#4f733e','#73954e']
 const trees=[[1452,7034,6.6],[1461,7036,8.8],[1472,7032,6.1],[1498,7033,7.5],
  [1505,7037,5.9],[1518,7035,8.9],[1537,7042,7.4],[1544,7047,5.8],
  [1567,7046,9.7],[1574,7049,6.2],[1583,7043,8.2],[1591,7049,7.4],
  [1605,7077,7.4],[1601,7089,6.9],[1598,7096,7.5],[1589,7108,5.3]]
 for(const [x,z,H] of trees){
   const radius=H*(.275+.06*r())
   post(x,H*.256-.08,z,H*.023,H*.532,'#564135')
   post(x,.216,z,H*.035,.69,'#4b3e32')
   foliage(x,H*.7,z,radius,pick(colors),1.06)
   for(let j=0;j<5;j++){
     const a=j*2.4+x,d=radius*(.55+.21*r())
     foliage(x+d*cos(a),H*(.56+.22*r()),z+d*sin(a),radius*(.42+.26*r()),pick(colors),1.1)
   }
   for(let k=0;k<4;k++){
     const a=k*2.39+z
     foliage(x+1.24*cos(a),.47,z+1.24*sin(a),.68+.32*r(),pick(colors),.81)
   }
 }
}

// Shore depth comes from the actual footprint. The mirror camera sees a
// dedicated layer of nearby geometry, never the water surface itself.
function medicalPond(P,scene,small,sun){
 const T=THREE,Y=-.011
 const poly=P.map(([x,z])=>new T.Vector2(x,z))
 const faces=T.ShapeUtils.triangulateShape(poly,[])
 const geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute(poly.flatMap(p=>[p.x,Y,p.y]),3))
 geom.setIndex(faces.flat());geom.computeBoundingSphere()
 const extent=new T.Box2().setFromPoints(poly),size=extent.getSize(new T.Vector2())
 const W=192,H=120,pixels=new Uint8Array(W*H*4)
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
  const x=extent.min.x+size.x*(i+.5)/W,z=extent.min.y+size.y*(j+.5)/H
  let d=196
  for(let k=0;k<poly.length;k++){
   const u=poly[k],v=poly[(k+1)%poly.length],a=v.x-u.x,b=v.y-u.y
   const t=Math.max(0,Math.min(1,((x-u.x)*a+(z-u.y)*b)/(a*a+b*b||1)))
   d=Math.min(d,(x-u.x-a*t)**2+(z-u.y-b*t)**2)
  }
  const idx=4*(j*W+i)
  pixels[idx]=Math.round(255*Math.sqrt(d)/14);pixels[idx+3]=255
 }
 const shore=new T.DataTexture(pixels,W,H)
 shore.minFilter=shore.magFilter=T.LinearFilter;shore.needsUpdate=true
 const view=new T.PerspectiveCamera(),vp=new T.Matrix4(),frustum=new T.Frustum()
 const u={poolTime:{value:0},weather:{value:0},shore:{value:shore},clouds:{value:null},mirrorMap:{value:null},sunDirection:{value:sun||new T.Vector3(-27,65,29).normalize()},
  reflection:{value:new T.Matrix4()},enabledMirror:{value:0},bounds:{value:new T.Vector4(extent.min.x,extent.min.y,size.x,size.y)}}
 const mat=new T.ShaderMaterial({
  side:T.DoubleSide,uniforms:u,
  vertexShader:`varying vec3 waterPoint;
   void main(){waterPoint=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`
   varying vec3 waterPoint;
   uniform sampler2D shore,clouds,mirrorMap;
   uniform mat4 reflection;
   uniform vec3 sunDirection;
   uniform float poolTime,weather,enabledMirror;
   uniform vec4 bounds;
   void main(){
    vec2 p=waterPoint.xz-bounds.xy;
    float depth=texture2D(shore,p/bounds.zw).r;
    float t=poolTime;
    vec3 v=cameraPosition-waterPoint;
    float range=length(v);
    v=normalize(v);
    float footprint=length(fwidth(p));
    float fineFade=1.-smoothstep(.068,.55,footprint);
    vec2 flow=texture2D(clouds,p*.035+vec2(.004,-.008)*t).rg-.5;
    vec2 q=p+flow*.62;
    vec2 slope=vec2(.017,.031)*cos(dot(q,vec2(1.65,3.05))+1.95*t)
              +vec2(-.021,.016)*cos(dot(q,vec2(-3.9,3.3))-2.18*t);
    vec2 ripple=texture2D(clouds,q*vec2(.135,.216)+vec2(.023,-.062)*t).gb-.5;
    slope+=fineFade*(.105*ripple+vec2(.012,.021)*cos(dot(q,vec2(6.1,12.3))+3.7*t));
    slope*=mix(.38,1.,smoothstep(0.,.28,depth))*(1.+weather*.48);
    vec3 normalWater=normalize(vec3(slope.x,1.,slope.y));
    vec3 ray=reflect(-v,normalWater);
    vec3 sky=mix(vec3(.61,.79,.92),vec3(.045,.22,.5),1.-exp(-4.4*max(0.,ray.y)));
    float mist=texture2D(clouds,.176*ray.xz/(max(0.,ray.y)+.185)+vec2(.48,.25)-t*vec2(.00054,.00012)).g;
    sky=mix(sky,vec3(.83,.9,.94),smoothstep(.43,.74,mist)*.72);
    // Project the change in the reflected ray in world space. A fixed UV
    // offset reverses the ripples when the camera circles the pond.
    vec3 flatRay=vec3(-v.x,v.y,-v.z);
    vec3 bend=(ray-flatRay)*min(.24*range,24.)*smoothstep(0.,.12,depth);
    vec4 clip=reflection*vec4(waterPoint+bend,1.);
    vec2 lookup=clip.xy/max(.001,clip.w)*.5+.5;
    float margin=min(min(lookup.x,lookup.y),min(1.-lookup.x,1.-lookup.y));
    vec3 image=texture2D(mirrorMap,clamp(lookup,.001,.999)).rgb;
    vec3 reflected=mix(sky,image,enabledMirror*smoothstep(0.,.06,margin)*step(.001,clip.w));
    vec3 bed=mix(vec3(.179,.163,.084),vec3(.031,.138,.127),smoothstep(0.,.29,depth+.11*flow.x));
    bed=mix(bed,vec3(.013,.076,.092),depth*.87);
    // Sunlight focused on the shallow bed. Warp crossing wave fronts with
    // the same current as the normal, then fade before they become subpixel.
    float shallows=smoothstep(.01,.09,depth)*(1.-smoothstep(.17,.52,depth));
    float sunlight=shallows*smoothstep(.08,.58,sunDirection.y)*(1.-weather)*(1.-smoothstep(.045,.22,footprint));
    if(sunlight>0.){
     vec2 phase=q+flow*.38+sunDirection.xz*depth;
     vec3 wave=sin(vec3(dot(phase,vec2(3.6,1.1))+.83*t,
                        dot(phase,vec2(-1.9,3.8))-.69*t,
                        dot(phase,vec2(2.2,-2.7))+.47*t));
     float focus=1.-smoothstep(.02,.24+footprint*2.,abs(wave.x+wave.y+.72*wave.z));
     bed*=1.+vec3(.46,.52,.39)*(focus-.1)*sunlight;
    }
    float fresnel=.021+.959*pow(1.-clamp(dot(normalWater,v),0.,1.),5.);
    float sunAlignment=max(dot(ray,sunDirection),0.);
    float glint=.24*pow(sunAlignment,70.)+.92*pow(sunAlignment,350.);
    vec3 color=mix(bed*(1.+flow.y*.25),reflected*vec3(.8,.94,1.),fresnel);
    color+=vec3(1.,.89,.66)*glint*(1.-weather);
    color=mix(color,vec3(.52,.74,.89),1.-exp(-.000000165*range*range));
    gl_FragColor=vec4(color,1.);
    #include <colorspace_fragment>
   }`
 })
 const lake=new T.Mesh(geom,mat);lake.name='Cox South • Bradford pond';scene.add(lake)
 let target=null,stamp=-1,lastZoom=0
 const forward=new T.Vector3(),saveSky=new T.Vector3()
 const waterPlane=new T.Plane(),clipPlane=new T.Vector4(),corner=new T.Vector4(),lastPose=new T.Quaternion()
 return (renderer,cam,sky,fixed,trees,time,rain,slow)=>{
  u.poolTime.value=time;u.weather.value=rain?1:0;u.clouds.value=sky.material.uniforms.skyMap.value
  const d=cam.position.distanceTo(geom.boundingSphere.center)
  u.enabledMirror.value=0
  if(d>670||cam.position.y<=Y||!renderer.setRenderTarget){stamp=-1;return}
  cam.updateMatrixWorld()
  frustum.setFromProjectionMatrix(vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
  if(!frustum.intersectsSphere(geom.boundingSphere)){stamp=-1;return}
  if(!target){
   const res=small?256:512
   target=new T.WebGLRenderTarget(res,res,{depthBuffer:true})
   u.mirrorMap.value=target.texture
   view.layers.set(7)
   const include=m=>m.traverse(o=>o.layers.enable(7))
   for(const {x,z,m} of fixed)if(Math.hypot(x-1520,z-7085)<510)include(m)
   for(const {x,z,low,high} of trees)if(Math.hypot(x-1520,z-7085)<245){include(low);include(high)}
   include(sky);scene.children.forEach(o=>{if(o.isLight)include(o)})
  }
  const res=Math.min(renderer.capabilities.maxTextureSize,slow>1?256:small||slow?512:1024)
  if(target.width!==res){target.setSize(res,res);stamp=-1}
  u.enabledMirror.value=1-T.MathUtils.smoothstep(d,475,670)
  // Never reuse a stale perspective across a camera cut or screen rotation.
  const zoom=cam.projectionMatrix.elements[0]
  const moved=Math.hypot(view.position.x-cam.position.x,view.position.y+cam.position.y-2*Y,view.position.z-cam.position.z)
  if(time>=stamp&&time-stamp<(slow?.11:small?.07:.042)&&moved<8&&
     Math.abs(zoom-lastZoom)<.06&&Math.abs(lastPose.dot(cam.quaternion))>.998)return
  lastZoom=zoom;lastPose.copy(cam.quaternion)
  stamp=time
  view.position.copy(cam.position);view.position.y=2*Y-cam.position.y
  cam.getWorldDirection(forward);forward.y*=-1
  view.up.set(0,1,0).applyQuaternion(cam.quaternion);view.up.y*=-1
  view.lookAt(forward.add(view.position));view.updateMatrixWorld()
  view.projectionMatrix.copy(cam.projectionMatrix)
  // Oblique near plane rejects objects below the water line, including
  // submerged landscaping seen from the reflected camera.
  waterPlane.normal.set(0,1,0);waterPlane.constant=-Y-.002
  waterPlane.applyMatrix4(view.matrixWorldInverse)
  clipPlane.set(...waterPlane.normal.toArray(),waterPlane.constant)
  const proj=view.projectionMatrix.elements
  corner.set((Math.sign(clipPlane.x)+proj[8])/proj[0],(Math.sign(clipPlane.y)+proj[9])/proj[5],-1,(1+proj[10])/proj[14])
  const scale=clipPlane.dot(corner)
  if(scale>.0001){
   clipPlane.multiplyScalar(2/scale)
   proj[2]=clipPlane.x;proj[6]=clipPlane.y;proj[10]=clipPlane.z+1;proj[14]=clipPlane.w
  }
  view.projectionMatrixInverse.copy(view.projectionMatrix).invert()
  u.reflection.value.multiplyMatrices(view.projectionMatrix,view.matrixWorldInverse)
  const prev=renderer.getRenderTarget(),pending=renderer.shadowMap.needsUpdate
  saveSky.copy(sky.position)
  try{
   renderer.shadowMap.needsUpdate=false;sky.position.copy(view.position)
   renderer.setRenderTarget(target);renderer.render(scene,view)
  }finally{
   renderer.setRenderTarget(prev);sky.position.copy(saveSky);renderer.shadowMap.needsUpdate=pending
  }
 }
}
