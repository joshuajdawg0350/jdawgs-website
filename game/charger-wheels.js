'use strict'
// Widths and radii in metres. Track is measured from the body centreline.
// The brake carrier turns with the knuckle while the vented disc rolls with the rim.
function ChargerWheels(parent,{
  track=.846,front=-1.50,rear=1.55,radius=.365,width=.252,rimRadius=.254,
  rim='#626972',edge='#c7ced4',tire='#24272a',caliper='#ce2525',spokes=5,split=true
}={}){
 const R=rimRadius,D=width*.5,TAU=Math.PI*2,rounds=44,steel='#93999e',barrel='#252b31'
 // One repeating atlas for the raised sidewall, staggered tread blocks and brake rings.
 // The untouched white patch at the bottom is used for vertex-painted metal.
 const map=Shop.texture(1024,512,(q,w,h)=>{
  const fill=(c,x,y,b,d)=>{q.fillStyle=c;q.fillRect(x,y,b,d)}
  fill('#fff',0,0,w,h)
  fill(tire,0,0,w,308)
  for(let y of [9,15,21,94,101,110]){
   fill('#0006',0,y,w,3);fill('#fff2',0,y+2,w,1)
  }
  for(let i=0;i<256;i++)fill('#ffffff1c',4*i,23,1.5,12)
  q.font='bold 22px sans-serif';q.textBaseline='middle';q.textAlign='center'
  const profile=Math.round((radius-R)*20/width)*5
  const size=Math.round(width*200)*5+' / '+profile+'  R'+Math.round(R/.0127)
  for(const [i,word] of ['NEXEN',size,'NEXEN',size].entries()){
   q.fillStyle='#0009';q.fillText(word,129+256*i,67)
   q.fillStyle='#ffffff33';q.fillText(word,128+256*i,65)
  }
  for(let y of [166,197,226,257]){
   fill('#080a0dee',0,y-3,w,7);fill('#ffffff24',0,y+4,w,1)
  }
  for(let i=-1;i<65;i++){
   for(const [k,base] of [124,170,201,230,261].entries()){
    const s=k<2?1:-1,x=16*i+(k%2)*8,d=k===0||k===4?39:23
    q.beginPath();q.moveTo(x-s*6,base);q.lineTo(x+s*2,base+d*.63);q.lineTo(x+s*7,base+d)
    q.lineWidth=3;q.strokeStyle='#0c0f13';q.stroke()
    fill('#fff1',x+5,base+4,1,d*.48)
   }
  }
  fill(steel,0,309,w,152)
  for(let j=310;j<458;j+=3)fill(j%2?'#ffffff44':'#1d273334',0,j,w,1)
  for(let i=0;i<32;i++){
   for(let j=0;j<3;j++){
    const x=32*i+9*j+4,y=333+j*36
    q.beginPath();q.ellipse(x,y,3,7,0,0,TAU);q.fillStyle='#363b3f';q.fill()
   }
  }
 })
 const material=new T.MeshStandardMaterial({vertexColors:true,map,roughness:.42,metalness:.22})
 const colors=new Map()
 function builder(){
  const pos=[],norm=[],uv=[],rgb=[],idx=[]
  function vertex(x,y,z,n,c,u=.5,v=.035){
   if(!colors.has(c))colors.set(c,new T.Color(c).toArray())
   pos.push(x,y,z);norm.push(...n);rgb.push(...colors.get(c));uv.push(u,v)
  }
  // Each band runs from the outboard face toward the axle.
  function band(x,r,b,s,c,t=494,k=t,segments=rounds){
   const start=pos.length/3,m=Math.hypot(s-r,x-b),nx=(s-r)/m,nr=(x-b)/m
   for(let i=0;i<=segments;i++){
    const f=i/segments,a=TAU*f,u=Math.cos(a),v=Math.sin(a),n=[nx,nr*u,nr*v]
    vertex(x,u*r,v*r,n,c,1-f,1-t/512)
    vertex(b,u*s,v*s,n,c,1-f,1-k/512)
    if(i){
     const j=start+i*2
     idx.push(j-2,j-1,j,j,j-1,j+1)
    }
   }
  }
  function quad(a,b,c,d,tint){
   const u=b.clone().sub(a),n=u.cross(c.clone().sub(a)).normalize().toArray()
   const j=pos.length/3
   for(const p of [a,b,c,d])vertex(p.x,p.y,p.z,n,tint)
   idx.push(j,j+1,j+2,j,j+2,j+3)
  }
  // Radial cross-sections form tapered, chamfered spoke faces.
  function strut(angle,sections,tint,polish){
   const c=Math.cos(angle),s=Math.sin(angle)
   const point=(x,y,z)=>new T.Vector3(x*D,y*R*c-z*R*s,y*R*s+z*R*c)
   let prev
   for(const [x,y,z,w] of sections){
    const next=[point(x-.21,y,z-w),point(x-.046,y,z-w),point(x,y,z-w*.76),
      point(x,y,z+w*.76),point(x-.046,y,z+w),point(x-.21,y,z+w)]
    if(prev)for(let j=0;j<6;j++){
     const k=(j+1)%6
     quad(prev[j],next[j],next[k],prev[k],j===1||j===3?polish:j===2?tint:barrel)
    }
    prev=next
   }
  }
  function button(y,z,r,x,l,n,tint){
   const start=pos.length/3
   const p=(x,r,a)=>[x,y+r*Math.cos(a),z+r*Math.sin(a)]
   vertex(x+l,y,z,[1,0,0],tint)
   for(let i=0;i<=n;i++){
    vertex(...p(x+l,r,TAU*i/n),[1,0,0],tint)
    if(i)idx.push(start,start+i,start+i+1)
   }
   for(let i=0;i<n;i++){
    const a=TAU*i/n,b=TAU*(i+1)/n
    quad(...[p(x+l,r,a),p(x,r,a),p(x,r,b),p(x+l,r,b)].map(v=>new T.Vector3(...v)),tint)
   }
  }
  function finish(){
   const g=new T.BufferGeometry()
   for(const [key,data,n] of [['position',pos,3],['normal',norm,3],['color',rgb,3],['uv',uv,2]])g.setAttribute(key,new T.Float32BufferAttribute(data,n))
   g.setIndex(idx);g.computeBoundingSphere();return g
  }
  return {band,strut,button,finish}
 }
 const spin=builder(),fixed=builder(),{band,strut,button}=spin
 const rubber=(t)=>R+(radius-R)*t
 const profile=[
  [.88,R*.989,110],[.963,rubber(.11),95],[1,rubber(.49),53],[.98,rubber(.74),23],
  [.928,rubber(.91),7],[.817,radius,139],[-.817,radius,284],
  [-.928,rubber(.91),7],[-1,rubber(.49),53],[-.88,R*.989,110]
 ]
 for(let i=1;i<profile.length;i++){
  const [x,r,a]=profile[i-1],[u,b,t]=profile[i],tread=i===5||i===6||i===7
  band(x*D,r,u*D,b,'#fff',tread?[125,139,284][i-5]:a,tread?[139,284,299][i-5]:t)
 }
 // Recessed barrel, turned rim lip and disc.
 band(-.88*D,.99*R,-.87*D,.04*R,barrel)
 band(-.82*D,.91*R,.925*D,.91*R,barrel)
 band(.925*D,.91*R,.963*D,.946*R,rim)
 band(.963*D,.946*R,.968*D,.971*R,edge)
 band(.968*D,.971*R,.882*D,1.01*R,rim)
 band(.286*D,.27*R,.286*D,.738*R,'#fff',444,318)
 band(.286*D,.738*R,.083*D,.738*R,'#555e66')
 band(.39*D,.025*R,.39*D,.314*R,barrel)
 band(.39*D,.314*R,.276*D,.314*R,'#636970')
 for(let i=0;i<spokes;i++){
  const a=i*TAU/spokes
  for(const j of split?[-1,1]:[0]){
   const scale=5/spokes,b=split?.08:.151
   strut(a,[[.788,.185,j*.031*scale,.85*b*scale],[.898,.43,j*.082*scale,b*scale],
    [.963,.73,j*.167*scale,b*.908*scale],[.918,.943,j*.22*scale,b*.812*scale]],rim,edge)
  }
 }
 band(.876*D,.115*R,.87*D,.232*R,rim)
 band(.87*D,.232*R,.76*D,.261*R,edge)
 band(.76*D,.261*R,.367*D,.261*R,barrel)
 button(0,0,R*.125,D*.84,D*.076,16,edge)
 button(0,0,R*.102,D*.914,D*.03,16,'#181c21')
 for(let i=0;i<5;i++){
  const y=.177*R*Math.cos(TAU*i/5),z=.177*R*Math.sin(TAU*i/5)
  button(y,z,R*.044,D*.855,D*.027,8,'#16191c')
  button(y,z,R*.031,D*.88,D*.053,6,'#e3e7eb')
 }
 fixed.strut(Math.PI*.5,[[.56,.497,0,.177],[.614,.569,0,.266],[.602,.719,0,.226],[.535,.782,0,.16]],caliper,'#ff6247')
 const spinning=spin.finish(),brake=fixed.finish()
 const wheels=[]
 for(const side of [-1,1])for(const z of [front,rear]){
  const x=side*track,base=side<0?Math.PI:0
  const mount=Shop.group(parent,x,radius+.002,z)
  mount.name=(side<0?'Left ':'Right ')+(z===front?'front wheel':'rear wheel')
  const wheel=new T.Mesh(spinning,material),carrier=new T.Mesh(brake,material)
  wheel.receiveShadow=carrier.receiveShadow=true
  // The brakes sit on the rearward edge of the front discs.
  if(side<0)carrier.rotation.x=Math.PI
  mount.rotation.y=base;mount.add(wheel,carrier)
  Shop.shadow(parent,x,z,width*3.12,radius*2.85,.013)
  wheels.push({mount,wheel,side,base,steers:z===front})
 }
 let roll=0
 return function update(speed=0,dt=0,turn=0){
  roll=(roll-speed*dt/radius)%TAU
  for(const {mount,wheel,side,base,steers} of wheels){
   wheel.rotation.x=side*roll
   // Ackermann geometry: both front axles aim at one turning centre.
   if(steers){const k=Math.tan(turn)/3.05;mount.rotation.y=base+Math.atan(3.05*k/(1+k*mount.position.x))}
  }
 }
}
