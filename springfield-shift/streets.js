'use strict'
// WGS84, east and south in meters from 37.2089, -93.2922.
// The street renderer and router read the same unscaled lines.
// Main-street job pullouts. Each pin projects onto the specified traffic
// direction, with room behind the shop for its full footprint.
const formerPrintShop=SGF.sites[8]
SGF.sites[8]=[8418,2052.9,5484.7,1,11.1,'Sign pickup']
SGF.sites.push(
 [8276,-3660,-352.4,1,11.1,'Storage check'],
 [7096,2125.8,-644.3,0,11.1,'Flower cart'],
 [7774,-319,6383.9,1,11.1,'Patio setup'],
 [7156,1337.6,4354,1,11.1,'Bike rack'],
 [8007,2753.8,-2932.8,0,11.1,'Book drive'],
 [8220,-6078.2,4106.4,0,11.1,'Plant nursery'],
 [7854,1638.1,5477.8,0,11.1,'Order pickup'],
 [6599,-4272.6,-3613.8,1,11.1,'Tool bench']
)
const Streets=(()=>{
 const nodes=SGF.pts.map(([x,z],i)=>({x,z,i,links:[],arms:[],lift:0})),edges=[],arcs=[]
 const d=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
 const geo=p=>[37.2089-p.z/110982,-93.2922+p.x/88765]
 const rules=new Map()
 for(let [a,b,n] of SGF.turns){
   if(!rules.has(a))rules.set(a,{no:new Set(),only:new Set()})
   rules.get(a)[n.startsWith('only')?'only':'no'].add(b)
 }
 const arterial=n=>n.replace(/^[NSEW] /,'')
 function arc(e,pts){
   const u=pts[0],v=pts.at(-1),head=Math.atan2(pts[1].z-u.z,pts[1].x-u.x),tail=Math.atan2(v.z-pts.at(-2).z,v.x-pts.at(-2).x)
   const r={id:arcs.length,e,pts,u,v,head,tail};arcs.push(r);u.links.push(r);return r
 }
 for(const [idx,cls,lanes,flag,mph,osm,points] of SGF.links){
   const ps=points.map(n=>nodes[n]),a=ps[0],b=ps.at(-1),name=SGF.names[idx]
   const one=!!(flag&1),wide=cls>2&&cls<7,major=cls>=2&&cls<=6
   const laneWidth=cls===6?3.65:wide?3.46:cls===1?3.05:3.22
   const half=lanes*laneWidth/2+(cls===6?1.95:cls===8?.32:.51)
   const offset=one?(lanes-1)*laneWidth/2:laneWidth*(lanes>=4?(lanes===5?2:1.5):lanes===3?1:.5)
   let len=0
   for(let i=1;i<ps.length;i++)len+=d(ps[i-1],ps[i])
   const e={id:edges.length,osm,a,b,ps,cls,name,base:arterial(name),lanes,one,mph,wide,major,laneWidth,half,offset,len,bridge:!!(flag&2),ramp:cls===7}
   edges.push(e);e.f=arc(e,ps);e.r=one?null:arc(e,ps.slice().reverse())
   a.arms.push(e);b.arms.push(e)
   if(e.bridge)for(const p of ps)p.lift=6.1
 }
 // Carry elevated bridges down gentle approaches, leaving unrelated
 // streets below them at grade. Adjacent edges share the same node height.
 for(let k=0;k<8;k++)for(const e of edges){
   for(const pts of [e.ps,e.r?.pts||e.ps.slice().reverse()]){
     for(let i=1;i<pts.length;i++){
       let a=pts[i-1],b=pts[i];b.lift=Math.max(b.lift,a.lift-d(a,b)*.055)
     }
   }
 }
 function near(x,z,n='',max=Infinity){
   let best=null,b=max
   for(let p of nodes){
     if(!p.links.length||Math.abs(p.x-x)>b||Math.abs(p.z-z)>b)continue
     const k=Math.hypot(p.x-x,p.z-z)
     if(k<b&&(!n||p.arms.some(e=>e.name.includes(n)))){b=k;best=p}
   }
   return best
 }
 const spawn=near(202,-5,'Park Central East')
 const heavy=nodes.filter(n=>n.arms.length>=3&&n.arms.some(e=>e.major))
 for(const [x,z] of SGF.signals){
   let b=32,pick
   for(const n of heavy){
    if(Math.abs(n.x-x)>b||Math.abs(n.z-z)>b)continue
    const k=Math.hypot(n.x-x,n.z-z)
    if(k<b){b=k;pick=n}
   }
   if(pick)pick.signal=true
 }
 // Attach to the same directed edge used for turn instructions and for
 // rendering. This avoids attributing a side road's stop to the main road.
 function station(e,s){
   for(let i=1;i<e.ps.length;i++){
     const a=e.ps[i-1],b=e.ps[i],L=d(a,b)
     if(s>L&&i<e.ps.length-1){s-=L;continue}
     const t=sat(s/L)
     return {x:mix(a.x,b.x,t),z:mix(a.z,b.z,t),y:mix(a.lift,b.lift,t),dx:(b.x-a.x)/L,dz:(b.z-a.z)/L,slope:(b.lift-a.lift)/L}
   }
 }
 const devices=[]
 for(const [i,[x,z,r,ids,names]] of SGF.circles.entries()){
   const circle={i,x,z,r,names,square:i===8}
   for(let id of ids)edges[id].circle=circle
 }
 function attach(e,m){
   const c={...station(e,m.s),...m,e}
   ;(e.controls||=[]).push(c);devices.push(c)
 }
 for(let [id,mph] of SGF.controls.speeds)edges[id].posted=mph
 for(let [id,s,x,z,style,school,nodeId] of SGF.controls.crossings)
   attach(edges[id],{s,dir:0,kind:'walk',style,school,nodeId})
 for(let [kind,list] of [['stop',SGF.controls.stops],['yield',SGF.controls.yields]])
   for(let [id,dir,s,x,z,nodeId,style] of list)attach(edges[id],{s,dir,kind,style,nodeId})
 function turn(a,b){
   if(!a||!b)return 0
   if(a.u===b.v||a.e===b.e)return Infinity
   let angle=Math.abs(angleDiff(a.tail,b.head))
   // Avoid acute switchbacks on the divided-road connectors.
   if(angle>2.13)return Infinity
   const forbid=rules.get(a.e.osm)
   if(forbid&&(forbid.no.has(b.e.osm)||forbid.only.size&&!forbid.only.has(b.e.osm)&&a.v.links.some(k=>forbid.only.has(k.e.osm))))return Infinity
   const change=a.e.base!==b.e.base
   return (change?5.2:0)+(angle>.52?(angleDiff(a.tail,b.head)<0?6:2):0)+(a.v.signal?3.9:0)
 }
 const costs=new Float64Array(arcs.length),pred=new Int32Array(arcs.length)
 // A* on directed approaches. Keep the incoming arc for turn restrictions.
 function route(from,to,prior=null,next=null){
   if(from===to&&turn(prior,next)<Infinity)return []
   const heap=[]
   costs.fill(Infinity)
   function push(r,dist,last){
    const idx=r.id
    if(costs[idx]<=dist)return
    costs[idx]=dist;pred[idx]=last
    const h=[dist+d(r.v,to)/32,dist,idx];let i=heap.length
    while(i&&heap[(i-1)>>1][0]>h[0]){heap[i]=heap[(i-1)>>1];i=(i-1)>>1}heap[i]=h
   }
   function advance(p,prev,dist){
    for(let r of p.links){
     const e=r.e,c=dist+turn(prev,r)+e.len/(.44704*e.mph)*(e.cls===1?1.42:e.cls===8?1.77:e.base==='Park Central Square'?2.2:1)
     if(c<costs[r.id])push(r,c,prev===prior?-1:prev.id)
    }
   }
   advance(from,prior,0)
   while(heap.length){
    const [,cost,i]=heap[0],end=heap.pop()
    if(heap.length){
     let k=0
     while(2*k+1<heap.length){
      let j=2*k+1;if(heap[j+1]?.[0]<heap[j][0])j++
      if(heap[j][0]>=end[0])break
      heap[k]=heap[j];k=j
     }heap[k]=end
    }
    if(cost>costs[i])continue
    const a=arcs[i]
    if(a.v===to&&turn(a,next)<Infinity){
     let path=[]
     for(let j=i;j>=0;j=pred[j])path.push(arcs[j])
     return path.reverse()
    }
    advance(a.v,a,cost)
   }
   throw Error('No legal drive '+from.i+' to '+to.i)
 }
 const signed=(a,b)=>Math.atan2(b.z-a.z,b.x-a.x)
 function path(way,via=[]){
   let points=[],length=0,steps=[],signals=[],lights=[]
   const add=(x,z,q,y=q.lift||0)=>{
    const last=points.at(-1),e=q.e,name=q.name||e?.name
    if(last){let n=Math.hypot(last.x-x,last.z-z);if(n<.01)return;length+=n}
    points.push({x,z,name,e,lift:y,s:length})
   }
   add(way[0].x,way[0].z,way[0]);way[0].atS=0
   for(let i=1;i+1<way.length;i++){
    const a=way[i-1],b=way[i],c=way[i+1],angle=angleDiff(signed(a,b),signed(b,c))
    const inside=angle>.45?Math.max(5,3.1*(Math.min(a.e.half,b.e.half)-1.1)):Infinity
    const r=Math.min(inside,b.bay?9:b.e?.wide?15:10,d(a,b)*.458,d(b,c)*.458)
    if(b.signal){
      const distance=length+d(points.at(-1),b)
      signals.push(distance)
      const dx=(b.x-a.x)/d(a,b),dz=(b.z-a.z)/d(a,b)
      const last=lights.at(-1)
      // A pair of stop lines on a divided road is one signal phase.
      if(b.node&&(!last||distance-last.s>40)){
        const width=Math.max(0,...b.node.arms.filter(e=>e.base!==a.e.base).map(e=>e.half))||a.e.half
        lights.push({x:b.node.x,z:b.node.z,node:b.node,s:distance,dx,dz,stop:distance-width-7.3,base:a.e.base})
      }
    }
    if(Math.abs(angle)<.023){add(b.x,b.z,b);b.atS=length;continue}
    let r1=r/d(a,b),r2=r/d(b,c),n=Math.min(16,2*Math.ceil(1+Math.abs(angle)*3))
    for(let j=0;j<=n;j++){
     const p=j/n,x=(1-p)**2*r1,z=p*p*r2
     add(b.x+(a.x-b.x)*x+(c.x-b.x)*z,b.z+(a.z-b.z)*x+(c.z-b.z)*z,j<n*.5?a:b,(b.lift||0)*(1-x-z)+(a.lift||0)*x+(c.lift||0)*z)
     if(j===n*.5)b.atS=length
    }
   }
   add(way.at(-1).x,way.at(-1).z,way.at(-1))
   way.at(-1).atS=length
   const find=s=>{
    let l=1,h=points.length-1
    while(l<h){const k=(l+h)>>1;if(points[k].s<s)l=k+1;else h=k}
    return l
   }
   function at(s,lane=0){
    let i=find(s),a=points[i-1],b=points[i],l=b.s-a.s,dx=(b.x-a.x)/l,dz=(b.z-a.z)/l
    return {x:a.x+dx*(s-a.s)-dz*lane,z:a.z+dz*(s-a.s)+dx*lane,dx,dz,name:s>=b.s?b.name:a.name,e:s>=b.s?b.e:a.e,lift:mix(a.lift,b.lift,sat((s-a.s)/l))}
   }
   function smooth(s,lane=0,r=3.5){
    const a=at(s-r),b=at(s+r),p=at(s,lane),len=d(a,b)||1;p.dx=(b.x-a.x)/len;p.dz=(b.z-a.z)/len;return p
   }
   const offsets=new Float32Array(Math.ceil(length)+2)
   for(let i=0;i<offsets.length;i++)offsets[i]=at(i).e.offset
   // A narrow approach cannot be driven at the offset of the wider
   // departure. Constrain both sides of the transition before smoothing.
   for(let i=1;i<offsets.length;i++)offsets[i]=Math.min(offsets[i],offsets[i-1]+.23)
   for(let i=offsets.length-2;i>=0;i--)offsets[i]=Math.min(offsets[i],offsets[i+1]+.23)
   for(let pass=0;pass<2;pass++){
    const prev=offsets.slice()
    for(let i=0;i<offsets.length;i++){
     let v=0;for(let k=-7;k<=7;k++)v+=prev[sat(i+k,0,prev.length-1)]
     offsets[i]=v/15
    }
   }
   const lane=s=>{s=sat(s,0,length);let i=Math.floor(s);return mix(offsets[i],offsets[i+1],s-i)}
   // Keep the upcoming instruction until the centre of that exact
   // junction. A passed street and a prefix change are not turns.
   const postings=[]
   for(let i=0;i<way.length-1;i++){
     const q=way[i],b=way[i+1],e=q.e
     if(!e)continue
     if(i&&way[i-1].e!==e&&!q.bay){
       const a=way[i-1],angle=angleDiff(signed(a,q),signed(q,b))
       const leaving=a.e.circle&&a.e.circle!==e.circle,entering=e.circle&&a.e.circle!==e.circle
       // A junction can ask the driver to turn to stay on the same street.
       const choice=Math.abs(angle)>1.12&&q.node?.links.some(r=>r.e!==e&&r.e!==a.e&&Math.abs(angleDiff(signed(a,q),r.head))<2.13)
       if(q.atS>3&&q.atS<length-4&&(entering||leaving||Math.abs(angle)>.47&&e.base!==a.e.base||choice&&!e.circle)){
         let name=q.name
         // A short median crossing may be tagged like the street on
         // the other side. Name the road we will actually emerge onto.
         if(a.e.one&&angle<-.65&&way[i+2]&&b.atS-q.atS<28&&b.e.base!==e.base&&b.node?.arms.some(h=>h.base===a.e.base&&h.one)&&Math.abs(angleDiff(signed(q,b),signed(b,way[i+2])))<.4)name=b.name
         if(entering&&!e.circle.square)name='Roundabout'
         steps.push({s:q.atS,name,angle,from:a.name,entering,leaving,circle:e.circle,round:entering&&!e.circle.square})
       }
     }
     if(!e.controls)continue
     const l=d(q,b),ux=(b.x-q.x)/l,uz=(b.z-q.z)/l
     for(let c of e.controls){
       if(c.dir&&(ux*c.dx+uz*c.dz)*c.dir<.4)continue
       const x=c.x-q.x,z=c.z-q.z,t=x*ux+z*uz
       if(t<-.12||t>l+.12||Math.abs(ux*z-uz*x)>1.4)continue
       // The van follows a rounded corner inside the intersection.
       // Keep road controls fixed at their true station on the straight.
       const s=sat(t<=l*.5?q.atS+t:b.atS-(l-t),q.atS,b.atS)
       if(s<3||s>length-1||postings.some(p=>p.c===c&&Math.abs(p.s-s)<7))continue
       postings.push({s,c})
     }
   }
   postings.sort((a,b)=>a.s-b.s)
   return {at,smooth,lane,find,length,points,way,via,steps,signals,lights,postings}
 }
 const gigs=[
  ['box','Moving day','Park Central East','Move Mia’s last box.','Mia','Put the last box on the rolling cart.',27,'#ffae34','Moving help'],
  ['grass','Showing at two','West Grand Street','Mow the rental before a showing.','Ben','Guide the mower across the front lawn before the next showing.',29,'#69d385','Yard work'],
  ['proof','Proof patrol','Kearney Street print shop','Catch an error before Jo prints 200 posters.','Jo','Compare the proofs to Jo’s order and correct the mismatch.',32,'#ac95ff','Proofreading'],
  ['food','Ballpark rush','Route 66 Stadium','Serve a fan at a ballpark stand.','Luis','Pick the right order and hand it to the next fan.',34,'#ff7656','Event help'],
  ['clean','Squeaky clean','South Avenue','Help Ava get the windows ready for opening day.','Ava','Use the squeegee to clear all three panes.',18,'#53ceef','Cleaning'],
  ['parcel','One box run','Historic C-Street','Bring Sam a box of supplies.','Sam','Lift one box from the van and deliver it to Sam’s counter.',25,'#ffb548','Delivery'],
  ['snap','Listing check','Walnut Street home','Check a vacant listing for Dee.','Dee','Take three exterior photos for Dee without entering the property.',22,'#54dfc4','Photo checks'],
  ['lights','Showtime','Walnut Street theatre','Help Kai rehearse the lights before curtain call.','Kai','Run the three lighting cues and check the result before the show.',34,'#ff88bd','Event setup']
  ,['sign','Sign run','Battlefield Mall','Deliver two signs to Nia’s booth on Glenstone.','Nia','Tap both signs that match the sample, then deliver them.',16,'#64d7fe','Pickup & delivery'],
  ['license','Café lights','Park Central West','Restore café lights.','Vic','Play as a license-verified electrician. Check and restore two exterior fixtures.',0,'#ffbb5a','Licensed electrical'],
  ['water','Porch patrol','West Republic Road','Water a porch garden.','Ruth','Water the pink flowers before the afternoon heat.',0,'#72d98a','Plant care'],
  ['desk','Studio setup','Kansas at Battlefield','Finish a desk for Izzy.','Izzy','Fit the desktop onto a waiting frame.',0,'#60dfea','Furniture assembly'],
  ['check','Curb appeal','Midtown · Division St','Show the front of a rental before a tour.','Elena','Walk up and photograph the whole front of the house.',0,'#75dcb8','Property manager'],
  ['check','Truck arrived?','Springfield Expo Center','Find the box truck at the Expo Center.','Reed','Photograph the delivery truck by the entrance.',0,'#77d1ff','Event coordinator'],
  ['check','Pickup check','Campbell at Bass Pro','Confirm the red pickup is in the lot.','Tess','Show the red pickup in its marked space.',0,'#ffbf67','Fleet manager'],
  ['check','Shop opening','West Commercial St','Check a shop window on C-Street.','Omar','Photograph the OPEN sign from the sidewalk.',0,'#f2a8b4','Shop owner'],
  ['check','Garage check','South Scenic Avenue','See if a garage door was left open.','Kit','Photograph the garage door from the drive.',0,'#81d9ca','Real estate agent'],
  ['check','Gate check','West Bypass','Check the gate after a delivery.','Lori','Send a photo of the gate from the public side.',0,'#eeb1f2','Property manager']
  ,['check','Truck at the dock','Kearney near Glenstone','Check a shipment for a shop owner.','Ana','Photograph the white truck at the loading bay.',0,'#84daff','Store manager'],
  ['check','Opening shift','Sunshine · West Bypass','Check the OPEN sign for the owner.','Cole','Get a clear photo of the OPEN sign.',0,'#ffbb8e','Business owner'],
  ['check','Before the crew','Primrose · Medical Mile','Check a contractor’s gate.','Nell','Photograph the closed gate from outside.',0,'#a1e7b9','Site manager'],
  ['check','Stockroom run','South Glenstone','Check the truck at the receiving door.','Dale','Take a photo of the delivery truck.',0,'#97e3e1','Retail manager'],
  ['check','On the clock','North Kansas Expressway','See if the shop is open for pickups.','Jill','Show the OPEN sign in your photo.',0,'#ffb282','Caterer'],
  ['check','Before the tour','East Republic Road','Show the front porch to an agent.','Joey','Take a photo of the front of the house.',0,'#ffdb73','Real estate agent']
 ,['check','Lock check','West Chestnut','Check the lock on unit 17.','Jules','Show the padlock on the blue door.',0,'#ffbd6b','Property manager'],
  ['check','Market morning','East Chestnut','Is the flower cart set up?','Mae','Take one photo of the flower cart.',0,'#ffa3ca','Florist'],
  ['check','Lunch rush','South Campbell','Show the patio before lunch.','Luz','Get the tables and umbrellas in the shot.',0,'#9ddfea','Restaurant owner'],
  ['check','Bike return','South National','Find the turquoise rental bike.','Bea','Show the bike in its rack.',0,'#a4edd5','Rental manager'],
  ['carry','Books for students','North Glenstone','Move one box of donated books.','Eli','Take the books to the donation table.',0,'#fde394','Campus volunteer'],
  ['carry','Fresh ferns','South West Bypass','Move a plant crate to the display.','Nora','Carry the ferns over to the display.',0,'#bdf0ac','Nursery owner'],
  ['carry','Ready for pickup','East Battlefield','Move a packed order to pickup.','Dani','Bring the order to the pickup counter.',0,'#f7b787','Shop owner'],
  ['carry','Tool run','West Kearney','Move the red toolbox to the counter.','Cal','Bring the toolbox to the service counter.',0,'#9fe2ed','Mechanic']
 ].map(([type,title,place,desc,person,help,par,color,tag],id)=>({id,type,title,place,desc,person,help,node:edges[SGF.sites[id<9?id:id+1][0]].a,par,color,tag}))
 // Index by rendered segment. This index is shared by the road mesh, GPS
 // and traffic so none needs to walk the whole Springfield graph per frame.
 const cell=144,grid=new Map(),key=(x,z)=>x*2048+z
 function partition(x,z){
   const u=Math.floor(x/cell),v=Math.floor(z/cell),i=key(u,v)
   if(!grid.has(i))grid.set(i,{i,u,v,roads:[],jct:[],buildings:[],parks:[],rails:[],names:[]})
   return grid.get(i)
 }
 for(let e of edges){
   for(let i=1;i<e.ps.length;i++){
     let a=e.ps[i-1],b=e.ps[i],r=d(a,b),count=Math.ceil(r/60)
     for(let j=0;j<count;j++){
       let t=(j+.5)/count,x=mix(a.x,b.x,t),z=mix(a.z,b.z,t)
       partition(x,z).roads.push({x,z,e,len:r/count,dx:(b.x-a.x)/r,dz:(b.z-a.z)/r,
          a:!j?a:null,b:j+1===count?b:null,h:mix(a.lift,b.lift,t),dy:(b.lift-a.lift)/count})
     }
   }
 }
 for(let p of nodes)if(p.arms.length>2)partition(p.x,p.z).jct.push(p)
 function nearby(x,z,r,fn){
  for(let u=Math.floor((x-r)/cell);u<=Math.floor((x+r)/cell);u++)
   for(let v=Math.floor((z-r)/cell);v<=Math.floor((z+r)/cell);v++){
    const k=grid.get(key(u,v));if(k)fn(k)
   }
 }
 function opposite(p,e){
   let best=34,sep=0
   nearby(p.x,p.z,40,cell=>{
    for(let a of cell.roads){
     if(a.e.base!==e.base||a.dx*p.dx+a.dz*p.dz>-.998||!a.e.one)continue
     let dx=p.x-a.x,dz=p.z-a.z,u=dx*a.dx+dz*a.dz,v=dx*a.dz-dz*a.dx
     if(Math.abs(u)>a.len*.5+.31||v<6.35||v>best)continue
     best=v;sep=v+a.e.offset
    }
   })
   return sep
 }
 return {nearby,partition,grid,cell,key,opposite,nodes,edges,arcs,near,geo,spawn,gigs,route,path,d,turn,heavy,arterial,devices,station}
})();
if(typeof module!=='undefined')module.exports=Streets;
