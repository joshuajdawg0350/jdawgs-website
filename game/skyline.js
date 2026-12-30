'use strict'
// The roof tile carries constant coordinates instead of an image. This
// preserves the street atlas and avoids a new material on every building.
function roofFinish(angle=0,kind='membrane'){
 const theta=((angle/Math.PI)%1+1)%1
 return {u:.02+.96*theta,v:kind==='shingles'?.2:kind==='metal'?.8:.5}
}
// Shared service bays for foreground, middle distance and the skyline.
// Keep the original primary fan bank and glazing clear, even on L-shaped lots.
function plantBays(x,z,w,d,A,pts,hash,emit){
 if(w*d<820||Math.min(w,d)<10)return
 const C=Math.cos(A),S=Math.sin(A)
 const side=hash%2?-1:1,ax=w>23?side*w*.21:0,az=d>21?d*.18:0
 const nx=Math.min(9,Math.max(1,Math.round(w/16))),nz=Math.min(8,Math.max(1,Math.round(d/16)))
 const limit=Math.min(29,Math.ceil(w*d/575))
 let used=0
 // A finer second search is only needed for narrow or irregular footprints.
 for(let pass=0;pass<2&&!used;pass++){
 const cols=pass?Math.max(1,Math.floor(w/10)):nx,rows=pass?Math.max(1,Math.floor(d/10)):nz
 for(let j=0;j<rows&&used<limit;j++)for(let i=0;i<cols&&used<limit;i++){
  const u=((i+.5)/cols-.5)*w,v=((j+.5)/rows-.5)*d
  if(Math.abs(u-ax)<14&&Math.abs(v-az)<9||Math.abs(u+ax)<14&&Math.abs(v+az)<7)continue
  const X=x+C*u-S*v,Z=z+S*u+C*v
  let inside=false
  for(let a=0,b=pts.length-1;a<pts.length;b=a++){
   const p=pts[b],q=pts[a],dx=q.x-p.x,dz=q.y-p.y
   if((p.y>Z)!==(q.y>Z)&&X<p.x+(Z-p.y)*dx/dz)inside=!inside
   const t=Math.max(0,Math.min(1,((X-p.x)*dx+(Z-p.y)*dz)/(dx*dx+dz*dz||1)))
   if((X-p.x-t*dx)**2+(Z-p.y-t*dz)**2<25){inside=false;break}
  }
  if(inside){emit(X,Z,(hash+i*7+j*13)%6);used++}
 }
 }
}
// Shared atlas finishes, so the roof plant streams with the block it sits on.
function RoofWorks({tile,ink,plane,box,post}){
 const pane=tile(()=>ink('#fff',0,0,256,256))
 const roof=tile(()=>ink('#fff',0,0,256,256))
 const flutes=tile(()=>{
  ink('#b7baba',0,0,256,256)
  for(let i=0;i<15;i++){ink('#495357',2,4+i*17,252,10);ink('#d5d6d2',1,11+i*17,254,2)}
  for(let x of [1,127,252])ink('#d9d7cc',x,0,5,256)
 })
 const intake=tile(q=>{
  ink('#cecdc2',0,0,256,256)
  // Compensate for the rectangular fan deck so both guards stay round.
  ink('#737c7b',126,2,3,252)
  ink('#ededdf',129,2,2,252)
  for(const x of [68,187]){
   q.save();q.translate(x,128);q.scale(1,3.38/2.06);q.translate(-x,-128)
   function disk(r,c){q.beginPath();q.arc(x,128,r,0,Math.PI*2);q.fillStyle=c;q.fill()}
   disk(58,'#878987');disk(54,'#343e40')
   for(let i=0;i<6;i++){
    q.save();q.translate(x,128);q.rotate(Math.PI*i/3);q.fillStyle='#6c7674'
    q.beginPath();q.ellipse(23,0,22,9,.34,0,Math.PI*2);q.fill();q.restore()
   }
   for(let r=11;r<55;r+=7){
    q.strokeStyle='#a8afac';q.lineWidth=1.8;q.beginPath();q.arc(x,128,r,0,Math.PI*2);q.stroke()
   }
   for(let k=0;k<4;k++){
    q.save();q.translate(x,128);q.rotate(k*Math.PI/2+.4)
    ink('#c4c9c4',5,-1,51,2);q.restore()
   }
   disk(8,'#c0bfb3');disk(4,'#787f7d');q.restore()
   for(const i of [-1,1])for(const j of [-1,1]){
    ink('#5d686a',x+50*i-2,126+84*j,4,5)
   }
  }
  for(let y of [15,225])for(let i=0;i<3;i++)ink('#777974',11,y+i*5,234,2.2)
 })
 const skylight=tile(q=>{
  const l=q.createLinearGradient(17,0,210,256)
  l.addColorStop(0,'#b0cad5');l.addColorStop(.7,'#498798');l.addColorStop(.72,'#83b7c0');l.addColorStop(1,'#3c606b')
  ink(l,0,0,256,256)
  for(let i=0;i<=4;i++){ink('#e9e9df',i*63,0,5,256);ink('#3d4649',i*63+4,0,2,256)}
  for(let i of [4,128,250])ink('#e4e6dc',0,i,256,6)
 })
 function unit(x,y,z,A,size=1,detail=true){
  plane(x,y+.041,z,3.96*size,2.5*size,'#53585a',A)
  box(x,y+.136,z,3.56*size,.23,2.23*size,'#434d51',A)
  const top=y+.235+1.02*size
  box(x,y+.235+size*.51,z,3.38*size,1.02*size,2.06*size,'#c0c8c9',A,flutes,flutes,detail?0:intake)
  // Overhung, folded edge above the louver bank.
  if(detail)box(x,top+.054*size,z,3.51*size,.112*size,2.14*size,'#ecece9',A,0,0,intake)
  if(size>=1.2){
   const c=Math.cos(A)*size,s=Math.sin(A)*size
   box(x+c*1.21-s*1.061,y+.59*size+.23,z+s*1.21+c*1.061,.69*size,.79*size,.145*size,'#929d9d',A)
   box(x+c*1.21-s*1.15,y+.69*size+.23,z+s*1.21+c*1.15,.31*size,.21*size,.067*size,'#4d5655',A)
  }
 }
 function service(x,z,H,w,d,A,points,hash,distant=false,hasCoping=false,chapel=null){
  const c=Math.cos(A),s=Math.sin(A)
  // Fit equipment to the actual roof ring, including courtyard cutouts.
  function fits(x,z,r){
   let ok=false
   for(let i=0,j=points.length-1;i<points.length;j=i++){
    const a=points[j],b=points[i],u=b.x-a.x,v=b.y-a.y
    if((a.y>z)!==(b.y>z)&&x<(z-a.y)*u/v+a.x)ok=!ok
    const t=Math.min(1,Math.max(0,((x-a.x)*u+(z-a.y)*v)/(u*u+v*v||1)))
    if((x-a.x-t*u)**2+(z-a.y-t*v)**2<r*r)return false
   }
   return ok
  }
  if(!hasCoping&&!distant&&(w*d>435||H>14)){
   // Coping and internal shadow of the parapet.
   for(let i=0;i<points.length;i++){
    const a=points[i],b=points[(i+1)%points.length],u=b.x-a.x,v=b.y-a.y,l=Math.hypot(u,v)
    if(l<2.1)continue
    const X=(a.x+b.x)/2,Z=(a.y+b.y)/2,rot=Math.atan2(v,u)
    box(X,H+.129,Z,l+.09,.303,.252,'#b3ac9e',rot)
    plane(X,H+.29,Z,l+.18,.362,'#e5e1d3',rot)
   }
  }
  if(w<9||d<8)return
  const deep=d>21,wide=w>23,bulk=w*d>1250
  const start=wide?(hash%2?-1:1)*w*.21:0
  const v=deep?d*.18:0
  const pos=(i,j)=>[x+c*i-s*j,z+s*i+c*j]
  if(chapel){
   // Low glazed lanterns on the flat wings. Leave the sanctuary front,
   // portico and steeple clear even on an angled or recessed entrance.
   const {X,Z,A:front,span}=chapel
   const placed=[]
   const limit=Math.min(6,Math.ceil(w*d/650))
   for(const row of [0,-.235,.235])for(const col of [-.24,.24,0,-.39,.39]){
    const [u,b]=pos(w*col,d*row)
    const ax=u-X,az=b-Z
    if(Math.abs(ax*Math.cos(front)+az*Math.sin(front))<span*.5+4&&
       Math.abs(az*Math.cos(front)-ax*Math.sin(front))<10)continue
    if(!fits(u,b,3.36))continue
    if(placed.some(([a,j])=>Math.hypot(a-u,j-b)<6.85))continue
    plane(u,H+.036,b,5.75,3.0,'#3a4244',A)
    box(u,H+.22,b,5.44,.41,2.76,'#9d9c90',A)
    box(u,H+.485,b,5.24,.15,2.56,'#97bac4',A,0,0,skylight)
    for(let j=-2;j<=2;j++)box(u+c*j*1.3,H+.595,b+s*j*1.3,.094,.115,2.67,'#d6d6c9',A)
    placed.push([u,b])
    if(placed.length>=limit)return
   }
   return
  }
  // Daylight monitors on older Walnut and South Street roofs. The
  // setback leaves the supply runs and the edge of each parcel clear.
  if(!distant&&w*d<820&&deep&&w>13&&H>6&&Math.abs(x-90)<280&&Math.abs(z-144)<260){
   const [u,b]=pos(0,-d*.254)
   if(fits(u,b,3.89)){
    plane(u,H+.052,b,7.1,3.5,'#59504a',A)
    box(u,H+.29,b,6.68,.52,3.1,'#987758',A)
    box(u,H+.59,b,6.52,.16,2.85,'#b4d7d6',A,0,0,skylight)
    for(let j=-2;j<=2;j++)box(u+c*j*1.29,H+.707,b+s*j*1.29,.107,.15,3.02,'#e7dcc0',A)
   }
  }
  const count=bulk?Math.min(4,Math.floor(w/16)+1):wide&&deep?2:1
  let placed=0
  for(let i=0;i<count;i++){
   const [u,b]=pos(start+(i-(count-1)/2)*4.78,v)
   if(!fits(u,b,2.71))continue
   placed++
   if(distant){
     // One shell per unit keeps the fan banks in place across the drone's detail boundary.
     const size=bulk?1.1:.81,height=.235+size*1.02
     box(u,H+height*.5,b,3.38*size,height,2.06*size,'#c0c8c9',A,flutes,flutes,intake)
     continue
   }
   unit(u,H,b,A,bulk?1.1:.81,i===0&&(bulk||H>14))
   if(deep&&fits(u+s*2.4,b-c*2.4,1.71)){
    // The duct penetrates even the smaller cabinet. Folded seams,
    // roof flashing and a louvered termination fit the same tested strip.
    plane(u+s*2.19,H+.033,b-c*2.19,1.06,2.91,'#555f60',A)
    box(u+s*2.05,H+.47,b-c*2.05,.74,.51,2.66,'#b1b9b6',A)
    box(u+s*3.32,H+.416,b-c*3.32,.88,.84,.52,'#c5c8c5',A,0,flutes)
    if(i===0&&(bulk||H>14)){
     for(const r of [1.39,2.61])
      box(u+s*r,H+.47,b-c*r,.829,.608,.103,'#858f91',A)
     box(u+s*3.32,H+.895,b-c*3.32,1.02,.126,.69,'#e1e1da',A)
    }
   }
  }
  // A concave footprint can reject every centered bay. Try a smaller
  // cabinet on one of the shoulders, using the same setback at both LODs.
  if(!placed&&w*d>=170&&w*d<820){
   for(const side of [-.27,.27,0]){
    const [u,b]=pos(w*side,0)
    if(!fits(u,b,2.06))continue
    if(distant)box(u,H+.49,b,2.47,.98,1.51,'#b6c2c2',A,flutes,flutes,intake)
    else unit(u,H,b,A,.73,false)
    break
   }
  }
  plantBays(x,z,w,d,A,points,hash,(u,b,type)=>{
   const deck=(dx,dz,y,W,h,D,color,wall=0,cap=0)=>box(u+c*dx-s*dz,H+y,b+s*dx+c*dz,W,h,D,color,A,wall,wall,cap)
   // Shadow skirt and raised rubber service pads.
   plane(u,H+.048,b,7.1,4.7,'#575c5d',A)
   if(type===1&&hash%3===0){
    // Metal-framed photovoltaic arrays on large, clear commercial roofs.
    deck(0,0,.25,6.66,.28,4.08,'#95abb5')
    deck(0,0,.43,6.44,.12,3.89,'#244465')
    for(let i=-2;i<=2;i++)deck(i*1.08,0,.51,.052,.045,3.91,'#94a8b7')
    deck(0,0,.51,6.51,.045,.063,'#b4c7cc')
   }else if(type===4){
    deck(0,0,.45,5.68,.88,3.22,'#79aebe',0,skylight)
    if(!distant)for(const k of [-1,1])deck(0,k*1.58,.92,5.78,.11,.13,'#dcdfd8')
   }else if(type===5){
    deck(0,0,.32,5.2,.6,2.47,'#929490',flutes)
    for(const k of [-1,1]){
     post(u+c*k*1.4,H+1,b+s*k*1.4,.72,1.06,'#595f60')
     post(u+c*k*1.4,H+1.57,b+s*k*1.4,.94,.23,'#c9cecb')
    }
   }else{
    if(distant)deck(-.8,0,.8,4.21,1.6,2.58,'#c9cbc7',flutes,intake)
    else unit(u-c*.8,H,b-s*.8,A,1.25)
    deck(2.15,0,.69,2.18,.82,1.14,'#a4adab')
    deck(3.03,0,.54,.84,1.06,1.56,'#727b7f',flutes)
    if(!distant){
     deck(3.03,0,1.13,.99,.16,1.75,'#ced3d0')
     for(const k of [1.62,2.34])deck(k,0,.69,.088,.91,1.23,'#677174')
     deck(0,1.89,.063,6.45,.035,.56,'#a5a69c')
    }
   }
  })
  if(distant||!deep||!wide)return
  for(let i=0;i<(bulk?3:1);i++){
   const [u,b]=pos(-start+(i-1)*5.95,-v)
   if(!fits(u,b,3.41))continue
   if(hash%3){
    box(u,H+.24,b,4.92,.56,2.74,'#6c7579',A,0,0,skylight)
    if(i===0&&H>14)box(u,H+.562,b,4.98,.096,.126,'#dfdfd1',A)
   }else{
    box(u,H+.12,b,3.2,.29,2.5,'#64645f',A)
    for(const j of [-1,1]){
     post(u+c*j*.73,H+.73,b+s*j*.73,.38,1.08,'#a4aaa6')
     if(i===0)box(u+c*j*.73,H+1.045,b+s*j*.73,.82,.248,.82,'#666f70',A,flutes,flutes)
     post(u+c*j*.73,H+1.28,b+s*j*.73,.49,.146,'#69767c')
    }
   }
  }
 }
 return {pane,roof,intake,unit,service,skylight,flutes}
}

// The octagonal shaft is recessed between paired bronze piers. An oversailing
// top floor, a deep shadow reveal and a ribbed crown break the silhouette.
function SpringfieldTowers({facade,box,plane,post,shape,crown,clearRoad,works}){
 const {pane,roof,flutes,unit,skylight}=works,pi=Math.PI
 const dark='#242a2b',shade='#443931',copper='#8f7660',light='#c6b59e',ivory='#e8e2d4'
 // Decode once per city build. The existing city batches own the final
 // triangles, so these modules add no individual scene nodes or materials.
 const workshop={}
 function detail(key,x,y,z,A,size=1){
  if(!workshop[key])workshop[key]=towerParts[key].map(([finish,count,encoded])=>{
   const bytes=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0))
   const geo=new T.BufferGeometry()
   const points=Float32Array.from(new Int16Array(bytes.buffer,0,count*3),v=>v*.001)
   geo.setAttribute('position',new T.BufferAttribute(points,3))
   geo.setIndex(new T.BufferAttribute(new Uint16Array(bytes.buffer,count*6),1))
   const flat=geo.toNonIndexed()
   flat.computeVertexNormals();geo.dispose()
   return [flat,finish]
  })
  for(const [mesh,finish] of workshop[key])shape(x,y,z,mesh,size,size,size,finish,0,-A,0)
 }
 function roofDeck(x,z,H,w,d,A,large){
  const {b,pos,pole}=facade(x,z,A)
  plane(x,H+.06,z,w,d,'#8b8d87',A,roof)
  for(let j of [-1,1]){
   b(j*(w-.29)/2,H+.35,0,.31,.73,d,light)
   b(0,H+.35,j*(d-.29)/2,w,.73,.31,light)
   b(j*(w-.29)/2,H+.75,0,.46,.091,d,ivory)
   b(0,H+.75,j*(d-.29)/2,w,.091,.46,ivory)
  }
  const hh=large?3.84:2.64
  b(-2,H+hh/2,-.7,w*.364,hh,d*.38,shade,flutes,flutes)
  b(-2,H+hh,-.7,w*.364+.45,.27,d*.38+.41,'#b6b5a9')
  b(-2,H+hh+.182,-.7,w*.33,.13,d*.33,'#89897e')
  // Seat all isolation pads on the raised mechanical deck, clear of
  // the existing twin masts and the clerestory on the lower roof.
  const deck=H+hh+.247
  for(const side of [-1,1]){
   const [fx,fz]=pos(-2+side*w*.075,d*.059)
   detail('extractor',fx,deck,fz,A,large?1.21:1)
  }
  const [mx,mz]=pos(-2,d*-.112)
  detail('relay',mx,deck,mz,A,large?1.14:.94)
  for(let i of [-1,0,1]){
   const [u,v]=pos(w*.342,i*d*.18)
   unit(u,H+.06,v,A,1.24)
   b(w*.28,H+.54,i*d*.18,w*.22,.71,1.02,'#aab4b5')
   b(w*.23,H+.59,i*d*.18,.25,.85,1.16,ivory)
   const [r,s]=pos(i*5.73,-d*.336)
   box(r,H+.43,s,4.72,.78,2.59,'#aaa896',A,0,0,skylight)
  }
  for(let i of [-1,1]){
   pole(-w*.341,H+1.41,i*3.52,.46,2.77,'#888b83')
   pole(-w*.341,H+2.84,i*3.52,.61,.19,'#525d5b')
  }
  if(large){
   for(const i of [-1,1]){
    pole(i*4,H+hh+2.1,-1,.115,4.22,'#4d5052')
    pole(i*4,H+hh+4.31,-1,.168,.265,'#bd4b2e')
    for(let k=0;k<3;k++)b(i*4,H+hh+2.34+k*.51,-1,1.82,.061,.088,ivory)
   }
   for(let i=-9;i<=9;i+=3){
    b(i,H+.52,11,.092,.91,.091,dark)
    if(i<9)b(i+1.5,H+.94,11,3,.09,.089,light)
   }
  }
 }
 function garden(x,z,n,A){
  const {b,pos}=facade(x,z,A)
  if(![-1,0,1].every(j=>clearRoad(...pos(j*(n/2+.5),0),1.6)))return
  b(0,.166,0,n,.4,2.71,'#9a8f7e');b(0,.385,0,n-.28,.09,2.46,'#4d3b30')
  for(let i=0;i<n-1;i++){
   const [x,z]=pos(i-n/2+.93,.24*Math.sin(i*3))
   crown(x,.854,z,.75+.15*Math.sin(i*2.18),i%3?'#45733d':'#769440',1)
   if(i%4===1){
    post(x,1.59,z,.122,2.43,shade)
    crown(x,3.33,z,1.53,'#628446',1.3)
    crown(x-.64,3.95,z+.32,1.09,'#8da647',1.16)
   }
  }
 }
 const X=887,Z=-56
 function level(y,h,w,d,cut,color,t=0){
  box(X,y,Z,w-cut*2,h,d,color,0,t,t)
  box(X,y,Z,w,h,d-cut*2,color,0,t,t)
  for(let i of [-1,1])for(let j of [-1,1]){
   const A=i*j*pi*.25
   box(X+i*(w*.5-cut*.75),y,Z+j*(d*.5-cut*.75),cut*.705,h,cut*1.4142,color,A,t,t)
  }
 }
 level(3.84,7.71,43,38,5,'#dad0ba',pane)
 level(39.21,62.98,37,33,5.4,'#54677c',pane)
 for(let i=0;i<20;i++){
  const y=7.88+i*3.145
  level(y,.142,37.13,33.13,5.4,dark)
 }
 for(let y of [7.55,8.17,70.79])level(y,.45,38.2,34.2,5.4,shade)
 for(let a=0;a<4;a++){
  const {b,pole}=facade(X,Z,a*pi/2),r=a%2?18.5:16.5,w=a%2?33:37
  for(let i=0;i<20;i++){
   const y=8.62+3.145*i
   b(0,y,r+.025,w-10.84,.98,.16,i%3?'#324050':'#394a58')
   for(let u of [-8.4,0,8.4])b(u,y+1.31,r+.07,2.75,.09,.13,'#83909b')
  }
  for(let j of [-1,1]){
   b(j*4.26,42.12,r+.73,2.01,73.7,3.19,copper)
   b(j*4.31,42.12,r+2.39,1.64,73.75,.32,shade)
   for(let k of [-1,1])b(j*4.31+k*.68,42.12,r+2.59,.081,73.75,.125,light)
   b(j*3.22,37,r+.12,.35,62,.33,dark)
   b(j*5.39,40.3,r+.14,.27,64,.46,shade)
   for(let i=0;i<3;i++)b(j*(7.48+1.69*i),39.45,r+.07,.092,62.1,.165,dark)
   pole(j*6.27,2.52,r+5.76,.33,5.05,shade)
   b(j*(w*.5-4.7),3.61,r+1.21,.76,7.2,2.64,copper)
  }
  b(0,5.04,r+4.58,15,.46,6.03,shade)
  b(0,5.32,r+4.58,15.3,.148,6.29,light)
  b(0,2.13,r+2.55,7.87,4.26,.52,dark)
  for(let i=-2;i<3;i++)b(i*1.44,2.11,r+2.94,1.31,3.86,.24,'#f8f7ee',pane)
 }
 level(71.47,1.13,42.95,38.2,2.12,shade)
 level(73.98,4.07,42.28,38,2.09,'#d2e2eb',pane)
 level(76.16,.45,43,38.6,1.91,copper)
 level(78.19,3.76,42.73,38.3,1.93,shade)
 for(let i=0;i<4;i++){
  const f=facade(X,Z,i*pi/2),r=i%2?21.4:19.2
  const bays=i%2?12:14
  for(let j=0;j<bays;j++){
   const [x,z]=f.pos((j-(bays-1)/2)*2.7,i%2?21.36:19.145)
   detail('bronze',x,76.41,z,i*pi/2)
  }
  for(let j=-14;j<=14;j+=2)f.b(j,73.92,r-.11,.113,3.9,.26,dark)
  f.b(0,80.17,r-.92,i%2?34:38,.25,2.03,copper)
 }
 roofDeck(X,Z,80.04,40.38,35.9,0,true)
 facade(X,Z).name(0,6.089,24.18,14.6,1.47,'HAMMONS TOWER',dark,ivory)
 for(let j of [-1,1]){
  garden(X+j*16,Z+23,13,0)
  garden(X+j*25,Z,24,pi/2)
  garden(X+j*11,Z-24,15,0)
 }
 // Separate floor modules distinguish the hotel, residences and south offices.
 for(const [x,z,w,d,n,H,A,trim,name] of [
  [2574,3131,54,30,10,39.7,-pi/2,'#ded8cc','PLAZA TOWERS'],
  [833,359,42,31,18,52.7,0,'#c69c77','SUNVILLA TOWER'],
  [810,120,69,54,9,32.58,pi,'#c9b699','UNIVERSITY PLAZA']]){
  const {b}=facade(x,z,A),hotel=x===810,residence=x===833
  b(0,H/2,0,w,H,d,residence?'#677888':hotel?'#92a5ac':'#648599',pane,pane)
  for(let i=1;i<=n;i++){
   const y=i*H/n
   b(0,y-.28,0,w+.43,hotel?1.32:residence?.56:.7,d+.39,trim)
   b(0,y-.67,0,w+.51,.093,d+.44,shade)
  }
  for(const j of [-1,1]){
   for(let k=-w/2;k<=w/2;k+=hotel?3.44:residence?3.5:4.5)
    b(k,H*.5,j*d*.5,hotel?.48:residence?1.5:.31,H,.64,trim)
   for(let k=-d/2;k<=d/2;k+=3.82)b(j*w*.5,H*.5,k,.63,H,residence?2.2:.4,trim)
   if(residence)b(j*16,H*.5,0,5.87,H,d+1.16,'#b28669')
   if(hotel)for(let i of [-1,1])b(j*(w*.5-1),H/2,i*(d*.5-.91),3.18,H+1.6,2.9,'#a6795a')
  }
  for(const j of [-1,1]){
   for(let k=1;k<=n;k++){
    const y=(k-.5)*H/n
    if(residence){
     for(const u of [-16,16]){
      b(u,y,j*(d*.5+.59),2.86,1.74,.16,'#49525c')
      b(u,y-.91,j*(d*.5+.68),3.13,.16,.39,ivory)
      b(u,y,j*(d*.5+.71),.11,1.74,.12,ivory)
     }
    }else{
     b(0,y-H/n*.29,j*(d*.5+.09),w-.41,.78,.2,'#375160')
     b(j*(w*.5+.09),y-H/n*.29,0,.2,.78,d-.5,'#375160')
    }
   }
   if(!residence)for(let k=-w/2+2.25;k<w/2;k+=4.5)b(k,H/2,j*(d*.5+.16),.119,H,.19,'#cfdbd9')
   b(0,H+.19,j*d*.5,w+.94,.68,1.05,trim)
   b(j*w*.5,H+.19,0,1.04,.68,d+.94,trim)
  }
  b(0,4.25,d*.5+2.12,19,.53,6,shade)
  for(const j of [-1,1])b(8*j,2,d*.5+4.55,.57,4,.63,trim)
  facade(x,z,A).name(0,5.21,d*.5+5.16,17.3,1.55,name,dark,ivory)
  // Walks and planted foundation strips in the side and rear setbacks.
  const site=facade(x,z,A)
  for(const j of [-1,1]){
    const [u,v]=site.pos(j*(w/2+2.35),0)
    garden(u,v,d*.77,A+pi/2)
    const [r,s]=site.pos(j*w*.24,-d/2-2.28)
    garden(r,s,w*.39,A)
    for(let t=-2;t<=2;t++){
      const [px,pz]=site.pos(j*(w/2+4.94),t*d/5)
      if(clearRoad(px,pz,1.48))plane(px,.045,pz,2.23,d/5-.07,'#c5bdac',A)
    }
  }
  roofDeck(x,z,H+.11,w,d,A,false)
  for(const j of [-1,1]){
   const [u,v]=facade(x,z,A).pos(j*.33*w,d*.5+4.1)
   garden(u,v,w*.258,A)
  }
 }
 for(const parts of Object.values(workshop))for(const [mesh] of parts)mesh.dispose()
}

// BEGIN tower-workshop
const towerParts={"extractor":[["#535f63",124,"NPkAAGYDzAYAAGYDzAYAAEIENPkAAEIENPmuAEIEzAauAEIEzAauAGYDNPmuAGYDNPkAAL77zAYAAL77zAYAAJr8NPkAAJr8NPmuAJr8zAauAJr8zAauAL77NPmuAL77Ff8uAwAAQv8uA3b/t/8uAyH/SQAuAyH/vgAuA3b/6wAuAwAAvgAuA4oASQAuA98At/8uA98AQv8uA4oAQv+SBHb/Ff+SBAAAQv+SBIoAt/+SBN8ASQCSBN8AvgCSBIoA6wCSBAAAvgCSBHb/SQCSBCH/t/+SBCH/wvq9BOj/PgW9BOj/PgW9BBgAwvq9BBgAwvr7BBgAPgX7BBgAPgX7BOj/wvr7BOj/TP29BH8EigK9BGn7tAK9BIH7dv29BJcEdv37BJcEtAL7BIH7igL7BGn7TP37BH8EigK9BJcETP29BIH7dv29BGn7tAK9BH8EtAL7BH8Edv37BGn7TP37BIH7igL7BJcETwPtBAAADwPtBLz+DwMaBbz+TwMaBQAAVwLtBKn9VwIaBan9RAHtBPH8RAEaBfH8AADtBLH8AAAaBbH8vP7tBPH8vP4aBfH8qf3tBKn9qf0aBan98fztBLz+8fwaBbz+sfztBAAAsfwaBQAA8fztBEQB8fwaBUQBqf3tBFcCqf0aBVcCvP7tBA8DvP4aBQ8DAADtBE8DAAAaBU8DRAHtBA8DRAEaBQ8DVwLtBFcCVwIaBVcCDwPtBEQBDwMaBUQB5QIaBc3+IgMaBQAANwIaBcn9MwEaBRv9AAAaBd78zf4aBRv9yf0aBcn9G/0aBc3+3vwaBQAAG/0aBTMByf0aBTcCzf4aBeUCAAAaBSIDMwEaBeUCNwIaBTcC5QIaBTMB5QLtBM3+IgPtBAAANwLtBMn9MwHtBBv9AADtBN78zf7tBBv9yf3tBMn9G/3tBM3+3vztBAAAG/3tBDMByf3tBDcCzf7tBOUCAADtBCIDMwHtBOUCNwLtBDcC5QLtBDMBAAABAAIAAAACAAMABAAFAAYABAAGAAcAAwACAAUAAwAFAAQAAgABAAYAAgAGAAUAAQAAAAcAAQAHAAYAAAADAAQAAAAEAAcACAAJAAoACAAKAAsADAANAA4ADAAOAA8ACwAKAA0ACwANAAwACgAJAA4ACgAOAA0ACQAIAA8ACQAPAA4ACAALAAwACAAMAA8AEAARABIAEgATABQAFAAVABYAFgAXABgAGAAZABAAEAASABQAFAAWABgAFAAYABAAGgAbABwAHAAdAB4AHgAfACAAIAAhACIAIgAjABoAGgAcAB4AHgAgACIAHgAiABoAEAAZABwAEAAcABsAGQAYAB0AGQAdABwAGAAXAB4AGAAeAB0AFwAWAB8AFwAfAB4AFgAVACAAFgAgAB8AFQAUACEAFQAhACAAFAATACIAFAAiACEAEwASACMAEwAjACIAEgARABoAEgAaACMAEQAQABsAEQAbABoAJAAlACYAJAAmACcAKAApACoAKAAqACsAJwAmACkAJwApACgAJgAlACoAJgAqACkAJQAkACsAJQArACoAJAAnACgAJAAoACsALAAtAC4ALAAuAC8AMAAxADIAMAAyADMALwAuADEALwAxADAALgAtADIALgAyADEALQAsADMALQAzADIALAAvADAALAAwADMANAA1ADYANAA2ADcAOAA5ADoAOAA6ADsANwA2ADkANwA5ADgANgA1ADoANgA6ADkANQA0ADsANQA7ADoANAA3ADgANAA4ADsAPAA9AD4APAA+AD8APQBAAEEAPQBBAD4AQABCAEMAQABDAEEAQgBEAEUAQgBFAEMARABGAEcARABHAEUARgBIAEkARgBJAEcASABKAEsASABLAEkASgBMAE0ASgBNAEsATABOAE8ATABPAE0ATgBQAFEATgBRAE8AUABSAFMAUABTAFEAUgBUAFUAUgBVAFMAVABWAFcAVABXAFUAVgBYAFkAVgBZAFcAWABaAFsAWABbAFkAWgA8AD8AWgA/AFsAPwA+AFwAPwBcAF0APgBBAF4APgBeAFwAQQBDAF8AQQBfAF4AQwBFAGAAQwBgAF8ARQBHAGEARQBhAGAARwBJAGIARwBiAGEASQBLAGMASQBjAGIASwBNAGQASwBkAGMATQBPAGUATQBlAGQATwBRAGYATwBmAGUAUQBTAGcAUQBnAGYAUwBVAGgAUwBoAGcAVQBXAGkAVQBpAGgAVwBZAGoAVwBqAGkAWQBbAGsAWQBrAGoAWwA/AF0AWwBdAGsAXQBcAGwAXQBsAG0AXABeAG4AXABuAGwAXgBfAG8AXgBvAG4AXwBgAHAAXwBwAG8AYABhAHEAYABxAHAAYQBiAHIAYQByAHEAYgBjAHMAYgBzAHIAYwBkAHQAYwB0AHMAZABlAHUAZAB1AHQAZQBmAHYAZQB2AHUAZgBnAHcAZgB3AHYAZwBoAHgAZwB4AHcAaABpAHkAaAB5AHgAaQBqAHoAaQB6AHkAagBrAHsAagB7AHoAawBdAG0AawBtAHsAbQBsAD0AbQA9ADwAbABuAEAAbABAAD0AbgBvAEIAbgBCAEAAbwBwAEQAbwBEAEIAcABxAEYAcABGAEQAcQByAEgAcQBIAEYAcgBzAEoAcgBKAEgAcwB0AEwAcwBMAEoAdAB1AE4AdABOAEwAdQB2AFAAdQBQAE4AdgB3AFIAdgBSAFAAdwB4AFQAdwBUAFIAeAB5AFYAeABWAFQAeQB6AFgAeQBYAFYAegB7AFoAegBaAFgAewBtADwAewA8AFoA"],["#869799",178,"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PwBAAFQAPwBUAFMAQABBAFUAQABVAFQAQQBCAFYAQQBWAFUAQgBDAFcAQgBXAFYAQwAxAEUAQwBFAFcARQBEAFgARQBYAFkARABGAFoARABaAFgARgBHAFsARgBbAFoARwBIAFwARwBcAFsASABJAF0ASABdAFwASQBKAF4ASQBeAF0ASgBLAF8ASgBfAF4ASwBMAGAASwBgAF8ATABNAGEATABhAGAATQBOAGIATQBiAGEATgBPAGMATgBjAGIATwBQAGQATwBkAGMAUABRAGUAUABlAGQAUQBSAGYAUQBmAGUAUgBTAGcAUgBnAGYAUwBUAGgAUwBoAGcAVABVAGkAVABpAGgAVQBWAGoAVQBqAGkAVgBXAGsAVgBrAGoAVwBFAFkAVwBZAGsAWQBYAAkAWQAJAAgAWABaAAwAWAAMAAkAWgBbAA4AWgAOAAwAWwBcABAAWwAQAA4AXABdABIAXAASABAAXQBeABQAXQAUABIAXgBfABYAXgAWABQAXwBgABgAXwAYABYAYABhABoAYAAaABgAYQBiABwAYQAcABoAYgBjAB4AYgAeABwAYwBkACAAYwAgAB4AZABlACIAZAAiACAAZQBmACQAZQAkACIAZgBnACYAZgAmACQAZwBoACgAZwAoACYAaABpACoAaAAqACgAaQBqACwAaQAsACoAagBrAC4AagAuACwAawBZAAgAawAIAC4AbABtAG4AbgBvAHAAbgBwAGwAcQByAHMAcwB0AHUAcwB1AHEAbABwAHMAbABzAHIAcABvAHQAcAB0AHMAbwBuAHUAbwB1AHQAbgBtAHEAbgBxAHUAbQBsAHIAbQByAHEAdgB3AHgAeAB5AHoAeAB6AHYAewB8AH0AfQB+AH8AfQB/AHsAdgB6AH0AdgB9AHwAegB5AH4AegB+AH0AeQB4AH8AeQB/AH4AeAB3AHsAeAB7AH8AdwB2AHwAdwB8AHsAgACBAIIAggCDAIQAggCEAIAAhQCGAIcAhwCIAIkAhwCJAIUAgACEAIcAgACHAIYAhACDAIgAhACIAIcAgwCCAIkAgwCJAIgAggCBAIUAggCFAIkAgQCAAIYAgQCGAIUAigCLAIwAjACNAI4AjACOAIoAjwCQAJEAkQCSAJMAkQCTAI8AigCOAJEAigCRAJAAjgCNAJIAjgCSAJEAjQCMAJMAjQCTAJIAjACLAI8AjACPAJMAiwCKAJAAiwCQAI8AlACVAJYAlgCXAJgAlgCYAJQAmQCaAJsAmwCcAJ0AmwCdAJkAlACYAJsAlACbAJoAmACXAJwAmACcAJsAlwCWAJ0AlwCdAJwAlgCVAJkAlgCZAJ0AlQCUAJoAlQCaAJkAngCfAKAAoAChAKIAoACiAJ4AowCkAKUApQCmAKcApQCnAKMAngCiAKUAngClAKQAogChAKYAogCmAKUAoQCgAKcAoQCnAKYAoACfAKMAoACjAKcAnwCeAKQAnwCkAKMAqACpAKoAqgCrAKwAqgCsAKgArQCuAK8ArwCwALEArwCxAK0AqACsAK8AqACvAK4ArACrALAArACwAK8AqwCqALEAqwCxALAAqgCpAK0AqgCtALEAqQCoAK4AqQCuAK0A"],["#d6d8cd",108,"cPmiAo75kAaiAo75kAaiAnIGcPmiAnIGcPkJA3IGkAYJA3IGkAYJA475cPkJA475UAV2BAAADQV2BFz+IAXCBFb+ZAXCBAAATAR2BOH8XATCBNX8HwN2BLT7KwPCBKT7pAF2BPP6qgHCBOD6AAB2BLD6AADCBJz6XP52BPP6Vv7CBOD64fx2BLT71fzCBKT7tPt2BOH8pPvCBNX88/p2BFz+4PrCBFb+sPp2BAAAnPrCBAAA8/p2BKQB4PrCBKoBtPt2BB8DpPvCBCsD4fx2BEwE1fzCBFwEXP52BA0FVv7CBCAFAAB2BFAFAADCBGQFpAF2BA0FqgHCBCAFHwN2BEwEKwPCBFwETAR2BB8DXATCBCsDDQV2BKQBIAXCBKoBjwTCBIX+ywTCBAAA4QPCBC/90QLCBB/8ewHCBHH7AADCBDX7hf7CBHH7L/3CBB/8H/zCBC/9cfvCBIX+NfvCBAAAcfvCBHsBH/zCBNECL/3CBOEDhf7CBI8EAADCBMsEewHCBI8E0QLCBOED4QPCBNECjwTCBHsBiQR2BIf+xQR2BAAA3AN2BDL9zgJ2BCT8eQF2BHf7AAB2BDv7h/52BHf7Mv12BCT8JPx2BDL9d/t2BIf+O/t2BAAAd/t2BHkBJPx2BM4CMv12BNwDh/52BIkEAAB2BMUEeQF2BIkEzgJ2BNwD3AN2BM4CiQR2BHkBZP9+BAAAgv9+BKT/0P9+BGz/MAB+BGz/fgB+BKT/nAB+BAAAfgB+BFwAMAB+BJQA0P9+BJQAgv9+BFwAgv/xBKT/ZP/xBAAAgv/xBFwA0P/xBJQAMADxBJQAfgDxBFwAnADxBAAAfgDxBKT/MADxBGz/0P/xBGz/AAABAAIAAAACAAMABAAFAAYABAAGAAcAAwACAAUAAwAFAAQAAgABAAYAAgAGAAUAAQAAAAcAAQAHAAYAAAADAAQAAAAEAAcACAAJAAoACAAKAAsACQAMAA0ACQANAAoADAAOAA8ADAAPAA0ADgAQABEADgARAA8AEAASABMAEAATABEAEgAUABUAEgAVABMAFAAWABcAFAAXABUAFgAYABkAFgAZABcAGAAaABsAGAAbABkAGgAcAB0AGgAdABsAHAAeAB8AHAAfAB0AHgAgACEAHgAhAB8AIAAiACMAIAAjACEAIgAkACUAIgAlACMAJAAmACcAJAAnACUAJgAoACkAJgApACcAKAAqACsAKAArACkAKgAsAC0AKgAtACsALAAuAC8ALAAvAC0ALgAIAAsALgALAC8ACwAKADAACwAwADEACgANADIACgAyADAADQAPADMADQAzADIADwARADQADwA0ADMAEQATADUAEQA1ADQAEwAVADYAEwA2ADUAFQAXADcAFQA3ADYAFwAZADgAFwA4ADcAGQAbADkAGQA5ADgAGwAdADoAGwA6ADkAHQAfADsAHQA7ADoAHwAhADwAHwA8ADsAIQAjAD0AIQA9ADwAIwAlAD4AIwA+AD0AJQAnAD8AJQA/AD4AJwApAEAAJwBAAD8AKQArAEEAKQBBAEAAKwAtAEIAKwBCAEEALQAvAEMALQBDAEIALwALADEALwAxAEMAMQAwAEQAMQBEAEUAMAAyAEYAMABGAEQAMgAzAEcAMgBHAEYAMwA0AEgAMwBIAEcANAA1AEkANABJAEgANQA2AEoANQBKAEkANgA3AEsANgBLAEoANwA4AEwANwBMAEsAOAA5AE0AOABNAEwAOQA6AE4AOQBOAE0AOgA7AE8AOgBPAE4AOwA8AFAAOwBQAE8APAA9AFEAPABRAFAAPQA+AFIAPQBSAFEAPgA/AFMAPgBTAFIAPwBAAFQAPwBUAFMAQABBAFUAQABVAFQAQQBCAFYAQQBWAFUAQgBDAFcAQgBXAFYAQwAxAEUAQwBFAFcARQBEAAkARQAJAAgARABGAAwARAAMAAkARgBHAA4ARgAOAAwARwBIABAARwAQAA4ASABJABIASAASABAASQBKABQASQAUABIASgBLABYASgAWABQASwBMABgASwAYABYATABNABoATAAaABgATQBOABwATQAcABoATgBPAB4ATgAeABwATwBQACAATwAgAB4AUABRACIAUAAiACAAUQBSACQAUQAkACIAUgBTACYAUgAmACQAUwBUACgAUwAoACYAVABVACoAVAAqACgAVQBWACwAVQAsACoAVgBXAC4AVgAuACwAVwBFAAgAVwAIAC4AWABZAFoAWgBbAFwAXABdAF4AXgBfAGAAYABhAFgAWABaAFwAXABeAGAAXABgAFgAYgBjAGQAZABlAGYAZgBnAGgAaABpAGoAagBrAGIAYgBkAGYAZgBoAGoAZgBqAGIAWABhAGQAWABkAGMAYQBgAGUAYQBlAGQAYABfAGYAYABmAGUAXwBeAGcAXwBnAGYAXgBdAGgAXgBoAGcAXQBcAGkAXQBpAGgAXABbAGoAXABqAGkAWwBaAGsAWwBrAGoAWgBZAGIAWgBiAGsAWQBYAGMAWQBjAGIA"],["#26343b",64,"b/r8ABUGkQX8ABUGkQX8AGEGb/r8AGEGb/pBAWEGkQVBAWEGkQVBARUGb/pBARUGb/qDARUGkQWDARUGkQWDAWEGb/qDAWEGb/rIAWEGkQXIAWEGkQXIARUGb/rIARUGb/oMAhUGkQUMAhUGkQUMAmEGb/oMAmEGb/pRAmEGkQVRAmEGkQVRAhUGb/pRAhUGg/r4AgAAyPr4Ak7+j/v4Asb8xvz4Ao/7Tv74Asj6AAD4AoP6sgH4Asj6OgP4Ao/7cQT4Asb8OAX4Ak7+fQX4AgAAOAX4ArIBcQT4AjoDOgP4AnEEsgH4AjgFAAD4An0FTv74AjgFxvz4AnEEj/v4AjoDyPr4ArIByPo7A07+g/o7AwAAyPo7A7IBj/s7AzoDxvw7A3EETv47AzgFAAA7A30FsgE7AzgFOgM7A3EEcQQ7AzoDOAU7A7IBfQU7AwAAOAU7A07+cQQ7A8b8OgM7A4/7sgE7A8j6AAA7A4P6Tv47A8j6xvw7A4/7j/s7A8b8AAABAAIAAAACAAMABAAFAAYABAAGAAcAAwACAAUAAwAFAAQAAgABAAYAAgAGAAUAAQAAAAcAAQAHAAYAAAADAAQAAAAEAAcACAAJAAoACAAKAAsADAANAA4ADAAOAA8ACwAKAA0ACwANAAwACgAJAA4ACgAOAA0ACQAIAA8ACQAPAA4ACAALAAwACAAMAA8AEAARABIAEAASABMAFAAVABYAFAAWABcAEwASABUAEwAVABQAEgARABYAEgAWABUAEQAQABcAEQAXABYAEAATABQAEAAUABcAGAAZABoAGgAbABwAHAAdAB4AHgAfACAAIAAhACIAIgAjACQAJAAlACYAJgAnACgAKAApACoAKgArABgAGAAaABwAHAAeACAAIAAiACQAJAAmACgAKAAqABgAGAAcACAAIAAkACgAIAAoABgALAAtAC4ALgAvADAAMAAxADIAMgAzADQANAA1ADYANgA3ADgAOAA5ADoAOgA7ADwAPAA9AD4APgA/ACwALAAuADAAMAAyADQANAA2ADgAOAA6ADwAPAA+ACwALAAwADQANAA4ADwANAA8ACwAGAArAC4AGAAuAC0AKwAqAC8AKwAvAC4AKgApADAAKgAwAC8AKQAoADEAKQAxADAAKAAnADIAKAAyADEAJwAmADMAJwAzADIAJgAlADQAJgA0ADMAJQAkADUAJQA1ADQAJAAjADYAJAA2ADUAIwAiADcAIwA3ADYAIgAhADgAIgA4ADcAIQAgADkAIQA5ADgAIAAfADoAIAA6ADkAHwAeADsAHwA7ADoAHgAdADwAHgA8ADsAHQAcAD0AHQA9ADwAHAAbAD4AHAA+AD0AGwAaAD8AGwA/AD4AGgAZACwAGgAsAD8AGQAYAC0AGQAtACwA"]],"relay":[["#535f63",60,"9PwAAPT8DAMAAPT8DAMAAAwD9PwAAAwD9Pz0AAwDDAP0AAwDDAP0APT89Pz0APT8AABCCcn/AAASCeT/AAASCRsAAABCCTcAAAByCRsAAAByCeT/HAISCeX/HAJCCcn/HAJyCeX/HAJyCRwAHAJCCTcAHAISCRwA0P9CCRsA6P8SCQ4AGAASCfL/MABCCeX/GAByCfL/6P9yCQ4A2v4SCTr+wv5CCUj+2v5yCTr+Cv9yCR/+Iv9CCRH+Cv8SCR/+MABCCRsAGAASCQ4A6P8SCfL/0P9CCeX/6P9yCfL/GAByCQ4ACv8SCeEBIv9CCe8BCv9yCeEB2v5yCcYBwv5CCbgB2v4SCcYBR//aDAAAff/aDH3/AADaDEf/gwDaDH3/uQDaDAAAgwDaDIMAAADaDLkAff/aDIMAff+JDX3/R/+JDQAAff+JDYMAAACJDbkAgwCJDYMAuQCJDQAAgwCJDX3/AACJDUf/AAABAAIAAAACAAMABAAFAAYABAAGAAcAAwACAAUAAwAFAAQAAgABAAYAAgAGAAUAAQAAAAcAAQAHAAYAAAADAAQAAAAEAAcACAAJAAoACgALAAwADAANAAgACgAMAAgADgAPABAAEAARABIAEgATAA4AEAASAA4ACAANABAACAAQAA8ADQAMABEADQARABAADAALABIADAASABEACwAKABMACwATABIACgAJAA4ACgAOABMACQAIAA8ACQAPAA4AFAAVABYAFgAXABgAGAAZABQAFgAYABQAGgAbABwAHAAdAB4AHgAfABoAHAAeABoAFAAZABwAFAAcABsAGQAYAB0AGQAdABwAGAAXAB4AGAAeAB0AFwAWAB8AFwAfAB4AFgAVABoAFgAaAB8AFQAUABsAFQAbABoAIAAhACIAIgAjACQAJAAlACAAIgAkACAAJgAnACgAKAApACoAKgArACYAKAAqACYAIAAlACgAIAAoACcAJQAkACkAJQApACgAJAAjACoAJAAqACkAIwAiACsAIwArACoAIgAhACYAIgAmACsAIQAgACcAIQAnACYALAAtAC4ALgAvADAAMAAxADIAMgAzACwALAAuADAAMAAyACwANAA1ADYANgA3ADgAOAA5ADoAOgA7ADQANAA2ADgAOAA6ADQALAAzADYALAA2ADUAMwAyADcAMwA3ADYAMgAxADgAMgA4ADcAMQAwADkAMQA5ADgAMAAvADoAMAA6ADkALwAuADsALwA7ADoALgAtADQALgA0ADsALQAsADUALQA1ADQA"],["#869799",46,"q//SAAAAxP/SAMT/AADSAKv/PADSAMT/VQDSAAAAPADSADwAAADSAFUAxP/SADwAxP8qDcT/q/8qDQAAxP8qDTwAAAAqDVUAPAAqDTwAVQAqDQAAPAAqDcT/AAAqDav/+ALCAC4A0AKwAA4A3wK3ANv/EQPNANv/IAPUAA4A2P8yBw4AAABEBy4AKABWBw4AGQBPB9v/5/85B9v/rP7CAFf9pP6wAIn9cP63AJb9V/7NAGv9fP7UAET9IAAyBxsAKABEB+n/+P9WB9b/0/9PB/3/7P85BygAXP7CAHsCjP6wAGkCsf63AI8CmP7NALoCZP7UAK4CCAAyB9b/2P9EB+n/4P9WBxsAFABPBygALQA5B/3/AAABAAIAAgADAAQABAAFAAYABgAHAAAAAAACAAQABAAGAAAACAAJAAoACgALAAwADAANAA4ADgAPAAgACAAKAAwADAAOAAgAAAAHAAoAAAAKAAkABwAGAAsABwALAAoABgAFAAwABgAMAAsABQAEAA0ABQANAAwABAADAA4ABAAOAA0AAwACAA8AAwAPAA4AAgABAAgAAgAIAA8AAQAAAAkAAQAJAAgAEAARABIAEgATABQAEgAUABAAFQAWABcAFwAYABkAFwAZABUAEAAUABcAEAAXABYAFAATABgAFAAYABcAEwASABkAEwAZABgAEgARABUAEgAVABkAEQAQABYAEQAWABUAGgAbABwAHAAdAB4AHAAeABoAHwAgACEAIQAiACMAIQAjAB8AGgAeACEAGgAhACAAHgAdACIAHgAiACEAHQAcACMAHQAjACIAHAAbAB8AHAAfACMAGwAaACAAGwAgAB8AJAAlACYAJgAnACgAJgAoACQAKQAqACsAKwAsAC0AKwAtACkAJAAoACsAJAArACoAKAAnACwAKAAsACsAJwAmAC0AJwAtACwAJgAlACkAJgApAC0AJQAkACoAJQAqACkA"],["#d6d8cd",36,"0AG/BsAA0AG/BkD/ZgK/BkD/rAK/Bm7/rAK/BpIAZgK/BsAA0AEdDED/0AEdDMAAZgIdDMAArAIdDJIArAIdDG7/ZgIdDED/vv+/Bg7+cv6/Bs7+J/6/Bkz+LP6/Bvn9KP+/Bmf9c/+/Boz9cv4dDM7+vv8dDA7+c/8dDIz9KP8dDGf9LP4dDPn9J/4dDEz+cv6/BjIBvv+/BvIBc/+/BnQCKP+/BpkCLP6/BgcCJ/6/BrQBvv8dDPIBcv4dDDIBJ/4dDLQBLP4dDAcCKP8dDJkCc/8dDHQCAAABAAIAAgADAAQABAAFAAAAAgAEAAAABgAHAAgACAAJAAoACgALAAYACAAKAAYAAAAFAAgAAAAIAAcABQAEAAkABQAJAAgABAADAAoABAAKAAkAAwACAAsAAwALAAoAAgABAAYAAgAGAAsAAQAAAAcAAQAHAAYADAANAA4ADgAPABAAEAARAAwADgAQAAwAEgATABQAFAAVABYAFgAXABIAFAAWABIADAARABQADAAUABMAEQAQABUAEQAVABQAEAAPABYAEAAWABUADwAOABcADwAXABYADgANABIADgASABcADQAMABMADQATABIAGAAZABoAGgAbABwAHAAdABgAGgAcABgAHgAfACAAIAAhACIAIgAjAB4AIAAiAB4AGAAdACAAGAAgAB8AHQAcACEAHQAhACAAHAAbACIAHAAiACEAGwAaACMAGwAjACIAGgAZAB4AGgAeACMAGQAYAB8AGQAfAB4A"],["#d33722",16,"cf+EDQAAm/+EDZv/AACEDXH/ZQCEDZv/jwCEDQAAZQCEDWUAAACEDY8Am/+EDWUAm/+HDpv/cf+HDgAAm/+HDmUAAACHDo8AZQCHDmUAjwCHDgAAZQCHDpv/AACHDnH/AAABAAIAAgADAAQABAAFAAYABgAHAAAAAAACAAQABAAGAAAACAAJAAoACgALAAwADAANAA4ADgAPAAgACAAKAAwADAAOAAgAAAAHAAoAAAAKAAkABwAGAAsABwALAAoABgAFAAwABgAMAAsABQAEAA0ABQANAAwABAADAA4ABAAOAA0AAwACAA8AAwAPAA4AAgABAAgAAgAIAA8AAQAAAAkAAQAJAAgA"]],"bronze":[["#a27b58",48,"svsAAD0AsvsAAOj/ZfwAAOj/ZfwAAD0AOvwAABcB3vsAABcBsvtQDej/svtQDT0A3vtQDRcBOvxQDRcBZfxQDT0AZfxQDej/Vf4AAD0AVf4AAOj/CP8AAOj/CP8AAD0A3P4AABcBgP4AABcBVf5QDej/Vf5QDT0AgP5QDRcB3P5QDRcBCP9QDT0ACP9QDej/+AAAAD0A+AAAAOj/qwEAAOj/qwEAAD0AgAEAABcBJAEAABcB+ABQDej/+ABQDT0AJAFQDRcBgAFQDRcBqwFQDT0AqwFQDej/mwMAAD0AmwMAAOj/TgQAAOj/TgQAAD0AIgQAABcBxgMAABcBmwNQDej/mwNQDT0AxgNQDRcBIgRQDRcBTgRQDT0ATgRQDej/AAABAAIAAgADAAQABAAFAAAAAgAEAAAABgAHAAgACAAJAAoACgALAAYACAAKAAYAAAAFAAgAAAAIAAcABQAEAAkABQAJAAgABAADAAoABAAKAAkAAwACAAsAAwALAAoAAgABAAYAAgAGAAsAAQAAAAcAAQAHAAYADAANAA4ADgAPABAAEAARAAwADgAQAAwAEgATABQAFAAVABYAFgAXABIAFAAWABIADAARABQADAAUABMAEQAQABUAEQAVABQAEAAPABYAEAAWABUADwAOABcADwAXABYADgANABIADgASABcADQAMABMADQATABIAGAAZABoAGgAbABwAHAAdABgAGgAcABgAHgAfACAAIAAhACIAIgAjAB4AIAAiAB4AGAAdACAAGAAgAB8AHQAcACEAHQAhACAAHAAbACIAHAAiACEAGwAaACMAGwAjACIAGgAZAB4AGgAeACMAGQAYAB8AGQAfAB4AJAAlACYAJgAnACgAKAApACQAJgAoACQAKgArACwALAAtAC4ALgAvACoALAAuACoAJAApACwAJAAsACsAKQAoAC0AKQAtACwAKAAnAC4AKAAuAC0AJwAmAC8AJwAvAC4AJgAlACoAJgAqAC8AJQAkACsAJQArACoA"],["#604837",48,"uvoKAPr/RgUKAPr/RgUKAC4BuvoKAC4BuvqrAC4BRgWrAC4BRgWrAPr/uvqrAPr/uvqoDPr/RgWoDPr/RgWoDC4BuvqoDC4BuvpIDS4BRgVIDS4BRgVIDfr/uvpIDfr/uvorAhUARgUrAhUARgVvAr8AuvpvAr8Auvq/Ap8ARgW/Ap8ARgV7AvX/uvp7AvX/uvr/BBUARgX/BBUARgVDBb8AuvpDBb8AuvqTBZ8ARgWTBZ8ARgVPBfX/uvpPBfX/uvrTBxUARgXTBxUARgUXCL8AuvoXCL8AuvpnCJ8ARgVnCJ8ARgUjCPX/uvojCPX/uvqnChUARgWnChUARgXrCr8AuvrrCr8Auvo7C58ARgU7C58ARgX3CvX/uvr3CvX/AAABAAIAAAACAAMABAAFAAYABAAGAAcAAwACAAUAAwAFAAQAAgABAAYAAgAGAAUAAQAAAAcAAQAHAAYAAAADAAQAAAAEAAcACAAJAAoACAAKAAsADAANAA4ADAAOAA8ACwAKAA0ACwANAAwACgAJAA4ACgAOAA0ACQAIAA8ACQAPAA4ACAALAAwACAAMAA8AEAARABIAEAASABMAFAAVABYAFAAWABcAEwASABUAEwAVABQAEgARABYAEgAWABUAEQAQABcAEQAXABYAEAATABQAEAAUABcAGAAZABoAGAAaABsAHAAdAB4AHAAeAB8AGwAaAB0AGwAdABwAGgAZAB4AGgAeAB0AGQAYAB8AGQAfAB4AGAAbABwAGAAcAB8AIAAhACIAIAAiACMAJAAlACYAJAAmACcAIwAiACUAIwAlACQAIgAhACYAIgAmACUAIQAgACcAIQAnACYAIAAjACQAIAAkACcAKAApACoAKAAqACsALAAtAC4ALAAuAC8AKwAqAC0AKwAtACwAKgApAC4AKgAuAC0AKQAoAC8AKQAvAC4AKAArACwAKAAsAC8A"],["#cfb695",8,"uvpEDdv/RgVEDdv/RgVEDXcBuvpEDXcBuvq2DXcBRgW2DXcBRgW2Ddv/uvq2Ddv/AAABAAIAAAACAAMABAAFAAYABAAGAAcAAwACAAUAAwAFAAQAAgABAAYAAgAGAAUAAQAAAAcAAQAHAAYAAAADAAQAAAAEAAcA"]]}
// END tower-workshop
