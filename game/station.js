'use strict'
// Springfield Fire Station 2, 608 W Commercial. Reconstruct the footprint
// at block 28796. Front proportions follow the street view. Rear elevation and court modeled from the owner's street-level reference.
// Local +x is west and +z faces Commercial. Units are metres.
function FirehouseTwo({breeze,box,plane,quad,batch,tile,post,shape,slab,asphalt,concrete}){
 const A=-178.45*Math.PI/180, sin=Math.sin,cos=Math.cos, C=cos(A),S=sin(A),half=Math.PI*.5
 const pt=(x,y,z)=>[-423+C*x-S*z,y,-2226+S*x+C*z]
 const sides=[-1,1], pale='#f6efd9', white='#ffffff', ash='#d7c7ae',steel='#96a1a1',dark='#23282a',grey='#586166'
 const maroon='#792526', red='#b32d26',bright='#f8c02d',rubber='#17191d',chrome='#dce4e0'
 const b=(x,y,z,w,h,d,c,id=0,a=0)=>box(...pt(x,y,z),w,h,d,c,A+a,id,id)
 const ground=(x,z,w,d,col,h=.06,id=0,a=0)=>plane(...pt(x,h,z),w,d,col,A+a,id)
 const pole=(x,z,r,h,c,base=0)=>post(...pt(x,base+h*.5,z),r,h,c)
 // Reusable unmirrored faces. Some atlas tiles pack two or more details.
 function face(x,y,z,w,h,id,a=0,rect=null,c=white){
   const [X,Y,Z]=pt(x,y,z),u=cos(A+a),v=sin(A+a),q=batch(X,Z)
   const point=(k,j)=>[X+u*w*k*.5,Y+j*h*.5,Z+v*w*k*.5]
   quad(q,[...point(-1,-1),...point(1,-1),...point(1,1),...point(-1,1)],[-v,0,u],c,id)
   if(rect){
     const [l,t,r,f]=rect,m=((id%16)*256+l)/4096,n=((id%16)*256+r)/4096
     const j=1-((id>>4)*256+f)/4096,k=1-((id>>4)*256+t)/4096
     q.u.splice(q.u.length-8,8,m,j,n,j,n,k,m,k)
   }
 }
 let seed=608
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const rect=(q,col,x=0,y=0,w=256,h=256)=>{q.fillStyle=col;q.fillRect(x,y,w,h)}
 const dot=(q,x,y,r,col)=>{q.fillStyle=col;q.beginPath();q.arc(x,y,r,0,Math.PI*2);q.fill()}
 function type(q,str,x,y,w,h,col,weight=800){
   q.save()
   q.font=weight+' 60px Manrope, Arial, sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillStyle=col
   q.translate(x,y);q.scale(w/q.measureText(str).width,h/45);q.fillText(str,0,0);q.restore()
 }
 function gradient(q,arr,len=256){
   const g=q.createLinearGradient(0,0,0,len)
   arr.forEach((col,i)=>g.addColorStop(i/(arr.length-1),col))
   return g
 }
 const clay=tile(q=>{
   rect(q,'#a59c8c')
   for(let row=0;row<40;row++)for(let i=-1;i<16;i++){
     const x=i*16+8*(row%2),y=row*6.4
     rect(q,['#c4bba8','#c9bfae','#cdc2ae','#beb6a5','#c8bead','#bdb6a1','#c2b8a7'][Math.floor(rand()*7)],x,y,15.34,5.85)
     rect(q,'#604d3c32',x,y,15,.62)
   }
   for(let i=0;i<1800;i++)rect(q,i%3?'#fff1c525':'#38272a26',rand()*256,rand()*256,rand()*2+.28,1)
   rect(q,gradient(q,['#28191258','#572c1000','#54270900','#19191834']))
 })
 const windows=tile(q=>{
   rect(q,gradient(q,['#223339','#425d67','#89a7b3','#415452','#212b2e']))
   for(let i=0;i<232;i+=7)rect(q,'#edeca42d',0,i,256,2)
   for(let i=0;i<7;i++)rect(q,'#fff0b715',rand()*256,0,rand()*38,256)
   for(let x of [0,125,249])rect(q,dark,x,0,7,256)
   for(let y of [0,70,249])rect(q,dark,0,y,256,7)
   rect(q,'#eec68d66',8,11,92,5);rect(q,'#eff7ff31',137,20,81,4)
 })
 const door=tile(q=>{
   rect(q,'#32393c')
   for(let i=0;i<8;i++){
     const y=32*i
     rect(q,'#7e161e',0,y,256,31)
     for(let x=4;x<250;x+=62){
       if(i>=3&&i<5){
         rect(q,'#d54f42',x,y+3,59,27);rect(q,rubber,x+1,y+4,57,25)
         rect(q,['#557282','#385366','#273638'][i-3],x+3,y+6,53,21)
         rect(q,'#bfd3d54f',x+3,y+6,53,4)
         rect(q,'#bbccb53d',x+10,y+6,5,21)
       }else{
         rect(q,'#bd332a',x,y+2,59,29);rect(q,'#9a2624',x+3,y+5,53,21)
         rect(q,'#d34e40',x+4,y+23,52,2)
       }
     }
   }
 })
 const placard=tile(q=>{
   rect(q,'#2f3334');rect(q,maroon,0,0,256,136)
   rect(q,'#5b191a',6,6,244,124);rect(q,'#e3bd78',12,11,232,2);rect(q,'#e3bd78',12,119,232,2)
   type(q,'SPRINGFIELD FIRE',128,34,214,20,pale)
   type(q,'STATION 2',128,80,220,45,white)
   type(q,'608 W COMMERCIAL',128,159,230,21,pale)
   rect(q,'#c8bfac',0,182,256,74)
   for(const [t,w,h,y] of [['SPRINGFIELD FIRE',209,18,201],['STATION 2',195,31,234]]){
     type(q,t,129,y+1.5,w,h,'#675148')
     type(q,t,128,y,w,h,'#861c22',900)
   }
 })
 const insignia=tile(q=>{
   rect(q,'#f4e3c3');rect(q,maroon,5,5,246,246)
   q.save();q.translate(128,128)
   for(let j=0;j<4;j++){
     q.rotate(half);q.beginPath();q.moveTo(-36,0);q.lineTo(-32,-56);q.lineTo(-61,-95);q.quadraticCurveTo(0,-129,61,-95)
     q.lineTo(32,-56);q.lineTo(36,0);q.closePath();q.fillStyle='#f2cd85';q.fill()
   }
   q.restore();dot(q,128,128,68,'#471f1e');dot(q,128,128,61,'#ac2724')
   type(q,'SFD',128,42,60,23,maroon);type(q,'2',128,127,77,92,white)
   type(q,'FIRE',128,211,70,20,maroon)
 })
 const cab=tile(q=>{
   rect(q,red)
   for(let x of [8,132]){
     rect(q,rubber,x,7,116,112);rect(q,gradient(q,['#203240','#43545a','#7a9293','#36474f'],111),x+4,11,108,103)
     rect(q,'#eef7f13e',x+18,11,14,103)
     q.beginPath();q.moveTo(x+8,99);q.lineTo(x+85,83);q.moveTo(x+101,114);q.lineTo(x+66,87);q.lineWidth=3;q.strokeStyle=rubber;q.stroke()
   }
   rect(q,pale,0,184,256,18)
   for(let x of [3,211]){
     rect(q,'#cbd6d4',x,151,42,94);rect(q,'#4e4644',x+2,154,38,85)
     for(let i=0;i<4;i++)rect(q,['#ffae37','#e43c28','#fff7d4','#fff5d5'][i],x+5,157+21*i,32,16)
   }
   rect(q,chrome,49,130,158,123);rect(q,rubber,54,134,148,111)
   for(let i=0;i<12;i++)rect(q,'#adb7b4',54,138+i*9,148,3)
   for(let i=0;i<10;i++)rect(q,'#8a958e',58+i*15,136,1.5,108)
   rect(q,'#a71e20',99,169,58,39);type(q,'SFD',128,189,49,21,pale)
 })
 const rescue=tile(q=>{
   rect(q,'#871c18')
   type(q,'TOWER 2',128,32,232,43,white)
   rect(q,red,0,67,256,101);type(q,'2',45,114,65,80,white)
   type(q,'ENGINE 2',173,112,147,44,white)
   rect(q,grey,0,169,256,87)
   for(let i=0;i<16;i++)rect(q,i%2?steel:chrome,0,174+5*i,256,2)
   rect(q,'#36393b',105,233,48,12);rect(q,white,108,235,42,3)
 })
 // Perimeter, rear court, apron, public walk and apparatus guide strips.
 // South lot at the edge of the studio block. Parking and the small
 // timber stair frame leave the east access clear to North Main.
 ground(.71,-16.491,49.18,16.723,white,.017,asphalt)
 ground(-11.028,-11.248,22.296,6.239,'#cec2ad',.028,concrete)
 ground(-11.96,-23.91,24.57,7.17,'#bbb7aa',.021,concrete)
 ground(-24.33,-20.14,7.203,6.72,white,.023,asphalt)
 ground(7.74,-25.836,35.06,1.958,'#8a9557',.015)
 ground(9.18,-24.862,32.494,.351,'#bfb7ac',.059)
 for(let i=0;i<9;i++)ground(-.74+i*2.791,-14.85,.087,5.755,'#d5c8aa',.039)
 for(let i=0;i<8;i++)b(.674+i*2.791,.119,-12.804,1.91,.197,.195,'#918576')
 // Raised diamond-pattern mesh and curb. Both sides use the same cutout.
 const fence=tile(q=>{
  q.beginPath()
  for(let i=-1;i<=15;i++){
   q.moveTo(i*32-256,0);q.lineTo(i*32,256)
   q.moveTo(i*32,0);q.lineTo(i*32-256,256)
  }
  q.strokeStyle='#565e5a';q.lineWidth=2.8;q.stroke()
  q.strokeStyle='#90918d';q.lineWidth=1.21;q.stroke()
 })
 for(let i=0;i<=10;i++){
   const x=-8.99+i*3.31
   pole(x,-25.421,.047,1.428,grey)
   pole(x,-25.421,.057,.09,steel,1.385)
   if(i===10||i===4)continue
   for(let j of sides)face(x+1.655,.721,-25.421+j*.007,3.312,1.263,fence,j<0?Math.PI:0)
   b(x+1.655,1.354,-25.421,3.312,.065,.075,steel)
 }
 // Small gate, warning post and cross braces.
 for(let i=0;i<4;i++){
   const x=9.441+i*.728
   b(x,.299,-25.409,.17,.541,.174,'#ac4931')
   b(x,.562,-25.409,.18,.069,.181,white)
 }
 const lumber='#8a745d',edgeWood='#bca588'
 for(let j of sides){
   const v=-19.827+j*1.107
   for(let i=0;i<=3;i++)b(-21.254+i*1.174,.755,v,.128,1.47,.136,lumber)
   b(-19.508,1.449,v,3.652,.141,.16,edgeWood)
   b(-19.5,.234,v,3.682,.157,.15,lumber)
   b(-20.442,.87,v,2.577,.157,.147,lumber)
   for(let i of sides){
    shape(...pt(-19.53+i*1.055,.921,v),slab,1.843,.111,.102,lumber,0,-A,i*.655)
   }
   shape(...pt(-18.348,1.467,v),slab,3.665,.155,.152,edgeWood,0,-A,-.68)
   shape(...pt(-18.348,.921,v),slab,2.809,.198,.124,lumber,0,-A,-.68)
   b(-19.848,1.296,v,.154,2.559,.164,lumber)
 }
 for(let i=0;i<7;i++)b(-17.149-i*.356,.168+i*.234,-19.827,.394,.092,2.173,edgeWood)
 b(-20.631,1.538,-19.827,1.44,.142,2.231,lumber)
 b(-20.604,2.546,-19.827,1.451,.139,2.296,edgeWood)
 for(let j of sides)b(-21.25,1.983,-19.827+1.107*j,.144,1.18,.14,lumber)
 // The reverse of the octagonal sign is visible from the house.
 const stopColor=tile(q=>{rect(q,red);type(q,'STOP',128,130,217,62,white)})
 const signPlate=new THREE.CylinderGeometry(1,1,1,8,1)
 pole(-23.147,-22.897,.052,3.12,grey)
 for(const [z,w,c] of [[-22.897,.488,steel],[-22.874,.456,red]]){
   shape(...pt(-23.147,2.845,z),signPlate,w,.037,w,c,half,Math.PI/8,0)
 }
 face(-23.147,2.846,-22.838,.676,.216,stopColor,0,[3,81,253,177])
 signPlate.dispose()
 ground(10.15,19.4,19.7,21.4,'#789653',.016)
 ground(3.25,19.8,2.41,21.9,'#d5ccba',.034,concrete)
 ground(-11,20.28,24.71,22.75,'#c8bdb1',.05,concrete)
 ground(22.65,14.2,5.41,30.6,white,.02,asphalt)
 const bays=[-19.33,-13.8,-8.27,-2.74]
 for(const x of bays){
   for(let j of sides)ground(x+1.01*j,20.2,.32,21.8,'#bbb2a6',.055,concrete)
   ground(x,20.4,.10,21.9,pale,.066)
 }
 // Four recessed apparatus bays, deep ribbed sheet-metal fascia, square piers.
 const charcoal='#464544', rim='#383939'
 b(-11,2.57,.13,22.82,5.14,16.55,'#69615a')
 b(-11,5.49,.49,23.31,1.415,18.53,charcoal)
 b(-11,6.228,.49,23.45,.106,18.61,rim)
 b(-11,4.789,.49,23.35,.088,18.64,rim)
 b(-11,6.314,.49,23.01,.088,18.28,grey)
 for(let i=0;i<=70;i++)b(-22.538+i*.33,5.512,9.786,.029,1.374,.073,rim)
 for(let side of sides){
   for(let j=0;j<4;j++)face(-11+side*11.43,2.42,-5.985+j*4.24,4.25,4.79,clay,-side*half)
 }
 for(let j=0;j<5;j++){
   const x=-22.095+j*5.53
   b(x,2.44,8.842,.903,4.81,1.007,white,clay)
   b(x,.365,8.86,.924,.708,1.035,'#a19783')
   b(x,3.85,9.399,.335,.376,.17,dark)
   b(x,3.802,9.492,.25,.256,.061,'#ffecb6')
   for(let side of sides){
     pole(x+side*.287,9.635,.094,.996,'#f7b82b',.057)
     pole(x+side*.287,9.635,.098,.091,pale,.81)
   }
 }
 for(const x of bays){
   b(x,2.36,8.62,4.68,4.681,.26,'#171c1d')
   b(x,4.617,9.116,4.646,.329,.451,ash)
   for(let k of sides)b(x+2.26*k,2.27,8.98,.135,4.41,.34,'#b3b1a8')
   if(x!==bays[0])face(x,2.28,8.87,4.42,4.41,door)
   else{
     // Engine 2 sits just inside the first bay beneath the rolling door.
     b(x,4.236,8.93,4.48,.377,.18,red)
     face(x,4.236,9.03,4.47,.377,door,0,[3,219,253,247])
     b(x,3.811,8.81,1.77,.074,.06,'#e3e5cc')
     for(let side of sides){
       b(x+1.98*side,1.29,8.818,.412,2.43,.11,'#69422b')
       for(let y of [1,1.178,2.21])b(x+1.98*side,y,8.884,.35,.06,.045,'#caad4b')
     }
   }
 }
 // The shorter wing steps back on its west and south sides.
 b(8.68,2.02,-.62,16.97,4.04,18.744,white,clay)
 b(10.51,1.913,-9.22,21.57,3.818,2.96,white,clay)
 b(19.55,1.984,-4.74,5.14,3.962,10.83,white,clay)
 b(19.55,3.934,-4.74,5.48,.641,11.41,charcoal)
 b(8.68,3.893,-.62,17.95,.836,19.81,charcoal)
 b(8.68,4.349,-.62,18.07,.102,19.95,rim)
 b(8.68,3.501,-.62,18.08,.079,19.982,rim)
 for(let i=0;i<=50;i++)b(-.096+i*.349,3.91,9.316,.029,.799,.073,rim)
 for(let k=0;k<4;k++)face(2.336+k*4.242,1.751,8.779,4.25,3.488,clay)
 b(8.68,.321,8.81,16.97,.616,.221,'#aba28f')
 b(.51,3.728,7.116,1.34,7.45,1.51,white,clay)
 b(.51,7.502,7.116,1.476,.219,1.678,rim)
 b(.51,7.658,7.116,1.197,.132,1.41,dark)
 for(let i=0;i<2;i++){
   const x=6.567+i*3.572
   b(x,1.99,8.868,3.231,1.57,.237,rim)
   face(x,1.99,8.994,3.134,1.473,windows)
   b(x,1.208,9.012,3.448,.105,.407,ash)
 }
 b(3.21,1.442,8.956,2.46,2.84,.259,dark)
 face(3.21,1.49,9.116,2.352,2.686,windows)
 b(3.215,1.341,9.148,.11,2.506,.087,charcoal)
 b(3.37,1.168,9.197,.062,.514,.075,chrome)
 ground(3.25,9.634,3.224,2.78,ash,.074,concrete)
 face(14.44,2.503,8.84,4.311,1.348,placard,0,[3,185,253,252])
 face(1.098,2.954,8.89,.892,.892,insignia)
 const bush=new THREE.DodecahedronGeometry(1)
 for(let i=0;i<11;i++){
    const p=pt(5.51+i*1.044,.526,10.106)
    shape(...p,bush,.732,.534+rand()*.12,.619,['#2c5129','#416037','#385336'][i%3],.03,i*.67,.1)
 }
 bush.dispose()
 // From North Main the rear is the visible elevation. The apparatus
 // openings have pale overhead doors and two rows of dark glazed lights.
 const blockwork=tile(q=>{
  rect(q,'#857d70')
  for(let row=0;row<22;row++)for(let i=-1;i<=10;i++){
   const x=24*i+12*(row%2),y=row*11.7
   rect(q,['#c2b6a5','#b9afa0','#cdbeab','#c8bcab'][Math.floor(rand()*4)],x,y+.55,23.25,11.12)
   for(let k=1;k<22;k+=2.8)rect(q,'#68524037',x+k,y+.64,.88,10.99)
  }
  rect(q,gradient(q,['#2c211a59','#38180800','#28190e00','#2f211425']))
 })
 const tanDoor=tile(q=>{
  rect(q,'#7f6e5c')
  for(let row=0;row<9;row++){
   rect(q,row%2?'#dcbf96':'#dfc49c',1,row*28.45,254,27.8)
   rect(q,'#f4daae',1,row*28.45+1,254,1.1)
   rect(q,'#ab9070',1,row*28.45+27,254,1.04)
  }
  function light(x,y,w,h,r,col){
   q.fillStyle=col;q.beginPath();q.moveTo(x+r,y)
   q.lineTo(x+w-r,y);q.quadraticCurveTo(x+w,y,x+w,y+r)
   q.lineTo(x+w,y+h-r);q.quadraticCurveTo(x+w,y+h,x+w-r,y+h)
   q.lineTo(x+r,y+h);q.quadraticCurveTo(x,y+h,x,y+h-r)
   q.lineTo(x,y+r);q.quadraticCurveTo(x,y,x+r,y);q.fill()
  }
  for(let i=0;i<4;i++)for(let j=0;j<2;j++){
   const x=12+i*60,y=89+29*j
   light(x,y,51,21,8,'#514538');light(x+1,y+1,49,19,8,'#2d2c2d')
   light(x+3,y+2,45,16,6,j?'#4b575c':'#718089')
   light(x+5,y+3,39,7,4,'#ebf5ec4a')
   rect(q,'#f6f6ea3d',x+6,y+4,4,11)
  }
  rect(q,gradient(q,['#2118137d','#28170c00','#28170c00','#28170c00','#140e1235']))
 })
 const stone='#bbb09e',lid='#464744'
 for(let i=0;i<5;i++){
  const x=-22.095+i*5.53
  b(x,3.136,-8.604,.878,6.125,.703,white,blockwork)
  for(let j of sides)b(x+j*.344,3.134,-8.97,.12,6.109,.095,stone)
  b(x,3.098,-9.017,.542,6.021,.072,'#938676')
  b(x,4.356,-9.13,.345,.274,.198,dark)
  b(x,4.34,-9.244,.269,.184,.057,'#fff2d0')
  b(x,4.511,-9.163,.407,.054,.257,steel)
 }
 for(let x of bays){
  b(x,5.36,-8.727,4.77,1.58,.549,white,blockwork)
  b(x,4.58,-8.68,4.774,.125,.65,'#776b5c')
  for(let j of sides)b(x+j*2.268,2.293,-8.596,.145,4.49,.614,'#aa9681')
  b(x,.087,-8.538,4.641,.119,.723,stone)
  b(x,.139,-8.245,4.618,.066,.067,dark)
  face(x,2.343,-8.227,4.484,4.456,tanDoor,Math.PI)
 }
 b(-11,6.201,-8.906,23.44,.132,.42,grey)
 b(-11,6.256,-9.116,23.47,.062,.077,steel)
 // The raised utility core stands above the low west return. Its crown
 // has dark louvers, narrow flashing and caps on the exhaust outlets.
 const tx=2.757,tz=-4.01
 b(tx,7.07,tz,4.39,6.12,4.592,white,blockwork)
 b(tx,10.18,tz,4.714,.253,4.892,lid)
 b(tx,10.784,tz,4.583,1.051,4.787,grey)
 for(let i=0;i<5;i++)b(tx,10.391+.201*i,tz,4.647,.093,4.869,'#2f3437')
 for(let j of sides)for(let i=-3;i<=3;i++){
   b(tx+i*.632,10.753,tz+2.442*j,.071,1.108,.101,steel)
   b(tx+2.361*j,10.753,tz+i*.683,.093,1.108,.072,steel)
 }
 b(tx,11.351,tz,4.884,.166,5.064,rim)
 b(tx,11.448,tz,4.679,.057,4.859,'#9c998d')
 for(let j of sides){
  pole(tx+j*1.36,tz,.177,.71,steel,11.471)
  pole(tx+j*1.36,tz,.227,.124,lid,12.146)
 }
 // Service wing, masonry joints, entry and low trim.
 b(10.621,3.824,-10.724,21.9,.161,.52,grey)
 b(10.621,3.694,-10.992,21.895,.17,.052,steel)
 for(let i=0;i<5;i++){
   const u=2+4.23*i
   face(u,1.84,-10.733,4.26,3.617,clay,Math.PI)
   b(u-2.067,1.848,-10.805,.112,3.633,.153,'#978d80')
   b(u,3.254,-10.851,.267,.19,.147,grey)
   b(u,3.241,-10.938,.22,.114,.037,pale)
 }
 b(6.41,1.373,-10.813,2.288,2.648,.173,rim)
 face(6.41,1.366,-10.908,2.155,2.503,windows,Math.PI)
 b(6.41,2.844,-11.396,3.053,.172,1.47,grey)
 b(6.41,1.36,-10.933,.093,2.602,.09,steel)
 b(6.41,.095,-11.461,3.771,.131,1.639,ash)
 for(let i=0;i<3;i++)b(12.96+i*.474,.756,-10.982,.278,.741,.342,steel)
 // The split roof sits on two separate levels. Low parapets, drain caps,
 // raised ducts and the dark fan grilles stay readable from the drone.
 const rooftop=tile(q=>{
  rect(q,'#a6a399')
  for(let i=0;i<6200;i++)rect(q,i%2?'#4a3d2e2b':'#ede8d634',rand()*256,rand()*256,rand()*2+1,.86)
  for(let i=0;i<9;i++)rect(q,'#50494148',i*32,0,1,256)
  for(let i=0;i<4;i++)rect(q,'#ccc5b764',0,63*i,256,.74)
 })
 const grille=tile(q=>{
  rect(q,'#abaca4')
  dot(q,128,128,113,'#878981');dot(q,128,128,107,'#353e42')
  for(let r=99;r>=12;r-=13){
   q.beginPath();q.arc(128,128,r,0,Math.PI*2);q.strokeStyle='#89938c';q.lineWidth=4;q.stroke()
  }
  for(let i=0;i<10;i++){
   const a=i*Math.PI/5
   q.beginPath();q.moveTo(128,128);q.lineTo(128+107*cos(a),128+107*sin(a))
   q.strokeStyle='#949d94';q.lineWidth=3;q.stroke()
  }
  dot(q,128,128,20,'#969a95')
 })
 for(let [x,z,y,w,d] of [[-11,.49,6.362,23.01,18.28],[8.68,-.62,4.412,17.92,19.81],[19.94,-4.74,4.273,4.56,10.93]]){
  ground(x,z,w,d,white,y,rooftop)
  for(let j of sides){
   b(x+j*(w*.5-.074),y+.068,z,.149,.171,d,rim)
   b(x,y+.068,z+j*(d*.5-.074),w,.171,.149,rim)
   pole(x+j*w*.372,z+d*.353,.153,.588,grey,y)
   pole(x+j*w*.372,z+d*.353,.223,.097,steel,y+.558)
  }
 }
 for(let x of [-16.82,-12.17,7.61,11.17]){
  const y=x<0?6.369:4.421
  b(x,y+.119,-3.13,2.791,.232,2.452,lid)
  b(x,y+.53,-3.13,2.48,.68,2.28,'#a7a89d')
  b(x,y+.88,-3.13,2.59,.079,2.41,steel)
  ground(x,-3.13,2.081,2.081,white,y+.932,grille)
  for(let j of sides)for(let h=0;h<5;h++)b(x,y+.33+h*.086,-3.13+j*1.154,1.77,.043,.036,grey)
  b(x,y+.239,-.869,.68,.414,2.26,'#a8a79f')
  b(x,y+.416,.232,.83,.358,.702,steel)
 }
 for(let i=0;i<4;i++){
   const x=-18+i*4.65
   b(x,6.487,4.13,2.959,.228,1.939,grey)
   b(x,6.639,4.13,2.826,.106,1.772,'#648087')
   for(let j of sides)b(x+j*.478,6.704,4.13,.087,.046,1.828,steel)
 }
 // Double sided street monument and adjacent hydrant.
 const sx=10.53,sz=23.52
 b(sx,.354,sz,5.04,.71,.892,white,clay)
 b(sx,.721,sz,5.22,.124,1.07,ash)
 b(sx,1.743,sz,4.62,1.999,.6,dark)
 b(sx,2.778,sz,4.79,.114,.719,ash)
 for(let j of sides){
   face(sx,1.984,sz+j*.315,4.501,1.385,placard,j>0?0:Math.PI,[3,3,253,132])
   face(sx,.989,sz+j*.314,4.501,.48,placard,j>0?0:Math.PI,[3,136,253,178])
 }
 const hx=5.29,hz=27.1
 pole(hx,hz,.17,.749,red);pole(hx,hz,.223,.113,bright,.722);pole(hx,hz,.14,.12,red,.824)
 b(hx,.52,hz,.64,.203,.198,red)
 for(let j of sides)b(hx+.32*j,.52,hz,.07,.23,.228,steel)
 // The cloth shares the city's gusts, rooted at the staff.
 const fx=14.11,fz=19.73
 pole(fx,fz,.23,.62,ash);pole(fx,fz,.063,9.03,chrome)
 pole(fx,fz,.104,.163,'#d2ad54',9.008)
 breeze.banner(...pt(fx,8.8,fz),2.31,1.26)
 // Engine 2 peeks through the first bay. Tower 2 is parked on the apron.
 // Both use the same cab paint and light cluster. The tower gets a full
 // tandem-axle chassis, outriggers, basket, pump panel and nested ladder.
 function apparatus(x,z,angle,tower){
   const c=cos(angle),s=sin(angle)
   const loc=(a,h,d)=>[x+a*c-d*s,h+.058,z+a*s+d*c]
   const block=(u,y,v,w,h,d,col)=>b(...loc(u,y,v),w,h,d,col,0,angle)
   const print=(u,y,v,w,h,id,cut,rot=0)=>face(...loc(u,y,v),w,h,id,angle+rot,cut)
   const l=tower?3.07:1.785
   ground(x-s*l*.5,z+c*l*.5,2.82,l+.21,'#524c47',.063,0,angle)
   block(0,1.709,l*.5,2.49,2.415,l,red)
   block(0,1.095,l*.5,2.509,.17,l,pale)
   block(0,.493,l*.5,2.493,.098,l,chrome)
   block(0,2.925,l*.5,2.526,.108,l+.056,'#d53a33')
   block(0,3.046,l-.319,2.145,.129,.33,rubber)
   print(0,1.738,l+.015,2.477,2.278,cab)
   block(0,.463,l+.112,2.606,.329,.342,chrome)
   block(0,.635,l+.12,2.627,.05,.355,dark)
   block(0,.46,l+.301,1.084,.305,.04,red)
   print(0,.46,l+.332,.976,.255,rescue,tower?[4,4,252,61]:[94,78,254,148])
   for(let j of sides){
     block(j*.791,3.139,l-.319,.527,.143,.286,'#e12b1d')
     block(j*.337,3.139,l-.319,.369,.136,.286,white)
     block(j*1.327,2.38,l-.123,.274,.066,.049,dark)
     block(j*1.443,2.196,l-.123,.127,.426,.203,steel)
     block(j*1.444,2.194,l-.137,.132,.378,.163,dark)
     print(j*1.262,2.283,l-.719,1.034,.981,windows,null,-j*half)
     if(!tower){
       block(j*1.059,.286,l-.323,.365,.549,.577,rubber)
       continue
     }
     print(j*1.264,2.286,.627,.853,.901,windows,null,-j*half)
     print(j*1.268,1.485,.682,.58,.58,rescue,[7,72,86,157],-j*half)
     block(j*1.27,1.674,l-1.194,.042,.066,.231,chrome)
   }
   if(!tower)return
   const shadow=loc(0,0,-4.9)
   ground(shadow[0],shadow[2],2.856,9.81,'#534e48',.065,0,angle)
   block(0,.751,-4.87,2.38,.61,9.87,dark)
   block(0,1.477,-4.842,2.495,1.385,9.667,red)
   block(0,1.188,-4.842,2.513,.131,9.68,pale)
   block(0,2.211,-4.842,2.586,.114,9.856,steel)
   for(let j of sides){
     for(let u of [-.905,-2.626,-7.195,-8.836]){
       print(j*1.269,1.694,u,1.49,.816,rescue,[2,171,253,254],-j*half)
     }
     for(let k of [-3.7,-9.41]){
       block(j*1.317,1.087,k,.201,1.494,.266,steel)
       block(j*1.315,.311,k,.31,.099,.489,rubber)
       block(j*1.337,1.083,k,.203,.66,.189,bright)
     }
     block(j*1.26,1.705,-4.94,.084,.843,1.968,grey)
     for(let k=0;k<5;k++){
       const u=-5.66+k*.356
       block(j*1.318,1.831,u,.084,.179,.181,k%2?bright:pale)
       block(j*1.339,1.504,u,.091,.168,.204,k%2?red:chrome)
     }
     block(j*1.232,1.24,-5.066,.257,.092,2.23,chrome)
     for(let v of [1.746,-5.694,-4.272]){
       const p=pt(...loc(1.159*j,.563,v)),geom=wheel
       for(let [r,d,col,off] of [[.563,.32,rubber,0],[.35,.1,chrome,.134],[.238,.097,grey,.153],[.146,.087,steel,.201]]){
         shape(p[0]+(C*c-S*s)*off*j,p[1],p[2]+(S*c+C*s)*off*j,geom,r,d,r,col,0,-A-angle,half)
       }
     }
   }
   const r=pt(...loc(0,2.372,-1.694))
   post(...r,.937,.247,steel)
   block(0,2.558,-1.656,1.646,.539,1.729,red)
   // Telescoping ladder and open lattice handrails.
   block(0,2.649,-5.262,1.32,.275,8.155,chrome)
   for(let j of sides){
     block(j*.69,3.258,-5.278,.091,.098,8.219,steel)
     for(let i=0;i<14;i++){
       const u=-1.448-i*.574
       shape(...pt(...loc(j*.694,3.039,u)),slab,.062,.689,.055,steel,(i%2?1:-1)*.85,-A-angle,0)
     }
     block(j*.741,3.029,-5.634,.091,.548,4.12,red)
     print(j*.794,3.029,-5.634,3.907,.43,rescue,[2,3,254,62],-j*half)
     block(j*.914,2.722,-9.236,.118,1.379,1.076,steel)
   }
   for(let i=0;i<20;i++)block(0,2.839,-1.69-i*.379,1.38,.064,.09,steel)
   block(0,2.831,-9.353,1.94,.777,1.264,chrome)
   block(0,3.265,-9.824,1.937,.174,.239,red)
 }
 // Short cylinders reuse one indexed mesh for all six tires.
 const wheel=new THREE.CylinderGeometry(1,1,1,12,1)
 apparatus(bays[0],8.962,0,false)
 apparatus(-13.7,21.249,-.21,true)
 // A pickup, two passenger cars and two dark utility vehicles, with
 // open sightlines between them to the bays and the raised stairway.
 const gradientGlass=tile(q=>{
  rect(q,gradient(q,['#26343b','#92a4a8','#567784','#354752']))
  rect(q,'#fff2',165,27,38,176)
  rect(q,dark,0,228,256,23)
 })
 function parked(x,z,c,kind){
  const pickup=kind===2,jeep=kind===1
  const h=pickup?1.79:jeep?1.85:1.423,w=jeep?1.87:1.914,L=pickup?5.19:jeep?4.42:4.53
  const u=(a,y,v,W,H,D,C)=>b(x+a,y+.033,z+v,W,H,D,C)
  const r=jeep?.384:pickup?.371:.335
  ground(x,z,w+.195,L+.267,'#3c3b3a',.045)
  u(0,.601,0,w,.605,L,c)
  u(0,.332,0,w-.026,.145,L+.128,dark)
  for(const side of sides){
   u(0,.457,side*L*.5,w+.048,.171,.178,pickup?steel:grey)
   u(0,.648,side*(L*.5+.038),.481,.144,.033,'#c2cfce')
   for(const i of sides){
    u(i*w*.367,.736,side*(L*.5+.021),.364,.197,.081,side>0?'#f2eee2':'#b32126')
    u(i*w*.464,.876,side*1.391,.212,.126,.971,c)
    const t=pt(x+i*w*.454,r+.039,z+side*(L*.5-.782))
    shape(...t,wheel,r,.214,r,rubber,0,-A,half)
    shape(t[0]+C*i*.112,t[1],t[2]+S*i*.112,wheel,r*.636,.075,r*.636,jeep?grey:steel,0,-A,half)
   }
  }
  const rear=pickup?-.246:jeep?-2.18:-1.33,front=jeep?1.081:1.323
  const start=rear+(jeep?0:pickup?.045:.456),end=front-(jeep?0:.416)
  const mid=(start+end)*.5
  u(0,(h+.902)*.5,mid,w-.181,h-.902,end-start,'#2f4048')
  u(0,h,mid,w-.123,.094,end-start+.09,c)
  for(const i of sides){
   for(const v of [start,mid,end])u(i*(w*.5-.092),(h+.885)*.5,v,.126,h-.817,.114,c)
   u(i*w*.542,1.117,end-.148,.267,.191,.233,c)
   u(i*.952,.737,.374,.093,.049,.211,steel)
   u(i*.95,.434,0,.089,.084,1.827,rubber)
   const F=i<0?rear:front
   if(!jeep){
    const leading=i>0,a=leading?.416:pickup?.045:.456
    const roof=F-i*a,base=F+i*.18
    const tex=gradientGlass
    const seg=(j,y,v)=>pt(x+j*.851,y,z+v)
    // Canted windshield bonded to a narrower roof opening.
    const l=seg(-i,.944,base),r=seg(i,.944,base),p=seg(i,h+.038,roof),q=seg(-i,h+.038,roof)
    quad(batch(l[0],l[2]),[...l,...r,...p,...q],[-S*i*.86,.508,C*i*.86],white,tex)
   }
  }
  if(pickup){
   u(0,.91,-1.416,w-.301,.124,2.12,dark)
   for(let i of sides)u(i*.88,1.017,-1.417,.151,.318,2.327,c)
   u(0,1.029,-2.528,w,.271,.123,c)
  }
  if(jeep){
   for(let i of sides){
    const u0=.429*i
    u(u0,1.237,-2.202,.813,.55,.057,'#344954')
    u(.763*i,.886,-2.255,.182,.313,.124,'#9f241d')
    u(i*.832,1.103,1.056,.072,.429,.093,grey)
    u(i*.901,1.22,-1.498,.077,.665,.091,c)
    u(i*.908,1.785,-.48,.091,.083,3.185,dark)
    for(let j of sides)u(i*.926,.714,j*1.447,.25,.158,.892,grey)
   }
   u(0,1.765,-2.24,.46,.075,.095,'#ae291e')
   const point=pt(x,1.046,z-L*.5-.158)
   shape(...point,wheel,.406,.221,.406,rubber,half,0,0)
   shape(...pt(x,1.046,z-L*.5-.276),wheel,.233,.054,.233,grey,half,0,0)
   for(let i of sides)u(i*.67,h+.087,mid,.078,.091,end-start-.21,grey)
  }
 }
 parked(17.394,-15.476,'#ece8e0',2)
 parked(11.815,-15.338,'#474b4e',0)
 parked(9.025,-15.467,'#354d71',0)
 parked(-3.276,-14.51,'#31373b',1)
 parked(-8.078,-14.543,'#454545',1)
 wheel.dispose()
}
