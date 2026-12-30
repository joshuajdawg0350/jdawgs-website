'use strict'
// West Bypass to Glenstone. Geometry and letters use the city's normal
// culling cells and sign surface. No additional textures or draw loops.
const Chestnut=(()=>{
 const stone='#ddd7c8',milk='#f9f7f0',ink='#243447',navy='#14295c',steel='#657484',iron='#454d56',red='#c32230',glass='#a4c6d4',green='#6ac543'
 const signs={
  'Blue Iguana': [navy,milk],'Car Wash':[navy,green],
  'Dunkin’':[milk,'#ef6e12'],'Domino’s':['#056897',milk],
  'M.D. Hickman':[navy,milk],'Auto & Tire':[red,milk],
  'Ozark Motor Co':[ink,milk],'Hammer’s Autoworks':['#852b2e',milk],
  'Paul Mueller':[navy,milk],'The Salvation Army':[milk,'#231e1e'],
  'Devon':[milk,'#147fb2'],'Self Storage':[milk,red],
  'Springfield Police Department':[stone,'#37414b'],
  'Mercy Science Center':['#894935',milk],'Hammons School of Architecture':[ink,milk],
  'Ozarks Tech':['#444d55',milk],'Michael L. Parson Student Union':['#444d55',milk],
  'Arvest':[navy,milk],'Sunbelt Rentals':['#187335',milk]
 }
 const codes=[7092,7095,7096,40544,37853,1498,1859,4652,2088,27274,2157,4687,2202,2205,5,2095,7627,7626,7629,3697,25310]
 const parcels=new Set(codes.map(i=>BLOCKS.buildings[i]))
 function build({box,grid,shop,quad,batch,post,shape,district,clearRoad}){
  const {PI,sin,cos,abs,atan2,hypot}=Math,D=PI/180
  const bricklots=new Set([7095,7096,1498,4652,4687,2202,5,2095])
  const beam=new THREE.BoxGeometry(1,1,1),dial=new THREE.CylinderGeometry(1,1,1,24)
  // Use the actual outside wall rings, including angled and recessed returns.
  function shell(i,wall,trim,H=BLOCKS.buildings[i][7]/10){
   const [x,z,,,,,,,P]=BLOCKS.buildings[i],b=batch(x,z),pts=[]
   for(let j=0;j<P.length;j+=2)pts.push(new THREE.Vector2(x+P[j]/10,z+P[j+1]/10))
   for(const [j,p] of pts.entries()){
    const q=pts[(j+1)%pts.length],dx=q.x-p.x,dz=q.y-p.y,r=hypot(dx,dz)
    if(r<.01)continue
    const edge=(h,y,color,tex=0)=>quad(b,[q.x,h,q.y,p.x,h,p.y,p.x,y,p.y,q.x,y,q.y],[dz/r,0,-dx/r],color,tex)
    edge(-.04,.39,'#8c8580');edge(.39,H-.24,wall,bricklots.has(i)?district.masonry:0);edge(H-.24,H,trim)
   }
   for(const [a,c,d] of THREE.ShapeUtils.triangulateShape(pts,[])){
    const p=[pts[a],pts[d],pts[c],pts[c]]
    quad(b,p.flatMap(v=>[v.x,H,v.y]),[0,1,0],'#9a9da1',roofFinish(BLOCKS.buildings[i][4]*D))
   }
   const [,,w,d,angle]=BLOCKS.buildings[i]
   if(i!==1859)district.rooftops.service(x,z,H,w,d,angle*D,pts,i)
  }
  function frame(X,Z,A=0){
   const c=cos(A),s=sin(A)
   const point=(x,y,z)=>[X+x*c-z*s,y,Z+x*s+z*c]
   function block(x,y,z,w,h,d,col,front=0,a=0){box(...point(x,y,z),w,h,d,col,A+a,front)}
   function bar(u,y,z,v,h,k,t,color,d=t){
    const a=atan2(k-z,v-u),r=hypot(v-u,k-z)
    shape(...point((u+v)/2,(y+h)/2,(z+k)/2),beam,hypot(r,h-y),t,d,color,0,-A-a,atan2(h-y,r))
   }
   function face(x,y,z,w,h,col,t=0){
    const [u,,v]=point(x,y,z)
    quad(batch(u,v),[...point(x-w/2,y-h/2,z),...point(x+w/2,y-h/2,z),...point(x+w/2,y+h/2,z),...point(x-w/2,y+h/2,z)],[-s,0,c],col,t)
   }
   function label(txt,x,y,z,w,h){
    block(x,y,z-.074,w+.09,h+.08,.139,signs[txt][0])
    const [u,,v]=point(x,y,z)
    district.face(district.index(txt),u,v,y,A,w,h)
   }
   function window(x,y,z,w,h,t=district.shopGlass){
    face(x,y,z,w+.24,h+.18,ink)
    face(x,y,z+.026,w,h,'#fff',t)
    block(x,y-h*.5-.075,z,w+.37,.154,.43,stone)
    const n=Math.ceil(w/1.87)
    for(let i=1;i<n;i++)block(x+w*(i/n-.5),y,z+.105,.085,h,.116,iron)
    block(x,y+h*.31,z+.115,w,.085,.124,iron)
   }
   function rollup(x,z,w=4,h=3.8){
    block(x,h/2,z,w+.48,h+.18,.34,iron)
    face(x,h/2,z+.19,w,h-.06,'#c1c5c3')
    for(let j=1;j<9;j++)face(x,h*j/9,z+.206,w,.042,'#8f9396')
    for(let j=-1;j<=1;j++)face(x+j*w*.29,h*.58,z+.225,w*.234,h*.098,ink)
    block(x,h+.28,z+.32,w+.64,.2,1.08,iron)
    block(x,h+.124,z+.666,1.04,.124,.29,'#fff5d5')
    for(let a of [-1,1]){
     block(x+a*(w*.5+.091),h*.5,z+.213,.136,h,.13,steel)
     for(let k=0;k<3;k++)face(x+a*(w*.5+.09),.24+k*.36,z+.295,.136,.166,'#ffc446')
    }
    for(let a of [-1,1])block(x+a*(w*.5+.34),.53,z+.64,.147,1.06,.147,'#ffc324')
   }
   return {b:block,bar,face,window,label,rollup,point}
  }

  // The wash tunnel's paired arches and checkerboard canopy are visible
  // along the north wall as drivers leave West Bypass.
  {
   const blue='#153b7b'
   shell(7092,'#e2d4b5',blue,5.1)
   const {b,face,bar,label}=frame(-4785.55,-325.5,-179.23*D)
   for(let i=0;i<22;i++){
    b(-21.46+2.02*i,5.12,.06,2.02,1.28,.5,i%2?blue:'#59b849')
   }
   for(let j=-4;j<=2;j++){
    const x=j*4.27-.85
    face(x,2.29,.12,3.41,3.43,ink)
    face(x,2.43,.14,3.15,3.03,glass,grid)
    b(x,1,.26,3.56,.28,.65,blue)
   }
   b(15.3,4.18,-1,10.04,8.36,3.27,'#e6e8d9')
   for(let j=0;j<10;j++)b(10.87+j*.985,6.1,.665,.047,3.95,.1,'#a8b0ba')
   for(let j of [-1,1]){
    const x=15.3+j*2.16
    face(x,1.31,.657,3.42,2.62,ink)
    for(let i=0;i<=12;i++){
     const a=PI*i/12,u=x+1.77*cos(a),y=2.62+1.77*sin(a)
     if(i<12){
      const v=x+1.77*cos(a+PI/12),k=2.62+1.77*sin(a+PI/12)
      bar(u,y,.78,v,k,.78,.24,green,.22)
      face((u+v)/2,2.62+(y+k-5.24)*.25,.69,abs(v-u)+.04,Math.max(.05,(y+k-5.24)*.5),ink)
     }else for(let a of [-1,1])b(x+1.77*a,1.31,.78,.24,2.62,.22,green)
    }
   }
   b(15.3,6.32,.73,9.02,3.19,.31,navy)
   label('Blue Iguana',15.3,7.01,.935,8.05,1.42)
   label('Car Wash',15.3,5.57,.935,6.64,1.04)
   for(let s of [-1,1])bar(15.3+s*5.24,8.36,-1,15.3,9.86,-1,.33,blue,4.3)
   for(let i=-5;i<=5;i++)b(15.3+i*.88,8.32+(5-abs(i))*.123,-1,.884,.28+(5-abs(i))*.246,3.41,navy)
  }

  // Two small stand-alone restaurants with contrasting pickup and drive-through bays.
  for(const donut of [true,false]){
   const accent=donut?'#ff731a':'#086895',band=donut?'#cd1878':red
   shell(donut?7095:7096,donut?'#b38463':'#a85742',accent,4.67)
   const {b,window,label,face}=donut?frame(-4687.15,-336.1,PI):frame(-4640.1,-330.66,182*D)
   b(0,4.27,.15,10.06,1.55,.61,milk)
   b(-1.38,4.77,.37,6.28,1.74,.87,milk)
   b(3.13,2.68,.23,2.85,5.36,.64,accent)
   window(2.82,1.57,.59,2.08,3.08,shop)
   window(-1.74,1.73,.09,5.75,2.81,district.dinnerWindow)
   b(0,3.26,.72,10.28,.35,2.16,accent)
   b(0,3.13,1.82,10.24,.12,.12,band)
   label(donut?'Dunkin’':'Domino’s',-1.38,4.66,.88,5.82,1.34)
   for(let j of [-1,1])b(2.91+j*.78,1.3,.67,.053,1.07,.079,milk)
   if(donut){
    b(3.03,4.26,.66,.94,.9,.16,milk)
    b(3.03,4.78,.66,1.17,.14,.16,band)
    face(3.03,4.26,.77,.76,.24,band)
   }else{
    b(3,4.27,.675,1.91,1.16,.27,milk)
    for(let i of [-1,1])face(3+i*.44,4.27,.822,.85,.88,i<0?accent:band)
    for(let [x,y] of [[.44,0],[-.63,.19],[-.27,-.19]])face(3+x,4.27+y,.834,.213,.213,milk)
   }
  }
  {
   shell(40544,'#c7c9c7',navy)
   const {b,label,rollup,window}=frame(-4554.35,-398.2,.015)
   rollup(-3,.14,3.26,2.85);rollup(1,.14,3.26,2.85)
   window(4.36,1.38,.14,2.09,2.34)
   b(0,3.98,0,12.26,1.62,.44,navy)
   label('M.D. Hickman',-2.4,4,.28,6.39,1.36)
   label('Auto & Tire',3.45,4,.28,4.82,1.36)
  }
  {
   shell(37853,'#d7d0bb',red)
   const {b,label,window,bar}=frame(-4331.3,-337.87,181.55*D)
   for(let x of [-6,-1.1,4.65])window(x,1.89,.07,4.54,3.11)
   b(0,3.62,.74,18.69,.39,2.21,red)
   label('Ozark Motor Co',0,4.93,.47,10.55,1.67)
   // Pennant strings hang across the used car lot.
   for(let a of [-1,1])b(a*8,2.26,3.64,.136,4.52,.14,steel)
   for(let i=0;i<16;i++){
    const x=i-7.5,y=3.95+.007*x*x
    bar(x-.5,y-.007*x,3.64,x+.5,y+.007*x,3.64,.048,iron)
    b(x,y-.12,3.64,.49,.31,.06,[red,milk,navy][i%3])
   }
  }
  {
   shell(1498,'#c0b8a9',red)
   const {b,label,window,rollup}=frame(-3858.7,-386.5,2.42*D)
   for(let x of [-6.46,-.68])rollup(x,.12,4.34,4.12)
   b(5.48,2.43,.32,6.72,4.86,1.16,'#924f3c')
   window(5.49,1.83,.94,5.52,3.27)
   b(5.45,3.75,1.45,7.39,.37,2.21,red)
   label('Hammer’s Autoworks',0,5.45,.46,14.32,1.39)
  }

  // Long factory silhouette south of the Kansas interchange.
  // Leave the Phelps Street drive clear. Keep exhaust risers on the roof.
  {
   shell(1859,'#8b969e','#d9dad7')
   const {b,face,label,point}=frame(-1996.45,-452.42,PI+.01694)
   for(let i=-6;i<=6;i++){
    const x=i*22
    b(x,6.24,.08,.59,12.48,.68,'#b4c4ce')
    face(x+8,8.82,.14,14.31,3.27,glass,grid)
    if(i%2===0){
      b(x,13.43,-8,9.12,2.33,5.78,iron,district.rooftops.flutes)
      b(x,14.66,-8,9.48,.24,6.05,'#c6cac6')
      for(let j of [-1,1]){
        const [X,,Z]=point(x+2.25*j,0,-8)
        post(X,15.02,Z,1.63,.51,steel)
        post(X,15.32,Z,1.42,.11,ink)
        b(x+2.25*j,15.407,-8,2.88,.102,.132,milk)
        b(x+2.25*j,15.408,-8,.132,.102,2.88,milk)
      }
    }
   }
   b(0,12.4,.16,294.96,.61,1.86,milk)
   label('Paul Mueller',-44,8.64,.73,28.32,5.37)
   for(let j=0;j<5;j++){
    const x=51+j*15.5,h=j===4?4.1:3.5
    const [X,,Z]=point(x,0,-16.1)
    post(X,12.46+h*.5,Z,.93,h,'#b4bbc0')
    post(X,12.46+h,Z,1.21,.35,steel)
   }
  }
  {
   shell(4652,'#e4d9be','#7e2c37')
   const {b,window,bar,label}=frame(-1911.8,-645,.016)
   for(const j of [-1,1]){
    window(j*5.73,2.47,.14,4.28,2.65)
    bar(j*10.08,6.83,-.66,0,8.93,-.66,.31,'#893b3a',3.3)
    for(let k=0;k<5;k++)b(j*(k+.5)*1.9,7+.181*(4-k),-.42,1.91,.4+.362*(4-k),1.08,stone)
   }
   b(0,2.05,.41,6.48,4.1,1.03,iron)
   window(0,1.98,.94,5.93,3.78)
   b(0,4.17,1.49,7.52,.46,3.92,'#9b423b')
   label('The Salvation Army',0,5.71,.44,14.38,1.78)
   b(0,7.51,.26,1.41,1.26,.29,red)
   b(0,6.77,.26,.84,.31,.29,red)
   for(const j of [-1,1,2])window(-14.64+j*4,3.2,-7.92,2.29,3.69)
  }

  // Loading doors, raised steel fascia and roof ventilation at the industrial bend.
  for(const [i,x,z,a,W,N,H,color] of [
   [2088,-1410.95,-611.7,.016,83,9,10.4,'#889198'],
   [27274,-1063.4,-609.6,.009,39.7,4,7.5,'#ba9f83'],
   [7627,1795.3,-615.65,PI+.011,46.8,5,7.4,'#bcaa8d'],
   [7626,1848.55,-615.65,PI+.013,38.3,4,7.3,'#93a5b3'],
   [7629,2008.6,-694.35,.037,62.5,6,7,'#b4a696'],
   [3697,2043.55,-619.05,PI+.0126,119,10,8,'#afb4b2']
  ]){
   shell(i,color,iron)
   const {b,face,rollup,window}=frame(x,z,a)
   b(0,H-.58,.24,W,.62,1.05,i%2?iron:'#6a3936')
   for(let j=0;j<N;j++){
    const v=(j-(N-1)*.5)*W/N
    b(v+W/N*.48,H*.48,.18,.42,H*.96,.46,stone)
    if(j===0)window(v,1.97,.18,6.39,3.46)
    else if((j+i)%3===0)rollup(v,.19,4.78,4.37)
    else{
     face(v,3.11,.19,6.23,1.94,glass,grid)
     b(v,4.18,.49,6.65,.23,1.47,steel)
    }
    if(j%3===2)district.rooftops.unit(x+v*cos(a)+5*sin(a),H,z+v*sin(a)-5*cos(a),a,1.14)
   }
  }

  // Former News-Leader printing plant, since converted to self storage.
  {
   shell(2157,'#e8e9e4',red,8.36)
   const {b,window,label}=frame(-72.65,-676.62,PI+.006)
   b(0,4.16,-1.46,31.24,8.32,2.86,'#e8e9e4')
   for(let j=-2;j<=2;j++){
    const x=j*5.94
    if(j<0)window(x,2.75,.34,5.63,4.42,grid)
    else{
     b(x,2.13,.4,4.83,4.26,.74,red)
     for(let k=1;k<8;k++)b(x,k*.51,.8,4.82,.048,.09,'#88363e')
    }
   }
   b(0,8.22,.2,31.56,.38,.7,red)
   label('Devon',-9,6.39,.39,7.44,1.98)
   label('Self Storage',2.45,6.39,.39,15.52,1.98)
   const g=frame(-40.3,-667.2,-PI/2)
   g.window(0,2.68,.48,11.3,4.41,grid)
   g.b(0,4.93,1.68,12.42,.31,3.37,red)
   g.label('Self Storage',0,6.32,.68,11.9,1.8)
  }

  // City police HQ. The curved canopy projects out over a curved stone
  // stair. Recess the glazing and carry the masonry bands around the sides.
  {
   const brick='#985b42',{b,face,label,window}=frame(172.85,-762.9,.0146)
   shell(4687,brick,stone,6.12)
   b(0,7.32,-12.54,29.5,5.18,25.12,brick,district.masonry)
   b(0,11.56,-16.91,19.43,4.5,24.42,'#746e68')
   b(0,9.94,-12.48,29.87,.44,25.67,stone)
   b(0,6.13,-8.32,41.26,.31,17.12,stone)
   b(0,1.34,.21,40.73,1.76,.47,'#a9a29b')
   face(0,8.13,.074,18.74,2.86,glass,grid)
   for(let a of [-1,1]){
    for(let x of [11.8,17.32])window(a*x,3.62,.48,2.16,4.13,grid)
    b(a*8.18,3.31,3.18,2.67,5.37,2.57,brick,district.masonry)
    for(let y of [1.68,2.3,3.02])b(a*8.18,y,3.18,2.75,.48,2.68,stone)
    b(a*3.05,3.64,.38,6.11,4.86,.57,ink,grid)
    b(a*.96,2.82,.71,.079,3.19,.16,milk)
   }
   for(let j=-5;j<=5;j++){
    const t=j*.0995,a=sin(t),c=cos(t)
    b(21.91*a,6.29,21.91*c-16.96,2.45,1.74,3.64,stone,0,-t)
    b(23.66*a,5.54,23.66*c-16.96,2.48,.18,.52,'#8f8c87',0,-t)
   }
   b(0,6.19,1.39,21.44,1.47,3.13,stone)
   label('Springfield Police Department',0,6.36,6.95,15.32,1.36)
   for(let j=0;j<7;j++)b(0,(j+1)*.092,4.95-j*.45,22.19,(j+1)*.184,9.51-j*.79,'#b5b1a9')
   for(const x of [-11.25,11.25])b(x,.94,4.78,.9,1.88,9.49,stone)
  }

  // Drury, brick science center and curved architecture studio.
  {
   const {b,face,label,window}=frame(504.55,-715.75,.027)
   shell(2202,'#914c38',stone)
   for(let y of [1.37,4.43,8.67,12.47])b(0,y,.16,28.88,.31,.48,stone)
   b(2.8,6.56,1.13,10.41,13.12,2.38,iron,grid)
   for(let a of [-1,1]){
    b(a*13.27,6.61,.16,.64,13.22,.72,stone)
    for(let i=0;i<3;i++)for(let y of [2.74,6.53,10.58]){
     const x=a*(5.28+i*3.05)
     face(x,y,.11,1.73,2.51,glass,grid)
     b(x,y+1.21,.14,2.15,.26,.37,stone)
    }
   }
   window(2.8,2.07,2.38,5.94,3.97)
   label('Mercy Science Center',2.8,5.42,2.67,12.53,1.57)
   shell(2205,'#ded8c5',stone)
   const f=frame(613,-715,.01)
   for(let j=-5;j<=5;j++){
    const t=.23*j,x=7.38*sin(t),z=-1.31+7.38*cos(t)
    for(let y of [2.38,7.55])f.b(x,y,z,1.78,3.83,.5,glass,grid,-t)
    for(let y of [.48,5.13,10.31])f.b(x,y,z,1.95,1.21,.91,stone,0,-t)
   }
   for(let a of [-1,1])f.window(a*10.27,7.29,.29,5.51,4.12,grid)
   f.b(0,1.21,8,10.29,2.42,.72,ink)
   f.label('Hammons School of Architecture',0,1.34,8.41,9.88,1.71)
  }

  // Ozarks Tech student union. A steel and glass upper volume cantilevers
  // over the brick wall and sheltered walkway.
  {
   const graphite='#444d55',pewter='#b8c2c9'
   shell(5,'#97523d',pewter,13.47)
   const {b,face,label}=frame(1035.05,-741.85,.013)
   b(0,9.23,.51,84.13,8.47,1.38,pewter)
   b(0,7.16,2.11,84.19,5.64,4.97,graphite)
   for(let i=-9;i<10;i++){
    const x=i*4.16
    face(x,11.29,1.26,2.42,2.55,glass,grid)
    b(x,7.13,4.66,.083,5.58,.126,'#303a45')
    if(i%2===0)b(x,2.25,3.9,.48,4.5,.52,stone)
    if(i>=1)face(x,2.07,.16,4.08,4.01,'#9ebbd0',grid)
   }
   b(18.26,8.25,4.67,29.15,7.75,.95,'#a4cded',grid)
   for(let i=-4;i<=4;i++)b(18.26+3.43*i,8.25,5.23,.15,7.8,.18,graphite)
   label('Ozarks Tech',-4.64,7.98,4.83,11.24,1.95)
   label('Michael L. Parson Student Union',-11.45,5.89,4.83,24.87,1.52)
   b(0,.04,8.46,84.11,0,16.67,'#c8c4ba')
   b(38,.044,21.77,27.08,0,10.54,'#beb6a2')
   // 65-foot Breeding Clock Tower. Three facets turn toward the street,
   // east and west, with darker diagonal folds in each metal surface.
   const X=1087,Z=-724,h=19.81
   box(X,.39,Z,7.29,.78,7.29,'#8d493d')
   box(X,.84,Z,7.55,.15,7.55,stone)
   for(let i=0;i<3;i++){
    const A=i*PI*2/3,c=cos(A),s=sin(A),x=X-s*1.24,z=Z+c*1.24
    const f=frame(x,z,A),p=f.point,r=1.24*Math.sqrt(3)
    const tri=(a,b,d,col)=>quad(batch(x,z),[...a,...b,...d,...d],[-s,0,c],col)
    const U=p(-r,.89,0),V=p(r,.89,0),W=p(r,h,0),Q=p(-r,h,0),F=p(0,6.5,0)
    tri(U,V,F,iron);tri(U,F,Q,'#788290');tri(F,V,W,'#c7caca');tri(Q,F,W,'#abb2b8')
    f.bar(-r,.9,.036,-r,h,.036,.092,graphite)
    // Use local face geometry to keep the clock vertical on every side.
    for(let j=0;j<24;j++){
     const u=j*PI/12,v=u+PI/12
     const t=(r,a,e)=>p(r*sin(a),16.75+r*cos(a),e)
     tri(t(1.49,v,.16),t(1.49,u,.16),p(0,16.75,.16),milk)
     f.bar(1.51*sin(u),16.75+1.51*cos(u),.18,1.51*sin(v),16.75+1.51*cos(v),.18,.113,graphite)
     if(j%2===0)f.bar(1.33*sin(u),16.75+1.33*cos(u),.204,1.14*sin(u),16.75+1.14*cos(u),.204,.088,graphite)
    }
    f.bar(0,16.75,.212,-.59,17.09,.212,.128,ink)
    f.bar(0,16.75,.212,.97,17.31,.212,.105,ink)
   }
  }

  {
   // Northeast corner of National. Low banking hall and north drive-up canopy.
   shell(2095,'#d5ac79',navy)
   const {b,bar,window,label}=frame(1513.1,-719.5,9.45*D)
   for(let j of [-1,1]){
    window(j*3.2,1.77,.18,4.24,3.16,grid)
    b(j*4.15,1.79,3.09,.44,3.58,.44,milk)
    bar(j*5.7,6.15,-.74,0,7.59,-.74,.3,stone,3.01)
   }
   b(0,5.96,-1,8.49,1.92,2.13,'#d5ac79')
   b(0,3.75,1.67,9.23,.56,4.49,navy)
   label('Arvest',0,5.02,.57,8.15,1.66)
   const g=frame(1505.1,-733,-80*D)
   g.window(0,1.98,.64,9.27,3.26,grid)
   g.label('Arvest',0,4.81,.63,8.73,1.51)
  }
  {
   // South side of the 1600 block, equipment yard and rental counter.
   shell(25310,'#b9b3a5','#167243')
   const {b,window,label,rollup}=frame(2395,-590.6,181.3*D)
   for(let i=0;i<3;i++)rollup(12.22-i*6.46,.14,4.72,4.06)
   window(-8.25,1.79,.13,11.08,3.19)
   b(-8.34,3.72,1,13.23,.33,2.78,'#186a3b')
   label('Sunbelt Rentals',-8.37,4.91,.47,12.83,1.71)
   for(let j=0;j<5;j++){
    const x=2367-j*5.4,z=-597.8+(j%2)*2
    if(!clearRoad(x,z,4.08))continue
    const {b,bar}=frame(x,z,PI+.47)
    const paint=j%2?'#f08622':'#7dac28',h=1.74+(j%3)*.61
    b(0,.66,0,3.64,.94,1.57,paint)
    for(let k of [-1,1])for(let s of [-1,1]){
     shape(x+k*1.19*cos(.47)-.82*s*sin(.47),.43,z+k*1.19*sin(.47)+.82*s*cos(.47),dial,.446,.23,.446,ink,PI/2,0,.47)
     bar(1.44*k,1.06,s*.55,-1.44*k,h,s*.55,.13,steel)
     b(1.58*k,h+.58,.74*s,.082,1.12,.082,paint)
    }
    b(0,h,0,3.57,.23,1.72,paint)
    for(let k of [-1,1]){
     b(0,h+1.12,.74*k,3.29,.1,.1,paint)
     b(k*1.58,h+1.12,0,.1,.1,1.54,paint)
    }
   }
  }
  beam.dispose();dial.dispose()
 }
 return {parcels,signs,build}
})()
