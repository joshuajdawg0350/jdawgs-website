'use strict'
// Illustrative east-side suburbs. Generate records in the native parcel
// format so the road, GPS, aerial backdrop and collisions use one footprint.
// Only the road centerlines here are mapped, not individual house addresses.
function eastBlocks({stats}){
 if(BLOCKS.eastSide){stats.eastSide=BLOCKS.eastSide;return}
 const census=stats.eastSide={homes:0,shops:0,trees:0,lots:0}
 const cells=new Map(),key=(i,j)=>i*2048+j
 function reserve(x,z,r){
   const i=Math.floor(x/48),j=Math.floor(z/48),k=key(i,j)
   for(let u=i-1;u<=i+1;u++)for(let v=j-1;v<=j+1;v++){
     const current=cells.get(key(u,v))
     if(current)for(const [a,b,R] of current)if((a-x)**2+(b-z)**2<(r+R)**2)return false
   }
   if(!cells.has(k))cells.set(k,[])
   cells.get(k).push([x,z,r])
   return true
 }
 // Leave the eastern freight siding and mapped footpaths clear.
 for(const path of [...BLOCKS.rails,...BLOCKS.paths.map(a=>a[1])]){
   for(let i=1;i<path.length;i++){
     const [x,z]=path[i-1],[u,v]=path[i]
     if(Math.max(x,u)<3950)continue
     const n=Math.ceil(Math.hypot(x-u,z-v)/5)
     for(let j=0;j<n;j++)reserve(x+(u-x)*j/n,z+(v-z)*j/n,6)
   }
 }
 // Same clearance test as the street renderer with squared distances.
 // Skip the many distant road segments within each 144 metre road cell.
 function clearRoad(x,z,r){
   if(onLot(x,z,r))return false
   let clear=true
   Streets.nearby(x,z,60+r,k=>{
     if(!clear)return
     for(const t of k.roads){
       const a=x-t.x,b=z-t.z,R=t.e.half+r
       if(Math.abs(a)>30+R||Math.abs(b)>30+R)continue
       const along=Math.max(0,Math.abs(a*t.dx+b*t.dz)-t.len*.5),across=a*t.dz-b*t.dx
       if(along*along+across*across<R*R){clear=false;return}
     }
   })
   return clear
 }
 const edges=Streets.edges.filter(e=>e.cls>=1&&e.cls<=4&&!e.bridge&&!e.ramp&&e.ps.some(p=>p.x>3990))
 edges.sort((a,b)=>b.cls-a.cls||a.id-b.id)
 const trees=[]
 const round=v=>Math.round(v*10)/10
 for(const e of edges){
   // Derive samples from the road, keeping the rest of the city's random
   // sequence unchanged. Priority to the larger streets at an intersection.
   let seed=(Math.imul(e.id+107,2654435761)>>>0)
   const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
   const retail=e.cls>=3||e.cls===2&&(rnd()<.29||/Eastgate/.test(e.name))
   const count=Math.max(1,Math.round(e.len/(retail?49:30)))
   for(let i=0;i<count;i++){
     const p=Streets.station(e,e.len*(i+.5)/count)
     if(p.x<3990||p.x>6370||p.y>.35||!Number.isFinite(p.dx+p.dz))continue
     for(const side of [-1,1]){
       // Positive local Z points to the street, for doors and mailboxes.
       const C=p.dx*side,S=p.dz*side,A=round(Math.atan2(S,C)*180/Math.PI)
       const pt=(u,v)=>[round(p.x+C*u+S*v),round(p.z+S*u-C*v)]
       const w=retail?20+Math.floor(rnd()*9):10+Math.floor(rnd()*6)
       const d=retail?13+Math.floor(rnd()*5):9+Math.floor(rnd()*4)
       const kind=retail?(rnd()<.23?2:1):0,lv=1+Number(rnd()<(kind===2?.79:.21))
       const h=kind===2?49+37*(lv-1):retail?56+33*(lv-1):49+31*(lv-1)
       const front=e.half+(retail?17:9)+rnd()*3,depth=front+d/2
       const [x,z]=pt(0,depth)
       const r=Math.hypot(w,d)/2+1.5
       if(x<4035||!clearRoad(x,z,r))continue
       // Include the customer parking area in the commercial reservation.
       if(retail){
         const [a,b]=pt(0,front-7)
         if(!clearRoad(a,b,7)||!clearRoad(...pt(-w*.41,front-7),7)||!clearRoad(...pt(w*.41,front-7),7))continue
         if(!reserve(...pt(0,depth-6),Math.hypot(w,d+13)/2+1))continue
       }else if(!reserve(x,z,r))continue
       neighborhoodLots.push([x,z,w,d,A,lv,kind,h])
       if(retail){
         census.shops++
         const n=Math.floor((w-5)/2.9)
         const P=[pt(-w/2,front-14),pt(w/2,front-14),pt(w/2,front-1),pt(-w/2,front-1)]
         P.push(P[0])
         const id=BLOCKS.paving.push(P)-1
         LOTS.lots.push([id,[],[[...pt(-(n-1)*1.45,front-5),A,n,2.9]]])
         census.lots++
       }else census.homes++
       trees.push([...pt((rnd()<.5?-1:1)*(w/2+3),e.half+5.9),6+Math.floor(rnd()*6)])
       if(rnd()<.55)trees.push([...pt(-5,depth+d/2+9),9+Math.floor(rnd()*6)])
     }
   }
 }
 // Leave the shoulder and central median open. Place trees only after
 // the building reservations to prevent branches piercing roof decks.
 for(const [x,z,h] of trees){
   const r=h*.32+.8
   if(x>=4010&&clearRoad(x,z,r)&&reserve(x,z,r)){
     BLOCKS.trees.push([x,z,h])
     census.trees++
   }
 }
 BLOCKS.eastSide=census
}
