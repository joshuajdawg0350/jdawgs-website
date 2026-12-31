'use strict'
// Keep the painted lot surface, GPS shape and vehicle rows on the same
// footprint. Additional lots can be outside the original paving collection.
const parkingGround=LOTS.lots.filter(([id,P])=>id<0&&P.length>2).map(a=>a[1])
function* ParkingScene({plane,box,compact,clearRoad,stats,quad,batch,auditParked,stallWear,carPaint=0}){
 const groups=new Map(),occupied=new Map(),fixtures=new Map()
 const census=stats.parking={lots:LOTS.lots.length,rows:0,stalls:0,lamps:0,cars:0,dumpsters:0}
 const records=[],service=new Map()
 const paints=['#d3d3cb','#313844','#e7e7e3','#3c5363','#5c6f78','#a63e3a','#24466a','#a9ada9','#d8d0bc','#343538','#ebede2','#677782','#9c202b','#294841','#3e6089','#532b47','#aa7036','#222831','#756c60','#819baf','#edf2fa','#cb4c30','#53616d','#dfdbce']
 const styles=census.styles={sedan:0,suv:0,pickup:0,tesla:0,cybertruck:0,charger:0}
 census.detailed=0
 census.large={lots:0,cars:0,spaces:0,min:1,max:0}
 function hash(a){
   a=Math.imul(a^a>>>16,0x7feb352d)
   a=Math.imul(a^a>>>15,0x846ca68b)
   return (a^a>>>16)>>>0
 }
 const stripe='#eee9d5'
 const key=(x,z)=>Math.floor(x/12)*4096+Math.floor(z/12)
 function available(x,z,R,index=occupied){
   const k=key(x,z),r=R*R
   for(let i=k-4096;i<=k+4096;i+=4096)for(let m=i-1;m<=i+1;m++){
     const points=index.get(m)
     if(!points)continue
     for(let j=0;j<points.length;j+=2){
       const a=points[j]-x,b=points[j+1]-z
       if(a*a+b*b<r)return false
     }
   }
   return true
 }
 function occupy(x,z,index=occupied){
   const k=key(x,z)
   if(!index.has(k))index.set(k,[])
   index.get(k).push(x,z)
 }
 // Existing detailed courts and mission pullouts have priority over
 // parking synthesized from a broader map polygon.
 const custom=[[2540,5110,51,253],[2191,4888,180,36],[2133,5341,153,40],
   [-301,3136,16,78],[-302,3316,16,61],[-352,3300,19,18],[-2861,2876,34,21],
   [-1912,59,30,23],[-2489,5395,71,14],[1476,3120,63,21]]
 const protectedSpace=(x,z)=>custom.some(([a,b,r,t])=>Math.abs(a-x)<r&&Math.abs(b-z)<t)
 for(let [,x,z] of CIVIC.signs){occupy(x,z);occupy(x,z,fixtures)}
 for(let [i,[paving,outline,rows]] of LOTS.lots.entries()){
   const lotSlots=[];records.push(lotSlots)
   for(let [X,Z,deg,n,w] of rows){
     const A=deg*PI/180,C=cos(A),S=sin(A)
     census.rows++
     if(!(census.rows%112))yield
     for(let j=0;j<n;j++){
       const x=X+C*w*j,z=Z+S*w*j
       if(protectedSpace(x,z)||!available(x,z,2.27))continue
       const id=Streets.partition(x,z).i
       if(!groups.has(id))groups.set(id,{slots:[],vehicles:0,anchors:0})
       const block=groups.get(id)
       const seed=Math.abs(Math.imul((x*31+z*7)|0,71137)^Math.imul(1+(z*13-x*19)|0,45533))
       const lamp=n>=8&&j===1&&seed%5===0
       const anchor=!lamp&&seed%100<(16+i%21)&&block.anchors<19
       // The measured extent of the larger car is 4.32 m × 2.03 m.
       if(!clearRoad(x,z,2.94))continue
       if(lamp)census.lamps++
       if(anchor)block.anchors++
       if(lamp||anchor)occupy(x,z,fixtures)
       census.stalls++;occupy(x,z)
       const slot={x,z,A,C,S,w,j,n,lamp,anchor,seed,paving}
       block.slots.push(slot);lotSlots.push(slot)
     }
   }
 }
 // Reserve a single empty end stall along the service edge of a large
 // retail, office or industrial footprint. Use the original sparse anchors
 // here to preserve service pads even when full parking rows span cells.
 {
   const large=new Map(),size=96
   const cell=(i,j)=>i*4096+j
   for(const b of BLOCKS.buildings){
     const [x,z,w,d,,,kind]=b
     if(kind<1||kind>3||w*d<930||Math.min(w,d)<15)continue
     const r=Math.hypot(w,d)*.5+44
     for(let i=Math.floor((x-r)/size);i<=Math.floor((x+r)/size);i++)
      for(let j=Math.floor((z-r)/size);j<=Math.floor((z+r)/size);j++){
       const k=cell(i,j)
       if(!large.has(k))large.set(k,[])
       large.get(k).push(b)
      }
   }
   const best=new Map()
   let processed=0
   for(const block of groups.values()){
    if(++processed%128===0)yield
    for(const slot of block.slots){
     const {x,z,j,n,w,anchor,lamp,C,S}=slot
     if(anchor||lamp||n<6||j!==0&&j!==n-1||w<2.52)continue
     const nearby=large.get(cell(Math.floor(x/size),Math.floor(z/size)))
     if(!nearby||!available(x,z,4.23,fixtures)||!clearRoad(x,z,4.55))continue
     if(custom.some(([a,b,r,t])=>Math.abs(a-x)<r+5&&Math.abs(b-z)<t+5))continue
     for(const building of nearby){
       const [X,Z,W,D,a]=building,angle=a*PI/180,c=cos(angle),s=sin(angle)
       const dx=X-x,dz=Z-z
       const distance=Math.hypot(Math.max(0,Math.abs(dx*c+dz*s)-W*.5),Math.max(0,Math.abs(dz*c-dx*s)-D*.5))
       if(distance<4||distance>43)continue
       // Favor the back of a parking row over a stall across an aisle.
       const along=dz*C-dx*S,score=distance+(along<0?14:0)
       if((best.get(building)?.score??Infinity)>score)best.set(building,{slot,block,score})
     }
    }
   }
   const reserved=service
   for(const {slot,block} of [...best.values()].sort((a,b)=>a.score-b.score)){
     if(!available(slot.x,slot.z,11.9,reserved))continue
     occupy(slot.x,slot.z,reserved)
     slot.dumpster=true;block.service=true;census.dumpsters++
   }
 }
 // Choose occupancy across each complete parking record before splitting
 // detail by streaming cell. Apply this to supplemental aisle strips too.
 // Reserve a clear gap beside the service bays, even across a lot boundary.
 for(let i=0;i<records.length;i++){
   if(i%192===0)yield
   const slots=records[i],usable=slots.filter(v=>!v.lamp&&!v.dumpster)
   const candidates=usable.filter(v=>available(v.x,v.z,4.23,service))
   const n=usable.length
   if(!n)continue
   const target=Math.round(n*(.68+.01*(hash(i+71)%5)))
   const count=Math.min(candidates.length,n===1?target:Math.floor(n*.75),target)
   candidates.sort((a,b)=>hash(a.seed)-hash(b.seed))
   for(let j=0;j<count;j++){
     const v=candidates[j],code=hash(v.seed+23),type=code%100
     v.car=true
     v.kind=type<32?'sedan':type<64?'suv':type<83?'pickup':type<91?'tesla':type<98?'charger':'cybertruck'
     v.paint=v.kind==='cybertruck'?['#a5a9ae','#777e87','#c4c7c8'][(code>>>9)%3]:paints[(code>>>9)%paints.length]
     styles[v.kind]++
   }
   if(n>=20){
     const a=census.large
     a.lots++;a.cars+=count;a.spaces+=n;a.min=Math.min(a.min,count/n);a.max=Math.max(a.max,count/n)
   }
   census.cars+=count
 }
 for(const block of groups.values()){
   const cars=block.slots.filter(v=>v.car)
   block.vehicles=cars.length
   // Prefer end-of-row cars at the outside of the aisle for fine detail.
   cars.sort((a,b)=>Math.min(a.j,a.n-a.j-1)-Math.min(b.j,b.n-b.j-1)||hash(a.seed+31)-hash(b.seed+31))
   for(let j=0;j<Math.min(19,cars.length);j++){cars[j].fine=true;census.detailed++}
 }
 // Profile coordinates: rear deck, rear glass top, front glass top, hood,
 // belt height, roof height, half roof width. Local +z faces the headlights.
 const profile={
   sedan:[-1.51,-.96,.56,1.32,.91,1.44,.773],
   suv:[-2.04,-1.78,.58,1.36,1.04,1.74,.842],
   pickup:[-.49,-.41,.725,1.26,1.13,1.75,.825],
   tesla:[-1.93,-.57,.135,1.53,.865,1.417,.792],
   cybertruck:[-2.065,-.37,-.264,1.963,1.027,1.774,.819],
   charger:[-1.456,-.86,.524,1.198,.904,1.38,.735]
 }
 function silhouette(v,distant){
   const {x,z,A,seed,kind,paint}=v,flip=seed&128?-1:1,angle=A+(flip<0?PI:0)
   if(!distant)auditParked?.({x,z,yaw:angle,kind,paint})
   const [rear,lo,hi,front,belt,height,width]=profile[kind]
   if(!quad||!batch){
     box(x,belt/2,z,1.874,belt,4.26,paint,A)
     const t=(lo+hi)/2*flip
     box(x-v.S*t,(belt+height)/2,z+v.C*t,width*2,height-belt,hi-lo,paint,A)
     return
   }
   const bin=batch(x,z),c=v.C*flip,s=v.S*flip,w=.942
   const glass='#273947',rubber='#20242a',silver='#818d99'
   const pt=(u,y,t)=>[x+c*u-s*t,y,z+s*u+c*t]
   // Painted panels and windows share the lacquered finish of the near cars.
   const face=(a,b,d,e,X,Y,Z,col)=>quad(bin,[...a,...b,...d,...e],[X*c-Z*s,Y,X*s+Z*c],col,col===paint||col===glass||col==='#40576b'||col==='#243543'?carPaint:0)
   const roof=(a,b,h,H,W,R,col)=>{
     const f=1/Math.hypot(b-a,h-H)
     face(pt(-W,h,a),pt(-R,H,b),pt(R,H,b),pt(W,h,a),0,(b-a)*f,(h-H)*f,col)
   }
   const pickup=kind==='pickup',cyber=kind==='cybertruck',ev=kind==='tesla'
   roof(-2.125,rear,belt,belt,w,w,pickup?rubber:paint)
   roof(rear,lo,belt,height,w,width,cyber?'#424c52':glass)
   roof(lo,hi,height,height,width,width,ev?'#243543':paint)
   roof(hi,front,height,belt,width,w,'#40576b')
   roof(front,2.125,belt,belt,w,w,paint)
   for(const j of [-1,1]){
     const end=(y,Y,b,B,t,col)=>face(pt(j*b,y,j*t),pt(j*B,y,j*t),pt(j*B,Y,j*t),pt(j*b,Y,j*t),0,0,j,col)
     const side=(y,Y,a,b,W,R,col)=>face(pt(j*W,y,j*a),pt(j*R,Y,j*a),pt(j*R,Y,j*b),pt(j*W,y,j*b),j,0,0,col)
     const low=distant?.091:.231
     side(low,belt,-2.125,2.125,w,w,paint)
     end(low,belt,-w,w,2.125,paint)
     const a=j>0?rear:-front,b=j>0?front:-rear
     face(pt(j*w,belt,j*a),pt(j*width,height,j*(j>0?lo:-hi)),pt(j*width,height,j*(j>0?hi:-lo)),pt(j*w,belt,j*b),j*.98,.19,0,glass)
     if(distant)continue
     if(pickup)side(belt,belt+.063,a,b,w,w,paint)
     if(!cyber)side(belt,height,-.047,.047,w+.009,width+.009,metalColor)
     for(const k of [-1,1]){
       const center=k*1.342
       side(.015,.653,center-.304,center+.304,.957,.957,rubber)
       side(.158,.506,center-.177,center+.177,.968,.968,silver)
       if(!cyber)end(belt-.243,belt-.077,k*.665-.223,k*.665+.223,2.135,j>0?'#f6eed2':'#bb242c')
     }
     end(.29,.397,-.924,.924,2.141,rubber)
     if(cyber)end(belt-.16,belt-.086,-.914,.914,2.138,j>0?'#f5fafa':'#c3232a')
     if(kind==='charger'&&j<0)end(belt-.181,belt-.117,-.51,.51,2.138,'#c6232b')
   }
 }
 const metalColor='#263238'
 function dumpster(x,z,A,C,S,seed,distant){
   // Positive local Z runs away from the aisle. Keep even the fork sleeves
   // inside a 2.42 m span. All parts share the street material and bin.
   const [body,light,trim]=[
    ['#27564d','#437665','#143932'],['#28526d','#4d7791','#183848'],
    ['#395952','#63816e','#213d37'],['#42664a','#598359','#2a4935']
   ][seed%4]
   const rubber='#1f2829',steel='#a5aeab',black='#172022',safety='#edb638'
   const b=(u,y,v,w,h,d,col)=>box(x+C*u-S*v,y,z+S*u+C*v,w,h,d,col,A)
   b(0,.938,0,2.102,1.426,1.555,body)
   b(0,1.694,0,2.218,.136,1.69,rubber)
   if(distant)return
   plane(x,.014,z,2.47,3.15,'#a4a09a',A)
   plane(x,.021,z,2.307,1.787,'#525452',A)
   b(0,.264,0,2.148,.116,1.602,trim)
   b(0,1.609,0,2.186,.095,1.634,light)
   b(0,1.765,.794,2.18,.063,.061,steel)
   for(let j of [-1,1]){
    // Twin injection-molded covers with reinforcing beads, hinge and pull.
    b(.55*j,1.763,-.014,1.066,.063,1.641,'#303a3c')
    b(.57*j,1.735,.81,.383,.129,.106,black)
    b(.55*j,1.721,-.876,.31,.047,.093,steel)
    for(let n=0;n<5;n++)b(j*(.126+n*.214),1.807,0,.055,.045,1.487,'#424b4a')
    b(1.104*j,.992,0,.196,.32,1.56,trim)
    b(1.104*j,1.15,0,.203,.036,1.597,light)
    b(1.104*j,.986,-.787,.143,.211,.025,black)
    for(let r of [-1,1]){
     b(j*.984,.943,r*.778,.076,1.284,.084,light)
     b(j*.598,.943,r*.778,.049,1.278,.057,light)
     b(j*.841,1.387,r*.823,.194,.098,.023,safety)
     // Recessed casters and zinc brackets beneath the steel floor.
     b(j*.847,.202,r*.583,.153,.107,.177,steel)
     b(j*.847,.126,r*.583,.112,.184,.161,rubber)
     b(j*.847,.126,r*.583,.111,.134,.202,rubber)
     b(j*.912,.127,r*.583,.031,.084,.079,steel)
    }
   }
   // Raised stencil label built into the same batch, without a new texture.
   b(0,1.171,-.791,1.042,.391,.057,'#f3f0d9')
   b(0,1.016,-.824,1.018,.054,.012,safety)
   for(const [i,rows] of wasteLetters.entries())for(const [u,v,w,h] of rows)
     b((2-i)*.191-u*.039,1.208+v*.043,-.826,.039*w,.043*h,.018,black)
 }
 // TRASH, expressed as strokes in a 3 by 5 cell. Text faces the aisle.
 const wasteLetters=[
   [[0,2,3,1],[0,-.5,1,4]],
   [[-1,0,1,5],[0,2,2,1],[1,1,1,2],[0,0,2,1],[.5,-1,1,1],[1,-2,1,1]],
   [[-1,-.5,1,4],[1,-.5,1,4],[0,2,2,1],[0,0,1,1]],
   [[0,2,3,1],[-1,1,1,1],[0,0,3,1],[1,-1,1,1],[0,-2,3,1]],
   [[-1,0,1,5],[1,0,1,5],[0,0,1,1]]
 ]
 function draw(k,distant=false){
   const block=groups.get(k.i)
   if(!block)return
   for(const slot of block.slots){
     const {x,z,A,C,S,w,j,n,lamp,car,seed,dumpster:bin}=slot
     if(bin)dumpster(x,z,A,C,S,seed,distant)
     if(distant){
       if(car)silhouette(slot,true)
       continue
     }
     const color=(seed&8)?stripe:'#dbd4b6'
     for(let sign of [-1,1]){
       if(sign>0&&j<n-1)continue
       plane(x+sign*C*w*.5,.006,z+sign*S*w*.5,.103,4.92,color,A)
     }
     if(lamp){
       plane(x,.012,z,w-.46,4.69,'#cabca9',A)
       plane(x,.019,z,w-.78,4.31,'#83985f',A)
       box(x,.463,z,.557,.922,.562,'#aa9b81',A)
       box(x,4.526,z,.148,8.53,.157,'#455059',A)
       box(x,8.792,z,.213,.12,2.446,'#393f48',A)
       for(let j of [-1,1]){
         box(x-j*S*1.117,8.77,z+j*C*1.117,.695,.183,.91,'#38404d',A)
         plane(x-j*S*1.117,8.869,z+j*C*1.117,.605,.738,'#707376',A)
         box(x-j*S*1.65,.311,z+j*C*1.65,1.244,.577,.78,'#566f38',A)
       }
     }else{
       if(!bin&&(seed&3)===1)stallWear?.(x,z,A,hash(seed),slot.paving<0?'#7b7e84':'#8c8c8a',.001)
       if(car){
         if(slot.fine)compact(x,z,A+(seed&128?PI:0),slot.paint,slot.kind)
         else silhouette(slot,false)
       }
       if(!bin&&((seed%9===0&&!car)||n<6&&!car&&j===0))box(x-S*2.18,.08,z+C*2.18,1.792,.16,.189,'#c4bcb2',A)
     }
   }
 }
 return {draw,slots:k=>groups.get(k.i)?.slots||[],hasCars:k=>groups.get(k.i)?.vehicles>0||!!groups.get(k.i)?.service,near:(x,z,r=5.1)=>!available(x,z,r)}
}

// A small, shared GPS index avoids walking all the aisle strips every frame.
const parkingAreasNear=(()=>{
 const areas=new Map(),key=(x,z)=>x*2048+z
 for(let p of parkingGround){
   const [a,b]=p[0],i=key(Math.floor(a/360),Math.floor(b/360))
   if(!areas.has(i))areas.set(i,[])
   areas.get(i).push(p)
 }
 return function*(x,z,r){
   const m=r+185
   for(let u=Math.floor((x-m)/360);u<=(x+m)/360;u++)
     for(let v=Math.floor((z-m)/360);v<=(z+m)/360;v++){
       let a=areas.get(key(u,v))
       if(a)yield a
     }
 }
})()
