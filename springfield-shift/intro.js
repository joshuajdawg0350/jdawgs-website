'use strict';
// Opening shot. Use physical contact points on the two edges of one card. Both
// the print and the in-game viewfinder read the same artwork and QR modules.
function printShiftCard(sheet,qr){
 const q=sheet.getContext('2d')
 q.setTransform(2,0,0,2,0,0);q.clearRect(0,0,900,510)
 q.save()
 q.beginPath();q.roundRect(0,0,900,510,25);q.clip()
 const fill=q.createLinearGradient(0,0,780,510)
 fill.addColorStop(0,'#23594a');fill.addColorStop(.36,'#102f27');fill.addColorStop(1,'#153d30')
 q.fillStyle=fill;q.fillRect(0,0,900,510)
 q.strokeStyle='#75ac9838';q.lineWidth=2
 for(let i=0;i<26;i++){q.beginPath();q.arc(4,-122,105+11*i,0,4);q.stroke()}
 q.save();q.beginPath();q.roundRect(112,39,387,208,17);q.clip()
 if(emblem?.naturalWidth)q.drawImage(emblem,112,39,387,208)
 q.restore()
 q.fillStyle='#fff';q.font='bold 63px Manrope, DM, sans-serif';q.textAlign='center'
 q.fillText('Human Hands',305,318,395)
 q.fillStyle='#add8bd';q.font='bold 24px Manrope, DM, sans-serif';q.fillText('S P R I N G F I E L D ,   M O',305,362)
 if(qr?.naturalWidth){
  q.imageSmoothingEnabled=false;q.drawImage(qr,520,68,259,259)
  q.fillStyle='#fff';q.font='bold 24px Manrope, DM, sans-serif';q.fillText('Scan to explore',650,362)
 }
 q.fillStyle='#acd2ba';q.fillRect(0,396,900,114)
 q.fillStyle='#f6f4eb';q.fillRect(0,405,900,105)
 q.fillStyle='#153b2f';q.font='bold 48px Manrope, DM, sans-serif'
 q.fillText('humanhands.digital',450,472)
 q.strokeStyle='#c6ead4b0';q.lineWidth=6;q.beginPath();q.roundRect(0,0,900,510,25);q.stroke()
 q.restore()
}

function CardShot(canvas,sheet){
 const draw=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power'})
 draw.outputColorSpace=T.SRGBColorSpace
 draw.toneMapping=T.ACESFilmicToneMapping
 draw.toneMappingExposure=1.03
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,1,7600)
 camera.position.z=4000
 if(draw.capabilities.isWebGL2&&draw.getContext().getExtension('EXT_color_buffer_float')&&typeof SpringfieldEnvironment==='function')
   scene.environment=SpringfieldEnvironment(T,new V(-.65,1,1.23).normalize(),false)
 const key=new T.DirectionalLight(0xfff2df,1.56),kick=new T.DirectionalLight(0xffd383,2.2)
 key.position.set(-.65,1,1.23);kick.position.set(.6,1.2,-.9)
 scene.add(key,kick,new T.HemisphereLight(0xfff8f2,0xbbcbe7,1.59))
 function group(parent){
  const g=new T.Group();parent.add(g);return g
 }
 const rig=group(scene),paper=new T.CanvasTexture(sheet)
 paper.colorSpace=T.SRGBColorSpace;paper.anisotropy=Math.min(8,draw.capabilities.getMaxAnisotropy())
 const card=new T.Mesh(new T.PlaneGeometry(900,510),new T.MeshBasicMaterial({map:paper,toneMapped:false,alphaTest:.42}))
 rig.add(card)
 const edge=card.clone();edge.material=new T.MeshBasicMaterial({map:paper,toneMapped:false,alphaTest:.5,color:0xa5c9ee})
 edge.position.set(0,-4.4,-4);rig.add(edge)
 // Cross-sections from tip to wrist. Taper and tilt follow the finger pads,
 // leaving a slot between the thumb and index finger for the card stock.
 const varnish=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.44,clearcoat:.24,clearcoatRoughness:.31,envMapIntensity:.4})
 const fabric=new T.MeshStandardMaterial({vertexColors:true,roughness:.94,envMapIntensity:.32})
 const matte=limbFinish(new T.MeshStandardMaterial({vertexColors:true,roughness:.74,envMapIntensity:.37}))
 function contour(parent,sections,tone,finish=matte,segments=22){
  const vertices=[],colors=[],ix=[],c=new T.Color(tone)
  const rows=4*(sections.length-1)
  const smooth=new T.CatmullRomCurve3(sections.map(p=>new V(...p.slice(0,3))),false,'catmullrom',.39)
  const shape=new T.CatmullRomCurve3(sections.map(p=>new V(...p.slice(3))),false,'catmullrom',.31)
  for(let r=0;r<=rows;r++){
   let {x,y,z}=smooth.getPoint(r/rows),d=shape.getPoint(r/rows)
   for(let k=0;k<=segments;k++){
    let a=TW*k/segments,h=cos(a),v=sin(a),i=vertices.length/3
    vertices.push(x,y+h*d.x,z+v*d.y)
    let shade=d.z*(.94+.068*h)
    colors.push(c.r*shade,c.g*shade,c.b*shade)
    if(k&&r)ix.push(i-segments-2,i-segments-1,i,i-segments-2,i,i-1)
   }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.setIndex(ix);geo.computeVertexNormals()
  const m=new T.Mesh(geo,finish);parent.add(m);return m
 }
 function crease(parent,points,tone,width=1.8){
  const g=new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new V(...p))),12,width,6,false)
  const mark=new T.Mesh(g,new T.MeshBasicMaterial({color:tone,transparent:true,opacity:.42}))
  parent.add(mark)
 }
 function grasp(side){
  let worker=side===1,hand=group(rig),thumb=group(hand)
  const skin=worker?0xc67a50:0xe9a273,nail=worker?0xd89a80:0xf1b69d
  // The back fingers cradle the paper. The last two curl toward the palm.
  for(let i=0;i<4;i++){
   let u=i*89-12,y=161-u,x=[243,195,235,343][i]
   contour(hand,[
    [x,y-78,-81,.01,.01,.5],[x+14,y-70,-75,32,34,.7],
    [x+45,y-57,-70,50,52,.84],[x+107,y-34,-73,52,54,.83],
    [x+155,y-14,-78,49,49,.73],[x+194,y,-78,53,52,.85],
    [546+13*i,y+5,-84,57,64,.9],[651+9*i,y-42,-77,68,88,.77],
    [735+12*i,y-147,-58,78,62,.6],[856,y-198,-45,.01,.01,.64]
   ],skin)
  }
  contour(hand,[
   [443,-36,-81,.1,.1,.57],[478,-39,-79,122,77,.77],
   [550,-39,-30,193,100,.82],[680,-79,-14,237,154,.96],
   [791,-93,-7,239,165,1],[888,-111,-16,221,148,.98],
   [1022,-134,-27,176,108,.92],[1181,-162,-55,183,113,.82],
   [1770,-276,-143,232,164,.97],[2700,-440,-186,310,242,1]
  ],skin)
  contour(thumb,[
   [316,19,60,.1,.1,.81],[323,20,61,31,33,.93],[340,21,61,49,49,1.05],
   [372,20,61,61,58,1],[431,14,64,64,61,.98],[488,2,68,57,54,.93],
   [509,-3,74,62,62,1.02],[551,-16,76,62,64,1],
   [640,-56,75,83,76,1],[719,-94,60,100,85,.98],
   [782,-108,5,103,84,.95],[895,-112,-32,83,67,.89],[1004,-111,-27,2,2,.8]
  ],skin)
  contour(thumb,[
   [331,23,98,3,1,.9],[336,23,103,29,4,.94],
   [348,24,110,40,5,1],[379,22,116,42,8,1],
   [408,19,117,38,8,.95],[424,18,119,25,6,.94],[432,17,120,1,.3,.85]
  ],nail,varnish)
  for(let x of [473,485,502])crease(thumb,[[x-6,37,106],[x+1,19,122],[x+3,-7,126],[x-1,-27,115]],0x7c3828,1.33)
  // Sleeve with a separate woven rib and narrow piping at the wrist.
  const cloth=worker?0x154bc3:0x893723
  contour(hand,[[995,-132,-22,185,134,.28],[1010,-137,-24,209,151,.75],[1110,-154,-45,205,156,.74],[1141,-161,-53,232,184,.85],[1230,-179,-67,239,185,.97],[1270,-185,-74,222,193,.75],[1410,-213,-98,263,228,.97],[2710,-446,-186,369,288,1]],cloth,fabric)
  contour(hand,[[1018,-138,-26,211,154,.91],[1037,-142,-29,213,155,1],[1063,-146,-34,210,155,.89]],worker?0xffc733:0xf2c396,fabric)
  const shade=new T.Mesh(new T.PlaneGeometry(155,185),new T.MeshBasicMaterial({transparent:true,depthWrite:false}))
  const surface=document.createElement('canvas');surface.width=surface.height=72
  let q=surface.getContext('2d'),g=q.createRadialGradient(44,36,3,44,36,38)
  g.addColorStop(0,'#07060cb5');g.addColorStop(1,'#07031200');q.fillStyle=g;q.fillRect(0,0,72,72)
  shade.material.map=new T.CanvasTexture(surface);shade.position.set(389,-3,2)
  hand.add(shade);hand.scale.x=side
  return (x,y,open)=>{
   hand.visible=x<1750
   hand.position.set(x*side,y+(worker?18:-61),0)
   thumb.position.set(34+49*open,open*28,open*73);shade.visible=x<3
   shade.material.opacity=1-open
  }
 }
 const give=grasp(1),receive=grasp(-1)
 // Finger pads just past the edge of the handset, behind its metal rim.
 const grip=group(scene),wrist=group(grip)
 wrist.position.set(330,-337,0);wrist.rotation.z=-1.015
 contour(wrist,[[-304,16,-34,.01,.01,.64],[-235,17,-47,126,80,.82],[-146,24,-27,184,116,.94],[34,18,-32,225,159,1],[164,5,-34,203,144,.97],[312,0,-61,163,116,.89],[628,0,-85,175,112,.85],[1450,0,-137,218,185,1]],0xe9a273)
 contour(wrist,[[439,0,-62,171,130,.62],[465,0,-67,193,142,.95],[547,0,-72,196,144,.87],[559,0,-72,215,169,.8],[758,0,-91,232,193,1],[1450,0,-126,338,255,1]],0x893723,fabric)
 contour(wrist,[[467,0,-61,194,143,.74],[485,0,-63,195,144,1],[494,0,-64,196,145,.93]],0xf6ce95,fabric)
 for(let i=0;i<3;i++){
  const x=-534+8*i,y=-70-i*134
  contour(grip,[[x,y,0,.3,.3,.78],[x+11,y,0,46,48,.91],[x+51,y+4,4,68,68,1],[x+95,y,0,64,62,.87],[x+250,y+22,12,34,61,.86]],0xe9a273)
 }
 let width,height,locked=false
 return {
  update(){paper.needsUpdate=true;locked=false},
  pose(p){
   const {w,h,x,y,size,turn,tilt,pan,go,take,gripY,pw,ph}=p
   if(locked&&p.locked&&width===w&&height===h)return
   locked=p.locked
   if(width!==w||height!==h){
    width=w;height=h
    draw.setPixelRatio(Math.min(devicePixelRatio,2,Math.sqrt(2150000/(w*h))))
    draw.setSize(w,h,false)
    Object.assign(camera,{left:-w/2,right:w/2,top:h/2,bottom:-h/2})
    camera.updateProjectionMatrix()
   }
   rig.position.set(x-w/2,h/2-y,0);rig.scale.setScalar(size/900)
   rig.rotation.set(tilt,pan,turn,'ZXY')
   give(go*1920,go*324,ease(go*6))
   receive((1-take)*1860,-(1-take)*664,1-ease((take-.83)/.17))
   grip.visible=gripY<h+ph*.5
   grip.scale.setScalar(pw/900);grip.position.set(0,h/2-gripY-pw*.114,1420)
   draw.render(scene,camera)
  },
  dispose(){scene.environment?.dispose();Shop.release(scene);draw.dispose()}
 }
}

function ShiftIntro({showScreen,wake,bus}){
 const main=$('intro'),button=$('startShift'),skip=$('skipCard'),home=$('home')
 const scanner=$('scanner'),web=$('gameWeb'),beam=scanner.querySelector('.sight b'),tag=scanner.querySelector('.scanHint')
 const planet=$('planet'),globeSlot=$('littleGlobe'),pitch=$('planetPitch')
 const sheet=$('plainCard'),finder=$('viewfinder').getContext('2d'),surface=$('exchange')
 const still=matchMedia('(prefers-reduced-motion: reduce)'),qr=new Image()
 qr.src='globe-qr.svg'
 let shot,frame=0,roll=false,time=0,prev=0,stage='',idle=0,off=false,landing=false
 // Optical crop of the actual printed card. The QR moves into the focus zone
 // as the receiver aims the handset. No device permissions or network calls.
 let lensReady=false
 function throughLens(progress){
  if(lensReady&&progress===1)return
  lensReady=progress===1
  const target=478+22*progress,s=target/518
  const x=380-1299*s+102*(1-progress),y=721-395*s-70*(1-progress)
  const img=$('openingStreet').querySelector('img')
  finder.fillStyle='#1c3f35';finder.fillRect(0,0,760,1568)
  if(img.naturalWidth)finder.drawImage(img,-1200,0,2900,1568)
  finder.fillStyle='#071510a8';finder.fillRect(0,0,760,1568)
  finder.drawImage(sheet,x,y,1800*s,1020*s)
  const g=finder.createLinearGradient(0,0,0,1568)
  g.addColorStop(0,'#010b1faf');g.addColorStop(.23,'#0000');g.addColorStop(.62,'#0000');g.addColorStop(.73,'#03122fed');g.addColorStop(1,'#03122ff2')
  finder.fillStyle=g;finder.fillRect(0,0,760,1568)
 }
 function say(id,description){
  if(stage===id)return false
  stage=id;main.dataset.scene=id;$('introVoice').textContent=description;return true
 }
 function returnGlobe(){
  if(planet.parentNode!==home)home.insertBefore(planet,pitch)
  home.removeAttribute('style');planet.removeAttribute('style')
  for(let el of [pitch,home.querySelector('header'),home.querySelector('footer')])el.style.opacity=''
  home.inert=false
 }
 function finish(){
  if(off)return
  off=true;roll=false;cancelAnimationFrame(frame);returnGlobe()
  showScreen('home');scanner.hidden=true;main.classList.remove('rolling')
  $('startPost').focus({preventScroll:true})
  shot?.dispose();shot=null
  // Return the drawing buffer before the street renderer starts.
  surface.width=surface.height=1
 }
 function reveal(progress,w,h,pw,ph){
  if(!landing){
   landing=true
   returnGlobe()
   home.inert=true;home.style.zIndex='3'
  }
  // Expand the mobile browser into the game. Keep the SAME globe anchored
  // inside the phone until the user can see the full Springfield pin.
  const bounds=scanner.getBoundingClientRect()
  let sw=pw*.926,sh=ph-pw*.074,rx=((w-sw)/2)*(1-progress),ry=((h-sh)/2)*(1-progress)
  home.style.clipPath='inset('+ry+'px '+rx+'px round '+pw*.13*(1-progress)+'px)'
  const tx=planet.offsetLeft,ty=planet.offsetTop
  const dx=(bounds.left+pw*.5-tx)*(1-progress),dy=(bounds.top+pw*.037+sh*.27+sw*.5-ty)*(1-progress)
  const s=mix(sw/planet.offsetWidth,1,progress)
  planet.style.transform='translate(-50%,-50%) translate('+dx+'px,'+dy+'px) scale('+s+')'
  for(let el of [pitch,home.querySelector('header'),home.querySelector('footer')])el.style.opacity=ease((progress-.39)/.5)
  if(progress===1)finish()
 }
 function render(t){
  const w=main.clientWidth,h=main.clientHeight,compact=w/h<=.8
  if(!w||!h)return
  const anim=(a,b)=>still.matches?Number(t>=a):ease((t-a)/(b-a))
  const f=anim(.05,.91),take=anim(.18,.97),go=anim(1.31,1.95),settle=anim(1.35,2.11)
  const aim=anim(1.88,2.72),found=t>=3.38,visit=anim(3.87,4.43),expand=anim(5.05,5.84)
  const sw=compact?Math.min(.57*w,.297*h):Math.min(.31*w,.486*h)
  const pw=Math.min(w*.70,h*.375),ph=pw*2.045
  const gripY=h*.5+(1-aim)*(h*.5+ph*.61)
  const drift=still.matches?0:sin(idle*1.61)*(1-f)
  // Move the QR center (649.5,197.5 in print space) directly behind the
  // targeting brackets. Lower the receiving hand once the link is recognized.
  const size=mix(sw,Math.min(w*.717,h*.90),f)*(1+.113*settle-.09*aim)
  const lower=anim(3.66,4.51)
  const x=mix(mix(w*(compact?.467:.699),w*.5,f)-settle*w*.026,w*.5-size*.222,aim)-lower*w*.18
  const y=mix(mix(h*(compact?.716:.816)+.006*h*drift,h*.51,f)-h*.034*settle,h*.5+size*.064-ph*.04,aim)+lower*(h*.6+size*.5)
  const turn=mix(.118+.009*drift,-.047,f)+settle*.133-aim*.085+lower*.16
  const tilt=.12+f*.104-settle*.295,pan=-.215+f*.273-settle*.123
  if(shot){
   try{shot.pose({locked:aim===1&&lower===0,w,h,x,y,size,turn,tilt,pan,go,take,pw,ph,gripY})}
   catch(e){shot.dispose();shot=null;surface.hidden=true;sheet.hidden=false}
  }
  if(!shot){
   Object.assign(sheet.style,{left:x+'px',top:y+'px',width:size+'px',transform:'translate(-50%,-50%) rotate('+(-turn)+'rad)'})
  }
  if(!roll)return
  // Wait until the scan has faded before uploading the globe.
  if(t>=3.54&&home.hidden)home.hidden=false
  if(t<1.88)say('handoff','A Human Hands worker hands you a business card.')
  else if(!found)say('scan','Your in-game phone scans the QR code.')
  else if(t<3.87&&say('match','Card recognized. Opening humanhands.digital.'))bus.fx('tick',.21,1.07)
  if(t>=3.87)say('globe','The Human Hands globe opens with Springfield, Missouri pinned.')
  scanner.hidden=t<1.88
  if(t>=1.88){
   scanner.style.transform='translate(-50%,-50%) translateY('+(gripY-h*.5)+'px)'
   scanner.classList.toggle('hit',found)
   const hint=found?'humanhands.digital':'Scanning card'
   if(tag.textContent!==hint)tag.textContent=hint
   if(!found){
    throughLens(anim(2.05,2.72))
    const sweep=anim(2.62,3.35)
    beam.style.transform='translateY('+(6+87*sweep)+'%)'
    beam.style.opacity=anim(2.53,2.75)*(1-anim(3.19,3.37))
   }
   web.style.opacity=visit
  }
  if(t>=5.05&&!still.matches)reveal(expand,w,h,pw,ph)
 }
 function loop(now){
  if(off||main.hidden||!roll)return
  frame=requestAnimationFrame(loop)
  if(document.hidden){prev=0;return}
  let delta=prev?now-prev:0
  if(prev&&delta<(roll?13:66))return
  prev=now
  if(roll){
   // Bound long stalls while keeping each beat on-screen even on slow devices.
   time+=Math.min(delta,50)/1000
   if(time>=5.85){finish();return}
  }else if(still.matches)return
  idle+=Math.min(delta,116)/1000
  render(time)
 }
 function reset(){
  off=landing=roll=false;stage='';time=idle=prev=0
  scanner.classList.remove('hit');scanner.hidden=true;web.style.opacity=0;lensReady=false
  skip.hidden=!save.played;button.disabled=false
  main.classList.remove('rolling');main.dataset.scene='title'
  $('introVoice').textContent=''
  try{shot=CardShot(surface,sheet)}catch(e){shot=null}
  sheet.hidden=!!shot;surface.hidden=!shot
  render(0)
 }
 function start(){
  if(roll||off)return
  roll=true;prev=0;button.disabled=true;skip.hidden=false
  main.classList.add('rolling');frame=requestAnimationFrame(loop);skip.focus({preventScroll:true})
  wake();bus.city('downtown')
  home.inert=true;home.style.visibility='hidden'
  globeSlot.appendChild(planet)
 }
 button.onclick=start
 skip.onclick=finish
 $('replayCard').onclick=()=>{
  showScreen('intro');reset();button.focus({preventScroll:true})
 }
 window.addEventListener('resize',()=>{if(!off)render(time)})
 document.addEventListener('visibilitychange',()=>{
  prev=0
  if(roll&&!document.hidden)bus.city('downtown')
 })
 document.addEventListener('keydown',e=>{
  if(main.hidden||main.inert||roll||e.repeat||e.altKey||e.ctrlKey||e.metaKey||e.target.closest('button,a'))return
  if(e.key==='Enter'||e.key===' '){e.preventDefault();start()}
 })
 // Make the title playable even if a font or optional texture cannot load.
 printShiftCard(sheet,qr)
 reset()
 Promise.allSettled([qr.decode(),emblem.decode(),document.fonts.load('bold 48px Manrope')]).then(()=>{
  printShiftCard(sheet,qr);shot?.update();lensReady=false
  if(!off)render(time)
 })
}
