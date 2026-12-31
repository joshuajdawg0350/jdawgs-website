'use strict'
// Springfield's north/south streets. Addresses and visual references in qa/avenues.md.
// The new lettering goes on the shared frontage page used by both the shop and its pole.
const Avenues=(()=>{
 const white='#fffdf5',slate='#243343',gold='#ffcb2d',dark='#272f39',cream='#e4d8c0',red='#c51a21'
 const swatches={
  'Riggs Administration Building':'a36350e4d8c0ebdfc54a372c',
  'A&B Cycle':'a05b403e554199593ffffffb',
  'The Library Station':'d3ad792e584615483dfff7e1',
  'Wells Tire & Auto':'e7e2d095302e16324efefef9',
  "Pick 'N Pull Auto Parts":'edece6384855ffc524192b47',
  'Hurts Donut Company':'666663696969555557ffffff',
  'Incredible Food & Fun':'c51a211e4a8c172d71fefeed',
  'Waffle House':'8d5149ffcf22ffda2b231916'
 }
 function paint(q,text,write,bg,fg){
  if(!(text in swatches))return false
  const line=(s,y,size,col=fg,x=128,m=239,family='DM,sans-serif')=>write(s,x,y,'bold '+size+'px '+family,col,m)
  const rect=(x,y,w,h,c)=>{q.fillStyle=c;q.fillRect(x,y,w,h)}
  switch(text){
   case 'Riggs Administration Building':
    line('E V A N G E L',21,34);line('U  N  I  V  E  R  S  I  T  Y',45,13);break
   case 'A&B Cycle':
    line('A&B CYCLE',29,42,fg,128,231,'Georgia,serif');break
   case 'The Library Station':
    line('THE LIBRARY',20,33);line('S T A T I O N',44,18,'#ffcd76');break
   case 'Wells Tire & Auto':
    rect(3,4,250,4,red);line('WELLS TIRE & AUTO',30,29);rect(3,48,250,4,red);break
   case "Pick 'N Pull Auto Parts":
    line('PICK-n-PULL',22,38);line('A U T O    P A R T S',45,14);break
   case 'Hurts Donut Company':
    line('HURTS',27,46,fg,62,112);line('DONUT',21,28,fg,187,113);line('C O M P A N Y',42,14,fg,187,114);break
   case 'Incredible Food & Fun':
    line('Incredible',19,31,gold,128,228,'Georgia,serif')
    line('FOOD & FUN',43,22);break
   case 'Waffle House':
    for(let i=0;i<11;i++){
     let x=5+i*22+(i>=6?5:0)
     rect(x-1,3,1,50,'#c79715');line('WAFFLEHOUSE'[i],29,33,fg,x+10,18,'Anton,sans-serif')
    }
    break
  }
  return true
 }

 function build({box,quad,batch,shape,post,district,prominent}){
  const {face,shopGlass,dinnerWindow,masonry,rollup}=district
  const {sin,cos,PI}=Math
  const cylinder=new THREE.CylinderGeometry(1,1,1,12)
  // A local coordinate frame is fixed to one wall of the mapped footprint.
  // u follows the facade, v is out towards the customer, +y is up.
  function frame(X,Z,A,L=0){
   const c=cos(A),s=sin(A),p=(u,y,v)=>[X+c*u-s*v,y,Z+s*u+c*v]
   const b=(u,y,v,w,h,d,color,tex=0)=>box(...p(u,y,v),w,h,d,color,A,tex)
   const plate=(id,u,y,v,w,h,color=dark)=>{
    b(u,y,v-.08,w+.13,h+.13,.16,color)
    const [x,,z]=p(u,y,v+.016)
    face(id,x,z,y,A,w,h)
   }
   const panel=(u,y,v,w,h,color,t=0)=>{
    const l=u-w*.5,r=l+w,m=y-h*.5,n=m+h
    quad(batch(X,Z),[...p(l,m,v),...p(r,m,v),...p(r,n,v),...p(l,n,v)],[-s,0,c],color,t)
   }
   const beam=(x,y,z,U,Y,Z,r,col)=>{
    const p0=p(x,y,z),p1=p(U,Y,Z)
    const v=new THREE.Vector3(p1[0]-p0[0],p1[1]-p0[1],p1[2]-p0[2]),len=v.length()
    const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize())
    const a=new THREE.Euler().setFromQuaternion(q)
    shape(...p((x+U)/2,(y+Y)/2,(z+Z)/2),cylinder,r,len,r,col,a.x,a.y,a.z)
   }
   function lights(x,w,t,y=.46,glass=shopGlass,col=dark,bays=3,v=.095){
    const h=t-y
    b(x,y+h/2,v-.055,w+.16,h+.16,.11,col)
    for(let i=0;i<bays;i++){
     const W=w/bays,U=x-w/2+W*(i+.5)
     panel(U,y+h/2,v+.018,W-.07,h-.06,white,glass)
     b(U-W/2,y+h/2,v+.053,.08,h,.102,col)
    }
    // End jamb and two-stage header cast visible reveals at grazing angles.
    b(x+w/2,y+h/2,v+.053,.08,h,.102,col)
    b(x,t-.021,v+.066,w+.15,.113,.133,col)
    b(x,t+.048,v+.079,w+.21,.036,.16,'#b7bab8')
    b(x,t-.49,v+.039,w,.092,.093,col)
    b(x,y+.026,v+.054,w,.076,.137,col)
    b(x,y-.08,v+.034,w+.13,.13,.27,cream)
   }
   function doors(x,h=2.47,v=.23,col=dark){
    b(x,h/2,v,2.3,h,.16,col)
    b(x,h-.087,v+.139,2.32,.149,.148,col)
    b(x,.039,v+.141,2.33,.065,.174,'#b0b3b4')
    b(x,h/2,v+.118,.064,h-.12,.067,col)
    for(let k of [-1,1]){
     panel(x+.542*k,h/2+.04,v+.095,.975,h-.26,'#abc9d5',shopGlass)
     b(x+.546*k,.941,v+.148,1.022,.102,.087,white)
     b(x+1.104*k,h/2,v+.122,.109,h,.145,col)
     b(x+.542*k,.175,v+.113,.985,.155,.047,'#878e93')
     b(x+.151*k,1.192,v+.222,.054,.54,.064,'#bec8c9')
     for(const y of [.953,1.429])b(x+.151*k,y,v+.155,.065,.055,.14,'#939da1')
    }
   }
   const postAt=(u,y,v,r,h,color)=>post(...p(u,y,v),r,h,color)
   return {b,p,plate,panel,beam,lights,doors,postAt,L}
  }
  function shell(id,wall,trim,masonryTile=masonry){
   const rec=BLOCKS.buildings[id],[x,z,,,,,,height,offsets]=rec,H=height*.1
   prominent.add(rec)
   const ring=[]
   for(let i=0;i<offsets.length;i+=2)ring.push(new THREE.Vector2(x+offsets[i]*.1,z+offsets[i+1]*.1))
   const sides=ring.map((a,j)=>{
    const b=ring[(j+1)%ring.length],L=a.distanceTo(b)
    const f=frame((a.x+b.x)/2,(a.y+b.y)/2,Math.atan2(a.y-b.y,a.x-b.x),L)
    const rows=Math.ceil(H/4.8),count=Math.ceil(L/6)
    for(let r=0;r<rows;r++)for(let i=0;i<count;i++){
     f.panel(((i+.5)/count-.5)*L,(r+.5)*H/rows,0,L/count+.012,H/rows+.012,wall,masonryTile)
    }
    if(L>1)f.b(0,H-.076,0,L+.084,.22,.243,trim)
    return f
   })
   for(const [i,j,k] of THREE.ShapeUtils.triangulateShape(ring,[])){
    const a=ring[i],b=ring[k],c=ring[j]
    quad(batch(x,z),[a.x,H,a.y,b.x,H,b.y,c.x,H,c.y,c.x,H,c.y],[0,1,0],SpringfieldFinishes.deck(1,Math.abs(Math.round(x*191+z*337))+13),roofFinish(rec[4]*PI/180))
   }
   // Service plant uses the original surveyed polygon to avoid courtyard overhangs.
   if(id!==7380)district.rooftops.service(x,z,H,rec[2],rec[3],rec[4]*PI/180,ring,id)
   return sides
  }

  // Evangel University, Glenstone. The two entries have very different silhouettes.
  {
   const brick='#b66f56',aqua='#32697c',glass='#548b99',off='#e3d5bd'
   const sides=shell(7376,brick,off)
   for(let j of [4,7,13,17,22,30]){
    const f=sides[j],n=Math.max(2,Math.round(f.L/4.67)),w=f.L/n
    for(let i=0;i<n;i++){
     const u=(i+.5-n/2)*w
     f.b(u,6.19,.093,w*.55,9.812,.212,off)
     for(let k=0;k<6;k++)for(let z of [-1,1]){
      f.panel(u+z*w*.13,2.27+k*1.562,.236,w*.25-.084,1.486,(k+i)%3?aqua:glass)
     }
     f.b(u,6.19,.226,.067,9.63,.091,'#c4cabf')
    }
    for(let y of [1.1,3.69,7.58,11.25,11.57,12.42])f.b(0,y,.045,f.L,.145,.124,off)
    f.b(0,12.06,.088,f.L,.782,.189,off)
   }
   const f=frame(2656.3,-1338,-PI/2),{b,plate,postAt}=f
   b(0,7.09,-1.38,11.23,14.18,3.55,brick,masonry)
   b(0,9.81,.593,8.01,8.27,1.07,off)
   for(let j=-2;j<=2;j++)for(let k=0;k<4;k++)f.panel(j*1.51,7.43+1.636*k,1.15,1.44,1.56,k%2?aqua:glass)
   b(0,14.17,-.23,12.01,.44,4.26,off)
   b(0,14.43,-.23,12.17,.135,4.43,dark)
   f.lights(0,9.93,5.4,.175,shopGlass,dark,5,.622)
   f.doors(0,2.74,.758)
   for(let k of [-1,1])for(let u of [3.79,5.08]){
    postAt(k*u,2.61,2.545,.37,5.22,off)
    postAt(k*u,.31,2.545,.486,.62,cream)
   }
   b(0,5.735,1.95,11.65,1.214,3.53,off)
   plate(1015,0,5.79,3.866,6.92,1.11,off)
   b(0,6.45,1.949,11.92,.231,3.79,off)
   const chapel=shell(7380,'#ae7054','#836556')
   const s=chapel[9]
   for(let j of [0,2,8,9,10,15]){
    let f=chapel[j]
    for(let k of [-1,1])for(let d of [.25,.414]){
     const u=f.L*d*k
     f.b(u,7.68,.196,.54,15.36,.624,'#945442',masonry)
     f.b(u,14.92,.534,.34,.411,.184,off)
    }
   }
   // Pointed lancets, with the central one rising above the flanking pair.
   s.b(0,8.01,.365,8.52,16.02,.911,off)
   for(let i=-1;i<=1;i++){
    const y=i===0?15.31:13.83
    s.b(i*2.57,8.46,.948,2.262,9.616,.226,'#283b44')
    s.b(i*2.57,8.46,1.097,.071,9.616,.088,'#a99179')
    const V=s.p,u=i*2.57,v=1.061
    quad(batch(2645,-1250),[...V(u-1.131,13.256,v),...V(u+1.131,13.256,v),...V(u,y,v),...V(u,y,v)],[1,0,.047],'#283b44')
    s.b(u,8.14,1.066,.067,9.07,.095,'#71483c')
   }
   s.b(0,3.46,1.399,9.54,.514,2.81,off)
   s.lights(0,8,3.2,.122,shopGlass,dark,4,1.062)
   s.doors(0,2.65,1.185)
  }

  // South Campbell's auto row. Seam-jointed cladding, a glazed showroom,
  // raised blue entry and gold badge facing the cars on the forecourt.
  {
   const dealer=shell(886,'#bfc4c4','#dce0de',0),blue='#1265b9'
   for(const j of [10,8,6,5]){
    const f=dealer[j],w=f.L
    f.lights(0,w-.3,5.34,.323,shopGlass,dark,Math.round(w/2.5))
    f.b(0,6.205,.142,w,1.62,.336,'#d3d6d7')
    f.b(0,5.371,.194,w,.255,.42,blue)
    for(let i=-Math.floor(w/5);i<=w/5;i++)f.b(i*2.41,6.22,.322,.035,1.46,.034,'#798697')
   }
   const f=dealer[10],u=3.76
   f.plate(395,-7.62,6.234,.545,9.04,1.37,white)
   for(const k of [-1,1]){
    f.b(u+k*5,4.127,.982,1.634,8.254,2.05,blue)
    f.b(u+k*4.18,2.598,1.789,.266,5.196,.46,'#cbcdcc')
   }
   f.b(u,6.934,.998,10.39,3.03,2.16,blue)
   f.b(u,5.348,1.167,9.4,.337,2.126,'#d8d8dc')
   f.b(u,6.899,2.135,4.67,.832,.153,white)
   f.b(u,6.899,2.135,1.848,1.632,.164,white)
   f.b(u,6.899,2.239,4.48,.661,.132,gold)
   f.b(u,6.899,2.24,1.649,1.464,.138,gold)
   f.doors(u,2.789)
   for(let j of [12,0]){
    let s=dealer[j]
    for(let i=0;i<5;i++){
      const u=(i-2)*6.49
      s.panel(u,2.437,.098,5.42,4.876,white,rollup)
      s.b(u,5.075,.27,5.82,.241,.715,blue)
      s.b(u,4.889,.473,1.14,.14,.176,'#fff7d2')
      for(const k of [-1,1])s.b(u+k*2.79,2.421,.126,.176,4.85,.287,dark)
    }
   }
   for(let k of [-1,1])f.postAt(12.1*k,5.95,3.2,.064,11.9,'#b3b6b4')
  }
  {
   // Incredible Food & Fun. Preserve the neighbouring book shop in the north bay.
   const block=shell(931,'#c1b6a4',cream,0),f=block[0],royal='#153375'
   const w=f.L
   f.b(0,3.279,.111,w,6.558,.248,red)
   for(let y of [4.03,4.246,4.508,6.517])f.b(0,y,.263,w,.116,.262,white)
   f.b(0,3.83,.278,w,.138,.287,royal)
   f.b(0,.741,.329,w,1.482,.319,'#252531')
   for(let i=0;i<Math.floor(w/.462);i++)for(let j=0;j<3;j++){
    if((i+j)%2)f.panel((i+.5)*.462-w/2,j*.462+.232,.504,.463,.463,white)
   }
   for(let k of [-1,1]){
    for(let i=0;i<3;i++){
     const u=(11.43+6.02*i)*k
     f.b(u,2.532,.31,4.72,1.925,.352,white)
     f.panel(u,2.534,.525,4.37,1.632,dark,dinnerWindow)
    }
    for(let n of [7.665,20.77]){
     f.postAt(k*n,2.395,.748,.378,4.79,royal)
     f.postAt(k*n,5.597,.748,.389,1.61,white)
     f.postAt(k*n,7.618,.748,.177,2.468,gold)
    }
   }
   f.b(0,2.01,.571,14.519,4.02,.24,'#b1b9c4')
   for(let i=-2;i<=2;i++)f.doors(i*2.532,2.75,.861,white)
   f.b(0,3.884,1.528,15.822,.714,2.572,white)
   f.b(0,3.526,1.536,15.89,.215,2.64,'#a6abb0')
   f.b(0,6.719,.556,10.271,3.809,.52,gold)
   f.plate(425,0,6.722,.994,9.91,3.442,royal)
   const books=block[2]
   books.lights(0,20,3.583,.411,shopGlass,dark,7)
   books.doors(0);books.plate(424,0,4.438,.431,9.18,1.256)
   books.b(0,3.391,.819,21.46,.366,1.866,'#2c6259')
  }

  // South National. A&B's bicycle is a real dimensional wheel-and-frame sign.
  {
   const brick='#ac614a',f=shell(1659,brick,cream)[3]
   f.b(0,.73,.076,f.L,1.46,.184,'#d0bd9e')
   f.b(0,8.43,-.09,12.65,1.427,.528,brick,masonry)
   f.b(0,9.155,-.087,13.01,.193,.671,cream)
   f.b(0,3.179,.909,5.93,.53,2.253,'#15503a')
   f.b(0,3.68,.483,5.93,.49,1.274,'#1c664e')
   f.lights(0,5.02,3,.233,shopGlass,dark,4)
   f.doors(0)
   f.plate(625,0,5.065,.273,7.478,1.314,brick)
   for(let k of [-1,1]){
    f.b(k*8.71,4.31,.111,.624,7.896,.333,brick,masonry)
    const ring=new THREE.TorusGeometry(.831,.077,5,16)
    shape(...f.p(1.528*k,6.958,.274),ring,1,1,1,white,0,-Math.PI*92/180)
   }
   for(let [x,y,u,v] of [[-1.528,6.958,-.69,8.092],[-.69,8.092,.798,8.092],[.798,8.092,-.131,6.958],[-.131,6.958,-.796,8.425],[-.131,6.958,-1.528,6.958],[1.528,6.958,.693,8.47],[.693,8.47,1.367,8.47],[-1.178,8.425,-.448,8.425]])f.beam(x,y,.28,u,v,.28,.077,white)
  }
  {
   const facade=shell(7069,'#70716e',dark)
   const f=facade[1],side=facade[2]
   for(let s of [f,side,facade[0]]){
    s.lights(0,s.L-.26,3.404,.193,dinnerWindow,'#b9946e',Math.round(s.L/2))
    s.b(0,3.571,.24,s.L,.272,.61,slate)
   }
   f.doors(4.06);f.plate(990,3.29,4.315,.429,10.595,1.433,'#555557')
   side.plate(990,-4.59,4.315,.429,10.595,1.433,'#555557')
   // Tall hollow tower at the west end of the south wall.
   f.b(-7.466,3.64,.564,4.071,7.28,1.179,'#626362',masonry)
   for(let k of [-1,1])f.b(-7.466+1.714*k,9.476,.535,.645,4.406,1.136,'#656865')
   f.b(-7.466,11.818,.535,4.058,.386,1.206,'#656865')
   const donut=new THREE.TorusGeometry(.61,.247,6,20)
   shape(...f.p(-7.466,5.143,1.391),donut,1,1,1,'#f7b07e')
   shape(...f.p(-7.466,5.143,1.445),donut,.947,.94,1,'#f785a0')
  }

  // West Bypass. The long side of Waffle House is the face seen on approach.
  {
   const f=shell(46120,'#854534','#6b413a')
   for(const j of [1,2,3]){
    const s=f[j],w=s.L,U=j===2?0:j===1?-6.095:6.095,W=j===2?w-.268:10.773
    s.b(0,3.896,.127,w,1.311,.31,'#ffd92b')
    s.b(0,4.583,.185,w+.263,.232,.542,'#714532')
    s.plate(1043,U,3.882,.487,Math.min(W-.323,7.327),1.039,'#ffd92b')
    s.lights(U,W,3.039,.884,dinnerWindow,'#412e23',Math.round(W/1.678))
    s.b(U,3.02,.359,W+.239,.347,.883,'#a14436')
    s.b(U,2.827,.635,W+.305,.161,.579,'#9c3426')
    for(let i=-3;i<=3;i++)s.b(U+i*W*.139,2.833,.937,.048,.153,.073,'#df715a')
    s.b(U,.825,.238,W,.112,.44,'#cfaa8d')
   }
   f[1].doors(-2.302,2.633)
  }
  {
   const block=shell(6544,'#d6d8ca','#2e3e47',0),f=block[5]
   for(let i=-23;i<=23;i++)f.b(i*.851,2.759,.041,.075,5.428,.112,'#b5b5a9')
   f.b(0,5.404,.211,f.L+.277,.345,.616,dark)
   f.lights(6.27,25.803,3.591,.559,shopGlass,dark,11)
   f.doors(6.124,2.816)
   f.plate(971,6.124,4.854,.588,9.092,2.004,dark)
   for(let k=-1;k<=1;k++)f.panel(-13.521+k*4.04,1.931,.134,3.736,3.862,white,rollup)
   for(let k of [-8.17,-5.45,-2.76,2.76,5.45,8.17])f.postAt(6.124+k,.651,1.784,.118,1.302,gold)
   f.b(6.124,3.537,.957,11.062,.214,2.191,'#34434a')
   f.b(6.124,3.5,2.082,11.14,.25,.112,gold)
   for(const j of [-1,1]){
    f.b(6.124+2*j,1.704,.497,.317,3.409,.748,gold)
    f.b(6.124+2*j,.341,.579,.424,.682,.852,slate)
   }
  }
  // Kansas and Division. Side service doors, tires, counter and shop entry.
  {
   const f=shell(47582,'#e2dfd2',slate,0),front=f[1],side=f[2]
   for(let j of [1,2]){
    const s=f[j]
    s.b(0,4.869,.118,s.L,.41,.374,'#b12527')
    s.b(0,.539,.064,s.L,1.08,.172,'#5b6068')
   }
   front.lights(-2.39,6.677,3.433,.635,shopGlass,slate,3)
   front.doors(1.781)
   front.plate(1151,0,4.588,.479,10.868,1.575,slate)
   side.plate(1151,-7.46,4.631,.479,11.131,1.54,slate)
   for(let i=-2;i<=2;i++){
    const u=i*5.41
    side.b(u,1.976,.204,4.652,3.952,.276,dark)
    side.panel(u,1.907,.381,4.24,3.819,white,rollup)
    side.b(u,3.75,.49,4.57,.132,.41,'#616973')
    side.b(u,3.63,.587,.683,.143,.116,'#fff3c1')
    side.postAt(u+2.451,.569,.681,.094,1.138,gold)
   }
   for(let i=0;i<2;i++)for(let j=0;j<4-i;j++)front.postAt(4.134+.844*i,j*.245+.119,.743,.396,.224,'#252731')
  }
  {
   // Library Station, north of the Kearney junction. Green steel entrance arcade.
   const f=shell(561,'#c49c69','#a4533c')[4],steel='#1b4945'
   f.lights(-5,45.24,4.58,.422,shopGlass,steel,14)
   f.plate(172,-19.23,5.583,.413,11.99,1.879)
   f.doors(-19.23)
   f.doors(5.71)
   f.plate(171,5.71,5.533,.473,10.645,1.848,steel)
   for(let j=-2;j<=2;j++){
    const u=5.71+5.37*j
    f.b(u,.641,3.357,.888,1.282,.899,cream)
    f.postAt(u,3.031,3.357,.17,5.718,steel)
    f.beam(u,3.955,3.357,u,6.145,5.539,.103,steel)
   }
   for(let j=0;j<8;j++){
    f.b(5.71,5.637+j*.079,.36+j*.724,23.03,.146,.761,'#4b9690')
    f.b(5.71,5.615+j*.079,.36+j*.724,23.076,.227,.12,steel)
   }
  }
  // Dedicated roadside monuments use the same source anchors as the parcel sheet.
  // Set them back from the lane and keep the two read faces independent.
  const flower=new THREE.IcosahedronGeometry(1)
  for(const [x,z,d,ids] of BLOCKS.poles){
   if(!specialPole([x,z,d,ids]))continue
   const id=ids[0],yaw=d*PI/180
   if(id===1015){
    // Evangel entrance. Viewable from both directions and from the curb.
    const sign=frame(x,z,yaw-.39)
    const b=sign.b
    b(0,.518,0,7.854,1.036,.878,'#9c5744',masonry)
    b(0,.332,0,8.136,.178,1.045,cream)
    for(let k of [-1,1]){
     b(k*3.666,.813,0,.891,1.626,.997,'#b5634c',masonry)
     b(k*3.666,1.657,0,1.037,.184,1.14,cream)
    }
    b(0,1.623,0,6.551,2.033,.824,'#decfc0')
    b(0,2.637,0,6.729,.133,.99,'#797266')
    for(let k of [-1,1]){
     frame(x,z,yaw-.39+(k<0?PI:0)).plate(id,0,1.665,.599,6.17,1.537,cream)
     b(0,.149,k*.992,7.428,.298,.961,'#766355')
     for(let j=-7;j<=7;j++){
      const u=j*.463
      shape(...sign.p(u,.291,k*1.013),flower,.408,.337,.442,'#376039')
      shape(...sign.p(u+.036,.535,k*1.125),flower,.235,.109,.182,(j%4)?'#d72e44':'#fff1e4')
     }
    }
   }else{
    const dealer=id===395,pick=id===971,f=frame(x,z,yaw),w=dealer?4.262:pick?6.953:6.453,h=dealer?9.315:pick?7.694:8.79
    const blue='#1357ad',color=dealer?blue:pick?'#172940':'#38271c'
    f.b(0,.384,0,1.08,.768,1.02,'#9c9b91')
    f.b(0,h*.496,0,.484,h,.418,color)
    f.b(0,h,0,w,.225,.497,color)
    f.b(0,h-1.154,0,w,2.029,.381,dealer?blue:gold)
    for(let k of [-1,1]){
     const g=frame(x,z,yaw+(k<0?PI:0))
     g.plate(id,0,h-1.117,.35,w-.216,1.773,color)
     if(dealer){
      g.b(0,h+.952,.08,w,2.089,.229,blue)
      g.b(0,h+.98,.216,3.04,.479,.081,white)
      g.b(0,h+.98,.221,1.25,1.063,.083,white)
      g.b(0,h+.98,.27,2.97,.381,.061,gold)
      g.b(0,h+.98,.272,1.157,.941,.065,gold)
     }
    }
    f.b(0,h-2.176,0,w-.035,.165,.487,color)
   }
  }
  flower.dispose()
  cylinder.dispose()
 }
 function specialPole([x,z,a,ids]){
  return ids[0]===1015&&x===2706&&z===-1336||ids[0]===395&&x===-346&&z===6768||
   ids[0]===971&&x===-4973&&z===-2434||ids[0]===1043&&x===-4996&&z===-497
 }
 return{build,paint,swatches,specialPole}
})()
