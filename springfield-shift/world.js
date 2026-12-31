// Distances are in metres. The front moves east with a small southerly
// component. Integrating the two gust cycles keeps the motion continuous.
function SpringfieldWind(T,scene){
 const speed=15*.44704,travel={value:0},motion={value:1}
 const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')
 const fabric=[],maps=new Map()
 let seconds=0
 function banner(x,y,z,width,height,tone){
  const geometry=new T.PlaneGeometry(width,height,16,4)
  if(!maps.has(tone)){
   const map=Shop.texture(256,128,(q,w,h)=>{
    q.fillStyle=tone||'#fff9e9';q.fillRect(0,0,w,h)
    if(!tone){
     q.fillStyle='#bf233d'
     for(let j=0;j<13;j+=2)q.fillRect(0,j*h/13,w,h/13)
     q.fillStyle='#163562';q.fillRect(0,0,107,7*h/13)
     q.fillStyle='#fff'
     for(let j=0;j<9;j++)for(let i=0;i<6-j%2;i++)q.fillRect(7+i*18+j%2*9,5+j*7,3,3)
    }else{
     q.fillStyle='#fff5df';q.fillRect(0,8,w,5);q.fillRect(0,h-13,w,5)
     q.textAlign='center';q.textBaseline='middle';q.font='bold 54px sans-serif'
     q.fillText('SGF',128,66,180)
    }
   })
   maps.set(tone,new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.78,envMapIntensity:.5}))
  }
  const mesh=new T.Mesh(geometry,maps.get(tone))
  mesh.position.set(x,y,z);mesh.name='Springfield · wind flag'
  geometry.boundingSphere=new T.Sphere(new T.Vector3(width*.5,-height*.5,0),width)
  geometry.attributes.position.setUsage(T.DynamicDrawUsage)
  scene.add(mesh);fabric.push({mesh,width,height,phase:x*.31+z*.15})
 }
 function step(dt,cam){
  motion.value=reduced?.matches?0:1
  seconds+=motion.value*Math.min(.15,Math.max(0,dt||0))
  travel.value=speed*(seconds+.23*sin(.77*seconds)+.045*sin(1.79*seconds))
  for(const {mesh,width,height,phase} of fabric){
   const p=mesh.geometry.attributes.position
   mesh.visible=(cam.position.x-mesh.position.x)**2+(cam.position.z-mesh.position.z)**2<430**2
   if(!mesh.visible||!motion.value&&p.version>0)continue
   for(let i=0;i<p.count;i++){
    const u=i%17/16,v=Math.floor(i/17)/4
    const a=u*8.7-travel.value*1.62+phase+v*.65
    const wave=sin(a)+.26*sin(2.21*a+u*3.1)
    p.setXYZ(i,width*u*(.946+.018*cos(a)),-height*(v+u*(.079+.055*wave)),width*u*(.20+.115*wave))
   }
   p.needsUpdate=true;mesh.geometry.computeVertexNormals()
  }
 }
 return {travel,motion,banner,step,speed}
}
const detailImage=new Image();detailImage.src='brick.jpg'
const setsImage=new Image();setsImage.src='sets.jpg'
function City(canvas,{defer=false,auditParked=null}={}){
 const flightEdition=typeof droneOnly!=='undefined'&&droneOnly
 const walls=[];
 const T=THREE, PI=Math.PI, tau=2*PI, sin=Math.sin,cos=Math.cos,V=T.Vector3;
 let rnd=7557;const rand=()=>((rnd=Math.imul(1664525,rnd)+1013904223>>>0)/4294967296),pick=a=>a[Math.floor(rand()*a.length)]
 const coarsePointer=globalThis.matchMedia?.('(pointer: coarse)')
 const smallScreen=(canvas.clientWidth||innerWidth)<720||coarsePointer?.matches
 const renderer=new T.WebGLRenderer({canvas,antialias:!smallScreen&&!flightEdition,alpha:false,powerPreference:'high-performance'});
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(58,1,.16,485);
 scene.background=new T.Color(0xb3e3ff);scene.fog=new T.FogExp2(0xc1e1f5,.00665);
 const breeze=SpringfieldWind(T,scene)
 const sunDirection=new V(-27,65,29).normalize()
 const skyFill=new T.HemisphereLight(0xe6f0ff,0xf0d5b9,1.34)
 const light=new T.DirectionalLight(0xffe9ce,2);light.position.set(-235,433,219);light.target.position.set(150,0,-10);scene.add(light,light.target,skyFill);
 light.castShadow=true;Object.assign(light.shadow.camera,{left:-400,right:400,bottom:-305,top:305,near:80,far:1210});
 const shadowRes=Math.min(smallScreen?1024:1536,renderer.capabilities.maxTextureSize);light.shadow.mapSize.set(shadowRes,shadowRes);light.shadow.bias=-.00018;light.shadow.normalBias=.021;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
 renderer.outputColorSpace=T.SRGBColorSpace
 renderer.toneMapping=T.ACESFilmicToneMapping
 renderer.toneMappingExposure=1.06
 const gl=renderer.getContext?.()
 const info=gl?.getExtension('WEBGL_debug_renderer_info')
 const software=/SwiftShader|llvmpipe|Software Rasterizer/i.test(gl?.getParameter(info?.UNMASKED_RENDERER_WEBGL??gl.RENDERER)||'')
 const graphics=new URLSearchParams(globalThis.location?.search||'').get('graphics')
 const halfFloat=renderer.capabilities.isWebGL2&&!!gl?.getExtension('EXT_color_buffer_float')
 const effectsAvailable=halfFloat&&typeof SpringfieldPost==='function'
 const allowPost=effectsAvailable&&graphics!=='performance'
   &&((!smallScreen&&!software)||graphics==='enhanced')
 if(allowPost&&typeof SpringfieldSoftShadows==='function')SpringfieldSoftShadows(T)
 let graphicsPass=allowPost?SpringfieldPost(T,renderer):null
 const environments={}
 function environmentFor(mode){
   if(!halfFloat||typeof SpringfieldEnvironment!=='function')return
   // Three caches the prefiltered radiance per texture. Switch only on
   // weather or camera-mode transitions, never regenerate per frame.
   scene.environment=environments[mode] ||= SpringfieldEnvironment(T,
     mode==='air'?new V(.62,.415,.785).normalize():new V(-27,65,29).normalize(),mode==='storm')
 }
 environmentFor('street')
 const viewport=gl?.getParameter(gl.MAX_VIEWPORT_DIMS)
 const bufferLimit=Math.min(renderer.capabilities.maxTextureSize,gl?.getParameter(gl.MAX_RENDERBUFFER_SIZE)??Infinity)
 const baseCap=smallScreen?1.26:1.55
 // The dedicated player already supersamples. Start a desktop flight at
 // a modest budget and promote it once real frames prove the GPU is ready.
 const warmStart=flightEdition&&!smallScreen
 // Full effects at three-quarter resolution: the first step down.
 let lean=false
 let cap=software?.84:baseCap,lastW=0,lastH=0,lastDpr=0,slow=software?2:warmStart?1:0
 // Do not enqueue more full-city draws than the GPU can present. On
 // WebGL 2 this is a nonblocking poll, with no forced readback or gl.finish.
 let airFence=null
 function flightReady(){
   if(!airFence)return true
   const status=gl.clientWaitSync(airFence,0,0)
   if(status===gl.TIMEOUT_EXPIRED)return false
   gl.deleteSync(airFence);airFence=null
   return true
 }
 // Quality levels: full, fewer pixels, simpler surfaces, no finishing pass.
 function applyLevel(){
  fineFinish.value=physical&&!slow?1:0
  cap=slow===2?.84:slow===1?1.07:baseCap
  // Edges are also smoothed in the finished picture, so spend less on them here.
  graphicsPass?.samples(slow?0:lean?2:4)
  lastW=0;resizeShadow()
 }
 // Joshua's ruling: flying the drone yourself never lowers the picture. While
 // held, the level is full and nothing may change it. Afterwards the level the
 // computer had settled on comes back.
 let held=null
 function hold(on){
  if(!!held===!!on)return
  if(on){held={slow,lean};slow=0;lean=false}
  else{({slow,lean}=held);held=null}
  applyLevel()
 }
 function reduce(){
  if(held)return false
  if(!slow&&!lean&&graphicsPass)lean=true
  else if(slow<2)slow++
  else return false
  applyLevel();return true
 }
 let closeRange=false
 const aerialShadowRes=Math.min(smallScreen?1536:3072,renderer.capabilities.maxTextureSize)
 let mirrorTime=-Infinity,studioReflectionTime=-Infinity,lastMirror=null
 function resizeShadow(){
  // A capable GPU maps the whole block from the wheel, and the bay on foot.
  const base=closeRange===3?aerialShadowRes:allowPost&&!slow?Math.min(closeRange||lean?2048:4096,renderer.capabilities.maxTextureSize):shadowRes
  const next=slow===2?Math.min(base,1024):slow===1?Math.min(base,1536):base
  if(light.shadow.mapSize.x===next)return
  light.shadow.map?.dispose();light.shadow.map=null
  light.shadow.mapSize.set(next,next)
  renderer.shadowMap.needsUpdate=true
 }
 function size(detail=closeRange){
  if(detail!==closeRange){closeRange=detail;lastW=0;resizeShadow()}
  const w=canvas.clientWidth||innerWidth,h=canvas.clientHeight||innerHeight,dpr=devicePixelRatio||1
  if(w<=0||h<=0||lastW===w&&lastH===h&&lastDpr===dpr)return false
  lastW=w;lastH=h;lastDpr=dpr;mirrorTime=studioReflectionTime=-Infinity
  let px=Math.min(dpr,closeRange?Math.max(cap*1.46,slow?0:2):slow||software?cap:Math.max(cap,2),Math.sqrt((closeRange?(smallScreen?1140000:2180000):(smallScreen?[1000000,635000,480000]:software?[1430000,1430000,900000]:[3700000,1720000,1000000])[slow])/w/h));
  if(closeRange===2){
   const budget=(smallScreen?[1280000,760000,435000]:software?[1800000,1180000,610000]:[3280000,1760000,1150000])[slow]
   px=Math.min(Math.max(1.5,dpr),smallScreen?1.65:2,Math.sqrt(budget/(w*h)))
  }
  if(closeRange===3){
    // Supersample roofs and markings at 1080p and allow up to UHD where
    // the GPU can keep up. Degrade the live shot before it starts stuttering.
    const budget=(smallScreen?(software?[1430000,815000,395000]:[2073600,1152000,530000]):software?[2700000,1280000,560000]:[allowPost?3800000:8294400,1280000,560000])[slow]
    const uhd=Math.min((w>=h?3840:2160)/w,(w>=h?2160:3840)/h)
    px=Math.min(smallScreen?Math.min(software?1.58:[2.4,1.95,1.58][slow],dpr):Math.max(dpr,1.5),uhd,Math.sqrt(budget/(w*h)))
  }
  // Each step down must also draw fewer pixels than the one before it.
  if(lean)px=Math.max(Math.min(px,slow>1?.6:slow?.72:.9),px*(slow>1?.62:slow?.66:.76))
  px=Math.min(px,bufferLimit/w,bufferLimit/h,(viewport?.[0]??Infinity)/w,(viewport?.[1]??Infinity)/h)
  if(renderer.setDrawingBufferSize)renderer.setDrawingBufferSize(w,h,px)
  else {renderer.setPixelRatio(px);renderer.setSize(w,h,false)}
  cam.aspect=w/h;cam.updateProjectionMatrix()
  return true
 }
 resizeShadow();size()
 // Shared texture atlas. Brick relief, transoms, trims, glass and lettering at street level.
 // Set the texture budget before painting. At aerial viewing distances
 // software rasterizers do not resolve 256px atlas cells. Keep the full
 // atlas for native GPUs and driving, where the lettering gets close.
 const compactAtlas=software&&flightEdition
 let tex=document.createElement('canvas');tex.width=tex.height=compactAtlas?2048:4096
 let pen=tex.getContext('2d');let nt=0
 if(compactAtlas)pen.scale(.5,.5)
 const ink=(col,x,y,w,h)=>{pen.fillStyle=col;pen.fillRect(x,y,w,h)}
 function tile(paint){let i=nt++;if(i>=256)throw Error('Atlas full');pen.save();pen.translate(i%16*256,(i>>4)*256);pen.beginPath();pen.rect(0,0,256,256);pen.clip();paint(pen);pen.restore();return i}
 // Cell 0 is plain white. Every untextured face samples it by number.
 tile(()=>ink('#fff',0,0,256,256));
 const asphalt=tile(()=>ink('#50525a',0,0,256,256))
 // Aggregate wear across a lane, with a darker wheel track on each side.
 // The street shader samples gravel in world metres, independent of the UV.
 const travelled=tile(()=>ink('#50525a',0,0,256,256))
 const lotPaving=tile(()=>ink('#fff',0,0,256,256)),driveSlab=tile(()=>ink('#fff',0,0,256,256))
 const concrete=tile(()=>ink('#fff',0,0,256,256))
 // Keep storefront choices and planting positions on the established seed.
 for(let i=0;i<60005;i++)rand()
 // Both road slabs and intersections sample the same continuous surface.
 const gravel=Shop.texture(256,256,(q,w,h)=>{
  q.fillStyle='#50525a';q.fillRect(0,0,w,h)
  let seed=49
  const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  for(let i=0;i<9900;i++){
   q.fillStyle=i%3===0?'#c5bdb73a':i%3===1?'#171e2a46':'#a4a8ad26'
   const x=noise()*256,y=noise()*256,s=noise()
   q.fillRect(x,y,1+s*2,.65+s*1.4)
  }
 })
 gravel.wrapS=gravel.wrapT=T.RepeatWrapping
 gravel.anisotropy=3
 const signs={};function sign(word,bg='#173458',fg='#fff4db',trim=true){
  let k=word+bg+fg+trim;if(k in signs)return signs[k];
  return signs[k]=tile(q=>{ink(bg,0,0,256,256);if(trim){ink(fg,6,13,244,5);ink(fg,6,238,244,5)}
  q.fillStyle=fg;q.textBaseline='middle';q.textAlign='center';q.scale(1,3.2);q.font='52px Anton, sans-serif';q.fillText(word,128,40,232)})
 }
 let route66=tile(q=>{ink('#fbfff2',0,0,256,256);q.lineWidth=10;q.strokeStyle='#191d27';q.strokeRect(11,10,234,235);q.fillStyle='#212632';q.textAlign='center';q.font='bold 39px sans-serif';q.fillText('ROUTE',128,57);q.font='159px Anton, sans-serif';q.fillText('66',128,217)})
 let brick=['#a95744','#c58367','#a35639','#875045','#cda682','#dbb890','#793f33','#a6a5a3','#e1cbb0','#c18755'];
 function glass(q,x,y,w,h){
  let g=q.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,'#1b2b43');g.addColorStop(.35,'#344e67');g.addColorStop(1,pick(['#64a3c4','#c28c68','#598498','#6291b8']));ink(g,x,y,w,h)
  q.beginPath();q.moveTo(x,y);q.lineTo(x+w*.8,y);q.lineTo(x,y+h*.83);q.fillStyle='#bef2ff28';q.fill()
 }
 let facades=brick.map((b,j)=>tile(q=>{
  ink(b,0,0,256,256)
  for(let y=0;y<256;y+=5)for(let x=(y%2)*-7;x<256;x+=14)ink(pick(['#ffffe515','#52110319','#ffffff07']),x,y,13,4)
  ink('#56312e70',0,0,256,12);ink('#5a372c70',0,235,256,16);ink('#ffeed470',0,236,256,4)
  let n=2+j%3;for(let i=0;i<n;i++){
   let w=256/n*.68,x=(i+.5)*256/n-w/2,h=j%2?138:157;
   ink('#34182577',x-8,49,w+20,h+23);ink(j%2?'#e1c8aa':'#764334',x-6,42,w+12,h+16)
   ink('#2a2630',x-2,45,w+4,h+6);glass(q,x,50,w,h-3);ink('#213246',x+w/2-1,45,3,h)
   ink('#282b34',x,50+h*.31,w,6);ink('#f4deb9',x-9,50+h,w+18,10);ink('#fff4d5',x-9,38,w+18,8)
   if(j%2)ink('#20324560',x,50+h*.65,w,h*.35)
  }
 }))
 const shop=tile(q=>{ink('#27273a',0,0,256,256);for(let i=0;i<4;i++){glass(q,4+63*i,12,59,215);for(let a=0;a<6;a++)ink(pick(['#e8a6449c','#f1e3d497','#eb8e3859']),i*63+7+a*9,205-rand()*45,8,17+rand()*20);ink('#f9d3a2',i*63+32,12,3,29);ink('#ffe6bb',i*63+22,41,23,8)}ink('#25384b',0,62,256,9);ink('#dfc9ac',0,228,256,28);ink('#2a3246',122,70,9,186);ink('#bcaa92',150,148,4,33)})
 let grid=tile(q=>{glass(q,0,0,256,256);for(let i=0;i<256;i+=32){ink('#222e41',i,0,4,256);ink('#37506a',0,i,256,5)}})
 const shopB=tile(q=>q.drawImage(tex,shop%16*256,(shop>>4)*256,256,256,0,0,256,256))
 const cornerGlass=tile(q=>{
  ink('#213145',0,0,256,256)
  for(let i=0;i<3;i++){
   const x=5+i*85
   glass(q,x,9,76,224)
   ink('#e1be85',x+8,29,61,9);ink('#9ab2b1',x+7,63,62,3)
   const awning=['#875250','#745434','#3f6358'][i]
   ink(awning,x,187,76,47);ink('#f3d8ac',x,183,76,4)
   for(let k=0;k<6;k++){
    ink(['#c8a678','#6c573f','#e6b67d'][k%3],x+8+k*10,183-(k%4)*9,5,3+(k%4)*9)
   }
  }
  ink('#ded6bd',0,234,256,22)
 })
 const smallShop=tile(q=>{
  ink('#6f5850',0,0,256,256)
  for(let x of [9,140]){
   ink('#bd9365',x-4,14,111,219);glass(q,x,19,104,189)
   ink('#453b3c',x+49,19,6,189);ink('#d9b18b',x-5,57,114,7)
   for(let i=0;i<5;i++){
    ink('#756247',x+6+i*18,155,8,38);ink('#cc955e',x+9+i*18,151+(i%2)*5,11,22)
   }
  }
  ink('#9f866e',0,227,256,29)
 })
 // Untextured vertical panes and broad exposed walls receive the same
 // lighting at every streaming tier. Never replace an authored sign tile.
 const clearGlass=tile(()=>ink('#fff',0,0,256,256))
 const wallStone=tile(()=>ink('#fff',0,0,256,256))
 const wallBrick=tile(()=>ink('#fff',0,0,256,256))
 const glassPaint=new Set(['#274862','#688295','#bfd6df','#548b99','#273640','#a4c6d4'])
 let campusPane=-1
 const map=new T.CanvasTexture(tex);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;map.needsUpdate=true;
 function applyBrickAtlas(){
  let w=detailImage.width/2,h=detailImage.height/2;
  function paste(t,i){pen.drawImage(detailImage,i%2*w+4,(i>>1)*h+4,w-8,h-8,t%16*256,(t>>4)*256,256,256)}
  facades.forEach((t,i)=>{if(i%4!==3)paste(t,i%2)});paste(shop,2);paste(shopB,3);map.needsUpdate=true
 }
 if(detailImage.naturalWidth)applyBrickAtlas();else detailImage.onload=applyBrickAtlas
 // One physically based finish carries every wall, road, roof, lawn and leaf on
 // a capable GPU: energy-conserving diffuse, a Fresnel highlight and the sky's
 // own light. Phones and software renderers keep the lighter diffuse shader.
 const physical=allowPost
 const material=physical
  ?new T.MeshStandardMaterial({map,vertexColors:true,side:T.FrontSide,alphaTest:.455,roughness:.88,metalness:0,envMapIntensity:.55})
  :new T.MeshLambertMaterial({map,vertexColors:true,side:T.FrontSide,alphaTest:.455});
 // Keep close roadside props from passing between the chase lens and the van.
 // Discard only the near foreground, with the pavement left intact.
 // Persistent ambient shade under the surveyed canopies and footprints.
 // A shared 8 MiB mask also covers the rear camera and the far side
 // of public lawns outside the moving, close-range sun shadow.
 const shadeN=2048,shadeStep=6.5
 const shadeBytes=new Uint8Array(shadeN*shadeN*2)
 for(let i=1;i<shadeBytes.length;i+=2)shadeBytes[i]=128
 const shadeMap=new T.DataTexture(shadeBytes,shadeN,shadeN,renderer.capabilities.isWebGL2?T.RGFormat:T.LuminanceAlphaFormat)
 shadeMap.minFilter=shadeMap.magFilter=T.LinearFilter
 function imprint(x,z,r,weight){
   const X=(x+7300)/shadeStep-.5,Z=(z+4000)/shadeStep-.5
   const radius=Math.min(6,r/shadeStep),r2=radius*radius
   for(let v=Math.max(0,Math.ceil(Z-radius));v<=Z+radius&&v<shadeN;v++)
     for(let u=Math.max(0,Math.ceil(X-radius));u<=X+radius&&u<shadeN;u++){
       const d=((u-X)**2+(v-Z)**2)/r2
       if(d>1)continue
       const j=v*shadeN+u
       shadeBytes[j*2]=Math.max(shadeBytes[j*2],weight*(1-d)*(1-d))
     }
 }
 // A low-resolution sun mask outside the live shadow frustum. Sweep
 // the footprint edges in the direction opposite the directional light.
 function blockShade([x,z,w,d,angle,levels,type,dm,P]){
   // Keep baked contact shade close to the footprint. The moving shadow
   // map supplies the longer cast in the actual sun direction.
   const height=Math.min(10,dm*.1)
   const dx=height*27/65/shadeStep,dz=-height*29/65/shadeStep
   const X=(x+7300)/shadeStep-.5,Z=(z+4000)/shadeStep-.5
   const scale=.1/shadeStep
   let u=X+P[P.length-2]*scale,v=Z+P[P.length-1]*scale
   for(let i=0;i<P.length;i+=2){
     const a=X+P[i]*scale,b=Z+P[i+1]*scale
     // Only the silhouette facing away from the light casts beyond the wall.
     if((b-v)*dx-(a-u)*dz>0){
       const steps=Math.ceil(Math.hypot(a-u,b-v)*1.6)
       const depth=Math.max(1,Math.ceil(Math.hypot(dx,dz)*1.6))
       for(let j=0;j<=steps;j++){
         const U=u+(a-u)*j/steps,V=v+(b-v)*j/steps
         for(let k=0;k<=depth;k++){
           const col=Math.round(U+dx*k/depth),row=Math.round(V+dz*k/depth)
           if(col<0||row<0||col>=shadeN||row>=shadeN)continue
           const idx=row*shadeN+col
           shadeBytes[idx*2]=Math.max(shadeBytes[idx*2],150-48*k/depth)
         }
       }
     }
     u=a;v=b
   }
 }
 // Each mapped home seeds its own stretch of grass. Store a soft boundary
 // with the existing shadow mask so revisiting a block never rerolls it.
 const yardWeight=new Uint8Array(shadeN*shadeN)
 function seedLawn([x,z,w,d,deg,,kind]){
   if(kind!==0||w*d<32)return
   const a=deg*PI/180,c=cos(a),s=sin(a)
   const X=(x+7300)/shadeStep-.5,Z=(z+4000)/shadeStep-.5
   const width=Math.min(20,w*.5+6),depth=Math.min(29,d*.5+14)
   const tone=(Math.imul(x,73856093)^Math.imul(z,19349663))&255
   for(let j=Math.max(0,Math.ceil(Z-6));j<=Z+6&&j<shadeN;j++)
    for(let i=Math.max(0,Math.ceil(X-6));i<=X+6&&i<shadeN;i++){
      const u=((i-X)*c+(j-Z)*s)*shadeStep/width,v=((j-Z)*c-(i-X)*s)*shadeStep/depth
      const t=Math.max(Math.abs(u),Math.abs(v))+.09*(u*u+v*v)
      const k=j*shadeN+i,weight=Math.round(240-159*t)
      if(weight<=yardWeight[k])continue
      yardWeight[k]=weight
      shadeBytes[k*2+1]=128+Math.round(((tone&255)-128)*Math.min(.86,weight*.013))
    }
 }
 // A seamless 2.4 m swatch. Pack blade light, uneven growth and moisture
 // into independent channels so that the larger patterns can cross tiles.
 const lawnMap=(()=>{
   const n=512, pixels=new Uint8ClampedArray(n*n*4)
   let seed=27593
   const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
   for(let i=0;i<pixels.length;i+=4){
     pixels[i]=104+random()*48
     pixels[i+1]=pixels[i+2]=128
     pixels[i+3]=75+random()*106
   }
   function patches(channel,size,gain){
     const grid=Float32Array.from({length:size*size},()=>gain*(random()-.5))
     const ease=x=>x*x*(3-2*x)
     for(let y=0;y<n;y++){
       const v=y*size/n, a=Math.floor(v)*size,b=(a+size)%grid.length,t=ease(v%1)
       for(let x=0;x<n;x++){
         const u=x*size/n,i=Math.floor(u),j=(i+1)%size,s=ease(u%1)
         pixels[4*(y*n+x)+channel]+=(1-t)*((1-s)*grid[a+i]+s*grid[a+j])+t*((1-s)*grid[b+i]+s*grid[b+j])
       }
     }
   }
   patches(1,16,152);patches(1,48,84);patches(1,128,55)
   patches(2,4,160);patches(2,8,86);patches(2,32,46)
   for(let i=0;i<8900;i++){
     const x=random()*n,y=random()*n,lean=random()*6.283
     for(let j=0;j<6;j++){
       const angle=lean+(random()-.5)*3.5,dx=Math.cos(angle),dy=Math.sin(angle)
       const length=4+random()*12,light=random()*132-61,bend=random()-.5
       for(let k=0;k<length;k++){
         const t=k/length,b=bend*k*t
         const u=Math.floor(x+k*dx-b*dy)&511,v=Math.floor(y+k*dy+b*dx)&511
         const index=(v*n+u)*4
         pixels[index]=pixels[index]*.28+.72*(75+108*t+light)
       }
     }
   }
   // Blend Blender's seamless Perlin bake into the existing mip chain.
   // All turf, masonry, roofs and paving share it without another GPU sampler.
   if(typeof terrainBake==='string'&&typeof atob==='function'){
     const data=atob(terrainBake),sample=(x,y)=>data.charCodeAt((x&127)+128*(y&127))-128
     for(let y=0;y<n;y++)for(let x=0;x<n;x++){
       const i=(x+y*n)*4,X=x>>2,Y=y>>2,u=(x&3)*.25,v=(y&3)*.25
       const f=mix(mix(sample(X,Y),sample(X+1,Y),u),mix(sample(X,Y+1),sample(X+1,Y+1),u),v)
       pixels[i+1]=128+.84*(pixels[i+1]-128)+.37*f
       pixels[i+2]=128+.83*(pixels[i+2]-128)+.43*sample(y-x,-x-y)
     }
   }
   const tex=new T.DataTexture(new Uint8Array(pixels.buffer),n,n,T.RGBAFormat)
   tex.wrapS=tex.wrapT=T.RepeatWrapping
   tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter
   tex.magFilter=T.LinearFilter;tex.anisotropy=4;tex.needsUpdate=true
   return tex
 })()
 // Trace a reflected viewing ray back to the airframe at the camera.
 // Only a pane with the correct angle can see the aircraft.
 const aircraft={value:new T.Vector4(0,0,0,0)}
 const mirrorDrone=`
   uniform vec4 aircraft;
   float droneBar(vec2 p,vec2 a,vec2 b){
     vec2 d=b-a;
     return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.));
   }
   vec3 airMirror(vec3 glass,vec3 point,vec3 ray){
     if(aircraft.w<.001)return glass;
     vec3 offset=aircraft.xyz-point;
     float d=dot(offset,ray);
     if(d<.35||d>115.)return glass;
     vec3 hit=ray*d-offset;
     if(dot(hit,hit)>1.2)return glass;
     vec2 p=vec2(dot(hit,normalize(vec3(ray.z,0.,-ray.x))),hit.y);
     vec2 a=vec2(abs(p.x),p.y);
     float aa=.002+d*.0022;
     float body=length(p*vec2(.58,1.))-.132;
     float gimbal=length(p+vec2(0.,.145))-.073;
     float arm=droneBar(a,vec2(.12,.01),vec2(.47,.11))-.033;
     float foot=droneBar(a,vec2(.133,-.035),vec2(.206,-.228))-.018;
     float hub=length((a-vec2(.47,.14))*vec2(1.,.81))-.056;
     float prop=length((a-vec2(.47,.206))*vec2(.115,1.))-.029;
     float edge=min(min(body,gimbal),min(arm,min(foot,hub)));
     float skin=1.-smoothstep(-aa,aa,edge);
     float mask=max(skin,.53*(1.-smoothstep(-aa,aa,prop)));
     vec3 paint=mix(vec3(.012,.016,.022),vec3(.14,.17,.19),smoothstep(.045,.14,p.y));
     paint+=vec3(.06,.13,.19)*(1.-smoothstep(.016,.049+aa,length(p-vec2(.01,-.135))));
     paint+=(p.x<0.?vec3(.92,.032,.008):vec3(.025,.72,.27))*(1.-smoothstep(.01,.04+aa,length(a-vec2(.466,.095))));
     return mix(glass,paint,aircraft.w*mask*.9*(1.-smoothstep(46.,115.,d)));
   }
 `
 const droneShade=`
   uniform vec3 beam;
   float rotorShadow(vec3 world){
     if(aircraft.w<.001)return 1.;
     float h=aircraft.y-world.y;
     if(h<=0.||h>100.)return 1.;
     vec2 p=world.xz-aircraft.xz+h*beam.xz/beam.y;
     if(dot(p,p)>6.)return 1.;
     vec2 v=normalize(beam.xz);
     p=abs(vec2(dot(p,vec2(v.y,-v.x)),dot(p,v)));
     float blur=.019+h*.009;
     float shell=length(p*vec2(1.22,.71))-.18;
     float arm=length(p-vec2(.45,.37)*clamp(dot(p,vec2(.45,.37))/.3394,0.,1.))-.043;
     float rotor=length(p-vec2(.45,.37));
     float core=1.-smoothstep(-blur,blur,min(min(shell,arm),rotor-.073));
     float disk=1.-smoothstep(.24-blur,.24+blur,rotor);
     return 1.-aircraft.w*max(.58*core,.26*disk)*(1.-smoothstep(10.,86.,h));
   }
 `
 const soilStyle=mirrorDrone+droneShade+`
   uniform sampler2D canopyShade;
   float ambientField(vec2 xz){
     return 1.0-.37*texture2D(canopyShade,(xz+vec2(7300.,4000.))/13312.).r;
   }
   uniform sampler2D lawnMap;
   vec3 turfTint(vec2 pos){
     vec2 addr=(pos+vec2(7300.,4000.))/13312.;
     float yard=texture2D(canopyShade,addr).${renderer.capabilities.isWebGL2?'g':'a'}-.502;
     vec3 tuft=texture2D(lawnMap,pos/2.16).rgb-.5;
     vec2 skew=mat2(.8,.6,-.6,.8)*pos;
     vec3 growth=texture2D(lawnMap,skew/11.7).rgb-.5;
     vec3 field=texture2D(lawnMap,pos/58.3).rgb-.5;
     float dry=field.b+.67*growth.b+.24*tuft.b+yard*.48;
     float crossCut=smoothstep(-.1,.1,yard);
     vec2 nap=sin(vec2(pos.x*2.55+pos.y*.25,pos.y*2.96-pos.x*.54)+.36*growth.b);
     float cut=.075*mix(nap.x,nap.y,crossCut)*(1.-smoothstep(14.,65.,1./gl_FragCoord.w));
     float light=.89+cut+1.21*tuft.r+.79*tuft.g+.56*growth.g+.48*growth.b+.27*field.g+.67*yard;
     vec3 pigment=vec3(light)+vec3(.81,.29,-.28)*dry;
     // Drier tufts hold stray straw, dense shaded turf stays cool.
     pigment+=vec3(.19,.087,.022)*smoothstep(.19,.44,dry+.33*tuft.r);
     return clamp(pigment,vec3(.21,.29,.22),vec3(1.86,1.59,1.47));
   }
 `
 const mownGrass=tile(()=>ink('#ffffff',0,0,256,256))
 const openWater=tile(()=>ink('#ffffff',0,0,256,256))
 const fountainWater=tile(()=>ink('#ffffff',0,0,256,256))
 const lensClearance={value:0},citySun={value:sunDirection},cityStorm={value:0}
 const distanceHaze={value:0}
 // Red holds four octaves of value noise, green the first alone. Both repeat
 // every 32 units with no seam.
 const grainField=(()=>{
  const n=physical?512:4,data=new Uint8Array(n*n*4)
  const hash=(x,y,k)=>{const v=Math.sin(x*127.1+y*311.7+k*74.7)*43758.5453;return v-Math.floor(v)}
  const layers=[32,64,128,256].map((cells,k)=>{const g=new Float32Array(cells*cells);for(let y=0;y<cells;y++)for(let x=0;x<cells;x++)g[y*cells+x]=hash(x,y,k+1);return g})
  const read=(k,x,y)=>{
   const cells=32<<k,g=layers[k],i=Math.floor(x),j=Math.floor(y)
   let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v)
   const at=(a,b)=>g[(b%cells)*cells+a%cells]
   return (at(i,j)*(1-u)+at(i+1,j)*u)*(1-v)+(at(i,j+1)*(1-u)+at(i+1,j+1)*u)*v
  }
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   let sum=0,gain=.5
   const u=(x+.5)/n,v=(y+.5)/n,first=read(0,u*32,v*32)
   for(let k=0;k<4;k++){sum+=gain*(k?read(k,u*(32<<k),v*(32<<k)):first);gain*=.5}
   const q=4*(y*n+x);data[q]=255*sum/.9375;data[q+1]=255*first;data[q+2]=0;data[q+3]=255
  }
  const t=new T.DataTexture(data,n,n)
  t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter
  t.generateMipmaps=true;t.anisotropy=2;t.needsUpdate=true
  return t
 })()
 // Full material detail on a capable GPU. The frame-rate guard can drop it.
 const fineFinish={value:physical?1:0}
 // The sky a pane reflects is the sky above it: same gradient, same sun and the
 // same clouds, sampled along the mirrored ray.
 const skyMirror=`
  vec3 skyAlong(vec3 d){
   float h=max(0.,d.y),shine=max(0.,dot(d,citySun));
   vec3 sky=mix(vec3(.523,.745,.916),vec3(.017,.201,.554),1.-exp(-4.42*h));
   sky+=vec3(.141,.106,.061)*pow(shine,9.)+vec3(.50,.36,.18)*pow(shine,125.);
   vec2 p=d.xz/(h+.185),uv=p*.176+vec2(.48,.25)-skyWind*vec2(.000193,.000041);
   vec3 drift=texture2D(woods,uv).rgb;
   vec2 c=uv+.056*vec2(drift.g-.37,drift.b-.5);
   vec3 body=texture2D(woods,c).rgb;
   float density=body.r+.12*(.39-body.g),edge=max(.012,min(.05,fwidth(density)));
   float mask=smoothstep(.548-edge,.598+edge,density);
   float lit=smoothstep(-.075,.164,density-texture2D(woods,c+.024*(citySun.xz-.64*p)).r);
   vec3 cloud=mix(vec3(.322,.432,.583),vec3(.93,.943,.967),lit);
   vec3 clear=mix(sky,cloud,mask*smoothstep(.008,.171,h));
   return mix(clear,vec3(.36,.40,.45)+.05*body.g,cityStorm);
  }`
 const airTone=`
  // The same scattered light, written for whichever buffer is being drawn.
  uniform float fineFinish;
  float hash21(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  vec2 hash22(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
  // The field is built once at load. One filtered read replaces four octaves of
  // arithmetic, and its mip levels settle to the average instead of shimmering.
  uniform sampler2D grainField;
  float valueNoise(vec2 p){return texture2D(grainField,p/32.).g;}
  float fbm(vec2 p){return texture2D(grainField,p/32.).r;}
  // Distance to the nearest border between irregular cells: shrinkage cracks.
  float crackLine(vec2 p){
    vec2 cell=floor(p),f=fract(p),nearest=vec2(0.),offset=vec2(0.);
    float best=8.;
    for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
      vec2 g=vec2(float(i),float(j)),r=g+hash22(cell+g)-f;
      float d=dot(r,r);
      if(d<best){best=d;nearest=r;offset=g;}
    }
    best=8.;
    for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
      vec2 g=offset+vec2(float(i),float(j)),r=g+hash22(cell+g)-f;
      if(dot(nearest-r,nearest-r)>.00001)best=min(best,dot(.5*(nearest+r),normalize(r-nearest)));
    }
    return best;
  }
  vec3 airTone(float d){vec3 c=airLight(d);return linearToOutputTexel(vec4(.5)).r<.6?sceneLight(c):pow(c,vec3(.4545));}
 `
 
 material.onBeforeCompile=function(shader){
  shader.uniforms.blockDissolve={value:this.userData.blockDissolve||0}
  shader.uniforms.inAir=horizon.geography.aerial
  shader.uniforms.cityReach=horizon.geography.cityReach
  shader.uniforms.woods=horizon.geography.woods
  shader.uniforms.skyWind=wind
  shader.uniforms.lensClearance=lensClearance
  shader.uniforms.fineFinish=fineFinish;shader.uniforms.grainField={value:grainField}
  shader.uniforms.citySun=citySun
  shader.uniforms.cityStorm=cityStorm
  shader.uniforms.distanceHaze=distanceHaze
  shader.uniforms.fountainTime=wind
  shader.uniforms.canopyShade={value:shadeMap}
  shader.uniforms.aircraft=aircraft;shader.uniforms.beam=citySun
   shader.uniforms.lawnMap={value:lawnMap}
  shader.uniforms.gravel={value:gravel}
  shader.uniforms.windDistance=breeze.travel;shader.uniforms.windMotion=breeze.motion
  shader.vertexShader='varying float sprayCard; varying vec3 cityPosition; varying vec2 wallAxis; uniform float windDistance,windMotion;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    cityPosition=(modelMatrix*vec4(position,1.0)).xyz;wallAxis=vec2(normal.z,-normal.x);
    vec2 sheetID=floor(vec2(uv.x,1.-uv.y)*16.);
    float plant=sheetID.x+16.*sheetID.y;
    sprayCard=plant==${twigs.toFixed(1)}?1.:0.;
    if(plant==${leaves.toFixed(1)}||plant==${twigs.toFixed(1)}||plant==${barkTile.toFixed(1)}){
      vec2 delta=cityPosition.xz-cameraPosition.xz;
      if(dot(delta,delta)<122500. && windMotion>.5){
        float along=dot(cityPosition.xz,vec2(.978,.208))-windDistance;
        float wave=sin(.42*along+.09*cityPosition.z);
        float bend=smoothstep(.18,9.,cityPosition.y);
        float flutter=plant==${twigs.toFixed(1)}?.058*sin(1.66*along+cityPosition.y*2.3):0.;
        float scale=1.-smoothstep(16900.,122500.,dot(delta,delta));
        vec3 offset=vec3(.978,-.094,.208)*(bend*(.17+.22*wave+.064*sin(.93*along)) + flutter);
        offset.z+=bend*.079*sin(.61*along+.34*cityPosition.x);
        transformed+=scale*offset;cityPosition+=scale*offset;
      }
    }
  `)
  // Grade-level decals are millimetres apart. Beyond the first few
  // metres that can be less than one 24-bit depth step. Separate only
  // upward-facing layers, without moving their edges, shadows or wheels.
  shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',`
    #include <project_vertex>
    if(normal.y>.99 && position.y>=-.03 && position.y<.1){
      float y=position.y;
      float layer=y<-.017?5.:y<-.012?4.:y<-.006?3.:y<0.?2.:y<.008?1.:y<.018?0.:y<.028?-1.:-2.;
      gl_Position.z+=gl_Position.w*layer*3.5762787e-7;
    }
  `)
  shader.fragmentShader='uniform sampler2D woods;uniform float skyWind,cityReach;\n'+screenColor.functions+horizon.airShader+soilStyle+'uniform float blockDissolve,inAir; varying float sprayCard; varying vec3 cityPosition; varying vec2 wallAxis; uniform float lensClearance,fountainTime,cityStorm,distanceHaze; uniform vec3 citySun; uniform sampler2D gravel;\n'+shader.fragmentShader
   .replace('#include <common>','#include <common>\n'+airTone+skyMirror)
   .replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(cityPosition.y>0.185 && gl_FragCoord.w*lensClearance>1.0)discard; if(blockDissolve>0. && grainAtPixel()>=blockDissolve)discard; if(blockDissolve<0. && grainAtPixel() < -blockDissolve)discard;')
   .replace('#include <fog_fragment>',`
    #ifdef USE_FOG
      float rangeFog=1.0-exp(-fogDensity*vFogDepth*(0.44+0.65*smoothstep(30.,400.,vFogDepth)));
      float tall=0.89*smoothstep(6.,26.,cityPosition.y);
      rangeFog=mix(rangeFog,1.0-exp(-0.000236*vFogDepth),tall);
      rangeFog=mix(rangeFog,1.-exp(-vFogDepth*mix(.00017,.00042,cityStorm)),distanceHaze);
      if(inAir>.5){
        float eye=distance(cityPosition.xz,cameraPosition.xz);
        // Dissolve flat painted parks and lots before their depth can
        // obscure the regional terrain. Preserve close streets and towers.
        if(eye>1120. && cityPosition.y<.35 && grainAtPixel()<smoothstep(1120.,1850.,eye))discard;
        if(eye>cityReach*.6 && grainAtPixel()<smoothstep(cityReach*.74,cityReach,eye))discard;
        gl_FragColor.rgb=mix(gl_FragColor.rgb,airTone(eye),flightHaze(eye));
      }else gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,rangeFog);
    #endif
    `)
   .replace('#include <opaque_fragment>',`
    if(surfaceTile==${leaves.toFixed(1)}||surfaceTile==${twigs.toFixed(1)}){
      vec3 N=normalize((vec4(normal,0.)*viewMatrix).xyz);
      vec3 V=normalize(cameraPosition-cityPosition);
      vec3 L=citySun;
      float closeLeaf=1.-smoothstep(6.,38.,distance(cameraPosition,cityPosition));
      float dew=0.;
      if(surfaceTile==${twigs.toFixed(1)} && closeLeaf>0.){
        vec3 relief=texture2D(map,vMapUv+vec2(${((reliefTile%16-twigs%16)/16).toFixed(6)},${(((twigs>>4)-(reliefTile>>4))/16).toFixed(6)})).rgb;
        vec3 axis=normalize(vec3(N.z+.001,0.,-N.x));
        vec2 slopes=(relief.rg-.47)*1.7;
        N=normalize(N+closeLeaf*(axis*slopes.x+cross(N,axis)*slopes.y));
        dew=smoothstep(.13,.88,relief.b)*closeLeaf;
      }
      float facing=clamp(dot(N,V),0.,1.);
      float sun=clamp(dot(N,L)*.5+.5,0.,1.);
      float flash=max(0.,dot(reflect(-L,N),V));
      float sheen=pow(flash,14.)*(${physical?'.010+.045*closeLeaf':'.027+.126*closeLeaf'}+.11*cityStorm);
      float scatter=pow(max(dot(-V,L),0.),4.);
      outgoingLight+=diffuseColor.rgb*(${physical?'.21+.37*sun+vec3(.24,.21,.08)*scatter':'.26+.42*sun+vec3(.68,.58,.24)*scatter'});
      outgoingLight+=vec3(.99,1.,.91)*(sheen+.018*pow(1.-facing,3.))*sun;
      outgoingLight+=vec3(.8,.93,1.)*dew*(.19+.65*cityStorm+1.5*pow(flash,6.)+.21*(1.-facing));
    }
    if(surfaceTile==${carPaint.toFixed(1)}){
      // Clear lacquer over colour. The sky, a dark band of trees and roofs, and
      // the road each take their place in the curve of the reflection.
      vec3 N=normalize((vec4(normal,0.)*viewMatrix).xyz);
      vec3 ray=normalize(cityPosition-cameraPosition),R=reflect(ray,N);
      float film=.045+.955*pow(1.-clamp(-dot(ray,N),0.,1.),5.);
      float azimuth=atan(R.z,R.x);
      float roofs=.05+.05*sin(azimuth*7.)+.035*sin(azimuth*19.+2.);
      vec3 mirrored=mix(vec3(.085,.090,.072),skyAlong(normalize(vec3(R.x,max(.02,R.y),R.z))),smoothstep(roofs-.02,roofs+.03,R.y));
      mirrored=mix(vec3(.105,.103,.100),mirrored,smoothstep(-.10,.01,R.y));
      float glint=pow(max(0.,dot(R,citySun)),620.)*(1.-cityStorm);
      outgoingLight=outgoingLight*(1.-film)+mirrored*film*1.25+vec3(1.,.93,.80)*glint*2.4;
    }
    bool highRise=surfaceTile==${works.pane.toFixed(1)};
    bool clearPane=surfaceTile==${clearGlass.toFixed(1)};
    bool office=surfaceTile==${grid.toFixed(1)};
    float glaze=0.;
    if(highRise||clearPane)glaze=1.;
    else if(office){
      vec2 cell=fract(vMapUv*128.);
      // Smooth mullions into the average coverage before they shimmer.
      vec2 footprint=fwidth(vMapUv*128.);
      float coverage=smoothstep(.11,.17,cell.x)*smoothstep(.14,.20,1.-cell.y);
      glaze=mix(coverage,.714,smoothstep(.18,.65,max(footprint.x,footprint.y)));
    }else if(surfaceTile>=${facades[0].toFixed(1)}&&surfaceTile<=${smallShop.toFixed(1)}||
             surfaceTile>=${district.siding[0].toFixed(1)}&&surfaceTile<=${district.hospital.toFixed(1)}||
             surfaceTile==${gilliozWindow.toFixed(1)}||surfaceTile==${district.dinnerWindow.toFixed(1)}||
             surfaceTile==${district.shopGlass.toFixed(1)}||surfaceTile==${campusPane.toFixed(1)}){
      // Keep trim, letters, stonework and the stock visible behind the glass.
      vec2 panel=fract(vec2(vMapUv.x,1.-vMapUv.y)*16.);
      vec3 paint=texture2D(map,vMapUv).rgb;
      float blueGlass=smoothstep(.012,.052,paint.b-paint.r)*(1.-smoothstep(.39,.68,paint.r));
      glaze=.72*blueGlass;
      if(surfaceTile==${shop.toFixed(1)}||surfaceTile==${shopB.toFixed(1)}){
        float right=surfaceTile==${shop.toFixed(1)}?.91:.92;
        vec2 edge=min(panel-vec2(.093,.12),vec2(right,.69)-panel);
        glaze=.41*smoothstep(.0,.023,min(edge.x,edge.y))*(1.-smoothstep(.13,.52,paint.r));
      }else if(surfaceTile>=${district.siding[0].toFixed(1)}&&surfaceTile<=${district.siding.at(-1).toFixed(1)}){
        vec2 edge=vec2(.125,.247)-abs(vec2(min(abs(panel.x-.264),abs(panel.x-.74)),panel.y-.45));
        glaze*=smoothstep(.0,.012,min(edge.x,edge.y));
      }else if(surfaceTile==${district.shopGlass.toFixed(1)}||surfaceTile==${district.dinnerWindow.toFixed(1)}){
        glaze=max(glaze,.27*(1.-smoothstep(.13,.56,paint.r)));
      }
    }
    if(glaze>.012){

      // Environment seen through bronze-tinted panels. The reflection shifts
      // with viewing angle, and lights and blinds stay fixed to each office.
      vec3 N=normalize((vec4(normal,0.)*viewMatrix).xyz);
      vec3 ray=normalize(cityPosition-cameraPosition);
      vec3 R=reflect(ray,N);
      float wall=dot(cityPosition.xz,vec2(N.z,-N.x));
      vec2 bay=vec2(wall*.492,cityPosition.y*.318);
      vec2 local=fract(bay);
      // Bounded arithmetic avoids divergent large-angle hashes on mobile GPUs.
      vec3 seedPane=fract(floor(bay).xyx*vec3(.1031,.1030,.0973));
      seedPane+=dot(seedPane,seedPane.yzx+33.33);
      float hash=fract((seedPane.x+seedPane.y)*seedPane.z);
      float horizon=R.y+.025*(hash-.5);
      float azimuth=dot(R.xz,vec2(N.z,-N.x));
      float segment=floor(azimuth*16.);
      float height=fract(sin(segment+32.)*4123.);
      float roofLine=-.24+.285*height;
      float crown=smoothstep(roofLine-.014,roofLine+.012,horizon);
      vec3 reflectedSky=mix(vec3(.48,.61,.70),vec3(.032,.142,.31),smoothstep(-.12,.72,horizon));
      reflectedSky=skyAlong(normalize(vec3(R.x,max(.004,R.y+.012*(hash-.5)),R.z)));
      vec3 city=mix(vec3(.021,.037,.042),vec3(.209,.18,.15),height*.68);
      city*=.86+.14*cos(horizon*182.);
      vec3 reflected=mix(city,reflectedSky,crown);
      float line=min(min(local.x,1.-local.x),min(local.y,1.-local.y));
      float rim=.04+.96*pow(1.-clamp(abs(dot(ray,N)),0.,1.),5.);
      float footprint=clamp(max(fwidth(bay.x),fwidth(bay.y))*.5,.003,.09);
      float seam=smoothstep(.025-footprint,.025+footprint,line);
      float distanceToGlass=distance(cityPosition,cameraPosition);
      seam=mix(seam,.88,smoothstep(110.,300.,distanceToGlass));
      vec3 base=vec3(.018,.025,.029);
      vec3 window=reflected*(.31+.24*hash+.31*rim)+base;
      if(hash>.93)window+=vec3(.145,.094,.045)*step(.35,local.y);
      window+=vec3(1.,.87,.69)*pow(max(0.,dot(R,citySun)),115.)*.62*(1.-cityStorm);
      window=airMirror(window,cityPosition,R);
      if(highRise){
        outgoingLight=mix(base,window*mix(vec3(.49),diffuseColor.rgb,.51),seam);
      }else{
        // Apparent depth from an interior surface behind the outer pane.
        vec2 uv=fract(vMapUv*16.*(office?8.:1.));
        vec2 inner=uv+vec2(dot(ray,vec3(N.z,0.,-N.x)),ray.y)*.125/max(.27,abs(dot(ray,N)));
        vec2 trim=min(inner,1.-inner);
        float recess=smoothstep(-.014,.037,min(trim.x,trim.y));
        float shade=.76+.24*recess;
        float slat=sin(inner.y*91.)*(1.-smoothstep(.008,.047,fwidth(inner.y)));
        vec3 room=outgoingLight*.49+vec3(.022,.034,.047);
        if(clearPane||office){
          room=vec3(.025,.041,.051)+vec3(.09,.072,.046)*step(.77,hash);
          room+=vec3(.075,.073,.061)*(.76+.21*slat)*smoothstep(.34+hash*.49,.92,inner.y);
        }
        vec3 tint=mix(vec3(.70,.86,.96),vec3(.94,.88,.77),.55*hash);
        vec3 finished=room*shade+window*tint*(.72+.27*rim);
        float amount=glaze*(1.-.48*smoothstep(240.,560.,distanceToGlass));
        outgoingLight=mix(outgoingLight,finished,amount);
      }

    }
    #include <opaque_fragment>
    `)
   .replace('#include <lights_fragment_begin>',physical?`if(surfaceTile==${leaves.toFixed(1)}||surfaceTile==${twigs.toFixed(1)})shadowDetail=0.;
`+T.ShaderChunk.lights_fragment_begin.replace(/(getDirectionalLightInfo[\s\S]*?)(RE_Direct\()/,`$1
     if(surfaceTile==${leaves.toFixed(1)}||surfaceTile==${twigs.toFixed(1)}){
       // Sun strikes the far side of a leaf and comes through yellow-green.
       // It is placed after the shadow lookup, so a shaded leaf stays dark.
       float through=max(0.,-dot(geometryNormal,directLight.direction));
       float toward=max(0.,dot(-geometryViewDir,directLight.direction));
       reflectedLight.directDiffuse+=directLight.color*RECIPROCAL_PI*diffuseColor.rgb*vec3(1.22,1.30,.42)*
         (.46*through+1.15*toward*toward*toward);
     }
     $2`):'#include <lights_fragment_begin>')
   .replace('#include <roughnessmap_fragment>',`
     #include <roughnessmap_fragment>
     // Roughness is measured per surface, then broken up by its own wear.
     if(fineFinish>.5){
       bool leafy=surfaceTile==${leaves.toFixed(1)}||surfaceTile==${twigs.toFixed(1)};
       bool road=surfaceTile==${asphalt.toFixed(1)}||surfaceTile==${travelled.toFixed(1)};
       bool masonry=surfaceTile==${wallStone.toFixed(1)}||surfaceTile==${wallBrick.toFixed(1)}||
         surfaceTile>=${facades[0].toFixed(1)}&&surfaceTile<=${facades.at(-1).toFixed(1)};
       if(leafy)roughnessFactor=.68+.18*dewRough;
       else if(road)roughnessFactor=.93-roadPolish;
       else if(masonry)roughnessFactor=.94-.10*finishNoise;
       else if(surfaceTile==${works.roof.toFixed(1)})roughnessFactor=.90-.12*finishNoise;
       else if(surfaceTile==${lotPaving.toFixed(1)}||surfaceTile==${concrete.toFixed(1)}||surfaceTile==${driveSlab.toFixed(1)})roughnessFactor=.92-.16*finishNoise;
       else if(surfaceTile==${barkTile.toFixed(1)})roughnessFactor=.95;
       else if(surfaceTile==${carPaint.toFixed(1)})roughnessFactor=.40;
       else if(surfaceTile>=${district.siding[0].toFixed(1)}&&surfaceTile<=${district.siding.at(-1).toFixed(1)})roughnessFactor=.70+.18*(finishNoise-.5);
       else if(surfaceTile==0.0)roughnessFactor=cityPosition.y<.14?.93:.60+.26*(finishNoise-.5);
       else roughnessFactor=.62+.20*(finishNoise-.5);
       // Relief that is too small for this pixel becomes extra roughness.
       roughnessFactor=clamp(roughnessFactor+.10*smoothstep(18.,90.,1./gl_FragCoord.w),.08,1.);
     }
   `)
   .replace('#include <normal_fragment_maps>',`
     #include <normal_fragment_maps>
     // Convert metre-scale relief to a view-space normal before lighting.
     if(fineFinish>.5||surfaceTile==${lotPaving.toFixed(1)}||surfaceTile==${driveSlab.toFixed(1)}||surfaceTile==${concrete.toFixed(1)}||surfaceTile==${works.roof.toFixed(1)}){
       vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
       vec3 ex=cross(dy,normal),ey=cross(normal,dx);
       float area=dot(dx,ex);
       vec3 slope=dFdx(pavementHeight)*ex+dFdy(pavementHeight)*ey;
       normal=normalize(normal-sign(area)*slope/max(abs(area),1.e-8));
     }
   `)
   .replace('#include <map_fragment>',`
     float pavementHeight=0.,roadPolish=0.,finishNoise=.5,dewRough=.5;
     float surfaceTile=floor(vMapUv.x*16.0)+16.0*floor((1.0-vMapUv.y)*16.0);
     // Edge samples can land a hair outside a leaf's own atlas cell.
     if(sprayCard>.5&&surfaceTile!=${twigs.toFixed(1)})discard;
     if(surfaceTile==${asphalt.toFixed(1)}||surfaceTile==${travelled.toFixed(1)}){
       vec2 uv=cityPosition.xz;
       vec3 grit=texture2D(gravel,uv/4.6).rgb;
       vec3 patches=texture2D(gravel,mat2(.89,.46,-.46,.89)*uv/22.7).rgb;
       diffuseColor.rgb*=grit*.78+patches*.22;
       float polished=0.;
       if(surfaceTile==${travelled.toFixed(1)}){
         // U holds the half-width in lane units. V runs curb to curb.
         float roadCode=fract(vMapUv.x*16.)*2.;
         float across=(fract(vMapUv.y*16.)-.5)*fract(roadCode)*(16./.982)+.5*floor(roadCode);
         float t=abs(fract(across)-.5);
         float lane=1.-smoothstep(.035,.17,abs(t-.231+patches.r*.06));
         float edge=smoothstep(.405,.48,t);
         float wear=1.-smoothstep(46.,135.,1./gl_FragCoord.w);
         diffuseColor.rgb*=1.+wear*(.02-.18*lane+.076*edge);
         polished=.17*lane;
       }
       if(fineFinish>.5){
         // Years of traffic: sun-bleached and fresh patches, shrinkage cracks
         // with tar worked into them, and oil dripped down the lane.
         float sight=1.-smoothstep(26.,78.,1./gl_FragCoord.w);
         float age=fbm(uv/9.5),tone=fbm(uv/2.3+19.);
         roadPolish=polished*(.6+.8*tone);
         diffuseColor.rgb*=.90+.13*age+.10*tone;
         if(sight>.01){
           vec2 warp=vec2(valueNoise(uv*1.9),valueNoise(uv*1.9+41.))-.5;
           vec2 px=fwidth(uv);
           float thin=max(px.x,px.y)/1.7;
           float open=smoothstep(.50,.66,fbm(uv/13.+5.));
           float gap=open>.002?crackLine(uv/2.9+.21*warp):1.;
           float crack=(1.-smoothstep(.004,.014+thin,gap))*open*.012/(.012+thin);
           float oil=smoothstep(.70,.86,fbm(uv*.61+63.));
           diffuseColor.rgb*=1.-sight*(.52*crack+.20*oil);
           roadPolish+=sight*(.20*oil+.10*crack+.05*grit.b);
           pavementHeight=sight*(.0065*(grit.r-.32)+.002*tone-.007*crack);
         }
       }
     }else if(surfaceTile==${lotPaving.toFixed(1)}||surfaceTile==${concrete.toFixed(1)}||surfaceTile==${driveSlab.toFixed(1)}){
       vec2 p=cityPosition.xz;
       vec4 aggregate=texture2D(lawnMap,p/3.7)-.5;
       vec3 age=texture2D(lawnMap,mat2(.96,.28,-.28,.96)*p/31.5).rgb-.5;
       float pits=aggregate.a+.27*aggregate.r;
       float weather=.22*aggregate.g+.25*age.g+.24*age.b;
       float nearSlab=1.-smoothstep(19.,65.,1./gl_FragCoord.w);
       float stain=smoothstep(.13,.32,age.g+aggregate.b*.44);
       if(surfaceTile==${lotPaving.toFixed(1)}){
         diffuseColor.rgb*=vec3(.93,.94,.95)+weather+1.03*pits-.16*stain;
         pavementHeight=.009*pits+.005*aggregate.g;
       }else{
         vec2 u=p*vec2(.299,.302)+vec2(.31,.211);
         vec2 cell=floor(u),tile=fract(u);
         float slab=fract(dot(cell,vec2(.3721,.6827)))-.5;
         vec2 seam=(tile-step(.5,tile))*3.34;
         float side=abs(seam.x)<abs(seam.y)?seam.x:seam.y;
         float gap=abs(side)+.016*aggregate.g;
         float joint=1.-smoothstep(.006,.026,gap);
         float bevel=1.-smoothstep(.013,.057,gap);
         float rim=(bevel-joint)*sign(side);
         float rubber=0.;
         if(surfaceTile==${driveSlab.toFixed(1)}){
           vec2 drive=fract(vMapUv*16.)-.5;
           float offset=abs(drive.x*17.77+.33*sin(6.*drive.y)+.16*age.g);
           rubber=(1.-smoothstep(.065,.34,abs(offset-.83)))*(.16+.23*age.g);
         }
         diffuseColor.rgb*=vec3(.95,.944,.929)+.72*weather+.14*slab+.64*pits-.14*stain-rubber+
           nearSlab*(.18*rim-.42*joint-.07*bevel);
         pavementHeight=.005*pits-.01*bevel-.006*joint;
       }
       pavementHeight*=nearSlab;
     }else if(surfaceTile==${mownGrass.toFixed(1)}){
       // Orient each mowing pass to the long axis of its own hole.
       vec2 style=fract(vMapUv*16.);
       float angle=(style.x-.02)*3.27249235;
       vec2 line=vec2(cos(angle),sin(angle));
       vec2 cut=vec2(dot(cityPosition.xz,line),dot(cityPosition.xz,vec2(-line.y,line.x)));
       bool putt=style.y>.6;
       cut*=putt?.95:.37;
       vec2 band=smoothstep(vec2(-.42),vec2(.42),sin(cut))-.5;
       band*=1.-smoothstep(vec2(.5),vec2(2.85),fwidth(cut));
       vec3 tuft=texture2D(lawnMap,cityPosition.xz*.089).rgb-.5;
       float rolling=putt?.17*(band.x+band.y):.38*band.x;
       diffuseColor.rgb*=1.+rolling+.24*tuft.r+.11*tuft.g;
     }else if(surfaceTile==${openWater.toFixed(1)}||surfaceTile==${fountainWater.toFixed(1)}){
       // Filter refracted sunlight by the pixel footprint before it sparkles.
       vec2 pool=cityPosition.xz;
       vec2 drift=vec2(-.36,-.076)*fountainTime;
       vec2 wave=texture2D(lawnMap,(pool+drift)/7.).gb-.5;
       vec2 crossing=texture2D(lawnMap,(pool.yx-drift)/5.+.08*wave).gb-.5;
       float filaments=1.-smoothstep(.008,.061,abs(wave.x+crossing.y));
       float focus=filaments*(1.-smoothstep(.02,.21,length(fwidth(pool))))*(1.-cityStorm);
       vec3 waterNormal=normalize(vec3(.14*(wave.x+crossing.x),1.,.14*(wave.y+crossing.y)));
       vec3 eyeWater=normalize(cameraPosition-cityPosition);
       float grazing=.022+.92*pow(1.-clamp(dot(eyeWater,waterNormal),0.,1.),5.);
       if(surfaceTile==${fountainWater.toFixed(1)}){
       vec2 centre=cityPosition.xz-vec2(956.,1138.);
       centre.x-=clamp(floor(centre.x/6.48+.5),-2.,2.)*6.48;
       float radius=length(centre);
       float eddy=texture2D(gravel,cityPosition.xz*.15+vec2(.047,.021)*fountainTime).r;
       float ripple=sin(radius*11.3-4.6*fountainTime+19.*eddy);
       float froth=(1.-smoothstep(1.29,2.49,radius))*(.82+.18*ripple);
       diffuseColor.rgb=mix(vec3(.074,.382,.419)*(1.+.14*ripple),vec3(.873,.952,.952),froth+.13*pow(max(0.,ripple),5.));
       }else{
         vec3 flow=texture2D(lawnMap,(pool+drift*.78)/57.).rgb-.5;
         diffuseColor.rgb*=1.+.28*wave.y+.24*crossing.x+.35*flow.r;
         float glint=pow(max(0.,dot(reflect(-eyeWater,waterNormal),citySun)),58.);
         diffuseColor.rgb+=vec3(.95,.86,.68)*glint*.48*(1.-cityStorm);
       }
       diffuseColor.rgb=mix(diffuseColor.rgb*(1.+.24*focus),vec3(.53,.72,.84)*(1.-.46*cityStorm),grazing);
     }else if(surfaceTile==${wallStone.toFixed(1)}||surfaceTile==${wallBrick.toFixed(1)}){
       bool fired=surfaceTile==${wallBrick.toFixed(1)};
       vec2 p=vec2(dot(cityPosition.xz,wallAxis),cityPosition.y);
       vec2 blockSize=fired?vec2(.251,.092):vec2(1.24,.57);
       vec2 st=p/blockSize;
       vec2 width=fwidth(st);
       st.x+=mod(floor(st.y),2.)*(fired?.5:0.);
       vec2 edge=min(fract(st),1.-fract(st))*blockSize;
       float joint=min(edge.x,edge.y);
       float fade=1.-smoothstep(.08,.52,max(width.x,width.y));
       float mortar=1.-smoothstep(.001,.009,joint);
       vec2 patina=texture2D(lawnMap,p*.083).gb-.5;
       float salt=texture2D(lawnMap,p*.6).a-.5;
       float block=fract(dot(floor(st),vec2(.3287,.793)))-.5;
       float lip=exp(-104.*edge.y)*sign(fract(st.y)-.5);
       diffuseColor.rgb*=.98+.14*patina.x+.19*patina.y+.31*salt+
                         fade*(block*(fired?.28:.094)+.13*lip-.19*mortar);
       // Slight staining along the base and material variation at block
       // scale survive when the mortar is smaller than a phone pixel.
       diffuseColor.rgb*=.81+.19*smoothstep(.02,1.72,p.y)+.16*patina.x;
       if(fired)diffuseColor.rgb+=vec3(.087,.069,.051)*mortar*fade;
       pavementHeight=fade*((fired?.0062:.0048)*smoothstep(.0,.011,joint)+.0024*salt+.003*block);
     }else if(surfaceTile==${works.roof.toFixed(1)}){
       // UV fractions encode the direction of the eaves and roof type.
       vec2 info=fract(vMapUv*16.);
       float angle=(info.x-.02)*3.27249235;
       vec2 axis=vec2(cos(angle),sin(angle));
       vec2 p=vec2(dot(cityPosition.xz,axis),dot(cityPosition.xz,vec2(-axis.y,axis.x)));
       vec2 px=max(fwidth(p),vec2(.001));
       // One centimetre mineral flecks, uneven weathering and broad damp
       // patches. Mipmaps keep these layers settled as the drone climbs.
       vec3 mineral=texture2D(lawnMap,p/4.7).rgb-.5;
       vec2 rain=texture2D(lawnMap,mat2(.8,.6,-.6,.8)*p/41.).gb-.5;
       float wear=.975+.26*mineral.g+.19*mineral.b+.32*rain.x+.42*rain.y;
       float span=max(px.x,px.y);
       float grainFade=1.-smoothstep(.06,.51,span);
       pavementHeight=.012*mineral.r*grainFade;
       float grit=clamp(.55+.34*mineral.b+.49*rain.x,.18,.9);
       float sheen=0.;
       vec3 eye=normalize(cameraPosition-cityPosition);
       if(info.y<.35){
         // Staggered asphalt tabs with dark laps, sunlit lips and a
         // second scale of colour variation spanning bundles of shingles.
         vec2 st=p/vec2(.405,.194);
         st.x+=floor(st.y)*.5;
         vec2 edge=fract(st);
         float tab=fract(52.982*fract(dot(floor(st),vec2(.06711,.00583))));
         float fade=1.-smoothstep(.038,.166,max(px.x*.55,px.y));
         float slit=1.-smoothstep(.026,.055+px.x,min(edge.x,1.-edge.x));
         float lap=1.-smoothstep(.015,.21+px.y,edge.y);
         float lip=smoothstep(.83,.99,edge.y);
         // Neighbouring bundles age together. Filter the boundaries separately
         // so courses still read after the fine tabs disappear on a phone.
         vec2 bundle=p/vec2(1.62,.582);
         bundle.x+=floor(bundle.y)*.5;
         vec2 f=fract(bundle),fw=clamp(px/vec2(1.62,.582),vec2(.01),vec2(.48));
         vec2 jointDist=min(f,1.-f);
         vec2 cover=smoothstep(vec2(0.),fw,jointDist);
         float bundleFade=1.-smoothstep(.22,1.06,span);
         float tint=fract(52.982*fract(dot(floor(bundle),vec2(.05383,.07711))));
         float course=cos(6.2831853*f.y)*(1.-smoothstep(.14,.45,px.y));
         wear+=.73*mineral.r+.17*mineral.g+
            bundleFade*(.41*(tint-.5)*cover.x*cover.y-.085*course+.15*rain.x);
         sheen=.047*pow(1.-clamp(eye.y,0.,1.),4.);
         pavementHeight+=fade*(.009*lip-.012*lap-.006*slit);
         wear+=fade*((tab-.5)*.39+.113*(edge.y-.5)-.42*lap-.24*slit+.18*lip);
         diffuseColor.rgb*=vec3(1.+.22*rain.x,1.,1.-.19*rain.x);
       }else if(info.y>.65){
         // Folded metal ribs and subtle oil canning between raised edges.
         float rib=fract(p.x/.52);
         float fade=1.-smoothstep(.055,.31,px.x);
         float wave=sin(rib*6.28318);
         float fold=exp(-38.*rib)-exp(-26.*(1.-rib));
         vec3 N=normalize(vec3(axis.x*(.06*wave+.35*fold)*fade,1.,axis.y*(.06*wave+.35*fold)*fade));
         float halfDot=max(0.,dot(N,normalize(eye+citySun)));
         float rim=pow(1.-clamp(dot(N,eye),0.,1.),5.);
         sheen=mix(.33,.13,grit)*pow(halfDot,mix(103.,23.,grit))+.071*rim;
         pavementHeight+=fade*(.016*fold+.004*wave);
         wear+=.16*mineral.r+.12*rain.y+fade*(.42*fold+.08*wave-.13*exp(-36.*abs(rib-.89)));
       }else{
         // Offset membrane rolls. Welds catch a thin line of light
         // alongside their recessed edges. Rain collects in low spots.
         float row=floor(p.y/2.15);
         vec2 st=vec2((p.x+row*5.4)/13.8,p.y/2.15);
         vec2 edge=fract(st)*vec2(13.8,2.15);
         // Resolve each axis independently. A grazing view can still
         // resolve the long seams after the short laps pass below one pixel.
         vec2 fade=1.-smoothstep(vec2(.45,.14),vec2(3.75,1.07),px);
         vec2 join=min(edge,vec2(13.8,2.15)-edge);
         vec2 seamWidth=vec2(.059)+min(vec2(.38),px*.64);
         vec2 line=(1.-smoothstep(vec2(.014),seamWidth,join))*fade*.091/(.065+px*.37);
         float seam=max(line.x,line.y);
         float panel=fract(dot(floor(st),vec2(.3157,.7581)));
         float low=smoothstep(.15,.36,-rain.x-.31*mineral.b);
         float lift=exp(-19.*abs(edge.y-.167))*fade.y;
         vec2 zone=p/vec2(8.6,6.45);
         float patchId=fract(dot(floor(zone),vec2(.3683,.7971)));
         float resolved=1.-smoothstep(.71,3.1,span);
         float repair=smoothstep(.86,.92,patchId)*resolved;
         wear+=.39*mineral.r-.28*low+min(fade.x,fade.y)*(panel-.5)*.35
              -.49*seam+.135*lift+resolved*(patchId-.5)*.12-.165*repair;
         pavementHeight+=.012*lift-.018*seam+.006*repair;
         float spec=max(0.,normalize(eye+citySun).y);
         sheen=(.021+.095*low)*pow(spec,mix(47.,14.,grit));
       }
       diffuseColor.rgb=diffuseColor.rgb*clamp(wear,.38,1.52)+vec3(.84,.92,1.)*sheen*(1.-cityStorm);
     }else{
       // Tile zero is untextured. Its distant mip levels are shared
       // with unrelated atlas entries and can tint a whole parking lot.
       if(surfaceTile!=0.0)diffuseColor*=texture2D(map,vMapUv);
       if(fineFinish>.5&&surfaceTile!=0.0&&surfaceTile!=${leaves.toFixed(1)}&&surfaceTile!=${twigs.toFixed(1)}){
         float course=dot(texture2D(map,vMapUv).rgb,vec3(.3,.59,.11));
         bool bark=surfaceTile==${barkTile.toFixed(1)};
         bool wall=surfaceTile>=${facades[0].toFixed(1)}&&surfaceTile<=${facades.at(-1).toFixed(1)}||
                   surfaceTile>=${district.siding[0].toFixed(1)}&&surfaceTile<=${district.hospital.toFixed(1)};
         float near=1.-smoothstep(9.,38.,1./gl_FragCoord.w);
         if(bark)pavementHeight=near*.030*course;
         else if(wall)pavementHeight=near*.0085*course;
       }
       if(fineFinish>.5&&surfaceTile==0.0&&abs(cityPosition.y-.02)<.11&&length(wallAxis)<.1){
         // Poured aprons, walks and painted bays that share the plain finish.
         float spread=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b))-min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b));
         float paved=1.-smoothstep(.10,.20,spread/max(.04,diffuseColor.r));
         vec2 slab=cityPosition.xz;
         vec4 grain=texture2D(lawnMap,slab/2.9)-.5;
         float close=1.-smoothstep(14.,60.,1./gl_FragCoord.w);
         float cured=fbm(slab*.55+27.);
         diffuseColor.rgb*=1.+paved*(.22*(cured-.5)+.42*close*grain.a+.18*grain.g);
         pavementHeight=paved*close*(.004*grain.a+.002*grain.r);
       }
       if(surfaceTile==${twigs.toFixed(1)}){
         // Averaged leaves lose their edges in the smaller mip levels. Restore
         // the coverage so a tree keeps its fullness as it recedes.
         vec2 span=fwidth(vMapUv)*4096.;
         diffuseColor.a*=1.+.30*max(0.,.5*log2(max(1.,dot(span,span))));
         // Small mip levels mix in the neighbouring atlas cells at the border.
         vec2 cellUV=fract(vMapUv*16.),inset=min(cellUV,1.-cellUV);
         diffuseColor.a*=smoothstep(.012,.03+1.6*max(span.x,span.y)/256.,min(inset.x,inset.y));
         // A flat spray turned nearly edge-on smears into a spike. Let its
         // neighbours, which face the eye, take over before that happens.
         vec3 leafFace=normalize(cross(dFdx(cityPosition),dFdy(cityPosition)));
         diffuseColor.a*=smoothstep(.10,.42,abs(dot(leafFace,normalize(cameraPosition-cityPosition))));
       }
       else if(abs(cityPosition.y+.021)<.0002){
         vec2 lawn=cityPosition.xz;
         vec2 grass=texture2D(lawnMap,lawn/37.).rg-.5;
         float cover=texture2D(lawnMap,lawn/119.).g-.5;
         float stripe=dot(lawn,vec2(.79,.61));
         float nearBand=1.-smoothstep(1.,4.,fwidth(stripe));
         diffuseColor.rgb*=vec3(1.04,1.,.88)+.44*grass.x+.26*grass.y+.38*cover+.048*cos(stripe*.84)*nearBand;
       }
       if(surfaceTile==0.0 && cityPosition.y<.26 && diffuseColor.g>diffuseColor.r*1.14 && diffuseColor.g>diffuseColor.b*1.26){
         diffuseColor.rgb*=turfTint(cityPosition.xz);
         if(fineFinish>.5)pavementHeight=.026*texture2D(lawnMap,cityPosition.xz/2.16).r*(1.-smoothstep(7.,30.,1./gl_FragCoord.w));
       }
     }
     if(fineFinish>.5&&cityPosition.y<=.05)finishNoise=fbm(cityPosition.xz*.8+7.);
     if(fineFinish>.5)dewRough=valueNoise(cityPosition.xz*5.+cityPosition.y*4.);
     if(fineFinish>.5&&cityPosition.y>.05&&surfaceTile!=${leaves.toFixed(1)}&&surfaceTile!=${twigs.toFixed(1)}&&surfaceTile!=${barkTile.toFixed(1)}&&surfaceTile!=${works.roof.toFixed(1)}&&surfaceTile!=${carPaint.toFixed(1)}){
       float upright=smoothstep(.55,.95,length(wallAxis));
       vec2 face=mix(cityPosition.xz,vec2(dot(cityPosition.xz,wallAxis),cityPosition.y),step(.5,upright));
       float patina=fbm(face*.42+3.),soot=.5,streak=.45;
       // Grain and streaks shrink below a pixel down the block. Fade them to
       // their average, then stop computing them.
       float nearWall=1.-smoothstep(45.,85.,1./gl_FragCoord.w);
       if(nearWall>0.){
         soot=mix(.5,fbm(face*2.7),nearWall);
         // Rain draws thin streaks down a wall. Splash darkens its base.
         if(upright>.01)streak=mix(.45,fbm(vec2(face.x*3.1,face.y*.19)+11.),nearWall);
       }
       finishNoise=soot;
       float base=1.-smoothstep(.08,.95,cityPosition.y+.35*(soot-.5));
       diffuseColor.rgb*=1.+.17*(patina-.5)+.09*(soot-.5)-upright*(.17*smoothstep(.52,.80,streak)+.16*base);
       diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.035,1.,.935),upright*patina*.6);
     }
     if(cityPosition.y<.15) diffuseColor.rgb*=ambientField(cityPosition.xz);
     diffuseColor.rgb*=rotorShadow(cityPosition);
    `)
 }
 const bins=new Map(),surfaces=new Map(),treeDetail=new Map(),treeDistance=new Map(),treeCells=[];let special=null,leafBatch=null,treeX=0,treeZ=0;
 const newbin=()=>({v:[],n:[],c:[],u:[],i:[]});
 function batch(x,z,paved=false){
  if(special)return special
  const pool=leafBatch||(paved?surfaces:bins)
  // Flat surface patches share one material and contain few triangles.
  // Merge four-by-four cells while keeping buildings and trees on the
  // finer culling grid. Coordinates and depth offsets stay identical.
  const cell=leafBatch?50:paved?248:62
  const xBlock=Math.floor((leafBatch?treeX:x)/cell),zBlock=Math.floor((leafBatch?treeZ:z)/cell)
  const id=(xBlock+32)*1024+zBlock+64
  let part=pool.get(id)
  if(!part){part=newbin();part.x=(xBlock+.5)*cell;part.z=(zBlock+.5)*cell;pool.set(id,part)}
  return part
 }
 let colors={};function colour(v){return colors[v]||(colors[v]=new T.Color(v))}
 const shapePoint=new V(),shapeNormal=new T.Matrix3(),shapeRotation=new T.Matrix4(),shapeAngles=new T.Euler(),shapeScale=new T.Matrix4();
 function quad(b,v,n,c,id=0){
  if(!id&&Math.abs(n[1])<.09&&v[7]-v[1]>.31){
    if(glassPaint.has(c))id=clearGlass
    else if(v[7]-v[1]>1.68&&Math.abs(v[3]-v[0])+Math.abs(v[5]-v[2])>2.2){
      const k=colour(c)
      id=k.r>k.g*1.58&&k.r>k.b*1.8?wallBrick:wallStone
    }
  }
  const finish=typeof id==='object'?id:null
  if(finish)id=finish.golf?mownGrass:works.roof
  let s=b.v.length/3,u=(id%16+.009)/16,t=1-((id>>4)+.991)/16,h=.982/16;
  if(finish){u=(id%16+finish.u)/16;t=1-((id>>4)+1-finish.v)/16;h=0}
  b.v.push(...v);b.u.push(u,t,u+h,t,u+h,t+h,u,t+h);
  let k=colour(c);for(let a=0;a<4;a++){b.n.push(...n);b.c.push(k.r,k.g,k.b)}
  b.i.push(s,s+1,s+2,s,s+2,s+3)
 }
 // Yaw rotates local x toward +z. A local facade faces +z.
 // Whatever stands on the ground and is drawn is also solid. Trunks, posts and
 // fence panels note themselves here as they are built, so a driver in a yard
 // meets exactly what he can see.
 const solidCells=new Map(),SOLID=16
 let loose=false
 function solid(x,z,r,kind,x2,z2){
  if(loose)return
  const cx=x2===undefined?x:(x+x2)/2,cz=z2===undefined?z:(z+z2)/2
  const cell=Math.floor(cx/SOLID)+','+Math.floor(cz/SOLID),key=Math.round(cx*5)+','+Math.round(cz*5)
  let list=solidCells.get(cell)
  if(!list)solidCells.set(cell,list=new Map())
  if(!list.has(key))list.set(key,{x,z,x2,z2,r,kind,cx,cz})
 }
 function solidsNear(x,z,reach=12){
  const found=[]
  for(let i=Math.floor((x-reach)/SOLID);i<=Math.floor((x+reach)/SOLID);i++)
   for(let j=Math.floor((z-reach)/SOLID);j<=Math.floor((z+reach)/SOLID);j++)
    for(const o of solidCells.get(i+','+j)?.values()||[])if(Math.abs(o.cx-x)<reach&&Math.abs(o.cz-z)<reach)found.push(o)
  return found
 }
 // Ponds and creeks. A road or bridge over them still counts as road.
 let waters=null
 function wet(x,z){
  if(!waters){
   waters=[]
   for(const P of [...BLOCKS.water,...(localGrounds?.ponds||[])]){
    let a=Infinity,b=Infinity,c=-Infinity,d=-Infinity
    for(const [u,v] of P){a=Math.min(a,u);c=Math.max(c,u);b=Math.min(b,v);d=Math.max(d,v)}
    waters.push({P,a,b,c,d})
   }
   if(typeof springfieldStreams!=='undefined')for(const [,P] of springfieldStreams)for(let i=1;i<P.length;i++){
    const [x0,z0,w0]=P[i-1],[x1,z1,w1]=P[i]
    if(!w0||!w1)continue
    const w=(w0+w1)*.05*.8
    waters.push({x0,z0,x1,z1,w,a:Math.min(x0,x1)-w,b:Math.min(z0,z1)-w,c:Math.max(x0,x1)+w,d:Math.max(z0,z1)+w})
   }
  }
  for(const o of waters){
   if(x<o.a||x>o.c||z<o.b||z>o.d)continue
   if(o.P){
    let inside=false
    for(let i=0,j=o.P.length-1;i<o.P.length;j=i++){
     const [u,v]=o.P[i],[U,W]=o.P[j]
     if((v>z)!==(W>z)&&x<(U-u)*(z-v)/(W-v)+u)inside=!inside
    }
    if(inside)return true
   }else{
    const dx=o.x1-o.x0,dz=o.z1-o.z0,t=sat(((x-o.x0)*dx+(z-o.z0)*dz)/(dx*dx+dz*dz||1))
    if(Math.hypot(x-o.x0-t*dx,z-o.z0-t*dz)<o.w)return true
   }
  }
  return false
 }
 function box(x,y,z,w,h,d,c,yaw=0,front=0,side=0,top=0){
  // Low walls, benches, planters and parked cars. Whole buildings are known
  // from their mapped outline instead.
  if(h>=.34&&y-h/2<.8&&y+h/2>.42&&Math.max(w,d)>=.4&&Math.max(w,d)<=16&&Math.min(w,d)<=2.3){
   const long=Math.max(w,d),r=Math.min(w,d)/2,A=w>=d?yaw:yaw+Math.PI/2,e=Math.max(0,long/2-r)
   solid(x-e*Math.cos(A),z-e*Math.sin(A),r,'Object',x+e*Math.cos(A),z+e*Math.sin(A))
  }
  let b=batch(x,z,h===0&&Math.max(w,d)>142),a=cos(yaw),s=sin(yaw),X=a*w*.5,Z=s*w*.5,U=-s*d*.5,V=a*d*.5,l=y-h/2,r=y+h/2;
  let A=[x-X+U,l,z-Z+V],B=[x+X+U,l,z+Z+V],C=[x+X-U,l,z+Z-V],D=[x-X-U,l,z-Z-V]
  let E=[A[0],r,A[2]],F=[B[0],r,B[2]],G=[C[0],r,C[2]],H=[D[0],r,D[2]]
  let fc=Array.isArray(c)?c:[c,c,c,c,c];
  if(h>0){
   quad(b,[...A,...B,...F,...E],[-s,0,a],fc[0],front);quad(b,[...C,...D,...H,...G],[s,0,-a],fc[1],side)
   quad(b,[...D,...A,...E,...H],[-a,0,-s],fc[2],side);quad(b,[...B,...C,...G,...F],[a,0,s],fc[3],side)
   if(special)quad(b,[...D,...C,...B,...A],[0,-1,0],fc[2])
  }
  // Cover broad unassigned roof decks on custom shop and civic boxes.
  // Explicit atlas finishes (including painted helipads) take precedence.
  if(top===works.roof||(!top&&r>3.15&&Math.min(w,d)>3.2&&w*d>28))top=roofFinish(yaw)
  quad(b,[...E,...F,...G,...H],[0,1,0],fc[4],top)
 }
 function plane(x,y,z,w,d,c,a=0,t=0){box(x,y,z,w,0,d,c,a,0,0,t)}
 function shape(x,y,z,geom,w,h,d,c,rx=0,ry=0,rz=0,finish=null){
  const b=batch(x,z),s=b.v.length/3,r=shapeRotation.makeRotationFromEuler(shapeAngles.set(rx,ry,rz)),p=shapePoint,m=geom.attributes,k=colour(c)
  let x0=9e9,x1=-9e9,y0=9e9,y1=-9e9,z0=9e9,z1=-9e9
  shapeNormal.getNormalMatrix(shapeScale.makeScale(w,h,d).premultiply(r))
  for(let i=0;i<m.position.count;i++){
   p.fromBufferAttribute(m.position,i);p.set(p.x*w,p.y*h,p.z*d).applyMatrix4(r);b.v.push(p.x+x,p.y+y,p.z+z);
   if(p.x<x0)x0=p.x;if(p.x>x1)x1=p.x;if(p.y<y0)y0=p.y;if(p.y>y1)y1=p.y;if(p.z<z0)z0=p.z;if(p.z>z1)z1=p.z
   p.fromBufferAttribute(m.normal,i).applyMatrix3(shapeNormal).normalize();b.n.push(p.x,p.y,p.z);if(typeof finish==='number'){
     b.u.push((finish%16+.014+.972*m.uv.getX(i))/16,1-((finish>>4)+.986-.972*m.uv.getY(i))/16)
   }else if(finish&&m.normal.getY(i)>.99)b.u.push((works.roof%16+finish.u)/16,1-((works.roof>>4)+1-finish.v)/16)
   else b.u.push(.04,.97)
   b.c.push(k.r,k.g,k.b)
  }if(geom.index){for(let i of geom.index.array)b.i.push(i+s)}else for(let i=0;i<m.position.count;i++)b.i.push(i+s)
  // Statues, bollards, bins, hydrants and other modelled things on the ground.
  const W=x1-x0,D=z1-z0,big=Math.max(W,D)
  if(y+y0<.8&&y+y1>.45&&y1-y0>.3&&big>.16&&big<7){
   const cx=x+(x0+x1)/2,cz=z+(z0+z1)/2,q=Math.min(W,D)/2,e=big/2-q
   if(e>q*.6)solid(cx-(W>D?e:0),cz-(W>D?0:e),q,'Object',cx+(W>D?e:0),cz+(W>D?0:e))
   else solid(cx,cz,big*.46,'Object')
  }
 }
 const ico=new T.DodecahedronGeometry(1),cyl=new T.CylinderGeometry(1,1,1,12),cone=new T.CylinderGeometry(.36,1,1,10);
 const ball=(x,y,z,r,c,h=1)=>shape(x,y,z,ico,r,r*h,r,c)
 const post=(x,y,z,r,h,c)=>{
  if(h>1.4&&y-h/2<.7&&r<.6)solid(x,z,r,'Post')
  shape(x,y,z,cyl,r,h,r,c)
 }
 // Reuse flat-shaded Blender geometry without adding live scene nodes.
 let lantern
 function roofLight(x,y,z,angle=0){
  lantern??=roofLanternParts.map(([finish,n,encoded])=>{
   const data=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0))
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.BufferAttribute(Float32Array.from(new Int16Array(data.buffer,0,n*3),s=>s*.01),3))
   g.setIndex(new T.BufferAttribute(new Uint16Array(data.buffer,n*6),1))
   const solid=g.toNonIndexed();solid.computeVertexNormals();g.dispose()
   return [solid,finish]
  })
  for(const [geo,color] of lantern)shape(x,y,z,geo,1,1,1,color,0,-angle)
 }
 function mesh(b){
  const geom=new T.BufferGeometry()
  geom.setAttribute('position',new T.Float32BufferAttribute(b.v,3))
  const normal=new Int8Array(b.n.length),uv=new Uint16Array(b.u.length),color=new Uint8Array(b.c.length)
  for(let i=0;i<normal.length;i++){
   normal[i]=Math.round(sat(b.n[i],-1,1)*127)
   color[i]=Math.round(sat(b.c[i])*255)
  }
  for(let i=0;i<uv.length;i++)uv[i]=Math.round(b.u[i]*65535)
  geom.setAttribute('normal',new T.BufferAttribute(normal,3,true))
  geom.setAttribute('uv',new T.BufferAttribute(uv,2,true))
  geom.setAttribute('color',new T.BufferAttribute(color,3,true))
  geom.setIndex(b.i)
  // Release staging arrays as each district converts to typed geometry.
  // Otherwise the last load step holds both copies of every tree and bed.
  b.v=b.n=b.u=b.c=b.i=null
  geom.computeBoundingSphere()
  const m=new T.Mesh(geom,material);m.receiveShadow=true
  if(b.glazing){
    const windows=mesh(b.glazing)
    windows.material=civic.glazing;windows.receiveShadow=false;m.add(windows)
  }
  if(b.civic){
    const type=mesh(b.civic);type.material=civic.material
    type.receiveShadow=false;m.add(type)
  }
  if(b.signs){
    const type=mesh(b.signs);type.material=district.wordMaterial
    type.receiveShadow=false;m.add(type)
  }
  return m
 }
 function model(fn){special=newbin();fn();let m=mesh(special);special=null;return m}
 // Facades include layered cornices, brickwork, windows, awnings and roof equipment.
 const lotSigns=[];let brands=['RECORDS','STUDIO','PRINT SHOP','MARKET','CAFE','BOOKS','SUPPLY','DELI','FLOWERS','BAKERY','BICYCLES','DINER','ARCADE','PIZZA','HARDWARE','GALLERY','COFFEE','MUSIC','SALON','BOUTIQUE','SODA','CO-OP'];
 const awn=['#d45638','#285783','#106e68','#253352','#a44130','#e99827','#317470'];
 const gilliozWindow=tile(q=>{
  ink('#ebd8b0',0,0,256,256)
  for(let [r,col] of [[117,'#ad8256'],[109,'#ffedc7'],[100,'#382840'],[90,'#183350']]){
   q.beginPath();q.arc(128,139,r,PI,2*PI);q.lineTo(128+r,256);q.lineTo(128-r,256);q.closePath();q.fillStyle=col;q.fill()
  }
  q.strokeStyle='#d6b36a';q.lineWidth=3
  for(let i=0;i<=12;i++){q.beginPath();q.moveTo(128,139);q.lineTo(128+99*cos(i*PI/12),139-99*sin(i*PI/12));q.stroke()}
  for(let i=-3;i<=3;i++)ink('#c79c69',128+29*i,139,3,117)
  for(let r of [70,47,42]){q.beginPath();q.arc(128,139,r,0,tau);if(r===42){q.fillStyle='#1961ac';q.fill()}q.stroke()}
  q.fillStyle='#ffe3a2';q.textAlign='center';q.font='62px Anton, sans-serif';q.fillText('G',128,165)
 })
 const marqueeTrim=tile(q=>{
  ink('#e7c492',0,0,256,256)
  for(let x=0;x<9;x++)for(let y=0;y<5;y++){q.beginPath();q.arc(14+28*x,24+52*y,6,0,tau);q.fillStyle='#fffadc';q.fill()}
 })
 function store(x,z,w,d,floors,rot=0,word='',kind=''){
  let a=cos(rot),s=sin(rot),b=Math.floor(rand()*brick.length),tone=pick(awn),roof=pick(['#a26d59','#628889','#8b765b','#c7b796']);
  function f(u,y,v,W,H,D,c,t=0,e=0){box(x+u*a-v*s,y,z+u*s+v*a,W,H,D,c,rot,t,e)}
  walls.push({x,z,w:Math.abs(a)*w+Math.abs(s)*d,d:Math.abs(a)*d+Math.abs(s)*w})
  let shell=['#ffffff','#d4cbd0','#eee0d5','#ece2da',roof]
  if(kind==='glass'){for(let i=0;i<floors;i++)f(0,i*8+4,0,w,8,d,shell,grid,grid);return}
  f(0,2.4,0,w,4.8,d,shell,b%2?shop:shopB,facades[b])
  for(let i=0;i<floors;i++){
   f(0,6.85+4*i,0,w,4,d,shell,facades[b],facades[b])
  }
  const h=4.85+4*floors,tip=pick(['#d5b797','#efdfc6','#a67e68']);
  f(0,h+.08,0,w+.36,.35,d+.37,tip);box(x,h+.38,z,w+.15,.3,d+.1,roof,rot,0,0,roofFinish(rot))
  f(0,h+.68,d/2,w+.4,.5,.48,tip)
  if(rand()>.28&&w>5&&d>4)works.unit(x,h+.53,z,rot,.89)
  if(word==='GILLIOZ'){
   const face=d/2,paper='#f5e5be',red='#c5201d',gold='#ecc472',night='#22314a'
   f(0,h*.5,face+.047,w-.1,h,.11,'#ecd8b4')
   f(0,8.65,face+.108,5.35,6.02,.04,'white',gilliozWindow)
   for(let i of [-1,1]){
    f(i*(w*.47),h/2,face+.207,.48,h,.49,paper)
    for(let y of [.48,3.05,h-.55,h+.21])f(i*(w*.47),y,face+.21,.72,.36,.62,'#c79867')
    f(i*(w*.47),h+1.28,face,.41,1.36,.41,'#eadabc')
    ball(x+i*w*.47,h+1.91,z+face,.38,paper,1.36)
    for(let k of [0,1])f(i*(3.6+k*.59),1.68,face+.14,.47,3.31,.44,k?paper:'#43786b')
    if(h>14){f(i*.94,h-2.62,face+.16,1.58,2.88,.15,'#ae8d65');f(i*.94,h-2.62,face+.25,1.29,2.52,.07,night)}
   }
   for(let k=0;k<9;k++)f(k*.7-2.8,h-.01,face+.22,.31,.48,.54,'#a38254')
   f(0,1.68,face+.13,6.87,3.35,.11,night)
   for(let i=-2;i<=2;i++){
    f(i*1.16,1.5,face+.21,1.16,2.98,.13,'#a56d3b')
    f(i*1.16,1.7,face+.285,1,2.25,.055,i%2?'#3d5264':'#233856')
    f(i*1.16+.39,1.26,face+.34,.058,.51,.12,gold)
   }
   f(0,3.99,face+1.56,w*.855,1.46,3.21,'#423038')
   f(0,4,face+3.2,w*.81,1.18,.13,'white',sign('SINCE 1926','#fff8dc','#31263b',false))
   for(let y of [3.26,4.79])f(0,y,face+1.63,w*.883,.145,3.33,gold)
   for(let i of [-1,1]){
    f(i*w*.426,4.01,face+1.57,.12,1.27,3.07,'white',0,sign('GILLIOZ','#fff6de','#191f3e',false))
    f(i*w*.425,4.06,face+3.18,.42,1.96,.43,red)
    f(i*w*.425,4.06,face+3.4,.16,1.67,.05,'#ffe461')
   }
   f(0,5.7,face+2.98,w*.68,1.86,.43,'white',sign('GILLIOZ',red,'#fff06f'))
   for(let y of [3.26,4.79,6.65])for(let i=-10;i<=10;i++)f(i*w*(y===6.65?.032:.04),y,face+3.34,.088,.111,.072,'#ffffeb')
   // FrontSide atlas has no bottom faces, so give the overhang a downward lit soffit.
   const l=x-w*.42,r=x+w*.42,b=z+face+.01,t=b+3.17
   quad(batch(x,z),[l,3.23,b,r,3.23,b,r,3.23,t,l,3.23,t],[0,-1,0],'white',marqueeTrim)
   return
  }
  const frontStop=stops.find(o=>{let u=o.local({x:x-s*d/2,y:0,z:z+a*d/2});return Math.abs(u.x)<5.58+w*.5&&Math.abs(u.z)<1.22&&Math.cos(o.yaw+rot)>.95})
  if(frontStop&&!['LANDERS','GILLIOZ','FOX'].includes(word)){
    if(!word)pick(brands);rand();
    let signName=['PARK EAST LOFTS','','KEARNEY PRINT','','AVA’S BAKEHOUSE','C-STREET SHIPPING','','','PARK WEST SIGNS','','CORNER CAFÉ','','SOUTHWEST STUDIO'][frontStop.id]
    f(0,2.62,d/2-.012,w-.13,4.323,.011,'#fff',b%2?shop:shopB)
    f(0,4.676,d/2+.063,w-.107,.183,.224,tip)
    if(signName){
      let board=new T.Mesh(new T.PlaneGeometry(w-.32,1.075),new T.MeshBasicMaterial({map:(()=>{let t=Shop.texture(512,64,(p,a,b)=>{p.fillStyle=tone;p.fillRect(0,0,a,b);p.fillStyle='#fff7df';p.font='49px Anton';p.textAlign='center';p.fillText(signName,256,55,475)});return t})()}))
      board.position.set(x-s*(d/2+.08),3.845,z+a*(d/2+.08));board.rotation.y=-rot;scene.add(board);lotSigns.push({frontStop,board})
    }
    return
  }
  for(let i of [-1,1])f(i*(w/2-.27),2.5,d/2,.44,5,.63,tip)
  if(word==='LANDERS'||word==='FOX'){
   if(word==='LANDERS'){f(0,5.9,d/2+.2,w-.5,1.94,.42,'#fff',sign(word,'#bb1820','#ffe055'));return}
   f(0,4.5,d/2+1.38,w*.95,2.3,3.25,'#c22021')
   f(0,4.45,d/2+3.04,w*.91,1.13,.1,'#fff',sign('SPRINGFIELD','#ffffdb','#371928'))
   f(0,5.96,d/2+2.91,w*.91,2.05,.42,'#fff',sign(word,'#bb1820','#ffe055'))
   for(let v of [3.47,5.2,6.98]){f(0,v,d/2+3.16,w*.96,.14,.16,'#ffcd36');for(let i=-9;i<=9;i++)f(i*w/20,v,d/2+3.28,.12,.17,.13,'#ffffdb')}
  }else{
   // Reuse one sign per shop name across the map. Awning tint and facade
   // remain independent. This keeps the 4096 atlas within its 256 cells.
   const name=word||pick(brands),index=brands.indexOf(name)
   const bg=index<0?tone:awn[(index*5+1)%awn.length]
   f(0,4.28,d/2+.14,w-.55,1.3,.32,'#fff',sign(name,bg))
   const hasAwning=rand()>.22,style=((Math.round(x)*7+Math.round(z)*13)%4+4)%4
   const front=d/2
   f(0,1.73,front+.067,w-.86,3.24,.078,'white',style===1||style===3?cornerGlass:style===2?smallShop:b%2?shop:shopB)
   for(const u of [-.295,0,.295])f(u*w,1.73,front+.118,.071,3.22,.121,style===2?'#663f2f':'#344152')
   f(0,.182,front+.142,w-.74,.31,.17,style===2?'#785a43':tip)
   f(0,3.48,front+.057,w-.53,.07,.1,'#c3ad85')
   if(hasAwning&&style!==3){
    f(0,3.48,front+.62,w-.44,.25,1.64,tone)
    f(0,3.22,front+1.34,w-.44,.41,.19,tone)
    if(style===0)for(let i=-4;i<5;i++)f((w-.6)*i/9,3.24,front+1.46,(w-.6)/18,.38,.09,'#f3d8ad')
    if(style===1)for(const u of [-.41,.41])f(u*w,3.197,front+.827,.062,.052,1.381,'#303d49')
    if(style===2)f(0,3.366,front+1.46,w-.41,.051,.14,'#e5bd6a')
   }else if(style===3){
    f(0,3.51,front+.605,w-.55,.137,1.18,'#324147')
    for(const u of [-.39,0,.39])f(u*w,3.471,front+1.106,.41,.063,.119,'#fff0c6')
   }
   if(style===2&&w>10&&d>6){
    for(let j of [-1,1]){
     f(j*w*.39,.181,front+.6,.674,.362,.437,'#735848')
     ball(x+j*w*.39*a-(front+.58)*s,.471,z+j*w*.39*s+(front+.58)*a,.299,'#6fa449',.91)
    }
   }
  }
 }
 function row(x1,x2,z1,z2,dir,f1=1,f2=4,names=[]){
  let side=dir%2!==0,span=side?z2-z1:x2-x1,dep=side?x2-x1:z2-z1;
  let n=names.length||Math.max(1,Math.round(span/13)),w=span/n
  for(let i=0;i<n;i++){let word=names[i]||'',floors=word==="HEER'S"?6:word==='LANDERS'?4:f1+Math.floor(rand()*(f2-f1+1));
   store(side?(x1+x2)/2:x1+(i+.5)*w,side?z1+(i+.5)*w:(z1+z2)/2,w-.12,dep,floors,dir*PI/2,word)}
 }

 const limb=new T.CylinderGeometry(.35,1,1,6),fullLeaf=new T.IcosahedronGeometry(1,1),smallLeaf=new T.IcosahedronGeometry(1)
 // Each crown reuses the city's single atlas and a static mesh. Decouple the leaf noise from storefront choices.
 let seed=74;const roll=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 // Paint identical leaf footprints into albedo and packed relief tiles.
 // RG describes the two folds of a blade, B isolates the water lenses.
 function leaf(q,x,y,v,r,a,relief=false){
   q.save();q.translate(x,y);q.rotate(a)
   const gray=t=>'rgb('+[t,t*.997,t*.91].map(s=>Math.min(255,Math.round(s)))+')'
   const tilt=.28*sin(x*13+y)
   for(const side of [-1,1]){
     const slope=side*.49+tilt
     if(relief)q.fillStyle='rgb('+Math.round(183-65*sin(a)*slope)+','+Math.round(183-65*cos(a)*slope)+',0)'
     else if(r>8){
       const g=q.createLinearGradient(-r,0,r,side*r*.35)
       const t=v*(side>0?.84:1.08)
       g.addColorStop(0,gray(t*.67));g.addColorStop(.56,gray(t));g.addColorStop(1,gray(t*1.17));q.fillStyle=g
     }else q.fillStyle=gray(v*(side>0?.81:1.08))
     q.beginPath();q.moveTo(-r,0)
     if(r>8){
       for(let i=1;i<=18;i++){
         const f=i/18
         q.lineTo((2*f-1)*r,side*r*(.47-.13*f)*(i%2?.94:1)*sin(PI*f)**.82)
       }
     }else q.quadraticCurveTo(-r*.26,side*r*.88,r,0)
     q.fill()
   }
   if(!relief&&r>5){
     q.strokeStyle='rgba(255,255,218,.65)';q.lineWidth=.68
     q.beginPath();q.moveTo(-r,0);q.lineTo(r*.93,0);q.stroke()
     if(r>9){
       q.lineWidth=.38;q.beginPath()
       for(let i=-3;i<3;i++)for(const s of [-1,1]){
         let u=i*.21*r
         q.moveTo(u,0);q.quadraticCurveTo(u+.16*r,.09*s*r,u+.26*r,s*r*(.32-.021*i*i))
       }
       q.stroke()
     }
   }
   if(r>10&&cos(x*5+y)>.15){
     q.translate(.27*r,.16*r);q.rotate(-a)
     const d=r*.115
     function bead(x,y,w,col){q.fillStyle=col;q.beginPath();q.arc(x,y,w,0,tau);q.fill()}
     if(relief)bead(0,0,d,'#bcbcff')
     else{
       bead(0,d*.31,d*1.13,'rgba(20,30,16,.53)')
       bead(0,0,d,'#bccfcc');bead(-d*.19,-d*.15,d*.78,'#647779')
       bead(-d*.4,-d*.45,d*.37,'white');bead(d*.34,d*.48,d*.29,'#faffff')
     }
   }
   q.restore()
 }
 const leaves=tile(q=>{
   ink('#929c8c',0,0,256,256)
   for(let n=0;n<310;n++){
     const x=roll()*256,y=roll()*256,b=100+roll()*106,a=roll()*tau
     for(let j=0;j<12;j++)leaf(q,x+roll()*30-15,y+roll()*27-13,b+roll()*55,4+roll()*5,a+roll()*2)
   }
 })
 function spray(q,relief){
   seed=573
   q.clearRect(0,0,256,256)
   for(let j=0;j<17;j++){
     const a=2.4*j,r=58+roll()*48,u=cos(a),v=sin(a)
     q.strokeStyle=relief?'#bcbc00':'#967f62';q.lineWidth=2.1
     q.beginPath();q.moveTo(128,128);q.quadraticCurveTo(128+r*.49*u-8*v,128+r*.49*v+8*u,128+r*u,128+r*v);q.stroke()
     for(let k=0;k<13;k++){
       const f=.22+.78*k/12,d=f*r,w=16*f*(1-f)
       const b=a+(k===12?0:(k%2?1:-1)*(.65+roll()*.69)),s=9+roll()*7
       leaf(q,128+d*u-v*w+.77*s*cos(b),128+d*v+u*w+.77*s*sin(b),156+roll()*102,s,b,relief)
     }
   }
 }
 const twigs=tile(q=>spray(q,false)), reliefTile=tile(q=>spray(q,true))
 const barkTile=tile(q=>{
   ink('#dbd6c9',0,0,256,256)
   for(let i=0;i<470;i++){
     const x=roll()*256,y=roll()*310-70,h=16+roll()*104
     q.lineWidth=.4+roll()**3*5
     q.strokeStyle=i%3?'rgba(62,46,37,.44)':'rgba(255,247,222,.67)'
     q.beginPath();q.moveTo(x,y)
     for(let j=1;j<=9;j++)q.lineTo(x+sin(y+j*.57)*2+roll()*2,y+j*h/9)
     q.stroke()
   }
 })
 // A crown is a small shaded core inside overlapping leaf sprays. The sprays
 // own the outline, so no flat facet of the core ever reaches the sky. Light
 // follows a rounded mass: warm and bright on top, cool and dark underneath.
 const golden137=2.39996323
 function foliage(b,px,py,pz,ux,uy,uz,vx,vy,vz,n,k,low,high){
  const s=b.v.length/3,u=(twigs%16+.009)/16,t=1-((twigs>>4)+.991)/16,e=.982/16
  b.v.push(px-ux-vx,py-uy-vy,pz-uz-vz,px+ux-vx,py+uy-vy,pz+uz-vz,px+ux+vx,py+uy+vy,pz+uz+vz,px-ux+vx,py-uy+vy,pz-uz+vz)
  b.u.push(u,t,u+e,t,u+e,t+e,u,t+e)
  for(let i=0;i<4;i++){
   const f=i<2?low:high
   b.n.push(n[0],n[1],n[2]);b.c.push(sat(k.r*f),sat(k.g*f),sat(k.b*f))
  }
  b.i.push(s,s+1,s+2,s,s+2,s+3)
 }
 function crown(x,y,z,r,c,h,g=smallLeaf,density=1){
  const a=g.attributes.position,k=colour(c),b=batch(x,z),o=b.v.length/3
  const leafy=r>.32,size=leafy?.66:1
  for(let i=0;i<a.count;i++){
   const u=a.getX(i),v=a.getY(i),w=a.getZ(i),f=(1+.13*sin(8*u+13*w+9*v+z*1.93))*size
   const shade=(leafy?.50:.92)+.28*v+.091*sin(2*x+w*9)
   b.v.push(x+u*f*r,y+v*f*r*h,z+w*f*r)
   b.n.push(u*.9,.28+.77*v,w*.9)
   b.c.push(k.r*shade,k.g*shade,k.b*shade)
   const q=i-i%3,dx=a.getX(q)+a.getX(q+1)+a.getX(q+2),dz=a.getZ(q)+a.getZ(q+1)+a.getZ(q+2)
   const top=Math.abs(a.getY(q)+a.getY(q+1)+a.getY(q+2))>Math.max(Math.abs(dx),Math.abs(dz))
   let horiz=top?u:Math.abs(dx)>Math.abs(dz)?w:u
   b.u.push((leaves%16+.5+.48*horiz)/16,1-((leaves>>4)+.5-.48*(top?w:v))/16)
   b.i.push(o+i)
  }
  if(!leafy)return
  // Spread the sprays evenly over the crown on a golden spiral, then turn,
  // tilt and scale each one from its position. No random seed is consumed.
  const count=Math.max(7,Math.round((r>1.9?30:r>1.04?23:13)*density*(smallScreen?.68:1)))
  const phase=z*1.37+x*.91
  for(let i=0;i<count;i++){
   const v=1-2*(i+.5)/count,ring=Math.sqrt(Math.max(0,1-v*v)),angle=i*golden137+phase
   const nx=ring*sin(angle),nz=ring*cos(angle)
   const reach=.70+.17*sin(i*4.7+phase),w=r*((r>1.04?.50:.62)+.085*sin(i*2.9+x))
   // Tangent frame, leaning so neighbouring sprays cross and never form a shell.
   let tx=cos(angle),ty=0,tz=-sin(angle)
   let sx=-v*nx/Math.max(.2,ring),sy=ring,sz=-v*nz/Math.max(.2,ring)
   const m=Math.hypot(sx,sy,sz)||1;sx/=m;sy/=m;sz/=m
   const lean=.62*sin(i*3.31+phase),roll=i*1.7+x,cr=cos(roll),sr=sin(roll)
   const lx=sx+nx*lean,ly=sy+v*lean,lz=sz+nz*lean,l=Math.hypot(lx,ly,lz)
   const ax=(tx*cr+lx/l*sr)*w,ay=(ly/l*sr)*w,az=(tz*cr+lz/l*sr)*w
   const bx=(lx/l*cr-tx*sr)*w,by=(ly/l*cr)*w,bz=(lz/l*cr-tz*sr)*w
   const X=x+nx*r*reach,Y=y+v*r*reach*h,Z=z+nz*r*reach
   const tone=.80+.33*v+.10*sin(i*5.3+z),normal=[nx*.86,.26+.74*v,nz*.86]
   const paint=i%5===2?colour('#91ad51'):k
   foliage(b,X,Y,Z,ax,ay,az,bx,by,bz,normal,paint,tone*(by>0?.90:1.08),tone*(by>0?1.10:.88))
   // Every third spray stands edge-out and is seen from both sides. These
   // feather the rim where the flat sprays turn away from the eye.
   if(i%3===0){
    const R=r*(.80+.06*sin(i+z)),q=w*.86,cx=x+nx*R,cy=y+v*R*h,cz=z+nz*R
    const ox=nx*q,oy=v*q,oz=nz*q,ux=tx*q,uz=tz*q
    foliage(b,cx,cy,cz,ux,0,uz,ox,oy+.35*q,oz,normal,k,tone*.86,tone*1.12)
    foliage(b,cx,cy,cz,-ux,0,-uz,ox,oy+.35*q,oz,normal,k,tone*.86,tone*1.12)
   }
  }
 }
 const treegreens=['#719d37','#729938','#518442','#88aa46','#4b823b','#457139','#8cab41','#617d31']
 // Fine forks emerge from the main limbs below the leaf clusters.
 function offshoot(b,x,y,z,r,u,v,c){
   const tip=[x+r*u,y+r*.61,z+r*v]
   for(let j=0;j<3;j++){
     const edge=k=>[x+.067*r*sin(k*tau/3),y,z+.067*r*cos(k*tau/3)]
     const a=(j+.5)*tau/3
     quad(b,[...edge(j),...edge(j+1),...tip,...tip],[sin(a),.2,cos(a)],c,barkTile)
   }
 }
 function tree(x,z,r=2.48){
  if(onLot(x,z,1))return;let y=r*2.1,c=pick(treegreens)
  treeX=x;treeZ=z
  const near=x>-172&&x<487&&z>-153&&z<155
  if(near){
   lowerTree(x,y,z,r,c)
   leafBatch=treeDetail
   shape(x,y*.407,z,cone,r*.091,y*.811,r*.096,'#594539',0,0,0,barkTile)
   shape(x,.19,z,cone,r*.132,.43,r*.125,'#4a382c',0,0,0,barkTile)
   for(let k=0;k<3;k++){
    let a=k*2.1+x,xq=x+r*.225*sin(a),zq=z+r*.225*cos(a)
    offshoot(batch(x,z),xq,y*.704,zq,r*.54,sin(a+.8),cos(a+.8),"#786253")
    shape(xq,y*.704,zq,limb,r*.054,r*1.148,r*.054,'#5b4839',.416*cos(a),0,-.416*sin(a),barkTile)
   }
   crown(x,y+.17*r,z,r*1.048,c,1.1,fullLeaf)
   for(let j=0;j<12;j++){
    const theta=j*2.3988+x*.722,yq=y+(.146+sin(j*1.7)*.45)*r,X=x+sin(theta)*r*.745,Z=z+cos(theta)*r*.746
    const radius=r*(.462+.12*sin(j*2.281+z))
    crown(X,yq,Z,radius,j%4===0?treegreens[3]:c,1.06,smallLeaf,.62)
    for(let k=0;k<3;k++){
     const a=theta+k*1.63,xx=X+radius*.58*sin(a),zz=Z+radius*.62*cos(a)
     let ww=.8*radius,hh=.906*radius,u=cos(a)*ww,v=-sin(a)*ww,top=yq+hh*.72,bottom=yq-hh
     quad(batch(x,z),[xx-u,bottom,zz-v,xx+u,bottom,zz+v,xx+u,top,zz+v,xx-u,top,zz-v],[sin(a)*.84,.54,cos(a)*.84],j%3===1?'#97ba59':c,twigs)
    }
   }
   leafBatch=null
   return
  }
  leafBatch=null
  shape(x,y*.45,z,cone,.11*r,y*.9,.11*r,'#816348',0,0,0,barkTile)
  crown(x,y,z,r,c,1.04);crown(x-.3*r,y+.48*r,z+.11*r,.73*r,c,1.07)
  crown(x+.57*r,y-r*.17,z,.7*r,c,.96);crown(x,y-.2*r,z-.6*r,.65*r,c,1.05)
  for(let j=0;j<9;j++){let t=j*2.39+x*.1
    crown(x+.82*r*sin(t),y+r*(.29+sin(t*1.7)*.47),z+.89*r*cos(t),r*(.314+.127*cos(t*4)),j%3?c:'#8bb64a',1.22)
  }
 }
 function lowerTree(x,y,z,r,c){
  solid(x,z,r*.12,'Tree')
  leafBatch=treeDistance
  shape(x,y*.42,z,cone,r*.101,y*.84,r*.104,'#655342',0,0,0,barkTile)
  crown(x,y+.16*r,z,r*1.041,c,1.13)
  for(let j=0;j<7;j++){
   const a=2.3988*j+x*.722,rr=.471+.108*sin(j*2.281+z)
   crown(x+r*.705*sin(a),y+(.145+sin(j*1.7)*.435)*r,z+r*.712*cos(a),r*rr,j%4===0?treegreens[3]:c,1.1,smallLeaf,.55)
  }
 }
 function lamp(x,z){
  if(onLot(x,z))return;const blk='#25344a'
  post(x,2.4,z,.069,4.8,blk);post(x,.6,z,.14,1.2,blk);post(x,.09,z,.28,.18,blk)
  post(x,4.73,z,.24,.16,blk);ball(x,5.1,z,.31,'#fff7c2',1.45);post(x,5.57,z,.34,.11,blk);ball(x,5.68,z,.21,blk,.95)
 }
 function bench(x,z){
  for(let i=0;i<5;i++)box(x,.562,z-.28+.139*i,2.41,.081,.127,i%2?'#986441':'#b57b4c')
  for(let i=0;i<3;i++)box(x,.776+.156*i,z-.31,2.41,.141,.081,i%2?'#986441':'#af7845')
  for(let i of [-1,1]){
   box(x+.89*i,.284,z,.079,.568,.46,'#263437')
   box(x+.89*i,.759,z-.325,.072,.83,.069,'#263437')
   box(x+.89*i,.68,z+.203,.059,.266,.057,'#263437')
   box(x+.89*i,.817,z,.079,.055,.579,'#263437')
  }
 }
 // Keep wear registered to the stalls, using the paving's continuous grit.
 // The salt comes from the slot position so a streamed block never changes.
 function stallWear(x,z,A,seed,base,y){
  const c=cos(A),s=sin(A),b=batch(x,z)
  function point(u,v){return [x+c*u-s*v,y,z+s*u+c*v]}
  if(seed%3===0){
   const u=(seed%31-15)*.019,v=(seed&32?-1:1)*(.85+((seed>>7)&15)*.041)
   const r=.069+((seed>>11)&15)*.009
   // Uneven engine drips with darker centres and feathered edges.
   const a=point(u,v)
   const rim=[[1,.13],[.63,-.82],[-.19,-1.22],[-.79,-.54],[-.88,.57],[.22,.76]].map(([x,z])=>point(u+x*r,v+z*r))
   for(let i=0;i<6;i+=2){
    quad(b,[...a,...rim[i],...rim[i+1],...rim[(i+2)%6]],[0,1,0],base,lotPaving)
    for(let n=b.c.length-12;n<b.c.length-9;n++)b.c[n]*=.51
   }
   plane(x+c*(u+.27)-s*v,y,z+s*(u+.27)+c*v,.041,.072,'#686867',A+.41,lotPaving)
  }
  if((seed&7)===1){
   const bend=(seed&16?1:-1)*.18,d=(seed&32)?1:-1
   for(const k of [-1,1]){
    const u=k*.77
    quad(b,[...point(u-d*.147+bend,2.34*d),...point(u+d*.147+bend,2.34*d),
     ...point(u+d*.119,.54*d),...point(u-d*.119,.54*d)],[0,1,0],base,lotPaving)
    for(let n=b.c.length-6;n<b.c.length;n++)b.c[n]*=.81
   }
  }
 }
 // Polished wheel paths turn out of the aisle and fade into selected bays.
 function aisleWear(X,Z,c,s,j,d,seed){
  const b=batch(X,Z),sign=(seed&64)?1:-1
  for(const track of [-.78,.78]){
   const radius=Math.min(3.65,d*.5-3.18)+track
   function edge(t,k){
    const a=t*PI*.5,r=radius+.185*k
    const u=sign*(r*sin(a)-(radius-track)),v=j*(d*.5-3.02-r*cos(a))
    return [X+c*u-s*v,-.001,Z+s*u+c*v]
   }
   for(let i=0;i<6;i++){
    const k=sign*j,u=i/6,v=(i+1)/6
    quad(b,[...edge(u,-k),...edge(v,-k),...edge(v,k),...edge(u,k)],[0,1,0],'#85868a',lotPaving)
    for(let n=0;n<12;n++)b.c[b.c.length-12+n]*=1-.14*sin(PI*(n<3||n>=9?u:v))
   }
  }
 }
 function parking(x,z,w,h){
  plane(x,.008,z,w,h,'#83818a',0,lotPaving);for(let i=0;i<w-2;i+=3.5)plane(x-w/2+i,.019,z,.087,Math.min(h,11),'#e9dfda')
  for(let i=0;i<w-3;i+=3.5){
   const X=x-w/2+i+1.7
   if(h>5)stallWear(X,z,0,Math.abs(Math.round(X*731+z*11)),'#83818a',.013)
   if(rand()>.46)car(X,z,0)
  }
 }
 function car(x,z,yaw){
  compact(x,z,yaw,pick(['#a73531','#307289','#162947','#7f9ab2','#f7eed9','#dedcd7','#f4b431','#95bac9']))
 }
 function park(x,z,w,h,n=8){
  plane(x,.009,z,w,h,'#89ad62')
  plane(x,.012,z,w,2.36,'#c6b99c')
  plane(x,.015,z-1.22,w,.058,'#9b8e70');plane(x,.015,z+1.22,w,.058,'#9b8e70')
  for(let i=0;i<n;i++){
   const a=x+(rand()-.5)*(w-5),b=z+(rand()-.5)*(h-5),r=2+rand()*1.47
   tree(a,Math.abs(b-z)<1.35?b+Math.sign(b-z||1)*1.62:b,r)
  }
  if(w>23)for(let j of [-1,1]){
   const a=x+j*w*.25,b=z-2.138
   bench(a,b)
   if(!onLot(a,b,1.13)){
    plane(a,.014,b,3.517,1.62,'#bfaa83')
    for(let i=-2;i<=2;i++){
     const u=a+i*.584,v=b+j*.72
     ball(u,.189,v,.39,i%2?'#617f4b':'#4e7247',.656)
     if(i%2===0)ball(u,.362,v,.091,j>0?'#e6b34d':'#ad79a6',.85)
    }
   }
  }
 }
 // Springfield Shift festival route. All signs are part of the world.
 const hoardings=[],panels=[];
 function artPanel(i,head,tag,base,top,ink,strip){
  const board=document.createElement('canvas');board.width=1024;board.height=256;
  let q=board.getContext('2d'),gr=q.createLinearGradient(0,210,1024,40);
  gr.addColorStop(0,base);gr.addColorStop(.9,top);q.fillStyle=gr;q.fillRect(0,0,1024,256)
  if(flightEdition){
   // Type-only campaigns keep both sides legible on a phone in flight.
   const store=i===8||i===11,company=i===7
   const dark=company?'#161f2c':store?'#25183e':i%2?'#073c39':'#102c51'
   const light=i===4||i===11
   q.fillStyle=light?'#fff4db':dark;q.fillRect(0,0,1024,256)
   q.textAlign='center';q.textBaseline='middle'
   q.fillStyle=light?dark:'#fff9ed'
   q.font=store?'bold 104px DM, sans-serif':company?'bold 112px DM, sans-serif':'bold 142px Georgia, serif'
   q.fillText(store?'digitaldollarstore.org':company?'J-Dawgs Industries':'Human Hands',512,store||company?124:97,934)
   if(!store&&!company){
    q.fillStyle=light?'#86521e':i%2?'#a9ead8':'#ffe0a1'
    q.font='bold 53px DM, sans-serif'
    q.fillText(i===0?'humanhands.digital':head,512,203,892)
   }
  }else{
  q.save();q.transform(1,0,-.32,1,0,0)
  for(let j=0;j<3;j++){q.fillStyle=j===1?'#ffffff40':strip;q.fillRect(1030+32*j,0,20,256)}
  q.fillStyle=strip;q.fillRect(264,168,711,69);
  q.restore()
  q.save();q.fillStyle=ink;q.font='132px Anton, sans-serif';q.textAlign='center';q.fillText(head,595,148,714);
  q.fillStyle=ink==='#fff9ed'?'#12254e':'#fff9ed';q.font='bold 54px DM, sans-serif';q.fillText(tag,556,222,662);q.restore()
  if(i===8){
   q.fillStyle='#ffdc4a';q.beginPath();q.arc(117,128,101,0,7);q.fill();q.fillStyle='#151948';q.font='162px Anton, sans-serif';q.fillText('$',71,193)
  }else if(i===9){
   q.fillStyle='#fbeab7';q.font='85px Anton, sans-serif';q.textAlign='center';q.fillText('J-DAWGS',123,155,202)
  }else if(i===7){
    q.save();q.fillStyle=strip;q.beginPath();q.moveTo(34,20);q.lineTo(220,20);q.lineTo(179,209);q.lineTo(96,239);q.lineTo(12,196);q.fill()
    q.transform(1,0,-.14,1,0,0);q.fillStyle=base;q.font='129px Anton, sans-serif';q.fillText('JD',71,174,127);q.restore()
  }else if(emblem?.naturalWidth){
   q.save()
   q.beginPath();q.roundRect(21,47,203,161,13);q.clip()
   q.drawImage(emblem,21,47,203,161)
   q.restore()
  }else{
   q.save();q.translate(-4,-5);q.scale(3.9,3.9);q.fillStyle=ink;
   q.fill(new Path2D('M21 38 14 29c-2-3-7-1-5 4l11 18c6 10 26 10 30-4l6-23c2-6-5-7-7-2l-4 13 2-23a3.5 3.5 0 0 0-7-.5L38 30 37 9a3.7 3.7 0 0 0-7 .3L31 30 26 14c-1.4-5-8-3.5-7 1.5l5 20Z'));q.restore()
  }
  }
  let t=new T.CanvasTexture(board);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
  panels.push(new T.MeshBasicMaterial({map:t}))
 }
 const milk='#fff9ed',deep='#082559',saffron='#ffcf37'
 artPanel(0,'HUMAN HANDS','HUMANHANDS.DIGITAL','#154fd4','#0a348c',milk,saffron)
 artPanel(1,'NEED A HAND?','HUMANHANDS.DIGITAL','#ffbf1b','#ffe872',deep,deep)
 artPanel(2,'STAY OPEN.','HUMAN HANDS  •  POST A PICKUP','#0b4649','#02877b',milk,'#66f8c6')
 artPanel(3,'YOU SET THE PRICE','HUMAN HANDS','#164dd2','#052d91',milk,saffron)
 artPanel(4,'POST A JOB','HUMANHANDS.DIGITAL','#ffc127','#ffe476',deep,deep)
 artPanel(5,'GET YOUR DAY BACK','HUMAN HANDS','#1249ab','#061d44',milk,saffron)
 artPanel(6,'BE A HAND','HUMANHANDS.DIGITAL  •  18+','#087e70','#124b5e',milk,'#7df9c0')
 artPanel(7,'J-DAWGS','INDUSTRIES LLC','#191829','#511737',milk,'#ffad34')
 artPanel(8,'DIGITAL DOLLAR STORE','digitaldollarstore.org','#401194','#151948',milk,'#49fbd4')
 artPanel(9,'TRADING POST','jdawgsindustries.com','#713011','#381d14',milk,'#ffdf9e')
 artPanel(10,'CHECK A PROPERTY','HUMAN HANDS  •  PHOTO GIGS','#0a2a50','#004da0',milk,saffron)
 artPanel(11,'ONE BOX TO MOVE?','HUMANHANDS.DIGITAL','#ffc935','#fff6b0',deep,deep)
 artPanel(12,'SHOWING AT FIVE?','HUMAN HANDS  •  YARD SIGNS','#006549','#053e47',milk,'#9cf6cc')
 artPanel(13,'POST A QUICK GIG','HUMANHANDS.DIGITAL','#02254c','#1849b3',milk,saffron)
 const signBoard=new T.PlaneGeometry(1,1);
 const flightCampaign=[0,8,1,4,7,5,11,13,0,3,8,6,10,12]
 function billboard(x,z,y,width,rot,index,other=index,arch=false,monopole=false,roof=null){
  if(flightEdition){
   const n=hoardings.length
   index=flightCampaign[n%flightCampaign.length]
   other=flightCampaign[(n+6)%flightCampaign.length]
  }
  if(arch)y+=.58;
  const dx=cos(rot),dz=sin(rot),h=width/4,steel='#1a3049',lightsteel='#697281';
  let frame=new T.Group();frame.position.set(x,y,z);frame.rotation.y=-rot;
  let rack=model(()=>{
   box(0,0,0,width+.3,h+.29,.285,steel)
   for(let k of [-1,1]){
    box(0,k*(h/2+.122),0,width+.42,.063,.35,lightsteel)
    box(width*.48*k,0,0,.095,h+.34,.39,steel)
    if(!arch)for(let i of [-.33,0,.33]){
     box(i*width,h/2+.173,k*.44,.079,.1,.94,steel)
     box(i*width,h/2+.15,k*.9,.97,.23,.205,lightsteel)
     box(i*width,h/2+.063,k*.915,.893,.099,.22,'#ffffbc')
    }
   }
  });frame.add(rack);
  for(let k of [1,-1]){
   let face=new T.Mesh(signBoard,panels[k===1?index:other]);face.position.z=k*.158;face.scale.set(width,h,1);face.rotation.y=k===1?0:PI;frame.add(face)
  }
  // Supports move in and out of the view with the face. No detached poles.
  frame.add(model(()=>{
   if(roof!==null){
    const base=roof-y
    for(const k of [-.36,0,.36]){
     box(k*width,base+.14,0,1.17,.53,1.68,'#8d9294')
     box(k*width,base+.41,0,.79,.088,1.29,lightsteel)
     box(k*width,base*.5,0,.258,-base,.282,steel)
    }
    box(0,-h*.5-.32,0,width*.86,.234,.76,steel)
   }else if(arch){
    for(let i of [-1,1]){
     box(i*6.66,-y*.5,0,.24,y,.41,steel)
     box(i*6.66,1.05-y,0,.46,2.1,.57,'#224e99')
     for(let j=0;j<3;j++)box(i*6.66,1.6+j*.2-y,0,.478,.096,.59,'#ffc436')
    }
   }else if(monopole){
    const H=y-h*.5
    post(0,-y+H*.5,0,.536,H,steel)
    post(0,.48-y,0,.794,.96,'#90979c')
    for(let j of [-1,1]){
     box(0,-h*.5-.4,j*.35,width*.85,.62,.27,steel)
     box(0,-h*.5-.27,j*.54,width*.962,.083,.96,lightsteel)
     for(let v=-6;v<=6;v+=2)box(v,-h*.5-.18,j*.82,.077,.365,.07,steel)
     box(0,-h*.5+.01,j*.82,12.06,.059,.054,steel)
    }
   }else{
    for(let j of [-.35,.35])box(width*j,-(y+h*.5)*.5,0,.36,y-h*.5,.272,steel)
    box(0,-h*.51-.44,0,width*.89,.19,1.15,steel)
   }
  }))
  hoardings.push({x,z,frame,arch,roof});scene.add(frame)
 }
 // Use actual flat roof outlines, avoiding civic buildings and landmark
 // shells. A double-sided rack follows the longest suitable parapet.
 function rooftopCampaign(hosts){
  const stops=airCircuit.positions,spots=[]
  const protectedSites=new Set(CIVIC.sites.flatMap(s=>s[5]).map(id=>BLOCKS.buildings[id]))
  for(const host of hosts){
   const [x,z,w,d,,levels,k,dm,P]=host
   // Keep advertising out of the sightline above the Landers cornice.
   if(x>72&&x<146&&z>28&&z<153)continue
   if(protectedSites.has(host)||dm<44||dm>208||Math.max(w,d)<19||Math.min(w,d)<9||k<1||k>3)continue
   let dist=Infinity,focus
   for(const a of stops){
    const r=(x-a.x)**2+(z-a.z)**2
    if(r<dist){dist=r;focus=a}
   }
   const city=x>-950&&x<1540&&z>-2320&&z<1320
   if(dist>(city?575:385)**2||dist<62**2)continue
   let best
   for(let i=0;i<P.length;i+=2){
    const j=(i+2)%P.length,dx=(P[j]-P[i])*.1,dz=(P[j+1]-P[i+1])*.1
    const len=Math.hypot(dx,dz)
    if(len<18.5)continue
    const c=dx/len,s=dz/len,width=Math.min(30,len-2.5)
    const u=(P[i]+P[j])*.05-s*1.72,v=(P[i+1]+P[j+1])*.05+c*1.72
    const score=width*(.51+.49*Math.abs(s*sin(focus.heading)+-c*cos(focus.heading)))
    if(best&&best.score>=score)continue
    // All six footing ends must be on the inside of this footprint.
    let fits=true
    for(const t of [-.36,0,.36])for(const y of [-.92,.92]){
     const a=10*(u+c*t*width-s*y),b=10*(v+s*t*width+c*y)
     let inside=false
     for(let m=0,n=P.length-2;m<P.length;n=m,m+=2)
      if((P[m+1]>b)!==(P[n+1]>b)&&a<P[m]+(b-P[m+1])*(P[n]-P[m])/(P[n+1]-P[m+1]))inside=!inside
     if(!inside)fits=false
    }
    if(fits)best={x:x+u,z:z+v,angle:Math.atan2(dz,dx),width,H:dm*.1,score}
   }
   if(best)spots.push({...best,priority:best.score+dm*.032-Math.sqrt(dist)*.034,city})
  }
  const chosen=[]
  for(const a of spots.sort((a,b)=>b.priority-a.priority)){
   const {x,z,H,width,angle}=a
   if(chosen.some(b=>(x-b.x)**2+(z-b.z)**2<(a.city?202:250)**2))continue
   billboard(x,z,H+1.44+width/8,width,angle,0,0,false,false,H)
   chosen.push(a)
  }
  stats.rooftopAds=chosen.length
 }
 // Every tile has a deterministic seed. Retire distant vertex buffers as
 // we go. No extra fetches or address lookup while playing.
 const active=new Map(),slab=new T.BoxGeometry(1,1,1)
 const shopFaces=[]
 let signs3d,railway,hq
 const clearFront=(x,z)=>(x>-452&&x< -391&&z> -2258&&z< -2174)||
   (Math.abs(z+2343.05+.081*(x+517.8))<10&&Math.abs(x+517.8)<214)
 let roadDetails,civic,curb,lotScene
 const ground=new T.Mesh(new T.PlaneGeometry(4400,4400,72,72),physical
  ?new T.MeshStandardMaterial({color:'#8ea963',roughness:.95,metalness:0,envMapIntensity:.45,polygonOffset:true,polygonOffsetFactor:0,polygonOffsetUnits:22})
  :new T.MeshLambertMaterial({color:'#8ea963',polygonOffset:true,polygonOffsetFactor:0,polygonOffsetUnits:22}))
 ground.material.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,horizon.geography)
   shader.uniforms.aircraft=aircraft;shader.uniforms.beam=citySun
   shader.uniforms.fineFinish=fineFinish;shader.uniforms.grainField={value:grainField}
   shader.uniforms.lawnMap={value:lawnMap}
   shader.uniforms.canopyShade={value:shadeMap}
   shader.vertexShader='varying vec2 turf;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nturf=(modelMatrix*vec4(position,1.0)).xz;')
   shader.fragmentShader=screenColor.functions+horizon.airShader+horizon.landscapeShader+soilStyle+'varying vec2 turf;\n'+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=turfTint(turf)*ambientField(turf)*rotorShadow(vec3(turf.x,-.088,turf.y))*.91;diffuseColor.rgb=farGround(diffuseColor.rgb,turf);')
    .replace('#include <common>','#include <common>\n'+airTone)
    .replace('#include <normal_fragment_maps>',`
     #include <normal_fragment_maps>
     if(fineFinish>.5){
       // Blades and tufts catch low light at the player's feet.
       float blade=.026*texture2D(lawnMap,turf/2.16).r*(1.-smoothstep(7.,30.,1./gl_FragCoord.w));
       vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
       vec3 ex=cross(dy,normal),ey=cross(normal,dx);
       float area=dot(dx,ex);
       normal=normalize(normal-sign(area)*(dFdx(blade)*ex+dFdy(blade)*ey)/max(abs(area),1.e-8));
     }`)
    .replace('#include <fog_fragment>',`
       if(aerialTexture>.5){
         float eye=distance(turf,cameraPosition.xz);
         if(eye>1140. && grainAtPixel()<smoothstep(1140.,1730.,eye))discard;
         gl_FragColor.rgb=mix(gl_FragColor.rgb,airTone(eye),flightHaze(eye));
       }else{
         #include <fog_fragment>
       }
    `)
 }
 ground.receiveShadow=true;ground.rotation.x=-PI/2;scene.add(ground)
 const metal='#777e84',chalk='#f7f7e2',golden='#ffd045'
 function clearRoad(x,z,r=0,skip){
   let clear=true
   Streets.nearby(x,z,r+60,k=>{
    if(!clear)return
    for(let t of k.roads)if(t!==skip){
      const a=x-t.x,b=z-t.z,along=Math.max(0,Math.abs(a*t.dx+b*t.dz)-t.len*.5)
      if(Math.hypot(along,a*t.dz-b*t.dx)<t.e.half+r){clear=false;break}
    }
   })
   return clear&&!onLot(x,z,r)
 }
 // Low plantings along the main display windows leave the signage readable.
 const shopWindows=[[2660,-1337,32],[-5034,-2437,25],[1299,6747,18],[-205,5184,44],[-248,5187,26],[-371,6766,28],[-1790,-1907,13],[1452,2975,16],
 [-4791,-333,24],[173,-745,26],[510,-702,22],[613,-702,21],[1031,-714,37],[-1901,-634,21],
 [661,-970,36],[660,-934,26],[1355,-656,34],[1417,1142,28],[1404,893,25],[1389,900,25],[2193,4659,38],[2322,4663,36],[885,788,21],...PLAZAS.centers.filter(t=>t[4].length).map(t=>[t[4][0],t[4][1],18]),...localGrounds.stores.map(([,x,z])=>[x,z,22]),[1420,3262,37],[1197,7076,34],[207,-1882,36],...localGrounds.hospitalSigns.map(([,x,z])=>[x,z,15]),...localGrounds.apartmentSigns.map(([,x,z])=>[x,z,11]),[748,2249,12],...localGrounds.entries.map(([,x,z])=>[x,z,17]),[-3546,4169,20],[797,7859,15],[-26,1365,14],[2507,3845,13],[2434,3844,13],[211,176,21],[238,165,11],[-2200,37,18],[656,1358,22],[339,-947,34],[192,530,23],[-2616,-3565,22],[-242,4883,39],[-324,4991,30],[-2189,5356,43],[-2121,5580,28],
  [194,-2306,16],[-113,-2277,11],[1401,-61,21],[-1611,2925,24],[-2504,5388,27],
  [-2242,4738,31],[-2179,4727,17],[2669,-23,19],[-2865,2877,43],[-1959,7862,31],[382,5449,23],[2613,3305,21],[-337,7243,16]]
 const displayFront=(x,z)=>shopWindows.some(([a,b,r])=>Math.abs(x-a)<r&&Math.abs(z-b)<r)
 // Break the outline with small sprays of leaves near the major streets.
 // Use the shared cutout texture and no extra meshes or random samples.
 function sprays(x,y,z,r,c){
   const b=batch(x,z)
   for(let j=0;j<11;j++){
    const a=2.399*j+z,u=sin(a),v=cos(a)
    const elevation=sin(j*1.18+x)*.79
    const rr=r*(1.06-.41*elevation*elevation)
    const X=x+rr*u,Z=z+rr*v,Y=y+r*elevation,h=r*(.67+.16*cos(j+z)),w=.95*h
    quad(b,[X-v*w,Y-h,Z+u*w,X+v*w,Y-h,Z-u*w,X+v*w,Y+h,Z-u*w,X-v*w,Y+h,Z+u*w],[u,.41+.3*elevation,v],j%3?c:'#98b44e',twigs)
   }
 }
 // Keep the main Outdoor World entrance visible across the lot. Use
 // low planting on the viewing axis and retain the trees at its edges.
 const outdoorView=(x,z)=>x< -262&&x> -379&&z>3141&&z<3223
 // Low planting on the Chestnut approach frames the clock face from
 // the Charger's seated eye level. Both sidewalk and lot trees use it.
 const clockApproach=(x,z)=>x>1035&&x<1068&&z> -681&&z< -668
 function shrub(x,z,r,arterial=false){
  if(clockApproach(x,z))r=Math.min(r,.89)
  if(outdoorView(x,z))r=Math.min(r,.38)
  if(lotScene?.near(x,z,3.04)||displayFront(x,z)){
    if(lotScene?.near(x,z,3.04)||localGrounds.entries.some(([,a,b])=>Math.hypot(a-x,b-z)<18)||Math.hypot(-3546-x,4169-z)<23||Math.hypot(-2205-x,37-z)<12){
      // Preserve the street's seed without covering a low entry sign.
      for(let n=0;n<5;n++)rand()
      return
    }
    r*=.205
  }
  const c=pick(treegreens)
  if(arterial&&r>1.1){
    const mid=r*1.55
    for(let j=0;j<3;j++){
     const a=x+j*2.094
     shape(x+.203*r*sin(a),mid,z+.203*r*cos(a),limb,r*.057,r*1.05,r*.057,'#594133',.449*cos(a),0,-.449*sin(a),barkTile)
    }
    sprays(x,r*2.12,z,r,c)
  }
  shape(x,r*.83,z,cone,r*.104,1.67*r,r*.099,'#694b3e',0,0,0,barkTile)
  crown(x,r*2,z,r,c,1.15)
  for(let i=0;i<4;i++){
    const a=2.399*i+z,f=r*(.59+.11*sin(x+i)),u=x+sin(a)*r*.64,v=z+cos(a)*r*.64,y=r*(1.65+rand()*.8)
    crown(u,y,v,f,i===2?treegreens[2]:c,1.24)
    const X=f*.91*cos(a),Z=-f*.91*sin(a)
    quad(batch(u,v),[u-X,y-f,Z+v,u+X,y-f,v-Z,u+X,y+f,v-Z,u-X,y+f,Z+v],[sin(a),.25,cos(a)],c,twigs)
  }
 }
 // Share exactly the same asphalt profile between streamed detail and
 // the middle ring. Butt consecutive straight subdivisions together, and
 // extend the cap only at surveyed corners, following the painted grade.
 function roadBed(t,worn=false){
  const {x,z,e,dx,dz,len,h,dy,a,b}=t,w=e.half,r=len*.5
  const cap=p=>!p?0:(e.bridge||h>1||dy)? .46:p.arms.length>2?Math.min(w,4):1.5
  const u=-r-cap(a),v=r+cap(b),sx=dz*w,sz=dx*w
  const y=h+.011+e.cls*.0007,lo=y+dy*u/len,hi=y+dy*v/len
  quad(special,[x+u*dx-sx,lo,z+u*dz+sz,x+v*dx-sx,hi,z+v*dz+sz,
                x+v*dx+sx,hi,z+v*dz-sz,x+u*dx+sx,lo,z+u*dz-sz],
       [-dx*dy/len,1,-dz*dy/len],e.cls===8?'#dedcd2':'#fff',worn?travelled:asphalt)
  if(worn){
    // The procedural material needs no longitudinal UV. Store width
    // there instead of overlaying one almost coplanar quad per lane.
    const width=(travelled%16+(e.lanes%2)*.5+w/(16*e.laneWidth))/16
    for(let i=special.u.length-8;i<special.u.length;i+=2)special.u[i]=width
  }
 }
 function street(t){
  const {x,z,dx,dz,len:L,e,h,dy}=t,A=Math.atan2(dz,dx),w=e.half,r=L/2
  const left=t.a?.arms.length>2?Math.max(...t.a.arms.filter(a=>a.base!==e.base).map(a=>a.half),1)+.67:0
  const right=t.b?.arms.length>2?Math.max(...t.b.arms.filter(a=>a.base!==e.base).map(a=>a.half),1)+.67:0
  const run=L-left-right,m=(left-right)*.5,bridge=e.bridge||h>1
  const pt=(s,f,y=0)=>[x+s*dx-f*dz,h+dy*s/L+y,z+s*dz+f*dx]
  function ribbon(s,f,l,d,y,col,tile=0){
    if(l<.03)return
    let u=s-l*.5,v=s+l*.5,p=f+d*.5,q=f-d*.5
    quad(special,[...pt(u,p,y),...pt(v,p,y),...pt(v,q,y),...pt(u,q,y)],[-dx*dy/L,1,-dz*dy/L],col,tile)
  }
  const spine=/^(West Bypass|Chestnut Expy|Campbell Ave|National Ave|Glenstone Ave|Kansas Expy|Sunshine St|Kearney St|Republic Rd|Battlefield Rd)$/.test(e.base)
  if(e.circle?.square)return
  const worn=spine&&run>1.5&&!e.circle&&!e.ramp
  roadBed(t,worn)
  if(worn){
   // Shallow gutter seams, rolled concrete curb and a weathered edge band.
   if(!bridge)for(let j of [-1,1]){
     const verge=e.one&&j<0
     ribbon(m,j*(w-.099),run,.194,.024,verge?'#888571':'#938e83',concrete)
     ribbon(m,j*(w-.216),run,.037,.024,'#282a2b')
     ribbon(m,j*(w+.125),run,.238,.072,verge?'#c5bd9f':'#c9c8bb',concrete)
     let l=m-run*.5,k=m+run*.5,P=j*(w+.006)
     const end=j===1?[l,k]:[k,l]
     quad(special,[...pt(end[1],P,.014),...pt(end[0],P,.014),...pt(end[0],P,.072),...pt(end[1],P,.072)],[j*dz,0,-j*dx],'#736e63')
     if(verge&&run>21){
       for(let t=l+9;t<k-7;t+=12){
         const [X,,Z]=pt(t,-w-2.7)
         if(!clearRoad(X,Z,2.2)||clearFront(X,Z)||displayFront(X,Z))continue
         plane(X,-.014,Z,5.6,1.85,'#715c43',A)
         for(let a=-2;a<=2;a++){
           const r=.62+.105*sin(a+X)
           crown(X+a*dx,.39,Z+a*dz,r,a%2?'#5d7939':'#79964a',.78)
         }
       }
     }
     if(!verge)ribbon(m,j*(w+2.293),run,.103,.016,'#aea99b')
   }
  }
  if(e.circle){
    // Each mapped arc is one way. No yellow centreline, random lamp or
    // straight sidewalk segment may cut across the circulating lane.
    if(e.lanes===2)for(let i=-r;i<r;i+=6){
      let n=Math.min(2.03,r-i);ribbon(i+n/2,0,n,.114,.035,chalk)
    }
    if(!e.circle.square)ribbon(0,-w+.29,L+.035,.12,.03,chalk)
    return
  }
  if(run>0&&e.cls!==8){
   const stripe=(i,f,y=.028)=>ribbon(m,i,run,.121,y,f)
   for(let side of [-1,1]){
    if(e.wide||e.ramp)stripe(side*(w-.28),e.one&&side<0?golden:chalk)
    if(!e.one&&e.cls>1)stripe(side*(e.lanes%2&&e.lanes>2?1.63:.11),golden,.031)
    if(bridge){
     const [u,y,v]=pt(m,side*(w+.22),.036)
     if(side>0){
       const [sx,sy,sz]=pt(m,0)
       shape(sx,sy-.354,sz,slab,run+.22,.68,w*2+.8,'#827d76',0,-A,Math.atan2(dy,L))
     }
     // A graded approach with an intersecting side road needs an
     // open shoulder. A concrete parapet belongs on the bridge deck.
     if(e.bridge)shape(u,y+.39,v,slab,run,.81,.31,'#bdb7ac',0,-A,Math.atan2(dy,L))
    }else if(e.cls<6&&(!e.one||side===1)){
     ribbon(m,side*(w+1.16),run,2.32,.006,'#d9d4c7',concrete)
     ribbon(m,side*(w+.09),run,.18,.029,'#cbc9c0')
    }
   }
   if(bridge&&h>3&&L>27&&clearRoad(x,z,w,t))box(x,h*.49,z,1.9,h-.5,w*1.49,'#999790',A)
   for(let i=1;i<e.lanes;i++){
     if(!e.one&&Math.abs(i-e.lanes/2)<.99)continue
     for(let k=-r+left+1.75;k<r-right;k+=10.3)ribbon(k,(i-e.lanes*.5)*e.laneWidth,Math.min(3.31,r-right-k+1.5),.129,.032,chalk)
   }
  }
  // Exposed high-speed stretches have gravel shoulders, marker posts
  // and steel beam rails. Keep splits, merge lanes and connectors clear.
  if(!bridge&&run>12&&e.one&&(e.cls===6||e.name==='N West Bypass'&&z< -2600)){
    ribbon(m,w+1,run,1.88,.003,'#aaa5a1')
    for(let v=-r+left+4;v<r-right-3.1;v+=7.42){
      const [u,y,q]=pt(v,w+2.25)
      if(!clearRoad(u,q,3.9,t)||Math.abs(dy)>.4)continue
      for(let j of [-1,1]){
        const [x1,h1,z1]=pt(v+j*1.85,w+2.25)
        box(x1,h1+.367,z1,.149,.79,.178,'#635e56',A)
      }
      box(u,y+.594,q,7.43,.278,.135,'#a9acaf',A)
      box(u-dz*.074,y+.614,q+dx*.074,7.44,.085,.128,'#7c8186',A)
      box(u+dz*.113,y+.77,q-dx*.113,.099,.133,.12,'#f6f3da',A)
    }
  }
  if(bridge||run<8||e.cls>5)return
  for(let j of [-1,1]){
   if(j<0&&e.one)continue
   const [u,y,v]=pt(m,j*(w+1.98))
   if(e.major&&run>22&&!clearFront(u,v)&&clearRoad(u,v,.55,t)&&!localGrounds.entries.some(([,a,b])=>Math.hypot(a-u,b-v)<16)){
    box(u,4.63+y,v,.195,9.25,.195,metal)
    box(u,.52+y,v,.33,1.04,.33,'#a7a297')
    const [ox,oy,oz]=pt(m,j*(w+.12))
    box(ox,9.15+oy,oz,.144,.104,3.88,metal,A)
    box(ox+j*dz*1.8,9.06+oy,oz,.53,.237,1.28,'#d8d9d5',A)
   }
   for(let n=-r+left+8;n<r-right-3;n+=13+rand()*13){
     let [a,_,b]=pt(n,j*(w+3.5+rand()*1.8))
     const campus=a< -2294&&a> -2755&&b>3200&&b<3530
     if(rand()<(e.wide?.47:.77)&&clearRoad(a,b,1.6)){
      const radius=1.45+rand()*2.3
      if(!campus&&!clearFront(a,b))shrub(a,b,radius,spine)
     }
   }
  }
 }
 // Opposite carriageways on a divided road can contribute four separate
 // map nodes to one intersection. Put heads at the far curb, never halfway
 // across the median. Lane heads and the stop bar are aligned to the approach.
 const control=new Map()
 for(const n of Streets.nodes)if(n.signal&&!control.has(n)){
   const group={nodes:[],hold:-1}
   Streets.nearby(n.x,n.z,40,k=>{
     for(const q of k.jct)if(q.signal&&!control.has(q)&&Streets.d(q,n)<40){
       control.set(q,group);group.nodes.push(q)
     }
   })
 }
 // One small, self-lit lens strip for all streamed intersections. Each column
 // is a complete aspect. Updating the UVs makes a change atomic on every lane.
 const lanterns=Shop.texture(384,320,q=>{
   const colors=['#ff130b','#ffb800','#00ed89']
   const cores=['#ff9991','#fff6ae','#acffeb']
   const disk=(x,y,r,c)=>{q.fillStyle=c;q.beginPath();q.arc(x,y,r,0,tau);q.fill()}
   for(let i=0;i<3;i++){
     const X=i*128+64
     q.fillStyle='#12171b';q.fillRect(X-64,0,128,320)
     for(let v=0;v<3;v++){
       const Y=59+v*101
       disk(X,Y+2,48,'#384047');disk(X,Y,48,'#050b11')
       disk(X,Y,41,['#411d20','#312720','#102c2c'][v])
       if(i===v){
         const g=q.createRadialGradient(X,Y,0,X,Y,77)
         g.addColorStop(0,cores[i]);g.addColorStop(.3,colors[i])
         g.addColorStop(.52,colors[i]);g.addColorStop(.56,colors[i]+'a0');g.addColorStop(1,colors[i]+'00')
         q.fillStyle=g;q.fillRect(X-64,Y-58,128,116)
         for(let y=-35;y<=35;y+=7)for(let x=-35;x<=35;x+=7)
           if(y*y+x*x<1500)disk(X+x,Y+y,1.65,'#ffffff9a')
       }
       q.strokeStyle='#ffffff30';q.lineWidth=3;q.beginPath();q.arc(X,Y,34,3.76,5.2);q.stroke()
     }
   }
 })
 const headGeo=new T.BufferGeometry(),indices=[],lastHeads=[],lastColors=[]
 // Preallocate once. The render radius limits the active approaches, so
 // each lamp shares a draw call and never needs its own light or material.
 const maxHeads=512
 for(let i=0;i<maxHeads;i++){
   const j=i*4
   indices.push(j,j+1,j+2,j,j+2,j+3)
 }
 const headXYZ=new T.BufferAttribute(new Float32Array(maxHeads*12),3).setUsage(T.DynamicDrawUsage)
 const headUV=new T.BufferAttribute(new Float32Array(maxHeads*8),2).setUsage(T.DynamicDrawUsage)
 headGeo.setIndex(indices);headGeo.setAttribute('position',headXYZ);headGeo.setAttribute('uv',headUV)
 headGeo.setDrawRange(0,0)
 const lamps=new T.Mesh(headGeo,luminous(new T.MeshBasicMaterial({map:lanterns,toneMapped:false}),3.4,.35,.85))
 lamps.name='Mast signals';lamps.frustumCulled=false;scene.add(lamps)
 function updateLamps(p,time){
   const cmd=p.signal
   let i=0,move=false,change=false
   for(const cell of active.values())for(const h of cell.heads){
     const {node,group,dx,dz,x,y,z}=h
     if((p.x-x)**2+(p.z-z)**2>280*280||i>=maxHeads)continue
     if(cmd&&(node.x-cmd.x)**2+(node.z-cmd.z)**2<40*40){
       group.hold=time+1.8
       group.dx=cmd.dx;group.dz=cmd.dz;group.main=cmd.color
       group.cross=cmd.crossColor||(cmd.color==='red'?'green':'red')
     }
     const held=time<=group.hold&&group.hold-time<2
     const parallel=Math.abs(dx*(held?group.dx:p.dx??0)+dz*(held?group.dz:p.dz??1))>.7071
     const phase=held?(parallel?group.main:group.cross):parallel?'green':'red'
     const a=i*4
     if(lastHeads[i]!==h){
       lastHeads[i]=h;move=true
       const rx=dz*.361,rz=-dx*.361
       headXYZ.setXYZ(a,x-rx,y-.91,z-rz);headXYZ.setXYZ(a+1,x+rx,y-.91,z+rz)
       headXYZ.setXYZ(a+2,x+rx,y+.91,z+rz);headXYZ.setXYZ(a+3,x-rx,y+.91,z-rz)
     }
     if(lastColors[i]!==phase){
       lastColors[i]=phase;change=true
       const u=(phase==='red'?0:phase==='amber'?1:2)/3+.006,v=u+1/3-.012
       headUV.setXY(a,u,.01);headUV.setXY(a+1,v,.01);headUV.setXY(a+2,v,.99);headUV.setXY(a+3,u,.99)
     }
     i++
   }
   headGeo.setDrawRange(0,i*6)
   lastHeads.length=lastColors.length=i
   if(move)headXYZ.needsUpdate=true
   if(change)headUV.needsUpdate=true
 }
 function junction(p,heads){
  if(!p.signal)return
  const group=control.get(p),list=[]
  for(const e of p.arms){
   if(e.one&&p===e.a||control.get(p===e.a?e.b:e.a)===group)continue
   const a=e.a===p?e.ps[1]:e.ps.at(-2)
   let A=Math.atan2(a.z-p.z,a.x-p.x)
   // At a divided-to-undivided transition, align the far arm with the
   // onward road as the incoming centerlines converge (Kearney, National).
   if(e.one)for(const link of p.links){
     if(link.e.one||link.e.base!==e.base)continue
     const bend=angleDiff(A,link.head+PI)
     if(Math.abs(bend)<.48){A+=bend*.8;break}
   }
   const dx=cos(A),dz=sin(A)
   if(list.some(k=>Math.abs(angleDiff(k,A))<.63))continue
   list.push(A)
   let cross=null
   for(const k of p.arms)if(k.base!==e.base&&(!cross||k.half>cross.half))cross=k
   const w=e.half,stop=(cross?.half||w)+3.5,y=p.lift
   const X=(s,f)=>p.x+s*dx-f*dz,Z=(s,f)=>p.z+s*dz+f*dx
   const b=(s,f,Y,W,H,D,c)=>box(X(s,f),y+Y,Z(s,f),W,H,D,c,A)
   // Follow the actual road grade and angle for the paint on bridge ramps.
   const run=Streets.d(p,a)||1,ux=(a.x-p.x)/run,uz=(a.z-p.z)/run
   const stripe=(s,f,len,width,color)=>{
     const pt=(u,v)=>[p.x+ux*u-uz*v,mix(y,a.lift,sat(u/run))+.048,p.z+uz*u+ux*v]
     const from=s-len*.5,to=s+len*.5,l=f+width*.5,r=f-width*.5
     quad(special,[...pt(from,l),...pt(to,l),...pt(to,r),...pt(from,r)],[0,1,0],color)
   }
   stripe(stop,e.one?0:-w*.5,.48,e.one?2*w-.62:w-.43,chalk)
   if(e.cls<5&&!e.controls?.some(c=>c.kind==='walk'&&Streets.d(p,c)<stop+5))for(let n=-w+.55;n<w-.15;n+=1.1)stripe(stop-1.82,n,2.11,.481,'#e6e4dc')
   let far=Math.max(12.75,stop)
   for(const n of group.nodes)far=Math.max(far,stop-(n.x-p.x)*dx-(n.z-p.z)*dz)
   // Choose a clear shoulder, with room for the concrete base on skewed
   // junctions and the space beside a slip lane. Try the other curb last.
   let at=null
   choose:for(const side of [-1,1])for(const ds of [0,1.6,3,5,8,11,-1.6,-3.2]){
     for(const edge of [1.06,2.09,3.64,5.35,8.12]){
       let s=-far-ds,f=side*(w+edge)
       if(clearRoad(X(s,f),Z(s,f),.53)){at={s,f};break choose}
     }
   }
   if(!at)continue
   const {s,f}=at,px=X(s,f),pz=Z(s,f),steel='#818b90',night='#20262a'
   const count=Math.max(2,e.one?e.lanes:Math.floor(e.lanes*.5))
   const first=Math.min(-.87,-w+1.7),last=e.one?-first:count===2?Math.min(1.01,first+3.56):-.33
   const tip=f<0?last+.57:first-.57
   // Steel shaft, flange, control box and hot-dip galvanized cantilever.
   post(px,y*.5+3.93,pz,.156,7.86+y,steel);post(px,y+.4,pz,.306,1.08,'#b4afa5')
   post(px,y+.97,pz,.257,.124,night);post(px,y+7.87,pz,.181,.091,'#c5c6bc')
   b(s+.14,f,2.33,.19,.62,.36,'#414b51')
   b(s,(f+tip)*.5,7.58,.204,.222,Math.abs(f-tip),steel)
   b(s,f,7.58,.356,.45,.417,'#abb1af')
   for(let j=0;j<count;j++){
     const lateral=mix(first,last,j/(count-1)),H=6.47
     b(s,lateral,H,.264,1.96,.858,night)
     b(s+.149,lateral,H,.046,1.91,.81,'#eec549')
     b(s,lateral,7.45,.145,.26,.148,night)
     for(let t of [-1,0,1])b(s+.276,lateral,H+t*.58+.26,.21,.049,.607,night)
     heads.push({node:p,group,dx,dz,x:X(s+.184,lateral),y:y+H,z:Z(s+.184,lateral)})
   }
   const street=across(p,e)
   if(street){
     const center=(f+tip)*.5
     signs3d.plate(X(s,center),y+8.43,Z(s,center),A-PI/2,street,1.44,7.85)
   }
  }
 }
 // Parking courts face the nearest arterial. Static cars have a separate
 // footprint check against every travel lane and reserved unloading bay.
 const courtAreas=[]
 function nearCourt(x,z,r){
   return courtAreas.some(([X,Z,w,d])=>Math.abs(x-X)<w+r&&Math.abs(z-Z)<d+r)
 }
 function makeCourts(){
  // Stop the north parking apron at the eastern edge of Meador Park.
  // A single giant slab across the outfields used to clip the diamonds.
  for(const [x,z,w,d] of [[2220,5217,739,516],[2472,4879,235,160],[-374,3168,205,359],[-1907,100,60,111],[-2851,2855,76,91],[1054,-261,165,130],[-2500,5383,168,56],[625,-52,148,104],[1504,3241,206,424],[1116,7157,237,331]]){
    plane(x,-.005,z,w,d,'#85868a',0,lotPaving)
  }
  const courts=[
    // Separate the three mall aisles. The previous inner rows shared
    // one stall line and the outer pair had overlapping bumpers.
    [2541,5110,16.8,473],[2557,5110,16.8,489],[2521,5110,20,464],
    [2156,5325,244,31],[2109,5360,248,25],
    [-300,3136,17,134],[-302,3316,19,102],[-352,3300,24,20],[-2861,2876,52,27],
    [-1912,59,46,31],[-2489,5389,124,14],[1476,3120,112,25]
  ]
  const paints=['#d25834','#e4e7e5','#34578e','#525761','#718896','#f2f0e1','#91312b','#384559']
  stats.courts=[]
  for(const [x,z,W,D] of courts){
    const rot=W>D?0:PI/2,c=cos(rot),s=sin(rot),w=Math.max(W,D),d=Math.min(W,D)
    const slots=[]
    courtAreas.push([x,z,W/2,D/2])
    // Respect nearby mapped walls, including irregular mall entrances.
    const buildings=BLOCKS.buildings.filter(([X,Z,a,b])=>{
     const r=(a+b)*.5+4
     return Math.abs(x-X)<W*.5+r&&Math.abs(z-Z)<D*.5+r
    })
    function wallNear(X,Z){
     for(const [cx,cz,,,,,,,ring] of buildings){
       let inside=false
       for(let i=0,j=ring.length-2;i<ring.length;j=i,i+=2){
         const a=cx-X+ring[j]*.1,b=cz-Z+ring[j+1]*.1
         const u=cx-X+ring[i]*.1-a,v=cz-Z+ring[i+1]*.1-b
         const t=Math.max(0,Math.min(1,-(a*u+b*v)/(u*u+v*v||1)))
         if((a+t*u)**2+(b+t*v)**2<3.1**2)return true
         if((b>0)!==(b+v>0)&&a-b*u/v>0)inside=!inside
       }
       if(inside)return true
     }
     return false
    }
    for(let t=-w/2+1.725;t<w/2-1.68;t+=3.45)for(let j of [-1,1]){
     let v=j*(d/2-3.02),X=x+t*c-v*s,Z=z+t*s+v*c
     if(x===-2489&&Math.abs(X+2493)<5)continue // Relics entrance
     if(!clearRoad(X,Z,5.62)||lotScene.near(X,Z,5)||wallNear(X,Z))continue
     plane(X-1.66*c,.001,Z-1.66*s,.098,5.45,chalk,rot)
     const seed=(Math.imul(Math.round(X*79),1274126177)^Math.imul(Math.round(Z*47),137435491))>>>0
     stallWear(X,Z,rot,seed,'#85868a',-.003)
     // Skip the islands around the light standards.
     if(j===1&&d>=15&&Math.abs(t)<w*.5-5&&(t+w*.5-3)%57>7&&(t+w*.5-3)%57<50&&clearRoad(x+t*c,z+t*s,6)){
       for(let side of [-1,1])plane(x+t*c-s*.78*side,-.002,z+t*s+c*.78*side,3.45,.41,'#808185',rot,lotPaving)
     }
     if(seed%9===0&&Math.abs(t)<w*.5-5&&clearRoad(x+t*c,z+t*s,6))
       aisleWear(x+t*c,z+t*s,c,s,j,d,seed)
     slots.push({X,Z,seed})
    }
    const cars=Math.round(slots.length*.625)
    stats.courts.push({x,z,stalls:slots.length,cars})
    slots.sort((a,b)=>a.seed-b.seed)
    for(const {X,Z,seed} of slots.slice(0,cars))compact(X,Z,rot+(seed&1?PI:0),paints[(seed>>>4)%paints.length])
    for(let t=-w*.5+3;t<w*.5;t+=57){
     let X=x+c*t,Z=z+s*t
     if(clearRoad(X,Z,5.5)){
      box(X,5.68,Z,.159,11.36,.159,metal)
      box(X,11.2,Z,.61,.21,3.56,metal,rot)
      plane(X,.001,Z,2.21,3.52,'#c6c3b1',rot)
      if(rand()<.58)shrub(X,Z,1.86)
     }
    }
  }
 }
 // Curved tyres and inset alloys share one atlas slot on parked cars.
 // Lacquered steel for every parked and passing vehicle.
 const carPaint=tile(()=>ink('#fff',0,0,256,256))
 const alloy=tile(q=>{
   q.clearRect(0,0,256,256)
   for(let [r,c] of [[125,'#161925'],[110,'#24252c'],[81,'#c6ced2'],[72,'#343944'],[32,'#b5bdc2'],[16,'#525c69']]){
     q.fillStyle=c;q.beginPath();q.arc(128,128,r,0,2*PI);q.fill()
   }
   q.translate(128,128);q.fillStyle='#bdc8ce'
   for(let i=0;i<8;i++){q.fillRect(-8,24,16,53);q.rotate(PI/4)}
 })
 function compact(x,z,A,paint,kind){
  solid(x+1.35*Math.sin(A),z-1.35*Math.cos(A),.92,'Parked car',x-1.35*Math.sin(A),z+1.35*Math.cos(A))
   // A stable mix at custom lots too, independent of block loading order.
   const seed=Math.abs(Math.imul(Math.round(x*47),73856093)^Math.imul(Math.round(z*51),19349663))
   kind??=['sedan','suv','pickup','tesla','charger','suv','sedan','pickup','cybertruck','suv','sedan','tesla'][seed%12]
   const suv=kind==='suv',truck=kind==='pickup',ev=kind==='tesla',steel=kind==='cybertruck',sport=kind==='charger'
   const c=paint||pick(['#d25834','#e4e7e5','#34578e','#525761','#718896','#f2f0e1','#91312b','#384559'])
   auditParked?.({x,z,yaw:A,kind,paint:c})
   const C=cos(A),S=sin(A),bin=batch(x,z),window=ev||sport?'#1b2c3b':'#293f51'
   const pt=(u,y,v)=>[x+C*u-S*v,y,z+S*u+C*v]
   const glossy=col=>col===c||col===window||col==='#40576b'?carPaint:0
   const pane=(pts,n,col,tile=glossy(col))=>quad(bin,pts.flatMap(v=>pt(...v)),[C*n[0]-S*n[2],n[1],S*n[0]+C*n[2]],col,tile)
   const body=(u,y,v,w,h,d,col)=>{const f=glossy(col);box(...pt(u,y,v),w,h,d,col,A,f,f,f)}
   const h=steel?1.71:suv||truck?1.68:sport?1.34:ev?1.38:1.429
   const rear=truck?-.408:steel?-.19:suv?-1.78:ev?-.802:sport?-.91:-1.02
   const F=steel?-.135:ev?.324:sport?.452:.602,back=truck?-.519:steel?-2.12:suv?-1.899:ev?-1.91:-1.568
   const front=steel?2.12:ev?1.49:1.27
   body(0,.623,0,1.874,.625,4.26,c)
   function strip(j,u,v,y,w,h,color){
     pane([[u-j*w/2,y-h/2,v],[u+j*w/2,y-h/2,v],[u+j*w/2,y+h/2,v],[u-j*w/2,y+h/2,v]],[0,0,j],color)
   }
   body(0,h+.033,(rear+F)*.5,1.594,steel?.024:.092,F-rear+.07,ev?window:c)
   if(truck){
     body(0,.951,-1.32,1.65,.03,1.53,'#282c30')
     for(let j of [-1,1])body(j*.867,1.05,-1.32,.136,.282,1.62,c)
     body(0,1.05,-2.045,1.8,.282,.16,c)
     for(let i=-3;i<=3;i++)body(i*.207,.984,-1.29,.048,.033,1.4,'#454a50')
   }
   if(suv)for(let j of [-1,1])body(j*.635,h+.108,-.61,.061,.072,2.036,'#282e31')
   if(sport){
     body(0,.983,-1.984,1.71,.111,.174,c)
     body(0,.969,1.645,.513,.069,.446,'#242932')
   }
   body(0,.022,0,1.85,0,4.17,'#383b43')
   for(let j of [-1,1]){
     const w=j*.942,v=j>0?front:back,U=j>0?F:rear
     pane([[-.89*j,.917,v],[.89*j,.917,v],[.791*j,h,U],[-.791*j,h,U]],[0,.66,j*.75],steel&&j<0?c:j>0?'#40576b':window)
     const X=j*.907,Y=j*.79
     const side=[ [X,.919,front],[X,.919,back],[Y,h,rear],[Y,h,F] ]
     pane(j>0?side:side.reverse(),[j*.988,.15,0],window)
     const pillar=[[j*.916,.929,.131],[j*.916,.929,.029],[j*.808,h,.029],[j*.808,h,.131]]
     if(!steel)pane(j>0?pillar:pillar.reverse(),[j,0,0],'#202931')
     strip(1,w,.842,.982,.194,.116,c)
     strip(-1,w,.808,.982,.194,.116,'#2c343f')
     for(let k of [-1,1]){
       const a=1.349*k
       pane([[w+.017*j,.013,a+.355*j],[w+.017*j,.013,a-.355*j],[w+.017*j,.723,a-.355*j],[w+.017*j,.723,a+.355*j]],[j,0,0],'white',alloy)
       strip(k,j*.806,a+k*.207,.235,.247,.384,'#191c24')
       strip(k,j*.691,2.141*k,.753,.429,.158,k>0?'#fff3c6':'#bd2523')
     }
     if(steel||sport&&j<0)strip(j,0,2.154*j,.824,1.816,.076,j>0?'#e3f8ff':'#dc2221')
     strip(j,0,2.141*j,.37,1.878,.131,'#292d33')
     strip(j,0,2.148*j,.63,.756,.26,j>0&&!ev&&!steel?'#242736':c)
     strip(j,0,2.16*j,.553,.411,.126,'#eeeedd')
   }
 }

 function building([x,z,w,d,degrees,lv,kind]){
   let A=degrees*PI/180,dx=cos(A),dz=sin(A),r=d*.5
   function b(u,y,v,W,H,D,c,tx=0,side=0){box(x+u*dx-v*dz,y,z+u*dz+v*dx,W,H,D,c,A,tx,side)}
   const facade=pick(facades),trim=pick(['#dcccb5','#f0dfce','#c9c5bf','#f2eeda']),roof=pick(['#604438','#8e6954','#435974','#883e32','#567164'])
   if(!kind){
     const h=lv*2.72+.72
     b(0,h/2,0,w,h,d,'white',facade,facade)
     b(0,.27,0,w+.16,.54,d+.15,'#aba49c')
     let pitch=.335,H=Math.min(r*.35,3.7)
     for(let j of [-1,1])shape(x-j*dz*r*.5,h+H/2,z+j*dx*r*.5,slab,w+.87,.29,Math.hypot(r,H)+.65,roof,j*Math.atan2(H,r),-A,0,roofFinish(A,"shingles"))
     b(0,h+.6,0,w-.06,H*.81,r*1.07,roof)
     b(0,h+H+.095,0,w+.72,.191,.394,'#454147')
     if(w>5&&d>4){
       const u=-w*.272
       b(u,h+H+.348,0,.89,1.49,.603,'#985342',district.masonry,district.masonry)
       b(u,h+H+.09,0,1.02,.256,.71,'#57575a')
       b(u,h+H+1.15,0,1.018,.146,.753,'#c9c1b1')
       for(const off of [-.21,.21]){
         b(u+off,h+H+1.34,0,.25,.268,.27,'#a76449')
         b(u+off,h+H+1.48,0,.174,0,.194,'#292625')
       }
       b(-u,h+H+.21,0,.44,.24,.41,'#34383b')
       b(-u,h+H+.35,0,.59,.09,.537,'#858581')
     }
     const u=w*.154
     b(u,1.36,r+.07,1.44,2.54,.18,trim);b(u,1.33,r+.18,1.13,2.29,.11,pick(awn))
     b(u,2.86,r+.96,3.83,.218,2.33,roof);b(u,.27,r+.89,3.6,.53,2.06,trim)
     for(let j of [-1,1])b(u+j*1.57,1.51,r+1.71,.16,2.67,.17,trim)
     b(u,.003,r+4,1.27,0,6,trim)
     if(w>11)b(-w*.303,1.34,r+.07,3.44,2.62,.152,trim)
     return
   }
   const ht=kind===3?7.45:kind===1?5.56:4.15,h=ht+3.6*(lv-1)
   b(0,h/2,0,w,h,d,trim,0,kind===3||w>25?0:facade)
   const upper=Math.min(5,Math.ceil(d/11))
   if(kind!==3&&w>25)for(let i=0;i<upper;i++){
      const v=d*((i+.5)/upper-.5)
      for(let j of [-1,1]){
       b(j*w*.5,h/2,v,.08,Math.min(h*.76,6),d/upper-.42,'#ddd5c8',0,kind===2?facade:grid)
       b(j*w*.5,h*.88,v,.28,.52,d/upper,roof)
      }
   }
   const rows=Math.min(8,Math.ceil(w/12))
   for(let i=0;i<rows;i++){
    let u=w*((i+.5)/rows-.5)
    b(u,ht*.41,r+.018,w/rows-.18,ht*.74,.08,'white',kind===3?grid:kind===2?facade:pick([shop,shopB,smallShop,cornerGlass]))
    if(lv>1)b(u,ht+(h-ht)/2,r+.032,w/rows,h-ht,.12,'white',facade)
   }
   b(0,h,r,.03+w,.36,.6,roof)
   box(x,h+.27,z,w+.4,.32,d+.4,trim,A,0,0,roofFinish(A,kind===3?'metal':'membrane'))
   if(w>6&&d>4)works.unit(x+dx*w*.14,h+.43,z+dz*w*.14,A,.88)
   if(kind===1){
    b(0,ht-.61,r+.12,Math.min(w*.78,11),1.158,.21,'white',pick(shopFaces))
    b(0,ht-1.34,r+.69,w*.92,.252,1.61,pick(awn))
    if(w>12){
     if(w>17){
      b(0,-.011,r+9,w+4,0,22,'#8e8d8a')
      for(let i=-w*.44;i<w*.44-3.2;i+=3.44){
        const X=x+dx*i-dz*(r+12),Z=z+dz*i+dx*(r+12)
        if(clearRoad(X,Z,5.28)){
         b(i-1.66,.001,r+12,.091,0,5.03,chalk)
         if(rand()<.27)compact(X,Z,A)
        }
      }
     }
     b(0,-.007,r+4,w+2,0,11,'#85878e')
     for(let i=-w*.45;i<w*.45;i+=3.25)b(i,.001,r+4,.082,0,5.2,chalk)
     const X=x+dx*w*.28-dz*(r+4.5),Z=z+dz*w*.28+dx*(r+4.5)
     if(rand()<.52&&clearRoad(X,Z,5.5))car(X,Z,A)
    }
   }
 }
 const stats={buildings:0,poles:0,tree:0}
 const works=RoofWorks({tile,ink,plane,box,post})
 const district=Frontages({solid,lotPaving,rooftops:works,isParked:(x,z,r)=>lotScene?.near(x,z,r)||nearCourt(x,z,r),box,shape,plane,post,quad,batch,tile,ink,glass,facades,grid,shop,shopB,smallShop,cornerGlass,sign,clearRoad,compact,crown,concrete,slab,cone,ico,stats})
 let lastX=Infinity,lastZ=0,midPending=false,lastReach=0
 const railBed=tile(q=>{
   ink('#81796f',0,0,256,256)
   for(let j=0;j<1850;j++)ink(j%2?'#eee9db38':'#221f1a54',(j*23.098)%256,j*j*.453%256,2.7,3.9)
   for(let i=0;i<16;i++){
    const u=8+16*i
    ink('#443a33',u-3,54,6,147);ink('#857163',u-3,54,1,147)
    for(let v of [86,169])ink('#1d201d',u-4,v-6,8,12)
   }
 })
 const cinders=tile(q=>{
   ink('#736b5b',0,0,256,256)
   for(let i=0;i<2800;i++){
    const u=i*84.632%256,v=i*i*.21387%256
    ink(i%4?'#afa08875':'#28241f80',u,v,4,4)
    if(i%3===0&&Math.abs(v-128)>88)ink('#708149be',u,v,4,9)
   }
 })
 const horizon=SpringfieldHorizon(T,scene)
 const midrange=new Map(),fixed=[],prominent=new Set(),treesFar=['#3f6830','#4c7730','#7b993e','#477133','#345c2d','#6d8939']
 function onPath(k,distant=false){
   for(const [x,z,w,d,deg,kind] of k.pads||[]){
     const a=deg*PI/180
     plane(x,-.017,z,w,d,kind?'#838588':'#bdbab0',a,kind?lotPaving:concrete)
     if(!kind||distant||d<6)continue
     const c=cos(a),s=sin(a),n=Math.floor(w/2.85)
     for(let i=0;i<=n;i++){
       const u=w*(i/n-.5)
       plane(x+c*u,-.009,z+s*u,.102,5,'#ece7d6',a)
     }
     const X=x+c*w*(.5/n-.5),Z=z+s*w*(.5/n-.5)
     if(Math.abs(Math.floor(x*3+z*7))%3===1&&clearRoad(X,Z,3)&&!nearCourt(X,Z,4)&&!lotScene.near(X,Z,4)&&!onLot(X,Z,4)&&!displayFront(X,Z))compact(X,Z,a)
   }
   for(const [x,z,h] of k.marginTrees||[]){
     if(outdoorView(x,z)||onLot(x,z,3)||displayFront(x,z)||lotScene.near(x,z,3)||clockApproach(x,z))continue
     const r=h*.31,c=treesFar[Math.abs(x*7+z)%6]
     if(distant){shape(x,h*.61,z,ico,r,h*.4,r,c);continue}
     post(x,h*.26,z,h*.019,h*.56,'#685849')
     crown(x,h*.63,z,r,c,1.19)
     crown(x+r*.52,h*.55,z-.4*r,r*.66,treesFar[Math.abs(x-z)%6],1.04)
   }
   for(let [x,z,L,a,w] of k.walks||[])plane(x,w>1?-.004:-.002,z,L+.3,w>1?5.6:1.44,w>1?'#838486':'#d4cfc0',a,w>1?lotPaving:concrete)
   if(distant)return
   for(let [x,z,r,ids] of k.poles||[])district.pylon([x,z,r,ids.filter(id=>!civic.hideLabels.has(id))])
 }
 // Taper the trunks and break the canopy silhouette against the sky
 // with clusters from the existing cut-out leaf texture. Keep this under
 // the same material and draw call as the rest of the block.
 function streetCrown(x,y,z,r,c){
   const b=batch(x,z),theta=.64*x+z*.72
   const bark='#816a56',radius=Math.min(.275,r*.071)
   solid(x,z,radius*1.15,'Tree')
   // Tapered forks join the trunk to the lower canopy.
   for(let i=0;i<3;i++){
     const a=theta+i*2.0944,u=sin(a),v=cos(a),b0=y*(.48+.045*i)
     if(r>1.35)offshoot(b,x+.25*r*u,b0+.36*(y-b0),z+.25*r*v,.58*r,sin(a-.64),cos(a-.64),bark)
     for(let j=0;j<4;j++){
       const limb=(k,t)=>{
         const angle=k*PI/2,rad=radius*(.62-.43*t)
         return [x+u*r*.69*t+rad*sin(angle),b0+(y-b0)*t,z+v*r*.69*t+rad*cos(angle)]
       }
       quad(b,[...limb(j,0),...limb(j+1,0),...limb(j+1,1),...limb(j,1)],[sin((j+.5)*PI/2),.16,cos((j+.5)*PI/2)],bark,barkTile)
     }
   }
   // Root flare, trunk and taper as one rounded bole with lit curvature.
   const sides=smallScreen?7:10,rise=[[-.09,1.75],[y*.035+.10,1.22],[y*.20,1],[y*.52,.78],[y*.836,.42]]
   for(let j=1;j<rise.length;j++)for(let i=0;i<sides;i++){
     const s=b.v.length/3,[h0,w0]=rise[j-1],[h1,w1]=rise[j]
     for(const [n,H,W,tv] of [[i,h0,w0,0],[i+1,h0,w0,0],[i+1,h1,w1,1],[i,h1,w1,1]]){
       const t=theta+n*tau/sides,u=sin(t),v=cos(t),flare=j===1&&!tv?1+.20*sin(3*t+x):1
       const lean=.05*r*(H/y)*sin(theta*3)
       b.v.push(x+u*W*radius*1.24*flare+lean,H,z+v*W*radius*1.24*flare)
       b.n.push(u,.05,v)
       b.u.push((barkTile%16+.02+.96*(n/sides))/16,1-((barkTile>>4)+.98-.96*tv)/16)
       const k=colour(bark),f=.72+.28*Math.min(1,H/1.4)
       b.c.push(k.r*f,k.g*f,k.b*f)
     }
     b.i.push(s,s+1,s+2,s,s+2,s+3)
   }
   for(let i=0;i<6;i++){
     const a=theta+i*2.39996,u=sin(a),v=cos(a),a1=.94+.14*sin(z+i*.65)
     const X=x+u*r*.804,Z=z+v*r*.804,Y=y+r*.475*sin(theta+i*2.15)
     const w=r*.7*a1,h=r*.765*a1
     quad(b,[X-v*w,Y-h,Z+u*w,X+v*w,Y-h,Z-u*w,X+v*w,Y+h,Z-u*w,X-v*w,Y+h,Z+u*w],[u,.37,v],i%3===0?'#789449':c,twigs)
   }
   crown(x,y,z,r*.931,c,1.077)
   // Tilted clusters present leaf detail to the overhead lens, with a
   // cooler understory on the side opposite the sun.
   for(let i=0;i<5;i++){
    const a=theta+i*2.4,u=sin(a),v=cos(a)
    const X=x+r*.62*u,Z=z+r*.62*v,Y=y+r*(.671+.125*sin(4.38*i+theta))
    const w=r*(.56+.062*sin(i+x)),h=w*.93
    const point=(j,k)=>[X+w*(v*j-u*k),Y+h*k*.48,Z-w*(u*j+v*k)]
    quad(b,[...point(-1,-1),...point(1,-1),...point(1,1),...point(-1,1)],[u*.47,.83,v*.47],u-v<-.52?'#97ae56':u-v>.44?'#486237':c,twigs)
   }
 }
 function plant(k,far){
  for(const [x,z,A,h,side,n] of k.verge||[]){
   const c=cos(A),s=sin(A)
   if(far){if(h>0)shape(x,.57*h,z,ico,h*.326,h*.46,h*.34,'#688457',0,0,0,leaves);continue}
   if(h<0){
    post(x,3.45,z,.13,6.91,'#8c9494')
    box(x,5.75,z,.44,2.25,1.03,'#242928',A)
    for(let j=-1;j<=1;j++)for(let i of [-1,1])
     shape(x+c*.28*i,5.72+j*.61,z+s*.28*i,ico,.239,.239,.239,j===1?'#b54b31':'#121b1c')
    box(x+c*2,1.02,z+s*2,1.6,2.13,1.34,'#a9a99f',A,works.flutes)
    box(x+c*2,2.12,z+s*2,1.76,.12,1.45,'#d7d8ce',A)
    continue
   }
   if(h)streetCrown(x,h*.68,z,h*.317,treesFar[Math.floor(n*6)])
   for(let j=-2;j<=2;j++){
    const u=j*(1.09+n*.78),v=side*(.89*sin(n*32+j*2.19)+.42)
    const X=x+c*u-s*v,Z=z+s*u+c*v,r=.54+n*.522+.31*sin(x+j*3.84)
    const tint=treesFar[Math.floor(n*18+j+6)%6]
    crown(X,r*.58,Z,r*1.23,tint,.73+.51*n)
    if(j%2)crown(X+.27,r*.967,Z+.12,r*.88,n>.55?'#7e994a':'#668c46',.85)
    plane(X,.816*r,Z,r*2.94,r*2.96,'#829349',A+j,twigs)
   }
  }
  for(let [x,z,h,flower] of k.canopy||[]){
   if(outdoorView(x,z)||onLot(x,z,3)||displayFront(x,z)||lotScene.near(x,z,2.85))continue
   if(clockApproach(x,z))h=Math.min(h,3.25)
   const r=h*(.255+Math.abs(x%5)*.017),c=flower||treesFar[Math.abs(x*7+z)%6]
   if(far){shape(x,h*.598,z,ico,r*1.08,h*.44,r*1.07,c,0,0,0,leaves);continue}
   stats.tree++
   streetCrown(x,h*.7,z,r,c)
   if(h>10){
    crown(x+.46*r,h*.57,z-.53*r,r*.73,'#44643a',1.15)
    crown(x-.49*r,h*.55,z+.17*r,r*.84,treesFar[Math.abs(x-z)%6],1.23)
   }
  }
 }
 function skyline(k){
   // Carry the same centreline, width and grade across the detail boundary.
   for(const t of k.roads)if(!t.e.circle?.square)roadBed(t)
   for(let loc of k.buildings){
    if(prominent.has(loc))continue
    district.parcel(loc,true)
   }
   for(const [x,z,l,A] of k.rails)plane(x,.004,z,l,4.5,'#635c55',A)
   onPath(k,true);lotScene.draw(k,true)
   plant(k,true)
 }
 function disposeMesh(m){scene.remove(m);m.traverse(q=>q.geometry?.dispose())}
 // Trace the *camera* and its changing look-at point separately. In a bank
 // they can travel in opposite directions. Using just the lens bearing to
 // predict the next block causes a stripe of missing detail on the inside.
 // Use a bounded set of shared uniforms and one compiled program. Each
 // pixel belongs to exactly one model in a handoff, even on non-MSAA phones.
 const dissolves=new Map()
 function dissolve(m,n){
   if(!n){m.material=material;return}
   let mat=dissolves.get(n)
   if(!mat){
     mat=material.clone()
     mat.onBeforeCompile=material.onBeforeCompile
     mat.userData.blockDissolve=n/255
     dissolves.set(n,mat)
   }
   m.material=mat
 }
 const scout=new T.PerspectiveCamera()
 let corridor=null
 function glimpse(f,s){
   scout.aspect=cam.aspect
   const q={...f,s,cut:true}
   const p=f.score?grantCamera(q,scout,s):f.showcase?landmarkLens(q,scout):
     f.selection==='freight'?freightLens(q,scout):isOrbit(f.selection)?cityLens(q,scout):flyCamera(q,scout,0)
   return {x:p.x,z:p.z,cx:scout.position.x,cz:scout.position.z}
 }
 function planCorridor(f){
   const step=f.score ? .25 : f.showcase ? .375 : isOrbit(f.selection) ? .75 : 56
   const solo=f.selection==='destination'?f.solo:null
   const end=f.score?30:solo?solo.start+solo.hold:f.path.length
   const start=solo?.start||0
   const trace=[]
   for(let s=start;s<end;s+=step)trace.push(glimpse(f,s))
   trace.push(glimpse(f,end))
   return {trace,step,start,path:f.path,selection:f.selection,score:!!f.score,aspect:cam.aspect}
 }
 function airWindow(f,p){
   const look=[{x:p.x,z:p.z,cx:cam.position.x,cz:cam.position.z}]
   if(!f)return look
   if(!corridor||corridor.selection!==f.selection||corridor.path!==f.path||
      corridor.aspect!==cam.aspect||corridor.score!==!!f.score||corridor.start!==(f.selection==='destination'?f.solo?.start||0:0))
      corridor=planCorridor(f)
   const {trace,step,start}=corridor
   const t=f.score?(f.musicTime||0):f.s
   let i=Math.max(0,Math.floor((t-start)/step))
   let prior=trace[i],distance=0
   if(f.launch&&prior)look.push(prior)
   // A distance budget keeps a fixed working set at any playback rate.
   // Sampling by arc length also handles the stationary landmark holds.
   for(;prior&&i<trace.length-1&&distance<(smallScreen?490:640);){
     const q=trace[++i]
     const advance=Math.max(Math.hypot(q.x-prior.x,q.z-prior.z),Math.hypot(q.cx-prior.cx,q.cz-prior.cz))
     if(advance<108&&i<trace.length-1)continue
     distance+=advance;prior=q;look.push(q)
   }
   return look
 }
 function flightQueue(p){
   const points=airWindow(p.lookFlight,p)
   const fine=new Map(),coarse=new Map()
   for(let i=0;i<points.length;i++){
     const {x,z,cx,cz}=points[i]
     Streets.nearby(x,z,1160,k=>{
       const X=(k.u+.5)*Streets.cell,Z=(k.v+.5)*Streets.cell
       const d=Math.hypot(X-x,Z-z)
       if(d>1160)return
       const near=Math.min(d,Math.hypot(X-cx,Z-cz)+130)
       if(near<500&&!fine.has(k.i))fine.set(k.i,{k,x:X,z:Z,score:near+i*126})
       if(!coarse.has(k.i)&&(k.buildings.length||k.canopy?.length||k.rails.length||k.roads.length||
          k.marginTrees?.length||k.pads?.length||k.walks?.length||lotScene.hasCars(k)))
         coarse.set(k.i,{k,x:X,z:Z,score:d+i*126})
     })
   }
   return {fine,coarse,path:p.lookFlight?.path,launch:p.lookFlight?.launch,x:p.x,z:p.z,cx:cam.position.x,cz:cam.position.z}
 }
 let runway=null
 // Blocks that stream in during a flight join the sun's shadow map, at most
 // five times a second, instead of standing unshadowed until the next leg.
 let shadowStale=false,shadowFresh=0
 function addDetail(x,z,k){
    rnd=(k.i*11971+324765421)>>>0
    const heads=[],plates=[],occupied=[]
    signs3d.begin(plates)
    const m=model(()=>{
      for(let t of k.roads)street(t)
      for(let n of k.jct)junction(n,heads)
      roadDetails(k,occupied);signs3d.populate(k,occupied);civic.draw(k)
      onPath(k);curb(k);lotScene.draw(k)
      for(let b of k.buildings)if(!prominent.has(b)&&!civic.parcel(b))district.parcel(b)
      plant(k,false)
      for(let [u,v,l,A] of k.rails){
        const n=Math.max(1,Math.round(l/10.6))
        plane(u,-.014,v,l+.041,6.83,'#f5ecdb',A,cinders)
        for(let i=0;i<n;i++){
         const k=((i+.5)/n-.5)*l
         plane(u+cos(A)*k,.005,v+sin(A)*k,l/n+.003,4.6,'#ffffff',A,railBed)
        }
        for(let j of [-1,1])box(u-j*.75*sin(A),.016,v+j*.75*cos(A),l,.058,.1,metal,A)
      }
    })
    m.castShadow=true;scene.add(m);active.set(k.i,{x,z,m,heads,plates,u:k.u,v:k.v})
 }
 function flyStream(p,preflight){
   const dx=p.x, dz=p.z, cx=cam.position.x, cz=cam.position.z
   if(!runway||runway.path!==p.lookFlight?.path||runway.launch!==p.lookFlight?.launch||
      Math.hypot(dx-runway.x,dz-runway.z)>37||Math.hypot(cx-runway.cx,cz-runway.cz)>37){
     runway=flightQueue(p)
     const {fine,coarse}=runway
     // Retain a margin behind the camera to prevent repeated rebuilding
     // as the gimbal pans back across a landmark.
     for(const [i,o] of active)if(!fine.has(i)&&Math.hypot(o.x-dx,o.z-dz)>571&&Math.hypot(o.x-cx,o.z-cz)>414){
       disposeMesh(o.m);active.delete(i)
     }
     for(const [i,o] of midrange)if(!coarse.has(i)&&Math.hypot(o.x-dx,o.z-dz)>1260){
       disposeMesh(o.m);midrange.delete(i)
     }
     const queue=[]
     for(const o of fine.values())if(!active.has(o.k.i))queue.push(o)
     // Normalize priorities to metres from the near-detail boundary.
     // The two shells have different projected sizes and draw distances.
     for(const o of coarse.values())if(!midrange.has(o.k.i))queue.push({...o,shell:true,score:o.score-665})
     runway.queue=queue.sort((a,b)=>b.score-a.score)
     runway.count=queue.length
   }
   const {queue}=runway
   const until=performance.now()+(preflight?16:3)
   let budget=0
   while(queue.length){
     const o=queue[queue.length-1],{x,z,k}=o
     // If a frame is missed, complete the close cells first. The remaining
     // work is for the next bend, never the viewpoint that is being drawn.
     if(budget>=2&&performance.now()>until&&
        (preflight||o.score>475))break
     queue.pop()
     if(o.shell){
       rnd=(k.i*11971+324765421)>>>0
       const m=model(()=>skyline(k));m.visible=false;m.castShadow=false
       scene.add(m);midrange.set(k.i,{m,x,z,u:k.u,v:k.v})
       budget++
     }else{
       addDetail(x,z,k);active.get(k.i).m.visible=false;budget+=4;shadowStale=true
     }
   }
   // The scheduler prepares both meshes before either fade begins. The
   // city-wide mesh remains the fallback if a new camera outruns the queue.
   const flying=cam.position.y>20
   for(const [i,o] of active){
     const d=Math.min(Math.hypot(o.x-dx,o.z-dz),Math.hypot(o.x-cx,o.z-cz)+130)
     const n=Math.round(255*ease((418-d)/88))
     o.weight=n
     o.m.visible=n>0
     if(n){
       dissolve(o.m,n===255?0:n)
       horizon.cover(o.u,o.v,midrange.has(i)?1:n/255)
     }
   }
   for(const [i,o] of midrange){
     const d=Math.hypot(o.x-dx,o.z-dz)
     const near=active.get(i)?.weight||0
     const n=Math.round(255*ease((1040-d)/248))
     o.m.visible=near<255&&n>0
     o.m.castShadow=!flying&&near<128
     if(o.m.visible){
       dissolve(o.m,near?-near:n===255?0:n)
       o.m.position.y=horizon.offset(o.x,o.z,d)
       horizon.cover(o.u,o.v,n/255)
     }
   }
   return queue.length>0
 }
 function streetStream(p){
   const flying=p.air&&cam.position.y>50
   const candidates=[]
   let built=0
   if(runway){
     for(const o of active.values()){o.m.visible=true;dissolve(o.m,0)}
     for(const o of midrange.values())dissolve(o.m,0)
     runway=corridor=null
   }
   const r=p.studioView?156:smallScreen?299:372
   const first=!Number.isFinite(lastX)||Math.hypot(p.x-lastX,p.z-lastZ)>175
   const forward=108
   const deadline=performance.now()+5
   const dx=p.dx||0,dz=p.dz||0
   const priority=(x,z)=>{
     const east=x-p.x,south=z-p.z
     return Math.hypot(east,south)-.24*(east*dx+south*dz)
   }
   let changed=false
   for(const [id,o] of active)if(Math.hypot(o.x-p.x,o.z-p.z)>r+forward+170){
     disposeMesh(o.m);active.delete(id);changed=true
   }
   Streets.nearby(p.x,p.z,r+108+forward,k=>{
    let x=(k.u+.5)*Streets.cell,z=(k.v+.5)*Streets.cell
    if(active.has(k.i))return
    const required=Math.hypot(x-p.x,z-p.z)<=r+98
    if(!required&&Math.hypot(x-p.x-forward*(p.dx||0),z-p.z-forward*(p.dz||0))>r+98)return
    candidates.push({x,z,k,required,score:priority(x,z)})
   })
   candidates.sort((a,b)=>b.required-a.required||a.score-b.score)
   for(const {x,z,k,required} of candidates){
    if(!required&&!first&&built&&(built>=2||performance.now()>deadline))break
    built++
    addDetail(x,z,k);changed=true
   }
   // A lower-detail ring fills the distant blocks. Never double-draw a near building.
   const reach=p.studioView?925:flying?1140:1020
   if(changed)renderer.shadowMap.needsUpdate=true
   if(changed||reach!==lastReach||midPending||Math.hypot(p.x-lastX,p.z-lastZ)>38){
    const pending=[]
    midPending=false
    lastX=p.x;lastZ=p.z;lastReach=reach
    for(const [i,o] of midrange)if(Math.hypot(o.x-p.x,o.z-p.z)>reach+164){disposeMesh(o.m);midrange.delete(i)}
    Streets.nearby(p.x,p.z,reach+120,k=>{
     if(active.has(k.i)||midrange.has(k.i)||!k.buildings.length&&!k.canopy?.length&&!k.rails.length&&!k.roads.length&&!k.marginTrees?.length&&!k.pads?.length&&!k.walks?.length&&!lotScene.hasCars(k))return
     const x=(k.u+.5)*Streets.cell,z=(k.v+.5)*Streets.cell
     if(Math.hypot(x-p.x,z-p.z)>reach)return
     pending.push({x,z,k,score:priority(x,z)})
    })
    pending.sort((a,b)=>a.score-b.score)
    let shells=0
    for(const {x,z,k,score} of pending){
     if(!first&&Math.hypot(x-p.x,z-p.z)>915&&shells>=5&&performance.now()>deadline){midPending=true;continue}
     const m=model(()=>skyline(k));m.castShadow=!flying;scene.add(m);midrange.set(k.i,{m,x,z,u:k.u,v:k.v})
     shells++
    }
   }
   for(const o of active.values())horizon.cover(o.u,o.v)
   for(const [i,o] of midrange){
    const range=Math.hypot(o.x-p.x,o.z-p.z)
    o.m.visible=!active.has(i)&&range<(o.m.visible?812:756);o.m.castShadow=!flying
    if(o.m.visible){o.m.position.y=horizon.offset(o.x,o.z,range);horizon.cover(o.u,o.v)}
   }
   return built<candidates.length||midPending
 }
 function stream(p,preflight=false){
   let pending
   if(p.air&&p.touring){
     pending=flyStream(p,preflight)
     lastX=Infinity
   }else pending=streetStream(p)
   for(const o of fixed){
     const d2=(o.x-p.x)**2+(o.z-p.z)**2
     o.m.visible=d2<o.range&&(!p.air||d2<(horizon.geography.cityReach.value+300)**2)
     if(o.m.visible){
       const d=Math.sqrt(d2)
       o.m.position.y=horizon.offset(o.x,o.z,d)
       if(o.range<=3050**2){
         const n=p.air?Math.round(255*ease((Math.sqrt(o.range)-d)/240)):255
         if(n===0)o.m.visible=false
         else dissolve(o.m,n===255?0:n)
       }
     }
   }
   horizon.update(p,cam.position)
   ground.position.set(Math.round(p.x/120)*120,-.088,Math.round(p.z/120)*120)
   return pending
 }
 // Wait for the regional terrain texture and every cell in the opening flight
 // corridor, including a distant destination behind the rooftop launch.
 // The full city terrain and landmark geometry are already resident.
 async function prepareFlight(air,cancelled=()=>false,progress=()=>{}){
   size(3)
   const f=air.shots?{...makeFlight(air),selection:air.downtown?'loop':'regional'}:
     air.path?air:planAerial(air)
   environmentFor('air')
   const photo=horizon.geography.landscape.value.image
   if(photo?.decode)try{await photo.decode()}catch{}
   if(cancelled())return
   if(photo?.naturalWidth)renderer.initTexture?.(horizon.geography.landscape.value)
   renderer.initTexture?.(map)
   progress(.08)
   const shot=f.launch?{path:cityFlight,s:0}:f
   const p=f.launch?cityLens(shot,cam):f.score?grantCamera({...f},cam,f.musicTime||0):
     f.showcase?landmarkLens({...f},cam):f.selection==='freight'?freightLens({...f},cam):
     isOrbit(f.selection)?cityLens({...f},cam):flyCamera({...f,cut:true},cam,0)
   p.touring=true;p.lookFlight=f
   runway=null
   while(!cancelled()&&stream(p,true)){
     progress(.1+.88*(1-runway.queue.length/Math.max(1,runway.count)))
     await nextTask()
   }
   if(!cancelled())progress(1)
 }

 // Build the foreground between the surveyed shells and the curb.
 // Low borders leave the driver's view of each entrance open.
 function entranceGrounds(){
   function bed(x,z,len,a=0,flowers=false){
    const c=cos(a),s=sin(a)
    if(!clearRoad(x,z,2)||!clearRoad(x+len*.5*c,z+len*.5*s,1.4)||!clearRoad(x-len*.5*c,z-len*.5*s,1.4))return
    box(x,.107,z,len,.235,2.24,'#bbb09c',a)
    box(x,.223,z,len-.23,.044,2,'#573828',a)
    for(let d=-len*.5+1;d<len*.5-.4;d+=1.21){
     const u=x+c*d,v=z+s*d,r=.63+.14*sin(d*2.36+x)
     crown(u,.62,v,r,sin(d+x)>.23?'#486a38':'#638444',.92)
     crown(u+s*.46,.44,v-c*.46,r*.62,'#395737',.77)
     crown(u+c*.18-s*.36,.56,v+s*.18+c*.36,r*.71,'#7c9848',.88)
     if(flowers){
       const color=sin(d*4)>.23?'#ffbe33':'#c5323b'
       for(let j=0;j<4;j++){
         const t=j*1.8
         shape(u+sin(t)*r*.61,.586+r*.72,v+cos(t)*r*.68,ico,.194,.173,.211,color)
       }
     }
    }
   }
   function walk(x,z,w,d,A=0){
    if(clearRoad(x,z,1))plane(x,.028,z,w,d,'#ddd5c5',A,concrete)
   }
   function lamp(x,z){
    if(!clearRoad(x,z,1.5))return
    post(x,.251,z,.291,.5,'#b1987f')
    post(x,2.32,z,.077,4.598,'#24292b')
    post(x,4.367,z,.26,.539,'#fff2d0')
    post(x,4.684,z,.328,.125,'#24292b')
    post(x,4.833,z,.097,.228,'#202628')
   }
   // Turnaround at the end of the westbound Route 66 tour.
   post(-4585,-.12,-4,11.9,.228,'#c7c2b5')
   post(-4585,-.11,-4,11.5,.234,'#54575d')
   for(const [x,z] of [[-4601,-25],[-4608,-5],[-4601,16],[-4581,24],[-4579,-29]]){
     const dx=x+4585,dz=z+4,L=Math.hypot(dx,dz),A=Math.atan2(dz,dx)
     const t=(L+5)/2
     plane(-4585+t*dx/L,-.009,-4+t*dz/L,L-15,3.48,'#d3ccba',A,concrete)
     const u=-4585+13*dx/L-2.67*dz/L,v=-4+13*dz/L+2.67*dx/L
     post(u,.49,v,.067,.98,'#634835')
     box(u,1.07,v,.56,.25,.31,'#344556',A)
   }
   // Police headquarters steps, lawn walk and rippled flag.
   walk(173,-746,5.19,20)
   for(const j of [-1,1]){
    bed(173+8.89*j,-751,10.87,.015,true)
    lamp(173+4.31*j,-753)
    bed(173+16*j,-745,9,.013)
    for(let i=0;i<3;i++)post(173+j*(3.014+1.45*i),.514,-741,.129,1.02,'#40454a')
   }
   const fx=157,fz=-749
   post(fx,6.048,fz,.092,12.096,'#d9d8d5')
   ball(fx,12.133,fz,.173,'#efba48')
   breeze.banner(fx,11.87,fz,4.32,2.44)
   // Red brick campuses. Keep light poles beyond the curb and put the
   // walks on the lawn, leaving the divided lanes clear.
   for(let [x,z,len] of [[507,-713,17],[613,-706,29],[1021,-726,37],[1087,-720,32]]){
     walk(x,z+len*.5,3.84,len)
     for(let j of [-1,1]){
       lamp(x+3.28*j,z+5)
       bed(x+j*9.18,z+3,9,0,true)
       if(len>20){lamp(x+3.28*j,z+len-3);bed(x+j*12.96,z+len-5,15)}
     }
   }
   walk(1049,-693,94,2.9,.017)
   walk(2681,-1337,37,4.92,.01)
   for(let j of [-1,1]){
     bed(2669,-1337+j*12,14,PI/2,true)
     lamp(2673,-1337+j*5);lamp(2692,-1337+j*5)
   }
   // Inventory along South Campbell, set back from the pylon and
   // drive cuts. Fit the display inside the model's existing frontage.
   const paint=['#842a21','#dedede','#14283d','#96abc0','#eeeeec','#2b2b2e','#8e9295']
   plane(-356.4,.002,6764,16.5,84,'#787a81')
   for(let i=-10;i<=10;i++){
     const z=6766+i*3.51,x=-352-(z-6766)*.034
     if(Math.abs(i)<3||!clearRoad(x,z,4)||lotScene.near(x,z,3.25))continue
     compact(x,z,-1.4,paint[(i+14)%7])
     plane(x,.014,z-1.69,.105,5.49,'#e8e4ce',PI*.5+.04)
     if(i%4===0){
       post(x-5.14,3.91,z,.096,7.81,'#565760')
       box(x-5.14,7.85,z,.55,.224,2.353,'#7b8288')
     }
   }
   for(let j of [-1,1]){
     bed(-346,6768+j*16,10,PI*.5)
     bed(1286,6747+j*10,8,PI*.5,true)
     bed(-221,5184+j*21,16,PI*.5)
     bed(-5005,-2445+j*15,16,PI*.5)
   }
 }

 let pondPass
 const roadsideTasks=[]
 let square
 function* build(){
   signs3d=StreetPlates({T,scene,box,clearRoad,stats,lensClearance})
   // This block postdates the elevation survey. Match the five-story
   // close facade of The 505 in the low-detail and horizon meshes.
   // The mapped C-Street retail shell extends through the playable
   // storefront. Recess just its south wall to the back of the display.
   const cStreet=BLOCKS.buildings[342]
   if(cStreet[0]===-212&&cStreet[1]===-2310&&cStreet[8][1]===237){
    for(const i of [1,3,21,23])cStreet[8][i]-=25
   }
   const loft=BLOCKS.buildings[3827]
   if(loft[0]===372&&loft[1]===-64){loft[5]=5;loft[7]=174}
   civic=CivicScene({works,aircraft,mirrorDrone,citySun,box,post,plane,shape,ball,slab,ico,cone,quad,batch,clearRoad,stats})
   curb=CurbDetails({box,post,plane,shape,ball,slab,ico,cone,quad,batch,clearRoad,displayFront,onLot,stats})
   yield
   if(typeof eastBlocks==="function")eastBlocks({clearRoad,stats})
   lotScene=yield* ParkingScene({plane,box,compact,clearRoad,stats,quad,batch,auditParked,stallWear,carPaint})
   yield
   roadDetails=Roadside({tile,quad,box,post,batch,clearRoad,stats})
   for(const [i,n] of brands.entries())shopFaces.push(sign(n,awn[i%awn.length]))
   yield
   makeCourts()
   const places=[...landmarks.filter(a=>a[3]>0),...allStops.map(t=>[t.title,t.x,t.z,17,17])]
   const add=(x,z,key,item)=>{const part=Streets.partition(x,z);(part[key]||=[]).push(item)}
   for(let [i,[name,cx,cz,m,loc,ids]] of PLAZAS.centers.entries()){
    if(!loc.length)continue
    const [x,z,a]=loc
    add(x,z,'poles',[x,z,a,[BLOCKS.labels.length+i,...ids]])
   }
   for(let [index,b] of BLOCKS.poles.entries()){
    if(Avenues.specialPole(b)||civic.hidePoles.has(index))continue
    const [x,z,deg,ids]=b
    const twin=PLAZAS.centers.some(([,u,v,m,loc,tenants])=>loc.length&&Math.hypot(x-loc[0],z-loc[1])<51&&ids.every(i=>tenants.includes(i)))
    if(!twin)add(x,z,'poles',b)
   }
   for(let [w,points] of BLOCKS.paths)for(let i=1;i<points.length;i++){
     const [x,z]=points[i-1],[X,Z]=points[i],L=Math.hypot(x-X,z-Z)
     if(L>1.25)add((X+x)/2,(Z+z)/2,'walks',[(X+x)/2,(Z+z)/2,L,Math.atan2(Z-z,X-x),w])
   }
   for(const b of streetPads)add(b[0],b[1],'pads',b)
   const {inChannel,relocated}=SpringfieldGreenways({batch,quad,openWater,clearRoad,imprint,add,box,post,shape,cone,ico:new T.IcosahedronGeometry(1),stats})
   yield
   for(const b of streetTrees){
    const [x,z,h]=b
    if(x>3100&&x<3458&&z>1810&&z<2233||clearFront(x,z)||inChannel(x,z)||!clearRoad(x,z,3))continue
    add(x,z,'marginTrees',b)
    imprint(x+h*.18,z-h*.15,h,216)
   }
   // Append once, preserving the fixed parcel indices used for landmarks.
   if(!BLOCKS.neighborhoods){
    BLOCKS.neighborhoods=true
    for(const [x,z,w,d,deg,levels,kind,h] of neighborhoodLots){
     const a=deg*PI/180,c=cos(a),s=sin(a),ring=[]
     for(const [u,v] of [[-w,-d],[w,-d],[w,d],[-w,d]])
       ring.push(Math.round(5*(u*c-v*s)),Math.round(5*(u*s+v*c)))
     BLOCKS.buildings.push([x,z,w,d,deg,levels,kind,h,ring])
    }
   }
   for(const building of BLOCKS.buildings){
     const [x,z,w,d]=building
     imprint(x,z,Math.max(8,Math.min(w,d)*1.18),169)
     blockShade(building);seedLawn(building)
   }
   for(const [i,[x,z,h]] of BLOCKS.trees.entries()){
    if(displacedTrees.has(i)||relocated.has(i))continue
    imprint(x+h*.18,z-h*.15,Math.max(8,h*.93),243)
    if(h>7)imprint(x+h*.32,z-h*.36,Math.max(7,h*.59),212)
   }
   // Soften only the occlusion channel; preserve individual lawn colours.
   for(const step of [2,2*shadeN]){
     const copy=shadeBytes.slice()
     for(let i=step;i<copy.length-step;i+=2){
       if(step===2&&(i%(2*shadeN)===0||(i+2)%(2*shadeN)===0))continue
       shadeBytes[i]=Math.round(.16*copy[i-step]+.68*copy[i]+.16*copy[i+step])
     }
   }
   shadeMap.needsUpdate=true
   yield
   for(const [i,b] of BLOCKS.trees.entries()){
     if(displacedTrees.has(i)||relocated.has(i))continue
     const [x,z]=b
     if(Math.abs(x)<185&&Math.abs(z)<135||x>1970&&x<2540&&z>4930&&z<5380)continue
     if(x< -2260&&x> -2830&&z>3220&&z<3550)continue
     if(x> -2020&&x< -1400&&z> -2428&&z< -2302)continue
     if(x>3100&&x<3458&&z>1810&&z<2233)continue
     if(!clearFront(x,z))add(x,z,'canopy',b)
   }
   yield
   Avenues.build({box,plane,quad,batch,shape,post,clearRoad,grid,slab,district,prominent});yield
   SquareNW({roofLight,box,quad,batch,shape,post,plane,grid,shop,tile,ink,district,prominent,clearRoad});yield
   SquareSE.build({box,shape,post,plane,quad,batch,grid,slab,district})
   for(const b of SquareSE.parcels)prominent.add(b)
   yield
   if(typeof kraftPlant==='function'){
     for(const id of [1931,1932,1933])prominent.add(BLOCKS.buildings[id])
     kraftPlant({box,plane,post,compact,shape,ball,tile,stats,lotPaving,quad,batch,T})
   }
   commercialDriveIn({box,plane,post,compact,tile,ink,sign})
   // Walnut Street has hand-built walls on all three adjoining parcels.
   for(let id of [406,407,408,23527,45749,48333,2064,2067,2068,2073,2074])prominent.add(BLOCKS.buildings[id])
   prominent.add(BLOCKS.buildings[28796]);prominent.add(BLOCKS.buildings[42431])
   const medicalBuildings=new Set([...HOSPITALS.sites.flatMap(site=>site[5]),811].map(i=>BLOCKS.buildings[i]))
   const campuses=new Set([2391,2394,147,511,3719].map(i=>BLOCKS.buildings[i]))
   const campaignHosts=[]
   for(let b of BLOCKS.buildings){
    if(prominent.has(b))continue
    if(Chestnut.parcels.has(b)||campuses.has(b)){prominent.add(b);continue}
    const [x,z,w,d]=b
    // The castle has a full stone model. Exclude its generic footprint from
    // parcel streaming, distant roofs and commercial building placements.
    if(x===2079&&z===-1377){prominent.add(b);continue}
    if(!medicalBuildings.has(b)&&places.some(([,u,v,a,c])=>Math.abs(x-u)<(Math.min(w,a*1.4)+a)*.42&&Math.abs(z-v)<(Math.min(d,c*1.4)+c)*.42))continue
    if(x>1925&&x<2504&&z>4940&&z<5380)continue
    if(x===2713&&z===904)continue // The water tower has a tank and legs.
    if(medicalBuildings.has(b)||x===-2748&&z===3480||x< -2700&&x> -3050&&z>3330&&z<3660||b[7]>221&&w*d>296){
      prominent.add(b)
      const m=model(()=>{if(!civic.parcel(b))district.parcel(b)})
      scene.add(m);m.castShadow=true
      fixed.push({m,x,z,range:14300**2})
    }
    if(flightEdition&&!prominent.has(b))campaignHosts.push(b)
    Streets.partition(x,z).buildings.push(b)
   }
   yield
   for(const [,b] of GROCERS.extras)Streets.partition(b[0],b[1]).buildings.push(b)
   for(const [,b] of CIVIC.extras||[])Streets.partition(b[0],b[1]).buildings.push(b)
   // Finish the permanent layer behind the loading screen, before any
   // camera is released. Every direction has coverage, including hard seeks.
   yield* horizon.roofs(prominent,lotScene,stats,(x,z)=>!outdoorView(x,z)&&!onLot(x,z,3)&&!displayFront(x,z)&&!lotScene.near(x,z,2.85))
   // The seven smaller lawns are fully inside the Botanical Gardens
   // footprint. A second grass pass at the same depth flickers as the
   // gimbal turns. Keep the original indices for paths and place lookups.
   const gardenInfill=new Set([404,418,419,420,421,422,460].map(i=>BLOCKS.parks[i]))
   for(let [ar,c,y] of [[parkingGround,'#7b7e84',-.008],...localGrounds.surfaces,[BLOCKS.parks,'#83aa48',-.021],[BLOCKS.water,'#488fa1',-.011],[BLOCKS.paving,'#8c8c8a',-.013]]){
    for(let P of ar){
     if(ar===BLOCKS.parks&&gardenInfill.has(P))continue
     if(P===BLOCKS.water[12]&&typeof medicalPond==='function'){
      pondBank(P,{quad,batch,post,ball,crown})
      pondPass=medicalPond(P,scene,smallScreen,sunDirection)
      continue
     }
     let v=P.map(p=>new T.Vector2(...p))
     if(v.length<4)continue
     let faces=T.ShapeUtils.triangulateShape(v,[])
     let b=batch(P[0][0],P[0][1],true)
     const finish=ScenicAvenue.mowing.get(P)||((ar===BLOCKS.water||ar===localGrounds.ponds)?openWater:ar===parkingGround||ar===BLOCKS.paving?lotPaving:0)
     const tint=P===BLOCKS.parks[28]?'#568639':P===BLOCKS.parks[81]?'#659b47':c
     for(let [i,j,k] of faces){
      const a=v[i],d=v[j],e=v[k]
      quad(b,[a.x,y,a.y,e.x,y,e.y,d.x,y,d.y,d.x,y,d.y],[0,1,0],tint,finish)
     }
    }
   }
   // Border the Jordan Valley lawn with shade trees. Keep the center,
   // the mapped trails, the play area and both rail corridors open.
   const walks=BLOCKS.paths.filter(([,pts])=>pts.some(([x,z])=>x>660&&x<1000&&z< -115&&z> -335))
   function onWalk(x,z){
    for(const [width,pts] of walks)for(let j=1;j<pts.length;j++){
     const [X,Z]=pts[j-1],dx=pts[j][0]-X,dz=pts[j][1]-Z
     const t=sat(((x-X)*dx+(z-Z)*dz)/(dx*dx+dz*dz||1))
     if(Math.hypot(x-X-t*dx,z-Z-t*dz)<2+.5*width)return true
    }
    return false
   }
   for(const [x,z,count] of [[737,-237,6],[757,-250,5],[747,-198,4],[787,-180,6],[810,-263,5],[854,-202,4],[887,-209,7],[929,-224,4],[937,-268,6],[903,-263,6]]){
    for(let j=0;j<count;j++){
     const a=j*2.4+x*.27,u=x+cos(a)*j*2.34,v=z+sin(a)*j*1.42
     if(!clearRoad(u,v,3)||onWalk(u,v))continue
     const h=8+3*sin(u*3.7)
     streetCrown(u,h*.69,v,h*.39,treesFar[(x+j)%6])
    }
   }
   // The two track spans and their grades through the yard replace the flat strips.
   const elevatedRail=new Set([8,9,22,23,25,26])
   for(let [id,P] of [...BLOCKS.rails,...turnouts].entries())if(!elevatedRail.has(id))for(let i=1;i<P.length;i++){
     const [x,z]=P[i-1],[a,b]=P[i],l=Math.hypot(a-x,b-z),n=Math.ceil(l/52)
     for(let j=0;j<n;j++){
      const t=(j+.5)/n,u=x+(a-x)*t,v=z+(b-z)*t
      Streets.partition(u,v).rails.push([u,v,l/n,Math.atan2(b-z,a-x)])
     }
   }
   railroadGardens({clearRoad,imprint,lotScene})
   yield
   for(let lot of allStops){
     const p=lot.world(0,(lot.parkZ-4)/2)
     plane(p.x,.026,p.z,17.45,lot.parkZ+8.65,'#c9c6bb',-lot.yaw,driveSlab)
     if(drivewayByStop[lot.id]){
       // Two concrete curb cuts. Clip to the roadway edge and tuck under
       // the square apron so the tyre line stays paved right up to the van.
       const b=batch(lot.x,lot.z)
       for(const side of [-1,1]){
         const row=drivewayByStop[lot.id][+(side>0)]
         const strip=(i,lip)=>{
           const [u,v,edge]=row[i],[a,h]=row[Math.max(0,i-1)],[c,y]=row[Math.min(row.length-1,i+1)]
           const w=Math.min(5.8,2.45*Math.hypot(1,(y-h)/(c-a)))
           const p=lot.world(lot.parkX+side*u,Math.max(edge-.094,v+lip*w))
           return [p.x,.0215,p.z]
         }
         for(let i=1;i<row.length;i++){
           const j=side>0?i-1:i,k=side>0?i:i-1
           quad(b,[...strip(j,1),...strip(k,1),...strip(k,-1),...strip(j,-1)],[0,1,0],'#c3c1b8',concrete)
         }
       }
     }
     // Painted bay centred on this stop's exact unloading pose.
     for(const side of [-1,1]){
       const edge=lot.world(lot.parkX,lot.parkZ+side*1.49)
       plane(edge.x,.033,edge.z,6.28,.098,chalk,-lot.yaw)
     }
     for(let f of [lot.parkX-3.14,lot.parkX+3.14,5.1]){
       let q=lot.world(f,lot.parkZ)
       plane(q.x,.032,q.z,.094,3.08,chalk,-lot.yaw)
     }
     if([0,2,4,5,8,10].includes(lot.id)){
       let o=lot.world(0,-6.1);store(o.x,o.z,14.8,12,lot.id===0?3:1,-lot.yaw)
     }
     if(lot.id===12){
       // In this retail park the desk assembly takes place under a low loading canopy.
       for(let i of [-5.1,5.1]){
        const a=lot.world(i,-.78)
        post(a.x,1.89,a.z,.138,3.8,metal)
       }
       const a=lot.world(0,-1.93)
       box(a.x,3.925,a.z,11.4,.37,3.68,'#64776f',-lot.yaw)
       box(a.x,4.144,a.z,11.6,.127,3.94,'#dedbd1',-lot.yaw)
     }
     if([1,6,11].includes(lot.id)){
       building([lot.x+lot.dz*6.68,lot.z-lot.dx*6.68,13.9,9.8,-lot.yaw*180/PI,1,0])
     }
   }
   yield
   // Place roadside campaigns on the outside of real corridors. All
   // signed shops and fixed scenery keep the same seed across sessions.
   rnd=92335563
   const lastAds=new Map()
   let ad=0
   for(const [x,z,deg] of PLAZAS.boards){
    billboard(x,z,12.88+(ad%3)*1.28,14.63,deg*PI/180,[10,1,12,3,4,11,13][ad%7],(ad+1)%10,false,true)
    ad++
   }
   stats.mappedAds=ad
   for(let e of Streets.edges){
    if(!e.wide||e.len<77||e.bridge||e.cls===6||!/(Kansas Expy|West Bypass|Kearney St|Sunshine St|Glenstone Ave|Campbell Ave|National Ave|Chestnut Expy|Battlefield Rd|Grand St|Republic Rd|Division St|Scenic Ave|Boonville Ave|Benton Ave|St. Louis St|Trafficway St)/.test(e.base))continue
    const a=e.ps[0],b=e.ps[1],h=Streets.d(a,b)
    if(h<45)continue
    const dx=(b.x-a.x)/h,dz=(b.z-a.z)/h,f=e.half+10.5
    const x=a.x+dx*h*.48-dz*f,z=a.z+dz*h*.48+dx*f
    const old=lastAds.get(e.base)||[]
    if(onLot(x,z,1.9)||displayFront(x,z)||hoardings.some(t=>Math.hypot(x-t.x,z-t.z)<206)||Math.hypot(x-1419,z-3261)<90||old.some(p=>Math.hypot(x-p.x,z-p.z)<415)||!clearRoad(x,z,6.6))continue
    if(Streets.partition(x,z).buildings.some(([u,v,w,d])=>Math.abs(x-u)<w*.52+4&&Math.abs(z-v)<d*.52+4))continue
    old.push({x,z});lastAds.set(e.base,old)
    billboard(x,z,10.32,14.56,Math.atan2(dz,dx)+PI/2+.17,ad%14,(ad+4)%7,false,ad%3===1)
    ad++
   }
   if(flightEdition)rooftopCampaign(campaignHosts)
   stats.boards=ad
   for(let [x,z,a] of [[63,-15,PI/2],[392,5,PI/2],[1060,-18,PI/2],[825,-4,PI/2],[-580,8,PI/2],[-1372,26,PI/2]]){
    if(!clearRoad(x,z,.7))continue
    post(x,1.98,z,.07,3.94,metal);box(x,3.6,z,1.61,1.81,.13,'white',a,route66,route66)
   }
   yield

  // The plaza's planters, steps and stage are drawn as single faces.
  const plazaFace=(b,v,...rest)=>{
   const lo=Math.min(v[1],v[4],v[7],v[10]),hi=Math.max(v[1],v[4],v[7],v[10])
   if(hi-lo>.24&&lo<.7&&hi>.36){
    let far=0,i0=0,i1=0
    for(let i=0;i<12;i+=3)for(let j=i+3;j<12;j+=3){const d=Math.hypot(v[i]-v[j],v[i+2]-v[j+2]);if(d>far){far=d;i0=i;i1=j}}
    if(far>.3&&far<12)solid(v[i0],v[i0+2],.05,'Object',v[i1],v[i1+2])
   }
   quad(b,v,...rest)
  }
  square=SquarePlaza({T,scene,box,shape,post,plane,quad:plazaFace,batch,tree,cyl,cone,ball,smallLeaf,crown,concrete,asphalt,sign,tile,ink})
  yield
  yield* SpringfieldPlaces({T,works,crown,clearRoad,box,shape,sign,tile,ink,post,plane,cyl,cone,ball,tree,store,row,car,parking,park,shop,grid,facades,route66,lamp,billboard})
  // O’Reilly Family Event Center south court. Keep the central
  // step-free pedestrian approach and the two drive aisles open.
  const druryPaint=['#8c2728','#c2c5c3','#2c3842','#ece6d9','#355375','#969ea3','#efece5','#6e756b']
  for(const [row,z] of [-994,-980,-967].entries()){
    for(const start of [626,666]){
      for(let i=0;i<=8;i++){
        const x=start+i*3.12
        if(clearRoad(x,z,2.95)&&!lotScene.near(x,z,2))
          plane(x,.008,z,.113,5.38,'#e6e1c8',0)
        if(i===8)continue
        const mid=x+1.56,key=i+row*11+(start===626?0:25)
        if((key*13)%8<5&&clearRoad(mid,z,3.3)&&!lotScene.near(mid,z,3.25))
          compact(mid,z,key%2?PI:0,druryPaint[(key*5+row+i*2)%8])
      }
    }
  }
  for(const side of [-1,1])for(let i=0;i<3;i++){
    const x=658.6+side*3.6,z=-993+i*11
    if(!clearRoad(x,z,2.3)||lotScene.near(x,z,3))continue
    box(x,.18,z,2.6,.38,3.4,'#b8b19d')
    box(x,.41,z,2.33,.12,3.18,'#64503d')
    post(x,1.64,z,.112,2.44,'#665342')
    crown(x,3.95,z,2.24,i===1?'#72884a':'#547744',1.14)
  }
  College({registerPane:id=>{campusPane=id},crown,fountainWater,box,shop,quad,batch,sign,post,plane,cyl,cone,ball,tree,grid,slab,shape,tile,ink,facades,clearRoad});yield
  Chestnut.build({box,grid,shop,shopB,facades,quad,batch,post,plane,shape,district,clearRoad});yield
  entranceGrounds();yield
  HammonsField({T,scene,breeze,compact,clearRoad,box,plane,shape,post,sign,tile,grid,batch,quad});yield
  // Station service roof and canopy maintenance access.
  for(const u of [-17,-11,-5])roofLight(-423-u,6.37,-2231-.027*u,.027)
  GrantBridge({box,quad,batch,tile,asphalt})
  FirehouseTwo({breeze,box,plane,quad,batch,tile,post,shape,slab,asphalt,concrete})
  hq=MainStudio({T,scene,box,plane,quad,batch,tile,post,concrete,ball})
  railway=GrantFreight(T,scene);yield
  const prototypes=new Map(),lotStart=scene.children.length
  // Share material, lettering and geometry between like tasks. The
  // roadside locations stay visible on ordinary drives past them.
  photoPlots(scene,[...stops.slice(13),...localStops],prototypes)
  for(const g of scene.children.slice(lotStart)){
    // Keep distant clones out of the main pass, mirrors and shadow draws.
    g.traverse(m=>{m.updateMatrix();m.matrixAutoUpdate=false})
    roadsideTasks.push(g)
  }
  yield
  for(const b of bins.values()){
   const part=mesh(b);part.castShadow=true;scene.add(part)
   part.geometry.computeBoundingBox()
   const max=part.geometry.boundingBox.max.y
   fixed.push({m:part,x:b.x,z:b.z,range:(max>=20?14300:max>12?3050:1200)**2})
   yield
  }
  for(const b of surfaces.values()){scene.add(mesh(b));yield}
  for(const [id,b] of treeDetail){
   const high=mesh(b),low=mesh(treeDistance.get(id))
   high.castShadow=true;low.castShadow=false
   low.visible=false
   treeCells.push({x:b.x,z:b.z,high,low})
   scene.add(high,low)
   yield
  }
  map.needsUpdate=true
  for(const pool of [bins,surfaces,treeDetail,treeDistance])pool.clear()
 }
 const stages=build()
 // Keep the loading screen responsive while the atlas and district meshes
 // are assembled. Tests can still build synchronously with a fake renderer.
 const nextTask=()=>typeof scheduler!=='undefined'&&scheduler.yield
   ?scheduler.yield()
   :new Promise(resolve=>setTimeout(resolve,0))
 const ready=defer?(async()=>{
  await nextTask()
  let deadline=performance.now()+11
  while(!stages.next().done){
   if(performance.now()<deadline)continue
   await nextTask()
   deadline=performance.now()+11
  }
 })():null
 if(!defer)while(!stages.next().done){}


 // Tileable billows, folds and wisps share one little linear-data texture.
 // Sample cloud layers along the view vector, avoiding a UV seam or pole.
 const cloudSize=512,cloudBytes=new Uint8Array(cloudSize*cloudSize*4)
 {
   let seed=1273
   const noise=new Float32Array(256*256+73)
   for(let i=0;i<noise.length;i++)noise[i]=(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
   function field(x,z,k,offset){
     const m=k-1,i=x|0,j=z|0,U=ease(x-i),W=ease(z-j)
     const a=offset+(i&m),b=offset+((i+1)&m),c=256*(j&m),d=256*((j+1)&m)
     return mix(mix(noise[a+c],noise[b+c],U),mix(noise[a+d],noise[b+d],U),W)
   }
   for(let j=0;j<cloudSize;j++)for(let i=0;i<cloudSize;i++){
     const x=i/cloudSize,z=j/cloudSize,k=4*(j*cloudSize+i)
     let mass=0,folds=0,fine=0,w=.46
     for(let n=8;n<=256;n*=2){
       const a=field(x*n,z*n,n,73),b=field(z*n,x*n,n,0)
       mass+=w*a;folds+=w*Math.abs(2*b-1);fine+=w*b;w*=.57
     }
     cloudBytes[k]=Math.min(255,mass*254)
     cloudBytes[k+1]=Math.min(255,folds*274)
     cloudBytes[k+2]=Math.min(255,fine*254)
     cloudBytes[k+3]=255
   }
 }
 const skyMap=new T.DataTexture(cloudBytes,cloudSize,cloudSize)
 skyMap.wrapS=skyMap.wrapT=T.RepeatWrapping
 skyMap.magFilter=T.LinearFilter;skyMap.minFilter=T.LinearMipmapLinearFilter
 skyMap.generateMipmaps=true;skyMap.needsUpdate=true
 horizon.geography.woods.value=skyMap
 const wind={value:0}
 const sky=new T.Mesh(new T.SphereGeometry(320,32,20),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms:{skyMap:{value:skyMap},woods:horizon.geography.woods,watershed:horizon.geography.watershed,waterWind:horizon.geography.waterWind,inAir:horizon.geography.aerial,wind:breeze.travel,storm:cityStorm,citySun,distanceHaze},
  vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:screenColor.functions+'uniform sampler2D woods;\n'+horizon.hillsShader+`uniform float inAir;varying vec3 v;
  uniform sampler2D skyMap;uniform float storm,distanceHaze;uniform vec3 citySun;
  uniform float wind;
  void main(){
   vec3 d=normalize(v);
   vec3 sun=citySun;
   float h=max(0.,d.y);
   float shine=max(0.,dot(d,sun));
   float glow=pow(shine,9.);
   vec3 sky=mix(vec3(.523,.745,.916),vec3(.017,.201,.554),1.-exp(-4.42*h));
   sky=mix(sky,vec3(.643,.756,.848),distanceHaze*.69*exp(-17.*h));
   sky+=vec3(.046,.021,.004)*exp(-14.*h);
   sky+=vec3(.141,.106,.061)*glow+vec3(.50,.36,.18)*pow(shine,125.);
   float sunEdge=length(d-sun);
   float sunWidth=max(.00035,fwidth(sunEdge));
   sky+=vec3(1.,.92,.76)*(1.-smoothstep(.005-sunWidth,.005+sunWidth,sunEdge));
   vec2 p=d.xz/(h+.185);
   vec2 uv=p*.176+vec2(.48,.25)-wind*vec2(.000193,.000041);
   vec3 drift=texture2D(skyMap,uv).rgb;
   vec2 curl=drift.rb-.5;
   vec3 wisps=texture2D(skyMap,vec2(.09*p.x,.54*p.y+.21*p.x)+.07*curl-vec2(.000054,.000051)*wind).rgb;
   float cirrus=smoothstep(.53,.84,wisps.b-.12*wisps.g+.16*drift.b);
   sky=mix(sky,vec3(.97,.982,1.),cirrus*.24*smoothstep(.08,.35,h));
   // Displace the contour at two scales. A second sample looking into
   // the sun separates bright raised lobes from cooler, denser bases.
   vec2 c=uv+.056*vec2(drift.g-.37,curl.y);
   vec3 body=texture2D(skyMap,c).rgb;
   vec3 flecks=texture2D(skyMap,c*5.21+curl*.056).rgb;
   float density=body.r+.12*(.39-body.g)+.133*(flecks.r-.51)+.066*(.4-flecks.g);
   float edge=max(.006,min(.026,fwidth(density)*.75));
   float mask=smoothstep(.548-edge,.598+edge,density);
   vec3 raised=texture2D(skyMap,c+.024*(sun.xz-.64*p)).rgb;
   float light=smoothstep(-.075,.164,density-raised.r+.04*(flecks.b-.5));
   float rim=1.-smoothstep(.58,.7,density);
   vec3 cloud=mix(vec3(.322,.432,.583),vec3(.93,.943,.967),light);
   cloud+=vec3(.093,.080,.064)*rim+vec3(.235,.154,.072)*glow;
   vec3 color=mix(sky,cloud,mask*smoothstep(.008,.171,h));
   // Broken sunlight fans out along the actual cloud openings. The
   // celestial direction is shared with the tower glass and aircraft.
   if(shine>.52&&h>.001){
     vec2 solar=sun.xz/(sun.y+.185)*.176+vec2(.48,.25)-wind*vec2(.000193,.000041);
     vec2 span=uv-solar;
     vec2 radial=span/max(.001,length(span));
     float openSky=0.;
     for(int i=1;i<=5;i++){
       vec2 sampleUV=solar+radial*(.013*float(i));
       vec3 sampleCloud=texture2D(skyMap,sampleUV).rgb;
       openSky+=.2*(1.-smoothstep(.49,.63,sampleCloud.r+.11*(.39-sampleCloud.g)));
     }
     float shafts=smoothstep(.19,.91,openSky)*smoothstep(.52,.94,shine)*
       smoothstep(.0,.085,h)*(1.-.78*mask)*smoothstep(.018,.13,sunEdge);
     float halo=exp(-sunEdge*11.)*(1.-.66*mask);
     float core=1.-smoothstep(.007-sunWidth,.007+sunWidth,sunEdge);
     color+=vec3(1.,.825,.51)*(.215*shafts+.88*halo+2.15*core*(1.-.94*mask));
     color+=vec3(.32,.22,.11)*glow*mask*rim;
   }
   color=mix(color,vec3(.12,.16,.21)*(.46+light*.82+body.g*.4),storm);
   gl_FragColor=vec4(color,1.);
   #include <tonemapping_fragment>
   if(inAir>.5 && d.y<.162){
     float warmth=pow(max(0.,dot(normalize(d.xz),normalize(sun.xz))),4.);
     vec3 line=ozarks(d);
     if(linearToOutputTexel(vec4(.5)).r<.6)line=sceneLight(line);
     // A warm veil over the backlit slopes gives way to the live sky.
     gl_FragColor.rgb=mix(line,gl_FragColor.rgb,smoothstep(.086,.162,d.y));
     gl_FragColor.rgb+=vec3(.039,.014,.002)*warmth*smoothstep(.02,.075,d.y)*(1.-smoothstep(.075,.16,d.y));
   }
   #include <colorspace_fragment>
   // Sub-pixel noise in output space keeps the horizon gradient smooth.
   float grain=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
   gl_FragColor.rgb+=(grain-.5)/255.;
  }`
 }))
 scene.add(sky);sky.renderOrder=5000;sky.frustumCulled=false
 // One sun plus bounced skylight, and one warm directional rim on characters.
 const rim=new T.DirectionalLight(0xffedbb,.49);rim.position.set(1,1,-1);scene.add(rim)
 // Road encounters are scheduled against the van's full trajectory.
 const updateAircraft=AirportTraffic(T,scene)
 const cityTraffic=typeof CityTraffic==='function'?CityTraffic(T,scene,smallScreen?130:420):null
 const trafficFleet=[]
 let commuter=null
 function traffic(p,near){
  const car=!near&&p.traffic
  if(commuter)commuter.visible=false
  if(!car)return
  const variant=car.variant||0
  commuter=trafficFleet[variant]
  if(!commuter){
   loose=true
   commuter=model(()=>{
    const [body,paint]=[['#902f23','#bb4133'],['#193d61','#22578a'],['#b4c1c9','#c5cfd3'],['#3d434c','#545d6b'],['#e4e1d4','#fcf9ed']][variant]
    const wagon=variant===1||variant===4,truck=variant===3,tire='#151d28',steel='#9aa6b5',smoke='#304354'
    box(0,.595,0,1.814,.604,4.38,body,0,carPaint,carPaint,carPaint)
    box(0,.847,.497,1.802,.193,3.364,paint,0,carPaint,carPaint,carPaint)
    box(0,.96,-.458,1.773,.161,2.942,paint,0,carPaint,carPaint,carPaint)
    box(0,1.179+(wagon?.08:0),wagon?-.606:truck?.067:-.297,1.662,wagon?.718:.557,wagon?2.866:truck?1.369:2.192,smoke,0,carPaint,carPaint,carPaint)
    box(0,wagon?1.62:1.463,wagon?-.606:truck?.067:-.292,1.707,.105,wagon?2.901:truck?1.464:2.151,paint,0,carPaint,carPaint,carPaint)
    if(truck)box(0,1.045,-1.457,1.712,.04,1.287,'#242933')
    for(let j of [-1,1]){
      if(wagon){
       box(j*.672,1.72,-.66,.074,.106,2.62,tire)
       box(j*.816,1.272,-1.093,.094,.689,.127,paint,0,carPaint,carPaint,carPaint)
      }
      if(truck)box(j*.847,1.028,-1.459,.118,.246,1.484,paint,0,carPaint,carPaint,carPaint)
      box(j*.813,1.175,wagon?-2:truck?-.59:-1.33,.092,wagon?.834:.56,.135,body,0,carPaint,carPaint,carPaint)
      box(j*.868,.927,0,.09,.029,2.39,steel)
      box(j*.92,.703,.101,.028,.052,.22,steel)
    }
    box(0,.222,0,1.708,.171,3.9,'#20212c')
    box(0,.014,0,1.957,.01,4.404,'#363639')
    box(0,.658,2.214,.938,.283,.076,tire)
    for(let j of [-1,1]){
     box(j*.838,1.178,-.28,.068,.5,.111,tire)
     box(j*.815,1.147,1.032,.095,.686,.115,body,0,carPaint,carPaint,carPaint)
     shape(j*.799,1.187,1.029,beamTraffic,.08,.641,.146,body,-.679)
     box(j*.921,1.096,.675,.261,.146,.185,body,0,carPaint,carPaint,carPaint)
     box(j*.673,.799,2.204,.378,.181,.05,'#ffeed8')
     box(j*.645,.801,-2.199,.416,.144,.05,'#e61c33')
     for(let k of [-1,1]){
      shape(j*.876,.33,k*1.387,cyl,.332,.213,.332,tire,0,0,piTraffic)
      shape(j*.984,.33,k*1.387,cyl,.207,.021,.207,steel,0,0,piTraffic)
     }
    }
    for(let i=0;i<3;i++)box(0,.574+.086*i,2.258,.829,.028,.044,steel)
    box(0,.38,2.203,1.642,.096,.069,slateTraffic)
    box(0,.499,2.276,.381,.138,.071,'#fdf4d5')
   })
   loose=false
   scene.add(commuter);commuter.castShadow=false
   trafficFleet[variant]=commuter
  }
  commuter.visible=true
  commuter.position.set(car.x,.046+(car.lift||0),car.z)
  commuter.rotation.y=car.yaw
 }
 const beamTraffic=new T.BoxGeometry(1,1,1),piTraffic=Math.PI/2,slateTraffic='#364a58'
 const pedestrians=[]
 function populate(){
  for(let i=0;i<(smallScreen?4:7);i++){
   const actor=Actor(scene,[1,3,4,10,11,0,7,5][i],.91+i%3*.056)
   // Everyone has a natural pace between 1.14 and 1.44 metres a second.
   pedestrians.push({actor,link:null,v:0,pause:0,pace:1.14+.05*((i*3+2)%7)})
  }
 }
 let lastShade=0
 let next=0,bx=Infinity,bz=Infinity,prevX=0,prevZ=0
 // Street trees across the road can sit between a narrow-screen camera
 // and the Hand. Only cut foreground city geometry up to the focal plane.
 function clearLens(aim,lens=cam){
  lensClearance.value=aim?Math.max(.85,lens.position.distanceTo(aim)-1.592):.85
 }
 function render(p,time,dt,near,changing=true,aim=null,mirror=null){
  size();stream(p);updateLamps(p,time)
  signs3d.update(p,active);railway(p,p.railElapsed??time)
  hq.visible=Math.abs(p.x+411)<260&&Math.abs(p.z+2183)<260
  let x=cam.position.x,z=cam.position.z
  if(near)clearLens(aim)
  else lensClearance.value=p.fieldView?.68:Math.max(.7,Math.hypot(x-p.x,z-p.z)-2.778)
  for(let s of lotSigns)s.board.visible=(!near||Streets.d(s.frontStop,p)>25)&&Streets.d(s.frontStop,p)<110
  for(let ad of hoardings){let dx=ad.x-x,dz=ad.z-z;
    ad.frame.visible=dx*dx+dz*dz<(flightEdition?(ad.roof!==null?525:344)**2:48000) && (!ad.arch||dx*dx+dz*dz>158) }
  for(const lot of roadsideTasks)lot.visible=(lot.position.x-p.x)**2+(lot.position.z-p.z)**2<365**2
  breeze.step(dt,cam)
  horizon.geography.waterWind.value=breeze.travel.value
  square?.update(time,p,breeze.travel.value,breeze.motion.value)
  traffic(p,near)
  const highDrone=p.air&&cam.position.y>50&&(smallScreen||slow)&&!held
  // Distant groves already appear in the regional terrain texture and
  // the reduced-detail cell shells. Omit subpixel tree batches on phones.
  const treeRange=smallScreen?(p.air?(slow?1420:1950):(slow?940:1260)):slow?(p.air?2300:1650):Infinity
  for(const cell of treeCells){
   const lx=cell.x-x,lz=cell.z-z
   const dist=lx*lx+lz*lz
   const cutoff=(highDrone?30:near?58:smallScreen?73:86)-(slow?15:0)+(cell.high.visible?7:0)
   const range=treeRange+(cell.low.visible?100:0)
   const detailed=dist<cutoff*cutoff
   cell.high.visible=detailed
   cell.low.visible=!detailed&&dist<range*range
   if(cell.low.visible){
     const n=p.air?Math.round(255*ease((Math.min(2600,treeRange)-Math.sqrt(dist))/305)):255
     if(!n)cell.low.visible=false
     else dissolve(cell.low,n===255?0:n)
   }
  }
  if(!pedestrians.length)populate()
  if(Math.hypot(prevX-p.x,prevZ-p.z)>13||time>next){
   next=time+2.4;prevX=p.x;prevZ=p.z
   let links=[]
   Streets.nearby(p.x,p.z,95,k=>{for(let t of k.roads)if(t.len>32&&t.h<.05&&t.e.cls<6&&Streets.d(t,p)<77)links.push(t)})
   links.sort((a,b)=>Streets.d(a,p)-Streets.d(b,p))
   for(let i=0;i<pedestrians.length;i++){let o=pedestrians[i],e=links[i]
    if(o.link&&links.includes(o.link)&&Streets.d(o.link,p)<64)continue
    o.link=e;o.i=i;o.s=10+rand()*Math.max(1,(e?.len||35)-19);o.dir=i%2?1:-1;
    o.turning=false;o.v=o.pace;o.pause=0;o.fresh=true
   }
  }
  for(let o of pedestrians){
   let {actor,link:e}=o,m=actor.root
   if(!e){m.visible=false;o.poseTime=0;continue}
   // Slow for the end of the block, stop, turn in place, then set off again.
   // The body never slides backwards while the shoulders are still turning.
   const span=Math.min(.2,Math.max(0,dt)),heading=Math.atan2(o.dir*e.dx,o.dir*e.dz)
   const ahead=o.dir>0?e.len-7-o.s:o.s-7
   if(!o.turning&&ahead<.06){o.turning=true;o.pause=.35+.5*(o.i%3);o.dir*=-1}
   const facing=o.fresh?0:Math.abs(angleDiff(m.rotation.y,heading))
   if(o.turning){
    if(o.pause>0)o.pause-=span
    else if(facing<.2)o.turning=false
   }
   const goal=o.turning?0:Math.min(o.pace,Math.sqrt(1.7*Math.max(0,ahead)+.004))*Math.max(0,cos(Math.min(1.5,facing)))
   o.v+=Math.min(1.5*span,Math.max(-2.1*span,goal-o.v))
   const from=o.s
   o.s+=o.dir*(o.turning?0:o.v)*span
   // Step around the street furniture in the middle of the block.
   const detour=.62*(1-ease(Math.abs(o.s-e.len*.5)/4.6))
   const lane=e.e.half+1.16+detour,f=(o.i%3===0&&!e.e.one?-1:1)*lane
   m.position.set(e.x+(o.s-e.len/2)*e.dx-f*e.dz,.04,e.z+(o.s-e.len/2)*e.dz+f*e.dx)
   m.visible=clearRoad(m.position.x,m.position.z,.55,e)&&Streets.d(m.position,p)<(near?29:52)&&(e.e.cls<4||e.e.id%4===0)
   // Keep pedestrians moving behind the parked van during the LED shot.
   // Those between the lens and truck continue walking out of view.
   if(p.commercial&&(m.position.x-p.x)*(x-p.x)+(m.position.z-p.z)*(z-p.z)>0)m.visible=false
   if(m.visible&&span>0){
    const spin=angleDiff(m.rotation.y,heading),limit=2.5*span
    if(o.fresh)m.rotation.y=heading
    else if(!(o.turning&&o.pause>0))m.rotation.y+=Math.max(-limit,Math.min(limit,spin*(1-Math.exp(-span*7))))
    o.fresh=false
    // Small steps keep the feet under the hips while turning on the spot.
    const shuffle=o.turning&&o.pause<=0?.34:0
    actor.pose(span,Math.max(shuffle,Math.abs(o.s-from)/span))
   }else if(!m.visible)o.fresh=true
  }
  sky.position.copy(cam.position);wind.value=breeze.travel.value/breeze.speed
  const rain=scene.userData.storm
  environmentFor(rain?'storm':p.air?'air':'street')
  cityStorm.value=rain?1:0
  updateAircraft(p.airTime??time,rain)
  cityTraffic?.update(p,cam.position,time,false)
  // The aerial tour uses a lower morning sun, shared by sky, shadows and glazing.
  if(!!p.air!==!!scene.userData.sunrise){
    scene.userData.sunrise=!!p.air
    if(p.air)sunDirection.set(.62,.415,.785).normalize()
    else sunDirection.set(-27,65,29).normalize()
    bx=Infinity
  }
  aircraft.value.set(cam.position.x,cam.position.y+.12,cam.position.z,p.air&&!rain?sat((cam.position.y-.65)/1.7):0)
  distanceHaze.value=p.air?sat((cam.position.y-12)/60):0
  civic.glazing.userData.update(skyMap,time,rain?1:0)
  // Direct sun is about two and a half times the open sky on a clear day.
  // Keep that ratio so walls turn away from the light and shadows have depth.
  light.intensity=rain?.42:near?2.2:2.68+.24*distanceHaze.value
  skyFill.intensity=rain?1.17:near?1.04:1.02-.10*distanceHaze.value
  // The physical finish already gathers the sky from the environment. Do not
  // count that light twice, or shade fills in and the sun loses its bite.
  if(allowPost&&!rain){skyFill.intensity*=near?.80:.62;light.intensity*=near?1.06:1.16}
  rim.intensity=near?.74:.49-.19*distanceHaze.value
  let r=near?12.5:p.air?Math.min(360,Math.max(145,Math.ceil(cam.position.y*Math.tan(cam.fov*PI/360)*Math.max(1,cam.aspect)*1.75/32)*32)):slow>1?27:slow?(allowPost?50:27):allowPost?80:34
  // Look ahead of a moving vehicle, where the player is looking.
  const lead=r===80?26:0,sx=p.x+lead*(p.dx||0),sz=p.z+lead*(p.dz||0)
  if(Math.hypot(bx-sx,bz-sz)>r*(near?.27:p.air?.22:r===80?.22:.46)||light.shadow.camera.right!==r||light.shadow.mapSize.x!==light.userData.gridSize){
    light.userData.gridSize=light.shadow.mapSize.x
    bx=Math.round(sx);bz=Math.round(sz)
    light.target.position.set(bx,0,bz)
    // Stabilize the PCF soft kernel in light space, including camera changes.
    const texel=2*r/light.shadow.mapSize.x
    const right=new V(sunDirection.z,0,-sunDirection.x).normalize()
    const up=new V().crossVectors(sunDirection,right)
    for(const axis of [right,up]){
      const t=light.target.position.dot(axis)
      light.target.position.addScaledVector(axis,Math.round(t/texel)*texel-t)
    }
    light.shadow.normalBias=Math.min(.23,.005+.47*texel)
    // Penumbra per metre of drop, a little wider than the bare solar disk.
    if(allowPost)light.shadow.radius=slow?0:.0125*((p.air?1540:238)-1)/(2*r)
    light.position.copy(light.target.position).addScaledVector(sunDirection,(p.air?390:126)/sunDirection.y)
    Object.assign(light.shadow.camera,{left:-r,right:r,bottom:-r,top:r,near:1,far:p.air?1540:238});light.shadow.camera.updateProjectionMatrix()
    renderer.shadowMap.needsUpdate=true
  }
  if(shadowStale&&(time<shadowFresh||time-shadowFresh>.2)){renderer.shadowMap.needsUpdate=true;shadowStale=false;shadowFresh=time}
  if(near&&changing&&time-lastShade>(slow?.096:.042)){renderer.shadowMap.needsUpdate=true;lastShade=time}
  const far=p.studioView?386:p.air?8500:14500
  scene.fog.color.setHex(rain?0x9cabb9:p.air?0xb9cfe0:0xc1e1f5)
  scene.fog.density=near?.0031:p.air?.000112:.00089
  if(far!==cam.far){cam.far=far;sky.scale.setScalar(far/336);cam.updateProjectionMatrix()}
  if(typeof bus!=='undefined'&&bus.water)bus.water(cam.position,rain)
  pondPass?.(renderer,cam,sky,fixed,treeCells,time,rain,slow)
  // A small mirror can refresh independently of the full-resolution
  // street. Camera switches and viewport changes request an immediate image.
  // Reflections and mirrors are small and moving. Draw them without the fine
  // surface work, which costs as much there as in the main picture.
  const plainly=draw=>{
   const fine=fineFinish.value,soft=light.shadow.radius
   fineFinish.value=0;if(allowPost)light.shadow.radius=0
   try{draw()}finally{fineFinish.value=fine;light.shadow.radius=soft}
  }
  const reflectionInterval=smallScreen?(slow?.19:.092):(slow?.095:0)
  if(hq.visible&&(time<studioReflectionTime||time-studioReflectionTime>=reflectionInterval)){
   plainly(()=>hq.userData.reflect(renderer,cam,time,typeof cabin!=='undefined'?cabin?.root:null))
   studioReflectionTime=time
  }
  if(mirror&&(lastMirror!==mirror||time<mirrorTime||time-mirrorTime>=reflectionInterval)){
   plainly(()=>mirror(renderer,time))
   mirrorTime=time
  }
  lastMirror=mirror
 let enhanced=false
  finalView.time=time;finalView.rain=rain;finalView.ground=!p.air;finalView.fromAir=!!p.air
  // Seen from outside, the vehicle being driven. Its cab is handled by depth.
  finalView.own=!near&&!p.air&&p.renderSpeed&&Number.isFinite(p.dx)&&typeof van!=='undefined'&&van?.root.visible?{x:p.x,z:p.z,dx:p.dx,dz:p.dz,lift:p.lift||0}:null
  // Every view gets the finished picture on the ground and in the air. The
  // frame-rate guard first draws fewer pixels, then simpler surfaces, and only
  // at the last level leaves out the finishing pass.
  // Upload the next stretch of trees a cell at a time, ahead of the vehicle.
  if(!near&&!p.air)preloadTrees(p,190)
  const compose=graphicsPass&&(slow<2||graphics==='enhanced')
  lampGain.value=compose?1:0
  if(compose){
   try{
    graphicsPass.draw(scene,cam,{time,rain,speed:p.renderSpeed||0,ground:!p.air,fromAir:p.air,sun:sunDirection,lamp:light,own:finalView.own})
    enhanced=true
   }catch(error){
    console.warn('Springfield graphics fell back to direct rendering',error)
    graphicsPass.dispose()
    graphicsPass=null
   }
  }
  finalView.enhanced=enhanced;finalView.drawn=true
  if(!enhanced){
   graphicsPass?.reset()
   renderer.render(scene,cam)
  }
  if(airFence){gl.deleteSync(airFence);airFence=null}
  if(closeRange===3&&gl?.fenceSync)airFence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
  globalThis.jdFrameMeter?.(
   p.air||typeof phase!=='undefined'&&phase==='drone'?'Drone':
   typeof phase!=='undefined'&&phase==='square'?'Studio':
   typeof van!=='undefined'&&van?.charger?'Charger':
   typeof phase!=='undefined'&&phase==='road'?'Van':'Shift'
  )
 }
 // Repeat the finished frame, with no simulation step, so another canvas can
 // copy it in the same task. The drawing buffer is not preserved otherwise.
 const finalView={time:0,rain:false,speed:0,ground:false,fromAir:false,sun:sunDirection,lamp:light,enhanced:false,drawn:false}
 function redraw(){
  if(!finalView.drawn)return
  if(finalView.enhanced&&graphicsPass)graphicsPass.draw(scene,cam,finalView)
  else renderer.render(scene,cam)
 }
 // Hand a mesh's geometry to the graphics card before it is first seen. A
 // plain stand-in material keeps this free of any real drawing.
 const stagedFor=new WeakSet(),stagingView=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const stagingMesh=new T.Mesh(new T.BufferGeometry(),new T.MeshBasicMaterial({colorWrite:false,depthWrite:false}))
 stagingMesh.frustumCulled=false
 let stagingTarget=null
 function preload(object){
  let fresh=0
  const before=renderer.getRenderTarget(),shade=renderer.shadowMap.needsUpdate
  object.traverse(m=>{
   if(!m.isMesh||!m.geometry||stagedFor.has(m.geometry))return
   stagedFor.add(m.geometry);fresh++
   stagingTarget||=new T.WebGLRenderTarget(1,1,{depthBuffer:false})
   const range={start:m.geometry.drawRange.start,count:m.geometry.drawRange.count}
   renderer.shadowMap.needsUpdate=false
   stagingMesh.geometry=m.geometry;m.geometry.setDrawRange(0,3)
   renderer.setRenderTarget(stagingTarget);renderer.render(stagingMesh,stagingView)
   m.geometry.setDrawRange(range.start,range.count)
  })
  if(fresh){renderer.setRenderTarget(before);renderer.shadowMap.needsUpdate=shade}
  return fresh
 }
 // The nearest detailed trees that have not been uploaded yet, one cell at a time.
 function preloadTrees(p,reach){
  let best=null,d=reach*reach
  for(const cell of treeCells){
   if(cell.staged)continue
   const q=(cell.x-p.x-60*(p.dx||0))**2+(cell.z-p.z-60*(p.dz||0))**2
   if(q<d){d=q;best=cell}
  }
  if(!best)return false
  best.staged=true;preload(best.high);preload(best.low)
  return true
 }
 const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms))
 // Wait until the graphics card has really finished what it was given.
 async function drained(limit){
  if(!gl?.fenceSync){await pause(0);return}
  const fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
  gl.flush()
  while(gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED&&performance.now()<limit)await pause(1)
  gl.deleteSync(fence)
 }
 // Do the one-time work of a new scene behind the loading cover: shaders,
 // textures and the streets around the start. Then time a few real frames and
 // open at a quality this computer can hold.
 async function settle(frame,p,cancelled=()=>false){
  hold(false)
  const begun=performance.now(),limit=begun+6000
  const before=renderer.getRenderTarget()
  // Once each for the finished picture and for drawing straight to the screen.
  try{
   for(const target of graphicsPass?[graphicsPass.scene,null]:[null]){
    renderer.setRenderTarget(target)
    if(gl?.getExtension('KHR_parallel_shader_compile'))await Promise.race([renderer.compileAsync(scene,cam),pause(2500)])
    else renderer.compile?.(scene,cam)
    renderer.setRenderTarget(before)
    if(cancelled())return
   }
  }catch(error){console.warn('Springfield shader preparation skipped',error)}
  finally{renderer.setRenderTarget(before)}
  for(const o of [...active.values(),...midrange.values()])preload(o.m)
  while(performance.now()<limit-2500&&preloadTrees(p,190))if(performance.now()-begun>40)await pause(0)
  if(cancelled())return
  for(let i=0;i<2;i++){frame();await drained(limit);if(cancelled())return}
  // The timing gets its own allowance, so the slowest computers are measured too.
  const closing=performance.now()+3500
  for(let step=0;step<4;step++){
   let best=Infinity
   // Shadows refresh now and then. Time the ordinary frames between them.
   for(let i=0;i<3&&(!i||best<250);i++){
    const t=performance.now()
    frame();await drained(closing)
    if(cancelled())return
    best=Math.min(best,performance.now()-t)
   }
   if(best<22||!reduce())break
   if(best>60)reduce()
   if(performance.now()>closing)break
   frame();await drained(closing)
   if(cancelled())return
  }
 }
 function motorCars(x,z){
   const cars=[]
   Streets.nearby(x,z,145,k=>{
     for(const slot of lotScene?.slots(k)||[]){
       if(slot.car&&Math.abs(x-slot.x)<18&&Math.abs(z-slot.z)<18)
         cars.push({x:slot.x,z:slot.z,yaw:-slot.A,w:1.87,d:4.56,lift:0})
     }
   })
   if(x>3070&&x<3500&&z>2130&&z<2450&&typeof kraftParked!=='undefined')
     for(const c of kraftParked)if(Math.abs(x-c.x)<18&&Math.abs(z-c.z)<18)cars.push(c)
   return cars
 }
 return {scene,cam,renderer,render,redraw,size,walls,motorCars,solidsNear,wet,
  shoo(x,z){for(const o of pedestrians)if(o.link&&Math.hypot(o.actor.root.position.x-x,o.actor.root.position.z-z)<6)o.link=null},
  people(x,z,reach){return [...pedestrians.map(o=>o.actor),...(square?.people?.()||[])].filter(a=>a.root.visible&&Math.hypot(a.root.position.x-x,a.root.position.z-z)<reach).map(a=>a.root.position)},clearLens,ready,stats,prepareFlight,flightReady,
  // A job photograph gets the same developed finish as the live view. Returns
  // false where the compositor is unavailable, so the caller can draw it plain.
  photograph(view,target){
   if(!graphicsPass||slow>1&&graphics!=='enhanced')return false
   const before=renderer.getRenderTarget(),gain=lampGain.value
   try{
    lampGain.value=1;renderer.setRenderTarget(target);graphicsPass.reset()
    graphicsPass.draw(scene,view,{time:finalView.time,rain:finalView.rain,speed:0,ground:true,fromAir:false,sun:sunDirection,lamp:light,own:null,frame:target})
    return true
   }catch(error){console.warn('Springfield photograph fell back to direct rendering',error);return false}
   finally{graphicsPass.reset();lampGain.value=gain;renderer.setRenderTarget(before)}
  },
  resetGraphicsHistory(){graphicsPass?.reset();mirrorTime=studioReflectionTime=-Infinity},get atlasCells(){return nt},
  reduce,
  hold,get held(){return !!held},
  recover(){
   if(held)return false
   if(slow)slow--
   else if(lean)lean=false
   else return false
   applyLevel();return true
  },
  settle,preload,get level(){return slow+(lean||slow&&graphicsPass?1:0)},
  get levelName(){return (graphicsPass?'Level '+(this.level+1)+' of 4':'Light '+(slow+1)+' of 3')+(held?' · held':'')}}

}

// Northeast corner of Grant and Commercial. Replace three generic shells
// with a kitchen and two open carhop canopies on their mapped axes.
function commercialDriveIn({box,plane,post,compact,tile,ink,sign}){
 const red='#c92237',blue='#136393',yellow='#ffcb35',white='#fff8df',dark='#273747',steel='#aeb9b9'
 const brand=tile(q=>{
   ink(blue,0,0,256,256)
   q.beginPath()
   for(const [i,[x,y]] of [[9,12],[128,51],[247,12],[247,244],[128,205],[9,244]].entries()){
     if(i)q.lineTo(x,y);else q.moveTo(x,y)
   }
   q.closePath();q.fillStyle=yellow;q.fill()
   q.textAlign='center';q.textBaseline='middle';q.fillStyle=red
   q.font='italic 900 82px sans-serif';q.fillText('SONIC',128,118,224)
   q.font='bold 30px sans-serif';q.fillStyle=blue;q.fillText('DRIVE-IN',128,177)
 })
 const menu=tile(q=>{
   ink(white,0,0,256,256);ink(red,0,0,256,41)
   q.fillStyle=white;q.textAlign='center';q.font='bold 24px sans-serif';q.fillText('ORDER HERE',128,30)
   for(let i=0;i<3;i++)for(let j=0;j<3;j++){
     const x=8+i*83,y=50+j*68
     ink([yellow,'#74c9db','#fcba79'][(i+j)%3],x,y,74,38)
     ink('#9d3426',x+15,y+16,45,10);ink('#ffdf82',x+13,y+10,49,7)
     ink(blue,x,y+41,72,5);ink(dark,x,y+50,50,3)
   }
 })
 const drive=sign('DRIVE THRU',red,white,false)
 const panel=(x,y,z,w,h,a,t)=>box(x,y,z,w,h,.105, 'white',a,t)
 plane(-482,.017,-2299,53,47,'#737579')
 plane(-482,.021,-2298,17,35,'#c8c6b9')
 // Restaurant, recessed glass, awnings, roof coping and exhaust equipment.
 box(-483,2.19,-2300,12.8,4.38,30.8,'#e0c19f')
 for(const [y,h,c] of [[.49,.96,'#944735'],[3.54,.42,red],[3.86,.18,yellow],[4.29,.62,blue],[4.62,.09,steel]])
   box(-483,y,-2300,13.06,h,31.12,c)
 box(-483,4.69,-2300,12.54,.1,30.59,'#797d81')
 for(let i=0;i<3;i++){
   box(-482,5.22,-2309+6*i,2.2,.94,2.76,steel)
   for(let k=-2;k<3;k++)box(-482+.35*k,5.71,-2309+6*i,.19,.055,2.35,dark)
 }
 for(let j=-2;j<=2;j++)box(-483+j*2,1.94,-2284.55,1.85,1.88,.12,'#264557')
 box(-483,3.12,-2283.97,11,.22,1.44,red)
 panel(-483,4.42,-2284.33,6.3,2.36,0,brand)
 for(const side of [-1,1]){
   const x=-483+side*6.53
   for(let j=0;j<4;j++)box(x,1.94,-2291-1.62*j,.17,1.56,1.51,'#274b5d')
   box(x+.36*side,1.14,-2293.45,.93,.11,6.8,steel)
   box(x+.69*side,3.06,-2293.45,1.85,.2,7.36,red)
   panel(x+side*.16,4.23,-2293,5,1.68,-side*Math.PI/2,brand)
 }
 // Two aprons open onto Commercial. Circle north on the east side
 // of the kitchen, order on the west, then exit toward Commercial.
 for(const x of [-492,-471]){
   plane(x,.031,-2272.2,5.9,8.95,'#858686')
   for(let side of [-1,1])plane(x+side*2.66,.04,-2273,.104,6.8,white)
 }
 for(let z of [-2307,-2293,-2280]){
   plane(-471,.036,z,.28,2.8,white)
   for(let j of [-1,1])plane(-471+j*.39,.037,z-.97,1.3,.24,white,j*.79)
 }
 panel(-489.72,2.6,-2305,4.75,.93,Math.PI/2,drive)
 panel(-490.3,1.43,-2311,1.42,1.78,Math.PI/2,menu)
 post(-490.3,.46,-2311,.1,.9,dark)
 for(let z of [-2306,-2286,-2280]){
   plane(-492,.036,z,.28,2.8,white)
   for(let j of [-1,1])plane(-492+j*.39,.037,z+.97,1.3,.24,white,-j*.79)
 }
 compact(-492,-2293,0,'#683334')
 for(const [x,z,len,side,count] of [[-501,-2292,22,-1,6],[-464,-2301,35,1,10]]){
   for(let i=0;i<count;i++){
     const bay=z+len*((i+.5)/count-.5)
     box(x,3.07,bay,5.24,.115,.108,steel)
     for(const j of [-1,1]){
      box(x+j*1.61,2.99,bay,.85,.066,.29,'#ffefc6')
      box(x+j*1.61,3.74,bay,.077,.065,len/count,steel)
     }
   }
   box(x,3.21,z,5.35,.24,len,white)
   box(x,3.45,z,5.44,.32,len+.11,red)
   box(x,3.67,z,5.49,.13,len+.18,yellow)
   box(x,3.76,z,5.1,.08,len-.21,steel)
   const step=(len-1)/count
   for(let j=0;j<=count;j++){
     const v=z+(j-count/2)*step,u=x+side*2.04
     plane(x,.039,v,5.4,.103,white)
     post(u,1.57,v,.107,3.14,blue)
     box(x,3.04,v,5.04,.14,.14,steel)
     if(j===count)continue
     const center=v+step*.5
     panel(u-side*.16,1.51,v+.43,.82,1.08,side*Math.PI/2,menu)
     box(u,1.39,v+.43,.22,.17,.91,blue)
     box(u-side*.24,1.02,v+.43,.12,.15,.15,red)
     if((j+(side+1))%3===1)compact(x-side*.56,center,-side*Math.PI/2,['#e1ebeb','#21557a','#a73737','#414651'][j%4])
   }
 }
 // Two faces for the Commercial and Grant approaches.
 post(-506,4.14,-2278,.34,8.28,blue)
 box(-506,7.79,-2278,5.4,2.87,.41,blue,-.64,brand,brand)
 box(-506,5.61,-2278,5.13,.96,.31,red,-.64,drive,drive)
}
// Blender roof lantern data
const roofLanternParts=[["#595d59",16,"pP8AALQApP8iALQAlf8iALQAlf8AALQAlP8iAEz/lP8AAEz/o/8iAEz/o/8AAEz/bAAAALQAbAAiALQAXQAiALQAXQAAALQAXAAiAEz/XAAAAEz/awAiAEz/awAAAEz/AAABAAIAAAACAAMAAwACAAQAAwAEAAUABQAEAAYABQAGAAcABwAGAAEABwABAAAAAwAFAAcAAwAHAAAABAACAAEABAABAAYACAAJAAoACAAKAAsACwAKAAwACwAMAA0ADQAMAA4ADQAOAA8ADwAOAAkADwAJAAgACwANAA8ACwAPAAgADAAKAAkADAAJAA4A"],["#416471",8,"AgBdAEr//v9jAEr//v9jALYAAgBdALYAjv8kALYAkv8eALYAjv8kAEr/kv8eAEr/AAABAAIAAAACAAMAAwACAAQAAwAEAAUABQAEAAYABQAGAAcABwAGAAEABwABAAAAAwAFAAcAAwAHAAAABAACAAEABAABAAYA"],["#c1beb2",112,"AgBiALEA/v9oALEA/v9oALcAAgBiALcAjP8pALcAkP8jALcAjP8pALEAkP8jALEAAgBiAHUA/v9oAHUA/v9oAHsAAgBiAHsAjP8pAHsAkP8jAHsAjP8pAHUAkP8jAHUAAgBiADkA/v9oADkA/v9oAD8AAgBiAD8AjP8pAD8AkP8jAD8AjP8pADkAkP8jADkAAgBiAP3//v9oAP3//v9oAAMAAgBiAAMAjP8pAAMAkP8jAAMAjP8pAP3/kP8jAP3/AgBiAMH//v9oAMH//v9oAMf/AgBiAMf/jP8pAMf/kP8jAMf/jP8pAMH/kP8jAMH/AgBiAIX//v9oAIX//v9oAIv/AgBiAIv/jP8pAIv/kP8jAIv/jP8pAIX/kP8jAIX/AgBiAEn//v9oAEn//v9oAE//AgBiAE//jP8pAE//kP8jAE//jP8pAEn/kP8jAEn//v9iALcAAgBoALcAAgBoALEA/v9iALEAdAApALEAcAAjALEAdAApALcAcAAjALcA/v9iAHsAAgBoAHsAAgBoAHUA/v9iAHUAdAApAHUAcAAjAHUAdAApAHsAcAAjAHsA/v9iAD8AAgBoAD8AAgBoADkA/v9iADkAdAApADkAcAAjADkAdAApAD8AcAAjAD8A/v9iAAMAAgBoAAMAAgBoAP3//v9iAP3/dAApAP3/cAAjAP3/dAApAAMAcAAjAAMA/v9iAMf/AgBoAMf/AgBoAMH//v9iAMH/dAApAMH/cAAjAMH/dAApAMf/cAAjAMf//v9iAIv/AgBoAIv/AgBoAIX//v9iAIX/dAApAIX/cAAjAIX/dAApAIv/cAAjAIv//v9iAE//AgBoAE//AgBoAEn//v9iAEn/dAApAEn/cAAjAEn/dAApAE//cAAjAE//AAABAAIAAAACAAMAAwACAAQAAwAEAAUABQAEAAYABQAGAAcABwAGAAEABwABAAAAAwAFAAcAAwAHAAAABAACAAEABAABAAYACAAJAAoACAAKAAsACwAKAAwACwAMAA0ADQAMAA4ADQAOAA8ADwAOAAkADwAJAAgACwANAA8ACwAPAAgADAAKAAkADAAJAA4AEAARABIAEAASABMAEwASABQAEwAUABUAFQAUABYAFQAWABcAFwAWABEAFwARABAAEwAVABcAEwAXABAAFAASABEAFAARABYAGAAZABoAGAAaABsAGwAaABwAGwAcAB0AHQAcAB4AHQAeAB8AHwAeABkAHwAZABgAGwAdAB8AGwAfABgAHAAaABkAHAAZAB4AIAAhACIAIAAiACMAIwAiACQAIwAkACUAJQAkACYAJQAmACcAJwAmACEAJwAhACAAIwAlACcAIwAnACAAJAAiACEAJAAhACYAKAApACoAKAAqACsAKwAqACwAKwAsAC0ALQAsAC4ALQAuAC8ALwAuACkALwApACgAKwAtAC8AKwAvACgALAAqACkALAApAC4AMAAxADIAMAAyADMAMwAyADQAMwA0ADUANQA0ADYANQA2ADcANwA2ADEANwAxADAAMwA1ADcAMwA3ADAANAAyADEANAAxADYAOAA5ADoAOAA6ADsAOwA6ADwAOwA8AD0APQA8AD4APQA+AD8APwA+ADkAPwA5ADgAOwA9AD8AOwA/ADgAPAA6ADkAPAA5AD4AQABBAEIAQABCAEMAQwBCAEQAQwBEAEUARQBEAEYARQBGAEcARwBGAEEARwBBAEAAQwBFAEcAQwBHAEAARABCAEEARABBAEYASABJAEoASABKAEsASwBKAEwASwBMAE0ATQBMAE4ATQBOAE8ATwBOAEkATwBJAEgASwBNAE8ASwBPAEgATABKAEkATABJAE4AUABRAFIAUABSAFMAUwBSAFQAUwBUAFUAVQBUAFYAVQBWAFcAVwBWAFEAVwBRAFAAUwBVAFcAUwBXAFAAVABSAFEAVABRAFYAWABZAFoAWABaAFsAWwBaAFwAWwBcAF0AXQBcAF4AXQBeAF8AXwBeAFkAXwBZAFgAWwBdAF8AWwBfAFgAXABaAFkAXABZAF4AYABhAGIAYABiAGMAYwBiAGQAYwBkAGUAZQBkAGYAZQBmAGcAZwBmAGEAZwBhAGAAYwBlAGcAYwBnAGAAZABiAGEAZABhAGYAaABpAGoAaABqAGsAawBqAGwAawBsAG0AbQBsAG4AbQBuAG8AbwBuAGkAbwBpAGgAawBtAG8AawBvAGgAbABqAGkAbABpAG4A"],["#8b8a81",16,"nP8AALwAnP8iALwAnP8iAKwAnP8AAKwAZAAiAKwAZAAAAKwAZAAiALwAZAAAALwAnP8AAFT/nP8iAFT/nP8iAET/nP8AAET/ZAAiAET/ZAAAAET/ZAAiAFT/ZAAAAFT/AAABAAIAAAACAAMAAwACAAQAAwAEAAUABQAEAAYABQAGAAcABwAGAAEABwABAAAAAwAFAAcAAwAHAAAABAACAAEABAABAAYACAAJAAoACAAKAAsACwAKAAwACwAMAA0ADQAMAA4ADQAOAA8ADwAOAAkADwAJAAgACwANAA8ACwAPAAgADAAKAAkADAAJAA4A"],["#383e40",96,"mv8hALcAmv8rALcAmv8rAK8Amv8hAK8AZgArAK8AZgAhAK8AZgArALcAZgAhALcAqv8rALcAqv81ALcAqv81AK8Aqv8rAK8AVgA1AK8AVgArAK8AVgA1ALcAVgArALcAu/81ALcAu/8/ALcAu/8/AK8Au/81AK8ARQA/AK8ARQA1AK8ARQA/ALcARQA1ALcAzf8+ALcAzf9IALcAzf9IAK8Azf8+AK8AMwBIAK8AMwA+AK8AMwBIALcAMwA+ALcA3v9IALcA3v9SALcA3v9SAK8A3v9IAK8AIgBSAK8AIgBIAK8AIgBSALcAIgBIALcA7/9SALcA7/9cALcA7/9cAK8A7/9SAK8AEQBcAK8AEQBSAK8AEQBcALcAEQBSALcAmv8hAFH/mv8rAFH/mv8rAEn/mv8hAEn/ZgArAEn/ZgAhAEn/ZgArAFH/ZgAhAFH/qv8rAFH/qv81AFH/qv81AEn/qv8rAEn/VgA1AEn/VgArAEn/VgA1AFH/VgArAFH/u/81AFH/u/8/AFH/u/8/AEn/u/81AEn/RQA/AEn/RQA1AEn/RQA/AFH/RQA1AFH/zf8+AFH/zf9IAFH/zf9IAEn/zf8+AEn/MwBIAEn/MwA+AEn/MwBIAFH/MwA+AFH/3v9IAFH/3v9SAFH/3v9SAEn/3v9IAEn/IgBSAEn/IgBIAEn/IgBSAFH/IgBIAFH/7/9SAFH/7/9cAFH/7/9cAEn/7/9SAEn/EQBcAEn/EQBSAEn/EQBcAFH/EQBSAFH/AAABAAIAAAACAAMAAwACAAQAAwAEAAUABQAEAAYABQAGAAcABwAGAAEABwABAAAAAwAFAAcAAwAHAAAABAACAAEABAABAAYACAAJAAoACAAKAAsACwAKAAwACwAMAA0ADQAMAA4ADQAOAA8ADwAOAAkADwAJAAgACwANAA8ACwAPAAgADAAKAAkADAAJAA4AEAARABIAEAASABMAEwASABQAEwAUABUAFQAUABYAFQAWABcAFwAWABEAFwARABAAEwAVABcAEwAXABAAFAASABEAFAARABYAGAAZABoAGAAaABsAGwAaABwAGwAcAB0AHQAcAB4AHQAeAB8AHwAeABkAHwAZABgAGwAdAB8AGwAfABgAHAAaABkAHAAZAB4AIAAhACIAIAAiACMAIwAiACQAIwAkACUAJQAkACYAJQAmACcAJwAmACEAJwAhACAAIwAlACcAIwAnACAAJAAiACEAJAAhACYAKAApACoAKAAqACsAKwAqACwAKwAsAC0ALQAsAC4ALQAuAC8ALwAuACkALwApACgAKwAtAC8AKwAvACgALAAqACkALAApAC4AMAAxADIAMAAyADMAMwAyADQAMwA0ADUANQA0ADYANQA2ADcANwA2ADEANwAxADAAMwA1ADcAMwA3ADAANAAyADEANAAxADYAOAA5ADoAOAA6ADsAOwA6ADwAOwA8AD0APQA8AD4APQA+AD8APwA+ADkAPwA5ADgAOwA9AD8AOwA/ADgAPAA6ADkAPAA5AD4AQABBAEIAQABCAEMAQwBCAEQAQwBEAEUARQBEAEYARQBGAEcARwBGAEEARwBBAEAAQwBFAEcAQwBHAEAARABCAEEARABBAEYASABJAEoASABKAEsASwBKAEwASwBMAE0ATQBMAE4ATQBOAE8ATwBOAEkATwBJAEgASwBNAE8ASwBPAEgATABKAEkATABJAE4AUABRAFIAUABSAFMAUwBSAFQAUwBUAFUAVQBUAFYAVQBWAFcAVwBWAFEAVwBRAFAAUwBVAFcAUwBXAFAAVABSAFEAVABRAFYAWABZAFoAWABaAFsAWwBaAFwAWwBcAF0AXQBcAF4AXQBeAF8AXwBeAFkAXwBZAFgAWwBdAF8AWwBfAFgAXABaAFkAXABZAF4A"],["#6c93a0",8,"/v9dALYAAgBjALYAAgBjAEr//v9dAEr/cgAkAEr/bgAeAEr/cgAkALYAbgAeALYAAAABAAIAAAACAAMAAwACAAQAAwAEAAUABQAEAAYABQAGAAcABwAGAAEABwABAAAAAwAFAAcAAwAHAAAABAACAAEABAABAAYA"],["#c8c4b3",8,"BgBjALoABgBsALoA+v9sALoA+v9jALoA+v9sAEb/+v9jAEb/BgBsAEb/BgBjAEb/AAABAAIAAAACAAMAAwACAAQAAwAEAAUABQAEAAYABQAGAAcABwAGAAEABwABAAAAAwAFAAcAAwAHAAAABAACAAEABAABAAYA"]]
