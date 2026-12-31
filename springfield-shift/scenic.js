'use strict'
// OSM includes the rough, driveway and only part of the course's playing
// surfaces. Complete the open ground on the south and west with eight
// illustrative holes. Never change the surveyed park or site indices.
const ScenicAvenue=(()=>{
 const at=(x,z,a,u,v)=>[x+Math.cos(a)*u-Math.sin(a)*v,z+Math.sin(a)*u+Math.cos(a)*v]
 const ellipse=(x,z,a,w,h,s=0,n=20)=>Array.from({length:n},(_,j)=>{
   const t=j*2*Math.PI/n,r=1+s*(.69*Math.cos(3*t+1)+.38*Math.cos(5*t+.6))
   return at(x,z,a,w*r*Math.cos(t),h*r*Math.sin(t))
 })
 const holes=[
  [-3786,4260,-4115,4286,-15],[-4177,4284,-4248,4024,23],
  [-4227,3960,-3957,3939,-12],[-3916,3977,-4160,4014,10],
  [-4187,4059,-3921,4051,-12],[-3871,4112,-4135,4123,3],
  [-4125,4168,-3814,4167,10],[-3640,4132,-3636,3799,-7]
 ]
 const add=(t,P)=>GROUNDS.features.push([0,t,P])
 for(const [i,[a,b,x,z,s]] of holes.entries()){
   const angle=Math.atan2(z-b,x-a),length=Math.hypot(x-a,z-b),lane=[]
   for(let k=0;k<32;k++){
    const t=k*Math.PI/16,v=.5+.5*Math.cos(t),u=43+(length-61)*v
    const width=17+4*Math.cos(9*v+i)+6*Math.cos(3*v-.6)
    lane.push(at(a,b,angle,u,Math.sin(Math.PI*v)*s+Math.sin(t)*width))
   }
   add('fairway',lane)
   add('green',ellipse(x,z,angle+.3,16,13,.118))
   for(const off of [0,17])add('tee',ellipse(...at(a,b,angle,off,off*.36),angle,7.1,4.6,.08,10))
   for(const side of (i%3?[1]:[1,-1]))add('bunker',ellipse(...at(x,z,angle,side>0?-14:3,side*19.5),angle-.28*side,9,4.4,.29))
 }
 const playing=GROUNDS.features.filter(([id,t])=>!id&&!t.includes('path')).map(p=>p[2])
 const collars=[],greens=new Set(),mowing=new Map()
 for(const [id,t,ring] of GROUNDS.features){
   if(id||!['fairway','green','tee','bunker'].includes(t))continue
   let x=0,z=0,xx=0,xz=0,zz=0
   for(const [a,b] of ring){x+=a;z+=b}
   x/=ring.length;z/=ring.length
   for(const [a,b] of ring){xx+=(a-x)**2;xz+=(a-x)*(b-z);zz+=(b-z)**2}
   const bearing=(.5*Math.atan2(2*xz,xx-zz)+Math.PI)%Math.PI
   if(t==='green'||t==='bunker'){
     const scale=t==='green'?1.25:1.16
     collars.push(ring.map(([a,b])=>[x+(a-x)*scale,z+(b-z)*scale]))
     if(t==='green')greens.add(ring)
   }
   if(t!=='bunker')mowing.set(ring,{golf:true,u:.02+.96*bearing/Math.PI,v:t==='green'?.78:t==='tee'?.46:.19})
 }
 return {mowing,collars,playing,ellipse,at,greens}
})()

function SpringfieldGreenways({batch,quad,openWater,clearRoad,imprint,add,box,post,shape,cone,ico,stats}){
 const {at,ellipse,playing}=ScenicAvenue
 const counts=stats.scenic={streamSegments:0,trees:0,gardenBeds:0,greens:ScenicAvenue.greens.size}
 let seed=44747
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
 const nearWalk=new Map(),key=(x,z)=>Math.floor(x/20)*4096+Math.floor(z/20)
 for(const [w,pts] of BLOCKS.paths)for(let i=1;i<pts.length;i++){
   const [a,b]=pts[i-1],[c,d]=pts[i],n=Math.ceil(Math.hypot(c-a,d-b)/10)
   for(let j=0;j<=n&&n;j++){
    const k=key(a+(c-a)*j/n,b+(d-b)*j/n)
    if(!nearWalk.has(k))nearWalk.set(k,[])
    nearWalk.get(k).push([a,b,c-a,d-b,w>1?4.4:2.2])
   }
 }
 function inside(x,z,P){
   let hit=false
   for(let j=0,k=P.length-1;j<P.length;k=j++){
    const [a,b]=P[j],[c,d]=P[k]
    if((b>z)!==(d>z)&&x<a+(c-a)*(z-b)/(d-b))hit=!hit
   }
   return hit
 }
 // Reserve all open reaches before planting. A bend can bring the
 // opposite bank closer than the normal at the current sample suggests.
 const riverCells=new Map()
 for(const [,P] of springfieldStreams)for(let i=1;i<P.length;i++){
   const [a,b,w]=P[i-1],[c,d,v]=P[i]
   if(!(v||w))continue
   const r=Math.max(v,w)*.1+1.8
   const edge=[a,b,c-a,d-b,w*.1,v*.1]
   for(let u=Math.floor((Math.min(a,c)-r)/20);u<=Math.floor((Math.max(a,c)+r)/20);u++)
    for(let j=Math.floor((Math.min(b,d)-r)/20);j<=Math.floor((Math.max(b,d)+r)/20);j++){
     const k=u*4096+j
     if(!riverCells.has(k))riverCells.set(k,[])
     riverCells.get(k).push(edge)
    }
 }
 function inChannel(x,z){
   const candidates=riverCells.get(key(x,z))
   if(candidates)for(const [a,b,dx,dz,r,s] of candidates){
     const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)))
     if(Math.hypot(x-a-t*dx,z-b-t*dz)<r+(s-r)*t+1.45)return true
   }
   return false
 }
 const shadeTrees=new Set(BLOCKS.trees.map(([x,z])=>key(x*2.3,z*2.3)))
 function plant(u,v,h,c){
   const x=Math.round(u),z=Math.round(v),k=key(x*2.3,z*2.3)
   if(shadeTrees.has(k)||inChannel(x,z)||!clearRoad(x,z,3.8))return
   const j=key(x,z)
   for(let i=-1;i<=1;i++)for(let l=-1;l<=1;l++){
    const walks=nearWalk.get(j+4096*i+l)
    if(walks)for(const [a,b,dx,dz,r] of walks){
      const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)))
      if(Math.hypot(x-a-t*dx,z-b-t*dz)<r)return
    }
   }
   if(BLOCKS.water.some(r=>inside(x,z,r)))return
   shadeTrees.add(k);add(x,z,'canopy',[x,z,h,c])
   imprint(x+.16*h,z-.14*h,h*.91,205);counts.trees++
 }
 // Water and banks are part of the persistent ground batches. Tree LOD
 // goes through the standard street cells, with the same occlusion map.
 for(const [name,P] of springfieldStreams){
   let prev=null
   for(let i=0;i<P.length;i++){
    const [x,z,w]=P[i],A=P[Math.max(i-1,0)],B=P[Math.min(P.length-1,i+1)]
    const a=Math.atan2(B[1]-A[1],B[0]-A[0]),r=w*.1
    const dx=-Math.sin(a),dz=Math.cos(a)
    const edge=(u,y)=>[x+dx*u,y,z+dz*u]
    const off=r>0?r+1.7+rnd()*1.5:0
    const mud=r>0?r+.45+rnd()*.94:0
    const cross=[edge(off,-.0118),edge(mud,-.0118),edge(r,-.0118),edge(-r,-.0118),edge(-mud,-.0118),edge(-off,-.0118)]
    if(prev&&(w||A[2])){
     const b=batch(x,z,true)
     for(let k=0;k<5;k++)quad(b,[...prev[k],...cross[k],...cross[k+1],...prev[k+1]],[0,1,0],
       ['#587843','#9a9b70','#428d9d','#8c9664','#4e733f'][k],k===2?openWater:0)
     counts.streamSegments++
    }
    prev=cross
    if(!w||x>6140||x< -7190||z>8710||z< -4470)continue
    const dense=(z>4300&&z<4580&&x< -2350&&x> -4350)||(z>1950&&z<2310&&x>330&&x<1430)
    for(const side of [-1,1]){
     if(rnd()>(dense?.93:.46+.27*Math.sin(i*.32+side)))continue
     const d=(r+2.7+6*rnd())*side
     plant(x+dx*d,z+dz*d,7.7+rnd()*8.8)
     if(rnd()<.27)plant(x+dx*d*1.46+3,z+dz*d*1.46-5,6+rnd()*8)
    }
   }
 }
 // Relocate old survey trees from the new open reaches, retaining
 // an irregular wet margin. Leave their original indices intact.
 const relocated=new Set()
 for(const [i,[x,z,h]] of BLOCKS.trees.entries()){
   if(displacedTrees.has(i)||!inChannel(x,z))continue
   relocated.add(i)
   for(let j=0;j<8;j++){
    const a=2.4*j+x+z,r=9+3*j,n=counts.trees
    plant(x+r*Math.sin(a),z+r*Math.cos(a),h)
    if(n<counts.trees)break
   }
 }
 counts.relocated=relocated.size
 // Rough and spaced groups of shade trees between holes.
 for(let i=0;i<1590;i++){
   const x=-4320+773*rnd(),z=3719+625*rnd()
   if(!inside(x,z,BLOCKS.parks[28])||x> -3730&&z>4181)continue
   if(playing.some(p=>inside(x,z,p)||inside(x-6,z,p)||inside(x+6,z,p)||inside(x,z-6,p)||inside(x,z+6,p)))continue
   if(GROUNDS.features.some(([id,t,p])=>!id&&t.includes('path')&&p.some(([a,b])=>Math.hypot(x-a,z-b)<7)))continue
   plant(x,z,8+11*rnd())
 }
 // Curving walks, sweeping borders, clipped hedges and blossom groups.
 const palette=['#e76083','#ffa732','#b192ed','#fff4db','#cf315f','#ef8547','#ffe677','#9566b5']
 function path(P,w=3.5,color='#d7c6a5',height=.008){
   for(let j=1;j<P.length;j++){
    const [a,b]=P[j-1],[x,z]=P[j]
    box((a+x)/2,height,(b+z)/2,Math.hypot(x-a,z-b)+w*.31,0,w,color,Math.atan2(z-b,x-a))
   }
 }
 function bed(x,z,w,d,a,k){
   counts.gardenBeds++
   // Low clipped parterres with densely planted, offset drifts of flowers.
   const b=batch(x,z),E=ellipse(x,z,a,w,d,.09,18)
   let last=E.at(-1)
   for(const p of E){
    const inner=q=>[x+(q[0]-x)*.85,.39,z+(q[1]-z)*.84]
    quad(b,[last[0],.028,last[1],...inner(last),...inner(p),p[0],.028,p[1]],[0,1,0],'#395e30')
    quad(b,[...inner(last),x,.44,z,x,.44,z,...inner(p)],[0,1,0],'#648b39')
    last=p
   }
   for(let row=-1;row<=1;row++){
    const n=Math.ceil(w*.71),c=palette[(k+(row===0?0:1))%8]
    for(let i=-n;i<=n;i++){
      const u=(i+.31*rnd())/n,v=row*.47+.12*Math.sin(i*.66+k)+.14*rnd()
      if(u*u+v*v>.71)continue
      const [X,Z]=at(x,z,a,w*u,d*v)
      shape(X,.58+.2*rnd(),Z,ico,1.05+rnd()*.43,.33+.43*rnd(),d*(.29+.13*rnd()),rnd()>.22?c:palette[(k+3)%8],0,-a)
    }
   }
 }
 function loop(x,z,w,d,a=0,h=.008){
   const ring=ellipse(x,z,a,w,d,0,48)
   path([...ring,ring[0]],3.8,'#dac9a9',h)
 }
 // Existing garden court at the north end connects to the large rose walk.
 loop(-3078,4255,77,67)
 loop(-3078,4255,38,35)
 path([[-3160,4149],[-3155,4208],[-3137,4255],[-3078,4255],[-3005,4255],[-2970,4220],[-2985,4181]])
 path([[-3078,4148],[-3078,4220],[-3078,4320],[-3098,4356],[-3180,4383],[-3320,4388]])
 path([[-3154,4255],[-3204,4261],[-3280,4248],[-3324,4218],[-3419,4221]])
 for(let j=0;j<16;j++){
   const a=(j+.5)*Math.PI/8,c=Math.cos(a),s=Math.sin(a)
   bed(-3078+56*c,4255+50*s,9.5,6.9,a+Math.PI/2,j%4*2)
   if(j%2)plant(-3078+67*c,4255+59*s,6.8,'#507735')
 }
 for(let j=0;j<8;j++){
  const a=(j+.5)*Math.PI/4
  bed(-3078+23*Math.cos(a),4255+22*Math.sin(a),8.6,4.9,a+Math.PI/2,4+(j%2)*2)
 }
 post(-3078,.24,4255,10,.45,'#bdae93')
 post(-3078,.54,4255,8.6,.18,'#549fa5')
 post(-3078,1.2,4255,1.22,1.8,'#d3bc91')
 post(-3078,2.2,4255,3.14,.41,'#ede0c2')
 // Butterfly and perennial borders. Elliptical courts avoid the center,
 // driveways, parking, and the existing collection beds by the lake.
 for(const [x,z,w,d,angle,k] of [[-3280,4183,84,49,.09,1],[-3321,4310,69,38,-.1,4],[-2970,4334,34,48,.35,2],[-3214,4310,32,43,.54,0],[-3168,3997,69,43,.18,5],[-3015,4022,50,37,-.3,3]]){
   loop(x,z,w,d,angle)
   for(let j=0;j<8;j++){
    const t=j*Math.PI/4
    const p=at(x,z,angle,w*.67*Math.cos(t),d*.63*Math.sin(t))
    bed(...p,w*.18,d*.135,angle+.23*Math.sin(t),k+(j%3))
   }
   for(let j=0;j<18;j++){
    const t=(j+rnd())*.35
    const p=at(x,z,angle,(w+8)*Math.cos(t),(d+7)*Math.sin(t))
    plant(...p,6.6+5*rnd(),j%4===1?'#ebacb9':j%4===0?'#fff2db':'#5a8c3b')
   }
 }
 path([[-3425,4017],[-3280,4024],[-3220,4029],[-3100,4012],[-3062,4038],[-2965,4008]])
 path([[-3176,4090],[-3151,4040]])
 path([[-3155,4208],[-3145,4181],[-3160,4149],[-3182,4133],[-3207,4160]])
 path([[-3078,4148],[-3053,4139],[-3034,4109],[-3030,4056]])
 path([[-2985,4181],[-2985,4150],[-2959,4129],[-2958,4070],[-2932,4062]])
 path([[-2970,4220],[-2950,4237],[-2944,4298],[-2956,4310]])
 path([[-3305,4129],[-3316,4091],[-3297,4050],[-3280,4024]])
 path([[-3325,4346],[-3312,4371],[-3272,4398]])
 path([[-3326,4272],[-3324,4218]])
 path([[-3204,4261],[-3190,4275],[-3179,4301]])
 path([[-3136,4298],[-3135,4342],[-3100,4355]])
 path([[-3398,4221],[-3405,4301],[-3390,4318]])
 path([[-3349,4177],[-3373,4154],[-3417,4116]])
 path([[-2965,4008],[-2931,4006]])
 // Shade the otherwise open north entrance without covering the flower beds.
 for(let j=0;j<36;j++){
   const x=-3405+410*rnd()
   plant(x,3941+16*rnd(),9+11*rnd(),j%5?'#54803a':'#ecafbc')
 }
 // Blossom trees between paths and at the water, leaving the parterre open.
 for(const [x,z,a,ll] of [[-3404,4119,.07,180],[-3374,4371,-.01,175],[-3232,4382,-.19,110],[-3019,4389,.02,70],[-3400,4160,1.37,158],[-3247,4270,-.13,67],[-3170,4185,1.94,63],[-3004,4212,-.13,54],[-3004,4270,-.15,57],[-3168,4304,.73,67]]){
   for(let j=0;j<ll;j+=6+rnd()*5){
    const [X,Z]=at(x,z,a,j,(rnd()-.5)*14)
    plant(X,Z,6.6+rnd()*6.5,rnd()<.37?'#edb9c2':rnd()<.25?'#ebead6':'#688c3f')
   }
 }
 // A roofed timber pergola looking down the flower walk.
 for(let i=-3;i<=3;i++){
   const x=-3190+4*i
   for(const k of [-1,1])post(x,1.85,4260+3*k,.19,3.7,'#efe0bd')
   box(x,3.84,4260,.41,.4,8,'#a78053')
 }
 for(let i=-3;i<=3;i++)box(-3190,4.18,4260+i,27,.3,.29,'#dac298')
 // The three Mizumoto ponds on the northeast side of the park.
 path([[-2932,4062],[-2875,4020],[-2812,4030],[-2771,4074],[-2670,4086],[-2638,4023],[-2658,3951],[-2748,3932],[-2810,3970],[-2812,4030]],2.7)
 for(const [x,z,a] of [[-2738,4001,.38],[-2702,4060,-.46]]){
   for(let i=-8;i<=8;i++){
    const [X,Z]=at(x,z,a,i*2.44,0),y=1.03+1.43*(1-(i/8)**2)
    box(X,y,Z,2.56,.44,3.79,'#9f5536',a)
    for(const k of [-1,1]){
     const [u,v]=at(X,Z,a,0,k*1.74)
     post(u,y+.55,v,.116,1.36,'#a43125')
     box(u,y+1.16,v,2.57,.22,.22,'#d5502d',a)
    }
   }
 }
 for(let j=0;j<1280;j++){
  const x=-3452+rnd()*840,z=3928+rnd()*574
  if(!inside(x,z,BLOCKS.parks[81])||x< -3410||x< -2920&&z<4407&&z>3950&&x> -3400&&z<4380)continue
  if(z>4410&&x> -3130)continue
  plant(x,z,8+10*rnd(),rnd()<.14?'#eaadbd':undefined)
 }
 return {inChannel,relocated}
}
