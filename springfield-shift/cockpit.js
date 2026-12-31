'use strict'
// Pilot-eye overlay. The world camera supplies the real bank and view through
// the glass. Keep the stationary airframe out of the city's blur and glare.
const flightDeck=(()=>{
 const tau=2*Math.PI,rad=Math.PI/180
 const clamp=(n,a,b)=>Math.min(b,Math.max(a,n))
 let layout,grab,hint,active=false
 const scene=document.getElementById('world'),defaultLabel=scene.getAttribute('aria-label')
 function gradient(g,...colors){
  colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c))
  return g
 }
 const alloy=['#1b2228','#d4e2ed','#607481','#1c2830','#96a8b3','#192831']
 const brass=['#6b3511','#ffe2a1','#d99132','#74401d','#e69e39']
 const steel=(c,x,y,w,h,colors=alloy)=>gradient(c.createLinearGradient(x,y,x+w,y+h),...colors)
 function disk(c,x,y,r,fill){
  c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,tau);c.fill()
 }
 function box(c,x,y,w,h,r,fill){
  c.fillStyle=fill;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
 }
 function stroke(c,color,width){
  c.lineWidth=width;c.strokeStyle=color;c.stroke()
 }
 function screw(c,x,y,r){
  disk(c,x,y+1,r*1.28,'#9ab3bb42')
  disk(c,x,y,r*1.17,'#020c14')
  disk(c,x,y,r,steel(c,x-r,y-r,r,r*2))
  c.save();c.translate(x,y);c.rotate(Math.sin(x+y)*1.4)
  box(c,-r*.77,-r*.17,r*1.54,r*.34,1,'#101821');c.restore()
 }
 function label(c,txt,x,y,size,color='#e5f5f7'){
  c.fillStyle=color;c.font='bold '+size+'px Arial, sans-serif'
  c.textAlign='center';c.textBaseline='middle';c.fillText(txt,x,y)
 }
 function surface(el,w,h,dpr){
  el.width=Math.round(w*dpr);el.height=Math.round(h*dpr)
  const c=el.getContext('2d')
  c.setTransform(dpr,0,0,dpr,0,0)
  c.lineJoin='round';c.lineCap='round'
  return c
 }

 function canopy(c,L){
  const {w,h,top,d,r,cy,spacing}=L
  const post=clamp(w*.036,16,53),mid=w/2
  c.fillStyle=gradient(c.createLinearGradient(0,0,0,top),'#0a344667','#6fccfb12','#e1ffff00','#ffedc200')
  c.fillRect(0,0,w,top+50)
  // Rounded upper crosspiece, visible fasteners and curved window pillars.
  for(let side of [1,-1]){
   c.save()
   c.beginPath();c.rect(side===1?0:mid,-1,mid+.5,h+2);c.clip()
   if(side<0){c.translate(w,0);c.scale(-1,1)}
   c.beginPath();c.moveTo(w*.21,top+55)
   c.bezierCurveTo(-.038*w,top*.85,-.035*w,top*.09,.19*w,-post*.24)
   c.quadraticCurveTo(.29*w,-post*.48,.5*w,-post*.48)
   for(const [n,color] of [[1.46,'#16232c80'],[1.33,'#cfedfb'],[1.28,'#040d12'],[1.05,'#3d5161'],[.94,'#10171c'],[.78,steel(c,0,0,post*1.15,top*.96,['#182630','#6b8190','#303e47','#14212b','#060f16'])],[.47,'#14242ecc']])stroke(c,color,post*n)
   // Exact cubic positions so the hardware follows the bent metal.
   for(let t of [.21,.37,.54,.71,.87]){
    const q=1-t
    const x=w*(.21*q*q*q-3*.038*q*q*t-3*.035*q*t*t+.19*t*t*t)
    const y=(top+55)*q*q*q+3*top*q*t*(.85*q+.09*t)-post*.24*t*t*t
    screw(c,x,y,post*.125)
   }
   c.beginPath();c.moveTo(.085*w,top*.44);c.quadraticCurveTo(.10*w,top*.1,.31*w,0)
   c.lineTo(.42*w,0);c.quadraticCurveTo(.17*w,top*.13,.085*w,top*.44)
   c.fillStyle=gradient(c.createLinearGradient(0,0,0,top*.45),'#eeffff38','#dff7ff00');c.fill()
   c.restore()
  }
  // Painted nose ahead of the glare shield. Cream stripes converge toward the spinner.
  const nose=Math.min(d*.19,w*.083),span=Math.min(w*.37,d*1.3)
  c.save();c.translate(mid,top+4);c.scale(span/300,nose/52)
  c.beginPath();c.moveTo(-300,51);c.bezierCurveTo(-175,-85,175,-85,300,51);c.closePath()
  c.fillStyle=steel(c,0,-54,0,84,['#fff2c6','#ef6435','#972521','#330d12','#160817']);c.fill();c.clip()
  for(const s of [-1,1]){
   c.save();c.scale(s,1)
   for(const [x,k] of [[23,19],[49,4]]){
    c.beginPath();c.moveTo(x,-60);c.lineTo(x+k,-60);c.lineTo((x+k)*2,28);c.lineTo(x*2,28)
    c.fillStyle=steel(c,0,-58,0,65,['#fff9bd','#dbba8a','#5b3526']);c.fill()
   }
   c.beginPath();c.moveTo(80,-48);c.quadraticCurveTo(164,-33,207,2);stroke(c,'#ffedbf7a',5)
   c.restore()
  }
  c.restore()
  const edge=Math.min(d*.22,60)
  function rim(offset){
   c.beginPath();c.moveTo(-20,top+edge+offset)
   c.bezierCurveTo(mid*.39,top+edge+offset,mid*.31,top+offset,mid,top+offset)
   c.bezierCurveTo(mid*1.69,top+offset,mid*1.61,top+edge+offset,w+20,top+edge+offset)
  }
  rim(0);c.lineTo(w+20,h+4);c.lineTo(-20,h+4);c.closePath()
  c.fillStyle=steel(c,0,top,0,d,['#6a7e8e','#324456','#1b2d3a','#111e27','#040b10']);c.fill()
  const pad=clamp(d*.056,8,20)
  rim(pad*.62);stroke(c,'#02081095',pad*1.96)
  rim(pad*.23);stroke(c,'#87979b',pad*1.5)
  rim(pad*.33);stroke(c,'#1e2629',pad*1.46)
  rim(pad*.06);stroke(c,'#52636a',pad*.55)
  rim(pad*.47);c.setLineDash([pad*.33,pad*.32]);stroke(c,'#c2b293',1);c.setLineDash([])
  rim(pad*1.6);stroke(c,'#a9c3cd56',1)
  // Embossed instrument console and painted seams.
  const aw=Math.min(mid-5,spacing+1.38*r)
  const base=cy-1.14*r
  box(c,mid-aw,base,aw*2,h-base+24,r*.44,'#0b161e')
  box(c,mid-aw+2,base+2,aw*2-4,h-base+24,r*.43,steel(c,0,base,0,h-base,['#627482','#30414c','#1b2631','#0b171e']))
  for(const s of [-1,1]){
   const x=mid+s*(aw-r*.24)
   screw(c,x,base+r*.26,r*.087);screw(c,x,base+2*r,r*.087)
   if(mid-aw>55){
    screw(c,mid+s*(aw+20),base+r*.32,3.6)
    screw(c,mid+s*(aw+20),base+2*r,3.6)
   }
  }
  // Stable grain, generated only when changing the viewport.
  let seed=43
  const noise=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  for(let i=0;i<w*d*.095;i++){
   c.fillStyle=i%2?'#cfecff0f':'#0307091c'
   c.fillRect(noise()*w,top+edge+noise()*d,1,1)
  }
  for(const side of [-1,1]){
   const x=mid+side*spacing
   dial(c,x,cy,r,side<0?'MPH':'ALT • M',side<0?160:400)
   if(L.aux){
    const u=x+side*r*2.47,v=cy+.32*r
    dial(c,u,v,.8*r,'',0)
    c.save();c.translate(u,v);c.scale(r/100,r/100)
    for(let i=-5;i<=5;i++){
     c.save();c.rotate(i*22*rad)
     box(c,-1.5,-60,3,i%5?7:11,1,i===0?'#ffb445':'#d8f7f3');c.restore()
    }
    label(c,side<0?'L':'−',-40,11,17)
    label(c,side<0?'R':'+',40,11,17)
    label(c,side<0?'TURN':'CLIMB',0,34,16,'#a1c5c8')
    label(c,'0',0,-38,13)
    c.restore()
    // Recessed ventilation slots below the auxiliary gauges.
    const a=cy+r*1.44
    box(c,u-r*.92,a,r*1.84,r*.92,r*.16,'#020b12')
    for(let k=0;k<4;k++)box(c,u-r*.82,a+(.1+k*.2)*r,r*1.64,r*.12,1,steel(c,0,a+(.1+k*.2)*r,0,r*.11,['#708290','#152431']))
   }
  }
  dial(c,mid,cy,r,'',0)
 }

 function dial(c,x,y,r,unit,max){
  c.save();c.translate(x,y);c.scale(r/100,r/100)
  disk(c,0,5,102,'#071018a6')
  disk(c,0,0,100,'#050c12')
  disk(c,0,0,96,steel(c,-60,-72,144,163))
  disk(c,0,0,90,'#000609')
  disk(c,0,0,85,steel(c,0,-80,10,150,['#071118','#182933','#061015']))
  if(max){
   const sweep=264
   const band=(a,b,color)=>{
    c.beginPath();c.arc(0,0,77,(-222+a*sweep)*rad,(-222+b*sweep)*rad)
    stroke(c,color,4)
   }
   band(.025,.73,'#5edec0');band(.745,.9,'#fac054');band(.915,1,'#ff6045')
   for(let i=0;i<=40;i++){
    const angle=rad*sweep*(i/40-.5),major=i%5===0
    c.save();c.rotate(angle);box(c,-(major?2:1),-74,major?4:2,major?12:6,1,'#f3ffff');c.restore()
    if(major)label(c,i/40*max,Math.sin(angle)*49,-Math.cos(angle)*49,15)
   }
   label(c,unit,0,50,16,'#b6dbdc')
   c.beginPath();c.arc(0,0,83,-3.03,-.55)
   c.quadraticCurveTo(-24,-5,-81,-7);c.fillStyle='#b7dcff15';c.fill()
  }
  c.restore()
 }
 function needle(c,x,y,r,v){
  c.save();c.translate(x,y);c.scale(r/100,r/100);c.rotate((clamp(v,0,1)-.5)*264*rad)
  c.beginPath();c.moveTo(0,-71);c.lineTo(5,17);c.lineTo(-5,17);c.closePath()
  stroke(c,'#0a1016',4);c.fillStyle='#ff7841';c.fill()
  disk(c,0,0,11,'#0a1014');disk(c,0,0,7,steel(c,-5,-5,10,10,brass));c.restore()
 }
 function attitude(c,x,y,r,p){
  c.save();c.translate(x,y);c.scale(r/100,r/100)
  c.beginPath();c.arc(0,0,82,0,tau);c.clip()
  c.save();c.rotate(p.bank)
  const dy=clamp(p.pitch*120,-118,118)
  c.translate(0,dy)
  c.fillStyle=steel(c,0,-88,0,89,['#165483','#429bd2','#a7e4fa']);c.fillRect(-100,-220,200,221)
  c.fillStyle=steel(c,0,0,0,84,['#bf7b3b','#734326','#432616']);c.fillRect(-100,0,200,220)
  c.fillStyle='#fff';c.fillRect(-100,-2,200,4)
  for(let i=-8;i<=8;i++)if(i){
   const a=i%2===0?22:10
   c.fillRect(-a,21*i-1,a*2,2)
  }
  c.restore()
  for(let i=-3;i<=3;i++){
   c.save();c.rotate(i*15*rad);box(c,-2,-80,4,i%2?8:12,2,'white');c.restore()
  }
  c.beginPath();c.moveTo(-62,0);c.lineTo(-22,0);c.lineTo(-15,10);c.lineTo(0,0)
  c.lineTo(15,10);c.lineTo(22,0);c.lineTo(62,0)
  stroke(c,'#17191b',12);stroke(c,'#ffc048',6)
  c.restore()
 }
 // A single cached, oversampled steering assembly pivots on the column.
 function makeYoke(width,dpr){
  const el=document.createElement('canvas')
  const c=surface(el,420,240,clamp(width*dpr/400,.82,2.2))
  c.translate(210,140)
  for(const side of [-1,1]){
   c.save();c.scale(side,1)
   c.beginPath();c.moveTo(22,0);c.bezierCurveTo(122,19,141,42,161,-43)
   stroke(c,'#05090c',66);stroke(c,steel(c,0,-18,2,74),59);stroke(c,'#0f1d27',42)
   c.beginPath();c.moveTo(42,-8);c.quadraticCurveTo(98,7,120,0);stroke(c,'#ba7538',4)
   // Leather grips, raised flutes, thumb switches and brass collars.
   c.translate(166,-59);c.rotate(.13)
   box(c,-34,-57,68,134,24,'#070b10')
   box(c,-30,-54,60,121,21,steel(c,-30,0,59,0,['#161416','#694033','#935b3c','#43271d','#231715']))
   for(let j=-22;j<=37;j+=12){
    c.beginPath();c.moveTo(-29,j);c.quadraticCurveTo(-7,j+8,28,j);stroke(c,'#150604ad',4)
    c.translate(0,2);stroke(c,'#ffc17d44',1.5);c.translate(0,-2)
   }
   box(c,-33,53,65,14,6,steel(c,-33,0,63,0,brass))
   box(c,-33,-58,66,32,12,steel(c,-34,0,61,0))
   box(c,-21,-67,42,16,7,steel(c,-19,0,41,0,side>0?['#69251a','#ff8565','#c52416','#6d190d']:['#10222b','#7a929b','#223747','#05101a']))
   c.restore()
  }
  disk(c,0,0,68,'#060b0f');disk(c,0,0,63,steel(c,-48,-48,90,102))
  disk(c,0,0,54,'#081019');disk(c,0,0,49,steel(c,-44,-29,98,56,brass))
  disk(c,0,0,44,steel(c,-6,-42,20,86,['#293644','#0a1720','#080c10']))
  for(const side of [-1,1]){
   c.save();c.scale(side,1);c.fillStyle='#efb45b'
   for(let i=0;i<3;i++)c.fillRect(8,-17+6*i,24-i*6,3.5)
   c.restore()
   screw(c,side*57,0,3.5)
  }
  label(c,'J',0,-9,23,'#ffcf7e')
  label(c,'J-DAWGS',0,15,14,'#ffdf9a')
  return el
 }

 function compose(w,h,dpr){
  const root=$('drive'),pads=$('helm').querySelector('.pedals')
  const narrow=h>=w||(w<=610&&h>540)
  const panelHeight=pads?.offsetHeight?h-pads.offsetTop:Math.min(192,h*.22)
  const r=narrow?Math.min(w*.121,h*.062):Math.min(h*.071,w*.063,72)
  const spacing=(narrow?2.32:2.62)*r
  const bar=clamp(r*.5,18,32),margin=clamp(r*.3,8,19)
  const clear=narrow?panelHeight+9:Math.min(h*.164,172)
  const cy=h-clear-r
  const top=cy-1.14*r-bar-margin*1.85,d=h-top
  const yokeWidth=narrow?Math.min(.338*w,clear*1.18):Math.min(w*.31,clear*2.03)
  const yokeY=h-clear*(narrow?.51:.377)
  const strip=clamp(5.4*r,Math.min(224,w*.48),362)
  const padWidth=pads?.offsetWidth||180
  const aux=!narrow&&w*.5-padWidth-.04*w>spacing+3.57*r
  const layout={w,h,dpr,cy,r,spacing,d,top,yokeWidth,yokeY,narrow,aux}
  const el=$('instruments'),ew=Math.min(w,Math.ceil((spacing+(aux?3.52:1.28)*r)*2)),eh=Math.ceil(d)
  el.style.width=ew+'px';el.style.height=eh+'px'
  layout.c=surface(el,ew,eh,dpr)
  layout.ew=ew;layout.eh=eh
  layout.yoke=makeYoke(yokeWidth,dpr)
  const grip=$('yokeGrip')
  grip.style.width=yokeWidth+'px';grip.style.left=(w-yokeWidth)/2+'px'
  grip.style.top=(yokeY-yokeWidth*.34)+'px';grip.style.height=yokeWidth*.55+'px'
  const css=(n,v)=>root.style.setProperty('--'+n,v+'px')
  css('strip',strip);css('stripH',bar);css('stripFont',clamp(strip*.055,10,16))
  css('readout',h-cy+1.14*r+margin*.43);css('caution',d+Math.min(.19*d,.083*w)+9)
  canopy(surface($('canopy'),w,h,dpr),layout)
  return layout
 }

 function paint(p){
  if(!active)return
  const w=innerWidth,h=innerHeight
  const dpr=Math.min(devicePixelRatio||1,2,Math.sqrt(2600000/(w*h)))
  if(!layout||layout.w!==w||layout.h!==h||layout.dpr!==dpr)layout=compose(w,h,dpr)
  const L=layout,{ew,eh,c,r,spacing,yokeWidth}=L
  // Once the instruments settle, hovering costs no redraws.
  const state=[p.speed,p.y,p.pitch,p.bank,p.turn,p.climb].map(x=>Math.round(x*1000)).join('/')
  if(state===L.state)return
  L.state=state
  const x=ew*.5,y=L.cy+eh-h
  c.clearRect(0,0,ew,eh)
  needle(c,x-spacing,y,r,Math.abs(p.speed)/(.44704*160))
  needle(c,x+spacing,y,r,p.y/400)
  attitude(c,x,y,r,p)
  if(L.aux){
   needle(c,x-spacing-2.47*r,y+.32*r,.8*r,.5+p.turn/1.08*110/264)
   needle(c,x+spacing+2.47*r,y+.32*r,.8*r,.5+p.climb/24*110/264)
  }
  const yr=L.yokeY+eh-h+clamp(p.climb/24,-1,1)*yokeWidth*.025
  box(c,x-.087*yokeWidth,yr,.174*yokeWidth,eh-yr+1,4,steel(c,x-.087*yokeWidth,0,.174*yokeWidth,0))
  c.save();c.translate(x,yr)
  c.rotate(p.turn*.38)
  const size=yokeWidth*(1-p.speed*.0007)
  c.drawImage(L.yoke,-.525*size,-.35*size,1.05*size,.60*size)
  c.restore()
 }

 function release(){grab=null}
 function unmount(){
  release();active=false;clearTimeout(hint)
  $('deckHint').hidden=true
  $('drive').classList.remove('deck')
  $('flightDeck').hidden=true
  if(layout){
   for(const el of [$('canopy'),$('instruments'),layout.yoke])el.width=el.height=1
   layout=null
  }
 }
 function open(p){
  active=true;p.cabin=true
  $('drive').classList.add('deck')
  $('flightDeck').hidden=false
  scene.setAttribute('aria-label','Springfield cockpit. Left stick or WASD for height and turning, right stick or arrow keys to fly.')
  $('cabinView').hidden=false;$('cabinView').textContent='Open view'
  $('deckHint').hidden=innerHeight<520||innerWidth<350
  hint=setTimeout(()=>{$('deckHint').hidden=true},4200)
  paint(p)
 }
 function close(){
  if(active)unmount()
  if(!$('cabinView').hidden&&defaultLabel)scene.setAttribute('aria-label',defaultLabel)
  $('cabinView').hidden=true
 }
 function toggle(p){
  if(active){
   p.cabin=false;unmount();$('cabinView').textContent='Cockpit'
   scene.setAttribute('aria-label','Springfield aerial view. Left stick or WASD for height and turning, right stick or arrow keys to fly.')
  }
  else open(p)
  $('cabinView').blur?.()
 }
 function control(input){
  if(!grab||input.brake)return
  if(!input.steer)input.steer=grab.steer
  if(!input.throttle)input.throttle=grab.throttle
 }
 const grip=document.getElementById('yokeGrip')
 grip.onpointerdown=e=>{
  if(!active||grab||e.button!==0)return
  e.preventDefault();e.stopPropagation()
  grip.setPointerCapture(e.pointerId)
  grab={id:e.pointerId,x:e.clientX,y:e.clientY,steer:0,throttle:0}
  $('deckHint').hidden=true
 }
 grip.onpointermove=e=>{
  if(!grab||grab.id!==e.pointerId)return
  const reach=clamp(layout.yokeWidth*.27,32,72)
  const axis=v=>Math.sign(v)*clamp((Math.abs(v)-4)/reach,0,1)
  grab.steer=axis(e.clientX-grab.x);grab.throttle=axis(grab.y-e.clientY)
 }
 grip.onpointerup=grip.onlostpointercapture=grip.onpointercancel=e=>{
  if(grab?.id===e.pointerId)release()
 }
 grip.oncontextmenu=e=>e.preventDefault()
 return {open,close,toggle,release,control,paint}
})()
