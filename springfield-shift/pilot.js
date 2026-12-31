'use strict'
// Free flight owns the lens only. Leave the guided route and its clock intact.
function startPilot(f){
 if(f.pilot)return f.pilot
 const cam=world.cam,angle=new T.Euler().setFromQuaternion(cam.quaternion,'YXZ')
 const dot=$('flightDot').style
 const saved={position:cam.position.clone(),rotation:cam.rotation.clone(),near:cam.near,fov:cam.fov,
   opacity:$('world').style.opacity,lot:f.lot?.root.visible,left:dot.left,top:dot.top}
 // Taking control during a route fade must not leave the windscreen dark.
 $('world').style.opacity='';airHold.clear()
 const project=mapOn($('flightStreets'),null,{...regionalFlight,pilot:true})
 // Keep the entire marker on the map, including on narrow mobile screens.
 const [u,v]=project(0,0),k=project(1,0)[0]-u
 const {x,y,z}=cam.position
 world.resetGraphicsHistory?.()
 pilotCell=null
 return f.pilot={x,y,z,yaw:angle.y,pitch:angle.x,bank:angle.z,
   heading:(360-angle.y*180/PI)%360,speed:0,climb:0,turn:0,tilt:0,limited:false,
   minX:Math.min(x,(24-u)/k),maxX:Math.max(x,(566-u)/k),
   minZ:Math.min(z,(24-v)/k),maxZ:Math.max(z,(616-v)/k),
   saved,project}
}

// Clearance above everything that stands under the drone. Each building,
// tower and stadium carries a sloped apron, so the floor rises at a grade the
// drone can climb and never as a wall. Heights are metres above the street.
const pilotGrade=.62,pilotBase=20
const pilotVenues=[[1121,-287,150,46],[1092,1252,120,46],[3211,2172,260,44],[5993,3175,120,34],[495,-2318,60,30]]
let pilotCell=null
function pilotFloor(x,z){
 // Collect nearby roofs once per 24 m of travel. The search radius covers
 // the longest apron of an ordinary building plus that travel.
 if(!pilotCell||Math.hypot(x-pilotCell.x,z-pilotCell.z)>24){
   const roofs=[]
   Streets.nearby(x,z,130,k=>{
     for(const b of k.buildings){
       const top=b[7]*.1+9,r=Math.hypot(b[2],b[3])*.5+7
       if(top<=pilotBase||top>=39)continue
       if(Math.hypot(b[0]-x,b[1]-z)<r+(top-pilotBase)/pilotGrade+26)roofs.push([b[0],b[1],top,r])
     }
   })
   pilotCell={x,z,roofs}
 }
 let floor=pilotBase
 for(const [u,v,top,r] of pilotCell.roofs)floor=Math.max(floor,top-pilotGrade*Math.max(0,Math.hypot(x-u,z-v)-r))
 for(const [u,v,h,r] of tallObjects)floor=Math.max(floor,h+14-pilotGrade*Math.max(0,Math.hypot(x-u,z-v)-r-26))
 for(const [u,v,r,top] of pilotVenues)floor=Math.max(floor,top-pilotGrade*Math.max(0,Math.hypot(x-u,z-v)-r))
 return floor
}
// Metres, seconds, radians. The airframe has momentum: the gimbal turns the
// nose, thrust turns the velocity, and the bank angle is the one that thrust
// needs. Every rate has a finite acceleration, so nothing snaps.
const pilotLimits={ahead:68,back:30,side:34,climb:24,thrust:21,brake:31,lift:30,ceiling:320}
function pilotFrame(f,dt,controls={}){
 const a=f.pilot||startPilot(f),cam=world.cam,G=9.80665
 const axis=key=>controls.brake?0:sat(Number(controls[key])||0,-1,1)
 const power=axis('throttle'),strafe=axis('strafe'),steer=axis('steer'),lift=axis('lift'),tilt=axis('pitch')
 const seconds=sat(dt||0,0,.15),steps=Math.max(1,Math.ceil(seconds*240-1e-6)),h=seconds/steps
 const follow=rate=>1-Math.exp(-h*rate)
 const L=pilotLimits,ceiling=Math.max(L.ceiling,a.saved.position.y)
 a.vx??=0;a.vz??=0
 for(let i=0;i<steps&&h;i++){
   const pace=Math.hypot(a.vx,a.vz)
   a.turn=mix(a.turn,steer*mix(1.08,.74,sat(pace/L.ahead)),follow(6.5))
   a.tilt=mix(a.tilt,tilt*.79,follow(8))
   a.yaw-=a.turn*h
   // Ease into both ends of the gimbal travel.
   const room=a.tilt>0?.35-a.pitch:a.pitch+1.31
   a.pitch=sat(a.pitch+a.tilt*Math.min(1,.04+room*5)*h,-1.31,.35)
   const nx=-sin(a.yaw),nz=-cos(a.yaw)
   // Look along the flight path and begin the climb before the obstacle.
   let climb=lift*L.climb
   const floor=pilotFloor(a.x,a.z),below=floor-a.y
   let rising=below>.05
   let need=below>0?Math.min(18,2+below*2.4):-Infinity
   for(const t of [.45,.95,1.6]){
     const lead=pilotFloor(a.x+a.vx*t,a.z+a.vz*t)+1.5
     need=Math.max(need,(lead-a.y)/t)
   }
   if(need>climb&&need>0){climb=Math.min(44,need);rising=true}
   // Settle onto the clearance height and the ceiling instead of hitting them.
   climb=Math.max(climb,below<0?below*2.6:0)
   climb=Math.min(climb,Math.max(0,(ceiling-a.y)*2.6))
   a.climb+=sat((climb-a.climb)*8,-L.lift,L.lift*(rising?1.7:1))*h
   // Rise straight up until the drone is clear, then move off.
   const clear=1-sat((below-1)/4)
   // The right stick sets a velocity over the ground: ahead or back, and
   // sideways. Centred, the drone brakes itself and holds position.
   const goal=power*(power>0?L.ahead:L.back)*clear,slide=strafe*L.side*clear
   let ax=(nx*goal-nz*slide-a.vx)*2.1,az=(nz*goal+nx*slide-a.vz)*2.1
   const demand=Math.hypot(ax,az),limit=controls.brake||!power&&!strafe||clear<1?L.brake:L.thrust
   if(demand>limit){ax*=limit/demand;az*=limit/demand}
   a.vx+=ax*h;a.vz+=az*h
   const x=a.x+a.vx*h,z=a.z+a.vz*h
   a.x=sat(x,a.minX,a.maxX);a.z=sat(z,a.minZ,a.maxZ)
   const edge=x!==a.x||z!==a.z
   if(x!==a.x)a.vx=0
   if(z!==a.z)a.vz=0
   a.y+=a.climb*h
   if(a.y>ceiling){a.y=ceiling;a.climb=Math.min(0,a.climb)}
   // Coordinated bank: the roll that produces this sideways acceleration,
   // scaled for a comfortable horizon and limited to 20 degrees.
   const side=ax*cos(a.yaw)-az*sin(a.yaw)
   a.bank=mix(a.bank,f.still?0:-sat(Math.atan(side/G)*.32,-.35,.35),follow(4.2))
   a.speed=a.vx*nx+a.vz*nz
   a.reason=below>1?'rise':edge?'edge':lift<0&&a.y-floor<1.2?'floor':lift>0&&ceiling-a.y<1.2?'ceiling':''
   a.limited=!!a.reason
 }
 a.heading=(((-a.yaw*180/PI)%360)+360)%360
 cam.position.set(a.x,a.y,a.z)
 cam.rotation.set(a.pitch,a.yaw,a.bank,'YXZ')
 // The pilot looks down over the cowling. Leave aircraft attitude, altitude,
 // steering and the saved tour lens alone. Avoid rotating past straight down.
 if(a.cabin)cam.rotateX(-Math.min(.16+.052*sat(1.3-cam.aspect),Math.max(0,a.pitch+1.48)))
 cam.near=airDepth(cam)
 // The view widens slightly with airspeed.
 cam.fov=mix(cam.fov,58+13*sat((1.18-cam.aspect)/.72)+(f.still?0:4.5*sat(Math.abs(a.speed)/pilotLimits.ahead)),1-Math.exp(-seconds*2.6))
 cam.updateProjectionMatrix()
 if(f.lot)f.lot.root.visible=Math.hypot(a.x+400,a.z+2183)<620
 const [u,v]=a.project(a.x,a.z),dot=$('flightDot').style
 dot.left=u/590*100+'%';dot.top=v/640*100+'%'
 const dx=-sin(a.yaw),dz=-cos(a.yaw),span=Math.min(190,a.y/Math.tan(Math.max(.1,-a.pitch)))
 world.render({x:a.x+dx*span,z:a.z+dz*span,dx,dz,air:true,fieldView:true,touring:true},elapsed,seconds,false,false)
 return a
}
function endPilot(f){
 if(!f?.pilot)return
 const {saved}=f.pilot,cam=world.cam,dot=$('flightDot').style
 $('world').style.opacity=saved.opacity
 cam.position.copy(saved.position);cam.rotation.copy(saved.rotation)
 cam.near=saved.near;cam.fov=saved.fov;cam.updateProjectionMatrix()
 if(f.lot)f.lot.root.visible=saved.lot
 if(isOrbit(f.selection))f.project=mapOn($('flightStreets'),null,f.path)
 dot.left=saved.left;dot.top=saved.top
 delete f.pilot
 world.resetGraphicsHistory?.()
}
