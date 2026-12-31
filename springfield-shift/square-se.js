'use strict'
// Park Central Square's E and S elevations. Ring vertices address actual
// footprint edges (including both exits), so corner treatments wrap around.
const SquareSE=(()=>{
 const parcels=new Set([324,325,2214,2215,2216,2217,2226,2227].map(i=>BLOCKS.buildings[i]))
 const ivory='#faf5e8',bronze='#423733',black='#222424',gray='#a7aaa8',limestone='#dfd6c4',copper='#934724',blue='#374e5e'
 const signs={
  'The Coffee Ethic':['#3d4b4e','#fff'],
  'Park Central Branch Library':['#354449','#fff'],
  'Civil Kitchen':['#864027','#ffdfaa'],
  'Heatherly’s':['#e0bba2','#285a4a'],
  'The European':['#242c2e','#f5d287'],
  'Holland Building':['#323434','#e6d6ab'],
  'Park Central Office Building':['#e8e4d7','#252a2d'],
  '122':['#341f1a','#eedab4'],
  '109':['#262727','#f6de91']
 }
 function paint(q,text,write,bg,fg){
  if(text==='Civil Kitchen'){
   write('C I V I L',128,21,'500 38px DM,sans-serif',fg,218)
   write('K  I  T  C  H  E  N',128,45,'bold 17px DM,sans-serif',fg,219)
  }else if(text==='The Coffee Ethic'){
   q.save();q.translate(128,0);q.scale(3.56,1)
   for(const [i,word] of ['The','Coffee','Ethic'].entries())write(word,0,i*17+11,'bold 18px DM,sans-serif',fg,63)
   q.restore()
  }else if(text==='Heatherly’s'){
   write(text,128,23,'italic bold 35px Georgia,serif',fg)
   write('B O U T I Q U E',128,46,'bold 15px DM,sans-serif',fg)
  }else if(text==='The European'){
   write('THE',128,12,'bold 14px Georgia,serif',fg)
   write('EUROPEAN',128,36,'bold 32px Georgia,serif',fg)
  }else if(text==='Holland Building'){
   write('HOLLAND BUILDING',128,29,'bold 28px Georgia,serif',fg)
  }else if(text==='Park Central Office Building'){
   write('PARK CENTRAL',128,17,'bold 25px DM,sans-serif',fg)
   write('OFFICE BUILDING',128,41,'bold 24px DM,sans-serif',fg)
  }else if(text==='Park Central Branch Library'){
   write('PARK CENTRAL BRANCH LIBRARY',128,29,'bold 34px DM,sans-serif',fg)
  }else if(text==='122'||text==='109'){
   q.save();q.translate(128,0);q.scale(1.84,1)
   write(text.split('').join(' '),0,29,'bold 39px Georgia,serif',fg,116)
   q.restore()
  }else return false
  return true
 }
 function build({box,shape,quad,batch,district}){
  const {cos,sin,hypot,atan2,PI}=Math,{shopGlass,dinnerWindow,masonry}=district
  const beam=new THREE.BoxGeometry(1,1,1),round=new THREE.CylinderGeometry(1,1,1,10),blossom=new THREE.IcosahedronGeometry(1,0)
  const rings={}
  function shell(i,H,wall,cap,brick=false){
   const [x,z,,,,,,,P]=BLOCKS.buildings[i],b=batch(x,z),pts=rings[i]=[]
   for(let j=0;j<P.length;j+=2)pts.push(new THREE.Vector2(x+P[j]/10,z+P[j+1]/10))
   for(const [j,p] of pts.entries()){
    const q=pts[(j+1)%pts.length],dx=q.x-p.x,dz=q.y-p.y,r=hypot(dx,dz)
    const line=(h,y,col,tex=0)=>quad(b,[q.x,h,q.y,p.x,h,p.y,p.x,y,p.y,q.x,y,q.y],[dz/r,0,-dx/r],col,tex)
    line(-.05,.38,'#736764');line(.38,H-.15,wall,brick?masonry:0);line(H-.15,H,cap)
   }
   for(const [a,c,d] of THREE.ShapeUtils.triangulateShape(pts,[])){
    const p=[pts[a],pts[d],pts[c],pts[c]]
    quad(b,p.flatMap(v=>[v.x,H,v.y]),[0,1,0],SpringfieldFinishes.deck(1,Math.abs(Math.round(x*191+z*337))+13),roofFinish(BLOCKS.buildings[i][4]*Math.PI/180))
   }
   const rec=BLOCKS.buildings[i]
   if(rec[2]*rec[3]>180)district.rooftops.service(x,z,H,rec[2],rec[3],rec[4]*Math.PI/180,pts,i)
  }
  // u=0 at the left jamb when facing wall, +v out toward sidewalk.
  function edge(i,j){
   const pts=rings[i],p=pts[j],q=pts[(j+1)%pts.length],A=atan2(p.y-q.y,p.x-q.x),W=p.distanceTo(q),c=cos(A),s=sin(A)
   const point=(u,y,v)=>[q.x+u*c-v*s,y,q.y+u*s+v*c]
   function b(u,y,v,w,h,d,col,t=0,a=0){box(...point(u,y,v),w,h,d,col,A+a,t)}
   function bar(u,y,z,v,h,k,t,col,d=t){
    const a=atan2(k-z,v-u),r=hypot(v-u,k-z)
    shape(...point((u+v)/2,(y+h)/2,(z+k)/2),beam,hypot(r,h-y),t,d,col,0,-A-a,atan2(h-y,r))
   }
   function f(x,y,z,w,h,col,t=0){
    const [u,,v]=point(x,y,z)
    quad(batch(u,v),[...point(x-w/2,y-h/2,z),...point(x+w/2,y-h/2,z),...point(x+w/2,y+h/2,z),...point(x-w/2,y+h/2,z)],[-s,0,c],col,t)
   }
   function label(txt,x,y,z,w,h){
    b(x,y,z-.07,w+.04,h+.038,.131,signs[txt][0])
    const [u,,v]=point(x,y,z)
    district.face(district.index(txt),u,v,y,A,w,h)
   }
   // Double-hung windows with projected lintel/sill, inset upper panes,
   // varied blinds and warm-light reflections.
   function sash(x,y,w,h,n=1,trim=limestone,depth=.05,m=bronze){
    f(x,y,depth,w+.13,h+.15,'#403833')
    f(x,y,depth+.012,w,h,m)
    for(let k=0;k<n;k++){
     const r=x+w*((k+.5)/n-.5),v=Math.abs(Math.floor(Math.sin(51*r+2*y)*52))%8
     f(r,y,depth+.028,w/n-.095,h-.092,['#51636c','#5c737d','#5e6364',blue,'#485153','#4c5660','#49545c','#b09a78'][v])
     f(r,y+h*.217,depth+.037,w/n-.102,h*.46,['#8ba2af','#a0a8a8','#829299','#7a8c93','#adb6b6','#788889','#87969f','#d0bf9c'][v])
     if(v===3||v===5)f(r,y+h*.32,depth+.045,w/n-.1,h*.292,'#cfcbbe')
    }
    f(x,y+h*.006,depth+.053,w,.064,m)
    b(x,y-h*.5-.103,depth,w+.31,.127,.368,trim)
    f(x,y+h*.5+.109,depth+.01,w+.24,.096,trim)
   }
   function entry(x,w,y=2.9,m=bronze,z=.1){
    b(x,y*.5,z,w+.13,y,.133,m)
    for(let a of [-1,1]){
     const u=x+a*w*.25
     f(u,y*.52,z+.09,w*.5-.102,y-.33,blue)
     f(u,y*.812,z+.1,w*.5-.105,.277*y,'#79939b')
     f(u,.312,z+.109,w*.5-.105,.16,gray)
     b(x+a*.106,1.225,z+.16,.042,.45,.083,'#dab577')
    }
    b(x,.176,z+.111,w+.216,.074,.528,limestone)
   }
   function planter(x,z,w,color){
    b(x,.412,z,w,.506,.527,color)
    b(x,.639,z,w+.043,.063,.587,color)
    for(let k=0;k<6;k++){
     const a=x+w*((k+.5)/6-.5),h=.776+.051*sin(17*a)
     shape(...point(a,h,z),blossom,.153*w,.169,.262,k%2?'#43733e':'#67933d')
     shape(...point(a,h+.127,z+.106),blossom,.116,.073,.111,['#ffbf39','#fffadc','#ec6077'][k%3])
    }
   }
   function rail(x,z,w){
    for(let h of [.393,1.053])b(x,h,z,w,.048,.049,black)
    const count=Math.ceil(w/.37)
    for(let k=0;k<=count;k++)b(x+w*(k/count-.5),.631,z,k%3?.023:.062,.903,.051,black)
   }
   function table(x,z,c){
    shape(...point(x,.963,z),round,.412,.057,.412,c)
    b(x,.556,z,.084,.797,.082,black)
    b(x,.198,z,.381,.076,.368,black)
    for(let a of [-1,1]){
     b(x+a*.716,.644,z,.393,.062,.422,c)
     b(x+a*.882,.817,z,.042,.552,.405,black)
     for(const u of [-1,1])b(x+a*.716,.423,z+.146*u,.346,.47,.038,black)
    }
   }
   function lamp(x,y,z=.22){
    b(x,y+.245,z,.114,.406,.277,black)
    b(x,y+.408,z+.239,.076,.063,.497,black)
    b(x,y+.333,z+.481,.079,.21,.087,black)
    shape(...point(x,y+.203,z+.481),round,.218,.097,.218,black)
    shape(...point(x,y+.092,z+.481),blossom,.12,.137,.12,'#ffe5aa')
   }
   return {W,b,f,point,bar,label,sash,entry,planter,rail,table,lamp}
  }

  // Southwest. The 1953 Kresge cladding stops short of the old Cigar
  // Company arches. Left to right when facing south: 122, 123, library.
  shell(324,10.33,'#ddc0a9',limestone)
  shell(2217,11.91,'#c27146','#ccab82',true)
  {
   const {W,b,f,label,entry,planter,bar,point,sash}=edge(324,0)
   const end=6.87,w=W-end,x=w/2+end
   b(x,5.18,.023,w,10.34,.156,'#e6c8b3')
   for(let y of [4.56,5.34,8.31,9.37,9.95])f(x,y,.113,w,.03,'#a78776')
   for(let i=1;i<15;i++)f(end+i*w/15,7.102,.119,.029,6.27,'#ac8b7b')
   for(let i=0;i<15;i++){
    const u=end+(i+.5)*w/15
    b(u,9.82,.151,.864,.63,.123,'#caa991')
    b(u,9.827,.209,.67,.487,.105,'#e5c9b3')
   }
   b(x,10.308,.114,w+.066,.148,.359,'#f3e1c9')
   for(let i=0;i<7;i++){
    const u=end+1.742+i*(w-3.484)/6
    sash(u,6.831,1.79,2.361,2,'#efd7bf',.14,gray)
    f(u,7.1,.214,1.675,1.596,'#9db0b3')
    for(let k=-2;k<=2;k++){
     f(u+k*.314,7.08,.222,.026,1.59,'#d7d6c9')
     f(u,7.08+k*.31,.222,1.669,.023,'#d7d6c9')
    }
   }
   b(x,4.222,.233,w,.148,.522,'#636968')
   b(x,4.303,.244,w,.098,.547,gray)
   b(x,.312,.195,w-.481,.376,.376,'#8f7769')
   f(x,2.222,.185,w-.56,3.387,blue)
   for(let i=0;i<3;i++){
    const u=9.7+i*4.11
    f(u,2.194,.195,4.08,3.327,'#fff',shopGlass)
    for(let a of [-1,0,1])b(u+a*2.035,2.181,.217,.058,3.488,.148,'#d2d5d1')
    // Display books in the low library windows.
    for(let k=0;k<9;k++){
     const v=u-1.737+.422*k,h=.39+.057*((k*5+i)%3)
     f(v,.574+h/2,.263,.303,h,['#eeb446','#db7656','#709cb4','#9e9d64','#cfdbc4'][(i+3*k)%5])
     f(v,.626+h*.66,.267,.216,.061,ivory)
    }
   }
   label('Park Central Branch Library',13.845,2.33,.361,8.574,.56)
   entry(20.593,1.974,3.25,gray,.229)
   f(23.313,2.194,.217,3.11,3.339,'#fff',shopGlass)
   for(let i=0;i<5;i++)planter(8.165+i*2.237,2.655,1.835,'#ffcc28')
   for(let u of [18.57,22.6]){
    b(u,1.18,.781,.057,2.176,.067,bronze)
    bar(u,2.28,.8,u,2.35,.18,.082,gray)
   }
   // Coffee storefront, triple arch, painted pale brick and red lintel.
   const mid=end/2
   f(mid,5.174,.051,end,10.224,'#f6d9c0',masonry)
   b(mid,10.269,.141,end,.177,.477,'#ce9e7a')
   b(mid,4.25,.142,end,.638,.308,'#b34d3a',masonry)
   f(mid,2.056,.087,6.32,3.687,'#fff',dinnerWindow)
   for(let u of [.347,2.341,4.546,6.497])b(u,2.07,.156,.136,3.723,.145,ivory)
   b(mid,2.934,.154,6.27,.148,.159,ivory)
   entry(mid,1.619,2.901,'#e0c9a7',.165)
   label('The Coffee Ethic',1.368,3.428,.249,1.225,.86)
   for(let j=-1;j<=1;j++){
    const u=mid+j*1.733
    sash(u,6.534,.89,2.736,1,bronze,.078,copper)
    for(let k=-2;k<=2;k++){
     const h=7.995-.047*k*k
     f(u+k*.197,h-.127,.128,.201,.238,'#899a9c')
     b(u+k*.197,h,.152,.21,.149,.204,copper)
    }
   }
   for(let u of [1.46,5.436]){
    b(u,.624,1.477,2.242,.129,.493,'#9e5330')
    for(let i=0;i<4;i++)b(u,.807+i*.118,1.221,2.154,.104,.081,'#a45e3b')
    for(let a of [-1,1]){
     b(u+a*.944,.429,1.458,.089,.53,.473,black)
     b(u+a*.944,.863,1.221,.073,.73,.095,black)
    }
    planter(u,2.134,1.732,'#e2dbc8')
   }
  }
  // The corner's warm terracotta skin continues down South Avenue.
  for(let j of [1,2]){
   const {W,b,f,sash,label,bar,entry}=edge(2217,j)
   const n=j===1?3:8
   for(let i=0;i<n;i++){
    const u=W*(i+.5)/n
    sash(u,9.047,.984,2.053,1,'#dbb693',.049,ivory)
    b(u,10.12,.094,1.231,.127,.228,'#e3b486')
    f(u,5.957,.062,W/n-.27,2.313,'#657f87')
    f(u,6.227,.086,W/n-.27,.057,ivory)
    f(u,6.083,.097,.057,2.05,ivory)
   }
   for(let y of [4.706,7.124,11.437,11.834])b(W/2,y,.161,W+.163,.147,.407,'#ebbf8e')
   if(j===1)for(let k=0;k<3;k++){
    const u=(k+.5)*W/3
    for(let a of [-1,1]){
     bar(u+a*W*.164,7.262,.112,u+a*W*.164,9.992,.112,.048,'#ffe1c7')
     bar(u+a*W*.164,9.992,.112,u,11.333,.112,.048,'#ffe1c7')
    }
   }
   f(W/2,2.181,.064,W-.438,4.047,bronze)
   for(let i=1;i<=n;i++)f(W*(i-.5)/n,2.003,.089,W/n-.388,3.467,'#fff',shopGlass)
   b(W/2,3.428,.17,W-.417,.092,.278,gray)
   b(W/2,4.253,.234,W-.157,.107,.721,'#9a7551')
   if(j===1){
    entry(W/2,1.73,3.215,bronze,.196)
    label('122',W/2,3.881,.341,1.191,.594)
   }
  }
  {
   const {W,b,f,sash,entry}=edge(324,4)
   for(let i=0;i<10;i++)sash((i+.5)*W/10,6.932,1.492,1.978,1,limestone)
   for(let a of [-1,1]){
    f(W*.5+a*6.95,2.015,.054,9.751,2.947,'#fff',shopGlass)
    b(W*.5+a*6.95,3.785,.253,10.119,.254,.718,bronze)
   }
   entry(W*.5,2.119)
  }

  // The office block wraps the southeast quadrant. Rhythm of exposed
  // orange brick piers, white beam caps, dark anodized curtain wall.
  shell(325,9.531,'#ab704b',limestone,true)
  function office(j,start,count){
   const {W,b,f,label,entry}=edge(325,j),step=(W-start)/count
   for(let i=0;i<count;i++){
    const u=start+(i+.5)*step,solid=j===1&&i<4||j===2&&i===count-2
    f(u,4.893,.046,step,8.93,bronze)
    if(!solid){
     f(u,2.119,.063,step-.235,3.445,'#fff',i%3===2?dinnerWindow:shopGlass)
    }else f(u,2.224,.069,step-.236,3.962,'#bf7c51',masonry)
    f(u,6.918,.077,step-.218,3.125,'#31434b')
    f(u,7.713,.087,step-.218,1.392,'#4a5d66')
    for(let a of [-1,0,1])f(u+a*step*.224,6.761,.097,.066,3.057,bronze)
    b(u,4.182,.153,step,.669,.245,limestone)
    b(u,4.739,.19,step,.405,.382,'#46403c')
    b(u,4.53,.124,.431,8.72,.449,'#c68251',masonry)
    b(u,5.29,.201,.457,.712,.484,'#aaa8a2')
    b(u,8.256,.211,.466,.575,.481,limestone)
   }
   b((W+start)/2,9.055,.168,W-start+.323,1.267,1.094,'#e4ddcf')
   if(j===2){
    const x=start+step*6
    entry(x,2.105,3.473,'#292622',.146)
    label('Park Central Office Building',x,4.129,.336,2.618,.702)
   }
  }
  office(2,0,10);office(1,0,10);office(3,9.781,2)
  {
   const {W,b,f}=edge(325,0)
   b(W/2,6.715,.111,W,5.122,.352,'#ece6db')
   b(W/2,9.286,.2,W,.625,.514,limestone)
   for(let i=0;i<11;i++){
    const u=2.89+i*6.52
    f(u,2.263,.108,3.411,2.927,'#4a5553')
    f(u,2.263,.119,.111,2.927,black)
    b(u+2.639,5.692,.217,.183,7.405,.251,gray)
   }
   for(let i=0;i<6;i++)b(6.94+i*4.56,10.139,-6,1.656,1.219,1.855,gray)
  }

  // The 107–109 row is three stories tall in street photography despite
  // the imported one-story height defaults. Individually rebuilt fronts.
  shell(2216,12.534,'#c9b698','#bfb6a7',true)
  shell(2215,12.448,'#e6c49f','#ece7dd')
  shell(2214,12.889,'#eee6db','#d0c9ba')
  {
   const {W,b,f,sash,entry,label,lamp,table,rail,point}=edge(2216,0)
   const x=W/2
   f(x,6.586,.032,W,3.231,'#86836d')
   b(x,4.382,.098,W,1.54,.27,'#d3c2a4')
   for(let i=0;i<9;i++)b(.195,5.307+i*.785,.078,.411,.357,.169,'#954939')
   for(let y of [6.566,9.843]){
    sash(x,y,4.497,2.101,3,limestone,.112,ivory)
    for(let u of [-2.344,2.344])b(x+u,y,.178,.143,2.35,.241,limestone)
    b(x,y+1.191,.187,4.847,.153,.183,limestone)
   }
   b(x,1.89,.079,W-.258,3.472,.163,bronze)
   f(x-.544,1.923,.172,4.588,2.993,'#fff',dinnerWindow)
   for(let y of [1.121,1.561,1.988,2.429,2.865,3.315])f(x-.544,y,.194,4.621,.057,black)
   b(x-.514,1.136,.272,4.702,.113,.438,'#b8794c')
   b(x-.514,.632,.194,4.69,.886,.195,'#7d4732',masonry)
   entry(W-.893,1.087,3.303,black,.152)
   b(x,4.602,.273,3.146,1.723,.167,'#633826')
   label('Civil Kitchen',x,4.608,.397,3.044,1.614)
   for(let a of [-1,1])for(let d of [-1,1])b(x+1.486*a,4.608+.855*d,.394,.053,.05,.047,gray)
   for(let i=0;i<3;i++)lamp(1.977+1.517*i,5.466)
   // Thin steel patio railing leaves the door-side approach open.
   rail(x-.621,3.662,W-.979)
   table(1.557,2.178,'#9b7656');table(4.519,2.178,'#9b7656')
   for(let u of [1.557,4.519]){
    b(u,.995,2.178,.194,.115,.182,'#d6c1aa')
    b(u,1.108,2.178,.219,.133,.205,'#597e3e')
   }
   b(.069,.604,2.433,.058,.869,.049,black)
   b(.069,1.052,2.414,.061,.061,2.527,black)
   b(.069,.387,2.414,.058,.055,2.527,black)
   for(let k=0;k<6;k++)b(.069,.69,1.18+k*.412,.028,.676,.025,black)
  }
  {
   const {W,b,f,sash,lamp,entry}=edge(2216,1)
   f(W*.5,2.729,.037,W,5.326,'#686950')
   for(let k=0;k<9;k++){
    const x=(k+.5)*W/9
    for(let y of [6.682,9.821])sash(x,y,1.056,2.071,1,'#c1aa88',.076,ivory)
    if(k<4||k>5){
     f(x,1.862,.105,2.318,2.925,'#fff',dinnerWindow)
     b(x,3.307,.154,2.396,.155,.27,black)
     lamp(x,3.629)
    }
   }
   entry(20.057,1.668,3,black,.202)
   b(W*.5,5.307,.116,W,.146,.216,'#d8cdb5')
   b(W*.5,11.687,.119,W,.157,.255,'#b1a996')
  }
  {
   const {W,b,f,sash,label,entry,planter}=edge(2215,0)
   b(W/2,7.529,.075,W-.303,9.636,.136,'#edc498')
   for(let y of [6.527,9.79])sash(W/2,y,4.477,2.267,4,ivory,.198,ivory)
   for(let x of [.12,W-.12])b(x,6.28,.171,.237,12.395,.326,ivory)
   b(W/2,4.358,.221,W-.296,1.537,.365,'#e0bba2')
   label('Heatherly’s',W/2,4.35,.425,3.572,1.253)
   f(W/2,1.866,.171,W-.489,3.352,'#fff',shopGlass)
   b(2.064,.424,.237,3.541,.457,.308,'#c5ad99')
   b(2.046,3.148,.219,3.534,.127,.19,ivory)
   for(let i=0;i<3;i++){
    const x=1.048+i*1.014,tint=['#e0ad91','#ab7971','#97bb9d'][i]
    b(x,2.615,.209,.023,.974,.035,bronze)
    b(x,1.827,.235,.553,.692,.066,tint)
    b(x,1.627,.248,.564,.073,.074,'#604a3e')
    b(x,1.237,.221,.706,.703,.095,tint)
    for(let a of [-1,1])b(x+a*.297,2.037,.218,.267,.311,.064,tint)
    b(x,2.147,.266,.148,.104,.041,ivory)
   }
   entry(W-1.135,1.357,3.32,'#e0d3c3',.193)
   planter(2.139,.763,2.353,'#ba976f')
  }
  {
   const {W,b,f,sash,entry,lamp,label}=edge(2214,0)
   const x=W/2
   for(let y of [6.678,10.036]){
    for(let i=0;i<4;i++)sash(.931+i*1.431,y,.898,2.098,1,limestone,.076,gray)
    b(x,y+1.224,.114,W,.126,.273,limestone)
   }
   b(x,12.32,.181,W,.216,.44,limestone)
   for(let k=0;k<21;k++)b(.283+k*.28,12.077,.134,.117,.46,.29,'#dad2c4')
   for(let u of [.243,W-.243])b(u,6.125,.114,.354,12.114,.298,'#f5f0ea')
   f(x,2.022,.085,W-.845,3.539,'#fff',shopGlass)
   entry(x,1.687,3.425,gray,.128)
   b(x,4.436,.218,W-.438,.996,.491,'#e5e2da')
   label('109',x,3.129,.394,.887,.392)
   b(x,3.802,.468,W-.681,.13,.811,bronze)
   lamp(1.114,4.256,.527);lamp(W-1.114,4.256,.527)
  }
  {
   // White pressed-metal shop front just beyond 109.
   const {b,f,sash,entry}=edge(325,3)
   b(4.89,6.572,-4.02,9.778,12.935,8.063,'#e6e1d7')
   for(let i=0;i<3;i++){
    const u=1.63+3.26*i
    b(u,6.572,.045,3.149,12.936,.118,'#efebe0')
    f(u,2.069,.115,2.937,3.412,'#fff',shopGlass)
    for(let y of [6.789,10.131])sash(u,y,2.434,2.12,2,limestone,.15,gray)
    b(u-1.49,8.586,.209,.157,7.41,.239,'#dbd4c6')
   }
   for(let u of [1.63,8.15]){
    b(u,.477,.207,3.111,.575,.251,'#ac8064',masonry)
    for(let a of [-1,1])b(u+.518*a,2.114,.186,.071,2.774,.127,'#bc9673')
   }
   entry(4.89,1.672,3.477,gray,.126)
   b(4.89,3.845,.391,9.489,.102,.544,bronze)
   for(let y of [4.987,8.491,11.843,12.742])b(4.89,y,.211,9.78,.152,.456,limestone)
   for(let k=0;k<24;k++)b(.253+k*.404,12.467,.218,.196,.334,.345,'#c8c0b1')
  }
  // North of Park Central East, the gallery building between Fox &
  // Holland has three broad ribbon-window bays, a tiled white cornice
  // and polished charcoal ground floor cladding.
  shell(2226,13.672,'#d7d2c7',limestone)
  {
   const {W,b,f,sash,entry}=edge(2226,3)
   const step=W/3
   b(W*.5,2.613,.06,W-.044,5.04,.179,'#77787c')
   for(let i=0;i<3;i++){
    const x=step*(i+.5)
    for(let y of [6.886,10.461])sash(x,y,step-1.023,2.462,4,limestone,.057,bronze)
    for(let j=0;j<3;j++){
     const y=5.367+j*3.548
     for(let k=0;k<3;k++)f(x,y-.116+k*.232,.081,step,.019,'#ab9f91')
    }
    f(x,2.269,.179,step-.423,3.72,i===0?'#fff':'#ced9da',i===0?shopGlass:dinnerWindow)
    for(let a of [-1,1])f(x+a*1.112,2.278,.213,.069,3.568,'#cccac3')
    if(i<2)b(x+.5*step,8.696,.121,.498,8.022,.267,'#e6dece')
   }
   entry(2.952,2.091,3.618,gray,.181)
   for(let y of [4.986,12.472,12.939,13.587])b(W/2,y,.167,W,.164,.448,limestone)
   for(let k=0;k<37;k++)b(.222+k*.46,12.361,.167,.217,.117,.379,'#c8c1b2')
  }
  {
   const {W,b,sash,entry}=edge(2226,1)
   for(let i=0;i<4;i++)for(let y of [2.45,6.582,10.383])sash((i+.5)*W/4,y,i<2?2.89:1.22,2.248,i<2?3:1)
   entry(14.652,1.322)
   b(W*.5,12.681,.099,W,.246,.315,limestone)
  }

  // Holland Building. Five levels, grouped Chicago-style sash windows,
  // single upper sash between rusticated courses, corbels and dentils.
  // Green stone commercial base wraps from the square down Park Central E.
  shell(2227,21.79,'#c2a87d',limestone,true)
  for(let j of [3,2]){
   const {W,b,f,sash,label,entry,rail,table,bar,lamp}=edge(2227,j)
   const front=j===3,n=front?3:7,step=W/n
   const cream='#e5d9c6',buff='#c3ac8a',basalt='#293939',trim='#ae997a'
   b(W/2,3.123,.079,W,6.185,.239,basalt)
   for(let k=0;k<2*W;k+=2)f(k*.5+.46,3.121,.209,.02,5.915,'#3b4e4d')
   for(let k=1;k<9;k++)f(W/2,k*.669,.211,W,.023,'#3d4a48')
   for(let k=0;k<7;k++)f(W/2,17.15+k*.481,.061,W,.03,'#9f906f')
   f(W/2,18.65,.028,W,4.05,cream)
   for(let k=0;k<n;k++){
    const x=(k+.5)*step,ww=step-1.138,cols=front?3:k===1||k===5?3:2
    for(let y of [7.974,11.494,15.014]){
     sash(x,y,ww,2.445,cols,cream,.089,black)
     b(x,y+1.414,.132,ww+.293,.123,.181,trim)
     for(let a of [-1,1])b(x+a*(ww/2+.115),y,.087,.122,2.67,.218,buff)
    }
    for(let l=0;l<cols;l++){
     const a=x+((l+.5)/cols-.5)*(ww+.49)
     sash(a,18.54,(ww+.48)/cols-.456,2.462,1,cream,.081,black)
    }
    if(k===0||k===n-1||k===Math.floor(n/2)){
     const x0=k===0?.269:k===n-1?W-.269:step*k
     b(x0,19.989,.211,.358,1.452,.329,trim)
     for(let l of [-1,1]){
      b(x0+l*.157,20.26,.347,.169,.791,.504,limestone)
      b(x0+l*.157,19.868,.356,.181,.204,.302,'#b5a486')
     }
     b(x0,20.63,.421,.558,.164,.749,cream)
    }
    if(k===0||k===n-1||k===1){
     const a=front&&k===n-1?W-.436:x-step*.5+.392
     b(a,6.044,.242,.392,.607,.396,buff)
     b(a,6.189,.369,.523,.154,.361,limestone)
    }
   }
   for(let [y,h,t,col] of [[5.311,.591,.387,'#ad957e'],[6.002,.351,.551,limestone],[6.266,.126,.658,cream],[16.789,.201,.446,limestone],[20.186,.092,.419,trim],[20.749,.215,1.01,cream],[21.106,.41,.614,limestone],[21.636,.186,.846,cream]]){
    b(W*.5,y,t*.299,W+.354,h,t,col)
   }
   for(let i=0;i<3*n;i++)b((i+.5)*W/(n*3),6.267,.315,.194,.113,.244,trim)
   for(let i=0;i<7*n;i++){
    const x=(i+.5)*W/(7*n)
    b(x,20.499,.311,.241,.296,.484,limestone)
    f(x,21.327,.513,.067,.468,'#bca98e')
   }
   if(front){
    entry(5.64,1.592,3.457,gray,.285)
    f(2.658,1.939,.252,3.861,3.238,'#fff',dinnerWindow)
    for(let k=0;k<2;k++){
     const x=9.383+4.712*k
     b(x,1.966,.243,4.328,3.74,.244,'#bebbb0')
     f(x,1.975,.385,4.011,3.427,'#fff',dinnerWindow)
     for(let l=0;l<5;l++)b(x,.66+l*.677,.386,4.052,.096,.096,gray)
     b(x,3.732,.313,4.467,.152,.412,limestone)
    }
    label('The European',11.716,4.341,.427,4.83,1.02)
    rail(11.826,2.869,9.777)
    table(8.857,1.518,'#cfaf91');table(12.017,1.518,'#cfaf91');table(15.012,1.518,'#cfaf91')
    for(let x of [2.524,7.252,16.084])lamp(x,4.414,.305)
   }else{
    for(let k=0;k<6;k++){
     const x=2.799+k*5.031
     b(x,1.889,.293,4.808,3.239,.177,black)
     f(x,1.914,.399,4.566,3.007,'#fff',k<3?dinnerWindow:shopGlass)
     if(k<4){
      b(x,3.344,.923,5.021,.316,1.493,bronze)
      b(x,3.233,1.683,5.036,.184,.119,black)
      for(let u of [-1,1])bar(x+1.941*u,4.49,.226,x+1.941*u,3.377,1.494,.049,black)
     }
    }
    entry(W-2.723,2.623,3.414,gray,.257)
    label('Holland Building',W-2.729,4.245,.416,4.372,.738)
    for(let x of [14.956,20.016,24.974,30.176])lamp(x,4.153,.243)
   }
  }
  {
   const {W,b,f,sash,entry,bar}=edge(2227,1)
   // Ochre service elevation with black iron escape along Robberson.
   const buff='#bc995e'
   f(W/2,10.741,.028,W,21.388,buff,masonry)
   for(let k=0;k<6;k++){
    for(let y of [6.726,10.384,14.284,18.215])sash(.989+k*2.882,y,1.163,2.191,1,'#b49a74',.081,black)
   }
   entry(13.281,1.974,3.298)
   for(let y of [5.23,8.882,12.703]){
    b(12.293,y,.923,4.204,.139,1.648,black)
    b(12.293,y+1.084,1.717,4.264,.083,.067,black)
    for(let k=0;k<9;k++)b(10.211+.527*k,y+.526,1.717,.042,1.038,.047,black)
    if(y<12)bar(10.276,y+.148,1.103,14.233,y+3.712,1.103,.153,black,.918)
   }
   b(4.716,22.953,-10.757,5.413,2.875,4.48,buff,masonry)
   for(let u of [3.371,5.909])f(u,22.988,-8.481,1.23,1.233,blue)
  }
  // Parapets and low roof plant appear through the upper side streets.
  for(const [i,j,H,n] of [[2216,0,12.534,2],[2214,0,12.889,1],[2226,3,13.672,3],[324,0,10.33,3]]){
   const {W,b,f}=edge(i,j)
   for(let k=0;k<n;k++){
    const x=(k+.5)*W/n,v=-5-k*2
    b(x,H+.473,v,1.626,.985,1.717,'#b0b3b1')
    b(x,H+1.013,v,1.719,.11,1.81,'#6e7575')
    for(let l=0;l<5;l++)f(x,H+.285+l*.105,v+.871,1.411,.068,'#636c71')
   }
  }
  beam.dispose();round.dispose();blossom.dispose()
 }
 return {build,signs,parcels,paint}
})()
