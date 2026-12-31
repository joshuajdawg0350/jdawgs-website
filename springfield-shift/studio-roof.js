'use strict'
function studioRoof(T,root){
 // Cancel the storefront's east-facing yaw so north is the top of the logo.
 const roof=Shop.group(root,0,8.0675,-7.23)
 roof.name='Human Hands · north approach'
 roof.rotation.y=-Math.PI/2
 const charcoal='#2d353c',silver='#c3c8c8',zinc='#7a858d',shade='#1b2025'
 const map=Shop.texture(1024,1024,(q,w,h)=>{
   const bg=q.createLinearGradient(0,0,300,h)
   bg.addColorStop(0,'#414b50');bg.addColorStop(.36,'#253035');bg.addColorStop(1,'#162329')
   q.fillStyle=bg;q.fillRect(0,0,w,h)
   for(let i=0;i<12;i++){
     q.fillStyle='#00000020';q.fillRect(i*84+3,0,2,h)
     q.fillStyle='#ffffff09';q.fillRect(i*84+5,0,2,h)
   }
   let n=1639
   const random=()=>((n=(Math.imul(1664525,n)+1013904223)>>>0)/4294967296)
   for(let i=0;i<18000;i++){
     q.fillStyle=i%2?'#0508050e':'#ffffff0c';q.fillRect(random()*w,random()*h,2.6,2)
   }
   // Rolled membrane with welded edges, staggered end laps and patches of
   // mineral grit. Draw these before the artwork to preserve the painted mark.
   for(let i=0;i<12;i++){
     const x=i*84+6,y=216+(i*173)%627
     q.fillStyle='#121c253e';q.fillRect(x,y,81,2)
     q.fillStyle='#9ea9b224';q.fillRect(x,y+2,81,1)
     for(const t of [22,h-26]){
       q.fillStyle='#10171c';q.fillRect(x+4,t,4,4)
       q.fillStyle='#727e88';q.fillRect(x+4,t,3,2)
     }
   }
   for(let i=0;i<54;i++){
     const x=random()*w,y=random()*h,r=26+random()*94
     const haze=q.createRadialGradient(x,y,0,x,y,r)
     haze.addColorStop(0,i%3?'#0a11183b':'#a9b6bd22')
     haze.addColorStop(1,'#0c182400')
     q.fillStyle=haze;q.fillRect(x-r,y-r,2*r,2*r)
   }
   for(let i=0;i<48000;i++){
     q.fillStyle=i%3?'#0309134a':'#e5e2d433'
     q.fillRect(random()*w,random()*h,1.4,1.6)
   }
   // Textured rubber service pads in the narrow aisle between HVAC and PV.
   for(let i=0;i<4;i++){
     const y=35+40*i
     q.fillStyle='#111d25';q.fillRect(439,y,55,37)
     q.fillStyle='#485258';q.fillRect(441,y+1,51,34)
     for(let k=0;k<8;k++){
       q.fillStyle='#233138';q.fillRect(443,y+3+4*k,47,2)
       q.fillStyle='#5b6569';q.fillRect(443,y+5+4*k,47,1)
     }
   }
   // Contact along the flashing and beneath the equipment stands.
   q.strokeStyle='#0d12178f';q.lineWidth=49;q.strokeRect(0,0,w,h)
   q.fillStyle='#121b1fb0';q.shadowColor='#0e161b';q.shadowBlur=13
   q.fillRect(55,33,372,158);q.fillRect(511,46,446,125);q.shadowBlur=0
   // Use the same uncropped mark as the van. Preserve its proportions
   // in metres on the rectangular roof even though this UV tile is square.
   if(emblem?.naturalWidth){
     const width=w*.929
     const height=width*(14.595/12.79)*(emblem.naturalHeight/emblem.naturalWidth)
     q.drawImage(emblem,(w-width)*.5,h*.578-height*.5,width,height)
   }
 })
 const paint=Shop.card(roof,0,.013,0,14.595,12.79,map,0,true)
 paint.rotation.x=-Math.PI/2
 paint.name='Human Hands · human and robotic hand emblem'
 const details=Shop.shape(roof,({box,cyl})=>{
   for(const s of [-1,1]){
     box(0,.12,6.367*s,14.72,.246,.147,charcoal)
     box(0,.247,6.367*s,14.734,.032,.185,zinc)
     box(7.274*s,.12,0,.16,.246,12.64,charcoal)
     box(7.274*s,.247,0,.199,.032,12.713,zinc)
   }
   // Rooftop air handler with two shrouded condensers and a service trunk.
   box(-4.18,.122,-5.01,4.319,.228,1.793,shade)
   box(-4.18,.546,-5.01,4.214,.723,1.694,'#a8afb0')
   box(-4.18,.923,-5.01,4.283,.065,1.765,silver)
   box(-4.726,.54,-4.154,2.877,.567,.025,shade)
   for(let k=0;k<7;k++)box(-4.726,.309+k*.075,-4.135,2.856,.034,.032,zinc)
   box(-2.679,.556,-4.163,.934,.61,.039,silver)
   box(-2.329,.547,-4.132,.055,.202,.025,charcoal)
   box(-1.614,.37,-5.013,1.085,.512,.957,zinc)
   for(let j=0;j<3;j++)box(-1.937+j*.351,.381,-5.013,.052,.541,.991,silver)
   for(let x of [-5.178,-3.168]){
     cyl(x,.992,-5.04,.697,.115,zinc)
     cyl(x,1.052,-5.04,.633,.037,shade)
     for(let j=0;j<6;j++){
       const a=j*Math.PI/3
       box(x+.314*Math.cos(a),1.077,-5.04-.314*Math.sin(a),.569,.027,.148,'#485154',0,a+.21)
     }
     cyl(x,1.096,-5.04,.153,.056,silver)
     for(let j=-4;j<=4;j++)box(x+j*.142,1.135,-5.04,.018,.015,2*Math.sqrt(.41-(j*.142)**2),zinc)
     box(x,1.15,-5.04,1.252,.019,.022,zinc)
   }
   // Three independent south-facing solar modules with raised aluminium frames.
   for(let j=0;j<3;j++){
     const x=1.11+j*2.147,z=-5.013,a=.215
     for(const s of [-1,1]){
       box(x+s*.766,.272,z-.536,.089,.49,.08,zinc)
       box(x+s*.766,.158,z+.536,.089,.26,.08,zinc)
       box(x+s*.766,.062,z,.15,.102,1.411,charcoal)
     }
     box(x,.406,z,2.066,.082,1.401,silver,a)
     box(x,.452,z+.009,2.006,.024,1.342,'#19324b',a)
     for(let k=-3;k<=3;k++)box(x+k*.251,.469,z+.013,.012,.013,1.344,'#587086',a)
     for(let k=-2;k<=2;k++){
       const d=.223*k
       box(x,.47-Math.sin(a)*d,z+.014+Math.cos(a)*d,2,.012,.011,'#7892a2',a)
     }
   }
 },Shop.simple)
 details.name='Standing seam coping, air handling and photovoltaic modules'
}
