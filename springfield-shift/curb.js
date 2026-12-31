'use strict'
// Street-level scenery. One build per streamed cell, no scene children,
// atlas entries, traffic logic, animation or calls to the city's RNG.
function CurbDetails({box,post,plane,shape,ball,slab,ico,cone,quad,batch,clearRoad,displayFront,onLot,stats}){
 const cells=new Map(),steel='#778386',navy='#144070',ivory='#f6f7e8',dark='#233140',blue='#146094'
 const count=stats.curb={bus:0,shelter:0,bench:0,bin:0,mail:0,hydrant:0,drain:0,pole:0,transformer:0,mappedPoles:0,towers:0,distributionSpans:0,mappedSpans:0}
 function add(kind,x,z,a=0,b=0,next){
  const k=Streets.partition(x,z).i
  if(!cells.has(k))cells.set(k,[])
  cells.get(k).push({kind,x,z,a,b,next});count[kind]++
  if(kind==='bus'){
   if(b&1)count.bench++
   if(b&2)count.shelter++
   if(b&4)count.bin++
  }else if(kind==='pole'&&b)count.transformer++
 }
 for(const key of ['bus','mail','hydrant','drain']){
  for(const [x,z,A,b] of CURB[key])add(key,x,z,A*Math.PI/180,b)
 }
 // Keep every connection on the same pin as the adjoining span. On a
 // bend each crossarm follows the chord between neighboring supports.
 function run(path,j,main){
  const nodes=path.map(([x,z],i)=>{
   const [u,v]=path[Math.max(i-1,0)],[X,Z]=path[Math.min(i+1,path.length-1)]
   const a=Math.atan2(Z-v,X-u),h=main?13.21:10.94,w=main?1.113:.91
   return {x,z,a,h,w,main}
  })
  for(let i=0;i<nodes.length;i++){
   const p=nodes[i]
   add('pole',p.x,p.z,p.a,(j+3*i)%5===0,{p,end:nodes[i+1]})
   if(i)count.distributionSpans++
  }
 }
 CURB.lines.forEach((path,i)=>run(path,i,false))
 CURB.arterials.forEach((path,i)=>run(path,i,true))
 // Only real, connected OSM endpoints get a tall mast. Rendering spans
 // by their midpoint limits popping at the edge of the streamed area.
 const grid=CURB.grid.supports.map(([x,z,type])=>({x,z,type,h:type===2?24.7:17.55,w:type===2?2.94:1.44}))
 for(const [i,j] of CURB.grid.spans){
  const a=grid[i],b=grid[j],angle=Math.atan2(b.z-a.z,b.x-a.x)
  a.a??=angle;b.a??=angle
  add('mappedSpans',(a.x+b.x)/2,(a.z+b.z)/2,0,0,[a,b])
 }
 for(const p of grid)add(p.type===2?'towers':'mappedPoles',p.x,p.z,p.a,0,p)
 // Each wire uses two vertical faces and an underside. Crossarm ends
 // and the taller center pin can rise together or meet a different mast.
 function wire(a,b,j,rise,droop,thickness){
  // Retain a continuous conductor silhouette at phone resolution.
  thickness*=1.4
  const L=Math.hypot(b.x-a.x,b.z-a.z),dx=(b.x-a.x)/L,dz=(b.z-a.z)/L
  const end=Math.cos(b.a-a.a)<0?-j:j
  const X=a.x-Math.sin(a.a)*j*a.w,Z=a.z+Math.cos(a.a)*j*a.w
  const U=b.x-Math.sin(b.a)*end*b.w,V=b.z+Math.cos(b.a)*end*b.w
  const q=batch((X+U)/2,(Z+V)/2),n=L>110?8:L>59?5:4
  function section(i){
   const t=i/n,x=X+t*(U-X),z=Z+t*(V-Z),h=a.h+rise+t*(b.h-a.h)-4*droop*t*(1-t)
   return [[x,h-thickness,z],[x,h+thickness,z],[x+dz*thickness,h,z-dx*thickness],[x-dz*thickness,h,z+dx*thickness]]
  }
  let p=section(0)
  for(let i=1;i<=n;i++){
   const t=section(i)
   quad(q,[...p[0],...t[0],...t[1],...p[1]],[-dz,0,dx],'#303840')
   quad(q,[...p[1],...t[1],...t[0],...p[0]],[dz,0,-dx],'#323a41')
   quad(q,[...p[2],...t[2],...t[3],...p[3]],[0,-1,0],'#293037')
   p=t
  }
 }
 // Tapered poles use six flat faces and no cylinders or new draw calls.
 function shaft(x,z,h,r,color){
  const q=batch(x,z)
  for(let i=0;i<6;i++){
   const a=i*Math.PI/3,l=Math.cos(a)*r,m=Math.sin(a)*r,u=Math.cos(a+Math.PI/3)*r,v=Math.sin(a+Math.PI/3)*r
   quad(q,[x+u,-.13,z+v,x+l,-.13,z+m,x+l*.59,h,z+m*.59,x+u*.59,h,z+v*.59],[Math.cos(a+Math.PI/6),.01,Math.sin(a+Math.PI/6)],color)
  }
 }
 function draw({kind,x,z,a,b,next}){
  const c=Math.cos(a),s=Math.sin(a)
  // Local +z points back from the road, local +x runs along the curb.
  const X=(u,v)=>x+c*u-s*v,Z=(u,v)=>z+s*u+c*v
  function f(u,h,v,w,H,d,col){box(X(u,v),h,Z(u,v),w,H,d,col,a)}
  // Aim a slim box along the diagonal, from trunk to crossarm. The
  // renderer uses an XYZ Euler, so pitch follows the world-space axis.
  function brace(reach,top,drop,r,color){
   const dz=reach*c,L=Math.hypot(reach,drop)
   shape(X(0,reach/2),top-drop/2,Z(0,reach/2),slab,r,r,L,color,Math.atan2(-drop,dz),Math.asin(-s*reach/L))
  }
  if(kind==='drain'){
   // Inset cast grate on the sidewalk side. Parallel slots stay off the stripes.
   plane(x,.021,z,1.14,.49,'#505860',a)
   for(let i=-3;i<=3;i++)plane(x+i*.145*c,.029,z+i*.145*s,.079,.375,'#222932',a)
   return
  }
  if(kind==='mappedSpans'){
   const [p,t]=next,L=Math.hypot(t.x-p.x,t.z-p.z)
   for(const j of [-1,0,1])wire(p,t,j,j===0?1.75:0,Math.min(3.65,L*.019),.04)
   return
  }
  if(kind==='mappedPoles'||kind==='towers'){
   const {h,w}=next,tower=kind==='towers',alloy=tower?'#899699':'#89715c'
   shaft(x,z,h+1.57,tower?.622:.327,alloy)
   f(0,.385,0,tower?1.41:.801,1.016,tower?1.41:.801,'#a19e91')
   f(0,h+.76,0,.281,.243,w*2+.364,alloy)
   for(const j of [-1,1]){
    f(0,h+.388,j*w,.161,.755,.161,'#566968')
    for(const y of [.126,.341,.556])f(0,h+y,j*w,.269,.078,.269,'#365354')
    if(tower)brace(j*2.56,h+.72,1.86,.144,alloy)
   }
   f(0,h+1.65,0,.233,.25,.233,'#354e53')
   return
  }
  if(kind==='pole'){
   const {p,end}=next,{h,w,main}=p
   const timber=main?'#7a604b':'#775840'
   shaft(x,z,h+.26,.185,timber)
   f(0,h-.33,0,.167,.177,2*w+.41,'#947154')
   for(const j of [-1,1]){
    f(0,h-.153,j*w,.107,.342,.117,'#455661')
    f(0,h-.054,j*w,.182,.114,.175,'#596964')
    if(main)brace(j*.82,h-.36,.73,.054,'#545958')
   }
   f(0,1.67,0,.34,.131,.34,'#d4a14a')
   if(main){
    f(0,h+.35,0,.131,.292,.13,'#374e56')
    f(0,h-2.23,0,.293,.14,.293,'#424d50')
   }
   if(b){
    const u=X(.51,0),v=Z(.51,0),y=h-1.741
    f(.32,y-.533,0,.75,.131,.34,dark)
    post(u,y,v,.309,.99,'#a5adab')
    post(u,y+.51,v,.34,.085,'#657378')
    f(.51,y+.69,0,.132,.32,.124,'#544744')
    f(.51,y+.934,0,.039,.375,.041,'#3d474a')
    f(.265,y+1.105,0,.516,.043,.043,'#3d474a')
    f(.818,y-.111,0,.033,.146,.169,'#586986')
   }
   if(end){
    const drop=Math.min(1.08,Math.hypot(end.x-x,end.z-z)*.0149)
    for(const j of [-1,1])wire(p,end,j,0,drop,.03)
    if(main){
     wire(p,end,0,.48,drop,.027)
     wire(p,end,0,-2.23,drop*1.2,.045)
    }
   }
   return
  }
  if(kind==='hydrant'){
   const yellow=b?'#f0bd21':'#e6a514'
   post(x,.105,z,.194,.22,'#574e45')
   post(x,.457,z,.146,.676,yellow)
   f(0,.55,0,.499,.138,.132,'#cea03b')
   f(0,.517,-.158,.183,.18,.177,'#815633')
   post(x,.762,z,.192,.062,'#f8cd3e')
   shape(x,.87,z,cone,.183,.151,.183,yellow)
   f(0,.976,0,.081,.084,.086,dark)
   return
  }
  if(kind==='mail'){
   for(const i of [-.221,.221])f(i,.156,0,.078,.329,.474,navy)
   f(0,.711,0,.598,.962,.569,blue)
   f(0,1.219,0,.587,.127,.445,navy)
   f(0,1.022,-.305,.432,.103,.081,dark)
   f(0,.764,-.289,.309,.203,.014,ivory)
   return
  }
  const bench=b&1,shelter=b&2,u=shelter?-1.54:bench?-1:0
  f(u,1.384,0,.067,2.8,.064,steel)
  // Double-sided transit marker. The white windscreen and two headlights
  // are separate from the blue field so they hold up without mip blur.
  f(u,2.45,0,.093,.85,.558,blue)
  f(u,2.347,0,.111,.28,.385,ivory)
  f(u,2.55,0,.111,.237,.385,ivory)
  f(u,2.55,0,.128,.149,.323,navy)
  for(const j of [-.123,.123]){f(u,2.281,j,.124,.058,.057,blue);f(u,2.194,j,.113,.066,.068,ivory)}
  f(u,2.111,0,.103,.077,.559,'#f3b330')
  if(!(bench||shelter))return
  f(0,.034,0,shelter?3.61:2.32,.065,shelter?1.9:1.32,'#bdbeb8')
  if(bench){
   for(const j of [-.648,.648])f(j,.448,.339,.079,.794,.094,dark)
   for(let j=0;j<3;j++)f(0,.526,.024+j*.148,1.71,.069,.129,steel)
   for(let j=0;j<2;j++)f(0,.723+.17*j,.361,1.7,.144,.055,steel)
  }
  if(shelter){
   for(const j of [-1.267,1.267])for(const v of [-.54,.65])f(j,1.281,v,.087,2.45,.093,navy)
   f(0,2.546,.046,2.932,.186,1.779,blue)
   f(0,2.679,.046,2.855,.092,1.559,'#b8c9cc')
   f(0,2.54,-.85,2.86,.049,.026,ivory)
   for(const h of [.366,1.051,2.23])f(0,h,.664,2.535,.048,.065,navy)
   f(1.275,1.51,.05,.082,.821,.673,ivory)
   f(1.275,1.861,.05,.097,.122,.664,blue)
   for(let i=0;i<4;i++)f(1.275,1.695-i*.12,.05,.093,.034,.54,steel)
  }
  if(b&4){
   const X0=X(1.594,-.39),Z0=Z(1.594,-.39)
   post(X0,.477,Z0,.22,.868,dark);post(X0,.88,Z0,.241,.079,steel)
   post(X0,.923,Z0,.164,.012,'#10191b')
  }
 }
 return k=>{const list=cells.get(k.i);if(list)for(const p of list)draw(p)}
}
