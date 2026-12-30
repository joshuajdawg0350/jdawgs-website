'use strict'
// North Grant Avenue cuts through two parallel tracks between Commercial
// and Chase. Keep the road and sidewalks at their surveyed ground level.
function GrantBridge({box,quad,batch,tile,asphalt=0}){
 const station=grantStation
 const X=-517.8,Z=-2343.05,A=-.081,C=Math.cos(A),S=Math.sin(A)
 const pt=(x,y,z)=>[X+x*C-z*S,y,Z+x*S+z*C]
 const b=(x,y,z,w,h,d,c,t=0,ang=0)=>box(...pt(x,y,z),w,h,d,c,A+ang,t,t)
 const road=z=>.105-.1234*z
 const sides=[-1,1],white='#ffffff',iron='#414749',rust='#684736',chrome='#b6bcbb'
 // Quad vertices and normals are local to the tracks. Reverse the order
 // for opposite sides of the span so that the city mesh stays one-sided.
 function face(a,b,c,d,n,col,image=0,flip=false){
  const [x,y,z]=n,u=pt(...a),v=pt(...b),w=pt(...c),t=pt(...d)
  const bin=batch((u[0]+w[0])*.5,(u[2]+w[2])*.5)
  quad(bin,flip?[...v,...u,...t,...w]:[...u,...v,...w,...t],[x*C-z*S,y,x*S+z*C],col,image)
  return bin
 }
 function down(x,y,z,w,d,c,t){
  const u=w/2,v=d/2
  face([x-u,y,z-v],[x+u,y,z-v],[x+u,y,z+v],[x-u,y,z+v],[0,-1,0],c,t)
 }
 // Local seed keeps the wear identical on every drive without advancing
 // the city's tree and storefront random stream.
 let seed=1913
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function rect(q,c,x=0,y=0,w=256,h=256){q.fillStyle=c;q.fillRect(x,y,w,h)}
 function flecks(q,colors,num,w,h){
  for(let i=0;i<num;i++)rect(q,colors[i%colors.length],rand()*256,rand()*256,.4+w*rand(),.4+h*rand())
 }
 const concrete=tile(q=>{
  const grad=q.createLinearGradient(0,0,0,256)
  grad.addColorStop(0,'#736f63');grad.addColorStop(.18,'#c0baac')
  grad.addColorStop(.75,'#aaa69b');grad.addColorStop(1,'#6a6a5c')
  rect(q,grad)
  for(let i=0;i<70;i++)rect(q,i%2?'#4534201a':'#111c2314',rand()*256,0,1+rand()*9,15+rand()*rand()*154)
  for(let i of [1,128,253]){
   rect(q,'#534d475a',i,0,1.6,256);rect(q,'#fffaee70',i+1.7,0,1,256)
   rect(q,'#615c555a',0,i,256,1.6)
  }
  for(let x of [16,110,146,240])for(let y of [27,101,154,229]){
   rect(q,'#f3ede273',x-1,y,4,5);rect(q,'#736a5f',x-1,y-1,4,4)
  }
  flecks(q,['#34322e2d','#6257401a','#fffce535'],1200,2,2.5)
 })
 const girder=tile(q=>{
  const grad=q.createLinearGradient(0,0,0,256)
  grad.addColorStop(0,'#191f20');grad.addColorStop(.27,'#4a504e');grad.addColorStop(.81,'#535652');grad.addColorStop(1,'#292b2c')
  rect(q,grad)
  for(let i=0;i<68;i++)rect(q,'#ad562939',rand()*256,0,2+rand()*8,rand()*rand()*213)
  flecks(q,['#c8652b4d','#21181255','#be967133'],520,5,7)
  for(let y of [12,236])for(let x=9;x<256;x+=19){
   rect(q,'#171b1b',x,y+3,6,9);rect(q,'#979282',x,y,6,6)
  }
 })
 // Keep the four directional symbols in one cell. The face helper trims
 // the gutters and flips the geometry instead of mirroring the lettering.
 const symbols=tile(q=>{
   const black='#171b1d',amber='#f6bc28'
   rect(q,'#272a28')
   function path(pts,col,pen=0){
     q.beginPath()
     for(let i=0;i<pts.length;i+=2)q[i?'lineTo':'moveTo'](pts[i],pts[i+1])
     q.lineJoin='round';q.lineWidth=pen||1
     if(pen){q.strokeStyle=col;q.stroke()}
     else{q.closePath();q.fillStyle=col;q.fill()}
   }
   for(let x of [0,128]){
     rect(q,'#f7f6ec',x+6,6,116,116)
     rect(q,black,x+9,9,110,110)
     rect(q,'#f7f6ec',x+12,12,104,104)
   }
   path([82,83,82,61,78,50,63,39,43,39],black,13)
   path([50,17,24,39,50,61],black)
   q.fillStyle=black;q.textBaseline='middle';q.textAlign='center'
   q.font='900 26px Arial, sans-serif';q.fillText('ONLY',64,99,99)
   path([173,108,173,37],black,12);path([155,44,173,15,191,44],black)
   path([173,82,183,63,201,51,216,51],black,12);path([205,33,232,51,205,69],black)
   // Divided movement warning and vertically stacked black chevrons.
   q.clearRect(1,129,127,127)
   const dia=(d,c)=>path([65,192-d,65+d,192,65,192+d,65-d,192],c)
   dia(62,amber);dia(57,black);dia(54,amber)
   for(let i of sides){
     path([65,173,65+i*18,194],black,9)
     path([65+i*30,187,65+i*29,208,65+i*7,206],black)
   }
   rect(q,amber,135,132,114,120)
   for(let i=0;i<4;i++){
     const y=132+28*i
     path([136,y+16,192,y,248,y+16,248,y+29,192,y+14,136,y+29],black)
   }
 })
 const clearance=tile(q=>{
   const amber='#f7b735',black='#241f1a'
   function board(t,h,label,stretch){
     rect(q,amber,0,t,256,h);rect(q,black,4,t+4,248,h-8);rect(q,amber,7,t+8,242,h-16)
     q.save();q.translate(128,t+h*.514);q.scale(1,stretch)
     q.fillStyle=black;q.textAlign='center';q.textBaseline='middle'
     q.font='700 43px Manrope, Arial, sans-serif';q.fillText(label,0,0,227)
     q.restore()
   }
   board(0,112,'CLEARANCE  11 FT 6 IN',1.88)
   board(112,144,'13 FT 6 IN',2.38)
 })
 function panel(x,y,z,w,h,side,id,uv){
   const p=(i,j)=>[x+i*w*.5,y+j*h*.5,z]
   const bin=face(p(-1,-1),p(1,-1),p(1,1),p(-1,1),[0,0,side],white,id,side<0)
   const [l,t,r,f]=uv,u=id%16*256,v=(id>>4)*256
   const a=(u+l)/4096,c=(u+r)/4096,L=1-(v+f)/4096,H=1-(v+t)/4096
   bin.u.splice(bin.u.length-8,8,a,L,c,L,c,H,a,H)
 }
 const stones=q=>{
  rect(q,'#71675c');flecks(q,['#af9d82','#413b35','#a09788','#504943','#908775'],2600,7,6)
 }
 const ballast=tile(stones)
 const ties=tile(q=>{
  stones(q)
  for(let i=0;i<10;i++){
   const x=8+i*25.2
   rect(q,'#271f1b90',x+1,55,10,152);rect(q,i%3?'#46352c':'#564337',x,52,9,150)
   rect(q,'#a3967977',x,52,1.7,150)
   for(let y of [86,168])rect(q,'#211e1a',x-1,y-6,12,12)
  }
 })
 // On the bridge, the cap of each running rail is 5.20 m above the
 // street. Pick up the old ground rails at the ends of all six map lines.
 function strip(a,c,z1,z2,y1,y2,w,col,img=0){
  const L=c.x-a.x,H=y2-y1,t=Math.hypot(L,H)
  face([a.x,y1,z1+w],[c.x,y2,z2+w],[c.x,y2,z2-w],[a.x,y1,z1-w],[-H/t,L/t,0],col,img)
 }
 for(let s of sides){
  const stations=grantStations(s)
  for(let i=1;i<stations.length;i++){
   const a=stations[i-1],c=stations[i]
   strip(a,c,a.z,c.z,a.bed,c.bed,2.35,white,ties)
   for(let rail of sides){
    const f=a.z+rail*a.gauge,g=c.z+rail*c.gauge
    strip(a,c,f,g,a.y,c.y,.049,chrome)
    for(let j of sides){
     face([a.x,a.bed,f+j*.05],[c.x,c.bed,g+j*.05],[c.x,c.y,g+j*.05],[a.x,a.y,f+j*.05],[0,0,j],rust,0,j<0)
    }
   }
   if(Math.abs(a.x+c.x)<33){
    // Secondary guard rails prevent a derailed truck dropping off the span.
    for(let j of sides)b((a.x+c.x)/2,5.027,a.z+j*.47,7,.138,.091,'#7f6857')
   }
  }
 }
 // Embankment and masonry wing walls stop at the outside sidewalk, not
 // at the curb. The northwestern property is tight to the railway.
 for(let i of sides){
  const distances=[9,15,22,30,41,54,70,86,105,125,145,163,175,182,189,196,203,210,217,224,230]
  if(i<0)distances.reverse()
  for(let k=1;k<distances.length;k++){
   const a=station(i*distances[k-1],1),d=station(i*distances[k],1)
   const mid=q=>(q.z+station(q.x,-1).z)*.5
   strip(a,d,mid(a),mid(d),a.bed-.012,d.bed-.012,5.21,'#d0c8b6',ballast)
   for(let j of sides){
    const edge=q=>5.2+Math.min(1,Math.max(0,(Math.abs(q.x)-19)/16))*(q.x<0&&j<0?1:4.4)*(q.bed/4.955)
    const L=edge(a),R=edge(d),angled=L>5.21||R>5.21
    face([a.x,-.08,L*j+mid(a)],[d.x,-.08,R*j+mid(d)],[d.x,d.bed,5.2*j+mid(d)],[a.x,a.bed,5.2*j+mid(a)],
      [0,angled?.55:0,j*(angled?.835:1)],angled?'#a8a080':'#eee9e1',angled?ballast:concrete,j<0)
   }
  }
 }
 // The narrow west opening carries the southbound through lane. The
 // larger east opening serves the southbound turn and northbound traffic.
 // All piers and beam undersides follow Grant's skew across the tracks.
 const skew=Math.atan(.1234), skewLength=Math.hypot(1,.1234),split=-1.49
 const along=(u,y,z,w,h,d,c,t=0)=>b(road(z)+u,y,z,w,h,d*skewLength,c,t,skew)
 const high=4.135,low=3.545
 const openings=[[-8.20,-6.06,3.3],[-6.06,split,high],[split,6.06,low],[6.06,8.2,3.3]]
 function soffit(l,r,y,a,d,col,id=0){
   face([road(a)+l,y,a],[road(a)+r,y,a],[road(d)+r,y,d],[road(d)+l,y,d],[0,-1,0],col,id)
 }
 b(0,4.731,0,20,.346,10.398,'#504941')
 down(0,4.558,0,20,10.398,'#292d30')
 for(const [l,r,H] of openings){
   const u=(l+r)*.5,w=r-l
   const lid=H+.267
   along(u,(4.75+lid)*.5,0,w+.046,4.75-lid,10.331,'#443e36')
   soffit(l,r,lid,-5.2,5.2,'#352f28')
   for(let z=-4;z<=4;z+=2){
     b(road(z)+u,H+.176,z,w,.242,.162,'#342f2a')
     b(road(z)+u,H+.061,z,w,.077,.328,'#5a5953')
     down(road(z)+u,H+.023,z,w,.328,'#4c4a44')
   }
   for(let i=1;i<=Math.floor(w/1.58);i++){
     const off=l+w*i/(Math.floor(w/1.58)+1)
     along(off,lid-.056,0,.14,.128,10.2,iron)
     soffit(off-.073,off+.073,lid-.124,-5.1,5.1,'#282d30')
   }
   for(let j of sides){
     const z=5.253*j,x=road(z)+u,h=4.895-H
     b(x,H+h*.5,z,w+.012,h,.193,white,girder)
     for(let t=0;t<9;t++){
      const u=x+w*((t+.5)/9-.5)
      b(u,H+h*.49,z+j*.119,.104,h*.81,.107,rust)
      for(const r of [.27,.68])b(u,H+h*r,z+j*.186,.067,.067,.034,chrome)
     }
     b(x,H+.08,z,w+.055,.159,.451,'#888985')
     down(x,H,z,w+.055,.451,'#595752')
     b(x,H+.13,z+j*.239,w-.28,.07,.036,'#b8b7b1')
     for(let f of [.1,.42,.71,.91])b(road(z)+l+w*f,H+h*.50,z+j*.126,.064,h-.08,.112,'#544f44')
   }
 }
 for(let [u,H] of [[-3.53,high],[.28,low],[3.53,low]])for(let z of [-3,3]){
   along(u,H+.157,z,.389,.189,1.047,'#161b1d')
   soffit(u-.181,u+.181,H+.057,z-.495,z+.495,'#747670')
   soffit(u-.136,u+.136,H+.052,z-.446,z+.446,'#fff1c8')
 }
 // Narrow outer columns separate pedestrians from the traffic bays.
 for(let i of sides){
   const u=i*6.084
   along(u,2.397,0,.49,4.784,10.91,'#d8d6ce',concrete)
   along(u,4.66,0,.661,.287,11.15,'#bcb3a1')
   along(u,3.462,0,.704,.338,10.92,'#a09680')
   along(u,.345,0,.683,.682,11.03,'#acaa9f')
   for(let z of [-5.2,0,5.2])along(u,3.187,z,.602,.164,.52,'#cac3b2')
 }
 // Offset middle pier with whitewashed bases and a battered, tapered
 // yellow curb. The leading end is low and narrow at each approach.
 along(split,2.399,0,.861,4.799,10.863,'#e5e0d6',concrete)
 along(split,.932,0,.953,1.851,10.95,'#d5d4d0')
 along(split,.124,0,.977,.242,10.94,'#99927e')
 along(split,1.831,0,.968,.057,10.979,'#dedbd1')
 along(split,3.491,0,1.023,.338,10.992,'#928a7c')
 along(split,4.329,0,1.045,.256,11.014,'#a9a496')
 for(const j of sides){
   const z=j*5.564,x=road(z)+split
   // A diamond-shaped plate in the vertical plane, kept off the wall.
   b(x,2.749,z-j*.05,.19,.196,.301,iron)
   const front=z+j*.101
   face([x,2.266,front],[x+.483,2.749,front],[x,3.232,front],[x-.483,2.749,front],[0,0,j],'#f4b52d',0,j<0)
   panel(x,2.749,z+j*.106,.907,.907,j,symbols,[3,130,126,253])
   b(x,1.454,z-j*.089,.668,1.231,.337,'#393735')
   panel(x,1.454,z+j*.099,.622,1.181,j,symbols,[136,133,248,250])
   const sections=[[5.47,.348,.727],[6.19,.298,.676],[8.24,.175,.347],[9.02,.132,.084]]
   for(let n=1;n<sections.length;n++){
     const [s,l,h]=sections[n-1],[d,r,e]=sections[n]
     const P=(u,y)=>[road(s*j)+split+u*l,y,s*j],Q=(u,y)=>[road(d*j)+split+u*r,y,d*j]
     face(P(-1,h),P(1,h),Q(1,e),Q(-1,e),[0,1,.163*j],'#ffda6d',0,j>0)
     for(let k of sides)face(P(k,.027),Q(k,.027),Q(k,e),P(k,h),[k,0,.12*k],'#dba43d',0,k===j)
     if(n===sections.length-1)face(Q(-1,.026),Q(1,.026),Q(1,e),Q(-1,e),[0,0,j],'#7e6640',0,j<0)
   }
 }
 // A skewed opening follows the centerline of the road, including the
 // narrow raised walks and exposed service conduit along each wall.
 for(let j of sides){
  function wall(u,y,z,w,h,l,c,t=0){b(road(z)+j*u,y,z,w,h,l,c,t,skew)}
  for(let z of [-3.6,0,3.6])wall(8.78,1.68,z,1.03,3.46,3.655,'#b2b5b7',concrete)
  wall(8.48,.26,0,.75,.49,11,'#827f74')
  wall(8.51,3.264,0,1.08,.35,11.12,'#bcb7a9')
  for(let z of [-4.87,0,4.87])wall(8.55,3.5,z,.78,.2,.79,'#242b2c')
  for(let h of [2.64,2.8])wall(8.219,h,0,.084,.09,10.88,'#695d4e')
  for(let z of [-4.1,-1.53,1.53,4.1])wall(8.17,2.72,z,.07,.38,.087,'#4c514c')
  wall(6.93,.081,0,2.225,.154,24.9,'#bab4a6',concrete)
  wall(5.842,.091,0,.21,.183,25.1,'#c5c2b7')
  for(let z of [-10.5,-8,-5.5,-3,0,3,5.5,8,10.5])wall(6.9,.162,z,2.18,.008,.023,'#575b58')
  for(let k of sides){
   const q=k*12.18,r=k*14.55
   const walk=(u,y,z)=>[road(z)+j*u,y,z]
   face(walk(5.835,.159,q),walk(8.04,.159,q),walk(8.04,.008,r),walk(5.835,.008,r),[0,1,.063*k],'#bab4a6',concrete,j===k)
   const z=k*5.62,x=road(z)+j*8.952
   b(x,2.41,z,1.8,4.872,1.13,white,concrete,skew)
   b(x,4.76,z,1.98,.27,1.35,'#d6cebd',0,skew)
   wall(6.084,.422,k*6.09,.584,.825,1.218,'#e9e6d1',concrete)
   wall(6.084,.876,k*6.09,.598,.085,1.29,'#bbae95')
   const length=j<0&&k<0?5.3:9.4
   const tip=z+k*length,flare=j<0&&k<0?.6:2.16
   const x1=x+j*.21,x2=road(tip)+j*(9.2+flare)
   const run=Math.hypot(length,x2-x1),ang=Math.atan2(-k*(x2-x1),length)
   const wing=(f,y,h,d,c,tex=0)=>b(x1+(x2-x1)*f,y,z+(tip-z)*f,d,h,run*.5,c,tex,ang)
   for(let l=0;l<2;l++){
    const y=l?1.08:1.89
    wing(.25+l*.5,y,2*y,.62,white,concrete)
    wing(.25+l*.5,y*2+.082,.168,.79,'#d1c8b6')
   }
  }
 }
 // Two separate height boards sit over the openings that they apply to.
 // Only the southbound approach has a dedicated left turn and through arrow.
 for(let j of sides){
   const z=5.285*j,x=road(z)
   b(x,4.881,z,18.39,.126,.48,'#676259')
   b(x,5.156,z,18.39,.439,.193,white,girder)
   for(const [off,y,w,h,uv] of [[2.29,4.342,5.787,.727,[2,2,254,110]],[-3.795,4.759,1.945,.733,[2,114,254,254]]]){
     for(let k of sides)b(x+off+k*w*.377,y,z+j*.144,.08,h-.064,.289,'#5b5449')
     b(x+off,y,z+j*.255,w+.038,h+.036,.127,'#493b2e')
     panel(x+off,y,z+j*.333,w,h,j,clearance,uv)
   }
   if(j<0)for(const [u,t] of [[.233,0],[-3.82,128]]){
     const y=u>0?5.22:5.683
     b(x+u,5.008,z-.215,.062,1.47,.082,chrome)
     b(x+u,y,z-.338,.956,1.013,.082,'#706d64')
     panel(x+u,y,z-.394,.928,.98,j,symbols,[t+6,6,t+122,122])
   }
   for(let i=-9;i<=9;i++)b(x+i*1.51,5.742,z,.051,1.388,.06,iron)
   for(let y of [5.861,6.407])b(x,y,z,27.29,.05,.057,iron)
 }
 // Paint split lane lines over this stretch only. The street renderer's
 // standard three-lane markings resume once the divider has tapered away.
 const cut=[-23,-17,-10,-8,-6.4,-5.15,-3.6,3.6,5.15,6.4,8,10,17,23]
 const tones=[1,1,1,.95,.71,.43,.29,.29,.43,.71,.95,1,1,1]
 function mark(a,d,l,r,k,h,c,id=0,paving=false){
   const A=[road(d)+l,.037,d],B=[road(d)+r,.037,d],D=[road(a)+k,.037,a],E=[road(a)+h,.037,a]
   if(paving)return face(A,B,E,D,[0,1,0],c,id)
   for(let p of [A,B,D,E])p[1]=.041
   return face(A,B,E,D,[0,1,0],c)
 }
 for(let i=1;i<cut.length;i++){
  const a=cut[i-1],d=cut[i],left=-5.729,right=5.729
  const {c}=mark(a,d,left,right,left,right,white,asphalt,true)
  c.fill(tones[i],c.length-12,c.length-6);c.fill(tones[i-1],c.length-6)
  const line=(u,v,w,col)=>{
   const {c}=mark(a,d,v-w,v+w,u-w,u+w,col)
   for(let j=0;j<12;j++)c[c.length-12+j]*=.25+.75*tones[j<6?i:i-1]
  }
  const fade=z=>Math.min(1,Math.max(0,(Math.abs(z)-8)/15))
  for(let k of sides){
    line(k*5.42,k*5.42,.061,'#dfdcd2')
    const at=z=>split+k*.673+fade(z)*(-1.63-split-k*.673)
    line(at(a),at(d),.071,'#e8e6d6')
  }
  for(let k of sides)line(1.68+k*.099,1.68+k*.099,.056,'#e6b543')
 }
}
