'use strict'
// Springfield plant. Front elevation from the owner's street photo.
// The north loading yards and stepped decks follow the aerial reference.
// All dimensions are visual approximations in the city's local metres.
function kraftPlant({box,plane,post,compact,shape,ball,tile,stats,lotPaving,quad,batch,T}){
 const steel='#9ba6a8',silver='#d7d7ce',shadow='#566069',ivory='#e3d2ad',blue='#21467b',brick='#cbb18a'
 const cyl=new T.CylinderGeometry(1,1,1,24),sphere=new T.SphereGeometry(1,24,10)
 const tube=new T.CylinderGeometry(1,1,1,6,1,true)
 const drum=(x,y,z,r,h,c)=>shape(x,y,z,cyl,r,h,r,c)
 function rod(x,y,z,X,Y,Z,r,c){
   const a=X-x,b=Y-y,d=Z-z,L=Math.hypot(a,b,d)
   if(L>.001)shape((x+X)/2,(y+Y)/2,(z+Z)/2,tube,r,L,r,c,Math.atan2(d,b),0,-Math.asin(a/L))
 }
 const badge=tile(q=>{
   q.fillStyle='#fff0cc';q.fillRect(0,0,256,256)
   q.scale(1,4.4);q.textAlign='center';q.textBaseline='middle'
   q.fillStyle='#172e51';q.font='bold 48px sans-serif';q.fillText('Kraft',64,29,111)
   q.fillStyle='#ac3321';q.font='italic bold 54px Georgia,serif';q.fillText('Heinz',181,29,126)
 })
 const base=(x,z,w,d,h,c,roof)=>{
   box(x,h/2,z,w,h,d,[c,c,c,c,roof],.018)
   for(const s of [-1,1]){
     box(x-s*d*.009,h+.18,z+s*d/2,w,.48,.31,silver,.018)
     box(x+s*w/2,h+.18,z+s*w*.009,.33,.48,d,silver,.018)
   }
 }
 // Large insulated storage building, west processing wing, boiler room,
 // eastern loading hall, cold store, and smaller rooftop penthouses.
 const wings=[
 [3210,1917,72,154,16,'#dbd9cd','#ecece6'],[3351,1903,59,113,12,'#bdbab0','#d3d5d2'],
 [3185,2041,91,98,12,brick,'#777675'],[3257,2077,64,44,11,'#a99982','#898989'],
 [3204,2126,129,77,10,brick,'#a5a5a2'],[3273,2016,25,112,14,steel,'#adaeaa'],
 [3314,2033,62,95,15,brick,'#94928e'],[3397,2057,106,43,13,brick,'#ceced0'],
 [3362,2118,183,83,12,brick,'#918c82'],[3435,2050,23,198,9,brick,'#a2a6a7'],
 [3124,2149,26,31,7,brick,'#94918a'],[3146,2099,34,26,13,brick,'#a1a3a0']]
 for(const b of wings)base(...b)
 plane(3271,-.004,2031,360,270,'#898789',.018)
 plane(3246,-.005,1867,296,116,'#848489',.018)
 // Facade faces south. Keep alternating glazed bays recessed behind piers.
 const front=(x,y,s,w,h,d,c,texture=0)=>box(x,y,2172+(x-3170)*.018+s,w,h,d,c,.018,texture)
 front(3295,4.65,-9,309,9.3,18,brick)
 front(3295,9.3,0,310,.44,.74,ivory)
 front(3295,7.32,.14,309,.29,.5,blue)
 front(3295,8.91,.11,309,.12,.38,'#907858')
 front(3295,.52,.2,309,.94,.6,'#999a96')
 for(let i=0;i<37;i++){
   const x=3145+i*8.25
   if(i===7||i===8||i===9)continue
   front(x,4,.16,7.6,5.98,.4,'#434b51')
   front(x,6.55,.39,7.45,1.17,.16,blue)
   front(x,1.39,.4,7.45,.56,.18,'#546784')
   for(let k=-2;k<=2;k++){
     front(x+k*1.46,3.76,.4,1.39,4.13,.13,['#274862','#273640','#548b99','#274862'][(i+k+4)%4])
     front(x+k*1.46+.73,4.1,.51,.071,5.91,.08,silver)
   }
   for(const h of [1.66,3.05,5.88])front(x,h,.54,7.52,.09,.12,silver)
   front(x-4.11,4.1,.22,.78,6.54,.84,ivory)
 }
 front(3208.6,5.6,.42,17.4,3.75,.83,blue)
 front(3208.6,5.6,.9,16.92,3.31,.2,'#ffffff',badge)
 for(let i=0;i<4;i++)front(3224+i*1.6,2.2,.42,1.48,4.4,.8,'#273640')
 front(3226.4,5,2.2,16,1.42,5,blue)
 for(let x of [3219,3233])post(x,2.25,2177.4,.16,4.5,steel)
 for(let i=0;i<13;i++){
   const x=3307+i*10
   box(x,14.2,2144,4.3,4.4,8,'#ad9777')
   box(x,15.2,2148.1,2.6,1.3,.25,shadow)
 }
 function ladder(x,y,z,h){
   for(let s of [-.43,.43])post(x+s,y+h/2,z,.043,h,shadow)
   for(let i=0;i<h;i+=.47)box(x,y+i,z,.88,.05,.07,silver)
 }
 function gallery(x,y,z,r){
   for(let i=0;i<18;i++){
     const a=i*PI/9,b=a+PI/9,X=x+r*cos(a),Z=z+r*sin(a)
     post(X,y+.6,Z,.047,1.2,steel)
     for(let h of [.5,1.2])rod(X,y+h,Z,x+r*cos(b),y+h,z+r*sin(b),.045,silver)
   }
 }
 const tx=3107,tz=2050
 for(let i=0;i<6;i++){
   const a=i*PI/3,b=a+PI/3
   rod(tx+cos(a)*7,0,tz+sin(a)*7,tx+cos(a)*5,30,tz+sin(a)*5,.39,ivory)
   for(let j=0;j<3;j++){
     const r=7-j*.67
     rod(tx+r*cos(a),j*10,tz+r*sin(a),tx+r*cos(b),j*10,tz+r*sin(b),.119,ivory)
     rod(tx+r*cos(a),j*10,tz+r*sin(a),tx+(r-.67)*cos(b),j*10+10,tz+(r-.67)*sin(b),.052,steel)
   }
 }
 drum(tx,15,tz,.63,30,ivory)
 shape(tx,30,tz,sphere,6.3,3.3,6.3,'#cbbb94')
 drum(tx,33.2,tz,6.26,6.55,'#ead8af')
 drum(tx,30.15,tz,6.98,.4,ivory);gallery(tx,30.38,tz,6.76)
 shape(tx,36.4,tz,sphere,6.26,1.94,6.26,ivory)
 post(tx,38.5,tz,.22,1.3,steel);ladder(tx+1,0,tz+5.4,31)
 // Welded storage vessels and access ladders.
 for(const [x,z,r,h,c] of [[3111,2115,4.7,30,silver],[3123,2113,4.2,24,ivory],[3132,2115,3.8,19,ivory],[3143,2124,3.9,22,ivory],[3111,2104,4.6,28,steel],[3154,2127,3,18,silver]]){
   drum(x,h/2,z,r,h,c)
   shape(x,h,z,sphere,r,.68,r,c)
   for(let y=3;y<h;y+=4)drum(x,y,z,r+.05,.105,steel)
   gallery(x,h+.2,z,r);ladder(x,0,z+r+.27,h+1.4)
 }
 // Parallel steam lines on racks, elbows and roof risers.
 for(const [x,z,y,len] of [[3144,2149,13,117],[3146,2074,16,134],[3190,2044,17,193],[3270,2101,16,162],[3204,1984,19,149],[3316,1930,16,63]]){
   for(let j=0;j<4;j++){
     const Z=z+j*1.6,Y=y+(j%2)*.63
     rod(x,Y,Z,x+len,Y,Z,.32,silver)
     for(let u of [x,x+len])post(u,Y-3,Z,.34,6,steel)
     for(let u=x+9;u<x+len;u+=17)rod(u,Y,Z,u+.24,Y,Z,.39,shadow)
   }
   for(let u=x+3;u<x+len;u+=12){
     box(u,y-.47,z+2.4,.28,.25,6.4,shadow)
     for(let s of [-.3,5.1])post(u,y-3,z+s,.14,5.1,shadow)
   }
 }
 for(const [x,z,w,d,h] of wings){
   for(let j=0;j<Math.floor(w/19);j++){
     const X=x-w*.41+j*17,Z=z+d*(j%2?.23:-.21)
     box(X,h+1.12,Z,5.5,2.26,4,'#b5b4a9')
     for(let u of [-1.2,1.2]){
       post(X+u,h+2.3,Z,.96,.21,shadow)
       post(X+u,h+2.45,Z,.32,.16,silver)
     }
     for(let k=0;k<5;k++)box(X,h+.53+k*.27,Z+2.06,4.7,.11,.15,shadow)
     box(X+4,h+.53,Z,3.3,1.12,1.68,steel)
   }
 }
 for(let i=0;i<6;i++){
   const h=12+i%3*3
   post(3306+i*4,12+h/2,2132,1,h,steel)
   drum(3306+i*4,12+h,2132,1.17,.64,shadow)
 }
 // Service platforms, flanged ducts, safety rails and condenser banks.
 for(const [x,z,y] of [[3170,2152,10],[3221,2134,10],[3199,2104,10],[3329,2054,15],[3393,2124,12],[3174,2011,12]]){
   box(x,y+2,z,21,.49,7,shadow)
   for(let side of [-1,1]){
     const Z=z+side*3.38
     for(let i=-10;i<=10;i+=2.5)post(x+i,y+1.8,Z,.09,3.6,steel)
     for(let i of [2.9,3.56])box(x,y+i,Z,20.4,.087,.087,ivory)
   }
   for(let i=-8;i<=8;i+=4){
     box(x+i,y+4,z,3.38,3.66,4,steel)
     for(let k=0;k<6;k++)box(x+i,y+3+k*.34,z+2.08,2.98,.19,.18,shadow)
     drum(x+i,y+6,z,1.42,.53,shadow)
     drum(x+i,y+6.31,z,.42,.16,silver)
   }
   for(let j=0;j<3;j++){
     const X=x+j*3-9
     post(X,y+3,z+5,.24,6,silver)
     rod(X,y+6,z+5,X,y+6,z+2,.24,steel)
     rod(X,y+1,z+5,X+14,y+1,z+5,.26,silver)
   }
   ladder(x+10,y,z+3.75,4)
 }
 // North truck courts and freight siding.
 for(let [x,z,n,a] of [[3351,2029,15,0],[3255,1890,13,PI/2],[3175,1792,11,.02],[3389,1890,8,PI/2]]){
   for(let j=0;j<n;j++){
     const X=x+j*5*cos(a),Z=z+j*5*sin(a)
     box(X,2.3,Z,2.68,3.45,15.7,j%6?'#e5e3da':'#94a4b1',a)
     box(X,3.99,Z,2.73,.16,15.79,silver,a)
     for(let v of [-5,5])box(X-v*sin(a),.49,Z+v*cos(a),2.58,1,1.9,shadow,a)
   }
 }
 for(let x of [3282,3291]){
   for(let z=1750;z<1950;z+=2)box(x,.075,z,2.8,.14,.43,'#534e45')
   for(let s of [-.71,.71])box(x+s,.15,1850,.12,.16,200,steel)
 }
 kraftLot({box,plane,post,compact,shape,rod,drum,ball,tile,quad,batch,lotPaving})
 stats.kraft=true
}
