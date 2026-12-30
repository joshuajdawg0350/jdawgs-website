'use strict';
// One local, silent display feeds the title screen and both 3D side panels.
// The LED uses the website's night globe, without location or job feed requests.
function vanScreenCanvas(){return vanDisplay?.canvas||null}
function vanScreenReflection(){return vanDisplay?.street||null}
const vanDisplay=(()=>{
 const button=document.getElementById('vanBillboard'),surface=document.getElementById('vanScreen')
 const photo=document.getElementById('coverVehicle'),intro=document.getElementById('intro')
 if(!button||!surface||!photo||typeof photo.currentSrc!=='string')return null
 // Logical dimensions stay fixed for the photo homography and both mesh UVs.
 // Send clean source pixels to the van. Only the cover and viewer need 2D glass.
 const W=864,H=336,S=2
 const offscreen=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h})
 const canvas=offscreen(W*S,H*S),ctx=canvas.getContext('2d',{alpha:false})
 if(!ctx)return null
 ctx.scale(S,S)
 ctx.imageSmoothingQuality='high'
 const glass=BillboardGlass(photo,surface)
 let needsPaint=true

 // Solve the flat screen's perspective from the four inside edges of the
 // bezel. Include CSS object-fit cropping on tablets and very wide phones.
 const mobile=[[587,854],[884,868],[897,1020],[594,1037]]
 const wide=[[1181,404],[1549,419],[1563,566],[1187,580]]
 const portrait=matchMedia('(max-aspect-ratio:1/1)')
 function align(){
  const tall=portrait.matches
  if(!photo.complete||!photo.naturalWidth||!photo.src.endsWith('van-city-rack-cover.webp')||
    !photo.currentSrc.endsWith('van-city-rack-'+(tall?'mobile':'cover')+'.webp')){
    button.hidden=true;return
  }
  const box=photo.getBoundingClientRect(),frame=intro.getBoundingClientRect()
  if(!box.width||!box.height)return
  const s=Math.max(box.width/photo.naturalWidth,box.height/photo.naturalHeight)
  const pos=getComputedStyle(photo).objectPosition.split(' ').map(v=>parseFloat(v)/100)
  const ox=box.left-frame.left+(box.width-s*photo.naturalWidth)*pos[0]
  const oy=box.top-frame.top+(box.height-s*photo.naturalHeight)*pos[1]
  const [[x0,y0],[x1,y1],[x2,y2],[x3,y3]]=(tall?mobile:wide).map(([x,y])=>[x*s+ox,y*s+oy])
  const dx=x0-x1+x2-x3,dy=y0-y1+y2-y3
  const det=(x1-x2)*(y3-y2)-(x3-x2)*(y1-y2)
  if(Math.abs(det)<.001)return
  const g=(dx*(y3-y2)-dy*(x3-x2))/det,h=((x1-x2)*dy-(y1-y2)*dx)/det
  const m=[(x1*(1+g)-x0)/W,(y1*(1+g)-y0)/W,0,g/W,(x3*(1+h)-x0)/H,(y3*(1+h)-y0)/H,0,h/H,0,0,1,0,x0,y0,0,1]
  button.style.transform='matrix3d('+m.join(',')+')'
  glass.fit(tall,Math.max(x1-x0,x2-x3),Math.max(y3-y0,y2-y1))
  needsPaint=true
  button.hidden=false
 }
 photo.addEventListener('load',align)
 if(typeof ResizeObserver!=='undefined')new ResizeObserver(align).observe(photo)
 window.addEventListener('resize',align)
 portrait.addEventListener?.('change',align)
 align()

 // Precompute the inverse orthographic projection and atmospheric scattering.
 // At runtime the globe only needs a longitude offset and texture reads.
 const tau=Math.PI*2,lat=.51,L=560,N=L*L
 const globe=offscreen(L,L),gc=globe.getContext('2d'),frame=gc.createImageData(L,L)
 const cols=new Int16Array(N),row=new Int32Array(N),shade=new Float32Array(N)
 const edge=new Float32Array(N),first=new Int32Array(L),endRow=new Int32Array(L)
 let map=null
 const earth=new Image()
 earth.onload=()=>{
  const source=offscreen(2048,1024),q=source.getContext('2d',{willReadFrequently:true})
  // This 2:1 prefilter avoids scintillation on the far limb at the globe's 548px diameter.
  q.imageSmoothingQuality='high';q.drawImage(earth,0,0,2048,1024)
  try{map=q.getImageData(0,0,2048,1024).data}catch{return}
  source.width=source.height=1
  for(let y=0;y<L;y++){
   const ny=1-2*(y+.5)/L
   first[y]=y*L+Math.ceil((1-Math.sqrt(1-ny*ny))*L/2-.5)
   endRow[y]=(y+1)*L-(first[y]-y*L)
   for(let k=first[y];k<endRow[y];k++){
    const nx=2*(k%L+.5)/L-1,nz=Math.sqrt(Math.max(0,1-ny*ny-nx*nx))
    cols[k]=Math.round(Math.atan2(nx,nz*Math.cos(lat)-ny*Math.sin(lat))*2048/tau)
    row[k]=Math.min(1023,Math.floor(512-Math.asin(ny*Math.cos(lat)+nz*Math.sin(lat))*2048/tau))*2048
    const light=Math.max(0,.6*nx+.72*ny+.3*nz)
    shade[k]=light*light
    edge[k]=Math.pow(1-nz,2.7)*(.67+light*.66)
    frame.data[4*k+3]=255
   }
  }
  needsPaint=true
 }
 earth.src='earth.jpg'
 function renderPlanet(lon){
  if(!map)return
  const offset=Math.round((.5+lon/tau)*2048),out=frame.data
  for(let y=0;y<L;y++)for(let k=first[y];k<endRow[y];k++){
   const ix=(row[k]+((cols[k]+offset)&2047))*4,o=k*4,a=shade[k],e=edge[k]
   const red=map[ix],lit=Math.max(0,Math.min(1,(red-47)/76))
   out[o]=red*(1.21+lit*.71)+a*29+e*72
   out[o+1]=map[ix+1]*(1.65-lit*.24)+a*81+e*182
   out[o+2]=map[ix+2]*(2.12-lit*1.33)+a*149+e*398+10
  }
  gc.putImageData(frame,0,0)
 }
 const base=offscreen(W*S,H*S),sky=base.getContext('2d')
 sky.scale(S,S)
 const tint=sky.createLinearGradient(0,0,W,H)
 tint.addColorStop(0,'#081c32');tint.addColorStop(.54,'#030e1a');tint.addColorStop(1,'#01060f')
 sky.fillStyle=tint;sky.fillRect(0,0,W,H)
 for(let i=1;i<380;i++){
  sky.fillStyle='rgba(196,237,255,'+(.12+.53*(i%17)/17)+')'
  sky.fillRect((Math.sin(173*i)+1)*W/2,(Math.cos(788*i)+1)*H/2,i%13?1:2,i%13?1:2)
 }
 function spark(x,y,r,color='#ffffff'){
  ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fillStyle=color;ctx.fill()
 }
 function orbit(t,r,flip,back){
  ctx.save();ctx.rotate(flip*(.31+.055*Math.cos(t*.45)))
  const a=1.249*r,b=.274*r,p=(t*(flip===1?1.05:.69)+Math.PI*(flip===1?.18:1.42))%tau
  ctx.beginPath();ctx.ellipse(0,0,a,b,0,back?Math.PI:0,back?tau:Math.PI)
  ctx.lineWidth=1.25;ctx.strokeStyle=back?'#6ecbff8a':'#90e2ff72';ctx.stroke()
  for(let i=0;i<32;i++){
   const u=p-i*.023
   if((Math.sin(u)<0)!==back)continue
   ctx.globalAlpha=(1-i/32)*.85
   spark(a*Math.cos(u),b*Math.sin(u),1.65-i*.043,'#57d6ff')
  }
  if((Math.sin(p)<0)===back){
   ctx.globalAlpha=1;ctx.shadowColor='#22baff';ctx.shadowBlur=12
   spark(a*Math.cos(p),b*Math.sin(p),3.5)
  }
  ctx.restore()
 }
 function sphere(t,cx,cy,r){
  const lon=-1.628+t*tau/21
  renderPlanet(lon)
  ctx.save();ctx.translate(cx,cy)
  const halo=ctx.createRadialGradient(0,0,r*.86,0,0,r*1.4)
  halo.addColorStop(0,'#148dfa');halo.addColorStop(.24,'#005ffe73');halo.addColorStop(1,'#0044aa00')
  ctx.fillStyle=halo;ctx.fillRect(-r*1.42,-r*1.42,r*2.84,r*2.84)
  for(const j of [-1,1])orbit(t,r,j,true)
  ctx.save()
  ctx.beginPath();ctx.arc(0,0,r,0,tau);ctx.clip()
  if(map)ctx.drawImage(globe,-r,-r,2*r,2*r)
  else ctx.drawImage(base,-r,-r,r*2,r*2)
  ctx.restore()
  ctx.strokeStyle='#92e2ff';ctx.lineWidth=1.5;ctx.shadowBlur=9;ctx.shadowColor='#188cff';ctx.stroke()
  const phi=37.209*Math.PI/180,d=-93.292*Math.PI/180-lon
  const z=Math.cos(d)*Math.cos(phi)
  if(z*Math.cos(lat)+Math.sin(phi)*Math.sin(lat)>.12){
   const x=r*Math.sin(d)*Math.cos(phi),y=-r*(Math.sin(phi)*Math.cos(lat)-z*Math.sin(lat)),pulse=(t%1.65)/1.65
   ctx.strokeStyle='rgba(131,255,219,'+(1-pulse)+')'
   ctx.beginPath();ctx.arc(x,y,4+18*pulse,0,tau);ctx.lineWidth=2.4;ctx.stroke()
   spark(x,y,4.6,'#63ffd4');spark(x,y,2.3)
  }
  ctx.shadowBlur=0
  for(const j of [-1,1])orbit(t,r,j,false)
  ctx.restore()
 }
 const film=document.createElement('video')
 film.muted=film.defaultMuted=film.playsInline=true
 film.preload='none';film.disablePictureInPicture=true
 const spots=['Moving help','Flower delivery','Order packing']
 let clock=0,last=0,index=0,clipTime=0,inSpot=false,visible=false,blocked=false,loaded=false
 let paused=matchMedia('(prefers-reduced-motion: reduce)').matches
 function play(){
  if(paused||!inSpot||!visible)return
  film.play().catch(e=>{if(e.name!=='AbortError')blocked=true})
 }
 function switchTo(i,commercial){
  index=i%3;clipTime=0;inSpot=commercial
  if(inSpot){
   if(film.readyState>=1&&Math.abs(film.currentTime-index*7)>.12)film.currentTime=index*7
   play()
  }else film.pause()
  needsPaint=true
 }
 film.addEventListener('loadedmetadata',()=>{if(inSpot)film.currentTime=7*index})
 function ink(word,x,y,size,width,color){
  ctx.fillStyle=color
  ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.font='700 '+size+'px Manrope, Arial, sans-serif'
  ctx.fillText(word,x,y,width)
 }
 const smooth=t=>{t=Math.min(1,Math.max(t,0));return t*t*(3-2*t)}
 function draw(phone,driving){
  const fade=driving&&inSpot?1:inSpot?smooth(Math.min(clipTime,7-clipTime)/.53):0
  ctx.drawImage(base,0,0,W,H)
  // The steeper passenger-side angle in the portrait art foreshortens
  // the screen. Compensate in the projection, preserving a round Earth.
  ctx.save()
  if(phone){ctx.translate(0,168-57*fade);ctx.scale(1,.765);ctx.translate(0,-168+57*fade)}
  sphere(clock,209-66*fade,168-57*fade,137-53*fade)
  ctx.restore()
  // Clear the large wordmark before the reel and its corner logo appear.
  const titleAlpha=1-smooth(fade/.45),filmAlpha=smooth((fade-.45)/.55)
  if(titleAlpha>0){
   ctx.save()
   ctx.globalAlpha=titleAlpha
   if(phone){ctx.translate(0,26);ctx.scale(1,.85)}
   ctx.shadowColor='#acdfff36';ctx.shadowBlur=12
   ink('HUMAN',601,113,106,390,'#ffffff')
   ink('HANDS',601,227,106,390,'#ffffff')
   ctx.restore()
  }
  if(filmAlpha>0){
   ctx.save();ctx.globalAlpha=filmAlpha
   const available=film.readyState>=2&&!film.seeking&&!blocked&&Math.abs(film.currentTime-index*7-clipTime)<1.25
   if(available)ctx.drawImage(film,300,15,544,306)
   else{
    ink(spots[index],572,131,49,482,'#ffffff')
    ink('humanhands.digital',572,219,37,483,'#9eead3')
   }
   ink('HUMAN',148,225,47,220,'#fff');ink('HANDS',148,280,47,220,'#fff')
   ctx.restore()
  }
 }
 function stop(){
  if(!visible)return
  visible=false;last=0;film.pause()
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
 function update(now,texture,cover,zoom,driving=false){
  if(document.hidden||(!texture&&!cover&&!zoom)){stop();return}
  if(!visible){
   visible=true;needsPaint=true
   if(!loaded&&!paused){loaded=true;film.preload='auto';film.src='van-spots.mp4'}
   play()
  }
  if(driving&&!paused&&!inSpot)switchTo(index,true)
  if(!needsPaint&&(paused||(now-last<(texture?60:39))))return
  const dt=last&&!paused?Math.min(.32,(now-last)*.001):0
  last=now
  if(!paused){
   clock+=dt;clipTime+=dt
   if(!inSpot&&clipTime>=6)switchTo(index,true)
   else if(inSpot){
    if(!blocked&&!film.paused&&film.readyState>=2&&!film.seeking){
     const point=film.currentTime-index*7
     if(point>=0&&point<7.35)clipTime=point
    }
    if(clipTime>=6.98||film.ended)switchTo(index+1,driving)
   }
  }
  draw(cover&&portrait.matches&&!zoom,driving);needsPaint=false
  if(texture)texture.needsUpdate=true
  if(cover)glass.render(canvas,surface,paused)
  if(zoom){
   const big=document.getElementById('wideLED')
   if(big){
    // Refilter the master for the viewing device before compositing.
    const width=Math.min(W*S,Math.max(2,Math.round(big.clientWidth*(window.devicePixelRatio||1))))
    if(width>2&&big.width!==width){big.width=width;big.height=Math.round(width*H/W)}
    glass.render(canvas,big,paused)
   }
   const label=inSpot?spots[index]:'Springfield, Missouri'
   const caption=document.getElementById('ledCaption')
   if(caption&&caption.textContent!==label)caption.textContent=label
  }
 }
 function toggle(){
  paused=!paused;last=0;needsPaint=true
  if(paused)film.pause()
  else{
   if(!loaded){loaded=true;film.preload='auto';film.src='van-spots.mp4'}
   blocked=false;play()
  }
  const label=document.getElementById('ledPause')
  if(label)label.textContent=paused?'Play':'Pause'
 }
 function next(){
  if(paused)toggle()
  blocked=false
  switchTo(inSpot?index+1:index,true)
 }
 // Start at a cut, even if the road feed was halfway through another spot.
 let arrivalIndex=0
 function arrival(){
  if(paused)return false
  blocked=false
  switchTo(arrivalIndex++,true)
  last=0
  return true
 }
 function viewer(){
  popup('billboard', '<div class="panelShell"><canvas aria-label="Spinning Human Hands globe and local job commercials" width="1728" height="672" id="wideLED"></canvas></div>'+
   '<div class="ledTools"><b id="ledCaption">Springfield, Missouri</b>'+
   '<button data-do="ledPause" id="ledPause">'+(paused?'Play':'Pause')+'</button>'+
   '<button data-do="ledNext">Next spot</button></div>')
  needsPaint=true
 }
 button.onclick=viewer
 document.fonts?.ready.then(()=>{needsPaint=true})
 return {canvas,update,align,viewer,toggle,next,arrival,skipArrival(){if(inSpot)switchTo(index+1,false)},get paused(){return paused},get showingSpot(){return inSpot},get street(){return glass.street}}
})()
