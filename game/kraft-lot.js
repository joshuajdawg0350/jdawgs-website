'use strict'
// The long employee lot follows Bennett rather than the plant's south wall.
// All positions below are local scenery coordinates, with stable car choices.
const kraftParked=[]
function kraftLot({box,plane,post,compact,rod,drum,tile,quad,batch,lotPaving}){
 kraftParked.length=0
 const paints=['#e4e1d6','#636d73','#334154','#bbbcb8','#721d26','#21282d','#dddeda','#38444b','#9c9c96','#303944','#cbc9bb','#b32a24','#a0b0bb','#eeeae2','#908672','#48718b']
 const kinds=['sedan','pickup','suv','sedan','charger','suv','tesla','sedan','suv','pickup','sedan','suv','sedan']
 const street=x=>2240+.045*(x-3230)
 const yaw=Math.atan(.045),stripe='#ded3ad',steel='#7e8484'
 let seed=1951
 function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 function row(x,z,count,angle,lean,reverse,step=3.28){
   const c=Math.cos(angle),s=Math.sin(angle),a=angle+lean
   for(let i=0;i<=count;i++){
     const X=x+step*i*c,Z=z+step*i*s
     plane(X,.009,Z,.102,5.05,stripe,a)
     if(i===count)break
     const u=X+c*step*.5,v=Z+s*step*.5
     if(rnd()<.22)continue
     const W=u+(rnd()-.5)*.14,D=v+(rnd()-.5)*.14
     const heading=a+(rnd()<.2?!reverse:reverse)*Math.PI+(rnd()-.5)*.035
     const kind=kinds[Math.floor(rnd()*kinds.length)],color=paints[Math.floor(rnd()*paints.length)]
     compact(W,D,heading,color,kind)
     kraftParked.push({x:W,z:D,w:1.9,d:4.32,yaw:-heading,lift:0})
   }
 }
 // Employee bays and a pair of drive aisles. Openings lead toward the
 // entrance apron, west service road and Barnes gate.
 for(const [i,space] of [43,28,13].entries()){
   for(const [x,count] of [[3160,7],[3190,9],[3232,11],[3279,24],[3370,22]]){
     const z=street(x)-space
     plane(x+count*1.64,.002,z+.045*count*1.64,count*3.28,5.6,'#616266',yaw,lotPaving)
     row(x,z,count,yaw,i===1?.39:-.39,i!==0)
   }
 }
 // Small apartment parking courts across Bennett, alongside the north-
 // south access drive, rather than on its surface.
 for(const x of [3222,3236]){
   plane(x,.001,2291,6.2,68,'#58595e',0,lotPaving)
   row(x,2258,21,Math.PI/2,.03,x<3228,3.08)
 }
 // Pole lights on concrete islands with twin opposing lamp heads.
 for(const x of [3186,3274,3364,3439]){
   const z=street(x)-28
   box(x,.1,z,2.1,.2,5.6,'#b3aea4',yaw)
   post(x,.52,z,.34,1,'#a3a097')
   post(x,5.3,z,.099,9.3,'#4b5359')
   for(const j of [-1,1]){
     box(x,9.85,z+.63*j,.11,.09,1.31,'#444f53')
     box(x,9.86,z+1.45*j,.55,.17,.86,'#34444e')
     plane(x,9.96,z+1.45*j,.46,.7,'#899394')
   }
 }
 // Alpha-cut wire mesh shares the city atlas, avoiding thousands of
 // geometric diagonals. The top rail remains legible at drone distance.
 const weave=tile?.(q=>{
   q.clearRect(0,0,256,256);q.strokeStyle='#92999a';q.lineWidth=1.3
   q.beginPath()
   for(let i=-256;i<=512;i+=14){
     q.moveTo(i,0);q.lineTo(i+196,256)
     q.moveTo(i,0);q.lineTo(i-196,256)
   }
   q.stroke()
 })
 for(const [from,to] of [[3156,3221],[3232,3446]]){
   const n=Math.ceil((to-from)/3.3)
   box((from+to)*.5,1.92,street((from+to)*.5)-9.3,(to-from)*1.001,.065,.065,steel,yaw)
   for(let i=0;i<=n;i++){
     const x=from+(to-from)*i/n,z=street(x)-9.3
     box(x,1,z,.083,2,.083,steel,yaw)
     if(i===n||!weave)continue
     const X=x+(to-from)/n,Z=street(X)-9.3
     const b=batch(x,z)
     quad(b,[x,.1,z,X,.1,Z,X,1.9,Z,x,1.9,z],[-.045,0,.999],'#ffffff',weave)
     quad(b,[X,.1,Z,x,.1,z,x,1.9,z,X,1.9,Z],[.045,0,-.999],'#ffffff',weave)
   }
 }
 // The photo's timber poles, crossarms, porcelain, tank transformer and
 // low looping leads. Wires sag gently across the spans along Bennett.
 const wood='#826952',wire='#27292b',porcelain='#c2bdb1'
 function sag(x,y,z,X,Y,Z,drop,r){
   let a=x,b=y,c=z
   for(let j=1;j<=6;j++){
     const t=j/6,u=x+(X-x)*t,v=y+(Y-y)*t-4*drop*t*(1-t),w=z+(Z-z)*t
     rod(a,b,c,u,v,w,r,wire);a=u;b=v;c=w
   }
 }
 const poles=[3140,3183,3238,3282,3329,3370,3417,3455]
 for(const [i,x] of poles.entries()){
   const z=street(x)+8.8
   post(x,6.05,z,.184,12.1,wood)
   box(x,11.37,z,.19,.18,3.3,wood)
   for(const j of [-1,1]){
     rod(x,10.51,z,x,11.31,z+1.06*j,.035,steel)
     const Z=z+1.34*j
     post(x,11.61,Z,.07,.39,porcelain)
     for(let h=0;h<3;h++)post(x,11.56+h*.073,Z,.108,.04,porcelain)
     if(i){
       const last=poles[i-1]
       sag(last,11.82,street(last)+8.8+1.34*j,x,11.82,Z,1.16,.021)
     }
   }
   if(i)sag(poles[i-1],8.56,street(poles[i-1])+8.8,x,8.56,z,.87,.032)
   if(x!==3238&&x!==3370)continue
   const X=x-.59
   drum(X,9.6,z,.419,1.2,'#a2a39b')
   for(const h of [9,10.2])drum(X,h,z,.459,.057,'#747b7b')
   for(let k=0;k<14;k++){
     const a=k*Math.PI/7
     post(X+.43*Math.cos(a),9.6,z+.43*Math.sin(a),.043,.91,'#babcb1')
   }
   for(const j of [-1,1]){
     post(X,10.35,z+j*.22,.065,.31,porcelain)
     sag(X-.38,9.8,z+.22*j,x,8.58,z+.1*j,1.16,.032)
   }
   box(x,8.72,z+.25,.31,.42,.23,'#a3a69f')
 }
}
