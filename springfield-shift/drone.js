'use strict'
// All flight distances are metres along the same centerlines as the street
// simulation. North Main is also an independent departure, from Division.
const droneOrder=[22,...fullTour].filter((id,i,arr)=>arr.indexOf(id)===i)
for(let i=0;i<tours.length;i++)if(!droneOrder.includes(i))droneOrder.push(i)
const tallObjects=BLOCKS.buildings.filter(b=>b[7]>=300).map(([x,z,w,d,a,k,l,h])=>[x,z,h*.1+6,Math.min(86,Math.hypot(w,d)*.5)])
tallObjects.push([3107,2050,39,8],[-2311,1543,85,7],[495,-3376,78,6],[496,-3389,70,6])
let flight=null
// Hold the last finished picture over the city while the next camera station
// is prepared, then cross-dissolve into it. The canvas itself never fades, so
// the dark page behind it cannot show between two stops.
const airHold=(()=>{
 let layer=null,timer=0
 function capture(){
  const source=$('world')
  if(!world?.redraw||!source.width||!source.height)return
  if(!layer){
   layer=document.createElement('canvas');layer.id='airHold'
   layer.setAttribute('aria-hidden','true');layer.hidden=true
   source.after(layer)
  }
  const visible=layer.hidden?0:Number(getComputedStyle(layer).opacity)||0
  const scale=Math.min(1,2048/Math.max(source.width,source.height))
  const w=Math.max(1,Math.round(source.width*scale)),h=Math.max(1,Math.round(source.height*scale))
  // A second jump during a dissolve keeps exactly the mix that is on screen.
  // A new size starts over with a complete picture, never an empty canvas.
  const fresh=!visible||layer.width!==w||layer.height!==h
  if(fresh){layer.width=w;layer.height=h}
  const c=layer.getContext('2d',{alpha:false})
  world.redraw()
  c.globalAlpha=fresh?1:1-visible
  if(c.globalAlpha>0)c.drawImage(source,0,0,w,h)
  c.globalAlpha=1
  clearTimeout(timer)
  layer.classList.remove('dissolve');layer.style.opacity='1';layer.hidden=false
 }
 function release(){
  if(!layer||layer.hidden)return
  // Commit the opaque state before the transition begins.
  void layer.offsetWidth
  layer.classList.add('dissolve');layer.style.opacity='0'
  clearTimeout(timer);timer=setTimeout(clear,900)
 }
 function clear(){
  clearTimeout(timer)
  if(layer&&!layer.hidden){layer.hidden=true;layer.classList.remove('dissolve');layer.width=layer.height=1}
 }
 return {capture,release,clear}
})()
function makeFlight(path){
 return {path,s:0,cut:true,mode:0,rate:1,chapter:-1,
  still:typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches}
}
function flyCamera(f,cam,dt){
 const s=f.s,path=f.path,at=offset=>path.at(sat(s+offset,0,path.length))
 const p=path.at(s)
 // Track the street in the lower middle of the frame. Orbit on the
 // outside of the route, looking inward toward the Hammons towers.
 let x=0,z=0
 for(let i=-8;i<=8;i++){
  const q=at(i*5),weight=(9-Math.abs(i))/81
  x+=q.x*weight;z+=q.z*weight
 }
 const dx=x-872,dz=z-34
 const distance=Math.hypot(dx,dz)
 // Hold the last bearing as we pass through the skyline itself.
 const desired=Math.atan2(dx,dz)
 const time=sat(dt,0,.25),speed=Math.sqrt(Math.min(f.rate,4))
 const change=angleDiff(f.heading??desired,desired)
 f.heading=f.cut?desired:f.heading+sat(change*ease((distance-55)/235)*(1-Math.exp(-time*speed*.95)),-.118*time*speed,.118*time*speed)
 const yaw=f.heading,port=sat((1.24-cam.aspect)/.72)
 const height=76+sat(distance/2500)*30+Math.min(16,p.lift||0)
 const reach=height*mix(3.42,2.85,port)
 const cx=x+sin(yaw)*reach,cz=z+cos(yaw)*reach
 const floor=airFloor(cx,cz,height)
 f.height=f.cut?floor:Math.max(floor,mix(f.height,floor,1-Math.exp(-time*1.2)))
 cam.position.set(cx,f.height,cz)
 cam.fov=42+port*20
 const pitch=Math.min(Math.atan2(f.height-5,reach)-.092-port*.012,.255+port*.07)
 cam.rotation.set(-pitch,yaw,0,'YXZ')
 cam.near=airDepth(cam)
 cam.updateProjectionMatrix()
 f.cut=false
 p.fieldView=true;p.air=true;p.touring=true
 return p
}

// The same autonomous camera flies the landmark circuit and the mapped
// streets. The first pass includes sites that sit well back from a road.
// Dimensions below are framing guides in metres, not surveyed heights.
const airCircuit=(()=>{
 const extras=[
 ['Fire Station 2',-425,-2237,37,30],['Cox North Hospital',205,-1886,122,88],
 ['Drury University',510,-852,145,130],['Missouri State University',1087,924,160,145],
 ['Plaster Stadium',1127,1271,159,139],['Phelps Grove Park',777,2156,155,105],
 ['Saint Agnes Cathedral',189,531,48,39],['Springfield National Cemetery',2507,3851,131,138],
 ['Ozarks Tech',1329,-724,128,97],['Evangel University',2654,-1337,175,140],
 ['Horton Smith Golf Course',-3579,4179,165,132],['Fire Station 1',652,1359,49,39],
 ['Twin Oaks Country Club',474,7911,151,126],
 ['Downtown skyline',799,6,196,170],['Cox Medical Tower',70,-1695,56,45],
 ['Cox South · West Tower',1015,6966,87,80],
 ['Fire Station 2 · tower',-425.86,-2222,41,31],
 ['Sonic Drive-In · Commercial & Grant',-483,-2299,49,48],
 ['Cox South · pond',1460,7082,140,76],['Kraft Heinz factory',3211,2172,309,255],['US 65 · East Springfield',5993,3175,255,260]]
 const stops=[...landmarks,...extras]
 const order=[0,71,55,72,1,12,11,31,56,69,19,14,57,18,13,43,5,44,42,2,3,4,6,22,21,61,23,8,9,40,39,10,68,7,20,26,27,28,58,29,59,66,60,37,24,17,16,46,35,70,67,36,52,51,53,38,41,65,47,34,50,33,48,54,30,64,63,32,49,25,62,45,15]
 // Subject position, camera and target heights, heading and tilt.
 // A final diameter is supplied for sights without a model footprint
 // in the route data. Headings approach the rendered public frontage
 // or, for grounds and campuses, look along the site's longer axis.
 const views={
   74:[3211,2172,68,8,.07,.38],75:[5993,3175,148,6,1.21,.54],
   71:[-420,-2219,23,6,.47,.544],0:[-407,-2182.83,27,4,.85,.71],1:[-518,-2343,45,2,.06,1.03],
   2:[10,0,69,2,-1.45,.269],3:[16,-58,62,9,0,.8],4:[152,-24,52,8,.15,.82],
   5:[-69,-54,64,14,-.85,.94],6:[178,-36,73,17,.59,.84],
   7:[887,-56,115,50,-.73,.599],8:[523,-41,85,13,-.24,.98],9:[616,-35,120,6,.21,.90],
   10:[1121,-287,177,3,-.83,1.13],
   11:[279,-2337,73,6,-1,1.04],12:[225,-2334,36,2.2,-.21,.76,42],72:[-483,-2297,56,2.5,-.54,.86,53],
   13:[3,-891,64,11,-1.42,.84],14:[465,-987,58,10,-1.7,.84],
   15:[2480,5100,163,6,.43,1.14],16:[-390,3209,128,6,.68,1.09],
   17:[-373,3046,124,9,1.85,1.08],18:[49,-1003,78,11,-1.37,.88],
   19:[327,-991,111,9,2.76,.99],20:[810,120,103,17,-2.5,.82],
   21:[111,194,26,8.8,.09,.37],22:[87,194,27,10,-.12,.37],
   23:[312,48,71,7,2.94,.90],24:[1499,3283,152,19,1.96,.96,180],
   25:[2574,3131,111,18,1.19,.86],26:[833,359,102,29,-.57,.73],
   27:[818,477,87,10,-.24,.87],
   28:[807,761,143,12,.84,.89],29:[1207,1144,95,8,1.86,.76],
   30:[2079,-1356,27,8,.08,.35,42],31:[495,-2318,52,5,2.96,.79,62],
   32:[2652,9,86,4,1.88,.89,106],33:[-1909,107,76,5,2.94,.92],
   34:[-2855,2858,60,4,-.28,.89,54],35:[1098,7082,167,16,-1.4,1.02,190],
   36:[-2493,5320,120,5,-.10,.95,125],37:[1194,2206,109,5,.19,.92],
   38:[-2647,4190,115,5,-.48,1,112],39:[832,-225,126,2,.34,1.13,130],
   40:[677,-200,103,6,-.19,.96],41:[-3112,4258,125,2,.78,1.13,160],
   42:[-330,130,66,5,-.33,.88],43:[141,-192,70,3,-.39,1.06,65],
   44:[-237,-57,95,5,.18,.95],45:[2534,5100,146,5,1.48,1.12,163],
   46:[-307,3196,104,6,1.59,.89,112],47:[-2746,3480,152,11,1.62,1.01,180],
   48:[-1717,-2350,130,4,1.22,1.15,220],49:[2715,903,95,22,.86,.84,70],
   50:[-5013,3057,139,5,.59,1.03,145],51:[-2235,5315,131,7,.8,.96,142],
   52:[-2054,5578,115,5,1.53,.94,111],53:[-2274,4740,71,5,1.43,.87,66],
   54:[-1836,-3690,118,4,-.74,1.01,108],55:[-425,-2237,48,4,2.59,.88],
   56:[128,-1808,163,10,-.4,1.05],57:[639,-1039,117,6,.54,.91],
   58:[956,1138,102,7,-2.47,.86],59:[1092,1252,152,5,.14,1.17],
   60:[779,2169,150,2,.24,1.12],61:[189,531,64,8,1.38,.88],
   62:[2518,3952,128,2,.14,1.10],
   63:[1340,-747,133,6,.34,1.03],64:[2569,-1341,143,8,.59,.94],
   65:[-3910,4032,248,1,1.11,1.14,280],66:[671,1378,74,5,2.72,.91],
   67:[663,7943,159,2,2.64,1.12,175],
   68:[590,40,57,24,2.17634,.04172],69:[73,-1695,75,23,-.75,.57],70:[1020,7000,114,29,-2.19,.612],
   73:[1460,7082,11,2,Math.atan2(103,7),Math.atan2(9,Math.hypot(103,7))]
 }
 // The original ranges frame each subject. Lower the flight path along
 // that radius to reveal the facade without shrinking the landmark.
 // Heading is the bearing from the subject out toward the camera.
 const fronts={
   0:1.35,10:-.813,15:1.31,16:1.38,17:2.84,20:-2.81,25:1.34,
   28:.46,29:1.8,45:1.29,46:1.86,57:.31,63:.23
 }
 const grounds=new Set([1,2,11,39,41,43,48,60,62,65,67])
 const fields=new Set([10,59])
 const lowRise=new Set([0,12,15,16,17,31,32,33,34,36,42,44,45,46,50,51,52,53,54,72])
 const positions=[...new Set([...order,...stops.keys()])].map((index,i)=>{
  let [title,x,z,w,d]=stops[index]
  if(index===10){title='Springfield Cardinals · Route 66 Stadium';w=172}
  const footprint=Math.max(w,d)||96
  const [u,v,height,target,heading,angle,size=footprint]=views[index]||
   [x,z,sat(40+footprint*.67,52,170),6,0,1.03]
  const tilt=index===2?.269:fields.has(index)?.345:grounds.has(index)?.335:lowRise.has(index)?.284:
    target>=16?.265:Math.min(.31,angle*.47)
  const range=(height-target)/Math.sin(angle)
  return {index,title,x:u,z:v,height,target,heading:fronts[index]??heading,angle,size,tilt,range,hold:i===0?7.6:[1,7,10,28,29,35,58,59,68,69,70,71,73,74].includes(index)?8.4:5.2}
 })
 let time=0
 for(let i=0;i<positions.length;i++){
  let a=positions[i],b=positions[i+1]||{x:-395.1,z:-1919.4}
  a.start=time;a.distance=sqdist(a,b)
  a.travel=3.2+Math.sqrt(a.distance)*.172+a.distance/113
  time+=a.hold+a.travel
 }
 return {positions,length:time}
})()
function airFloor(x,z,h){
 for(const [u,v,H,r] of tallObjects){
  const d=Math.hypot(x-u,z-v)
  if(d<r+94)h=Math.max(h,(H+18)*ease((r+94-d)/61))
 }
 return h
}
// A shallow arc holds each landmark in the optical center. Drift slows at
// the ends so a continuous climb can carry the lens to the next subject.
function postcard(a,t,ar){
 const port=sat((1.1-ar)/.7)
 const swing=ease(t)-.5
 if(a.index===74){
   const u=ease(sat(t)),yaw=mix(.48,-.08,u),reach=mix(282+118*port,69+29*port,u)
   const x=mix(3260,3215,u),z=mix(2094,2172,u),height=mix(164+49*port,18,u)
   return {x:x+sin(yaw)*reach,z:z+cos(yaw)*reach,height,angle:Math.atan2(height-8,reach),yaw}
 }
 if(a.index===41||a.index===65||a.index===60){
   const garden=a.index===41,creek=a.index===60
   const u=ease(t)
   const yaw=(garden?-.44:creek?1.28:1.24)+.49*swing
   const height=(garden?mix(160,83,u):creek?105:mix(299,165,u))*(1+.44*port)
   const reach=height*(garden?.99:creek?1.44:1.03)
   const x=(garden?mix(-3156,-3085,u):a.x)+sin(yaw)*reach
   const z=(garden?mix(4272,4256,u):creek?2224:a.z)+cos(yaw)*reach
   return {x,z,height,angle:Math.atan2(height-2,reach),yaw}
 }
 if(a.index===21||a.index===22){
   const yaw=a.heading+.28*swing,reach=33+23*port
   const x=a.x+sin(yaw)*reach,z=a.z+cos(yaw)*reach
   const height=airFloor(x,z,a.target+reach*.337)
   return {x,z,height,angle:Math.atan2(height-a.target,reach),yaw}
 }
 if(a.index===10){
  // Descend behind home plate. Hold the chalk, the visitors' dugout and
  // the center-field grass together through the push into the infield.
  const u=ease(t),yaw=-.844+.27*swing
  const x=mix(1125,1104,u),z=mix(-290,-270,u)
  const reach=mix(153+96*port,68+53*port,u)
  const height=mix(96+52*port,52+34*port,u)
  return {x:x+sin(yaw)*reach,z:z+cos(yaw)*reach,height,angle:Math.atan2(height-2,reach),yaw}
 }
 if(a.index===2||a.index===39){
  const plaza=a.index===2,yaw=(plaza?.56:.35)+.37*swing
  const r=(plaza?89:139)*(1+port*.51),height=(plaza?79:101)*(1+.42*port)
  const x=a.x+sin(yaw)*r,z=a.z+cos(yaw)*r,h=airFloor(x,z,height)
  return {x,z,height:h,angle:Math.atan2(h-a.target,r),yaw}
 }
 if(a.index===30){
  // Look across the south lawn at the gatehouse, not across the back of the block.
  const yaw=.21+.44*swing,reach=47+43*port
  const x=a.x+sin(yaw)*reach,z=a.z+cos(yaw)*reach
  const height=airFloor(x,z,19+6*port+2*swing)
  return {x,z,height,angle:Math.atan2(height-a.target,reach),yaw}
 }
 if(a.index===73){
  // Drift parallel to the waterline while keeping the far bank centered.
  const x=1563-8*swing,z=7089+26*swing,height=11+2*swing
  return {x,z,height,angle:Math.atan2(height-a.target,Math.hypot(x-a.x,z-a.z)),yaw:Math.atan2(x-a.x,z-a.z)}
 }
 // The camera moves on an arc with a gently rising gimbal. Keep the
 // range nearly fixed so the skyline drifts more slowly than the street.
 const skyline=a.index===68
 const yaw=a.heading+swing*(skyline?.22:.415)
 const angle=a.tilt+.064*swing
 const fit=port*sat(a.size/90)
 let radius=a.range*(1+fit*.44)*(1-.056*swing)
 // Keep both wings of the market and drive-in inside the phone frame.
 if(a.index===12||a.index===72)radius=Math.max(radius,(a.index===12?83:119)*port)
 const reach=skyline?790+42*port:radius*cos(angle)
 let height=skyline?a.height*(1+fit*.41)+swing*6:
   Math.max(a.index===71||a.index===0?16:27,a.target+radius*sin(angle))
 let x=a.x+sin(yaw)*reach,z=a.z+cos(yaw)*reach
 // Increase the standoff to keep the roofline and horizon in shot.
 let distance=reach
 for(let j=0;j<4;j++){
   height=airFloor(x,z,height)
   if(height-a.target<=distance*.374)break
   distance=(height-a.target)/.37
   x=a.x+sin(yaw)*distance;z=a.z+cos(yaw)*distance
 }
 return {x,z,height,angle:Math.atan2(height-a.target,distance),yaw}
}
function landmarkLens(f,cam){
 const stops=airCircuit.positions,t=f.s
 let i=Math.max(0,stops.findLastIndex(v=>t>=v.start))
 const a=stops[i],b=stops[i+1],dt=t-a.start
 const u=sat((dt-a.hold)/a.travel),w=ease(u),ar=cam.aspect
 const first=postcard(a,f.still?.5:dt/a.hold,ar)
 const end=b?postcard(b,f.still?.5:0,ar):{x:-396.05,z:-1894.8,height:56.14,angle:.215,yaw:-2.56}
 const lift=sin(PI*w)*sat(a.distance*.265,8,117)
 const x=mix(first.x,end.x,w),z=mix(first.z,end.z,w)
 const y=airFloor(x,z,mix(first.height,end.height,w)+lift)
 const angle=mix(first.angle,end.angle,w)-.056*sin(PI*w)
 const yaw=angleTo(first.yaw,end.yaw,w)
 if(a.index===41&&b?.index===65&&u>0){
   // Track north at mid-crossing. The two properties remain on opposite
   // sides of Scenic, with Lake Drummond and the creek in the foreground.
   const spread=sin(PI*w)**2,port=sat((1.33-ar)/.72)
   const h=516+266*port,reach=463-157*port,across=-1.798*port
   const fx=-3518-53*port, fz=4169-38*port
   cam.position.set(mix(x,fx+sin(across)*reach,spread),mix(y,h,spread),mix(z,fz+cos(across)*reach,spread))
   cam.rotation.set(-mix(angle,Math.atan2(h,reach),spread),angleTo(yaw,across,spread),0,'YXZ')
 }else{
   cam.position.set(x,y,z)
   cam.rotation.set(-angle,yaw,0,'YXZ')
 }
 cam.near=Math.max(.52,airDepth(cam));cam.fov=50+15*sat((1.24-ar)/.72);cam.updateProjectionMatrix()
 f.chapter=i;f.place=a;f.next=b;f.u=u
 const bearing=cam.rotation.y,span=Math.min(a.index===41?700:440,cam.position.y/Math.tan(-cam.rotation.x))
 const p={x:cam.position.x-sin(bearing)*span,z:cam.position.z-cos(bearing)*span,dx:-sin(bearing),dz:-cos(bearing),air:true,fieldView:true,touring:true}
 // Run both lines for the entire flight. Cue one crossing at Grant
 // and the next consist along the outfield as the drone reaches the park.
 const bridgeStart=stops.find(v=>v.index===1).start
 p.railTime=t-bridgeStart
 p.westPhase=5070-railSpeed*(stops.find(v=>v.index===10).start-bridgeStart)
 return p
}

// The parked fleet belongs to the tour. It never moves the player's saved van.
function companyLot(scene,away=null){
 const root=Shop.group(scene)
 root.name='J-Dawgs employee parking'
 const truck=Van(root,5),charger=away==="black"?null:Charger(root),demon=away?null:employeeDemon(root)
 truck.driver(false);charger?.driver(false)
 truck.place({x:-397.58,z:-2183.32,lift:.094},0,0,false)
 charger?.place({x:-397.1,z:-2187.45,lift:.094},-PI/2+.093,0,false)
 if(demon){demon.position.set(-397.1,.119,-2178.99);demon.rotation.y=-PI/2-.2}
 const cheryl=away==='black'?Charger(root,true):null
 cheryl?.driver(false)
 cheryl?.place({x:-397.1,z:-2178.99,lift:.094},-PI/2,0,false)
 Shop.shape(root,({box})=>{
   for(const z of [-2189.02,-2185.99,-2180.60,-2177.40]){
     box(-397,.116,z,5.46,.009,.083,'#fffce5')
   }
 },Shop.simple)
 return {root,truck,charger,demon,cheryl}
}
// Depart from the roof, return facing the storefront across North Main.
function landmarkTour(downtown){
 const home=new V(-408.83,14.6,-2181.83)
 // Subject, target height, framing height and width, camera station (east, up, south).
 // Independent camera stations circle the core clockwise. The fifth and
 // sixth values set the minimum vertical and horizontal subject clearance.
 const shots=downtown?[
   ['Greene County Courthouse',49,-1003,15,116,133,-195,83,-1318],
   ['Drury University',660,-1030,12,144,185,848,85,-763],
   ['Hammons Field',1121,-287,9,186,223,1392,112,-608],
   ['Hammons Tower',887,-56,44,143,118,1378,99,9],
   ['Sunvilla Tower',833,359,29,115,102,1184,92,603],
   ['Hammons Hall',818,477,12,112,148,880,86,867],
   ['St. Agnes Cathedral',189,531,15,91,102,356,79,851],
   ['Landers Theatre',111,194,8.8,32,40,117,34,273],
   ['Park Central Square',10,0,7,120,154,-321,81,47],
   ['Woodruff Building',178,-36,21,119,129,-246,88,-180],
   ['Gillioz Theatre',152,-24,10,104,122,-66,82,222],
   ['Downtown skyline',590,40,30,260,558,290,130,-750]
 ]:[
   ['Hammons Field',1121,-287,6,155,221,1250,155,-449],
   ['Hammons Tower',887,-56,41,110,86,1019,102,48],
   ['Sunvilla Tower',833,359,27,82,83,939,84,483],
   ['Plaza Towers',2574,3131,22,85,94,2700,94,3008],
   ['Cox South',1116,7047,22,246,342,1364,175,7250],
   ['Mercy Hospital',1477,3276,20,232,325,1230,169,3494],
   ['Bass Pro Shops',-396,3209,8.8,42,80,-275,39,3230],
   ['Park Central Square',0,-3,6,108,140,-275,78,38],
   ['Woodruff Building',178,-36,21,75,84,254,85,56],
   ['Downtown skyline',833,20,32,254,585,1320,137,-597]
 ]
 // Close the distance physically. The broad field and panorama keep
 // their original standoff, smaller buildings get a closer pass.
 if(downtown)for(const q of shots){
   if(q[0]==='Landers Theatre')continue
   const scale=Math.min(1,Math.max(.86,q[4]/202))
   q[6]=mix(q[1],q[6],scale)
   q[8]=mix(q[2],q[8],scale)
   q[7]=Math.max(72,mix(q[3],q[7],.91))
 }
 // Move regional stations back until the subject and horizon both fit.
 if(!downtown)for(const q of shots){
   const dx=q[6]-q[1],dz=q[8]-q[2]
   const scale=Math.max(1,(q[7]-q[3])/(Math.tan(.262)*Math.hypot(dx,dz)))
   q[6]=q[1]+dx*scale;q[8]=q[2]+dz*scale
 }
 // Keep the skyline station, then follow the east face of Hammons.
 if(downtown)shots.splice(4,0,['Hammons Tower · Glass pass',887,-56,54.5,12,9,918,54.5,-56])
 const top=new V(home.x,146,home.z)
 const landing=new V(-380.45,.53,-2182.9)
 const points=[top,...shots.map(s=>new V(...s.slice(6))),new V(landing.x+285,108,landing.z)]
 const path=new T.CatmullRomCurve3(points)
 path.arcLengthDivisions=1024
 // Use metres along the curve rather than its uneven parameter. Each pass
 // shares a nonzero entry/exit speed so it flows into the next leg.
 const lift=19,chapters=[{s:0,title:'J-Dawgs Industries'}],times=[lift],legs=[]
 const N=512
 let distance=0
 for(let i=0;i<points.length-1;i++){
   let prev=points[i]
   const arc=[0]
   for(let j=1;j<=N;j++){
     const p=path.getPoint((i+j/N)/(points.length-1))
     arc.push(arc[j-1]+p.distanceTo(prev))
     distance+=Math.hypot(p.x-prev.x,p.z-prev.z)
     prev=p
   }
   const d=arc[N],v0=i&&!downtown?4:0,v1=i<shots.length&&!downtown?4:0
   const hold=downtown&&(i===5||i===9)?6:downtown&&i?3:0
   const duration=downtown?Math.max(18,12+d/30):Math.max(23,14+d/65),ramp=Math.min(.44*duration,downtown?10:15)
   const speed=(d-.5*ramp*(v0+v1))/(duration-ramp)
   const course=Math.atan2(points[i].x-prev.x,points[i].z-prev.z)
   legs.push({arc,d,v0,v1,duration,ramp,speed,course,hold})
   times.push(times[i]+hold+duration)
   chapters.push({s:times[i]+hold+duration*.5,title:shots[i]?.[0]||'J-Dawgs Industries'})
 }
 const end=times.at(-1),touchdown=end+23
 // The aircraft keeps its own clock. The camera may dwell on a landmark while
 // the drone glides on past it, so the flight never parks and restarts. Only
 // the close look at the Hammons Tower glass comes to rest.
 const stations=points.map((p,i)=>i?i<legs.length?times[i]+legs[i].hold/2:end:lift)
 const cruise=legs.map((leg,i)=>{
   // Slower through a sharp corner or close beside a building.
   const pass=k=>{
     if(k<=0||k>=points.length-1||downtown&&k===5)return 0
     const p=points[k],q=points[k-1],r=points[k+1],near=Math.hypot(p.x-shots[k-1][1],p.z-shots[k-1][2])
     const ax=p.x-q.x,az=p.z-q.z,bx=r.x-p.x,bz=r.z-p.z
     const bend=(1+(ax*bx+az*bz)/(Math.hypot(ax,az)*Math.hypot(bx,bz)))/2
     return (downtown?6:8)*Math.max(.22,Math.min(1,near/170)*bend)
   }
   const v0=pass(i),v1=pass(i+1),duration=stations[i+1]-stations[i],ramp=Math.min(.46*duration,downtown?14:18)
   return {start:stations[i],duration,v0,v1,ramp,speed:(leg.d-.5*ramp*(v0+v1))/(duration-ramp)}
 })
 return {stations,cruise,downtown,home,landing,path,shots,lift,points,times,legs,end,touchdown,length:touchdown+22,distance,chapters}
}
const cityFlight=landmarkTour(true),regionalFlight=landmarkTour(false)
const isOrbit=key=>key==='loop'||key==='regional'
const flightEase=u=>{u=sat(u);return u*u*u*(10+u*(-15+6*u))}
// Reserve depth precision for roofs and lane markings at altitude.
// Preserve close focus at rooftop launch, street level and touchdown.
function airDepth(cam){
 return .06+5.94*flightEase((cam.position.y-10)/62)
}
// Where the aircraft is at tour time t.
function cityGlide(route,t){
 const {path,points,times,legs,downtown,cruise}=route
 const i=Math.max(0,cruise.findLastIndex(q=>q.start<=t)),{arc,d}=legs[i],{start,duration,v0,v1,ramp,speed}=cruise[i]
 const elapsed=sat(t-start,0,duration),left=duration-elapsed
 // Integral of a smooth acceleration ramp. Velocity and acceleration
 // match at both cruise boundaries and at every landmark.
 const rampDistance=(seconds,v)=>{const u=seconds/ramp;return seconds*(v+(speed-v)*u*u*(1-u*.5))}
 const along=sat(elapsed<ramp?rampDistance(elapsed,v0):left<ramp?d-rampDistance(left,v1):speed*elapsed-(speed-v0)*ramp*.5,0,d)
 const at=distance=>{
   let lo=0,hi=arc.length-1
   while(hi-lo>1){
     const j=(hi+lo)>>1
     if(arc[j]<distance)lo=j
     else hi=j
   }
   // Invert a cubic arc-length interval so the speed does not step at sample edges.
   const ds=arc[hi]-arc[lo],r=ds>0?sat((distance-arc[lo])/ds):0
   const m0=lo?(arc[hi]-arc[lo-1])*.5:1.5*ds-.5*(arc[2]-arc[1])
   const m1=hi<arc.length-1?(arc[hi+1]-arc[lo])*.5:1.5*ds-.5*(arc[lo]-arc[lo-1])
   const correction=ds>0?r*(1-r)*((1-r)*(m0-ds)+r*(ds-m1))/ds:0
   return path.getPoint((i+(lo+r-correction)/(arc.length-1))/(points.length-1))
 }
 const swell=u=>sin(PI*u)**4
 // Between landmarks come down toward the roofs, as low as the taller
 // buildings on this leg allow. The amount is fixed per leg, so it is smooth.
 if(legs[i].dip===undefined){
   let dip=downtown?30:46
   for(let k=1;k<40;k++){
     const p=at(d*k/40),w=swell(k/40)
     if(w>.02)dip=Math.min(dip,(p.y-pilotFloor(p.x,p.z)-13)/w)
   }
   legs[i].dip=dip>3?dip:-(downtown?Math.min(12,d*.018):Math.min(60,d*.03))
   pilotCell=null
 }
 const pos=at(along),u=along/d
 pos.y-=legs[i].dip*swell(u)
 if(downtown&&(i===4||i===5)){
   // Straight approach and departure keep the turn outside the facade.
   const straight=flightEase((i===4?u:1-u)*2.6),y=pos.y
   pos.lerp(new V().copy(points[i]).lerp(points[i+1],u),straight)
   pos.y=mix(y,mix(points[i].y,points[i+1].y,u),straight)
   pos.z+=2.6*flightEase((t-times[5]-3)/6)*(1.-flightEase((Math.abs(t-times[5]-3)-6)/10))
 }
 return pos
}
function cityLens(f,cam){
 const route=f.path?.shots?f.path:cityFlight
 const {home,path,shots,points,lift,times,legs,end,downtown}=route
 const t=f.s,port=sat((1.18-cam.aspect)/.72),wide=57+port*14
 // Looking northwest from the roof, follow the lead engines across Grant.
 // The end bearing and zoom continue into the first leg without a cut.
 const departureYaw=.37,departurePitch=Math.atan2(points[0].y-7.5,178)
 const departureFov=(downtown?32:22)+port*23
 const returning=t>=end
 let yaw,pitch,fov=wide
 if(returning){
   const {landing,touchdown}=route
   const progress=sat((t-end)/(touchdown-end)),reveal=flightEase((t-touchdown-1)/5)
   // Clear the east-side canopy and the low roof just before North Main.
   // Brake above the open landing spot before easing down to fleet height.
   const approach=flightEase(progress/.81)
   cam.position.copy(points.at(-1)).lerp(landing,approach)
   cam.position.y=mix(points.at(-1).y,19,approach)+(landing.y-19)*flightEase((progress-.60)/.40)
   yaw=Math.atan2(19.65,.05)
   pitch=Math.atan2(cam.position.y-3.24,cam.position.x+400.1)-reveal*mix(.112,.162,port)
   const height=Math.max(11.45,17.35/cam.aspect)
   const final=2*Math.atan2(height*.5,19.65)*180/PI
   fov=mix(wide,final,flightEase((t-end-5)/17))+reveal*mix(23,6,port)
   f.leg=t<touchdown?'Landing on North Main':'Landed'
   f.caption='1639 N Main Ave'
 }else if(t<lift){
   const s=sat(t/lift)
   cam.position.copy(home).lerp(points[0],flightEase(s))
   yaw=mix(.73,departureYaw,flightEase((t-4)/(lift-4)))
   pitch=Math.atan2(cam.position.y-7.5,mix(207,178,flightEase(s)))
   fov=mix(wide,departureFov,flightEase((t-3)/8))
   if(t>6){f.leg='Grant Avenue underpass';f.caption='Freight crossing'}
   else{f.leg='Taking off';f.caption='1639 N Main Ave'}
 }else{
   const i=times.findLastIndex(v=>v<=t)
   const {duration,course}=legs[i]
   const elapsed=Math.max(0,t-times[i]-legs[i].hold),left=duration-elapsed,u=elapsed/duration
   const pos=cityGlide(route,t)
   cam.position.copy(pos)
   function lens(k,seconds){
     if(!k)return [departureYaw,departurePitch,departureFov]
     if(k>shots.length)return [Math.atan2(19.65,.05),Math.atan2(104.76,304.65),wide]
     const [,x,z,h,H,W]=shots[k-1]
     // Follow the building during the pass, then gently release the aim.
     const v=points[k].clone().lerp(pos,1-flightEase((seconds-2)/7))
     const range=Math.hypot(v.x-x,v.z-z)
     const base=Math.atan2(points[k].x-x,points[k].z-z)
     return [angleTo(base,Math.atan2(v.x-x,v.z-z),1),Math.atan2(v.y-h,range),
       Math.min(wide,2*Math.atan2(.5*Math.max(H,W/cam.aspect),Math.hypot(range,v.y-h))*180/PI)]
   }
   const A=lens(i,elapsed),B=lens(i+1,left)
   const bearing=k=>!k?departureYaw:k>shots.length?Math.atan2(19.65,.05):Math.atan2(points[k].x-shots[k-1][1],points[k].z-shots[k-1][2])
   const from=bearing(i),to=angleTo(from,bearing(i+1),1)
   const aim=!downtown&&duration>36?angleTo(from,course,1):mix(from,to,.5)
   const reach=Math.min(duration*.5,23)
   const out=flightEase(elapsed/reach),into=flightEase(left/reach)
   const next=angleTo(aim,bearing(i+1),1)+B[0]-bearing(i+1)
   yaw=mix(next,mix(A[0],aim,out),into)
   pitch=mix(B[1],mix(A[1],.35,out),into)
   const zoom=Math.min(duration*.48,12)
   fov=mix(B[2],mix(A[2],wide,flightEase(elapsed/zoom)),flightEase(left/zoom))
   if(!downtown)pitch=mix(pitch,Math.min(pitch,.285),i===0?out:i===shots.length?into:1)
   if(downtown){
     // Orbit looking across the rooftops. Ease once between locked
     // landmark bearings, without steering along the ground track.
     const pan=flightEase(u)
     // Keep the landmark centred while gliding past it.
     const track=k=>{
       if(!k||k>shots.length)return bearing(k)
       const near=1-flightEase((Math.abs(t-route.stations[k])-3)/9)
       return angleTo(bearing(k),Math.atan2(pos.x-shots[k-1][1],pos.z-shots[k-1][2]),near)
     }
     const here=track(i),there=angleTo(here,track(i+1),1)
     yaw=mix(here,there,pan)
     // A fixed station angle avoids lens breathing as each hold ends.
     const start=lens(i,10),finish=lens(i+1,10)
     pitch=mix(Math.min(.172,start[1]),Math.min(.172,finish[1]),pan)
     if(i===0)pitch=mix(mix(start[1],.177,flightEase(u*2)),Math.min(.172,finish[1]),flightEase(2*u-1))
     if(i===shots.length)pitch=mix(Math.min(.172,start[1]),finish[1],flightEase((u-.24)/.76))
     const lensWidth=w=>sat(w,25+port*20,34+port*30)
     fov=mix(i?lensWidth(start[2]):departureFov,i===shots.length?wide:lensWidth(finish[2]),pan)
     // Hold the Walnut Street entrance above the labels as the aircraft
     // brakes and departs. Keep the same lens when seeking or changing rate.
     if(i===8||i===9){
       const [,x,z,h,H,W]=shots[8],dx=pos.x-x,dz=pos.z-z,dy=pos.y-h
       const lock=1-flightEase((Math.abs(t-times[9]-3)-4)/14)
       yaw=angleTo(yaw,Math.atan2(dx,dz),lock)
       pitch=mix(pitch,Math.atan2(dy,Math.hypot(dx,dz)),lock)
       const view=2*Math.atan2(.5*Math.max(H,W/cam.aspect),Math.hypot(dx,dy,dz))*180/PI
       fov=mix(fov,sat(view,17,wide),lock)
     }
     if(i===4||i===5){
       const close=1.-flightEase((Math.abs(t-times[5]-3)-3)/14)
       fov=mix(fov,18+port*11,close)
       yaw=angleTo(yaw,Math.PI*.5,close)
     }
   }
   // Keep each loop's timing and trajectory. Let the gimbal look down
   // over the diamond during the pass instead of clipping the near bases.
   const ballTime=times[downtown?3:1],offset=t-ballTime
   const focus=1-flightEase((Math.abs(offset-(downtown?1.5:0))-(downtown?1.5:1.1))/8.6)
   if(focus>0){
     const dx=cam.position.x-1121,dz=cam.position.z+287,d=Math.hypot(dx,dz)
     yaw=angleTo(yaw,Math.atan2(dx,dz),focus)
     pitch=mix(pitch,Math.atan2(cam.position.y-3,d),focus)
     const view=2*Math.atan2(Math.max(61,89/cam.aspect),Math.hypot(d,cam.position.y-3))*180/PI
     fov=mix(fov,sat(view,16,wide),focus)
   }
   f.leg=f.chapter>shots.length?'Returning to base':f.chapter?(downtown?'Downtown · ':'Springfield · ')+f.chapter+' / '+shots.length:'Leaving North Main'
   f.caption='Springfield, Missouri'
 }
 // Lean a little into each turn and let the air move the aircraft slightly.
 let bank=0
 if(!f.still&&t>lift+1&&t<end-1){
   const a=cityGlide(route,t-.6),b=cityGlide(route,t),c=cityGlide(route,t+.6)
   const ax=(a.x-2*b.x+c.x)/.36,az=(a.z-2*b.z+c.z)/.36
   const settle=flightEase((t-lift-1)/6)*flightEase((end-1-t)/6)
   // Lean properly when flying where it looks. Panning round a landmark, stay level.
   const vx=c.x-a.x,vz=c.z-a.z,ahead=-(vx*sin(yaw)+vz*cos(yaw))/Math.max(.5,Math.hypot(vx,vz))
   bank=-sat((ax*cos(yaw)-az*sin(yaw))*.055,-.105,.105)*settle*(.15+.85*flightEase(sat((ahead-.25)/.6)))
   const calm=route.downtown?1-flightEase((20-Math.abs(t-times[5]-3))/8):1
   pitch+=(.0022*sin(t*.71)+.0012*sin(t*1.63))*settle*calm;yaw+=.0024*sin(t*.47)*settle*calm
   bank+=.003*sin(t*.59+1)*settle*calm
 }
 cam.rotation.set(-pitch,yaw,bank,'YXZ')
 cam.near=airDepth(cam);cam.fov=fov;cam.updateProjectionMatrix()
 const span=returning?cam.position.x+400.1:Math.min(360,Math.max(0,cam.position.y-8.5)/Math.tan(pitch))
 // Pin departures to tour time so seeking, replay and speed changes keep
 // the same train crossing Grant and a second one behind the outfield.
 const railTime=t-10
 const westPhase=5090-railSpeed*(times[downtown?3:1]-10)
 return {x:cam.position.x-sin(yaw)*span,z:cam.position.z-cos(yaw)*span,dx:-sin(yaw),dz:-cos(yaw),air:true,fieldView:true,touring:true,airTime:t*.9,railTime,westPhase}
}
function airStart(selection='loop',stop=0,rate=1){
 accept(true,true,false,null,{selection,stop,rate})
}
function planAerial({selection,stop,rate=1,continuing=false,repeat=false,score=null,self=false}){
 const showcase=selection==='show'||selection==='destination',single=Number.isInteger(selection)
 const path=String(selection).startsWith('visit')?companyRoute(selection):selection==='loop'?cityFlight:selection==='regional'?regionalFlight:selection==='freight'?freightFlight:showcase?airCircuit:single?sightseeing(selection):springfieldTour(selection==='main'?highwayTour:droneOrder)
 const flight=makeFlight(path);flight.rate=rate
 flight.self=self;flight.selection=selection;flight.showcase=showcase;flight.repeat=repeat;flight.score=score
 if(selection==='show'&&(stop==='scenic'||stop==='gardens')){
   const gardens=airCircuit.positions.find(p=>p.index===41)
   flight.s=gardens.start+(stop==='scenic'?gardens.hold+gardens.travel*.5:0)
 }else if(showcase)flight.s=airCircuit.positions[stop]?.start||0
 else{
   flight.chapters=path.chapters||[{s:0,index:selection}]
   if(isOrbit(selection)&&stop==='landing')flight.s=path.end
   else if(selection==='loop'&&stop==='glass')flight.s=path.times[5]-9
   else if(selection==='loop'&&stop==='park-central')flight.s=path.times[10]-5.5
   else if(selection==='loop'&&stop==='table-rock')flight.s=496
   else if(selection==='loop'&&stop==='west-river')flight.s=170
   else if(selection==='loop'&&stop==='east-river')flight.s=404
   else if(selection==='loop'&&stop==='landers')flight.s=path.times[9]-1.5
   else if(selection==='regional'&&stop===7)flight.s=path.times[7]-10
   else flight.s=flight.chapters[stop]?.s||0
 }
 if(selection==='destination'){
   flight.solo=airCircuit.positions[stop];flight.visitSeconds=0;flight.chapters=[]
 }
 flight.origin={selection,stop,rate}
 flight.launch=stop!=='scenic'&&stop!=='gardens'&&selection!=='destination'&&!continuing&&(!isOrbit(selection)||selection==='regional'&&stop===7)
 flight.liftTime=0
 return flight
}
function beginAerial(options){
 flight=options.path?options:planAerial(options)
 $('flyNext').disabled=false
 const {selection,path,rate,score}=flight
 $('aerial').classList.toggle('scored',!!score)
 $('flightMap').hidden=!isOrbit(selection)
 $('flightMap').setAttribute('aria-expanded','false')
 flight.lot=companyLot(world.scene)
 $('flyEnd').textContent='End tour'
 if(isOrbit(selection)){
   flight.project=mapOn($('flightStreets'),null,path)
 }
 phase='drone';orbit=0;drag=null
 $('aerial').hidden=false;$('drive').classList.add('inFlight')
 $('world').style.cursor='default'
 $('flyRate').textContent=rate+'×'
 lastFrame=performance.now()
 world.size?.(3)
 aerialFrame(0)
 if(!score)globalThis.helmOffer?.(flight.self)
 if(score){if(document.hidden)pause();else score.start()}
 $('load').hidden=true
}
function airEnd(keepPicture=false){
 flight?.score?.pause()
 if(!keepPicture)airHold.clear()
 $('aerial').classList.remove('scored')
 $('world').style.opacity=''
 $('skyWriting').hidden=true
 $('flightMap').hidden=true
 $('flightMap').setAttribute('aria-expanded','false')
 $('aerial').classList.remove('atLot')
 if(flight?.lot)Shop.release(flight.lot.root)
 flight=null;$('aerial').hidden=true;$('drive').classList.remove('inFlight')
}
function browseLandmarks(){
 const stops=airCircuit.positions
 const normalize=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'')
 // The displayed order, search numbers and Next button share one sequence.
 const order=stops.map(({title},i)=>({title,i}))
 const rows=order.map(({title,i})=>'<button data-do="airSpot'+i+'" aria-label="Fly to '+title+'"><i aria-hidden="true" style="background-position:'+((i%8)*100/7)+'% '+(Math.floor(i/8)*100/9)+'%"></i><b>'+(i+1)+' · '+title+'</b><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></button>').join('')
 popup('tour',eyebrow('Springfield, Missouri')+heading('Choose a destination')+
   '<p class="startHere">Choose any of the '+stops.length+' destinations. Use Next to visit the following stop, or let the drone return to J-Dawgs.</p>'+
   '<div class="airSearch"><input id="findFlight" type="search" placeholder="Search destinations" aria-label="Search destinations"><small id="flightCount" aria-live="polite"></small></div>'+
   '<div class="routecards" id="flightResults">'+rows+'</div>'+button('All flights','flyList','btn'))
 const input=$('findFlight'),list=$('flightResults')
 input.oninput=()=>{
   const q=normalize(input.value||"")
   let count=0
   for(const [row,child] of Array.from(list.children).entries()){
     const i=order[row].i
     child.hidden=/^[0-9]+$/.test(q)?i+1!==Number(q):!normalize(stops[i].title).includes(q)
     if(!child.hidden)count++
   }
   list.dataset.empty=String(!count)
   if(document.activeElement===input)$('modal').scrollTop=Math.min($('modal').scrollTop,input.parentElement.offsetTop)
   $('flightCount').textContent=count?count+' of '+stops.length:'No matches'
 }
 input.oninput()
}
function airChoose(){
 const asButton=(n,title,detail,route)=>'<button data-do="'+route+'"><span>'+String(n+1).padStart(2,'0')+'</span><div><b>'+title+'</b>'+(detail?'<small>'+detail+'</small>':'')+'</div></button>'
 const head=flight?button('Resume flight','resume'):''
 const drives=droneOrder.map((k,i)=>asButton(i,tours[k][0],tours[k][1]+' · '+tripInfo(k,true,tourChoice.airRate),'airRoad'+k)).join('')
 popup('tour',eyebrow('Human Hands')+heading('Springfield Drone Tour')+
  (handsEdition&&!flight?button('Game home','home','btn'):'')+
  head+button('Grant Avenue · 30s music flight','grant')+button('All destinations · '+airCircuit.positions.length,'airBrowse','btn')+'<div class="skylineHero" role="img" aria-label="Sunrise over Hammons Tower and the Ozarks"></div>'+
  '<p class="startHere">Downtown has '+cityFlight.shots.length+' stops, including two views of Hammons Tower. Greater Springfield has '+regionalFlight.shots.length+' stops. Browse all destinations for individual flights.</p>'+tripPanel(true)+
  (typeof location==='undefined'||location.protocol==='file:'?'':button('Watch the Blender flight','airVideo','btn'))+
  '<h4>More ways to explore</h4>'+
  '<button class="squareTicket" data-do="airScenic"><span>Scenic Avenue</span>Fly from the Botanical Gardens to Horton Smith Golf Course</button>'+
  '<button class="squareTicket" data-do="airLake"><span>Table Rock Lake</span>Look south across downtown toward the Ozarks</button>'+
  '<button class="squareTicket" data-do="airSpot'+airCircuit.positions.findIndex(p=>p.index===68)+'"><span>Downtown skyline</span>Look across Hammons Field toward Hammons Tower</button>'+
  '<h4>Fly a single route</h4><div class="routecards airGrid" id="singleFlights">'+drives+'</div>'+
  button('Charger tours','tours','btn')+button('Job board','board','textbtn'))
 wireTrip(true)
 $('tripRate').onchange=()=>{
   tourChoice.airRate=+$('tripRate').value
   $('singleFlights').innerHTML=droneOrder.map((k,i)=>asButton(i,tours[k][0],tours[k][1]+' · '+tripInfo(k,true,tourChoice.airRate),'airRoad'+k)).join('')
 }
}
// Keep the initial loading screen up until the route is ready. On a
// manual chapter jump hold the last rendered frame until the new view is ready.
async function prepareTour(air,cancelled){
 const load=$('load'),bar=load.querySelector('i')
 let last=-1
 try{
  await world.prepareFlight(air,cancelled,ratio=>{
   if(cancelled()||!bar)return
   const percent=Math.floor(sat(ratio)*100)
   if(last===percent)return
   last=percent
   bar.style.animation='none';bar.style.width=percent+'%'
   $('loadText').textContent='Preparing flight · '+percent+'%'
  })
 }finally{
  if(bar&&!cancelled()){bar.style.animation='';bar.style.width=''}
 }
}
async function prepareJump(f){
 if(f.preparing)return
 if(!world.prepareFlight){aerialFrame(0);airHold.release();return}
 const cancelled=()=>flight!==f||phase!=='drone'
 f.preparing=true;$('flyNext').disabled=true
 // The previous view stays on screen. Only a small progress pill joins it.
 const timer=setTimeout(()=>{
   if(!cancelled()){$('loadText').textContent='Preparing destination';$('load').classList.add('jump');$('load').hidden=false}
 },450)
 try{
  await prepareTour(f,cancelled)
  if(!cancelled()){aerialFrame(0);lastFrame=performance.now();airHold.release()}
 }catch(error){if(!cancelled()){airHold.clear();trouble(error)}}
 finally{
  clearTimeout(timer);f.preparing=false
  $('load').classList.remove('jump')
  if(!cancelled()){$('load').hidden=true;$('flyNext').disabled=false}
 }
}
function nextAirStop(f){
 // During a transfer the caption can already name the approaching destination.
 return f.chapter+1+(f.selection==='show'&&f.u>.24?1:0)
}
function airAdvance(){
 const f=flight
 if(!f||f.preparing||f.homeFade!=null||f.score)return
 airHold.capture()
 if(f.launch){f.launch=false;prepareJump(f);return}
 const next=nextAirStop(f)
 $('flightMap').setAttribute('aria-expanded','false')
 if(f.showcase){
  const stop=airCircuit.positions[next]
  if(!stop){
   if(f.selection==='show')airContinue(f)
   else airHold.clear()
   return
  }
  if(f.selection==='destination'){
   f.solo=stop;f.origin.stop=next;f.visitSeconds=0
  }
  f.s=stop.start
 }else if(isOrbit(f.selection)){
  if(next>f.path.shots.length){airHold.clear();return}
  // Chapter markers are halfway along each approach. Seek to the camera station.
  f.s=f.path.times[next]
 }else if(next<f.chapters.length)f.s=f.chapters[next].s
 else{airFinish();return}
 f.chapter=next;f.cut=true;f.freight=null
 prepareJump(f)
 lastFrame=performance.now()
}
function airContinue(f){
 // The final descent is aligned to the first route, including its heading.
 const rate=f.rate
 airHold.capture()
 Shop.release(f.lot.root)
 beginAerial({selection:'all',stop:0,continuing:true})
 flight.origin=f.origin
 flight.rate=rate;$('flyRate').textContent=rate+'×'
 prepareJump(flight)
}
function returnToLot(f){
 if(f.homeFade!=null||f.showLot)return
 f.homeFade=0
 $('flyEnd').textContent='Skip ending'
}
function airFinish(){
 if(!isOrbit(flight.selection)){returnToLot(flight);return}
 if(flight.score){
   board()
   popup('tour',eyebrow('Springfield · 96 BPM')+heading('Grant Avenue')+button('Replay with music','grant')+
     button('Full Greater Springfield tour','regional','btn')+button('Browse destinations','airBrowse','btn')+button('All flights','flyList','textbtn'),!tourOnly)
   return
 }
 if(flight.repeat){
   const {rate,repeat,selection}=flight
   const next=repeat==='both'?(selection==='loop'?'regional':'loop'):selection
   airHold.capture()
   airEnd(true)
   beginAerial({selection:next,stop:0,rate,repeat})
   prepareJump(flight)
   return
 }
 const original=flight.originalPath||flight.path
 const destination=original.destination,sel=flight.origin.selection,len=original.distance??original.length
 lastFlight=flight.origin
 const visited=flight.solo?.title
 board()
 if(visited){
   popup('tour',eyebrow('Springfield Drone Tour')+heading('Landed at J-Dawgs')+
    small(visited)+button('Fly again','airRepeat')+button('Choose another destination','airBrowse','btn')+
    button('All flights','flyList','btn')+button('Job board','board','textbtn'))
   return
 }
 popup('tour',eyebrow('Springfield Drone Tour')+heading('Landed at J-Dawgs')+
 '<p class="startHere">'+(destination|| (sel==='loop'?'Downtown skyline loop':sel==='regional'?'Springfield landmark loop':Number.isInteger(sel)?tours[sel][0]:sel==='freight'?'Freight train':sel==='main'?'10 main roads':sel==='show'?'Springfield landmarks':droneOrder.length+' routes'))+' · '+miles(len)+'</p>'+
 button('Fly again','airRepeat')+button('Choose a flight','flyList','btn')+button('Job board','board','textbtn'))
}
let lastFlight
function airAction(action){
 if(action==='grant'){
   save.sound=true;wake();soundUI()
   accept(true,true,false,null,{selection:'regional',stop:0,rate:1,score:bus.score()})
   return true
 }
 if(flight?.score&&action==='flyEnd'){airFinish();return true}
 if(action==='airRepeat'&&lastFlight){airStart(lastFlight.selection,lastFlight.stop,lastFlight.rate);return true}
 if(action==='airVideo'){location.href='flight.html';return true}
 if(action==='airBrowse'){browseLandmarks();return true}
 if(action==='airScenic'){airStart('show','gardens',tourChoice.airRate);return true}
 if(action==='airLake'){airStart('loop','table-rock',tourChoice.airRate);return true}
 if(action==='airClassic'){airStart('show');return true}
 if(action==='airTrain'){airStart('freight');return true}
 if(action==='regional'){airStart('regional');return true}
 if(action==='drone'){airStart();return true}
 if(action==='flyList'){airChoose();return true}
 if(action==='airAll'||action==='airMain'){airStart(action==='airAll'?'all':'main');return true}
 if(/^airRoad\d+$/.test(action)){airStart(+action.slice(7),0,tourChoice.airRate);return true}
 if(/^airSpot\d+$/.test(action)){airStart('destination',+action.slice(7),tourChoice.airRate);return true}
 if(!flight)return false
 if(action==='expandFlightMap'){
   const map=$('flightMap')
   map.setAttribute('aria-expanded',String(map.getAttribute('aria-expanded')!=='true'))
   return true
 }
 if(action==='flyEnd'){flight.repeat=false;if(flight.showLot||flight.homeFade!=null){board();airChoose()}else returnToLot(flight);return true}
 if(action==='flyNext'){airAdvance();return true}
 if(action==='flyRate'){
  flight.rate=flight.rate===8?.5:flight.rate*2
  $('flyRate').textContent=flight.rate+'×'
  return true
 }
 return false
}
// Continuous rooftop flight. Time is measured from the audio clock, including
// after a pause. Only the broad arcs of the guitar phrases influence the bank.
function grantCamera(f,cam,t){
 const ramp=(a,b)=>flightEase((t-a)/(b-a))
 const arc=(center,width)=>Math.cos(sat(Math.abs(t-center)/width)*PI/2)**4
 const {home,landing,touchdown}=f.path,port=sat((1.18-cam.aspect)/.72)
 const rise=ramp(0,10.75),glide=ramp(1,13.25),approach=ramp(11.5,21.75)
 const settle=ramp(16.75,23.25),reveal=ramp(21.5,26)
 const x=mix(mix(home.x,-274,glide),landing.x,approach)
 const z=mix(mix(home.z,-2260,ramp(.75,10)),landing.z,ramp(9,19.5))
 // Remain over the roofs until inside the clear North Main landing corridor.
 const altitude=mix(mix(home.y,77,rise),18,ramp(11.75,20))
 const y=mix(altitude,landing.y,settle)
 cam.position.set(x,y,z)
 const lock=ramp(8.25,19.25)
 const bearing=Math.atan2(x+400.1,z+2182.95)
 const yaw=mix(3.03+.48*ramp(.25,8.5),bearing,lock)
 const pitch=mix(.115+.065*ramp(5,14),Math.atan2(y-3.24,Math.hypot(x+400.1,z+2182.95)),lock)-reveal*mix(.112,.162,port)
 const bank=f.still?0:(2.1*arc(4.5,4.45)-2.6*arc(15.75,5))*PI/180
 cam.rotation.set(-pitch,yaw,bank,'YXZ')
 const final=2*Math.atan2(Math.max(11.45,17.35/cam.aspect)*.5,19.65)*180/PI
 cam.fov=mix(54+port*15-9*ramp(1,10)+10*ramp(10,17),final,ramp(17,22.5))+reveal*mix(23,6,port)
 cam.near=airDepth(cam);cam.updateProjectionMatrix()
 // Closing timing is independent of camera velocity and cannot move the lens.
 f.s=touchdown+Math.min(21,(t-19.5)*1.35)
 const span=Math.min(300,Math.max(0,y-8)/Math.tan(Math.max(.08,pitch)))
 return {x:x-sin(yaw)*span,z:z-cos(yaw)*span,dx:-sin(yaw),dz:-cos(yaw),air:true,fieldView:true,touring:true,airTime:t,railTime:t-10,westPhase:5090}
}
function aerialFrame(dt){
 const f=flight,cam=world.cam;let step=dt*f.rate*1.25
 const set=(id,word)=>{const el=$(id);if(el.textContent!==word)el.textContent=word}
 let p,title,detail,leg,ratio
 // Remote flight legs dissolve directly between the two camera stations.
 if(f.homeFade!=null){
   airHold.capture()
   f.originalPath=f.path;f.path=cityFlight;f.selection='loop'
   f.chapters=cityFlight.chapters;f.s=cityFlight.end+9
   f.launch=false;f.homeFade=null;f.rate=1
   f.showcase=false;f.project=()=>[0,0];$('flyRate').textContent='1×'
   if(world.prepareFlight){prepareJump(f);return}
 }
 if(f.launch){
   f.liftTime+=dt
   if(f.liftTime<8){
     const shot={path:cityFlight,s:f.liftTime}
     p=cityLens(shot,cam)
     set('flyTitle','J-Dawgs Industries');set('flyDetail','1639 N Main Ave')
     set('flyLeg','Taking off');$('flyProgress').style.transform='scaleX(0)'
     $('flyNext').hidden=false
     if($('flyNext').title!=='Skip takeoff'){ $('flyNext').title='Skip takeoff';$('flyNext').setAttribute('aria-label','Skip takeoff') }
     p.lookFlight=f;p.touring=true
     world.render(p,elapsed,dt,false,false)
     return
   }
   // Hold the top of the climb while the first station finishes loading.
   airHold.capture()
   f.launch=false;dt=step=0;$('flyNext').title=''
   if(world.prepareFlight){prepareJump(f);return}
   airHold.release()
 }
 if(isOrbit(f.selection)){
  // Keep the final commercial at normal speed even on an accelerated tour.
  if(f.score){
    const t=f.score.time()
    if(t>=30){airFinish();return}
    f.musicTime=t
    p=grantCamera(f,cam,t)
    f.chapter=0
  }else{
    f.s+=dt/.9*(f.s>=f.path.touchdown?1:f.rate)
    if(f.s>=f.path.length){airFinish();return}
    f.chapter=Math.max(0,f.chapters.findLastIndex(ch=>ch.s<=f.s))
    p=cityLens(f,cam)
  }
  f.lot.root.visible=Math.hypot(cam.position.x+400,cam.position.z+2183)<620
  f.showLot=f.score?f.musicTime>=18.5:f.s>=f.path.end
  if(f.showLot)set('flyEnd','Skip ending')
  $('aerial').classList.toggle('atLot',f.score?f.musicTime>=18.5:f.s>=f.path.touchdown-4)
  const skyTime=f.score?(f.musicTime-23.25)*6/4.5:f.s-f.path.touchdown-5
  const sky=$('skyWriting')
  sky.hidden=skyTime<=0
  if(skyTime>0){
    const u=sat(skyTime/6)
    sky.style.setProperty('--written',String(u))
    if(f.score){
      sky.style.setProperty('--spark',String(Math.min(1,u*18,(1-u)*18)))
      sky.style.setProperty('--shine',String(sat((f.musicTime-27.6)/1.65)))
    }
  }
  if(f.showLot){
    $('flightMap').hidden=true
    if(!f.spot&&f.s>=f.path.touchdown+3.8){
      f.spot=true
      if(typeof vanDisplay!=='undefined'&&vanDisplay&&!vanDisplay.failed)vanDisplay.arrival()
    }
  }else $('flightMap').hidden=false
  const [u,v]=f.project(cam.position.x,cam.position.z)
  $('flightDot').style.left=u/590*100+'%'
  $('flightDot').style.top=v/640*100+'%'
  title=f.chapters[f.chapter].title;detail=f.caption;leg=f.leg;ratio=f.s/f.path.length
  if(f.selection==='loop'&&f.s>=486&&f.s<511){detail='South toward Table Rock Lake'}
 }else if(f.selection==='freight'){
  f.s+=step*railSpeed
  if(f.s>=f.path.length){airFinish();return}
  f.chapter=Math.max(0,f.chapters.findLastIndex(ch=>ch.s<=f.s))
  p=freightLens(f,cam)
  title=f.chapters[f.chapter].title;detail='Springfield, Missouri'
  leg='Freight train';ratio=f.s/f.path.length
 }else if(f.selection==='destination'){
  f.visitSeconds+=dt*f.rate
  ratio=sat(f.visitSeconds/15)
  f.s=f.solo.start+f.solo.hold*ratio
  p=landmarkLens(f,cam)
  title=f.solo.title;detail='Springfield, Missouri';leg='Destination '+(f.chapter+1)+' / '+airCircuit.positions.length
  if(ratio>=1)returnToLot(f)
 }else if(f.showcase){
  f.s+=step
  if(f.s>=airCircuit.length){airContinue(f);return}
  p=landmarkLens(f,cam)
  const i=f.chapter,a=f.place
  const between=f.u>.24&&(f.u<.93||!f.next)
  const count=i+(f.u>=.93?2:1)
  leg=between?'Next stop':'Landmark '+Math.min(count,airCircuit.positions.length)+' / '+airCircuit.positions.length
  title=f.u>.24?(f.next?.title||'North Main & the railroad'):a.title
  if(a.index===41&&f.u>.32&&f.u<.68){title='Scenic Avenue';leg='Botanical Gardens · Horton Smith'}
  detail='Springfield, Missouri'
  ratio=f.s/f.path.length
 }else{
  const q=f.path.at(f.s)
  const nearby=Math.min(Math.hypot(q.x+425,q.z+2236),Math.hypot(q.x+518,q.z+2343),Math.hypot(q.x,q.z))
  const pace=mix(13.5,22,ease((nearby-84)/120))
  f.s+=step*pace
  if(f.s>=f.path.length){airFinish();return}
  f.chapter=Math.max(0,f.chapters.findLastIndex(ch=>ch.s<=f.s))
  const ch=f.chapters[f.chapter],index=ch.index
  p=flyCamera(f,cam,dt)
  f.railElapsed=(f.railElapsed??elapsed-step)+step
  p.railElapsed=f.railElapsed
  trackEncounter(f,p,step)
  const street=streetPrint(f.path.roadName(f.s))
  leg=f.chapters.length>1?'Route '+(f.chapter+1)+' / '+f.chapters.length:'Springfield, Missouri'
  title=f.path.destination||tours[index][0]
  detail=street
  ratio=f.s/f.path.length
 }
 if(f.score){
   ratio=f.musicTime/30
   title='Springfield Shift'
   leg='Springfield, Missouri';detail='Grant Avenue'
 }
 set('flyLeg',leg);set('flyTitle',title);set('flyDetail',detail)
 $('flyProgress').style.transform='scaleX('+sat(ratio)+')'
 const next=nextAirStop(f),orbiting=isOrbit(f.selection)
 $('flyNext').hidden=!!f.score||(orbiting?next>f.path.shots.length:f.showcase?
   f.selection==='destination'&&next>=airCircuit.positions.length:f.chapters.length<2)
 const action=orbiting||f.showcase&&next<airCircuit.positions.length?'Next landmark':'Next route'
 if($('flyNext').title!==action){$('flyNext').title=action;$('flyNext').setAttribute('aria-label',action)}
 bus.city('air')
 p.lookFlight=f;p.touring=true
 world.render(p,elapsed,dt,false,false)
}
// The drone matches the train's speed, looking along the consist on
// straights and swinging out to the side on the long downtown curve.
const freightFlight={
 length:9610,
 chapters:[{s:0,title:'Commercial Street'},{s:390,title:'Grant Avenue underpass'},
  {s:887,title:'The west curve'},{s:2640,title:'Downtown approach'},
  {s:4940,title:'Jordan Valley'},{s:5310,title:'Cardinals ballpark'},
  {s:5820,title:'East Springfield'},{s:7810,title:'Southeast line'}]
}
const railLook=[new V(),new V(),new V()]
const freightSights=[
 // Frame the park and the train together from the rail corridor.
 {s:5100,x:832,z:-225,range:160},{s:5450,x:1057,z:-243,range:196}
]
function freightLens(f,cam){
 const track=railLines[1],head=f.s-382
 const [a,b,c]=railLook
 const drift=f.still?0:sin(f.s*.00462)
 const dist=head-46+drift*17
 track.at(dist-53,a);track.at(dist+53,b);track.at(dist,c)
 const yaw=Math.atan2(a.x-b.x,a.z-b.z)+.88+drift*.36
 const port=sat((1.17-cam.aspect)/.71)
 const reach=168+port*52+drift*10
 let x=c.x+sin(yaw)*reach,z=c.z+cos(yaw)*reach,aimX=c.x,aimZ=c.z,ascent=0
 for(const sight of freightSights){
  const weight=ease(1-Math.abs(sight.s-f.s)/sight.range)
  if(!weight)continue
  aimX=mix(c.x,sight.x,.5*weight);aimZ=mix(c.z,sight.z,.5*weight)
  // Back off and climb to fit the train and landmark in the same shot.
  const extra=(115+port*44)*weight
  x+=sin(yaw)*extra+(aimX-c.x)*.6;z+=cos(yaw)*extra+(aimZ-c.z)*.6
  ascent=(46-port*10)*weight
 }
 const y=airFloor(x,z,52+port*30+ascent+(f.still?0:11*sin(f.s*.006))+c.y)
 cam.position.set(x,y,z)
 cam.rotation.set(-Math.min(.295,Math.atan2(y-c.y-2.4,Math.hypot(x-aimX,z-aimZ))-.075),Math.atan2(x-aimX,z-aimZ),0,'YXZ')
 cam.near=Math.max(.39,airDepth(cam));cam.fov=53+port*13;cam.updateProjectionMatrix()
 return {air:true,fieldView:true,touring:true,x:c.x,z:c.z,dx:-sin(yaw),dz:-cos(yaw),railTime:head/railSpeed,westPhase:0}
}
