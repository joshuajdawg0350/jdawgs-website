'use strict'
// Forecourts use the building footprint itself, with the long axis along
// the line of pumps. Units are meters. No individual meshes or extra atlas.
function fuelStation({face,box,batch,quad},x,z,w,d,A,id,height,name=''){
 if(w<d){const h=w;w=d;d=h;A+=Math.PI/2}
 const c=Math.cos(A),s=Math.sin(A),pi=Math.PI
 const X=(u,v)=>x+c*u-s*v,Z=(u,v)=>z+s*u+c*v
 const slab=(u,y,v,W,H,D,col)=>box(X(u,v),y,Z(u,v),W,H,D,col,A)
 const bin=batch(x,z)
 // Put the apron and two drop-kerbs under existing roads and walks.
 // Keep entrances out of the intersection, on this side of the street.
 const paving='#8d8c88'
 slab(0,-.009,0,w+14,0,d+13,paving)
 slab(0,-.005,0,w+5.6,0,d+3.8,'#b2b0a9')
 for(let i=-1;i<=1;i++)slab(i*w*.33,-.003,0,.041,0,d+3.8,'#817d74')
 const access=new Map()
 Streets.nearby(x,z,115,k=>{
   for(let t of k.roads){
    const e=t.e
    if(!e.major||e.bridge||e.ramp||e.cls===6||t.h>1.5)continue
    const r=(x-t.x)*t.dx+(z-t.z)*t.dz,dist=Math.abs((x-t.x)*t.dz-(z-t.z)*t.dx)
    if(Math.abs(r)>t.len*.5+3||dist>62||dist<e.half+5)continue
    if(!access.has(e.base)||access.get(e.base).dist>dist)access.set(e.base,{dist,t})
   }
 })
 for(let {dist,t} of [...access.values()].sort((a,b)=>a.dist-b.dist).slice(0,2)){
   const sign=(x-t.x)*t.dz-(z-t.z)*t.dx<0?-1:1
   const reach=dist-t.e.half+.72,L=Math.min(15,Math.max(5.6,.455*(w*Math.abs(c*t.dx+s*t.dz)+d*Math.abs(c*t.dz-s*t.dx))))
   const axis=Math.atan2(t.dz,t.dx)
   for(let side of [-1,1]){
     const U=x+t.dx*side*L,V=z+t.dz*side*L
     box(U-sign*t.dz*reach/2,-.012,V+sign*t.dx*reach/2,8.6,0,reach,paving,axis)
     box(U-sign*t.dz*(reach-3),-.004,V+sign*t.dx*(reach-3),9.9,0,4.7,'#bab7ad',axis)
   }
 }
 // Static city boxes omit bottoms. Fill the underside, including recessed
 // fixtures as downward-facing quads visible through the windshield.
 function below(u,v,y,W,D,color){
  const l=u-W/2,r=u+W/2,f=v+D/2,t=v-D/2
  quad(bin,[X(l,t),y,Z(l,t),X(r,t),y,Z(r,t),X(r,f),y,Z(r,f),X(l,f),y,Z(l,f)],[0,-1,0],color)
 }
 const ivory='#f4f1e6',steel='#adb2af',rubber='#1c1e23',postGray='#d3d2cb'
 const red='#cb1d2c',amber='#ffbf18',coal='#33383e'
 const caseys=/Casey/i.test(name),maverik=/Maverik|Kum & Go/i.test(name)
 const shell=name==='Shell',signal=/Signal/i.test(name),cenex=name==='Cenex'
 const hyvee=/Hy-Vee|Fast & Fresh/i.test(name),conoco=name==='Conoco'
 // Fascia, upper and lower returns, structural steel, dispenser, guard.
 const [band,cap,lip,leg,pump,guard]=
  maverik?[ivory,steel,'#676b70',postGray,red,steel]:
  caseys?[ivory,coal,coal,coal,'#b81b30',steel]:
  shell?[amber,ivory,red,ivory,red,red]:
  cenex?['#c91836','#173874',ivory,postGray,'#164489',steel]:
  signal?['#bc1b2e',ivory,coal,coal,red,amber]:
  hyvee?['#c4c6cb','#55575b','#b31c2e','#a48971',red,rubber]:
  conoco?[red,ivory,ivory,ivory,'#bd1526',amber]:
  [ivory,red,red,ivory,red,red]
 const roof=Math.min(7.45,Math.max(5.1,height||5.75)),low=roof-1.06
 slab(0,roof-.53,0,w,1.06,d,band)
 slab(0,roof-.052,0,w+.08,.116,d+.08,cap)
 slab(0,low+.102,0,w+.064,.208,d+.064,lip)
 // A recessed weathered membrane, raised edge flashing and transverse seams.
 // Keep the corporate color on the fascia where the driver sees it.
 slab(0,roof+.018,0,w-.31,0,d-.31,'#bdbdb5')
 for(const j of [-1,1]){
   slab(j*(w/2-.082),roof+.064,0,.184,.143,d,steel)
   slab(0,roof+.064,j*(d/2-.082),w-.184,.139,.184,steel)
 }
 const fields=Math.ceil(w/3.92)
 for(let i=1;i<fields;i++)slab(w*(i/fields-.5),roof+.038,0,.094,0,d-.32,'#868984')
 below(0,0,low,w,d,'#d5d4cb')
 if(hyvee||signal||shell)slab(0,low+.265,0,w+.058,.052,d+.058,hyvee?'#325275':ivory)
 if(conoco)slab(0,roof-.173,0,w+.045,.132,d+.045,ivory)
 // The local Maverik canopy has a charcoal panel on a silver fascia.
 // Casey's uses a small peaked badge, unlike the flat perimeter bands.
 if(Number.isInteger(id)&&id>=0){
  const ht=caseys?1.18:maverik?1.06:.91
  const frame=caseys?coal:maverik?'#454a52':shell?amber:ivory
  const len=Math.min(w*.76,hyvee||signal?7.3:4.95)
  const Y=low+.617
  for(const j of [-1,1]){
   const u=w<11?0:j*(w*.5-len*.5-.92),v=j*(d/2+.067)
   const a=A+(j<0?pi:0)
   slab(u,Y,v,len+(maverik?1.34:.22),ht+.144,.173,frame)
   face(id,X(u,v+j*.118),Z(u,v+j*.118),Y,a,len,ht)
   if(caseys){
    const base=Y+ht/2+.06
    const P=t=>[X(u+t*j,v),base,Z(u+t*j,v)]
    const top=[X(u,v),base+.56,Z(u,v)]
    quad(bin,[...P(-len*.53),...P(len*.53),...top,...top],[-s*j,0,c*j],coal)
   }
   if(d>5.4){
    const width=Math.min(d*.78,len),e=j*(w*.5+.061)
    slab(e,Y,0,.156,ht+.114,width+.128,frame)
    face(id,X(e+.116*j,0),Z(e+.116*j,0),Y,A-j*pi/2,width,ht)
   }
  }
 }
 const count=Math.max(1,Math.min(7,Math.round(w/8.65))),pitch=w/count
 const paired=d>=13.6,offset=paired?d*.235:0
 // Slightly darker concrete under the canopy. The apron's footprint stays
 // inside the mapped outline, even on a narrow curbside site.
 slab(0,.014,0,w,0,d,'#a9a69d')
 for(let i=0;i<count;i++){
  const u=(i+.5)*pitch-w/2
  slab(u,low-.079,0,.452,.158,d-.073,'#bfbeb6')
  below(u,0,low-.158,.452,d-.073,'#babbb2')
  for(const j of [-1,1]){
   const lane=u+j*pitch*.3
   for(const k of [-1,1]){
    below(lane,k*d*.29,low-.011,.72,.604,'#84878b')
    below(lane,k*d*.29,low-.025,.55,.431,'#fffce5')
   }
  }
  for(const row of paired?[-1,1]:[1]){
   const v=offset*row,base=v-.72*row
   slab(u,.094,v,1.493,.188,3.76,'#d6d0bf')
   slab(u,low/2,base,.526,low-.138,.54,leg)
   slab(u,.53,base,.672,.715,.689,hyvee?'#86634e':'#787977')
   slab(u,low-.336,base,.7,.366,.736,leg)
   slab(u,2.96,base,.544,.294,.56,pump)
   slab(u,3.177,base,.555,.105,.572,steel)
   for(const j of [-1,1]){
     slab(u+j*.63,.196,v,.082,.022,3.29,amber)
     slab(u+j*.44,.295,v+row*1.291,.17,.251,.17,coal)
   }
   // White guard stripes and short steel bollards at the island ends.
   for(const f of [-1,1]){
    slab(u,.641,v+f*1.654,.144,.928,.144,guard)
    slab(u,.985,v+f*1.654,.15,.075,.15,ivory)
   }
   const p=v+.456*row
   slab(u,.306,p,.788,.246,1.181,coal)
   slab(u,.749,p,.771,.711,1.111,pump)
   slab(u,1.486,p,.709,.815,1.185,rubber)
   slab(u,1.917,p,.586,.142,1.291,steel)
   slab(u,2.368,p,.71,.236,1.36,pump)
   for(const j of [-1,1]){
    slab(u,2.12,p+j*.558,.48,.351,.115,steel)
    // Flat screen, meter, grade keys and hanging hose on both pump faces.
    // Thin details share the canopy's batch rather than adding draw calls.
    const paint=(t,y,W,H,col,depth=.374)=>{
     const U=u+j*depth,V=p-j*t
     const point=(t,h)=>[X(U,V-j*t),h,Z(U,V-j*t)]
     quad(bin,[...point(-W/2,y-H/2),...point(W/2,y-H/2),...point(W/2,y+H/2),...point(-W/2,y+H/2)],[j*c,0,j*s],col)
    }
    paint(-.074,1.587,.535,.313,'#81a3b1')
    paint(-.074,1.815,.535,.067,'#c2dcce')
    paint(.294,1.513,.121,.267,'#767c7b')
    for(let m=-1;m<=1;m++)paint(m*.181-.054,1.219,.145,.111,m<0?'#5e9967':amber)
    const U=u+j*.415
    const wire=(t,y)=>[X(U,p-j*t),y,Z(U,p-j*t)]
    const points=[[.48,1.54],[.48,.736],[.61,.512],[.763,.55],[.842,.916],[.796,2.251],[.53,2.384]]
    for(let k=1;k<points.length;k++){
     const [a,b]=points[k-1],[f,g]=points[k],k0=.027/Math.hypot(f-a,g-b)
     const dx=(g-b)*k0,dy=(a-f)*k0
     quad(bin,[...wire(a+dx,b+dy),...wire(f+dx,g+dy),...wire(f-dx,g-dy),...wire(a-dx,b-dy)],[j*c,0,j*s],rubber)
    }
    paint(.48,1.43,.108,.285,steel,.427)
   }
  }
 }
}
