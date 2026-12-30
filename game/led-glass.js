'use strict';
// The title photograph has fixed perspective. Sample the street outside
// the van once and keep that reflected image independent of the LED pixels.
function BillboardGlass(photo,screen){
 const W=864,H=336
 const surface=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h})
 const street=surface(1000,424),bevel=surface(W*2,H*2),emit=surface(18,7)
 const sample=emit.getContext('2d',{alpha:false})
 sample.imageSmoothingQuality='high'
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 let reflection='',targetX=0,targetY=0,x=0,y=0
 const gradient=(g,stops)=>{for(const [f,c] of stops)g.addColorStop(f,c);return g}
 function environment(tall){
  if(!photo.naturalWidth||!photo.currentSrc.includes('van-city-rack-'))return
  if(reflection===photo.currentSrc)return
  reflection=photo.currentSrc
  const q=street.getContext('2d')
  q.save();q.clearRect(0,0,street.width,street.height)
  q.translate(1000,0);q.scale(-1,1)
  // Use only tree canopy, blue hour sky, shop fronts and street lamps.
  // The mobile and desktop key art have different van positions.
  q.filter='blur(2px)'
  if(tall){
   q.drawImage(photo,0,555,604,248,-6,-8,1012,443)
   q.globalCompositeOperation='screen';q.globalAlpha=.58
   q.drawImage(photo,0,735,205,230,35,72,360,377)
  }else{
   q.drawImage(photo,0,90,620,477,-6,-13,1012,466)
   q.globalCompositeOperation='screen';q.globalAlpha=.84
   q.drawImage(photo,869,25,790,268,-43,-4,1260,435)
  }
  q.restore()
 }
 function createGlass(){
  const q=bevel.getContext('2d')
  q.scale(2,2)
  function wash(g){q.fillStyle=g;q.fillRect(0,0,W,H)}
  // Ambient occlusion behind the upper seal and a thinner secondary
  // shadow under the return lip. Leave the central viewing area clear.
  wash(gradient(q.createLinearGradient(0,0,0,H),[
   [0,'#00040bfa'],[.014,'#00040bd9'],[.04,'#00040b75'],[.10,'#00040b25'],
   [.19,'#00040b00'],[.84,'#00040b00'],[.965,'#00040b3b'],[.995,'#00040ba2'],[1,'#00040bf4']]))
  wash(gradient(q.createLinearGradient(0,0,W,0),[
   [0,'#030508fd'],[.01,'#030508c2'],[.026,'#03050839'],[.08,'#03050800'],
   [.94,'#03050800'],[.99,'#0305084b'],[1,'#030508ed']]))
  // Sky on the cover glass. A soft off-axis highlight and a small warm
  // edge reflection from the streetlights, concentrated at grazing angles.
  wash(gradient(q.createLinearGradient(37,-31,227,432),[
   [0,'#b1d8ff37'],[.21,'#c1d7ed18'],[.32,'#c6e7ff0e'],[.48,'#6c94a800'],[1,'#6c94a800']]))
  wash(gradient(q.createRadialGradient(854,17,0,854,17,167),[
   [0,'#ffe3b640'],[.17,'#ffc49922'],[.7,'#fde3c504'],[1,'#ffeac200']]))
  q.lineJoin='round'
  function trim(deep,width,paint){
   q.beginPath();q.roundRect(deep,deep,W-2*deep,H-2*deep,Math.max(2,11-deep))
   q.strokeStyle=paint;q.lineWidth=width;q.stroke()
  }
  trim(2.5,5,'#090d10')
  trim(5.2,3,gradient(q.createLinearGradient(0,0,0,H),[
   [0,'#525e66'],[.04,'#17222c'],[.65,'#111922'],[.96,'#384452'],[1,'#a9b7c4']]))
  trim(7.8,2.3,'#0a1017cc')
  trim(9.6,1.55,gradient(q.createLinearGradient(0,0,W,H),[
   [0,'#ffc590a6'],[.12,'#cddfff47'],[.64,'#b8dfff13'],[.97,'#ffdbabb0'],[1,'#ece5d496']]))
  const top=gradient(q.createLinearGradient(0,0,W,0),[
   [0,'#a9dcff0a'],[.065,'#e6f8ffcc'],[.18,'#bfcbdc45'],[.66,'#b2c5df08'],[.975,'#ffe5c38a'],[1,'#b2c5df20']])
  q.fillStyle=top;q.fillRect(12,3.6,W-24,1.55)
  q.fillStyle='#d6e7ff38';q.fillRect(15,H-12,W-30,1.4)
 }
 createGlass()
 function fit(tall,width,height){
  environment(tall)
  // Prefilter to the projected footprint. Leaving the whole 1728px source
  // for a CSS perspective transform can alias text on small displays.
  const pixelRatio=window.devicePixelRatio||1
  const count=(v,limit)=>Math.min(limit,Math.max(2,Math.ceil(v*pixelRatio*1.15/2)*2))
  const w=count(width,W*2),h=count(height,H*2)
  if(screen.width!==w||screen.height!==h){screen.width=w;screen.height=h}
 }
 function look(e){
  if(motion.matches||e.pointerType==='touch')return
  targetX=2*e.clientX/innerWidth-1;targetY=2*e.clientY/innerHeight-1
 }
 window.addEventListener('pointermove',look,{passive:true})
 document.addEventListener('pointerleave',()=>{targetX=targetY=0})
 function render(feed,dest,paused){
  const q=dest.getContext('2d',{alpha:false}),large=dest!==screen
  const sx=dest.width/W,sy=dest.height/H
  if(!paused&&!motion.matches){
   x+=(targetX-x)*.13;y+=(targetY-y)*.13
  }
  q.setTransform(sx,0,0,sy,0,0)
  q.imageSmoothingEnabled=true
  q.imageSmoothingQuality='high'
  q.fillStyle='#070c12';q.fillRect(0,0,W,H)
  q.drawImage(feed,6,5,W-12,H-10)
  q.save()
  q.globalCompositeOperation='screen'
  // The reflected world sits on the front surface. Move it relative to
  // the recessed image, keeping the LED plane registered to the housing.
  if(reflection){
   q.globalAlpha=large?.083:.15
   q.drawImage(street,-68-x*41,-44-y*23)
  }
  q.globalAlpha=large?.54:.88
  const gx=205-102*x,gy=52-28*y
  q.fillStyle=gradient(q.createLinearGradient(gx,gy,gx+144,gy+49),[
   [0,'#cde6ff00'],[.46,'#dbecff13'],[.52,'#def4ff0a'],[.84,'#def4ff05'],[1,'#def4ff00']])
  q.fillRect(0,0,W,H)
  q.restore()
  q.drawImage(bevel,0,0,W,H)
  // A small downsample of this exact frame supplies changing light on
  // the metal return lip. No heavy blur of the actual picture.
  sample.drawImage(feed,0,0,18,7)
  q.save()
  q.globalCompositeOperation='screen'
  q.globalAlpha=.37
  q.beginPath();q.rect(4,4,W-8,H-8);q.rect(10,11,W-20,H-24);q.clip('evenodd')
  q.drawImage(emit,0,0,W,H)
  q.restore()
 }
 return {fit,render,get street(){return reflection?street:null}}
}
