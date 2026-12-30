'use strict'
// One diesel and seven cars, in metres. The head coupler is the origin.
// Moving parts share one axle mesh, each body follows its own truck centres.
function makeFreightTrain(T){
 const group=new T.Group(),axles=[]
 group.name='Ozark Freight · 4172'
 const steel='#566069',iron='#2d3437',dark='#172126',silver='#9babae',cream='#f5ebcf',orange='#df5022',teal='#123e40'
 const sides=[-1,1],white='#ffffff'
 const atlas=document.createElement('canvas');atlas.width=atlas.height=1024
 const c=atlas.getContext('2d'),slots=[]
 let seed=4172
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
 function text(str,x,y,size,w,col,italic=false){
   c.font=(italic?'italic ':'')+'900 '+size+'px Arial, sans-serif'
   c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.fillText(str,x,y,w)
 }
 function stripe(x,w,slant,col){
   c.beginPath();c.moveTo(x,-2);c.lineTo(x+w,-2);c.lineTo(x+w-slant,116);c.lineTo(x-slant,116);c.closePath();c.fillStyle=col;c.fill()
 }
 // Vary the paint, loading marks and grime without perturbing the city's RNG.
 function skin(x,y,w,h,col,draw,age=true){
   c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
   rect(0,0,w,h,col)
   draw()
   if(age){
     const g=c.createLinearGradient(0,0,0,h)
     for(const [f,t] of [[0,'#2818156a'],[.08,'#ffefe116'],[.48,'#fffffe00'],[.86,'#391c0d1f'],[1,'#201207a1']])g.addColorStop(f,t)
     rect(0,0,w,h,g)
     for(let n=0;n<w*.22;n++){
       const u=rand()*w,v=rand()*h
       rect(u,v,rand()*3+1,rand()*33,rand()>.33?'#35190819':'#ffdaa91f')
       rect(u,v,rand()*6+1,1,'#68311c55')
     }
     rect(0,3,w,1,'#fff3d556');rect(0,h-5,w,1,'#1e120953')
   }
   c.restore()
   slots.push([(x+2)/1024,1-(y+h-2)/1024,(x+w-2)/1024,1-(y+2)/1024])
 }
 function stencil(x,str,col){
   text(str,x,45,14,115,col)
   for(let i=0;i<4;i++)rect(x-43,58+i*5,74-rand()*35,2,col)
   rect(x+35,56,11,18,col)
 }
 function logo(x,col){
   for(let j=0;j<3;j++)stripe(x+j*24,14,53,col)
 }
 const paints=[teal,'#c7bca2','#252b2d','#943921','#15565d','#b74c2c','#d7c8a4','#617b85']
 const names=['OZARK FREIGHT','OZARK','OFX','HIGH PRAIRIE','HORIZON','','GRAIN CO-OP','NORTHLINE']
 for(let i=0;i<8;i++)skin(0,i*112,1024,112,paints[i],()=>{
   const fg=[1,6].includes(i)?'#24332e':cream
   if(i===0){
     rect(0,82,1024,25,orange);rect(0,79,1024,3,cream)
     stripe(792,270,122,orange);stripe(778,8,122,cream)
     text(names[i],512,43,43,370,cream,true)
     for(const x of [13,113,213,844,929]){
       const w=x<300?95:77
       rect(x,8,w,62,'#121c1f')
       for(let l=0;l<11;l++)rect(x,9+l*5.4,w,2.5,'#596767')
     }
     for(let l=0;l<14;l++)rect(8+72*l,0,1,112,'#14262980')
     return
   }
   if(i===2){
     stencil(152,'OFRX  6314',fg);text('OZARK',501,52,72,178,'#bfbdb1',true)
     for(let j=0;j<8;j++)rect(785,32+j*5,110,2,'#d9dbc9')
     for(const u of [18,282,693,966])rect(u,22,13,80,'#f9b830')
     return
   }
   if(i===5){
     text('OAK HILL',510,59,39,639,cream,true)
     for(const u of [18,929])rect(u,18,69,25,'#fff3d4')
     return
   }
   const container=i===4
   if(container)for(let j=0;j<61;j++){
     rect(12+j*16.5,3,5,106,'#111d22a6')
     rect(18+j*16.5,3,2,106,'#d9efe761')
   }
   if(i===1||i===6)rect(0,88,1024,14,i===1?teal:'#93482b')
   if(i===3||i===7){
     rect(0,14,1024,4,cream);rect(0,21,1024,2,cream)
     text(names[i],206,52,28,299,fg,true)
     stencil(836,'OFRX  '+(i===3?'5008':'2189'),fg)
   }else{
     logo(283,i===1?'#b84620':i===6?'#65723e':'#ffaf4c')
     text(names[i],555,49,49,396,fg,true)
     stencil(118,'OFRX  '+(i===4?'3220':i===1?'7813':'8930'),fg)
   }
   for(let k=0;k<9;k++)rect(37+k*116,99,23,5,'#ffce76')
 })
 skin(0,896,256,128,orange,()=>text('4172',128,68,95,221,cream,true))
 skin(256,896,256,128,iron,()=>text('4172',128,66,97,221,white),false)
 skin(512,896,224,128,'#1f303b',()=>{
   const sky=c.createLinearGradient(0,0,0,115)
   sky.addColorStop(0,'#1c292e');sky.addColorStop(.6,'#436276');sky.addColorStop(1,'#17222b')
   rect(0,0,224,128,sky);stripe(128,38,106,'#b3ddeb25');stripe(175,6,106,'#b3ddeb30')
   rect(3,4,217,5,'#142424')
 },false)
 skin(736,896,208,128,iron,()=>{for(let k=0;k<6;k++)stripe(k*55,25,72,'#f8b234')})
 rect(944,896,80,128,white)
 const texture=new T.CanvasTexture(atlas);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=2
 const material=new T.MeshStandardMaterial({map:texture,vertexColors:true,roughness:.62,metalness:.18,envMapIntensity:.55})
 const colors=new Map(),solid=[.96,.06,.96,.06]
 function batch(){return {p:[],n:[],c:[],u:[],i:[]}}
 let b=batch()
 function geometry(){
   const g=new T.BufferGeometry()
   for(const [key,arr,size] of [['position',b.p,3],['normal',b.n,3],['color',b.c,3],['uv',b.u,2]])
     g.setAttribute(key,new T.Float32BufferAttribute(arr,size))
   g.setIndex(b.i);g.computeBoundingSphere()
   return g
 }
 function face(a,d,e,f,col,slot){
   const u=d[0]-a[0],v=d[1]-a[1],w=d[2]-a[2],x=e[0]-a[0],y=e[1]-a[1],z=e[2]-a[2]
   const X=v*z-w*y,Y=w*x-u*z,Z=u*y-v*x,H=Math.hypot(X,Y,Z)
   if(!H)return
   if(!colors.has(col))colors.set(col,col==='lamp'?[3.6,2.85,1.53]:new T.Color(col).toArray())
   const rgb=colors.get(col),i=b.p.length/3,[l,k,r,h]=slots[slot]||solid
   for(const p of f?[a,d,e,f]:[a,d,e]){
     b.p.push(...p);b.n.push(X/H,Y/H,Z/H);b.c.push(...rgb)
   }
   b.u.push(l,k,r,k,r,h);b.i.push(i,i+1,i+2)
   if(f){b.u.push(l,h);b.i.push(i,i+2,i+3)}
 }
 function block(x,y,z,w,h,d,col,angle=0,slot,cap,topW=w,topD=d){
   const C=Math.cos(angle),S=Math.sin(angle)
   const point=(u,v,l)=>[x+C*u-S*v,y+S*u+C*v,z+l]
   const l=point(-w/2,-h/2,-d/2),r=point(w/2,-h/2,-d/2),a=point(topW/2,h/2,-topD/2),g=point(-topW/2,h/2,-topD/2)
   const L=point(-w/2,-h/2,d/2),R=point(w/2,-h/2,d/2),A=point(topW/2,h/2,topD/2),G=point(-topW/2,h/2,topD/2)
   const side=slot===undefined?col:white
   face(L,R,A,G,side,slot);face(r,l,g,a,side,slot)
   face(R,r,a,A,cap===undefined?col:white,cap);face(l,L,G,g,col)
   face(G,A,a,g,col);face(l,r,R,L,col)
 }
 // Paired side panels. Reverse the rear UV direction to keep all type legible.
 function trim(x,y,z,w,h,col,slot){
   for(const s of sides){
     const l=x-s*w/2,r=x+s*w/2
     face([l,y-h/2,z*s],[r,y-h/2,z*s],[r,y+h/2,z*s],[l,y+h/2,z*s],col,slot)
   }
 }
 function trucks(x,len,diesel=false){
   const h=diesel?1.6:1.24,span=diesel?4.27:2.62
   block(x,h-.21,0,len-.68,.35,3.01,iron)
   block(x,.88,0,len,.26,.38,steel)
   trim(x,h-.17,1.512,len-.71,.17,diesel?orange:steel)
   for(let j=0;j<7;j++)trim(x+((j-3)/7)*(len-.97),h-.17,1.52,.36,.088,j===3?'#f9ac32':cream)
   for(const s of sides){
     const u=x+s*(len*.5-(diesel?3.85:2.43))
     const wheels=diesel?[-1.66,0,1.66]:[-.92,.92]
     block(u,.86,0,span-.36,.33,1.82,dark)
     for(const k of sides){
       block(u,.56,k*.963,span,.3,.26,iron)
       block(u,.716,k*.992,span-.17,.091,.263,steel)
       block(u,.364,k*.984,span*.6,.138,.14,iron)
       for(const v of wheels)block(u+v,.46,k*1.101,.257,.256,.126,steel)
     }
     for(const v of wheels)axles.push(u+v)
     block(x+s*(len/2-.12),.893,0,.24,.36,.51,'#63493a')
   }
 }
 function engine(x,len){
   trucks(x,len,true)
   block(-10.8,.81,0,7.95,1.08,2.66,dark,0,undefined,undefined,8.04,3.02)
   for(const u of [-13.7,-11.65,-9.6,-7.55])block(u,.826,0,.11,1.1,2.85,steel)
   // Pilot, sloped roof, cab, low nose, machinery hood and flared radiators.
   block(-.66,.89,0,.53,1.25,2.83,iron,.19)
   block(-.62,1.395,0,.25,.36,2.97,iron,0,undefined,11)
   block(-4.62,2.47,0,2.94,1.94,3.04,orange)
   block(-4.62,3.903,0,2.94,1.02,3.04,teal)
   block(-4.62,4.459,0,3.27,.35,3.19,teal,0,undefined,undefined,3.11,2.46)
   block(-4.62,4.63,0,3.12,.067,2.45,steel)
   block(-2.192,2.42,0,2.03,1.74,2.48,orange,0,undefined,undefined,1.94,2.29)
   block(-2.26,3.316,0,1.88,.088,2.31,teal)
   block(-2.16,2.08,0,2.05,.169,2.47,cream)
   block(-13.054,2.968,0,13.96,2.927,2.278,teal,0,0)
   block(-13.1,4.446,0,14.1,.084,2.41,iron)
   block(-17.962,4.269,0,4.922,.463,2.38,steel,0,undefined,undefined,5.022,3.036)
   block(-17.962,4.496,0,5.067,.104,3.082,iron)
   for(let i=0;i<8;i++)block(-20+i*.568,4.363,0,.074,.216,2.927,iron)
   block(-9.65,4.511,0,1.295,.246,.78,iron)
   block(-9.65,4.65,0,1.367,.063,.836,dark)
   block(-7,4.5,0,1.009,.196,1.725,steel)
   trim(-4.61,2.473,1.525,2.66,1.233,white,8)
   trim(-4.62,3.243,1.53,2.94,.168,cream)
   trim(-4.633,3.862,1.535,2.554,.79,dark)
   trim(-4.633,3.855,1.54,2.46,.706,white,10)
   trim(-4.8,3.855,1.546,.087,.745,teal)
   trim(-2.111,2.778,1.242,.734,.314,white,9)
   for(const s of sides){
     block(-3.122,3.83,s*.732,.068,.783,1.306,dark,0,undefined,10)
     block(-3.08,4.362,s*.799,.106,.302,.85,iron,0,undefined,9)
     block(-1.11,1.823,s*1.126,.26,.351,.401,iron)
     block(-.969,1.84,s*1.126,.055,.189,.218,'lamp')
     block(-5.47,3.82,s*1.57,.19,.33,.086,steel)
     for(const [u,w,n] of [[-13.536,14.63,10],[-1.86,2.349,3]]){
       block(u,2.593,s*1.587,w,.059,.052,'#ffc345')
       for(let i=0;i<=n;i++)block(u-w/2+i*w/n,2.073,s*1.587,.05,1.063,.048,i===0||i===n?'#ffc345':silver)
     }
     for(let i=0;i<3;i++){
       block(-.86,.612+i*.302,s*1.329,.73,.067,.511,steel)
       block(-20.67,.612+i*.302,s*1.329,.84,.067,.511,steel)
     }
     block(-.548,1.536,s*1.553,.051,2.058,.052,'#f8b845')
   }
   block(-1.148,2.77,0,.168,.698,.436,teal)
   for(const v of [2.621,2.913])block(-1.033,v,0,.087,.207,.225,'lamp')
   block(-.679,2.593,0,.066,.055,3.18,'#ffc749')
   block(-20.852,2.593,0,.06,.059,3.18,'#ffc749')
 }
 function ladder(x,z,top){
   for(const u of [-.238,.238])for(const s of sides)block(x+u,(top+1.024)*.5,s*z,.044,top-1.024,.057,iron)
   for(let k=1.19;k<top;k+=.354)trim(x,k,z+.031,.504,.057,silver)
 }
 function hopper(x,len,id){
   const paint=paints[id],L=len-1.82
   block(x,3.268,0,L,2.158,3.11,paint,0,id)
   block(x,4.459,0,L+.081,.258,3.196,paint,0,undefined,undefined,L-.09,2.169)
   block(x,4.593,0,L-.69,.115,1.078,steel)
   for(let k=-5;k<=5;k++){
     for(const s of sides)block(x+k*L/11,3.242,s*1.564,.082,2.236,.082,paint)
     trim(x+k*L/11-.063,3.246,1.56,.043,2.211,'#82796d')
   }
   for(let j=-1;j<=1;j++){
     const u=x+j*L*.289
     block(u,1.385,0,1.21,1.654,1.61,'#978b78',0,undefined,undefined,L*.282,3.073)
     block(u,.554,0,1.23,.176,1.743,iron)
   }
   for(const s of sides)block(x+s*(L/2-.27),1.65,0,.122,1.572,2.583,steel,s*-.57)
   ladder(x-L*.5+.365,1.58,4.321)
 }
 function tanker(x,len){
   const L=len-2.1,y=2.655,r=1.423,col=paints[2]
   // Lathed welded barrel and dished steel ends. Side stencils follow the curve.
   const ring=(u,k,a)=>[x+u,y+k*Math.sin(a),k*Math.cos(a)]
   function barrel(a,b,r0,r1,color,print=false){
     for(let j=-8;j<8;j++){
       const l=(j-.5)*Math.PI/8,h=(j+.5)*Math.PI/8
       const A=ring(a,r0,l),B=ring(b,r1,l),C=ring(b,r1,h),D=ring(a,r0,h)
       if(print&&j===0)face(A,B,C,D,white,2)
       else if(print&&j===-8)face(C,D,A,B,white,2)
       else if(!r1)face(A,B,D,null,color)
       else face(A,B,C,r0?D:null,color)
     }
   }
   barrel(-L*.5,L*.5,r,r,col,true)
   for(const s of sides){
     for(const [a,b,r0,r1] of [[0,.31,r,1.225],[.31,.533,1.225,.73],[.533,.603,.73,0]]){
       if(s===1)barrel(L/2+a,L/2+b,r0,r1,col)
       else barrel(-L/2-b,-L/2-a,r1,r0,col)
     }
     for(const u of [2.3,5.56])barrel(s*u-.056,s*u+.056,r+.016,r+.016,'#4a5253')
     block(x,4.581,s*.68,2.38,.05,.052,silver)
     for(const u of [-1.143,1.143])block(x+u,4.315,s*.68,.058,.54,.056,silver)
   }
   block(x,4.07,0,2.41,.092,1.53,steel)
   block(x,4.247,0,.89,.33,.868,iron);block(x,4.416,0,.958,.081,.913,steel)
   ladder(x+1.09,1.421,4.136)
   for(const s of sides)block(x+1.09,4.14,s*1.05,.527,.085,.86,steel)
 }
 function boxcar(x,len,id){
   const paint=paints[id],L=len-.98
   block(x,2.89,0,L,3.34,3.077,paint,0,id)
   block(x,4.578,0,L+.069,.163,3.159,silver,0,undefined,undefined,L,2.387)
   for(const s of sides)for(let i=0;i<13;i++)if(i<5||i>7){
     const u=x+(i-6)*(L-.11)/12
     if(i===0||i===12)block(u,2.889,s*1.556,.095,3.37,.117,paint)
     else{
       block(u,1.674,s*1.556,.095,.901,.117,paint)
       block(u,4.072,s*1.556,.095,1.004,.117,paint)
     }
   }
   const door=id===3?'#702d20':'#425960'
   trim(x,2.884,1.578,3.478,3.27,door)
   for(let k=0;k<7;k++)trim(x,1.42+k*.479,1.59,3.443,.072,iron)
   trim(x-.128,2.896,1.59,.091,3.19,silver)
   trim(x,4.464,1.601,5.138,.098,iron)
   trim(x-.79,2.628,1.604,1.287,.104,silver)
   ladder(x-L*.5+.399,1.576,4.468)
 }
 function intermodal(x,len,id){
   const count=id===4?1:2,L=count===1?12.194:6.058
   for(let j=0;j<count;j++){
     const u=x+(j-(count-1)*.5)*(L+.095)
     block(u,2.624,0,L,2.725,2.452,paints[id],0,id)
     for(const s of sides){
       for(const v of [1.309,3.974])block(u,v,s*1.235,L,.108,.101,paints[id])
       for(const v of [-1.17,-.46,.46,1.17])block(u+s*(L*.5+.017),2.623,v,.059,2.726,.061,steel)
       for(const k of [-1,1])block(u+s*(L*.5-.045),2.621,k*1.231,.128,2.72,.114,paints[id])
     }
     if(id===5){
       for(let k=0;k<16;k++)trim(u+(k-7.5)*.357,2.627,1.235,.049,2.516,'#85361f')
     }
   }
   trim(x,1.01,1.512,len-.8,.275,'#c49945')
   for(let k=-6;k<=6;k++)trim(x+k,1.048,1.529,.373,.1,cream)
 }
 let length=0
 const units=[]
 for(const [id,L] of [21.6,17.4,16.6,16.5,14.4,15,17,17.5].entries()){
   const x=-length-L/2,first=axles.length;length+=L
   if(id===0)engine(x,L)
   else{
    trucks(x,L)
    if(id===1||id===6)hopper(x,L,id)
    else if(id===2)tanker(x,L)
    else if(id===3||id===7)boxcar(x,L,id)
    else intermodal(x,L,id)
   }
   if(id===7)block(-length+.351,1.497,0,.138,.464,.241,'#a64137')
   const body=new T.Mesh(geometry().translate(-x,0,0),material)
   body.name=['Diesel 4172','Hopper','Tanker','Boxcar','Container','Intermodal','Hopper','Boxcar'][id]
   body.receiveShadow=true
   group.add(body)
   units.push({body,x,L,span:L*.5-(id?2.43:3.85),wheels:axles.slice(first).map(v=>v-x)})
   b=batch()
 }
 // Standard-gauge wheelsets, one instanced rotation for each axle.
 const wheel=(z,a)=>[.46*Math.cos(a),.46*Math.sin(a),z]
 for(const s of sides){
   const front=s*.798,rear=s*.638
   for(let i=0;i<12;i++){
     const a=s*i*Math.PI/6,f=s*(i+1)*Math.PI/6
     const A=wheel(front,a),B=wheel(front,f),C=wheel(rear,f),D=wheel(rear,a)
     face(A,D,C,B,steel)
     face([0,0,front],A,B,null,i===1?'#785848':'#42352e')
     face([0,0,rear],C,D,null,iron)
   }
 }
 const wheels=new T.InstancedMesh(geometry(),material,axles.length)
 // Instance positions change across the entire route, not just within one vehicle.
 wheels.frustumCulled=false;wheels.name='Wheelsets';group.add(wheels)
 // A projected contact shadow moves with each car without regenerating
 // the full city shadow map on every wheel rotation.
 const wash=document.createElement('canvas');wash.width=128;wash.height=64
 const pen=wash.getContext('2d')
 for(let i=0;i<8;i++){pen.fillStyle='rgba(15,18,22,.092)';pen.fillRect(i,1+i,128-i*2,62-i*2)}
 const shadow=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),new T.MeshBasicMaterial({
  map:new T.CanvasTexture(wash),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1
 }),units.length)
 shadow.frustumCulled=false;group.add(shadow)
 const matrix=new T.Matrix4(),relative=new T.Matrix4(),scale=new T.Vector3()
 const joints=new T.InstancedMesh(new T.BoxGeometry(1,.225,.24),new T.MeshStandardMaterial({color:'#473933',roughness:.7,metalness:.5,envMapIntensity:.6}),units.length-1)
 joints.frustumCulled=false;group.add(joints)
 const last=new T.Vector3(),next=new T.Vector3(),delta=new T.Vector3(),axis=new T.Vector3(1,0,0)
 const spin=new T.Quaternion(),mid=new T.Vector3()
 const a=new T.Vector3(),b2=new T.Vector3()
 group.userData.length=length
 group.userData.follow=(track,head)=>{
   let j=0,k=0
   relative.makeRotationZ(-head/.46)
   for(const unit of units){
     const {body,x,span}=unit
     track.at(head+x-span,a);track.at(head+x+span,b2)
     const dx=b2.x-a.x,dz=b2.z-a.z,dy=b2.y-a.y
     body.position.addVectors(a,b2).multiplyScalar(.5)
     body.rotation.set(0,-Math.atan2(dz,dx),Math.atan2(dy,Math.hypot(dx,dz)),'YXZ')
     body.updateMatrix()
     if(k){
      next.set(unit.L/2-.31,.89,0).applyMatrix4(body.matrix)
      mid.addVectors(next,last).multiplyScalar(.5)
      delta.subVectors(last,next)
      scale.set(delta.length(),1,1)
      spin.setFromUnitVectors(axis,delta.normalize())
      joints.setMatrixAt(k-1,matrix.compose(mid,spin,scale))
     }
     last.set(.31-unit.L/2,.89,0).applyMatrix4(body.matrix)
     matrix.copy(body.matrix).scale(scale.set(span*2+(unit===units[0]?8:5),1,5.64))
     matrix.elements[12]+=.69;matrix.elements[13]+=.019;matrix.elements[14]-=.78
     shadow.setMatrixAt(k++,matrix)
     for(const u of unit.wheels){
      matrix.multiplyMatrices(body.matrix,relative.setPosition(u,.46,0))
      wheels.setMatrixAt(j++,matrix)
     }
   }
   wheels.instanceMatrix.needsUpdate=true;shadow.instanceMatrix.needsUpdate=true;joints.instanceMatrix.needsUpdate=true
 }
 return group
}
