'use strict'
// The guided simulation remains paused at the handoff while the player explores.
const helmPads=new Map()
// Drone controls follow a real two-stick controller (Mode 2). The left stick
// climbs and turns, the right stick flies in any direction, and letting go
// holds position. A gamepad's sticks work the same way.
const airSticks={left:{id:null,x:0,y:0},right:{id:null,x:0,y:0}}
const stickCurve=v=>{const n=sat((Math.abs(v)-.08)/.92);return Math.sign(v)*n*(.45+.55*n)}
function airInput(down){
 const pad=Array.from(navigator.getGamepads?.()||[]).find(p=>p?.connected&&p.axes.length>=4)?.axes||[0,0,0,0]
 const sum=(key,stick,axis)=>sat(key+stickCurve(stick)+stickCurve(axis),-1,1),{left:L,right:R}=airSticks
 return {
  lift:sum(down('w','r')-down('s','f'),L.y,-pad[1]),steer:sum(down('a','a')*-1+down('d','d'),L.x,pad[0]),
  throttle:sum(down('arrowup','arrowup')-down('arrowdown','arrowdown'),R.y,-pad[3]),strafe:sum(down('arrowright','arrowright')-down('arrowleft','arrowleft'),R.x,pad[2]),
  pitch:down('e','e')-down('q','q'),brake:down(' ',' ')
 }
}
function centerStick(name){
 const s=airSticks[name];s.id=null;s.x=s.y=0
 document.querySelector('[data-stick='+name+'] b').style.transform=''
}
// Two ways to drive, shared by the Charger and the work van.
// Easy: automatic gas and lane help. Wheel: analog steering and real pedals.
const wheelGrip={id:null,from:0,turn:0,shown:0}
let staleKeys=new Set()
const easyDrive=()=>save.driveMode!=='wheel'
function driveModeUI(){
 const car=!$('helm').hidden&&!flight?.pilot,easy=easyDrive()
 $('driveModes').hidden=!car
 $('drive').classList.toggle('easyDrive',car&&easy)
 $('drive').classList.toggle('wheelDrive',car&&!easy)
 $('modeEasy').setAttribute('aria-pressed',String(easy));$('modeWheel').setAttribute('aria-pressed',String(!easy))
 if(car)$('keyTip').textContent=easy?'The car drives its lane  ·  ← → move over  ·  Space brakes':'WASD or arrows, or slide the wheel  ·  Space brakes  ·  Yards are open'
}
function setDriveMode(mode){
 if((mode==='wheel')!==easyDrive())return
 helmRelease();save.driveMode=mode;persist();driveModeUI()
 // Keys still held from the other mode do nothing until they are let go.
 staleKeys=new Set(Object.keys(keys).filter(k=>keys[k]))
 CityMotor.straighten(ride||{},mode==='wheel')
 document.activeElement?.blur?.()
}
let guidedRide=null
function helmRelease(){
 for(const el of helmPads.values())el.classList.remove('held')
 helmPads.clear()
 centerStick('left');centerStick('right')
 wheelGrip.id=null;wheelGrip.turn=0
 flightDeck.release()
}
function helmReset(){
 helmRelease();guidedRide=null
 $('drive').classList.remove('easyDrive','wheelDrive')
 flightDeck.close()
 $('drive').classList.remove('manualMode')
 $('helm').hidden=$('takeWheel').hidden=true
}
function helmOffer(self){
 const air=phase==='drone'
 $('takeWheel').hidden=false
 $('takeWheel').textContent=air?'Fly yourself':'Drive yourself'
 if(self)takeWheel()
}
function takeWheel(){
 if(layer||state!=='drive')return
 const air=phase==='drone'
 if(air){
   if(!flight||flight.score||flight.preparing||flight.showLot||flight.homeFade!=null)return
   startPilot(flight);$('flightMap').hidden=false
 }else{
   if(phase!=='road'||!ride)return
   guidedRide={...ride}
   if(job)job.self=true
   collapseGPS();endCamera()
   van.root.visible=true
   startMotor(ride)
 }
 $('drive').classList.add('manualMode')
 $('helm').hidden=false
 $('load').hidden=true
 $('takeWheel').textContent='Resume route'
 $('takeWheel').blur?.()
 $('reverse').textContent=air?'Back':'Reverse'
 $('helmGas').textContent=air?'Forward':'Gas'
 $('helmGas').setAttribute('aria-label',air?'Fly forward':'Gas')
 $('brake').textContent=air?'Hover':'Brake'
 $('keyTip').textContent=air?'W/S height  ·  A/D turn  ·  Arrows fly and slide  ·  Q/E camera  ·  Space stops':'WASD or arrows  ·  Space brake  ·  Stop at your destination'
 if(air)flightDeck.open(flight.pilot)
 driveModeUI()
 keys={};orbit=0;drag=null;lastFrame=performance.now()
}
function restoreGuide(){
 keys={};orbit=0;drag=null
 if(flight?.pilot){
   airHold.capture()
   endPilot(flight);$('flightMap').hidden=!isOrbit(flight.selection)
   $('flightMap').setAttribute('aria-expanded','false')
   prepareJump(flight)
 }else if(ride?.motor){
   if(job)job.self=false
   ride=guidedRide;cameraUI();collapseGPS()
 }
 helmReset();helmOffer(false)
}
function spend(amount){
 const paid=Math.min(balance(),amount)
 save.spent=(save.spent||0)+paid
 showProgress();persist()
 return paid
}
function wreck(m){
 const car=van.charger,impact=m.crash
 if(car)save.pendingReport={...impact,purple:!!van.purple}
 const cost=spend(50)
 popup('incident',eyebrow('Springfield · Collision')+heading({Fence:'Through a fence',Tree:'Into a tree',Post:'Into a post',Object:'Hit something solid'}[impact.reason]||impact.reason)+
  '<p>Impact at '+impact.mph+' mph. Repairs took $'+cost+' from your job earnings. You have $'+balance()+' left.</p>'+
  (car?'<p>The Charger needs a tow. J-Dog wants to hear what happened.</p>'+button('Return to J-Dawgs','tow'):
   button('Recover the van','recoverVan')+button('Resume automatic route','autoAgain','btn')),false)
}
function meetBoss(){
 const r=save.pendingReport
 if(!r)return
 // Returning to headquarters ends the damaged vehicle's trip, including on reload.
 board()
 const cause=r.reason==='Parked car'?'I clipped a parked vehicle.':r.reason==='Traffic collision'?'I collided with another vehicle.':r.reason==='Tree'?'I hit a tree.':r.reason==='Fence'?'I went through a fence.':r.reason==='Post'?'I hit a post.':r.reason==='Object'?'I hit something solid.':'I ran into a building.'
 popup('incident','<img class="office" onerror="this.remove()" alt="J-Dawgs reception" src="JDawgs-Reception.jpg">'+eyebrow('J-Dawgs Industries · Front office')+
  heading('J-Dog')+'<p>“I saw the '+(r.purple?'purple':'black')+' Charger come in on a tow truck. You okay? Walk me through what happened.”</p>'+
  small('Impact speed · '+r.mph+' mph')+
  '<p>'+cause+'</p>'+button('I misjudged the clearance.','tellGap','btn')+button('I couldn’t stop in time.','tellStop','btn')+
  button('I took my eyes off the road.','tellEyes','btn')+
  '<details class="account"><summary>Explain in your own words</summary><label>What happened?<textarea maxlength="300" rows="3" id="myAccount"></textarea></label>'+
  small('In-game conversation only. Your text stays on this screen.')+button('Tell J-Dog','tellStory')+'</details>',false)
}
function helmAction(a){
 switch(a){
 case 'driveEasy':setDriveMode('easy');break
 case 'driveWheel':setDriveMode('wheel');break
 case 'selfJob':job.self=true;accept();break
 case 'pilotCar':launchCharger(tourChoice.road,true);break
 case 'pilotAir':{
   const k=tourChoice.air
   accept(true,true,false,null,{selection:tours[k]?+k:k,rate:tourChoice.airRate,stop:0,self:true})
   break
 }
 case 'cabinView':
   if(flight?.pilot)flightDeck.toggle(flight.pilot)
   break
 case 'takeWheel':
   if(ride?.motor||flight?.pilot)popup('handoff',heading('Resume the guided route?')+'<p>You’ll return to the point where you took control.'+(flight?.pilot?'':' Tickets and repair costs stay on your balance.')+'</p>'+button('Resume route','autoAgain')+button('Keep exploring','resume','btn'),false)
   else takeWheel()
   break
 case 'autoAgain':restoreGuide();resume();break
 case 'recoverVan':recoverMotor(ride);resume();break
 case 'tow':meetBoss();break
 case 'tellGap':case 'tellStop':case 'tellEyes':case 'tellStory':{
   if(!save.pendingReport)break
   const reply=a==='tellStory'?$('myAccount').value.trim():''
   if(a==='tellStory'&&reply.split(/\s+/).length<3){
     $('myAccount').setCustomValidity('Use at least three words to explain the wreck.')
     $('myAccount').reportValidity()
     $('myAccount').oninput=()=>$('myAccount').setCustomValidity('')
     break
   }
   const tip={tellStory:'Take a minute to regroup before you get behind the wheel again.',tellGap:'Give yourself more room on those turns.',tellStop:'Ease up earlier and leave room to brake.',tellEyes:'Keep your eyes up. The scenery can wait.'}
   delete save.pendingReport;persist()
   popup('incident',eyebrow('J-Dawgs Industries · Front office')+heading('J-Dog')+(reply?'<blockquote id="driverReply"></blockquote>':'')+
    '<p>“Thanks for telling me yourself. '+tip[a]+' I’ll get the Charger fixed. Take it easy out there.”</p>'+button('Back to the garage','garage')+button('Job board','board','btn'),false)
   if(reply)$('driverReply').textContent='You · '+reply
   break
 }
 case 'garage':cityTours();break
 default:return false
 }
 return true
}
function helmFrame(dt){
 const air=phase==='drone',active=air?flight?.pilot:phase==='road'&&ride?.motor
 if(!active){
   if(air&&flight&&!flight.score)$('takeWheel').hidden=!!flight.showLot||flight.homeFade!=null
   return false
 }
 const pressed=new Set(Array.from(helmPads.values(),el=>el.dataset.pad))
 for(const k of staleKeys)if(!keys[k])staleKeys.delete(k)
 const held=k=>keys[k]&&!staleKeys.has(k)
 const down=(a,b)=>Number(!!(held(a)||held(b)||pressed.has(a)))
 const input={throttle:down('w','arrowup')-down('s','arrowdown'),steer:down('d','arrowright')-down('a','arrowleft'),brake:down(' '),lift:down('r')-down('f'),pitch:down('e')-down('q')}
 let speed,course,funds,advice
 if(air){
   world.size(3);bus.city('air')
   const p=pilotFrame(flight,dt,airInput(down))
   flightDeck.paint(p)
   speed=Math.round(p.speed/.44704)+' mph'
   funds=Math.round(p.y)+(p.cabin?' m':' m high')
   course=String(Math.round(p.heading)%360).padStart(3,'0')+'°'
   advice={rise:'Lifting clear of rooftops',edge:'Edge of the map · turn around',floor:'Rooftop clearance',ceiling:'Maximum altitude'}[p.reason]||'Free flight'
   $('advice').classList.toggle('warning',p.limited)
 }else{
   input.easy=easyDrive()
   if(!input.easy&&!input.steer)input.steer=wheelGrip.turn
   const m=stepMotor(ride,dt,input)
   // The wheel on screen turns with the front wheels, whoever is steering.
   const turn=Math.round(-(m.wheelAngle||0)*190)
   if(turn!==wheelGrip.shown){
     wheelGrip.shown=turn
     $('wheelPad').firstElementChild.style.transform='rotate('+turn+'deg)'
     $('wheelPad').setAttribute('aria-valuenow',String(Math.round(m.steer*100)))
   }
   for(const ev of m.events)if(ev.type==='ticket'){
     const paid=spend(5)
     m.fine=ev.reason+' · −$'+paid;m.fineEnd=m.clock+2.6
   }
   for(const ev of m.events)if(ev.type==='bump')bus.fx('stamp',Math.min(.5,.16+ev.speed*.05),.8)
   if(m.crash){wreck(m);return true}
   if(m.arrived){
     helmReset();delete ride.motor
     if(!job)park()
     else{van.place(target.park,target.yaw-PI/2,0,target.id===9);drive(0,0,true)}
     return true
   }
   world.size(studioClose(m)?2:false)
   if(tourLot)tourLot.root.visible=studioClose(m)
   van.place(m,m.yaw,0,job&&target.id===9,m.v,dt)
   // Lawns are never quite flat. The body rides them, more so at speed.
   m.rough=mix(m.rough||0,m.offRoad?sat(Math.abs(m.v)/9):0,1-Math.exp(-dt*5))
   const u=m.distance
   van.root.rotation.order='YXZ'
   van.root.rotation.x=m.rough*(.011*sin(u*.83)+.007*sin(u*2.1+1))
   van.root.rotation.z=m.rough*(.013*sin(u*.61+2)+.006*sin(u*1.7))
   van.root.position.y+=m.rough*.018*(1+sin(u*1.27))
   van.indicate(m.blink)
   // Keep the lens in front of the glass facade while leaving either bay.
   // Raise it above the vehicle as the available space behind it shrinks.
   // The chase camera swings in behind the car a beat later, the way a
   // following driver would, and eases back a little as the speed builds.
   const c=world.cam,pace=sat(Math.abs(m.v)/31),reach=(van.charger?7.8:9.4)+1.1*pace
   const chase=m.camera??={yaw:m.yaw,pace:0}
   if(Math.abs(angleDiff(chase.yaw,m.yaw))>1.9)chase.yaw=m.yaw
   chase.yaw+=angleDiff(chase.yaw,m.yaw)*(1-Math.exp(-dt*(3.4+4.2*pace)))
   chase.pace=mix(chase.pace,pace,1-Math.exp(-dt*2.2))
   // With a house close behind, swing round to whichever side is open.
   const openAt=yaw=>{
     const u=-sin(yaw),v=-cos(yaw)
     for(let t=1.5;t<reach;t+=.7)if(CityMotor.indoors(m,m.x-u*t,m.z-v*t))return t-.8
     return reach
   }
   let swing=0
   if(m.offRoad||m.swing&&Math.abs(m.swing)>.02){
     const now=chase.side||0
     let best=openAt(chase.yaw)-.02
     if(best<reach*.86)for(const o of [.35,-.35,.7,-.7,1.05,-1.05,1.4,-1.4,1.8,-1.8]){
       // Prefer the smallest swing, and the side already chosen.
       const score=openAt(chase.yaw+o)-Math.abs(o)*1.15+(Math.sign(o)===Math.sign(now)?1.1:0)
       if(score>best+.6){best=score;swing=o}
     }
     chase.side=swing
   }
   m.swing=mix(m.swing||0,swing,1-Math.exp(-dt*(swing?3.2:1.5)))
   const view=chase.yaw+m.swing
   const bx=-sin(view),bz=-cos(view)
   let room=reach
   if(studioClose(m)&&bx>0&&Math.abs(m.z+2183)<22)room=Math.min(room,Math.max(0,(m.x+399.6)/bx))
   // Behind a house the lens closes in rather than passing through a wall.
   for(let t=1;t<room;t+=.6)if(CityMotor.indoors(m,m.x-bx*t,m.z-bz*t)){room=Math.max(3.4,t-.8);break}
   for(const wall of m.walls){
     for(let t=.5;t<room;t+=.5){
       if(Math.abs(m.x-bx*t-wall.x)<wall.w*.5+.65&&Math.abs(m.z-bz*t-wall.z)<wall.d*.5+.65){room=t-.5;break}
     }
   }
   const d=m.arm=Math.max(.18,Math.min(room,(m.arm??room)+dt*6)),raised=1-d/reach
   c.near=.16;c.fov=(c.aspect<.7?69:58+12*raised)+7*chase.pace*(1-raised);c.updateProjectionMatrix()
   c.position.set(m.x-bx*d,m.lift+mix(van.charger?3.5:4.4,13.5,raised),m.z-bz*d)
   const lead=mix(2.8,-Math.min(.7,d*.42),sat(raised*1.6))
   c.lookAt(m.x+mix(m.dx,bx,.45)*lead,m.lift+mix(1.34,1.12,raised),m.z+mix(m.dz,bz,.45)*lead)
   // Parked against the studio there is no room behind the car. Open from the
   // street, across the front wing, and swing round as it pulls away.
   if(studioClose(m)&&raised>.12){
     const w=ease((raised-.12)/.62),side=m.z<-2183?-1:1,eye=new V(m.x+7.4,m.lift+2.2,m.z+side*5.6)
     c.position.lerp(eye,w);c.fov=mix(c.fov,c.aspect<.7?66:46,w);c.updateProjectionMatrix()
     c.lookAt(mix(m.x+m.dx*lead,m.x,w),m.lift+mix(1.2,.95,w),mix(m.z+m.dz*lead,m.z,w))
   }
   bus.city('cab');bus.loop('low',.124,.86+ride.v*.016);bus.loop('ride',ride.v*.0042,.87+ride.v*.011)
   m.renderSpeed=ride.v
   world.render(m,elapsed,dt,false,false,null,null)
   if(!m.gpsTime||m.clock-m.gpsTime>.064){mapOn($('navigator'),ride);m.gpsTime=m.clock}
   speed=(m.v<-.05?'R ':'')+Math.round(ride.v/.44704)+(m.offRoad?' mph':' / '+m.limit+' mph')
   const bearing=m.yaw+Math.atan2(m.goal.x-m.x,m.z-m.goal.z)
   course=m.toGoal<3?'At '+(job?target.title:'J-Dawgs'):'↑↗→↘↓↙←↖'[(Math.round(bearing*4/PI)%8+8)%8]+' '+Math.round(m.toGoal)+' m · '+(job?target.title:'J-Dawgs')
   funds='$'+balance()
   advice=m.clock<m.fineEnd?m.fine:m.notice||(!job&&!m.leftBase?'Explore, then park at J-Dawgs':m.toGoal<18?'Stop in the marked bay':m.offRoad?(m.range<14?'Off the road · '+(m.name||'Springfield'):'Off the road · explore'):m.name||'Follow the map')
 }
 for(const [id,value] of Object.entries({velocity:speed,course,funds,advice}))if($(id).textContent!==value)$(id).textContent=value
 return true
}
if(typeof window!=='undefined'&&window.addEventListener){
 window.addEventListener('blur',()=>{helmRelease();keys={}})
 window.addEventListener('DOMContentLoaded',()=>{
   for(const el of document.querySelectorAll('[data-stick]')){
     const name=el.dataset.stick,s=airSticks[name],knob=el.querySelector('b')
     const move=e=>{
       const box=el.getBoundingClientRect(),reach=box.width*.34
       let x=(e.clientX-box.left-box.width/2)/reach,y=(e.clientY-box.top-box.height/2)/reach
       const n=Math.max(1,Math.hypot(x,y));x/=n;y/=n
       s.x=x;s.y=-y;knob.style.transform='translate('+(x*reach).toFixed(1)+'px,'+(y*reach).toFixed(1)+'px)'
     }
     el.oncontextmenu=e=>e.preventDefault()
     el.onpointerdown=e=>{if(s.id!==null)return;e.preventDefault();el.setPointerCapture(e.pointerId);s.id=e.pointerId;$('deckHint').hidden=true;move(e)}
     el.onpointermove=e=>{if(s.id===e.pointerId)move(e)}
     el.onlostpointercapture=el.onpointerup=el.onpointercancel=e=>{if(s.id===e.pointerId)centerStick(name)}
   }
   const pad=$('wheelPad')
   pad.oncontextmenu=e=>e.preventDefault()
   pad.onpointerdown=e=>{
     if(wheelGrip.id!==null)return
     e.preventDefault();pad.setPointerCapture(e.pointerId);wheelGrip.id=e.pointerId;wheelGrip.from=e.clientX;wheelGrip.turn=0
   }
   pad.onpointermove=e=>{
     if(wheelGrip.id!==e.pointerId)return
     const d=(e.clientX-wheelGrip.from)/Math.max(44,pad.offsetWidth*.42)
     wheelGrip.turn=Math.sign(d)*sat((Math.abs(d)-.05)/.95)
   }
   pad.onlostpointercapture=pad.onpointerup=pad.onpointercancel=e=>{if(wheelGrip.id===e.pointerId){wheelGrip.id=null;wheelGrip.turn=0}}
   for(const el of document.querySelectorAll('[data-pad]')){
     el.oncontextmenu=e=>e.preventDefault()
     el.onpointerdown=e=>{
       e.preventDefault();el.setPointerCapture(e.pointerId);helmPads.set(e.pointerId,el);el.classList.add('held')
     }
     el.onlostpointercapture=el.onpointerup=el.onpointercancel=e=>{
       helmPads.delete(e.pointerId);el.classList.remove('held')
     }
   }
 })
}
