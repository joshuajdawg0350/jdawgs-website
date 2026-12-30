'use strict'
// Attach the paint to its measured position along the road. Set each
// support on a clear shoulder, using the same direction as the router.
function Roadside({tile,quad,box,post,batch,clearRoad,stats}){
 const ink='#171c20',white='#fffef5',red='#d80e18',school='#d8fa18',amber='#ffbf13'
 const faces=new Map(),limits=[...new Set(SGF.controls.speeds.map(k=>k[1]))]
 const types=['stop','all','yield','school','walk','schoolArrow','walkArrow','ring','chevron','back8','back3','back5','back4','back',...limits]
 function paint(q,key){
   function poly(points,fill,stroke,width){
    q.beginPath()
    for(let i=0;i<points.length;i+=2)q[i?'lineTo':'moveTo'](points[i],points[i+1])
    q.closePath();q.fillStyle=fill;q.fill()
    if(width){q.lineWidth=width;q.strokeStyle=stroke;q.stroke()}
   }
   function line(points,w){
     q.lineWidth=w;q.strokeStyle=ink;q.beginPath()
     for(let i=0;i<points.length;i+=2)q[i?'lineTo':'moveTo'](points[i],points[i+1])
     q.stroke()
   }
   function word(txt,c,y,f,w){
     q.fillStyle=c;q.textAlign='center';q.font='900 '+f+'px Arial, sans-serif';q.fillText(txt,128,y,w)
   }
   function walker(x,y,k,bag){
     q.save();q.translate(x,y);q.scale(k,k)
     q.lineCap='round';q.beginPath();q.arc(0,0,12,0,Math.PI*2);q.fillStyle=ink;q.fill()
     line([1,24,7,57],25);line([7,56,-13,82,-29,102],14)
     line([7,55,19,75,23,104],14);line([-3,23,-23,46,-39,53],10)
     line([6,21,26,30,30,55],10)
     if(bag)poly([18,52,41,48,44,65,21,69],ink)
     q.restore()
   }
   q.lineJoin='round'
   const back='#a7aeb1'
   if(key==='stop'||key==='back8'){
     const p=[80,10,176,10,246,80,246,176,176,246,80,246,10,176,10,80]
     if(key==='back8')return poly(p,back)
     poly(p,red,red,9);poly(p,red,white,8);word('STOP',white,161,91,209)
   }else if(key==='all'){
     poly([10,12,246,12,246,244,10,244],red,white,10);word('ALL WAY',white,193,176,214)
   }else if(key==='yield'||key==='back3'){
     const p=[13,24,243,24,128,231]
     if(key==='back3')return poly(p,back,back,11)
     poly(p,red,white,9);poly([57,55,199,55,128,179],white);word('YIELD',red,98,36,88)
   }else if(key==='school'||key==='back5'){
     const p=[128,10,244,95,244,245,12,245,12,95]
     if(key==='back5')return poly(p,back)
     poly(p,school,school,12);poly(p,school,ink,6);walker(99,109,1.01,true);walker(164,83,1.24,true)
   }else if(key==='walk'||key==='back4'||key==='ring'){
     const p=[128,12,244,128,128,244,12,128]
     if(key==='back4')return poly(p,back,back,12)
     poly(p,amber,amber,12);poly(p,amber,ink,6)
     if(key==='walk')walker(123,65,1.19,false)
     else{
       q.translate(128,128)
       for(let i=0;i<3;i++){
         q.rotate(Math.PI*2/3);q.strokeStyle=ink;q.lineWidth=14
         q.beginPath();q.arc(0,0,49,.23,-1.14,true);q.stroke()
         poly([3,-53,40,-65,25,-26],ink)
       }
     }
   }else if(key==='schoolArrow'||key==='walkArrow'||key==='chevron'){
     poly([9,10,247,10,247,246,9,246],key==='schoolArrow'?school:amber,ink,9)
     if(key==='chevron')poly([19,32,91,32,234,128,91,224,19,224,156,128],ink)
     else poly([34,206,61,58,80,111,201,25,219,76,98,158,139,185],ink)
   }else if(key==='back')poly([7,7,249,7,249,249,7,249],back)
   else{
     poly([9,9,247,9,247,247,9,247],white,white,10)
     q.lineWidth=6;q.strokeStyle=ink;q.strokeRect(12,12,232,232)
     word('SPEED',ink,63,51,197);word('LIMIT',ink,111,51,187);word(String(key),ink,222,128,199)
   }
 }
 // Four separate faces per cell. Leave a gutter for texture filtering.
 for(let i=0;i<types.length;i+=4){
   const id=tile(q=>{
     for(let j=0;j<4&&types[i+j]!==undefined;j++){
       q.save();q.translate(j%2*128,(j>>1)*128);q.scale(.5,.5)
       paint(q,types[i+j]);q.restore()
     }
   })
   for(let j=0;j<4;j++)faces.set(types[i+j],[(id%16+j%2*.5+.006)/16,1-((id>>4)+(j>>1)*.5+.494)/16,id])
 }
 const byCell=new Map(),poles=new Map(),count=stats.roadside={walk:0,stop:0,yield:0,speed:0,school:0,ped:0,ring:0,entries:0,islands:0}
 function add(p){
   const id=Streets.partition(p.x,p.z).i
   if(!byCell.has(id))byCell.set(id,[])
   byCell.get(id).push(p)
 }
 const keyOf=(x,z)=>Math.floor(x/12)*32768+Math.floor(z/12)
 function crowd(x,z,gap){
   const k=keyOf(x,z),n=Math.ceil(gap/12)
   for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){
     const list=poles.get(k+i*32768+j)
     if(list&&list.some(p=>Math.hypot(p.x-x,p.z-z)<gap))return true
   }
 }
 function support(c,dir,key,gap=3){
   const {e}=c,u=c.dx*dir,v=c.dz*dir
   for(const setback of [0,1.5,3,4.8,7.5,11])for(const curb of [1.04,1.96,3.17]){
     const x=c.x-u*setback-v*(e.half+curb),z=c.z-v*setback+u*(e.half+curb)
     if(crowd(x,z,gap)||!clearRoad(x,z,.62))continue
     const k=keyOf(x,z),p={x,z,y:c.y-c.slope*dir*setback,u,v,key,all:c.style==='all'}
     if(!poles.has(k))poles.set(k,[])
     poles.get(k).push(p)
     count[typeof key==='number'?'speed':key==='walk'?'ped':key]++
     add(p);return p
   }
 }
 for(const c of Streets.devices){
   if(c.kind==='walk'){add(c);count.walk++}
   else{add(c);support(c,c.dir,c.kind)}
 }
 // Cluster warnings at closely-spaced crosswalks. Use the school treatment
 // only next to one of the selected campuses. It is a scenery inference.
 for(const campus of [true,false])for(const c of Streets.devices){
   if(c.kind!=='walk'||(c.school>=0)!==campus)continue
   const e=c.e
   if(!campus&&(c.style==='signals'||e.ramp||e.circle||[e.a,e.b].some(n=>Streets.d(c,n)<e.half+14&&(n.signal||n.arms.length>2))))continue
   for(const dir of e.one?[1]:[1,-1])support(c,dir,campus?'school':'walk',campus?6:12)
 }
 // A tagged limit locates a stretch of road, not the exact sign support.
 // Choose the longer stretches first and space repeaters by carriageway.
 const posted=new Map()
 for(const e of Streets.edges.filter(a=>a.posted&&!a.bridge&&!a.circle&&!a.ramp&&a.len>46).sort((a,b)=>b.len-a.len)){
   const n=Math.ceil((e.len-38)/330)
   for(let j=0;j<n;j++){
     const c={...Streets.station(e,(j+.5)*e.len/n),e}
     if(c.y>.28)continue
     for(const dir of e.one?[1]:[1,-1]){
       const k=e.base+'|'+e.posted,list=posted.get(k)||[]
       if(list.some(p=>(c.dx*p.u+c.dz*p.v)*dir>.42&&Streets.d(c,p)<242))continue
       const p=support(c,dir,e.posted,11)
       if(p){list.push(p);posted.set(k,list)}
     }
   }
 }
 for(const [i,[x,z,r,ids]] of SGF.circles.entries()){
   if(i===8)continue
   add({x,z,r,i,kind:'island'});count.islands++
   if(i>7)continue
   const seen=new Set()
   for(const id of ids)for(const node of [Streets.edges[id].a,Streets.edges[id].b]){
     if(seen.has(node))continue
     seen.add(node)
     for(const e of node.arms){
       if(e.circle||e.one&&e.a===node)continue
       const dir=e.a===node?-1:1
       if(e.len>6&&!e.controls?.some(c=>c.dir===dir&&c.kind!=='walk')){
         // Show priority at the entry, not across a circulating lane.
         const gap=Math.min(e.len-1,node.arms.find(k=>k.circle).half+2.4)
         const c={...Streets.station(e,dir===1?e.len-gap:gap),e,dir,kind:'yield'}
         if(support(c,dir,'yield',2)){add(c);count.entries++}
       }
       if(e.len>39){
         const s=Math.min(e.len-12,63)
         support({...Streets.station(e,dir===1?e.len-s:s),e},dir,'ring',8)
       }
       const u=x-node.x,v=z-node.z,L=Math.hypot(u,v)
       if(r>4||i===2)add({x:x-u/L*(r*.76),z:z-v/L*(r*.76),y:r>4?.26:.16,u:u/L,v:v/L,key:'chevron'})
     }
   }
 }

 function assemble(p){
   const {x,z,y,u,v,key}=p
   const speed=typeof key==='number',ring=key==='chevron',diamond=['walk','ring'].includes(key)
   const H=ring?1.22:2.47,W=speed?.96:ring?1.36:diamond||key==='school'?1.45:1.19
   const pole=key==='stop'||key==='yield'?3.075:H+.31
   box(x,y+pole*.5,z,.078,pole,.074,'#899392',Math.atan2(v,u))
   box(x,y+.12,z,.125,.26,.125,'#b2b2af')
   const b=batch(x,z)
   function plate(id,h,width,height,back=false){
     const sign=back?-1:1,pt=(w,t)=>[x-sign*(w*v*width+.055*u),y+h+t*height,z+sign*(w*u*width-.055*v)]
     const [a,t,cell]=faces.get(id),d=.488/16
     quad(b,[...pt(-.5,-.5),...pt(.5,-.5),...pt(.5,.5),...pt(-.5,.5)],[-sign*u,0,-sign*v],'#fff',cell)
     b.u.splice(b.u.length-8,8,a,t,a+d,t,a+d,t+d,a,t+d)
   }
   const pair=(name,reverse,h,w,d)=>{plate(name,h,w,d);plate(reverse,h,w,d,true)}
   pair(key,({stop:'back8',yield:'back3',school:'back5',walk:'back4',ring:'back4'})[key]||'back',H,W,speed?1.24:ring?.88:W)
   if(p.all)pair('all','back',H-.771,.79,.287)
   if(key==='walk'||key==='school')pair(key+'Arrow','back',H-.938,.832,.37)
 }
 function paintRoad(c){
   const {x,z,y,dx,dz,e,slope,kind,style}=c,w=e.half
   const pt=(s,f)=>[x+s*dx-f*dz,y+.058+s*slope,z+s*dz+f*dx]
   function stripe(s,f,l,d){
     const a=s-l/2,b=s+l/2,h=f+d/2,k=f-d/2
     quad(batch(x,z),[...pt(a,h),...pt(b,h),...pt(b,k),...pt(a,k)],[-dx*slope,1,-dz*slope],'#f4f2e6')
   }
   if(kind==='walk'){
     if(style!=='zebra')for(let j of [-1,1])stripe(j*1.38,0,.195,w*2-.33)
     if(style!=='lines'&&style!=='signals'){
       const n=Math.max(3,Math.round((w*2-.6)/1.12)),gap=(2*w-.6)/n
       for(let j=0;j<n;j++)stripe(0,(j-(n-1)/2)*gap,2.35,gap*.52)
     }
     return
   }
   const dir=c.dir,center=e.one?0:dir*w/2,span=(e.one?w*2:w)-.43
   if(kind==='stop')stripe(-dir*.91,center,.42,span)
   else for(let j=.24;j<span;j+=.67){
     const a=center-span/2+j
     const p=pt(-dir*.99,a)
     quad(batch(x,z),[...pt(-dir*.27,a+.245*dir),...pt(-dir*.27,a-.245*dir),...p,...p],[0,1,0],white)
   }
 }
 function island({x,z,i,r}){
   // A drivable tinted apron gives way to a light curb and planted core.
   const core=i===3?3.35:i===6?10.67:r*.774
   // The outer apron is a fan clipped to the actual curved inside edge.
   // Fill between the offset road polygons, including non-circular junctions.
   for(let id of SGF.circles[i][3]){
     const e=Streets.edges[id]
     for(let j=1;j<e.ps.length;j++){
       const a=e.ps[j-1],b=e.ps[j],d=Streets.d(a,b)
       const dx=(b.x-a.x)/d,dz=(b.z-a.z)/d,w=e.half-.057
       const edge=q=>[q.x+dz*w,.024,q.z-dx*w]
       quad(batch(x,z),[x,.024,z,...edge(a),...edge(b),x,.024,z],[0,1,0],'#d1c5b2')
     }
   }
   post(x,.032,z,r,.085,'#d3cbc0');post(x,.068,z,r-.19,.075,'#ba8c77')
   if(r<2.1)return
   post(x,.146,z,core,.24,'#dad4c7')
   post(x,.194,z,core-.26,.179,'#719354')
   for(let j=0;j<10&&r>5;j++){
     const a=Math.PI*j/5,h=core*.65
     post(x+Math.cos(a)*h,.419,z+Math.sin(a)*h,.69,.43,j%2?'#42703b':'#588045')
   }
 }
 function render(k,occupied){
   const list=byCell.get(k.i)
   if(list)for(const p of list){
     if(p.kind==='island')island(p)
     else if(p.kind)paintRoad(p)
     else {
      assemble(p)
      occupied.push({x:p.x,z:p.z,y:p.y,stop:p.key==='stop'||p.key==='yield',heading:Math.atan2(p.v,p.u)})
     }
   }
 }
 return render
}
