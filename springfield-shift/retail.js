'use strict'
// Shared strip art for the front wall and both sides of the roadside pylon.
function storeAlias(name){
 return ({'Walmart Supercenter':'Walmart','Walmart Neighborhood Market':'Neighborhood Market','Price Cutter Plus':'Price Cutter'})[name]||name
}
function shopPanel(q,name){
 const n=storeAlias(name)
 if(!['Walmart','Neighborhood Market','O’Reilly Auto Parts','AutoZone','Price Cutter','Dollar Tree','Dollar General','ALDI','Food 4 Less'].includes(n))return false
 q.save();q.textBaseline='middle';q.textAlign='center'
 const bar=(x,y,w,h,c)=>{q.fillStyle=c;q.fillRect(x,y,w,h)}
 const word=(s,x,y,size,c,w=237,font='900 ' + size+'px DM,sans-serif')=>{
  q.fillStyle=c;q.font=font;q.fillText(s,x,y,w)
 }
 bar(0,0,256,56,'#fff')
 if(n==='O’Reilly Auto Parts'){
   bar(0,0,256,37,'#cd192a')
   q.font='italic 900 39px Georgia,serif';q.strokeStyle='#fff';q.lineWidth=4;q.lineJoin='round'
   q.strokeText('O’Reilly',128,20,215);q.fillStyle='#007743';q.fillText('O’Reilly',128,20,215)
   for(let a of [3,186])for(let b of [39,44,49])bar(a,b,67,3,'#007743')
   word('AUTO PARTS',128,46,17,'#171923',111)
 }else if(n==='AutoZone'){
   q.translate(18,0);q.transform(1,0,-.39,1,0,0)
   for(let a=0;a<5;a++)bar(6+a*10,11,6+a*.8,34,'#ed6c19')
   word('AutoZone',151,29,40,'#dc2822',183)
 }else if(n==='Walmart'||n==='Neighborhood Market'){
   const big=n==='Walmart'
   bar(0,0,256,56,big?'#0752ac':'#157342')
   if(big)word('Walmart',105,29,43,'white',184)
   else{word('Walmart',103,15,23,'white');word(n,104,38,24,'white',191)}
   q.translate(224,28)
   for(let i=0;i<6;i++){q.rotate(Math.PI/3);bar(-2.74,6.5,5.48,15.5,'#ffbf17')}
 }else if(n==='Price Cutter'){
   word('Price Cutter',128,27,42,'#c42331',234,'italic bold 43px Georgia,serif')
   bar(25,48,191,2,'#c42331')
 }else if(n==='Dollar Tree'){
   const green='#00834b'
   q.save();q.translate(32,27);q.beginPath();q.arc(0,0,21,0,Math.PI*2);q.clip()
   q.rotate(.8);for(let i=-20;i<23;i+=8)bar(i,-24,5,49,green);q.restore()
   word('1',34,28,37,'#173e2e',17);word('DOLLAR TREE',149,29,33,green,187)
 }else if(n==='Dollar General'){
   bar(0,0,256,56,'#ffe131');word('DOLLAR GENERAL',128,29,36,'#15150e',232,'37px Anton,sans-serif')
 }else if(n==='ALDI'){
   for(const [i,c] of ['#f6a219','#ef3b22','#082e69'].entries())bar(i*4,i*4,256-i*8,56-i*8,c)
   word('A L D I',128,29,37,'white')
 }else{bar(0,0,256,56,'#ffd238');word('FOOD 4 LESS',128,29,37,'#3d2119')}
 q.restore()
 return true
}

// Use the exact same wall score for the camera and the built storefront.
// A parcel centre can be a long way behind a corner or garden centre.
function retailScore(r,alignment,front,depth){
 return alignment*Math.min(135,r)*(1+Math.min(.21,front/Math.max(1,depth)*.28))
}
function retailLook(index){
 const t=GROCERS.sites[index]
 const b=(typeof BLOCKS!=='undefined'&&BLOCKS.buildings[t[5][0]])||GROCERS.extras.find(row=>row[0]===index)?.[1]
 if(!b)return [t[2],t[3],4.9]
 const [x,z,,d,deg,,,height,P]=b
 let score=-1,pos=[x,z,4.9]
 const A=deg*Math.PI/180,C=Math.cos(A),S=Math.sin(A)
 for(let i=0;i<P.length;i+=2){
   const j=(i+2)%P.length,X=(P[i]+P[j])*.05,Z=(P[i+1]+P[j+1])*.05
   const dx=(P[j]-P[i])*.1,dz=(P[j+1]-P[i+1])*.1,L=Math.hypot(dx,dz)
   if(L<=2.3)continue
   const weight=retailScore(L,(-dx*C-dz*S)/L,Z*C-X*S,d)
   if(weight>score){score=weight;pos=[x+X,z+Z,Math.min(5.9,height*.084)]}
 }
 return pos
}
