'use strict'
// Springfield's Route 66 Stadium. Home plate, foul poles, the irregular
// outfield, and both edges of the grandstand follow the civic survey.
function HammonsField({T,scene,breeze,compact,clearRoad,box,plane,shape,post,sign,tile,grid,batch,quad}){
 const site=CIVIC.fields.find(f=>f[1]==='baseball'&&f[2]===1131)
 const outline=site[8],wall=site[10],[X,Z,deg,base,L,R]=site[9]
 const pi=Math.PI,s=Math.sin,c=Math.cos,A=deg*pi/180
 const dark='#183532',teal='#216557',mint='#489284',tan='#d9c09c',steel='#92948f',chalk='#fff6dc',iron='#3f4b52'
 const grain='#b56743',brick='#bd7050',slate='#4a5354',gold='#ffc136',red='#982b31',roof='#74b9a1'
 let seed=836
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const point=(u,v)=>[X+u*c(A)-v*s(A),Z+u*s(A)+v*c(A)]
 const mix=(a,b,t)=>a+(b-a)*t
 const lerp=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)]
 const len=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
 const yaw=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0])
 const shift=(p,x,z,a)=>[p[0]+x*c(a)-z*s(a),p[1]+x*s(a)+z*c(a)]
 function line(a,b,y,h,d,color,t=0){
  box((a[0]+b[0])/2,y,(a[1]+b[1])/2,len(a,b)+.012,h,d,color,yaw(a,b),t,t)
 }
 function pit(p,y,r,h,col){post(p[0],y,p[1],r,h,col)}
 function block(p,y,w,h,d,col,a=0,t=0){box(p[0],y,p[1],w,h,d,col,a,t,t)}
 // Dedicated field material. At 11 pixels/metre the batter's boxes, chalk,
 // worn base paths and mowing direction survive a close descent.
 const x0=1063,z0=-372,span=141
 // Positions measured from home plate along the centerline and the base paths.
 const lineup=[[18.44,0],[-1.46,0],[25,20],[36,10],[35,-12],[24,-20],[69,-44],[87,3],[69,43],[0,-.95],[-2.6,0]]
 const field=Shop.texture(1536,1536,(q,w)=>{
  q.save();q.scale(w/span,w/span);q.translate(-x0,-z0)
  function stroke(path,col,width){
   q.beginPath();for(const [x,z] of path)q.lineTo(x,z)
   q.lineWidth=width;q.strokeStyle=col;q.stroke()
  }
  function circle(x,z,r,col){
   q.fillStyle=col;q.beginPath();q.arc(x,z,r,0,2*pi);q.fill()
  }
  q.fillStyle='#639239';q.fillRect(x0,z0,span,span)
  q.save();q.translate(X,Z);q.rotate(A)
  for(let j=0;j<2;j++){
   for(let k=-26;k<=26;k++){
    q.fillStyle=k%2?'#1f4f2b49':'#c4df702e'
    q.fillRect(-128,k*5.2,256,5.22)
   }
   q.rotate(pi/2)
  }
  q.restore()
  q.lineJoin='round'
  stroke([...outline,outline[0]],'#bb8056',2.86)
  stroke(wall,'#783c25',9.16)
  stroke(wall,'#a45c39',8.5)
  stroke(wall,'#76533f',.95)
  q.save();q.translate(X,Z);q.rotate(A)
  // The infield dirt arc is concentric with the mound.
  const K=base*Math.SQRT1_2,theta=1.21,r=29.2
  q.beginPath();q.moveTo(0,0);q.arc(18.44,0,r,-theta,theta);q.closePath()
  q.fillStyle='#b76b46';q.fill()
  // Parallel rake marks follow the sweeping clay perimeter. Darker,
  // heavily worn lanes run between the bags.
  for(let d=21;d<29;d+=.32){
   q.beginPath();q.arc(18.44,0,d,-theta+.04,theta-.04)
   q.strokeStyle=d>28.6?'#68371c9e':'#ffbd732f';q.lineWidth=.11;q.stroke()
  }
  for(const j of [-1,1]){
   stroke([[K,K*j],[K*2,0]],'#d39765',2.78)
   stroke([[K,K*j],[K*2,0]],'#f4c0836d',1.26)
  }
  stroke([[K,-K],[0,0],[K,K]],'#c48259',2.94)
  q.save();q.translate(K,0);q.rotate(pi/4)
  q.fillStyle='#4f8531';q.fillRect(-12.11,-12.11,24.22,24.22)
  for(let i=0;i<7;i++)for(let j=0;j<7;j++)if((i+j)%2===0){
    q.fillStyle='#9bc56037';q.fillRect(-12.11+3.46*i,-12.11+3.46*j,3.46,3.46)
  }
  q.restore()
  for(const [u,v] of [[K,-K],[K,K],[K*2,0]])circle(u,v,2.59,'#bd7a52')
  circle(0,0,4.13,'#b6724c');circle(18.44,0,2.87,'#c78b61')
  // Mowing arcs around home and a painted foul-territory wordmark.
  for(let r=4.22;r<14;r+=1.38){
   q.beginPath();q.arc(0,0,r,pi*.255,pi*1.745)
   q.strokeStyle='#2d5d2873';q.lineWidth=.674;q.stroke()
  }
  q.save();q.translate(-9.38,0);q.rotate(pi/2)
  q.font='bold 2.9px sans-serif';q.textAlign='center';q.textBaseline='middle'
  q.fillStyle='#ffeed3';q.fillText('SPRINGFIELD',0,0,17.25);q.restore()
  for(const j of [-1,1]){
    const r=(j<0?L:R)*Math.SQRT1_2
    stroke([[0,0],[r,j*r]],'#fff9e5',.205)
    q.save();q.rotate(j*pi/4)
    q.lineWidth=.15;q.strokeStyle=chalk
    q.strokeRect(18.6,j*4.17,6.13,j*2.98)
    q.restore()
    if(j>0)stroke([[K*.63,j*(K*.63+1.36)],[K-.5,j*(K+.86)]],chalk,.108)
    q.lineWidth=.14;q.strokeStyle=chalk;q.strokeRect(-.915,j*.39,1.83,j*1.24)
    circle(3,j*17.8,2.35,'#a46d48')
    q.beginPath();q.arc(3,j*17.8,1.71,0,pi*2);q.strokeStyle='#ffefd3';q.stroke()
  }
  q.strokeRect(-2.83,-.646,2,1.292)
  for(const [u,v] of [[0,0],[18.44,0],[K,K],[K,-K],[K*2,0]]){
   for(let j=0;j<95;j++){
    const angle=2*pi*rnd(),dist=2.3*rnd(),x=u+c(angle)*dist,z=v+s(angle)*.68*dist
    stroke([[x,z],[x+.23*rnd(),z+.07]],j%3?'#75422c6b':'#ffde9977',.07)
   }
  }
  for(const [u,v] of lineup){
    for(let i=0;i<6;i++)circle(u+.15*i,v-.087*i,.35-.022*i,'#1c251568')
  }
  q.restore()
  for(let n=0;n<30200;n++){
    q.fillStyle=n%2?'#25312222':'#e4dca522'
    q.fillRect(x0+rnd()*span,z0+rnd()*span,.07+rnd()*.21,.074)
  }
  // Feathered ambient occlusion inside the low boundary wall.
  for(let i=7;i>=1;i--)stroke([...outline,outline[0]],'#071b110d',.5*i)
  q.restore()
 })
 const contour=outline.map(([x,z])=>new T.Vector2(x,z))
 const geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute(outline.flatMap(([x,z])=>[x,.078,z]),3))
 geom.setAttribute('uv',new T.Float32BufferAttribute(outline.flatMap(([x,z])=>[(x-x0)/span,1-(z-z0)/span]),2))
 geom.setIndex(T.ShapeUtils.triangulateShape(contour,[]).flatMap(([a,b,d])=>[a,d,b]))
 geom.computeVertexNormals()
 const pitch=new T.Mesh(geom,new T.MeshStandardMaterial({map:field,roughness:.96,envMapIntensity:.45}))
 pitch.name='Route 66 Stadium · field and track'
 pitch.receiveShadow=true;scene.add(pitch)
 const k=base*Math.SQRT1_2
 for(const p of [point(k,k),point(k,-k),point(k*2,0)]){
   block(p,.117,.56,.07,.56,'#7f462e',A+pi/4)
   block(p,.192,.478,.137,.478,chalk,A+pi/4)
 }
 // Five-sided plate, indented clay mound, pitching rubber and rosin bag.
 const home=point(0,0)
 block(home,.101,.238,.043,.48,chalk,A)
 const tip=point(-.124,0),apex=point(-.37,0),a=point(-.117,.237),b=point(-.117,-.237)
 quad(batch(X,Z),[a[0],.124,a[1],b[0],.124,b[1],apex[0],.124,apex[1],tip[0],.124,tip[1]],[0,1,0],chalk)
 block(point(19.58,.61),.29,.17,.098,.12,'#fff3cb',A)
 const mound=new T.CylinderGeometry(1.22,2.75,.24,24)
 const [mx,mz]=point(18.44,0)
 shape(mx,.2,mz,mound,1,1,1,'#c78253')
 mound.dispose()
 block(point(18.44,0),.33,.26,.058,.73,chalk,A)
 for(const j of [-1,1]){
   const a=A+j*pi/4,r=j<0?L:R
   const [x,z]=[X+r*c(a),Z+r*s(a)]
   post(x,8.53,z,.175,17.06,gold)
   for(let n=0;n<10;n++)block(shift([x,z],0,-j*.72,a),5.3+n*1.18,.103,.09,1.5,gold,a)
   block(shift([x,z],0,-j*1.41,a),10.6,.115,11,.105,gold,a)
 }
 // Uniform silhouettes share the static field batches, including the crouched
 // catcher and plate umpire. Local +x points toward the player’s line of sight.
 for(const [i,[u,v]] of lineup.entries()){
   const p=point(u,v),a=A+(i===9?pi/2:Math.atan2(-v,-u))
   const baseY=i===0?.36:.08,leg=i===1?.37:i===10?.61:.86
   const shirt=i===10?iron:i===9?'#283e65':chalk,cap=i>8?dark:'#b42132'
   const at=(x,z)=>shift(p,x,z,a)
   for(const j of [-1,1]){
     block(at(.07,j*.177),baseY+.06,.31,.12,.166,dark,a)
     block(at(0,j*.177),baseY+leg*.5,.19,leg,.173,i===10?slate:chalk,a)
     block(at(.085,j*.276),baseY+leg+.407,.224,.263,.14,shirt,a)
     block(at(.22,j*.276),baseY+leg+.278,.31,.142,.13,'#93583b',a)
   }
   block(p,baseY+leg,.294,.104,.414,cap,a)
   block(at(.051,0),baseY+leg+.328,.311,.557,.454,shirt,a)
   pit(at(.09,0),baseY+leg+.715,.129,.24,'#a26a45')
   pit(at(.09,0),baseY+leg+.87,.148,.121,cap)
   block(at(.265,0),baseY+leg+.833,.163,.031,.185,cap,a)
   if(i<9)pit(at(.395,-.276),baseY+leg+.287,.147,.2,'#734627')
   if(i===9){
    pit(at(.327,.277),baseY+leg+.661,.044,.94,tan)
    pit(at(.327,.277),baseY+leg+.31,.049,.21,dark)
   }
   // Socks, sleeve piping and equipment for the battery.
   for(const j of [-1,1]){
     block(at(.003,j*.177),baseY+leg*.24,.196,leg*.22,.178,cap,a)
     block(at(.09,j*.276),baseY+leg+.331,.235,.047,.15,cap,a)
   }
   if(i===1||i===10){
    block(at(.23,0),baseY+leg+.32,.081,.467,.409,i===1?red:dark,a)
    for(let j=0;j<3;j++)block(at(.225,0),baseY+leg+.65+j*.068,.03,.018,.241,iron,a)
   }
 }
 // Two-tone padded rails, distance numerals, two rows of outfield ads.
 const panels=['SPRINGFIELD','HUMAN HANDS','CARDINALS','ROUTE 66']
 const tags=panels.map((text,i)=>sign(text,[red,'#173f39','#a52728','#264363'][i],'#fff8ed'))
 for(let i=0;i<outline.length;i++){
   const a=outline[i],b=outline[(i+1)%outline.length]
   const out=i>=3&&i<=13,h=out?3.26:1.24
   line(a,b,h/2,h,.207,teal);line(a,b,h,.122,.24,out?gold:dark)
   const count=Math.floor(len(a,b)/7.55)
   if(out)for(let j=0;j<count;j++){
    const p=shift(lerp(a,b,(j+.5)/count),0,.145,yaw(a,b))
    block(p,1.69,Math.min(8.55,len(a,b)/count-.14),2.01,.066,'white',yaw(a,b),tags[(i+j)%4])
   }
 }
 for(const [i,n] of [[3,315],[10,400],[13,330]]){
   const a=outline[i],b=outline[i+1],t=yaw(a,b)
   block(shift(lerp(a,b,.5),0,.33,t),1.63,3.58,2.46,.22,'white',t,sign(String(n),dark,chalk,false))
 }

 // The stepped bowl is lofted between surveyed inner and outer deck edges.
 // Short runs of seats leave continuous pale access stairs and a cross aisle.
 const seatTextures=[0,1,2].map(k=>tile(q=>{
   q.fillStyle='#441a22';q.fillRect(0,0,256,256)
   for(let j=0;j<16;j++){
     const u=j*16+1
     q.fillStyle=rnd()<.5?'#aa2933':'#982530';q.fillRect(u,2,14,223)
     q.fillStyle='#d55146';q.fillRect(u,3,14,28)
     if(rnd()<.29+k*.085){
      q.fillStyle=['#ebe7d3','#e33d3c','#264363','#ad2d27','#f9e0c8'][Math.floor(rnd()*5)]
      q.fillRect(u+1,40,13,140)
      q.fillStyle=rnd()<.65?'#bb7150':'#664737';q.fillRect(u+4,42,7,95)
     }
   }
 }))
 const inner=[[1080.8,-317.4],[1071.8,-255.6],[1072.8,-249.6],[1075.8,-243.7],[1081.2,-239.9],[1087.7,-237.8],[1155.5,-246.2]]
 const outer=[[1061.3,-320.6],[1052,-254.3],[1055.2,-239.7],[1066.6,-225.4],[1077.7,-219.5],[1088.7,-216.7],[1157.6,-227.2]]
 for(let i=0;i<inner.length-1;i++){
  const a=inner[i],b=inner[i+1],d=outer[i],e=outer[i+1]
  const pt=(t,r)=>lerp(lerp(a,b,t),lerp(d,e,t),r)
  const alpha=yaw(d,e)
  const count=Math.max(1,Math.round(len(a,b)/10))
  line(a,b,1.51,.159,.345,teal)
  for(let m=0;m<count;m++){
   const t=m/count,u=(m+1)/count
   for(let j=0;j<22;j++){
     const cross=j===11||j===21,h=1.34+j*.355
     const lo=j/22,hi=(j+1)/22
     const p=pt(t,lo),q=pt(u,lo),r=pt(u,hi),l=pt(t,hi)
     // Panels face the diamond. Each concrete rise is separate from its tread.
     line(p,q,h-.183,.374,.076,cross?'#aa9f88':j%2?'#651e28':'#802330')
     const draw=(f,g,col,id)=>{
      const x=lerp(p,q,f),y=lerp(p,q,g),z=lerp(l,r,g),w=lerp(l,r,f)
      quad(batch(x[0],x[1]),[y[0],h,y[1],x[0],h,x[1],w[0],h,w[1],z[0],h,z[1]],[0,1,0],col,id)
     }
     if(cross)draw(0,1,'#d8c6ae',0)
     else{
      draw(0,.106,'#d3c7ae',0)
      draw(.106,1,'white',seatTextures[Math.floor(rnd()*3)])
     }
   }
   const p=pt((t+u)/2,1)
   if(m%2===0){
    block(pt((t+u)/2,.592),5.69,2.69,1.02,1.87,dark,alpha)
    block(pt((t+u)/2,.596),6.27,2.93,.197,2.17,tan,alpha)
   }
   pit(pt(t,.974),9.44,.062,1.28,steel)
   line(pt(t,.976),pt(u,.976),9.99,.078,.093,steel)
  }
  line(d,e,4.37,8.742,.56,brick)
  const back=9.7
  // Suites and upper galleries. West and south canopies cast over the seats.
  const p=shift(d,0,back/2,alpha),q=shift(e,0,back/2,alpha)
  const suite=[0,5].includes(i)
  if(i>0){
    const prev=yaw(outer[i-1],d),ang=(prev+alpha)/2,corner=shift(d,0,5.01,ang)
    block(corner,6.08,5.5,12.16,9.55,brick,ang)
    for(let h of [3.8,8.85,12.15])block(corner,h,5.53,.213,9.85,tan,ang)
    block(corner,12.91,5.68,.664,10.1,roof,ang)
   }
  line(p,q,6.1,12.2,back,brick)
  const width=len(p,q),v1=shift(p,0,-4.91,alpha),v2=shift(q,0,-4.91,alpha)
  line(v1,v2,10.87,2.492,.28,'white',grid)
  for(let h of [9.54,12.17])line(v1,v2,h,.203,.645,tan)
  for(let h of [3.8,8.85,12.15])line(p,q,h,.21,back+.39,tan)
  for(let k=0;k<=Math.round(width/4);k++){
    const t=k/Math.round(width/4)
    block(lerp(v1,v2,t),11.4,.145,3.83,.603,teal,alpha)
    block(shift(lerp(p,q,t),0,back*.51,alpha),6.22,.19,12.46,.16,tan,alpha)
  }
  line(p,q,12.55,.67,back+.39,'#a19683')
  if(suite){
   const left=lerp(v1,v2,.08),right=lerp(v1,v2,.94)
   const rim=shift(left,0,-5.07,alpha),tip=shift(right,0,-5.07,alpha)
   const c1=shift(rim,0,-4.86,alpha),c2=shift(tip,0,-4.86,alpha)
   line(rim,tip,15.96,.38,10.48,teal)
   for(let k=0;k<=12;k++){
     const u=k/12,p=lerp(left,right,u)
     block(p,12.559,.154,6.79,.18,teal,alpha)
     line(p,lerp(c1,c2,u),15.46,.27,.226,mint)
   }
   block(lerp(rim,tip,.5),16.19,len(rim,tip),.11,10.46,roof,alpha)
   for(let k=0;k<39;k++){
      const p=lerp(left,right,k/39);line(p,shift(p,0,-10.2,alpha),16.28,.081,.075,mint)
   }
   for(let k=0;k<6;k++){
    const t=(k+.5)/6,unit=lerp(p,q,t)
    block(unit,13.35,3.28,.91,2.42,steel,alpha)
    for(let j of [-1,1])pit(shift(unit,j*.797,0,alpha),13.88,.567,.15,iron)
   }
   const name=sign('SPRINGFIELD CARDINALS','#91262f',chalk,false)
   block(lerp(c1,c2,.5),15.41,22,1.43,.15,'white',alpha+pi,name)
  }else{
    block(lerp(p,q,.5),13.04,width,.23,back+.53,roof,alpha)
  }
 }
 // Dugouts and camera wells face away from the seating.
 for(const i of [0,5]){
   let a=inner[i],b=inner[i+1],t=yaw(a,b)
   const anchor=shift(lerp(a,b,i===0?.72:.29),0,-1.08,t)
   block(anchor,1.712,17.49,.247,3.3,teal,t)
   block(anchor,1.89,17.66,.115,3.37,mint,t)
   const side=shift(anchor,0,-1.648,t)
   block(side,.399,17.54,.762,.154,dark,t)
   for(let k=-4;k<=4;k++)block(shift(side,k*2.147,0,t),1.18,.085,.96,.104,steel,t)
   block(side,1.357,17.69,.1,.111,steel,t)
   block(anchor,1.962,13,.012,2.7,'#163f38',t)
   block(shift(side,0,-.094,t),1.086,9.48,.51,.057,'white',t+pi,tags[i===0?0:2])
   block(shift(anchor,0,.68,t),.53,15.83,.16,.61,grain,t)
   for(let j=-3;j<=3;j++){
     const pos=shift(anchor,j*1.93,.41,t)
     pit(pos,.86,.187,.54,i===0?chalk:'#335271')
     pit(pos,1.24,.126,.23,j%3?'#bb7b52':'#805236')
     pit(pos,1.389,.151,.096,i===0?red:dark)
   }
   for(const j of [-1,1]){
    const water=shift(anchor,j*7.6,-.29,t)
    pit(water,.71,.321,.68,'#ed7626');pit(water,1.09,.337,.08,chalk)
   }
 }
 // Intimate outfield berms. Leave the foul lines open at either end.
 for(let i=3;i<=12;i++){
   let a=outline[i],b=outline[i+1],t=yaw(a,b)
   for(let k=0;k<7;k++){
    let p=shift(a,0,-.835-k*1.21,t),q=shift(b,0,-.835-k*1.21,t)
    let h=1.91+.396*k
    line(p,q,h/2,h,1.29,k===6?'#b6ae9c':k%2?'#72913e':'#689044')
   }
 }
 // The dark batter's eye, left-field score display and east club wall.
 block([1182.5,-344.4],6.71,17.54,13.41,2.04,dark,.786)
 const board=tile(q=>{
   q.fillStyle='#111f26';q.fillRect(0,0,256,256)
   q.fillStyle='#a42730';q.fillRect(0,0,256,83)
   q.textAlign='center';q.fillStyle=chalk;q.font='44px Anton';q.fillText('SPRINGFIELD',128,64,233)
   q.textAlign='left';q.font='23px Anton';q.fillText('1  2  3  4  5  6  7  8  9      R  H  E',78,123,171)
   for(const [row,left,right] of [[0,'GUESTS','0 0 1 0 0 1 0 – –    2  6  1'],[1,'CARDS','1 0 0 0 3 0 – – –    4  8  0']]){
    const y=row*52+177
    q.fillStyle=chalk;q.font='23px Anton';q.fillText(left,8,y,63)
    q.fillStyle='#ffca56';q.fillText(right,78,y,170)
   }
 })
 const anchor=[1120.1,-373.8],orientation=.26
 for(let u of [-9.4,0,9.4])pit(shift(anchor,u,0,orientation),7.85,.33,15.7,iron)
 block(anchor,12.37,26.2,11.93,1.02,iron,orientation)
 block(shift(anchor,0,.575,orientation),12.35,25.4,11.09,.123,'white',orientation,board)
 block(shift(anchor,0,.78,orientation),19.64,20.2,2.54,.234,'white',orientation,sign('ROUTE 66 STADIUM',red,chalk))
 // Reverse elevation in the outfield drone approach: cabinet seams, a
 // maintenance walkway, team fascia and steel framing.
 const rear=(x,z)=>shift(anchor,x,z,orientation)
 for(let j=-6;j<=6;j++){
   block(rear(j*2.1,-.601),12.37,.155,12.14,.242,steel,orientation)
   if(!(j%2))block(rear(j*2.1,-1.92),7.06,.087,1.342,.097,steel,orientation)
 }
 for(const y of [6.38,12.37,18.37])block(rear(0,-.61),y,26.46,.206,.324,steel,orientation)
 block(rear(0,-1.24),6.38,26.52,.21,1.63,iron,orientation)
 block(rear(0,-1.92),7.68,26.23,.094,.092,steel,orientation)
 block(rear(0,-.91),13.38,22.7,4.39,.24,'white',orientation+pi,tags[2])
 for(const j of [-1,1]){
   block(rear(j*9.05,-5.61),2.45,.288,4.9,.311,iron,orientation)
   block(rear(j*9.05,-2.99),4.88,.28,.283,5.61,iron,orientation)
 }
 for(let i=0;i<4;i++){
  const p=[1199.1,-267-i*12.16]
  block(p,5.24,12,10.48,9.77,brick,pi/2)
  block(shift(p,0,5,pi/2),6.67,11.82,4.44,.22,'white',pi/2,tags[i])
  block(p,10.52,12.12,.271,10.44,mint,pi/2)
 }

 // Behind home plate, keep the roof continuous over the curved entry bays.
 const gate=[1060.9,-219.9],angle=.765
 block(gate,8.11,21.68,1.76,.279,'white',angle,sign('HAMMONS FIELD',red,chalk,false))
 for(const j of [-1,1]){
  const p=shift(gate,j*10.93,-1.07,angle)
  block(p,7.86,3.95,15.72,3.94,brick,angle)
  block(p,15.83,4.53,.36,4.43,mint,angle)
  for(let k=0;k<5;k++)block(p,16.19+k*.27,4.42-k*.72,.32,4.42-k*.72,roof,angle)
  for(let k=0;k<3;k++)block(p,4.25+k*4.12,4.06,.26,4.06,tan,angle)
 }
 // Six grouped mast heads, catwalks and reflectors face the playing surface.
 for(const anchor of [[1056,-306],[1054,-252],[1127,-228],[1161,-234],[1197,-323],[1143,-365]]){
  const [x,z]=anchor,t=Math.atan2(x-1124,-288-z),h=z< -320?32:35
  pit(anchor,h/2,.277,h,steel);pit(anchor,2,.557,4,tan)
  block(anchor,h-.088,8.64,3.54,.31,slate,t)
  block(anchor,h-2.1,9.01,.204,1.844,steel,t)
  for(let i=-4;i<=4;i++){
    block(shift(anchor,i,-.303,t),h,.136,3.75,.281,steel,t)
    if(i%2===0)block(shift(anchor,i,-.854,t),h-1.51,.081,1.17,.081,iron,t)
  }
  for(const y of [-.96,.93])block(shift(anchor,0,-.424,t),h+y,8.78,.129,.154,steel,t)
  block(shift(anchor,0,-.854,t),h-.982,8.8,.078,.081,iron,t)
  for(let j=-4;j<=4;j++)for(let k=-1;k<=1;k++){
    const p=shift(anchor,j*.93,.315,t)
    block(p,h+k*1.067,.782,.813,.44,'#e6e3d7',t)
    block(shift(p,0,.234,t),h+k*1.067,.608,.65,.061,'#fff7db',t)
  }
 }
 // Short rows of cars and marked bays outside the third-base stand.
 for(let i=0;i<15;i++){
  const z=-311+i*3.15
  for(const x of [1026,1040]){
   if(!clearRoad(x,z,3))continue
   plane(x,.031,z-1.55,5.46,.113,'#eae2c9')
   if((i+x)%6!==0)compact(x,z,(i%2?.5:-.5)*pi,[iron,'#ccc6b9',red,'#4b6580','#f3eada'][(i+x)%5])
  }
 }
 // Trim flagstaffs on the backdrop line.
 for(let j=0;j<3;j++){
  const x=1148+j*4.1,z=-364.7+1.84*j
  post(x,9.72,z,.071,19.44,steel)
  breeze.banner(x,19.23,z,3.01,1.56,[red,teal,'#244561'][j])
 }
}
