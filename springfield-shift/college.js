// Campus landmarks. Local +z points out of the facade, +x to the viewer's right.
// Metric positions follow the same survey origin as BLOCKS and CIVIC.
function College({registerPane,crown,fountainWater,box,shop,quad,batch,sign,post,plane,shape,tile,ink,grid,slab,clearRoad}){
 const pi=Math.PI,degree=pi/180
 const stone='#cec5b3',cream='#f4ebd8',metal='#606a72',black='#272b33',crimson='#6b1531',white='#fff',glass='#bfd6df'
 // One 256 x 256 atlas cell, eight full-width name strips. Glyphs stay the same
 // horizontal resolution as standard shop signs without stretching the sheet.
 const strip=tile(q=>{
  const names=[
   ['MISSOURI STATE',crimson],['DAVIS-HARRINGTON WELCOME CENTER','#dedbd3','#312d2d'],
   ['GREAT SOUTHERN BANK ARENA','#45515e'],['BEARS',crimson],
   ['PLASTER STADIUM',crimson],['DRURY','#af1829'],
   ["O'REILLY FAMILY EVENT CENTER",'#af1829'],['OZARKS TECH','#153658']
  ]
  q.font='bold 24px sans-serif';q.textAlign='center';q.textBaseline='middle'
  names.forEach(([label,bg,fg],i)=>{
   const y=i*32
   ink(bg,0,y,256,32)
   q.fillStyle=fg||white
   if(i===2){
    q.fillText('GREAT SOUTHERN BANK',103,y+17,155)
    q.fillStyle='#ffb744';q.fillText('ARENA',217,y+17,62)
    q.beginPath();q.arc(14,y+16,7,0,2*pi);q.fill()
   }else q.fillText(label,128,y+17,239)
  })
 })
 const [university,welcome,arena,word,sports,name,event,tech]=Array.from({length:8},(_,row)=>({row}))
 function subUV(buffer,offset,slice){
  const v=1-((strip>>4)+(slice.row+.93)/8)/16
  buffer.u[offset+1]=buffer.u[offset+3]=v
  buffer.u[offset+5]=buffer.u[offset+7]=v+.86/128
 }
 const frame=(X,Z,A=0)=>{
  const c=Math.cos(A),s=Math.sin(A),p=(x,y,z)=>[X+x*c-z*s,y,Z+x*s+z*c]
  const b=(x,y,z,w,h,d,col,f=0,r=0,t=0,a=0)=>{
   const [u,,v]=p(x,y,z),front=typeof f==='object',top=typeof t==='object'
   const bin=(front||top)&&batch(u,v),start=bin&&bin.u.length
   box(u,y,v,w,h,d,col,A+a,front?strip:f,r,top?strip:t)
   if(front)subUV(bin,start,f)
   if(top)subUV(bin,bin.u.length-8,t)
  }
  const pole=(x,y,z,r,h,col)=>post(...p(x,y,z),r,h,col)
  const face=(x,y,z,w,h,t,col=white)=>{
   const [u,,v]=p(x,y,z)
   const q=batch(u,v),slice=typeof t==='object'
   quad(q,[...p(x-w/2,y-h/2,z),...p(x+w/2,y-h/2,z),...p(x+w/2,y+h/2,z),...p(x-w/2,y+h/2,z)],[-s,0,c],col,slice?strip:t)
   if(slice)subUV(q,q.u.length-8,t)
  }
  return {b,p,pole,face}
 }
 // A sculptural bear assembled in local space, with forward shoulders and lowered muzzle.
 const bronze=new THREE.SphereGeometry(1,9,6)
 function bear(x,z,size,col){
  const foot=.36
  box(x,.18,z,size*3.65,foot,size*1.94,'#a89f90')
  const part=(u,y,v,w,h,d,t=0,c=col)=>shape(x+u*size,foot+y*size,z+v*size,bronze,w*size,h*size,d*size,c,0,0,t)
  part(-.2,1,0,.99,.59,.52)
  part(-.78,.97,0,.53,.61,.52)
  part(.49,1.17,0,.58,.68,.57)
  part(.99,1.15,0,.48,.44,.42,-.28)
  part(1.32,.98,0,.37,.24,.28,-.29)
  part(1.62,.97,0,.1,.112,.202,0,black)
  for(const j of [-1,1]){
   part(.9,1.50,j*.27,.112,.148,.096)
   part(1.26,1.23,j*.30,.043,.042,.055,0,black)
   for(const i of [-1,1]){
    const a=.77*i-.08+.15*j*i
    part(a,.57,j*.30,.23,.57,.21,.12*j)
    part(a+.10,.105,j*.30,.293,.116,.19)
   }
  }
 }
 // Davis-Harrington Welcome Center, glass curtain wall, perforated white rainscreen
 // and a sharply angled prow beside National and Bear Boulevard.
 {
  const {b,face,pole}=frame(1388.6,905,-89*degree)
  const screen=tile(()=>{
   ink('#efeee7',0,0,256,256)
   for(let j=0;j<32;j++)for(let i=0;i<28;i++){
    const r=(Math.sin(i*.49+j*.2)+Math.sin(j*.53)+2)*.99
    ink('#969b9b',i*9+4-r*.5,j*8+4-r*.5,r+1,r+1)
   }
   for(let k=1;k<4;k++)ink('#bcbfc0',k*64-1,0,1.4,256)
  })
  b(-1.6,3.94,-.7,44.7,7.88,16.4,glass,grid,grid)
  b(-26.85,4,-.15,7,8,11.6,stone)
  b(-12,5.94,5,21,3.79,5.9,'#f6f1e9')
  b(-13,6.09,8,12.7,1.99,.1,glass,grid)
  // The recessed horizontal clerestory sits behind the rainscreen edge.
  for(let i=-3;i<=3;i++)b(-13+i*2.084,6.09,8.117,.078,2.029,.154,metal)
  for(const y of [5.073,7.108])b(-13,y,8.123,12.949,.113,.303,'#a4acaf')
  b(-3.23,3.056,7.663,37.16,.092,.169,'#a5b0b0')
  b(-3.23,.235,7.686,37.16,.411,.238,metal)
  for(let u=-21;u<=21;u+=2.1)b(u,2.35,7.56,.092,4.61,.19,'#c7caca')
  for(let i=0;i<3;i++)b(3.7+7.1*i,6.01,8.42,7.095,3.99,1.8,white,screen)
  b(-.42,8.08,.1,45.5,.21,18.74,metal)
  b(19,1.67,7.7,5.2,3.34,.24,white,shop)
  b(18.35,3.54,7.99,9,.57,1.27,stone)
  // Recessed soffit and metal sunshade fins on the Bear Boulevard return.
  for(let k=0;k<=10;k++)b(.28+2.08*k,6.08,9.38,.094,3.79,.41,metal)
  for(let k=-3;k<=3;k++)b(18.8+k*1.08,2.02,7.99,.091,3.11,.26,metal)
  for(let k of [-1,1])pole(18.8+k*3.96,1.74,8.46,.107,3.47,metal)
  // Northern end follows the diagonal mapped corner.
  // Follow the glass prow's actual bearing, including the projecting drip.
  const prow=(u,y,v,w,h,d,col)=>b(27.75+(u+v)*Math.SQRT1_2,y,-.26+(v-u)*Math.SQRT1_2,w,h,d,col,0,0,0,-pi/4)
  for(let k=-5;k<=5;k++)prow(k*2.185,2.002,.303,.096,3.954,.162,metal)
  for(const y of [.18,2.904])prow(0,y,.32,22.31,.116,.194,metal)
  prow(0,3.981,.562,22.56,.132,.277,'#a4acaf')
  b(27.75,3.92,-.26,22.36,7.81,.46,glass,grid,grid,0,-pi/4)
  b(27.75,6.01,-.09,23.41,4.03,.89,white,screen,0,0,-pi/4)
  b(27.75,3.93,-8.43,16.35,7.86,.39,glass,grid,grid)
  const roof=[1380,8.04,869,1380,8.04,883,1398,8.04,883,1380,8.04,869]
  quad(batch(1388,881),roof,[0,1,0],metal)
  b(28.7,.022,3,12.2,0,16,'#c6bbb0')
  b(15.4,.02,12.97,20,0,7.1,'#c6bbb0')
  b(16.35,.67,16.6,16,1.35,.55,black)
  face(16.35,.73,16.91,15.76,.95,welcome)
  b(-7,.54,14,20,1.06,1.12,stone)
  face(-7,.61,14.58,11,.89,university)
  for(let i=0;i<3;i++)pole(-16+2.6*i,5.32,14,.075,10.64,metal)
  for(let i=0;i<3;i++)b(-15.1+2.6*i,9.59,14,1.75,.97,.06,i===1?cream:crimson)
  bear(1401.5,878,1.22,'#7c1936')
 }
 // Carrington Hall. East portico and deep west return at the head of the quad.
 {
  const {b,p,pole,face}=frame(1207.45,1144.17,-89*degree)
  const pane=tile(()=>{
   ink('#6c645b',0,0,256,256)
   ink('#e9e1d2',8,4,240,245)
   for(let col=0;col<2;col++)for(let row=0;row<3;row++){
    ink(row===0?'#52697a':'#303b46',19+115*col,16+76*row,102,68)
    ink('#dad9d0',67+115*col,16+76*row,5,68)
   }
   ink('#b0a392',0,245,256,11)
  })
  registerPane?.(pane)
  b(0,7.32,0,69.96,14.64,30.94,stone)
  b(0,6.98,-20.53,24,13.96,11,stone)
  b(0,14.61,0,70.7,.51,31.52,cream)
  for(const j of [-1,1]){
   b(j*28.97,7.42,16.77,12.18,14.84,4.7,stone)
   b(j*28.97,14.82,16.77,12.57,.6,5.37,cream)
   for(let k=0;k<8;k++){
    const outer=k>=5,u=j*(outer?25.35+(k-5)*3.53:9.32+k*2.88),z=outer?19.17:15.49
    for(let r=0;r<3;r++){
      face(u,2.45+4.42*r,z,1.91,3.13,pane)
      b(u,.864+4.42*r,z+.127,2.22,.172,.451,cream)
      b(u,4.067+4.42*r,z+.092,2.13,.195,.261,'#e7dcc7')
    }
   }
   for(let y of [.47,4.51,13.58]){
    b(j*28.97,y,19.14,12.49,.37,.48,cream)
    b(j*15.25,y,15.54,15.49,.37,.55,cream)
   }
   const side=frame(1207.45-j*.61,1144.17+j*34.99,j===1?degree:pi+degree)
   for(let i=-3;i<=3;i++)for(let r=0;r<3;r++)side.face(i*4.1,2.45+4.42*r,.04,1.97,3.12,pane)
  }
  for(let i=0;i<8;i++)b(0,.085+i*.085,21.83-i*.32,15.14,.17+i*.17,.334,'#b2a698')
  b(0,.72,17.41,15,1.44,4.05,stone)
  for(let j=-1;j<=1;j++){
   face(j*4.31,2.92,15.56,3.53,3,shop)
   b(j*4.31,9,17.22,2.19,6.79,.12,crimson)
   face(j*4.31,11,17.3,2.19,.63,university)
   b(j*4.31,5.97,17.30,2,.16,.056,cream)
  }
  for(let x of [-6.48,-2.16,2.16,6.48]){
   pole(x,7.6,18.27,.654,11.87,cream)
   for(let y of [1.68,13.33])b(x,y,18.27,1.72,.71,1.72,stone)
   pole(x,12.81,18.27,.81,.39,cream)
  }
  b(0,14.2,17.45,15.16,1.22,4.23,cream)
  face(0,14.23,19.60,13.97,.95,university)
  quad(batch(1227,1144),[...p(-7.85,14.83,19.66),...p(7.85,14.83,19.66),...p(0,18.16,19.66),...p(0,18.16,19.66)],[1,0,.017],stone)
  for(let j of [-1,1])shape(...p(j*3.94,16.54,17.73),slab,8.8,.48,4.55,cream,0,89*degree,-.401*j)
  pole(0,21.31,16,.082,6.92,metal)
  b(1.49,23.7,16,3,1.67,.068,crimson)
  b(0,.02,29,14,0,14.3,'#c5bba8')
 }
 // Great Southern Bank Arena, curved east lobby, exposed silver barrel roof.
 {
  const {b,face}=frame(799,760)
  b(0,9.1,0,89.35,18.2,91,stone)
  for(let y of [.51,3.2,7.72,13.53,17.73])b(0,y,0,89.85,.24,91.54,'#b2aea6')
  // East return consists of short tangent glass bays, capped with a continuous roof.
  for(let i=-4;i<=4;i++){
   const a=i*.198,X=803.39+63.78*Math.cos(a),Z=762.73+63.78*Math.sin(a)
   const bay=frame(X,Z,a-pi/2)
   bay.b(0,9.05,-11.07,12.91,18.11,22.24,glass,grid)
   bay.b(0,3,-.53,12.91,6.01,1.48,Math.abs(i)<2?white:stone,Math.abs(i)<2?shop:0)
   bay.b(0,18.07,.17,13.13,.62,3.95,metal)
   for(let j=-1;j<=1;j++)bay.b(j*4.23,11.81,.15,.33,11.91,.32,cream)
   for(let y of [6.09,9.43,13.24,16.88])bay.b(0,y,.19,12.8,.129,.245,metal)
   if(Math.abs(i)<2){
    for(let k=-3;k<=3;k++){
     bay.b(k*1.811,2.543,.282,.107,4.996,.163,metal)
     if(Math.abs(k)<3)bay.b(k*1.811,4.984,2.876,.719,.105,.18,'#ffe9b5')
    }
    for(const y of [.169,2.717])bay.b(0,y,.298,12.694,.144,.206,metal)
    bay.b(0,5.215,3.354,12.69,.111,.129,'#bfc5c7')
    bay.b(0,5.21,1.54,12.78,.33,3.56,metal)
    for(let k of [-1,1])bay.pole(k*5.5,2.53,2.79,.168,5.06,cream)
   }
   if(i===0||i===-3)bay.face(0,7.88,.36,12.86,1.92,arena)
  }
  b(0,9.7,45.62,42,17.4,.61,glass,grid)
  for(let j=-6;j<=6;j++)b(j*3.4,12.1,46,.39,12.09,.48,cream)
  b(0,2.44,45.98,31.73,4.88,.71,white,shop)
  for(let i=-8;i<=8;i++)b(i*1.93,2.428,46.414,.11,4.821,.189,metal)
  for(const y of [.192,2.772,4.641])b(0,y,46.466,31.71,.134,.163,metal)
  for(let i=-4;i<=4;i++)b(i*3.764,4.791,48.314,.882,.154,.276,'#fff2ce')
  b(0,5.16,47.12,36,.6,4.04,metal)
  face(0,6.71,46.44,30,2.51,arena)
  b(0,18.24,0,91.44,.7,93.62,metal)
  for(let i=-10;i<=10;i++){
   const x=i*4.27,h=8.14*(1-(x/46)**2)
   b(x,18.4+h/2,0,4.28,h,90.94,'#c1c4c5')
   shape(799+x,18.4+h,760,slab,4.57,.39,91.59,'#d2d4d3',0,0,Math.atan(-.0077*x))
  }
  face(10.73,21.56,45.84,24.08,2.39,arena)
  bear(800,813.3,1.32,'#493a34')
 }
 // Plaster Stadium. Keep the CIVIC goalposts and share the exact pitch bearing.
 {
  const {b,pole}=frame(1096.1,1250.8,.8*degree)
  const a=113.1*.468,step=a/6
  for(let i=-6;i<6;i++)b(0,.028,(i+.5)*step,48.3,0,step,i===-6||i===5?crimson:i%2?'#4f874d':'#598c4d')
  for(let i=-5;i<=5;i++){
   b(0,.047,i*step,48.32,0,.19,cream)
   for(let j of [-1,1])for(let k=1;k<10&&i<5;k++)b(j*5.6,.047,(i+k*.1)*step,.61,0,.1,cream)
  }
  for(let j of [-1,1]){
   b(0,.052,j*5.5*step,28,0,7,white,0,0,j===1?word:university,j===1?0:pi)
   b(j*24.37,.039,0,.45,0,106,cream)
   b(0,.043,j*a,49.2,0,.36,cream)
  }
  b(0,.056,0,12,0,6.95,white,0,0,word,pi/2)
  for(const j of [-1,1]){
   const west=j===-1,tiers=west?15:10,length=west?132:105,front=west?36:37,run=west?2.49:2.04,rise=west?1.17:.98
   const height=1.51+rise*tiers,back=front+tiers*run
   for(let i=0;i<tiers;i++){
    const x=j*(front+(i+.5)*run),y=1.51+i*rise
    b(x,y*.5,0,run+.01,y,length,'#b4b0aa')
    b(x,y+.11,0,run*.84,.21,length-.68,i<4||!west?'#82484e':'#ad9d95')
   }
   for(let k=-4;k<=4;k++){
    const z=k*length*.107
    shape(1096.1+j*(front+tiers*run*.5)-z*.014,1.73+(tiers-1)*rise*.5,1250.8+z+.014*j*(front+tiers*run*.5),slab,Math.hypot(run,rise)*tiers,.24,1.45,cream,0,-.8*degree,j*Math.atan2(rise,run))
    b(j*back,height*.48,z,1.42,height,.98,cream)
    b(j*(back+.25),height*.44,z+length*.045,.61,height*.77,length*.077,'#515154')
   }
   b(j*back,height,0,1.77,.62,length,cream)
   for(let k of [-1,1]){
    const z=k*(length*.392)
    pole(j*(back+.93),16,z,.32,32,metal)
    b(j*(back+.93),32,z,.91,3.53,10.85,black)
    for(let n=-4;n<=4;n++)b(j*(back+.93)-j*.51,32,z+n*1.16,.21,2.92,.91,'#faf1ce')
   }
  }
  b(-72,21,0,10.91,5.12,36,cream)
  b(-66.47,21.03,0,.33,3.78,35.89,glass,grid,grid)
  b(-72,23.7,0,12.33,.5,37,metal)
  b(-65,18.85,0,1.34,2.17,92,crimson)
  b(-64.29,18.85,0,56,2.11,.18,white,university,0,0,-pi/2)
  for(let i=-7;i<=7;i++)b(-66.2,21.13,i*2.42,.22,3.8,.14,metal)
  for(let i=-5;i<=5;i++){
   b(-72,24.72,i*3.58,11.57,.128,.186,'#a2acaf')
   b(-65.73,24.41,i*3.58,.092,.88,.09,metal)
  }
  b(-65.73,24.85,0,.099,.093,35.92,metal)
  // Grand Street elevation and south end-zone board (42 x 23 foot screen).
  for(let i of [-1,1])pole(i*4.91,6.53,68,.58,13.06,metal)
  b(0,9.3,68,13.53,7.72,1.25,black)
  b(0,9.3,67.29,12.8,7.01,.19,white,word,0,0,pi)
  b(0,9.3,68.72,13.26,3.07,.26,white,university)
  b(-54.8,2.11,66.54,37.48,4.22,1.43,stone)
  b(-54.8,2.6,67.33,27.3,2.28,.28,white,sports)
  for(let i=0;i<13;i++){
   b(-33+5.64*i,1.42,71,1.14,2.84,1.13,stone)
   b(-33+5.64*i,2.81,71,1.36,.19,1.36,cream)
   if(i<12){
    for(let y of [.34,1.94])b(-30.18+5.64*i,y,71,4.58,.082,.084,black)
    for(let k=0;k<8;k++)b(-32.11+5.64*i+k*.55,1.14,71,.055,2.26,.055,black)
   }
  }
 }
 // Drury. Brick gymnasium, south lobby steps and the illuminated corner tower.
 {
  DruryDetails(shape)
  const {b,face}=frame(664.45,-1055,.031)
  const brick='#984e38'
  b(0,5.8,-3,69.74,11.6,61.58,brick)
  b(0,12.17,-2.94,61.5,1.27,56.47,'#ddd8c8')
  b(-4,4.32,30,60,8.64,12,brick)
  b(-4,4.75,36.08,57.17,5.34,.33,glass,grid)
  // Drury's outer bays share the piers and suspended entrance of the
  // Blender model. Leave the center clear for its existing door hardware.
  for(const side of [-1,1]){
   const u=-4+side*18.682
   for(const y of [2.129,4.917,7.375])b(u,y,36.329,20.11,.124,.183,metal)
   b(u,2.022,36.293,20.21,.146,.424,cream)
   for(let k=5;k<=13;k++)if(k%4)b(-4+side*k*2.0825,4.771,36.296,.084,5.245,.137,'#879399')
  }
  b(-4,8.68,30,61,.34,13,cream)
  for(let j=-3;j<=3;j++)b(-4+j*8.33,4.07,36.25,.88,8.14,.92,brick)
  b(-4,3.93,36.51,14.8,3.65,.51,white,shop)
  b(-4,6.01,37.51,16,.32,4.65,cream)
  b(-4,8.59,35.5,15.4,5.63,1.83,brick)
  face(-4,9.19,36.44,11.32,3.95,grid)
  for(let j=0;j<9;j++)b(-4,.119*(j+1),43.2-.69*j,16.1,.238*(j+1),.706,stone)
  b(23,8.27,34,5.44,16.54,5.73,brick)
  b(23,16.58,34,5.78,.21,6.1,cream)
  b(23,10.22,36.91,2.32,8.77,.12,'#fff3c2')
  b(25.77,10.22,34,.12,8.77,2.31,'#fff3c2')
  for(let i=-3;i<=3;i++){
   b(23,10.25+i*1.18,37.01,2.63,.091,.22,metal)
   b(25.84,10.25+i*1.18,34,.22,.091,2.65,metal)
  }
  for(let j of [-1,1]){
   b(23+j*1.31,10.22,37.01,.24,9.02,.26,cream)
   b(25.84,10.22,34+j*1.31,.26,9.02,.24,cream)
   for(let i=0;i<9;i++)b(-4+j*6.55,.897+.238*i,43.2-.69*i,.071,1.45,.083,metal)
   shape(...frame(664.45,-1055,.031).p(-4+j*6.55,2.55,40.44),slab,.081,.08,6.04,metal,.332,-.031,0)
  }
  face(23,15.47,36.94,5.19,1.14,name)
  b(25.78,15.47,34,5.13,1.14,.12,white,name,0,0,-pi/2)
  face(-4,7.17,36.49,17.32,1.62,event)
  for(let k=-3;k<=3;k++)b(34.95,3.21,k*7,6.6,5.11,.31,white,shop,0,0,-pi/2)
  b(35,6.03,0,3,.34,54,cream)
 }
 // Ozarks Tech, Robert W. Plaster Center for Advanced Manufacturing.
 {
  const {b,face}=frame(1340,-748,.014)
  b(0,5.55,0,162.03,11.1,44.1,'#bbb7aa')
  b(-13,5.56,-25,36,11.12,12,'#c5c4bc')
  b(0,2.11,22.1,161.9,4.22,.41,'#975448')
  for(let k=-8;k<=8;k++){
   const x=9.27*k
   b(x,7.74,22.74,9.24,6.83,1.92,k%3?'#e0dfd8':'#c3c6c6')
   b(x+4.61,7.74,23.74,.093,6.86,.18,metal)
   if(k%3){
    b(x+1.64,7.13,23.82,2.14,5.53,.27,glass,grid)
    for(const side of [-1,1])b(x+1.64+side*1.081,7.13,23.931,.088,5.612,.413,metal)
    b(x+1.64,7.887,24.014,2.137,.102,.155,metal)
    b(x+1.64,9.938,23.987,2.336,.147,.629,'#aeaeaa')
   }
   if(k%4)b(x,2.14,22.4,7.86,3.45,.23,white,shop)
  }
  for(let j of [-1,1]){
   b(j*27.8,7.18,23.19,10.65,9.65,4.13,metal)
   face(j*27.8,7.18,25.29,10.12,9.13,grid)
   for(let k=-2;k<=2;k++){
     b(j*27.8+k*2.23,7.18,25.45,.13,9.29,.36,'#98a5aa')
     b(j*27.8,7.18+k*1.91,25.54,10.17,.14,.37,metal)
   }
  }
  b(0,4.35,23.69,13.45,8.7,.95,black)
  b(0,4.03,24.31,12.73,7.85,.37,glass,grid)
  b(0,1.91,24.59,7.6,3.82,.21,white,shop)
  for(let k=-3;k<=3;k++)b(k*1.234,1.885,24.748,.074,3.767,.163,metal)
  b(0,2.653,24.791,7.61,.112,.128,metal)
  b(0,4.28,25.31,14,.33,4,cream)
  b(-11.1,5.82,24.24,17.2,2.52,.54,white,tech)
  for(let j=-2;j<=2;j++)b(81.06,4.18,7.63*j,6.66,7.92,.41,glass,grid,0,0,-pi/2)
 }
 // Detail families share the city buffers and texture atlas.
 const foliage=new THREE.IcosahedronGeometry(1),paving='#d4c9b8'
 const vent=tile(q=>{
  ink('#cfd0c9',0,0,256,256)
  for(let x of [66,190])for(let y of [66,190]){
   for(let r of [54,43,32,21,10]){
    q.fillStyle=r===54?'#373e40':'#606669';q.beginPath();q.arc(x,y,r,0,pi*2);q.fill()
    q.strokeStyle='#323738';q.lineWidth=5;q.stroke()
   }
  }
 })
 function roof(b,x,y,z,w,d,n){
  for(const s of [-1,1]){
   b(x+w*.5*s,y+.27,z,.35,.54,d,metal)
   b(x,y+.27,z+d*.5*s,w,.54,.35,metal)
  }
  for(let i=1;i<w/5;i++)b(x-w/2+5*i,y+.028,z,.087,0,d,'#848782')
  for(let j=0;j<n;j++){
   const u=x+(j-(n-1)/2)*7.4,v=z-d*.25
   b(u,y+.19,v,5.72,.38,5.72,metal)
   b(u,y+.91,v,4.67,1.3,4.67,white,0,0,vent)
   b(u,y+.51,v+3.61,1.35,.96,3.18,'#c0c3c6')
   for(let s of [-1,1]){
    for(let k=0;k<3;k++)b(u,y+.62+k*.31,v+s*2.36,4.34,.16,.084,'#525d62')
    b(u,y+1.01,v+3.63+s*.94,1.43,.1,.12,metal)
   }
  }
 }
 function bed(f,x,z,w){
  const {b,p}=f,[a,,c]=p(x,0,z)
  if(!clearRoad(a,c,1.2))return
  b(x,.17,z,w,.34,2.9,stone)
  b(x,.35,z,w-.29,.07,2.62,'#694233')
  for(let i=0;i<w-1;i+=1.46){
   const u=x-w*.5+.99+i
   shape(...p(u,.79,z-.34),foliage,1,.85,.89,i%4<2?'#486435':'#6b853e')
   shape(...p(u,.59,z+.75),foliage,.81,.35,.52,i%7<2?'#fff2e6':'#c3304a')
  }
 }
 function promenade(f,x,z,w,d){
  f.b(x,.045,z,w,0,d,paving)
  for(let j of [-1,1])f.b(x+j*(w*.5-.48),.064,z,.49,0,d,'#a7715f')
 }
 const clay=tile(()=>{
  ink('#ae5137',0,0,256,256)
  for(let i=0;i<32;i++){
   ink('#843b2f',8*i,0,2,256);ink('#d17a57',8*i+3,0,2,256)
   ink('#8d4834',0,8*i,256,1)
  }
 })
 function hip(f,x,y,z,w,d,h){
  const {b,p}=f,[X,,Z]=p(x,0,z),bin=batch(X,Z)
  const corner=(i,j)=>p(x+i*w/2,y,z+j*d/2),peak=i=>p(x+i*(w-d)/2,y+h,z)
  const norm=(u,v)=>{const [X,Y,Z]=p(u*h,d/2,v*h),[a,,c]=p(0,0,0),l=Math.hypot(h,d/2);return [(X-a)/l,Y/l,(Z-c)/l]}
  for(const s of [-1,1]){
   quad(bin,[...corner(-s,s),...corner(s,s),...peak(s),...peak(-s)],norm(0,s),white,clay)
   quad(bin,[...corner(s,s),...corner(s,-s),...peak(s),...peak(s)],norm(s,0),white,clay)
  }
  b(x,y+h,z,w-d,.31,.55,'#a5553b')
 }
 // Missouri State quadrangle. Match the long center walk to Carrington's front steps.
 {
  const f=frame(1207.45,1144.17,-89*degree),{b,pole}=f
  hip(f,0,14.87,0,70.8,31.6,5.53)
  hip(f,0,13.96,-20.48,24.5,11.42,2.4)
  promenade(f,0,49,8.4,54)
  pole(0,.113,69,7.5,.18,'#9f7568')
  pole(0,.234,69,6,.16,paving)
  pole(0,.57,69,2,.76,stone)
  pole(0,7,69,.133,13,metal)
  b(2,12.4,69,4.1,2.17,.053,crimson)
  for(let s of [-1,1]){
   hip(f,s*28.97,15.12,16.77,12.75,5.48,1.38)
   bed(f,s*15.4,18.47,13)
   bed(f,s*28.4,22,11)
   b(s*22,.028,32.8,36,0,3.22,paving)
   for(let i=0;i<4;i++){
    const x=s*(3.83+i*5)
    b(x,16.25,-12,1.5,1.81,1.73,cream)
    b(x,17.21,-12,1.83,.28,1.96,metal)
    pole(s*6.23,2.34,26+i*11,.114,4.68,black)
    pole(s*6.23,4.81,26+i*11,.38,.53,'#fff9d9')
   }
  }
 }
 // West Mall. Faceted pools, receding spillways and the open bell cage of
 // the Jane A. Meyer Carillon. Cut the basin corners into a stretched octagon.
 {
  const f=frame(956,1138),{b,pole,p}=f
  b(0,.037,0,47,0,33,paving)
  b(0,.026,1,216,0,6,paving)
  b(160,.027,2,131,0,6,paving)
  b(0,.024,0,6.4,0,77,paving)
  const pool=(w,d,cut,y,h,col)=>{
   const top=h<.1?fountainWater:0
   b(0,y,0,w-cut*2,h,d,col,0,0,top)
   b(0,y-.009,0,w,h,d-cut*2,col,0,0,top)
   for(let i of [-1,1])for(let j of [-1,1]){
    b(i*(w*.5-cut),y-.017,j*(d*.5-cut),cut*1.414,h,cut*1.414,col,0,0,top,pi/4)
   }
  }
  pool(38,21,5,.29,.48,'#887b68')
  pool(37.2,20.2,5,.54,.054,'#79b7bb')
  for(let i=0;i<3;i++){
   pool(19-i*4,13-i*3,3-i*.6,.72+i*.45,.45,cream)
   pool(18-i*4,12-i*3,3-i*.6,.97+i*.45,.067,'#8fcbd0')
  }
  for(let i=-2;i<=2;i++){
   const x=i*6.48,h=i?3.32:7,y=i?1.1:1.98
   pole(x,y-.11,0,1.34,.62,stone)
   pole(x,y+.27,0,1.18,.19,glass)
   for(let j=0;j<6;j++){
    const a=j*pi/3
    shape(...p(x+.47*Math.cos(a),y+.45*h,.47*Math.sin(a)),foliage,.24,.54*h,.24,j%2?'#d8f6f3':'#badfe8')
   }
   pole(x,y+.59*h,0,.22,1.17*h,white)
  }
  for(let s of [-1,1])for(let k of [-1,1])bed(f,s*16,k*13,9.1)
  // Paired oak allees leave the east-west walk and sightline to the library open.
  for(const s of [-1,1])for(const j of [-1,1]){
   for(let k=0;k<5;k++){
    const u=s*(28.6+9.85*k),v=j*(8.28+1.78*Math.cos(k+j))+1
    const [x,,z]=p(u,0,v)
    if(!clearRoad(x,z,3.2))continue
    const r=2.37+.42*Math.sin(u*.37),h=5.14+.88*Math.cos(v)
    pole(u,1.98,v,.215,4.13,'#635143')
    pole(u,.07,v,1.47,.12,'#62432e')
    crown(x,h,z,r,'#597d38',1.13)
    for(let t=0;t<4;t++){
     const a=1.571*t+u
     crown(x+r*.54*Math.cos(a),h+.68*Math.sin(a*2),z+r*.57*Math.sin(a),r*.732,t===2?'#91a64e':'#678932',1.22)
    }
   }
   for(const u of [s*7.7,s*12.4,s*16.4]){
    const v=j*15.66
    for(let k of [-1,1])b(u+k*.98,.32,v,.113,.58,.65,metal)
    for(let k=-2;k<=2;k++)b(u,.59,v+k*.144,2.88,.087,.118,'#97633e')
    for(let k=0;k<3;k++)b(u,.745+.148*k,v+j*.338,2.88,.125,.088,'#815336')
   }
   bed(f,s*14.5,j*20.7,16)
   for(let k=0;k<4;k++){
    const x=s*(23.07+14.07*k),z=1+j*4.29
    pole(x,2.14,z,.083,4.3,black);pole(x,.33,z,.215,.65,black)
    pole(x,4.34,z,.326,.51,cream);pole(x,4.65,z,.371,.12,black)
   }
  }
  // Carillon and Meyer Library colonnade.
  for(let i=0;i<12;i++)b(-65+i*5.5,8.32,33.65,.72,16.64,.75,cream)
  b(-34.8,16.34,33.78,64,1.12,1.96,stone)
  for(let i of [-1,1]){
   b(-31+i*2.86,13.38,29,1.23,26.76,6.8,stone)
   b(-31,13.45,29+i*2.41,4.79,26.9,.62,'#929493')
   for(let j of [-1,1])b(-31+i*2.72,30,29+j*2.72,.5,8,.5,metal)
  }
  for(let j=0;j<3;j++){
   b(-31,26+j*3.18,29,7.27,.38,7.27,metal)
   for(let i=-1;i<=1;i++)pole(-31+i*1.7,27.83+j*3.18,29,.69-j*.15,1.43-j*.15,'#77604b')
  }
  b(-31,35.3,29,7.8,.9,7.8,cream)
  roof(frame(969,1079).b,0,15.4,0,104,48,4)
 }
 // Roof seam ribbons and curved entry. Facets match the arena barrel.
 {
  const f=frame(799,760),{b}=f
  for(let i=-10;i<=10;i++){
   const x=i*4.27,y=18.4+8.14*(1-(x/46)**2)
   b(x,y+.23,0,.22,.11,91.6,'#909a9f')
   if(i%5===0)for(let j of [-1,1]){
    b(x,y+.29,j*29,2.54,.41,9.1,metal)
    b(x,y+.54,j*29,2.23,.12,8.77,glass,0,0,grid)
   }
  }
  promenade(f,0,53,31,13)
  for(let s of [-1,1])bed(f,18*s,50,7.22)
 }
 // Game day markings, sideline benches and production gallery.
 {
  const f=frame(1096.1,1250.8,.8*degree),{b}=f
  const step=113.1*.468/6
  for(let i=1;i<=5;i++){
   const marking=tile(q=>{
    ink(i%2?'#598c4d':'#4f874d',0,0,256,256)
    q.font='bold 212px sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillStyle=white
    q.fillText(i*10,128,142,237)
   })
   for(let s of [-1,1])for(let k of i===5?[1]:[-1,1]){
    b(s*15.9,.077,k*(5-i)*step,3,0,2.37,white,0,0,marking,-s*pi/2)
   }
  }
  for(let s of [-1,1]){
   for(let k of [-1,1]){
    b(s*28,.37,k*12,.88,.74,12,cream)
    b(s*28.43,.87,k*12,.19,.76,12,crimson)
    b(s*31,.6,k*8,1.53,1.2,3.37,metal)
    for(let a of [-1,1])f.pole(s*31,1.62,k*8+a*.81,.46,.85,'#ee742a')
    b(s*27,.09,k*24,4.4,.17,.36,cream)
   }
   b(s*30,.037,0,9,0,46,'#47774d')
   b(s*26,.062,0,.27,0,46,cream)
   b(-72,24.62,s*12,6.7,1.34,6.7,white,0,0,vent)
  }
  roof(b,-72,23.95,0,12.1,36.8,0)
 }
 // Roof service courts and gardens at the main entrances.
 for(const [f,y,z,w,d,n,entry] of [
   [frame(664.45,-1055,.031),12.805,-2.94,61.5,56.47,3,44],
   [frame(1340,-748,.014),11.1,0,161.8,43.9,6,30],
   [frame(1388.6,905,-89*degree),8.185,0,44.6,18.48,2,0]]){
  roof(f.b,0,y,z,w,d,n)
  if(!entry)continue
  promenade(f,entry===44?-4:0,entry,15.3,13)
  for(let s of [-1,1]){
   bed(f,s*18,entry-1.5,10)
   for(let i=0;i<w*.5-11;i+=15){
    const X=s*(i+8),Z=z+d*.2
    f.b(X,y+.28,Z,11,.56,4.07,metal)
    f.b(X,y+.58,Z,10.6,.12,3.75,glass,0,0,grid)
   }
  }
 }
 // Evangel's open brick clock tower overlooks the central quad.
 {
  const f=frame(2566,-1337),{b,pole}=f,brick='#9e513b'
  const clock=tile(q=>{
   ink('#e7dcc6',0,0,256,256)
   q.beginPath();q.arc(128,128,119,0,pi*2);q.fillStyle='#fff8ed';q.fill();q.lineWidth=12;q.strokeStyle='#303237';q.stroke()
   q.fillStyle='#252327';q.textAlign='center';q.textBaseline='middle';q.font='bold 27px serif'
   q.translate(128,128)
   for(let i=0;i<12;i++){q.fillText(['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][i],0,-89);q.rotate(pi/6)}
   q.rotate(-pi/3);q.fillRect(-6,-56,12,64);q.rotate(2*pi/3);q.fillRect(-4,-79,8,86)
  })
  b(0,.031,0,75,0,5,paving);promenade(f,0,0,5.2,118)
  pole(0,.122,0,10.7,.14,'#a86a55')
  pole(0,.254,0,8.26,.13,paving)
  for(let j of [-1,1])for(let k of [-1,1]){
   b(j*2.17,7,k*2.17,1.08,14,1.08,brick)
   for(let y of [1.36,10.1])b(j*2.17,y,k*2.17,1.36,.67,1.36,cream)
   bed(f,10*j,9*k,9.36)
   const yaw=Math.atan2(k,j)
   shape(2566+j*1.46,20.73,-1337+k*1.46,slab,5.96,.23,.21,metal,0,-yaw,-.811)
  }
  // Recessed louver courses and masonry shadow lines beneath the clock.
  for(let i=0;i<4;i++){
   const side=frame(2566,-1337,i*pi/2)
   for(const j of [-1,1]){
    for(let k=0;k<11;k++)side.b(2.17*j,1.82+.71*k,2.711,1.062,.064,.04,'#783b31')
    side.b(2.17*j,11.39,2.3,1.34,.26,1.25,stone)
   }
   for(const y of [11.63,12.61,17.95,18.93])side.b(0,y,2.81,6.17,.21,.43,metal)
   side.b(0,19.27,2.17,4.3,.58,.51,metal)
  }
  for(let y of [12.15,18.45])b(0,y,0,6.49,.64,6.49,cream)
  b(0,15.27,0,5.79,5.93,5.79,brick)
  for(let i=0;i<4;i++)frame(2566,-1337,i*pi/2).face(0,15.27,2.94,4.98,4.98,clock)
  pole(0,24.43,0,.16,3.59,metal);b(0,24.91,0,1.86,.28,.22,metal)
  roof(frame(2629,-1338).b,0,12.9,0,34,39,2)
  roof(frame(2567,-1427).b,0,14.7,0,38,37,2)
 }
 // Darr Agricultural Center. The mapped principal hall has two main roof
 // spans behind the short returns. Keep the wings and exterior walls intact.
 {
  const f=frame(-2647,4190,degree),{b}=f
  for(const [u,z,w,d] of [[12.25,-14,54.5,59],[-32.04,-14.11,33.02,44.6]]){
   const rise=w*.102
   for(const s of [-1,1]){
    shape(...f.p(u+s*w/4,11.4+rise*.5,z),slab,Math.hypot(w/2,rise),.264,d,'#898e8b',0,-degree,-s*Math.atan2(rise,w/2))
    for(let k=-4;k<=4;k++){
     shape(...f.p(u+s*w/4,11.56+rise*.5,z+k*d*.11),slab,Math.hypot(w/2,rise),.103,.14,'#c5cac5',0,-degree,-s*Math.atan2(rise,w/2))
    }
   }
   b(u,11.55+rise,z,.67,.41,d,'#a4a9a6')
   for(const k of [-1,0,1]){
    b(u,11.92+rise,z+k*d*.31,2.01,.96,3.23,metal)
    b(u,12.49+rise,z+k*d*.31,2.34,.19,3.52,cream)
   }
   for(const side of [-1,1]){
    const p=(x,y)=>f.p(x,y,z+side*d*.5)
    quad(batch(-2647,4190),[...p(u-side*w*.5,11.19),...p(u+side*w*.5,11.19),...p(u,11.46+rise),...p(u,11.46+rise)],[0,0,side],'#ab5946')
   }
  }
  for(let j=0;j<4;j++){
   const x=-2579+j*12
   for(let k=0;k<3;k++){
    const z=4177+k*19
    if(!clearRoad(x,z,9))continue
    for(let i=0;i<=4;i++)post(x-5+i*2.5,.78,z,.097,1.56,'#593c2b')
    for(let y of [.49,.93,1.37])box(x,y,z,10,.134,.09,'#775137')
   }
  }
 }
 foliage.dispose()
 bronze.dispose()
}

// Blender-made trim, mullions, lobby hardware and canopy supports.
// Use the same anchors and bearings as the main campus and Chestnut shells.
// The existing city renderer copies vertices into its standard street cells.
function DruryDetails(shape){
 for(const [id,x,z,a] of [
  ['oreilly',664.45,-1055,.031],
  ['mercy',504.55,-715.75,.027],
  ['studio',613,-715,.01]
 ]){
  for(const [finish,n,packed] of druryParts[id]){
   const bytes=Uint8Array.from(atob(packed),v=>v.charCodeAt(0))
   const mesh=new THREE.BufferGeometry()
   mesh.setAttribute('position',new THREE.BufferAttribute(Float32Array.from(new Int16Array(bytes.buffer,0,3*n),v=>v*.002),3))
   mesh.setIndex(new THREE.BufferAttribute(new Uint16Array(bytes.buffer,n*6),1))
   const flat=mesh.toNonIndexed()
   flat.computeVertexNormals()
   shape(x,0,z,flat,1,1,1,finish,0,-a,0)
   flat.dispose();mesh.dispose()
  }
 }
}
// BEGIN drury-panels
const druryParts={"oreilly":[["#485257",340,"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DgAeDNBN8v8eDNBN5f8LDMNN8v/4C7ZNuf/jD0JHRwDjD0JHRwDjD7JHuf/jD7JHuf+EELJHRwCEELJHRwCEEEJHuf+EEEJHRAYpC3dHeAYpC3dHeAYpC9xNRAYpC9xNRAZ8C9xNeAZ8C9xNeAZ8C3dHRAZ8C3dHeQYxEJBHawYeEINHUQYeEINHQwYxEJBHUQZEEJ1HawZEEJ1Hawb4C7ZNeQYLDMNNawYeDNBNUQYeDNBNQwYLDMNNUQb4C7ZNFwbjD0JHpQbjD0JHpQbjD7JHFwbjD7JHFwaEELJHpQaEELJHpQaEEEJHFwaEEEJHAAABAAIAAgADAAQABAAFAAYABgAHAAAAAAACAAQABAAGAAAACAAJAAoACgALAAwADAANAA4ADgAPAAgACAAKAAwADAAOAAgAAAAHAAoAAAAKAAkABwAGAAsABwALAAoABgAFAAwABgAMAAsABQAEAA0ABQANAAwABAADAA4ABAAOAA0AAwACAA8AAwAPAA4AAgABAAgAAgAIAA8AAQAAAAkAAQAJAAgAEAARABIAEgATABQAFAAVABYAFgAXABAAEAASABQAFAAWABAAGAAZABoAGgAbABwAHAAdAB4AHgAfABgAGAAaABwAHAAeABgAEAAXABoAEAAaABkAFwAWABsAFwAbABoAFgAVABwAFgAcABsAFQAUAB0AFQAdABwAFAATAB4AFAAeAB0AEwASAB8AEwAfAB4AEgARABgAEgAYAB8AEQAQABkAEQAZABgAIAAhACIAIAAiACMAJAAlACYAJAAmACcAIwAiACUAIwAlACQAIgAhACYAIgAmACUAIQAgACcAIQAnACYAIAAjACQAIAAkACcAKAApACoAKAAqACsALAAtAC4ALAAuAC8AKwAqAC0AKwAtACwAKgApAC4AKgAuAC0AKQAoAC8AKQAvAC4AKAArACwAKAAsAC8AMAAxADIAMAAyADMANAA1ADYANAA2ADcAMwAyADUAMwA1ADQAMgAxADYAMgA2ADUAMQAwADcAMQA3ADYAMAAzADQAMAA0ADcAOAA5ADoAOAA6ADsAPAA9AD4APAA+AD8AOwA6AD0AOwA9ADwAOgA5AD4AOgA+AD0AOQA4AD8AOQA/AD4AOAA7ADwAOAA8AD8AQABBAEIAQABCAEMARABFAEYARABGAEcAQwBCAEUAQwBFAEQAQgBBAEYAQgBGAEUAQQBAAEcAQQBHAEYAQABDAEQAQABEAEcASABJAEoASABKAEsATABNAE4ATABOAE8ASwBKAE0ASwBNAEwASgBJAE4ASgBOAE0ASQBIAE8ASQBPAE4ASABLAEwASABMAE8AUABRAFIAUABSAFMAVABVAFYAVABWAFcAUwBSAFUAUwBVAFQAUgBRAFYAUgBWAFUAUQBQAFcAUQBXAFYAUABTAFQAUABUAFcAWABZAFoAWABaAFsAXABdAF4AXABeAF8AWwBaAF0AWwBdAFwAWgBZAF4AWgBeAF0AWQBYAF8AWQBfAF4AWABbAFwAWABcAF8AYABhAGIAYABiAGMAZABlAGYAZABmAGcAYwBiAGUAYwBlAGQAYgBhAGYAYgBmAGUAYQBgAGcAYQBnAGYAYABjAGQAYABkAGcAaABpAGoAaABqAGsAbABtAG4AbABuAG8AawBqAG0AawBtAGwAagBpAG4AagBuAG0AaQBoAG8AaQBvAG4AaABrAGwAaABsAG8AcABxAHIAcAByAHMAdAB1AHYAdAB2AHcAcwByAHUAcwB1AHQAcgBxAHYAcgB2AHUAcQBwAHcAcQB3AHYAcABzAHQAcAB0AHcAeAB5AHoAeAB6AHsAfAB9AH4AfAB+AH8AewB6AH0AewB9AHwAegB5AH4AegB+AH0AeQB4AH8AeQB/AH4AeAB7AHwAeAB8AH8AgACBAIIAgACCAIMAhACFAIYAhACGAIcAgwCCAIUAgwCFAIQAggCBAIYAggCGAIUAgQCAAIcAgQCHAIYAgACDAIQAgACEAIcAiACJAIoAiACKAIsAjACNAI4AjACOAI8AiwCKAI0AiwCNAIwAigCJAI4AigCOAI0AiQCIAI8AiQCPAI4AiACLAIwAiACMAI8AkACRAJIAkACSAJMAlACVAJYAlACWAJcAkwCSAJUAkwCVAJQAkgCRAJYAkgCWAJUAkQCQAJcAkQCXAJYAkACTAJQAkACUAJcAmACZAJoAmACaAJsAnACdAJ4AnACeAJ8AmwCaAJ0AmwCdAJwAmgCZAJ4AmgCeAJ0AmQCYAJ8AmQCfAJ4AmACbAJwAmACcAJ8AoAChAKIAoACiAKMApAClAKYApACmAKcAowCiAKUAowClAKQAogChAKYAogCmAKUAoQCgAKcAoQCnAKYAoACjAKQAoACkAKcAqACpAKoAqACqAKsArACtAK4ArACuAK8AqwCqAK0AqwCtAKwAqgCpAK4AqgCuAK0AqQCoAK8AqQCvAK4AqACrAKwAqACsAK8AsACxALIAsACyALMAtAC1ALYAtAC2ALcAswCyALUAswC1ALQAsgCxALYAsgC2ALUAsQCwALcAsQC3ALYAsACzALQAsAC0ALcAuAC5ALoAuAC6ALsAvAC9AL4AvAC+AL8AuwC6AL0AuwC9ALwAugC5AL4AugC+AL0AuQC4AL8AuQC/AL4AuAC7ALwAuAC8AL8AwADBAMIAwADCAMMAxADFAMYAxADGAMcAwwDCAMUAwwDFAMQAwgDBAMYAwgDGAMUAwQDAAMcAwQDHAMYAwADDAMQAwADEAMcAyADJAMoAyADKAMsAzADNAM4AzADOAM8AywDKAM0AywDNAMwAygDJAM4AygDOAM0AyQDIAM8AyQDPAM4AyADLAMwAyADMAM8A0ADRANIA0gDTANQA1ADVANAA0gDUANAA1gDXANgA2ADZANoA2gDbANYA2ADaANYA0ADVANgA0ADYANcA1QDUANkA1QDZANgA1ADTANoA1ADaANkA0wDSANsA0wDbANoA0gDRANYA0gDWANsA0QDQANcA0QDXANYA3ADdAN4A3ADeAN8A4ADhAOIA4ADiAOMA3wDeAOEA3wDhAOAA3gDdAOIA3gDiAOEA3QDcAOMA3QDjAOIA3ADfAOAA3ADgAOMA5ADlAOYA5ADmAOcA6ADpAOoA6ADqAOsA5wDmAOkA5wDpAOgA5gDlAOoA5gDqAOkA5QDkAOsA5QDrAOoA5ADnAOgA5ADoAOsA7ADtAO4A7gDvAPAA8ADxAOwA7gDwAOwA8gDzAPQA9AD1APYA9gD3APIA9AD2APIA7ADxAPQA7AD0APMA8QDwAPUA8QD1APQA8ADvAPYA8AD2APUA7wDuAPcA7wD3APYA7gDtAPIA7gDyAPcA7QDsAPMA7QDzAPIA+AD5APoA+AD6APsA/AD9AP4A/AD+AP8A+wD6AP0A+wD9APwA+gD5AP4A+gD+AP0A+QD4AP8A+QD/AP4A+AD7APwA+AD8AP8AAAEBAQIBAAECAQMBBAEFAQYBBAEGAQcBAwECAQUBAwEFAQQBAgEBAQYBAgEGAQUBAQEAAQcBAQEHAQYBAAEDAQQBAAEEAQcBCAEJAQoBCgELAQwBDAENAQgBCgEMAQgBDgEPARABEAERARIBEgETAQ4BEAESAQ4BCAENARABCAEQAQ8BDQEMAREBDQERARABDAELARIBDAESAREBCwEKARMBCwETARIBCgEJAQ4BCgEOARMBCQEIAQ8BCQEPAQ4BFAEVARYBFAEWARcBGAEZARoBGAEaARsBFwEWARkBFwEZARgBFgEVARoBFgEaARkBFQEUARsBFQEbARoBFAEXARgBFAEYARsBHAEdAR4BHAEeAR8BIAEhASIBIAEiASMBHwEeASEBHwEhASABHgEdASIBHgEiASEBHQEcASMBHQEjASIBHAEfASABHAEgASMBJAElASYBJgEnASgBKAEpASQBJgEoASQBKgErASwBLAEtAS4BLgEvASoBLAEuASoBJAEpASwBJAEsASsBKQEoAS0BKQEtASwBKAEnAS4BKAEuAS0BJwEmAS8BJwEvAS4BJgElASoBJgEqAS8BJQEkASsBJQErASoBMAExATIBMAEyATMBNAE1ATYBNAE2ATcBMwEyATUBMwE1ATQBMgExATYBMgE2ATUBMQEwATcBMQE3ATYBMAEzATQBMAE0ATcBOAE5AToBOAE6ATsBPAE9AT4BPAE+AT8BOwE6AT0BOwE9ATwBOgE5AT4BOgE+AT0BOQE4AT8BOQE/AT4BOAE7ATwBOAE8AT8BQAFBAUIBQgFDAUQBRAFFAUABQgFEAUABRgFHAUgBSAFJAUoBSgFLAUYBSAFKAUYBQAFFAUgBQAFIAUcBRQFEAUkBRQFJAUgBRAFDAUoBRAFKAUkBQwFCAUsBQwFLAUoBQgFBAUYBQgFGAUsBQQFAAUcBQQFHAUYBTAFNAU4BTAFOAU8BUAFRAVIBUAFSAVMBTwFOAVEBTwFRAVABTgFNAVIBTgFSAVEBTQFMAVMBTQFTAVIBTAFPAVABTAFQAVMB"],["#f0e3cc",272,"QifTINVI1CbTIGdI1CbTIGk8QifTIPs7ljLTIPs7BDPTIGk8BDPTIGdIljLTINVI1CYfIWdIQicfIdVIljIfIdVIBDMfIWdIBDMfIWk8ljIfIfs7QicfIfs71CYfIWk8RyeSCoI8kTKSCoI8kTKSCk5IRyeSCk5IRyfgCk5IkTLgCk5IkTLgCoI8RyfgCoI8RyfaHII8kTLaHII8kTLaHE5IRyfaHE5IRycoHU5IkTIoHU5IkTIoHYI8RycoHYI8RyeCH4I8kTKCH4I8kTKCH05IRyeCH05IRyfQH05IkTLQH05IkTLQH4I8RyfQH4I8OsarD65FiMirD65FiMirD/xHOsarD/xHOsZxEPxHiMhxEPxHiMhxEK5FOsZxEK5FzsbbBwNI9cfbBwNI9cfbBxdIzsbbBxdIzsb3BxdI9cf3BxdI9cf3BwNIzsb3BwNIzsYyCANI9ccyCANI9ccyCBdIzsYyCBdIzsZNCBdI9cdNCBdI9cdNCANIzsZNCANIzsaICANI9ceICANI9ceICBdIzsaICBdIzsakCBdI9cekCBdI9cekCANIzsakCANIf9arD65FzdirD65FzdirD/xHf9arD/xHf9ZxEPxHzdhxEPxHzdhxEK5Ff9ZxEK5FE9fbBwNIOtjbBwNIOtjbBxdIE9fbBxdIE9f3BxdIOtj3BxdIOtj3BwNIE9f3BwNIE9cyCANIOtgyCANIOtgyCBdIE9cyCBdIE9dNCBdIOthNCBdIOthNCANIE9dNCANIE9eICANIOtiICANIOtiICBdIE9eICBdIE9ekCBdIOtikCBdIOtikCANIE9ekCANIxOarD65FEumrD65FEumrD/xHxOarD/xHxOZxEPxHEulxEPxHEulxEK5FxOZxEK5FTgerD65FnAmrD65FnAmrD/xHTgerD/xHTgdxEPxHnAlxEPxHnAlxEK5FTgdxEK5FkxerD65F4RmrD65F4RmrD/xHkxerD/xHkxdxEPxH4RlxEPxH4RlxEK5FkxdxEK5FJhjbBwNITRnbBwNITRnbBxdIJhjbBxdIJhj3BxdITRn3BxdITRn3BwNIJhj3BwNIJhgyCANITRkyCANITRkyCBdIJhgyCBdIJhhNCBdITRlNCBdITRlNCANIJhhNCANIJhiICANITRmICANITRmICBdIJhiICBdIJhikCBdITRmkCBdITRmkCANIJhikCANI2CerD65FJiqrD65FJiqrD/xH2CerD/xH2CdxEPxHJipxEPxHJipxEK5F2CdxEK5FayjbBwNIkinbBwNIkinbBxdIayjbBxdIayj3BxdIkin3BxdIkin3BwNIayj3BwNIaygyCANIkikyCANIkikyCBdIaygyCBdIayhNCBdIkilNCBdIkilNCANIayhNCANIayiICANIkimICANIkimICBdIayiICBdIayikCBdIkimkCBdIkimkCANIayikCANIbL4SFum8SMASFum8SMASFmW+bL4SFmW+bL6gFmW+SMCgFmW+SMCgFum8bL6gFum8WssSFum8Ns0SFum8Ns0SFmW+WssSFmW+WsugFmW+Ns2gFmW+Ns2gFum8WsugFum8SNgSFum8JNoSFum8JNoSFmW+SNgSFmW+SNigFmW+JNqgFmW+JNqgFum8SNigFum8NuUSFum8EucSFum8EucSFmW+NuUSFmW+NuWgFmW+EuegFmW+EuegFum8NuWgFum8JPISFum8APQSFum8APQSFmW+JPISFmW+JPKgFmW+APSgFmW+APSgFum8JPKgFum8Ev8SFum87gASFum87gASFmW+Ev8SFmW+Ev+gFmW+7gCgFmW+7gCgFum8Ev+gFum8AAwSFum83A0SFum83A0SFmW+AAwSFmW+AAygFmW+3A2gFmW+3A2gFum8AAygFum87hgSFum8yhoSFum8yhoSFmW+7hgSFmW+7higFmW+yhqgFmW+yhqgFum87higFum83CUSFum8uCcSFum8uCcSFmW+3CUSFmW+3CWgFmW+uCegFmW+uCegFum83CWgFum8yjISFum8pjQSFum8pjQSFmW+yjISFmW+yjKgFmW+pjSgFmW+pjSgFum8yjKgFum8uD8SFum8lEESFum8lEESFmW+uD8SFmW+uD+gFmW+lEGgFmW+lEGgFum8uD+gFum8AAABAAIAAgADAAQABAAFAAYABgAHAAAAAAACAAQABAAGAAAACAAJAAoACgALAAwADAANAA4ADgAPAAgACAAKAAwADAAOAAgAAAAHAAoAAAAKAAkABwAGAAsABwALAAoABgAFAAwABgAMAAsABQAEAA0ABQANAAwABAADAA4ABAAOAA0AAwACAA8AAwAPAA4AAgABAAgAAgAIAA8AAQAAAAkAAQAJAAgAEAARABIAEAASABMAFAAVABYAFAAWABcAEwASABUAEwAVABQAEgARABYAEgAWABUAEQAQABcAEQAXABYAEAATABQAEAAUABcAGAAZABoAGAAaABsAHAAdAB4AHAAeAB8AGwAaAB0AGwAdABwAGgAZAB4AGgAeAB0AGQAYAB8AGQAfAB4AGAAbABwAGAAcAB8AIAAhACIAIAAiACMAJAAlACYAJAAmACcAIwAiACUAIwAlACQAIgAhACYAIgAmACUAIQAgACcAIQAnACYAIAAjACQAIAAkACcAKAApACoAKAAqACsALAAtAC4ALAAuAC8AKwAqAC0AKwAtACwAKgApAC4AKgAuAC0AKQAoAC8AKQAvAC4AKAArACwAKAAsAC8AMAAxADIAMAAyADMANAA1ADYANAA2ADcAMwAyADUAMwA1ADQAMgAxADYAMgA2ADUAMQAwADcAMQA3ADYAMAAzADQAMAA0ADcAOAA5ADoAOAA6ADsAPAA9AD4APAA+AD8AOwA6AD0AOwA9ADwAOgA5AD4AOgA+AD0AOQA4AD8AOQA/AD4AOAA7ADwAOAA8AD8AQABBAEIAQABCAEMARABFAEYARABGAEcAQwBCAEUAQwBFAEQAQgBBAEYAQgBGAEUAQQBAAEcAQQBHAEYAQABDAEQAQABEAEcASABJAEoASABKAEsATABNAE4ATABOAE8ASwBKAE0ASwBNAEwASgBJAE4ASgBOAE0ASQBIAE8ASQBPAE4ASABLAEwASABMAE8AUABRAFIAUABSAFMAVABVAFYAVABWAFcAUwBSAFUAUwBVAFQAUgBRAFYAUgBWAFUAUQBQAFcAUQBXAFYAUABTAFQAUABUAFcAWABZAFoAWABaAFsAXABdAF4AXABeAF8AWwBaAF0AWwBdAFwAWgBZAF4AWgBeAF0AWQBYAF8AWQBfAF4AWABbAFwAWABcAF8AYABhAGIAYABiAGMAZABlAGYAZABmAGcAYwBiAGUAYwBlAGQAYgBhAGYAYgBmAGUAYQBgAGcAYQBnAGYAYABjAGQAYABkAGcAaABpAGoAaABqAGsAbABtAG4AbABuAG8AawBqAG0AawBtAGwAagBpAG4AagBuAG0AaQBoAG8AaQBvAG4AaABrAGwAaABsAG8AcABxAHIAcAByAHMAdAB1AHYAdAB2AHcAcwByAHUAcwB1AHQAcgBxAHYAcgB2AHUAcQBwAHcAcQB3AHYAcABzAHQAcAB0AHcAeAB5AHoAeAB6AHsAfAB9AH4AfAB+AH8AewB6AH0AewB9AHwAegB5AH4AegB+AH0AeQB4AH8AeQB/AH4AeAB7AHwAeAB8AH8AgACBAIIAgACCAIMAhACFAIYAhACGAIcAgwCCAIUAgwCFAIQAggCBAIYAggCGAIUAgQCAAIcAgQCHAIYAgACDAIQAgACEAIcAiACJAIoAiACKAIsAjACNAI4AjACOAI8AiwCKAI0AiwCNAIwAigCJAI4AigCOAI0AiQCIAI8AiQCPAI4AiACLAIwAiACMAI8AkACRAJIAkACSAJMAlACVAJYAlACWAJcAkwCSAJUAkwCVAJQAkgCRAJYAkgCWAJUAkQCQAJcAkQCXAJYAkACTAJQAkACUAJcAmACZAJoAmACaAJsAnACdAJ4AnACeAJ8AmwCaAJ0AmwCdAJwAmgCZAJ4AmgCeAJ0AmQCYAJ8AmQCfAJ4AmACbAJwAmACcAJ8AoAChAKIAoACiAKMApAClAKYApACmAKcAowCiAKUAowClAKQAogChAKYAogCmAKUAoQCgAKcAoQCnAKYAoACjAKQAoACkAKcAqACpAKoAqACqAKsArACtAK4ArACuAK8AqwCqAK0AqwCtAKwAqgCpAK4AqgCuAK0AqQCoAK8AqQCvAK4AqACrAKwAqACsAK8AsACxALIAsACyALMAtAC1ALYAtAC2ALcAswCyALUAswC1ALQAsgCxALYAsgC2ALUAsQCwALcAsQC3ALYAsACzALQAsAC0ALcAuAC5ALoAuAC6ALsAvAC9AL4AvAC+AL8AuwC6AL0AuwC9ALwAugC5AL4AugC+AL0AuQC4AL8AuQC/AL4AuAC7ALwAuAC8AL8AwADBAMIAwADCAMMAxADFAMYAxADGAMcAwwDCAMUAwwDFAMQAwgDBAMYAwgDGAMUAwQDAAMcAwQDHAMYAwADDAMQAwADEAMcAyADJAMoAyADKAMsAzADNAM4AzADOAM8AywDKAM0AywDNAMwAygDJAM4AygDOAM0AyQDIAM8AyQDPAM4AyADLAMwAyADMAM8A0ADRANIA0ADSANMA1ADVANYA1ADWANcA0wDSANUA0wDVANQA0gDRANYA0gDWANUA0QDQANcA0QDXANYA0ADTANQA0ADUANcA2ADZANoA2ADaANsA3ADdAN4A3ADeAN8A2wDaAN0A2wDdANwA2gDZAN4A2gDeAN0A2QDYAN8A2QDfAN4A2ADbANwA2ADcAN8A4ADhAOIA4ADiAOMA5ADlAOYA5ADmAOcA4wDiAOUA4wDlAOQA4gDhAOYA4gDmAOUA4QDgAOcA4QDnAOYA4ADjAOQA4ADkAOcA6ADpAOoA6ADqAOsA7ADtAO4A7ADuAO8A6wDqAO0A6wDtAOwA6gDpAO4A6gDuAO0A6QDoAO8A6QDvAO4A6ADrAOwA6ADsAO8A8ADxAPIA8ADyAPMA9AD1APYA9AD2APcA8wDyAPUA8wD1APQA8gDxAPYA8gD2APUA8QDwAPcA8QD3APYA8ADzAPQA8AD0APcA+AD5APoA+AD6APsA/AD9AP4A/AD+AP8A+wD6AP0A+wD9APwA+gD5AP4A+gD+AP0A+QD4AP8A+QD/AP4A+AD7APwA+AD8AP8AAAEBAQIBAAECAQMBBAEFAQYBBAEGAQcBAwECAQUBAwEFAQQBAgEBAQYBAgEGAQUBAQEAAQcBAQEHAQYBAAEDAQQBAAEEAQcBCAEJAQoBCAEKAQsBDAENAQ4BDAEOAQ8BCwEKAQ0BCwENAQwBCgEJAQ4BCgEOAQ0BCQEIAQ8BCQEPAQ4BCAELAQwBCAEMAQ8B"],["#cebfa9",480,"0ycbIURIZScbIdZHZScbIfo80ycbIYw8BTIbIYw8czIbIfo8czIbIdZHBTIbIURIZSdQIdZH0ydQIURIBTJQIURIczJQIdZHczJQIfo8BTJQIYw80ydQIYw8ZSdQIfo8TSfgCX08vSjgCX08vSjgCeU9TSfgCeU9TSdICuU9vShICuU9vShICn08TSdICn08TSe6HH08vSi6HH08vSi6HOU9TSe6HOU9TSchHeU9vSghHeU9vSghHX08TSchHX08TSeJH308vSiJH308vSiJH+U9TSeJH+U9TSfxH+U9vSjxH+U9vSjxH308TSfxH308TSfgCetGvSjgCetGvSjgCVNITSfgCVNITSdIClNIvShIClNIvShICutGTSdICutGTSe6HOtGvSi6HOtGvSi6HFNITSe6HFNITSchHVNIvSghHVNIvSghHetGTSchHetGTSeJH+tGvSiJH+tGvSiJH1NITSeJH1NITSfxH1NIvSjxH1NIvSjxH+tGTSfxH+tGGzHgCX08izLgCX08izLgCeU9GzHgCeU9GzFICuU9izJICuU9izJICn08GzFICn08GzG6HH08izK6HH08izK6HOU9GzG6HOU9GzEhHeU9izIhHeU9izIhHX08GzEhHX08GzGJH308izKJH308izKJH+U9GzGJH+U9GzHxH+U9izLxH+U9izLxH308GzHxH308GzHgCetGizLgCetGizLgCVNIGzHgCVNIGzFIClNIizJIClNIizJICutGGzFICutGGzG6HOtGizK6HOtGizK6HFNIGzG6HFNIGzEhHVNIizIhHVNIizIhHetGGzEhHetGGzGJH+tGizKJH+tGizKJH1NIGzGJH1NIGzHxH1NIizLxH1NIizLxH+tGGzHxH+tGMbvgDh6/F7zgDh6/F7zgDurKMbvgDurKMbs+D+rKF7w+D+rKF7w+Dx6/Mbs+Dx6/Mbs+FB6/F7w+FB6/F7w+FOrKMbs+FOrKMbueFOrKF7yeFOrKF7yeFB6/MbueFB6/MbvgDmbMF7zgDmbMF7zgDjLYMbvgDjLYMbs+DzLYF7w+DzLYF7w+D2bMMbs+D2bMMbs+FGbMF7w+FGbMF7w+FDLYMbs+FDLYMbueFDLYF7yeFDLYF7yeFGbMMbueFGbMMbvgDq7ZF7zgDq7ZF7zgDnrlMbvgDnrlMbs+D3rlF7w+D3rlF7w+D67ZMbs+D67ZMbs+FK7ZF7w+FK7ZF7w+FHrlMbs+FHrlMbueFHrlF7yeFHrlF7yeFK7ZMbueFK7ZMbvgDvbmF7zgDvbmF7zgDsLyMbvgDsLyMbs+D8LyF7w+D8LyF7w+D/bmMbs+D/bmMbs+FPbmF7w+FPbmF7w+FMLyMbs+FMLyMbueFMLyF7yeFMLyF7yeFPbmMbueFPbmMbvgDj70F7zgDj70F7zgDgoAMbvgDgoAMbs+DwoAF7w+DwoAF7w+Dz70Mbs+Dz70Mbs+FD70F7w+FD70F7w+FAoAMbs+FAoAMbueFAoAF7yeFAoAF7yeFD70MbueFD70MbvgDoYBF7zgDoYBF7zgDlINMbvgDlINMbs+D1INF7w+D1INF7w+D4YBMbs+D4YBMbs+FIYBF7w+FIYBF7w+FFINMbs+FFINMbueFFINF7yeFFINF7yeFIYBMbueFIYBMbvgDs4OF7zgDs4OF7zgDpoaMbvgDpoaMbs+D5oaF7w+D5oaF7w+D84OMbs+D84OMbs+FM4OF7w+FM4OF7w+FJoaMbs+FJoaMbueFJoaF7yeFJoaF7yeFM4OMbueFM4OMbvgDhYcF7zgDhYcF7zgDuInMbvgDuInMbs+D+InF7w+D+InF7w+DxYcMbs+DxYcMbs+FBYcF7w+FBYcF7w+FOInMbs+FOInMbueFOInF7yeFOInF7yeFBYcMbueFBYcMbvgDl4pF7zgDl4pF7zgDio1MbvgDio1Mbs+Dyo1F7w+Dyo1F7w+D14pMbs+D14pMbs+FF4pF7w+FF4pF7w+FCo1Mbs+FCo1MbueFCo1F7yeFCo1F7yeFF4pMbueFF4pe7sDFta9IbwDFta9IbwDFnI2e7sDFnI2e7utFnI2IbytFnI2IbytFta9e7utFta96UPgDh6/z0TgDh6/z0TgDurK6UPgDurK6UM+D+rKz0Q+D+rKz0Q+Dx6/6UM+Dx6/6UM+FB6/z0Q+FB6/z0Q+FOrK6UM+FOrK6UOeFOrKz0SeFOrKz0SeFB6/6UOeFB6/6UPgDmbMz0TgDmbMz0TgDjLY6UPgDjLY6UM+DzLYz0Q+DzLYz0Q+D2bM6UM+D2bM6UM+FGbMz0Q+FGbMz0Q+FDLY6UM+FDLY6UOeFDLYz0SeFDLYz0SeFGbM6UOeFGbM6UPgDq7Zz0TgDq7Zz0TgDnrl6UPgDnrl6UM+D3rlz0Q+D3rlz0Q+D67Z6UM+D67Z6UM+FK7Zz0Q+FK7Zz0Q+FHrl6UM+FHrl6UOeFHrlz0SeFHrlz0SeFK7Z6UOeFK7Z6UPgDvbmz0TgDvbmz0TgDsLy6UPgDsLy6UM+D8Lyz0Q+D8Lyz0Q+D/bm6UM+D/bm6UM+FPbmz0Q+FPbmz0Q+FMLy6UM+FMLy6UOeFMLyz0SeFMLyz0SeFPbm6UOeFPbm6UPgDj70z0TgDj70z0TgDgoA6UPgDgoA6UM+DwoAz0Q+DwoAz0Q+Dz706UM+Dz706UM+FD70z0Q+FD70z0Q+FAoA6UM+FAoA6UOeFAoAz0SeFAoAz0SeFD706UOeFD706UPgDoYBz0TgDoYBz0TgDlIN6UPgDlIN6UM+D1INz0Q+D1INz0Q+D4YB6UM+D4YB6UM+FIYBz0Q+FIYBz0Q+FFIN6UM+FFIN6UOeFFINz0SeFFINz0SeFIYB6UOeFIYB6UPgDs4Oz0TgDs4Oz0TgDpoa6UPgDpoa6UM+D5oaz0Q+D5oaz0Q+D84O6UM+D84O6UM+FM4Oz0Q+FM4Oz0Q+FJoa6UM+FJoa6UOeFJoaz0SeFJoaz0SeFM4O6UOeFM4O6UPgDhYcz0TgDhYcz0TgDuIn6UPgDuIn6UM+D+Inz0Q+D+Inz0Q+DxYc6UM+DxYc6UM+FBYcz0Q+FBYcz0Q+FOIn6UM+FOIn6UOeFOInz0SeFOInz0SeFBYc6UOeFBYc6UPgDl4pz0TgDl4pz0TgDio16UPgDio16UM+Dyo1z0Q+Dyo1z0Q+D14p6UM+D14p6UM+FF4pz0Q+FF4pz0Q+FCo16UM+FCo16UOeFCo1z0SeFCo1z0SeFF4p6UOeFF4p30MDFta9hUQDFta9hUQDFnI230MDFnI230OtFnI2hUStFnI2hUStFta930OtFta9PcYAALBFhcgAALBFhcgAAPlHPcYAAPlHPcaUAvlHhciUAvlHhciUArBFPcaUArBFgtYAALBFytgAALBFytgAAPlHgtYAAPlHgtaUAvlHytiUAvlHytiUArBFgtaUArBFx+YAALBFEOkAALBFEOkAAPlHx+YAAPlHx+aUAvlHEOmUAvlHEOmUArBFx+aUArBFUAcAALBFmQkAALBFmQkAAPlHUAcAAPlHUAeUAvlHmQmUAvlHmQmUArBFUAeUArBFlRcAALBF3hkAALBF3hkAAPlHlRcAAPlHlReUAvlH3hmUAvlH3hmUArBFlReUArBF2ycAALBFIyoAALBFIyoAAPlH2ycAAPlH2yeUAvlHIyqUAvlHIyqUArBF2yeUArBF4Ls3BHK9IEQ3BHK9IEQ3BBi+4Ls3BBi+4LunBBi+IESnBBi+IESnBHK94LunBHK94LsrFXK9IEQrFXK9IEQrFRi+4LsrFRi+4LubFRi+IESbFRi+IESbFXK94LubFXK9AAABAAIAAgADAAQABAAFAAYABgAHAAAAAAACAAQABAAGAAAACAAJAAoACgALAAwADAANAA4ADgAPAAgACAAKAAwADAAOAAgAAAAHAAoAAAAKAAkABwAGAAsABwALAAoABgAFAAwABgAMAAsABQAEAA0ABQANAAwABAADAA4ABAAOAA0AAwACAA8AAwAPAA4AAgABAAgAAgAIAA8AAQAAAAkAAQAJAAgAEAARABIAEAASABMAFAAVABYAFAAWABcAEwASABUAEwAVABQAEgARABYAEgAWABUAEQAQABcAEQAXABYAEAATABQAEAAUABcAGAAZABoAGAAaABsAHAAdAB4AHAAeAB8AGwAaAB0AGwAdABwAGgAZAB4AGgAeAB0AGQAYAB8AGQAfAB4AGAAbABwAGAAcAB8AIAAhACIAIAAiACMAJAAlACYAJAAmACcAIwAiACUAIwAlACQAIgAhACYAIgAmACUAIQAgACcAIQAnACYAIAAjACQAIAAkACcAKAApACoAKAAqACsALAAtAC4ALAAuAC8AKwAqAC0AKwAtACwAKgApAC4AKgAuAC0AKQAoAC8AKQAvAC4AKAArACwAKAAsAC8AMAAxADIAMAAyADMANAA1ADYANAA2ADcAMwAyADUAMwA1ADQAMgAxADYAMgA2ADUAMQAwADcAMQA3ADYAMAAzADQAMAA0ADcAOAA5ADoAOAA6ADsAPAA9AD4APAA+AD8AOwA6AD0AOwA9ADwAOgA5AD4AOgA+AD0AOQA4AD8AOQA/AD4AOAA7ADwAOAA8AD8AQABBAEIAQABCAEMARABFAEYARABGAEcAQwBCAEUAQwBFAEQAQgBBAEYAQgBGAEUAQQBAAEcAQQBHAEYAQABDAEQAQABEAEcASABJAEoASABKAEsATABNAE4ATABOAE8ASwBKAE0ASwBNAEwASgBJAE4ASgBOAE0ASQBIAE8ASQBPAE4ASABLAEwASABMAE8AUABRAFIAUABSAFMAVABVAFYAVABWAFcAUwBSAFUAUwBVAFQAUgBRAFYAUgBWAFUAUQBQAFcAUQBXAFYAUABTAFQAUABUAFcAWABZAFoAWABaAFsAXABdAF4AXABeAF8AWwBaAF0AWwBdAFwAWgBZAF4AWgBeAF0AWQBYAF8AWQBfAF4AWABbAFwAWABcAF8AYABhAGIAYABiAGMAZABlAGYAZABmAGcAYwBiAGUAYwBlAGQAYgBhAGYAYgBmAGUAYQBgAGcAYQBnAGYAYABjAGQAYABkAGcAaABpAGoAaABqAGsAbABtAG4AbABuAG8AawBqAG0AawBtAGwAagBpAG4AagBuAG0AaQBoAG8AaQBvAG4AaABrAGwAaABsAG8AcABxAHIAcAByAHMAdAB1AHYAdAB2AHcAcwByAHUAcwB1AHQAcgBxAHYAcgB2AHUAcQBwAHcAcQB3AHYAcABzAHQAcAB0AHcAeAB5AHoAeAB6AHsAfAB9AH4AfAB+AH8AewB6AH0AewB9AHwAegB5AH4AegB+AH0AeQB4AH8AeQB/AH4AeAB7AHwAeAB8AH8AgACBAIIAgACCAIMAhACFAIYAhACGAIcAgwCCAIUAgwCFAIQAggCBAIYAggCGAIUAgQCAAIcAgQCHAIYAgACDAIQAgACEAIcAiACJAIoAiACKAIsAjACNAI4AjACOAI8AiwCKAI0AiwCNAIwAigCJAI4AigCOAI0AiQCIAI8AiQCPAI4AiACLAIwAiACMAI8AkACRAJIAkACSAJMAlACVAJYAlACWAJcAkwCSAJUAkwCVAJQAkgCRAJYAkgCWAJUAkQCQAJcAkQCXAJYAkACTAJQAkACUAJcAmACZAJoAmACaAJsAnACdAJ4AnACeAJ8AmwCaAJ0AmwCdAJwAmgCZAJ4AmgCeAJ0AmQCYAJ8AmQCfAJ4AmACbAJwAmACcAJ8AoAChAKIAoACiAKMApAClAKYApACmAKcAowCiAKUAowClAKQAogChAKYAogCmAKUAoQCgAKcAoQCnAKYAoACjAKQAoACkAKcAqACpAKoAqACqAKsArACtAK4ArACuAK8AqwCqAK0AqwCtAKwAqgCpAK4AqgCuAK0AqQCoAK8AqQCvAK4AqACrAKwAqACsAK8AsACxALIAsACyALMAtAC1ALYAtAC2ALcAswCyALUAswC1ALQAsgCxALYAsgC2ALUAsQCwALcAsQC3ALYAsACzALQAsAC0ALcAuAC5ALoAuAC6ALsAvAC9AL4AvAC+AL8AuwC6AL0AuwC9ALwAugC5AL4AugC+AL0AuQC4AL8AuQC/AL4AuAC7ALwAuAC8AL8AwADBAMIAwADCAMMAxADFAMYAxADGAMcAwwDCAMUAwwDFAMQAwgDBAMYAwgDGAMUAwQDAAMcAwQDHAMYAwADDAMQAwADEAMcAyADJAMoAyADKAMsAzADNAM4AzADOAM8AywDKAM0AywDNAMwAygDJAM4AygDOAM0AyQDIAM8AyQDPAM4AyADLAMwAyADMAM8A0ADRANIA0ADSANMA1ADVANYA1ADWANcA0wDSANUA0wDVANQA0gDRANYA0gDWANUA0QDQANcA0QDXANYA0ADTANQA0ADUANcA2ADZANoA2ADaANsA3ADdAN4A3ADeAN8A2wDaAN0A2wDdANwA2gDZAN4A2gDeAN0A2QDYAN8A2QDfAN4A2ADbANwA2ADcAN8A4ADhAOIA4ADiAOMA5ADlAOYA5ADmAOcA4wDiAOUA4wDlAOQA4gDhAOYA4gDmAOUA4QDgAOcA4QDnAOYA4ADjAOQA4ADkAOcA6ADpAOoA6ADqAOsA7ADtAO4A7ADuAO8A6wDqAO0A6wDtAOwA6gDpAO4A6gDuAO0A6QDoAO8A6QDvAO4A6ADrAOwA6ADsAO8A8ADxAPIA8ADyAPMA9AD1APYA9AD2APcA8wDyAPUA8wD1APQA8gDxAPYA8gD2APUA8QDwAPcA8QD3APYA8ADzAPQA8AD0APcA+AD5APoA+AD6APsA/AD9AP4A/AD+AP8A+wD6AP0A+wD9APwA+gD5AP4A+gD+AP0A+QD4AP8A+QD/AP4A+AD7APwA+AD8AP8AAAEBAQIBAAECAQMBBAEFAQYBBAEGAQcBAwECAQUBAwEFAQQBAgEBAQYBAgEGAQUBAQEAAQcBAQEHAQYBAAEDAQQBAAEEAQcBCAEJAQoBCAEKAQsBDAENAQ4BDAEOAQ8BCwEKAQ0BCwENAQwBCgEJAQ4BCgEOAQ0BCQEIAQ8BCQEPAQ4BCAELAQwBCAEMAQ8BEAERARIBEAESARMBFAEVARYBFAEWARcBEwESARUBEwEVARQBEgERARYBEgEWARUBEQEQARcBEQEXARYBEAETARQBEAEUARcBGAEZARoBGAEaARsBHAEdAR4BHAEeAR8BGwEaAR0BGwEdARwBGgEZAR4BGgEeAR0BGQEYAR8BGQEfAR4BGAEbARwBGAEcAR8BIAEhASIBIAEiASMBJAElASYBJAEmAScBIwEiASUBIwElASQBIgEhASYBIgEmASUBIQEgAScBIQEnASYBIAEjASQBIAEkAScBKAEpASoBKAEqASsBLAEtAS4BLAEuAS8BKwEqAS0BKwEtASwBKgEpAS4BKgEuAS0BKQEoAS8BKQEvAS4BKAErASwBKAEsAS8BMAExATIBMAEyATMBNAE1ATYBNAE2ATcBMwEyATUBMwE1ATQBMgExATYBMgE2ATUBMQEwATcBMQE3ATYBMAEzATQBMAE0ATcBOAE5AToBOAE6ATsBPAE9AT4BPAE+AT8BOwE6AT0BOwE9ATwBOgE5AT4BOgE+AT0BOQE4AT8BOQE/AT4BOAE7ATwBOAE8AT8BQAFBAUIBQAFCAUMBRAFFAUYBRAFGAUcBQwFCAUUBQwFFAUQBQgFBAUYBQgFGAUUBQQFAAUcBQQFHAUYBQAFDAUQBQAFEAUcBSAFJAUoBSAFKAUsBTAFNAU4BTAFOAU8BSwFKAU0BSwFNAUwBSgFJAU4BSgFOAU0BSQFIAU8BSQFPAU4BSAFLAUwBSAFMAU8BUAFRAVIBUAFSAVMBVAFVAVYBVAFWAVcBUwFSAVUBUwFVAVQBUgFRAVYBUgFWAVUBUQFQAVcBUQFXAVYBUAFTAVQBUAFUAVcBWAFZAVoBWAFaAVsBXAFdAV4BXAFeAV8BWwFaAV0BWwFdAVwBWgFZAV4BWgFeAV0BWQFYAV8BWQFfAV4BWAFbAVwBWAFcAV8BYAFhAWIBYAFiAWMBZAFlAWYBZAFmAWcBYwFiAWUBYwFlAWQBYgFhAWYBYgFmAWUBYQFgAWcBYQFnAWYBYAFjAWQBYAFkAWcBaAFpAWoBaAFqAWsBbAFtAW4BbAFuAW8BawFqAW0BawFtAWwBagFpAW4BagFuAW0BaQFoAW8BaQFvAW4BaAFrAWwBaAFsAW8BcAFxAXIBcAFyAXMBdAF1AXYBdAF2AXcBcwFyAXUBcwF1AXQBcgFxAXYBcgF2AXUBcQFwAXcBcQF3AXYBcAFzAXQBcAF0AXcBeAF5AXoBeAF6AXsBfAF9AX4BfAF+AX8BewF6AX0BewF9AXwBegF5AX4BegF+AX0BeQF4AX8BeQF/AX4BeAF7AXwBeAF8AX8BgAGBAYIBgAGCAYMBhAGFAYYBhAGGAYcBgwGCAYUBgwGFAYQBggGBAYYBggGGAYUBgQGAAYcBgQGHAYYBgAGDAYQBgAGEAYcBiAGJAYoBiAGKAYsBjAGNAY4BjAGOAY8BiwGKAY0BiwGNAYwBigGJAY4BigGOAY0BiQGIAY8BiQGPAY4BiAGLAYwBiAGMAY8BkAGRAZIBkAGSAZMBlAGVAZYBlAGWAZcBkwGSAZUBkwGVAZQBkgGRAZYBkgGWAZUBkQGQAZcBkQGXAZYBkAGTAZQBkAGUAZcBmAGZAZoBmAGaAZsBnAGdAZ4BnAGeAZ8BmwGaAZ0BmwGdAZwBmgGZAZ4BmgGeAZ0BmQGYAZ8BmQGfAZ4BmAGbAZwBmAGcAZ8BoAGhAaIBoAGiAaMBpAGlAaYBpAGmAacBowGiAaUBowGlAaQBogGhAaYBogGmAaUBoQGgAacBoQGnAaYBoAGjAaQBoAGkAacBqAGpAaoBqAGqAasBrAGtAa4BrAGuAa8BqwGqAa0BqwGtAawBqgGpAa4BqgGuAa0BqQGoAa8BqQGvAa4BqAGrAawBqAGsAa8BsAGxAbIBsAGyAbMBtAG1AbYBtAG2AbcBswGyAbUBswG1AbQBsgGxAbYBsgG2AbUBsQGwAbcBsQG3AbYBsAGzAbQBsAG0AbcBuAG5AboBuAG6AbsBvAG9Ab4BvAG+Ab8BuwG6Ab0BuwG9AbwBugG5Ab4BugG+Ab0BuQG4Ab8BuQG/Ab4BuAG7AbwBuAG8Ab8BwAHBAcIBwAHCAcMBxAHFAcYBxAHGAccBwwHCAcUBwwHFAcQBwgHBAcYBwgHGAcUBwQHAAccBwQHHAcYBwAHDAcQBwAHEAccByAHJAcoByAHKAcsBzAHNAc4BzAHOAc8BywHKAc0BywHNAcwBygHJAc4BygHOAc0ByQHIAc8ByQHPAc4ByAHLAcwByAHMAc8B0AHRAdIB0AHSAdMB1AHVAdYB1AHWAdcB0wHSAdUB0wHVAdQB0gHRAdYB0gHWAdUB0QHQAdcB0QHXAdYB0AHTAdQB0AHUAdcB2AHZAdoB2AHaAdsB3AHdAd4B3AHeAd8B2wHaAd0B2wHdAdwB2gHZAd4B2gHeAd0B2QHYAd8B2QHfAd4B2AHbAdwB2AHcAd8B"],["#8d432f",120,"aicAAJg8oCgAAJg8oCgAAMo9aicAAMo9aicIIMo9oCgIIMo9oCgIIJg8aicIIJg8aicAAAZHoCgAAAZHoCgAADdIaicAADdIaicIIDdIoCgIIDdIoCgIIAZHaicIIAZHODEAAJg8bjIAAJg8bjIAAMo9ODEAAMo9ODEIIMo9bjIIIMo9bjIIIJg8ODEIIJg8ODEAAAZHbjIAAAZHbjIAADdIODEAADdIODEIIDdIbjIIIDdIbjIIIAZHODEIIAZHkL4AABq9JMAAABq9JMAAADS+kL4AADS+kL6VFjS+JMCVFjS+JMCVFhq9kL6VFhq9fssAABq9Es0AABq9Es0AADS+fssAADS+fsuVFjS+Es2VFjS+Es2VFhq9fsuVFhq9bNgAABq9ANoAABq9ANoAADS+bNgAADS+bNiVFjS+ANqVFjS+ANqVFhq9bNiVFhq9WuUAABq97uYAABq97uYAADS+WuUAADS+WuWVFjS+7uaVFjS+7uaVFhq9WuWVFhq9SPIAABq93PMAABq93PMAADS+SPIAADS+SPKVFjS+3POVFjS+3POVFhq9SPKVFhq9Nv8AABq9ygAAABq9ygAAADS+Nv8AADS+Nv+VFjS+ygCVFjS+ygCVFhq9Nv+VFhq9JAwAABq9uA0AABq9uA0AADS+JAwAADS+JAyVFjS+uA2VFjS+uA2VFhq9JAyVFhq9EhkAABq9phoAABq9phoAADS+EhkAADS+EhmVFjS+phqVFjS+phqVFhq9EhmVFhq9ACYAABq9lCcAABq9lCcAADS+ACYAADS+ACaVFjS+lCeVFjS+lCeVFhq9ACaVFhq97jIAABq9gjQAABq9gjQAADS+7jIAADS+7jKVFjS+gjSVFjS+gjSVFhq97jKVFhq93D8AABq9cEEAABq9cEEAADS+3D8AADS+3D+VFjS+cEGVFjS+cEGVFhq93D+VFhq9AAABAAIAAAACAAMABAAFAAYABAAGAAcAAwACAAUAAwAFAAQAAgABAAYAAgAGAAUAAQAAAAcAAQAHAAYAAAADAAQAAAAEAAcACAAJAAoACAAKAAsADAANAA4ADAAOAA8ACwAKAA0ACwANAAwACgAJAA4ACgAOAA0ACQAIAA8ACQAPAA4ACAALAAwACAAMAA8AEAARABIAEAASABMAFAAVABYAFAAWABcAEwASABUAEwAVABQAEgARABYAEgAWABUAEQAQABcAEQAXABYAEAATABQAEAAUABcAGAAZABoAGAAaABsAHAAdAB4AHAAeAB8AGwAaAB0AGwAdABwAGgAZAB4AGgAeAB0AGQAYAB8AGQAfAB4AGAAbABwAGAAcAB8AIAAhACIAIAAiACMAJAAlACYAJAAmACcAIwAiACUAIwAlACQAIgAhACYAIgAmACUAIQAgACcAIQAnACYAIAAjACQAIAAkACcAKAApACoAKAAqACsALAAtAC4ALAAuAC8AKwAqAC0AKwAtACwAKgApAC4AKgAuAC0AKQAoAC8AKQAvAC4AKAArACwAKAAsAC8AMAAxADIAMAAyADMANAA1ADYANAA2ADcAMwAyADUAMwA1ADQAMgAxADYAMgA2ADUAMQAwADcAMQA3ADYAMAAzADQAMAA0ADcAOAA5ADoAOAA6ADsAPAA9AD4APAA+AD8AOwA6AD0AOwA9ADwAOgA5AD4AOgA+AD0AOQA4AD8AOQA/AD4AOAA7ADwAOAA8AD8AQABBAEIAQABCAEMARABFAEYARABGAEcAQwBCAEUAQwBFAEQAQgBBAEYAQgBGAEUAQQBAAEcAQQBHAEYAQABDAEQAQABEAEcASABJAEoASABKAEsATABNAE4ATABOAE8ASwBKAE0ASwBNAEwASgBJAE4ASgBOAE0ASQBIAE8ASQBPAE4ASABLAEwASABMAE8AUABRAFIAUABSAFMAVABVAFYAVABWAFcAUwBSAFUAUwBVAFQAUgBRAFYAUgBWAFUAUQBQAFcAUQBXAFYAUABTAFQAUABUAFcAWABZAFoAWABaAFsAXABdAF4AXABeAF8AWwBaAF0AWwBdAFwAWgBZAF4AWgBeAF0AWQBYAF8AWQBfAF4AWABbAFwAWABcAF8AYABhAGIAYABiAGMAZABlAGYAZABmAGcAYwBiAGUAYwBlAGQAYgBhAGYAYgBmAGUAYQBgAGcAYQBnAGYAYABjAGQAYABkAGcAaABpAGoAaABqAGsAbABtAG4AbABuAG8AawBqAG0AawBtAGwAagBpAG4AagBuAG0AaQBoAG8AaQBvAG4AaABrAGwAaABsAG8AcABxAHIAcAByAHMAdAB1AHYAdAB2AHcAcwByAHUAcwB1AHQAcgBxAHYAcgB2AHUAcQBwAHcAcQB3AHYAcABzAHQAcAB0AHcA"],["#42677b",144,"rLsqD32/9rsqD32/9rsqD4vKrLsqD4vKrLtRFIvK9rtRFIvK9rtRFH2/rLtRFH2/rLsqD8XM9rsqD8XM9rsqD9PXrLsqD9PXrLtRFNPX9rtRFNPX9rtRFMXMrLtRFMXMrLsqDw3a9rsqDw3a9rsqDxvlrLsqDxvlrLtRFBvl9rtRFBvl9rtRFA3arLtRFA3arLsqD1Xn9rsqD1Xn9rsqD2PyrLsqD2PyrLtRFGPy9rtRFGPy9rtRFFXnrLtRFFXnrLsqD5309rsqD5309rsqD6v/rLsqD6v/rLtRFKv/9rtRFKv/9rtRFJ30rLtRFJ30rLsqD+UB9rsqD+UB9rsqD/MMrLsqD/MMrLtRFPMM9rtRFPMM9rtRFOUBrLtRFOUBrLsqDy0P9rsqDy0P9rsqDzsarLsqDzsarLtRFDsa9rtRFDsa9rtRFC0PrLtRFC0PrLsqD3Uc9rsqD3Uc9rsqD4MnrLsqD4MnrLtRFIMn9rtRFIMn9rtRFHUcrLtRFHUcrLsqD70p9rsqD70p9rsqD8s0rLsqD8s0rLtRFMs09rtRFMs09rtRFL0prLtRFL0pCkQqD32/VEQqD32/VEQqD4vKCkQqD4vKCkRRFIvKVERRFIvKVERRFH2/CkRRFH2/CkQqD8XMVEQqD8XMVEQqD9PXCkQqD9PXCkRRFNPXVERRFNPXVERRFMXMCkRRFMXMCkQqDw3aVEQqDw3aVEQqDxvlCkQqDxvlCkRRFBvlVERRFBvlVERRFA3aCkRRFA3aCkQqD1XnVEQqD1XnVEQqD2PyCkQqD2PyCkRRFGPyVERRFGPyVERRFFXnCkRRFFXnCkQqD530VEQqD530VEQqD6v/CkQqD6v/CkRRFKv/VERRFKv/VERRFJ30CkRRFJ30CkQqD+UBVEQqD+UBVEQqD/MMCkQqD/MMCkRRFPMMVERRFPMMVERRFOUBCkRRFOUBCkQqDy0PVEQqDy0PVEQqDzsaCkQqDzsaCkRRFDsaVERRFDsaVERRFC0PCkRRFC0PCkQqD3UcVEQqD3UcVEQqD4MnCkQqD4MnCkRRFIMnVERRFIMnVERRFHUcCkRRFHUcCkQqD70pVEQqD70pVEQqD8s0CkQqD8s0CkRRFMs0VERRFMs0VERRFL0pCkRRFL0pAAABAAIAAAACAAMABAAFAAYABAAGAAcAAwACAAUAAwAFAAQAAgABAAYAAgAGAAUAAQAAAAcAAQAHAAYAAAADAAQAAAAEAAcACAAJAAoACAAKAAsADAANAA4ADAAOAA8ACwAKAA0ACwANAAwACgAJAA4ACgAOAA0ACQAIAA8ACQAPAA4ACAALAAwACAAMAA8AEAARABIAEAASABMAFAAVABYAFAAWABcAEwASABUAEwAVABQAEgARABYAEgAWABUAEQAQABcAEQAXABYAEAATABQAEAAUABcAGAAZABoAGAAaABsAHAAdAB4AHAAeAB8AGwAaAB0AGwAdABwAGgAZAB4AGgAeAB0AGQAYAB8AGQAfAB4AGAAbABwAGAAcAB8AIAAhACIAIAAiACMAJAAlACYAJAAmACcAIwAiACUAIwAlACQAIgAhACYAIgAmACUAIQAgACcAIQAnACYAIAAjACQAIAAkACcAKAApACoAKAAqACsALAAtAC4ALAAuAC8AKwAqAC0AKwAtACwAKgApAC4AKgAuAC0AKQAoAC8AKQAvAC4AKAArACwAKAAsAC8AMAAxADIAMAAyADMANAA1ADYANAA2ADcAMwAyADUAMwA1ADQAMgAxADYAMgA2ADUAMQAwADcAMQA3ADYAMAAzADQAMAA0ADcAOAA5ADoAOAA6ADsAPAA9AD4APAA+AD8AOwA6AD0AOwA9ADwAOgA5AD4AOgA+AD0AOQA4AD8AOQA/AD4AOAA7ADwAOAA8AD8AQABBAEIAQABCAEMARABFAEYARABGAEcAQwBCAEUAQwBFAEQAQgBBAEYAQgBGAEUAQQBAAEcAQQBHAEYAQABDAEQAQABEAEcASABJAEoASABKAEsATABNAE4ATABOAE8ASwBKAE0ASwBNAEwASgBJAE4ASgBOAE0ASQBIAE8ASQBPAE4ASABLAEwASABMAE8AUABRAFIAUABSAFMAVABVAFYAVABWAFcAUwBSAFUAUwBVAFQAUgBRAFYAUgBWAFUAUQBQAFcAUQBXAFYAUABTAFQAUABUAFcAWABZAFoAWABaAFsAXABdAF4AXABeAF8AWwBaAF0AWwBdAFwAWgBZAF4AWgBeAF0AWQBYAF8AWQBfAF4AWABbAFwAWABcAF8AYABhAGIAYABiAGMAZABlAGYAZABmAGcAYwBiAGUAYwBlAGQAYgBhAGYAYgBmAGUAYQBgAGcAYQBnAGYAYABjAGQAYABkAGcAaABpAGoAaABqAGsAbABtAG4AbABuAG8AawBqAG0AawBtAGwAagBpAG4AagBuAG0AaQBoAG8AaQBvAG4AaABrAGwAaABsAG8AcABxAHIAcAByAHMAdAB1AHYAdAB2AHcAcwByAHUAcwB1AHQAcgBxAHYAcgB2AHUAcQBwAHcAcQB3AHYAcABzAHQAcAB0AHcAeAB5AHoAeAB6AHsAfAB9AH4AfAB+AH8AewB6AH0AewB9AHwAegB5AH4AegB+AH0AeQB4AH8AeQB/AH4AeAB7AHwAeAB8AH8AgACBAIIAgACCAIMAhACFAIYAhACGAIcAgwCCAIUAgwCFAIQAggCBAIYAggCGAIUAgQCAAIcAgQCHAIYAgACDAIQAgACEAIcAiACJAIoAiACKAIsAjACNAI4AjACOAI8AiwCKAI0AiwCNAIwAigCJAI4AigCOAI0AiQCIAI8AiQCPAI4AiACLAIwAiACMAI8A"],["#acb9bc",584,"dLsvDyPC1LsvDyPC1LsvD2LCdLsvD2LCdLtMFGLC1LtMFGLC1LtMFCPCdLtMFCPCdLsvD+TE1LsvD+TE1LsvDyPFdLsvDyPFdLtMFCPF1LtMFCPF1LtMFOTEdLtMFOTEdLsvD6XH1LsvD6XH1LsvD+THdLsvD+THdLtMFOTH1LtMFOTH1LtMFKXHdLtMFKXHdLsvD2zP1LsvD2zP1LsvD6vPdLsvD6vPdLtMFKvP1LtMFKvP1LtMFGzPdLtMFGzPdLsvDy3S1LsvDy3S1LsvD2zSdLsvD2zSdLtMFGzS1LtMFGzS1LtMFC3SdLtMFC3SdLsvD+7U1LsvD+7U1LsvDyzVdLsvDyzVdLtMFCzV1LtMFCzV1LtMFO7UdLtMFO7UdLsvD7Tc1LsvD7Tc1LsvD/LcdLsvD/LcdLtMFPLc1LtMFPLc1LtMFLTcdLtMFLTcdLsvD3Tf1LsvD3Tf1LsvD7PfdLsvD7PfdLtMFLPf1LtMFLPf1LtMFHTfdLtMFHTfdLsvDzbi1LsvDzbi1LsvD3XidLsvD3XidLtMFHXi1LtMFHXi1LtMFDbidLtMFDbidLsvD/zp1LsvD/zp1LsvDzrqdLsvDzrqdLtMFDrq1LtMFDrq1LtMFPzpdLtMFPzpdLsvD73s1LsvD73s1LsvD/vsdLsvD/vsdLtMFPvs1LtMFPvs1LtMFL3sdLtMFL3sdLsvD33v1LsvD33v1LsvD7zvdLsvD7zvdLtMFLzv1LtMFLzv1LtMFH3vdLtMFH3vdLsvD0P31LsvD0P31LsvD4P3dLsvD4P3dLtMFIP31LtMFIP31LtMFEP3dLtMFEP3dLsvDwX61LsvDwX61LsvD0P6dLsvD0P6dLtMFEP61LtMFEP61LtMFAX6dLtMFAX6dLsvD8b81LsvD8b81LsvDwT9dLsvDwT9dLtMFAT91LtMFAT91LtMFMb8dLtMFMb8dLsvD4wE1LsvD4wE1LsvD8sEdLsvD8sEdLtMFMsE1LtMFMsE1LtMFIwEdLtMFIwEdLsvD0wH1LsvD0wH1LsvD4sHdLsvD4sHdLtMFIsH1LtMFIsH1LtMFEwHdLtMFEwHdLsvDw0K1LsvDw0K1LsvD00KdLsvD00KdLtMFE0K1LtMFE0K1LtMFA0KdLtMFA0KdLsvD9MR1LsvD9MR1LsvDxISdLsvDxISdLtMFBIS1LtMFBIS1LtMFNMRdLtMFNMRdLsvD5UU1LsvD5UU1LsvD9QUdLsvD9QUdLtMFNQU1LtMFNQU1LtMFJUUdLtMFJUUdLsvD1YX1LsvD1YX1LsvD5QXdLsvD5QXdLtMFJQX1LtMFJQX1LtMFFYXdLtMFFYXdLsvDxwf1LsvDxwf1LsvD1ofdLsvD1ofdLtMFFof1LtMFFof1LtMFBwfdLtMFBwfdLsvD9wh1LsvD9wh1LsvDxsidLsvDxsidLtMFBsi1LtMFBsi1LtMFNwhdLtMFNwhdLsvD50k1LsvD50k1LsvD9wkdLsvD9wkdLtMFNwk1LtMFNwk1LtMFJ0kdLtMFJ0kdLsvD2Qs1LsvD2Qs1LsvD6MsdLsvD6MsdLtMFKMs1LtMFKMs1LtMFGQsdLtMFGQsdLsvDyUv1LsvDyUv1LsvD2QvdLsvD2QvdLtMFGQv1LtMFGQv1LtMFCUvdLtMFCUvdLsvD+Yx1LsvD+Yx1LsvDyUydLsvDyUydLtMFCUy1LtMFCUy1LtMFOYxdLtMFOYxLEQvDyPCjEQvDyPCjEQvD2LCLEQvD2LCLERMFGLCjERMFGLCjERMFCPCLERMFCPCLEQvD+TEjEQvD+TEjEQvDyPFLEQvDyPFLERMFCPFjERMFCPFjERMFOTELERMFOTELEQvD6XHjEQvD6XHjEQvD+THLEQvD+THLERMFOTHjERMFOTHjERMFKXHLERMFKXHLEQvD2zPjEQvD2zPjEQvD6vPLEQvD6vPLERMFKvPjERMFKvPjERMFGzPLERMFGzPLEQvDy3SjEQvDy3SjEQvD2zSLEQvD2zSLERMFGzSjERMFGzSjERMFC3SLERMFC3SLEQvD+7UjEQvD+7UjEQvDyzVLEQvDyzVLERMFCzVjERMFCzVjERMFO7ULERMFO7ULEQvD7TcjEQvD7TcjEQvD/LcLEQvD/LcLERMFPLcjERMFPLcjERMFLTcLERMFLTcLEQvD3TfjEQvD3TfjEQvD7PfLEQvD7PfLERMFLPfjERMFLPfjERMFHTfLERMFHTfLEQvDzbijEQvDzbijEQvD3XiLEQvD3XiLERMFHXijERMFHXijERMFDbiLERMFDbiLEQvD/zpjEQvD/zpjEQvDzrqLEQvDzrqLERMFDrqjERMFDrqjERMFPzpLERMFPzpLEQvD73sjEQvD73sjEQvD/vsLEQvD/vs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CwAKAA0ACwANAAwACgAJAA4ACgAOAA0ACQAIAA8ACQAPAA4ACAALAAwACAAMAA8AEAARABIAEAASABMAFAAVABYAFAAWABcAEwASABUAEwAVABQAEgARABYAEgAWABUAEQAQABcAEQAXABYAEAATABQAEAAUABcAGAAZABoAGAAaABsAHAAdAB4AHAAeAB8AGwAaAB0AGwAdABwAGgAZAB4AGgAeAB0AGQAYAB8AGQAfAB4AGAAbABwAGAAcAB8AIAAhACIAIAAiACMAJAAlACYAJAAmACcAIwAiACUAIwAlACQAIgAhACYAIgAmACUAIQAgACcAIQAnACYAIAAjACQAIAAkACcAKAApACoAKAAqACsALAAtAC4ALAAuAC8AKwAqAC0AKwAtACwAKgApAC4AKgAuAC0AKQAoAC8AKQAvAC4AKAArACwAKAAsAC8AMAAxADIAMAAyADMANAA1ADYANAA2ADcAMwAyADUAMwA1ADQAMgAxADYAMgA2ADUAMQAwADcAMQA3ADYAMAAzADQAMAA0ADcAOAA5ADoAOAA6ADsAPAA9AD4APAA+AD8AOwA6AD0AOwA9ADwAOgA5AD4AOgA+AD0AOQA4AD8AOQA/AD4AOAA7ADwAOAA8AD8AQABBAEIAQABCAEMARABFAEYARABGAEcAQwBCAEUAQwBFAEQAQgBBAEYAQgBGAEUAQQBAAEcAQQBHAEYAQABDAEQAQABEAEcASABJAEoASABKAEsATABNAE4ATABOAE8ASwBKAE0ASwBNAEwASgBJAE4ASgBOAE0ASQBIAE8ASQBPAE4ASABLAEwASABMAE8AUABRAFIAUABSAFMAVABVAFYAVABWAFcAUwBSAFUAUwBVAFQAUgBRAFYAUgBWAFUAUQBQAFcAUQBXAFYAUABTAFQAUABUAFcAWABZAFoAWABaAFsAXABdAF4AXABeAF8AWwBaAF0AWwBdAFwAWgBZAF4AWgBeAF0AWQBYAF8AWQBfAF4AWABbAFwAWABcAF8AYABhAGIAYABiAGMAZABlAGYAZABmAGcAYwBiAGUAYwBlAGQAYgBhAGYAYgBmAGUAYQBgAGcAYQBnAGYAYABjAGQAYABkAGcAaABpAGoAaABqAGsAbABtAG4AbABuAG8AawBqAG0AawBtAGwAagBpAG4AagBuAG0AaQBoAG8AaQBvAG4AaABrAGwAaABsAG8AcABxAHIAcAByAHMAdAB1AHYAdAB2AHcAcwByAHUAcwB1AHQAcgBxAHYAcgB2AHUAcQBwAHcAcQB3AHYAcABzAHQAcAB0AHcAeAB5AHoAeAB6AHsAfAB9AH4AfAB+AH8AewB6AH0AewB9AHwAegB5AH4AegB+AH0AeQB4AH8AeQB/AH4AeAB7AHwAeAB8AH8AgACBAIIAgACCAIMAhACFAIYAhACGAIcAgwCCAIUAgwCFAIQAggCBAIYAggCGAIUAgQCAAIcAgQCHAIYAgACDAIQAgACEAIcAiACJAIoAiACKAIsAjACNAI4AjACOAI8AiwCKAI0AiwCNAIwAigCJAI4AigCOAI0AiQCIAI8AiQCPAI4AiACLAIwAiACMAI8AkACRAJIAkACSAJMAlACVAJYAlACWAJcAkwCSAJUAkwCVAJQAkgCRAJYAkgCWAJUAkQCQAJcAkQCXAJYAkACTAJQAkACUAJcAmACZAJoAmACaAJsAnACdAJ4AnACeAJ8AmwCaAJ0AmwCdAJwAmgCZAJ4AmgCeAJ0AmQCYAJ8AmQCfAJ4AmACbAJwAmACcAJ8AoAChAKIAoACiAKMApAClAKYApACmAKcAowCiAKUAowClAKQAogChAKYAogCmAKUAoQCgAKcAoQCnAKYAoACjAKQAoACkAKcAqACpAKoAqACqAKsArACtAK4ArACuAK8AqwCqAK0AqwCtAKwAqgCpAK4AqgCuAK0AqQCoAK8AqQCvAK4AqACrAKwAqACsAK8AsACxALIAsACyALMAtAC1ALYAtAC2ALcAswCyALUAswC1ALQAsgCxALYAsgC2ALUAsQCwALcAsQC3ALYAsACzALQAsAC0ALcAuAC5ALoAuAC6ALsAvAC9AL4AvAC+AL8AuwC6AL0AuwC9ALwAugC5AL4AugC+AL0AuQC4AL8AuQC/AL4AuAC7ALwAuAC8AL8AwADBAMIAwADCAMMAxADFAMYAxADGAMcAwwDCAMUAwwDFAMQAwgDBAMYAwgDGAMUAwQDAAMcAwQDHAMYAwADDAMQAwADEAMcAyADJAMoAyADKAMsAzADNAM4AzADOAM8AywDKAM0AywDNAMwAygDJAM4AygDOAM0AyQDIAM8AyQDPAM4AyADLAMwAyADMAM8A0ADRANIA0ADSANMA1ADVANYA1ADWANcA0wDSANUA0wDVANQA0gDRANYA0gDWANUA0QDQANcA0QDXANYA0ADTANQA0ADUANcA2ADZANoA2ADaANsA3ADdAN4A3ADeAN8A2wDaAN0A2wDdANwA2gDZAN4A2gDeAN0A2QDYAN8A2QDfAN4A2ADbANwA2ADcAN8A4ADhAOIA4ADiAOMA5ADlAOYA5ADmAOcA4wDiAOUA4wDlAOQA4gDhAOYA4gDmAOUA4QDgAOcA4QDnAOYA4ADjAOQA4ADkAOcA6ADpAOoA6ADqAOsA7ADtAO4A7ADuAO8A6wDqAO0A6wDtAOwA6gDpAO4A6gDuAO0A6QDoAO8A6QDvAO4A6ADrAOwA6ADsAO8A8ADxAPIA8ADyAPMA9AD1APYA9AD2APcA8wDyAPUA8wD1APQA8gDxAPYA8gD2APUA8QDwAPcA8QD3APYA8ADzAPQA8AD0APcA+AD5APoA+AD6APsA/AD9AP4A/AD+AP8A+wD6AP0A+wD9APwA+gD5AP4A+gD+AP0A+QD4AP8A+QD/AP4A+AD7APwA+AD8AP8AAAEBAQIBAAECAQMBBAEFAQYBBAEGAQcBAwECAQUBAwEFAQQBAgEBAQYBAgEGAQUBAQEAAQcBAQEHAQYBAAEDAQQBAAEEAQcBCAEJAQoBCAEKAQsBDAENAQ4BDAEOAQ8BCwEKAQ0BCwENAQwBCgEJAQ4BCgEOAQ0BCQEIAQ8BCQEPAQ4BCAELAQwBCAEMAQ8BEAERARIBEAESARMBFAEVARYBFAEWARcBEwESARUBEwEVARQBEgERARYBEgEWARUBEQEQARcBEQEXARYBEAETARQBEAEUARcBGAEZARoBGAEaARsBHAEdAR4BHAEeAR8BGwEaAR0BGwEdARwBGgEZAR4BGgEeAR0BGQEYAR8BGQEfAR4BGAEbARwBGAEcAR8BIAEhASIBIAEiASMBJAElASYBJAEmAScBIwEiASUBIwElASQBIgEhASYBIgEmASUBIQEgAScBIQEnASYBIAEjASQBIAEkAScBKAEpASoBKAEqASsBLAEtAS4BLAEuAS8BKwEqAS0BKwEtASwBKgEpAS4BKgEuAS0BKQEoAS8BKQEvAS4BKAErASwBKAEsAS8BMAExATIBMAEyATMBNAE1ATYBNAE2ATcBMwEyATUBMwE1ATQBMgExATYBMgE2ATUBMQEwATcBMQE3ATYBMAEzATQBMAE0ATcBOAE5AToBOAE6ATsBPAE9AT4BPAE+AT8BOwE6AT0BOwE9ATwBOgE5AT4BOgE+AT0BOQE4AT8BOQE/AT4BOAE7ATwBOAE8AT8BQAFBAUIBQAFCAUMBRAFFAUYBRAFGAUcBQwFCAUUBQwFFAUQBQgFBAUYBQgFGAUUBQQFAAUcBQQFHAUYBQAFDAUQBQAFEAUcBSAFJAUoBSAFKAUsBTAFNAU4BTAFOAU8BSwFKAU0BSwFNAUwBSgFJAU4BSgFOAU0BSQFIAU8BSQFPAU4BSAFLAUwBSAFMAU8BUAFRAVIBUAFSAVMBVAFVAVYBVAFWAVcBUwFSAVUBUwFVAVQBUgFRAVYBUgFWAVUBUQFQAVcBUQFXAVYBUAFTAVQBUAFUAVcBWAFZAVoBWAFaAVsBXAFdAV4BXAFeAV8BWwFaAV0BWwFdAVwBWgFZAV4BWgFeAV0BWQFYAV8BWQFfAV4BWAFbAVwBWAFcAV8BYAFhAWIBYAFiAWMBZAFlAWYBZAFmAWcBYwFiAWUBYwFlAWQBYgFhAWYBYgFmAWUBYQFgAWcBYQFnAWYBYAFjAWQBYAFkAWcBaAFpAWoBaAFqAWsBbAFtAW4BbAFuAW8BawFqAW0BawFtAWwBagFpAW4BagFuAW0BaQFoAW8BaQFvAW4BaAFrAWwBaAFsAW8BcAFxAXIBcAFyAXMBdAF1AXYBdAF2AXcBcwFyAXUBcwF1AXQBcgFxAXYBcgF2AXUBcQFwAXcBcQF3AXYBcAFzAXQBcAF0AXcBeAF5AXoBeAF6AXsBfAF9AX4BfAF+AX8BewF6AX0BewF9AXwBegF5AX4BegF+AX0BeQF4AX8BeQF/AX4BeAF7AXwBeAF8AX8BgAGBAYIBgAGCAYMBhAGFAYYBhAGGAYcBgwGCAYUBgwGFAYQBggGBAYYBggGGAYUBgQGAAYcBgQGHAYYBgAGDAYQBgAGEAYcBiAGJAYoBiAGKAYsBjAGNAY4BjAGOAY8BiwGKAY0BiwGNAYwBigGJAY4BigGOAY0BiQGIAY8BiQGPAY4BiAGLAYwBiAGMAY8BkAGRAZIBkAGSAZMBlAGVAZYBlAGWAZcBkwGSAZUBkwGVAZQBkgGRAZYBkgGWAZUBkQGQAZcBkQGXAZYBkAGTAZQBkAGUAZcBmAGZAZoBmAGaAZsBnAGdAZ4BnAGeAZ8BmwGaAZ0BmwGdAZwBmgGZAZ4BmgGeAZ0BmQGYAZ8BmQGfAZ4BmAGbAZwBmAGcAZ8BoAGhAaIBoAGiAaMBpAGlAaYBpAGmAacBowGiAaUBowGlAaQBogGhAaYBogGmAaUBoQGgAacBoQGnAaYBoAGjAaQBoAGkAacBqAGpAaoBqAGqAasBrAGtAa4BrAGuAa8BqwGqAa0BqwGtAawBqgGpAa4BqgGuAa0BqQGoAa8BqQGvAa4BqAGrAawBqAGsAa8BsAGxAbIBsAGyAbMBtAG1AbYBtAG2AbcBswGyAbUBswG1AbQBsgGxAbYBsgG2AbUBsQGwAbcBsQG3AbYBsAGzAbQBsAG0AbcBuAG5AboBuAG6AbsBvAG9Ab4BvAG+Ab8BuwG6Ab0BuwG9AbwBugG5Ab4BugG+Ab0BuQG4Ab8BuQG/Ab4BuAG7AbwBuAG8Ab8BwAHBAcIBwAHCAcMBxAHFAcYBxAHGAccBwwHCAcUBwwHFAcQBwgHBAcYBwgHGAcUBwQHAAccBwQHHAcYBwAHDAcQBwAHEAccByAHJAcoByAHKAcsBzAHNAc4BzAHOAc8BywHKAc0BywHNAcwBygHJAc4BygHOAc0ByQHIAc8ByQHPAc4ByAHLAcwByAHMAc8B0AHRAdIB0AHSAdMB1AHVAdYB1AHWAdcB0wHSAdUB0wHVAdQB0gHRAdYB0gHWAdUB0QHQAdcB0QHXAdYB0AHTAdQB0AHUAdcB2AHZAdoB2AHaAdsB3AHdAd4B3AHeAd8B2wHaAd0B2wHdAdwB2gHZAd4B2gHeAd0B2QHYAd8B2QHfAd4B2AHbAdwB2AHcAd8B4AHhAeIB4AHiAeMB5AHlAeYB5AHmAecB4wHiAeUB4wHlAeQB4gHhAeYB4gHmAeUB4QHgAecB4QHnAeYB4AHjAeQB4AHkAecB6AHpAeoB6AHqAesB7AHtAe4B7AHuAe8B6wHqAe0B6wHtAewB6gHpAe4B6gHuAe0B6QHoAe8B6QHvAe4B6AHrAewB6AHsAe8B8AHxAfIB8AHyAfMB9AH1AfYB9AH2AfcB8wHyAfUB8wH1AfQB8gHxAfYB8gH2AfUB8QHwAfcB8QH3AfYB8AHzAfQB8AH0AfcB+AH5AfoB+AH6AfsB/AH9Af4B/AH+Af8B+wH6Af0B+wH9AfwB+gH5Af4B+gH+Af0B+QH4Af8B+QH/Af4B+AH7AfwB+AH8Af8BAAIBAgICAAICAgMCBAIFAgYCBAIGAgcCAwICAgUCAwIFAgQCAgIBAgYCAgIGAgUCAQIAAgcCAQIHAgYCAAIDAgQCAAIEAgcCCAIJAgoCCAIKAgsCDAINAg4CDAIOAg8CCwIKAg0CCwINAgwCCgIJAg4CCgIOAg0CCQIIAg8CCQIPAg4CCAILAgwCCAIMAg8CEAIRAhICEAISAhMCFAIVAhYCFAIWAhcCEwISAhUCEwIVAhQCEgIRAhYCEgIWAhUCEQIQAhcCEQIXAhYCEAITAhQCEAIUAhcCGAIZAhoCGAIaAhsCHAIdAh4CHAIeAh8CGwIaAh0CGwIdAhwCGgIZAh4CGgIeAh0CGQIYAh8CGQIfAh4CGAIbAhwCGAIcAh8CIAIhAiICIAIiAiMCJAIlAiYCJAImAicCIwIiAiUCIwIlAiQCIgIhAiYCIgImAiUCIQIgAicCIQInAiYCIAIjAiQCIAIkAicCKAIpAioCKAIqAisCLAItAi4CLAIuAi8CKwIqAi0CKwItAiwCKgIpAi4CKgIuAi0CKQIoAi8CKQIvAi4CKAIrAiwCKAIsAi8CMAIxAjICMAIyAjMCNAI1AjYCNAI2AjcCMwIyAjUCMwI1AjQCMgIxAjYCMgI2AjUCMQIwAjcCMQI3AjYCMAIzAjQCMAI0AjcCOAI5AjoCOAI6AjsCPAI9Aj4CPAI+Aj8COwI6Aj0COwI9AjwCOgI5Aj4COgI+Aj0COQI4Aj8COQI/Aj4COAI7AjwCOAI8Aj8CQAJBAkICQAJCAkMCRAJFAkYCRAJGAkcCQwJCAkUCQwJFAkQCQgJBAkYCQgJGAkUCQQJAAkcCQQJHAkYCQAJDAkQCQAJEAkcC"],["#af1829",32,"m8b4BuZHJ8j4BuZHJ8j4BgZIm8b4BgZIm8agDgZIJ8igDgZIJ8igDuZHm8agDuZH4Nb4BuZHbNj4BuZHbNj4BgZI4Nb4BgZI4NagDgZIbNigDgZIbNigDuZH4NagDuZH9Bf4BuZHgBn4BuZHgBn4BgZI9Bf4BgZI9BegDgZIgBmgDgZIgBmgDuZH9BegDuZHOSj4BuZHxSn4BuZHxSn4BgZIOSj4BgZIOSigDgZIxSmgDgZIxSmgDuZHOSigDuZHAAABAAIAAAACAAMABAAFAAYABAAGAAcAAwACAAUAAwAFAAQAAgABAAYAAgAGAAUAAQAAAAcAAQAHAAYAAAADAAQAAAAEAAcACAAJAAoACAAKAAsADAANAA4ADAAOAA8ACwAKAA0ACwANAAwACgAJAA4ACgAOAA0ACQAIAA8ACQAPAA4ACAALAAwACAAMAA8AEAARABIAEAASABMAFAAVABYAFAAWABcAEwASABUAEwAVABQAEgARABYAEgAWABUAEQAQABcAEQAXABYAEAATABQAEAAUABcAGAAZABoAGAAaABsAHAAdAB4AHAAeAB8AGwAaAB0AGwAdABwAGgAZAB4AGgAeAB0AGQAYAB8AGQAfAB4AGAAbABwAGAAcAB8A"],["#ffedbc",48,"tOijC/1NrAejC/1NrAejCxFOtOijCxFOtOjFCxFOrAfFCxFOrAfFC/1NtOjFC/1NwukVC59MQuoVC59MQuoVCyFNwukVCyFNwukuCyFNQuouCyFNQuouC59MwukuC59MIPAVC59MofAVC59MofAVCyFNIPAVCyFNIPAuCyFNofAuCyFNofAuC59MIPAuC59M7/cVC59McPgVC59McPgVCyFN7/cVCyFN7/cuCyFNcPguCyFNcPguC59M7/cuC59MwP8VC59MQAAVC59MQAAVCyFNwP8VCyFNwP8uCyFNQAAuCyFNQAAuC59MwP8uC59MHgYVC59MngYVC59MngYVCyFNHgYVCyFNHgYuCyFNngYuCyFNngYuC59MHgYuC59MAAABAAIAAAACAAMABAAFAAYABAAGAAcAAwACAAUAAwAFAAQAAgABAAYAAgAGAAUAAQAAAAcAAQAHAAYAAAADAAQAAAAEAAcACAAJAAoACAAKAAsADAANAA4ADAAOAA8ACwAKAA0ACwANAAwACgAJAA4ACgAOAA0ACQAIAA8ACQAPAA4ACAALAAwACAAMAA8AEAARABIAEAASABMAFAAVABYAFAAWABcAEwASABUAEwAVABQAEgARABYAEgAWABUAEQAQABcAEQAXABYAEAATABQAEAAUABcAGAAZABoAGAAaABsAHAAdAB4AHAAeAB8AGwAaAB0AGwAdABwAGgAZAB4AGgAeAB0AGQAYAB8AGQAfAB4AGAAbABwAGAAcAB8AIAAhACIAIAAiACMAJAAlACYAJAAmACcAIwAiACUAIwAlACQAIgAhACYAIgAmACUAIQAgACcAIQAnACYAIAAjACQAIAAkACcAKAApACoAKAAqACsALAAtAC4ALAAuAC8AKwAqAC0AKwAtACwAKgApAC4AKgAuAC0AKQAoAC8AKQAvAC4AKAArACwAKAAsAC8A"]],"mercy":[["#f0e3cc",120,"n/O1Avn/wfe1Avn/wfe1AukAn/O1AukAn/MKA+kAwfcKA+kAwfcKA/n/n/MKA/n/n/McCvn/wfccCvn/wfccCukAn/McCukAn/NxCukAwfdxCukAwfdxCvn/n/NxCvn/n/MFEvn/wfcFEvn/wfcFEukAn/MFEukAn/NaEukAwfdaEukAwfdaEvn/n/NaEvn/qu21Avn/zPG1Avn/zPG1AukAqu21AukAqu0KA+kAzPEKA+kAzPEKA/n/qu0KA/n/qu0cCvn/zPEcCvn/zPEcCukAqu0cCukAqu1xCukAzPFxCukAzPFxCvn/qu1xCvn/qu0FEvn/zPEFEvn/zPEFEukAqu0FEukAqu1aEukAzPFaEukAzPFaEvn/qu1aEvn/tee1Avn/1+u1Avn/1+u1AukAtee1AukAtecKA+kA1+sKA+kA1+sKA/n/tecKA/n/teccCvn/1+scCvn/1+scCukAteccCukAtedxCukA1+txCukA1+txCvn/tedxCvn/tecFEvn/1+sFEvn/1+sFEukAtecFEukAtedaEukA1+taEukA1+taEvn/tedaEvn/NA61Avn/VhK1Avn/VhK1AukANA61AukANA4KA+kAVhIKA+kAVhIKA/n/NA4KA/n/NA4cCvn/VhIcCvn/VhIcCukANA4cCukANA5xCukAVhJxCukAVhJxCvn/NA5xCvn/NA4FEvn/VhIFEvn/VhIFEukANA4FEukANA5aEukAVhJaEukAVhJaEvn/NA5aEvn/KRS1Avn/Sxi1Avn/Sxi1AukAKRS1AukAKRQKA+kASxgKA+kASxgKA/n/KRQKA/n/KRQcCvn/SxgcCvn/SxgcCukAKRQcCukAKRRxCukASxhxCukASxhxCvn/KRRxCvn/KRQFEvn/SxgFEvn/SxgFEukAKRQFEukAKRRaEukASxhaEukASxhaEvn/KRRaEvn/AAABAAIAAAACAAMABAAFAAYABAAGAAcAAwACAAUAAwAFAAQAAgABAAYAAgAGAAUAAQAAAAcAAQAHAAYAAAADAAQAAAAEAAcACAAJAAoACAAKAAsADAANAA4ADAAOAA8ACwAKAA0ACwANAAwACgAJAA4ACgAOAA0ACQAIAA8ACQAPAA4ACAALAAwACAAMAA8AEAARABIAEAASABMAFAAVABYAFAAWABcAEwASABUAEwAVABQAEgARABYAEgAWABUAEQAQABcAEQAXABYAEAATABQAEAAUABcAGAAZABoAGAAaABsAHAAdAB4AHAAeAB8AGwAaAB0AGwAdABwAGgAZAB4AGgAeAB0AGQAYAB8AGQAfAB4AGAAbABwAGAAcAB8AIAAhACIAIAAiACMAJAAlACYAJAAmACcAIwAiACUAIwAlACQAIgAhACYAIgAmACUAIQAgACcAIQAnACYAIAAjACQAIAAkACcAKAApACoAKAAqACsALAAtAC4ALAAuAC8AKwAqAC0AKwAtACwAKgApAC4AKgAuAC0AKQAoAC8AKQAvAC4AKAArACwAKAAsAC8AMAAxADIAMAAyADMANAA1ADYANAA2ADcAMwAyADUAMwA1ADQAMgAxADYAMgA2ADUAMQAwADcAMQA3ADYAMAAzADQAMAA0ADcAOAA5ADoAOAA6ADsAPAA9AD4APAA+AD8AOwA6AD0AOwA9ADwAOgA5AD4AOgA+AD0AOQA4AD8AOQA/AD4AOAA7ADwAOAA8AD8AQABBAEIAQABCAEMARABFAEYARABGAEcAQwBCAEUAQwBFAEQAQgBBAEYAQgBGAEUAQQBAAEcAQQBHAEYAQABDAEQAQABEAEcASABJAEoASABKAEsATABNAE4ATABOAE8ASwBKAE0ASwBNAEwASgBJAE4ASgBOAE0ASQBIAE8ASQBPAE4ASABLAEwASABMAE8AUABRAFIAUABSAFMAVABVAFYAVABWAFcAUwBSAFUAUwBVAFQAUgBRAFYAUgBWAFUAUQBQAFcAUQBXAFYAUABTAFQAUABUAFcAWABZAFoAWABaAFsAXABdAF4AXABeAF8AWwBaAF0AWwBdAFwAWgBZAF4AWgBeAF0AWQBYAF8AWQBfAF4AWABbAFwAWABcAF8AYABhAGIAYABiAGMAZABlAGYAZABmAGcAYwBiAGUAYwBlAGQAYgBhAGYAYgBmAGUAYQBgAGcAYQBnAGYAYABjAGQAYABkAGcAaABpAGoAaABqAGsAbABtAG4AbABuAG8AawBqAG0AawBtAGwAagBpAG4AagBuAG0AaQBoAG8AaQBvAG4AaABrAGwAaABsAG8AcABxAHIAcAByAHMAdAB1AHYAdAB2AHcAcwByAHUAcwB1AHQAcgBxAHYAcgB2AHUAcQBwAHcAcQB3AHYAcABzAHQAcAB0AHcA"],["#485257",296,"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AwACAAUAAwAFAAQAAgABAAYAAgAGAAUAAQAAAAcAAQAHAAYAAAADAAQAAAAEAAcACAAJAAoACAAKAAsADAANAA4ADAAOAA8ACwAKAA0ACwANAAwACgAJAA4ACgAOAA0ACQAIAA8ACQAPAA4ACAALAAwACAAMAA8AEAARABIAEAASABMAFAAVABYAFAAWABcAEwASABUAEwAVABQAEgARABYAEgAWABUAEQAQABcAEQAXABYAEAATABQAEAAUABcAGAAZABoAGAAaABsAHAAdAB4AHAAeAB8AGwAaAB0AGwAdABwAGgAZAB4AGgAeAB0AGQAYAB8AGQAfAB4AGAAbABwAGAAcAB8AIAAhACIAIAAiACMAJAAlACYAJAAmACcAIwAiACUAIwAlACQAIgAhACYAIgAmACUAIQAgACcAIQAnACYAIAAjACQAIAAkACcAKAApACoAKAAqACsALAAtAC4ALAAuAC8AKwAqAC0AKwAtACwAKgApAC4AKgAuAC0AKQAoAC8AKQAvAC4AKAArACwAKAAsAC8AMAAxADIAMAAyADMANAA1ADYANAA2ADcAMwAyADUAMwA1ADQAMgAxADYAMgA2ADUAMQAwADcAMQA3ADYAMAAzADQAMAA0ADcAOAA5ADoAOAA6ADsAPAA9AD4APAA+AD8AOwA6AD0AOwA9ADwAOgA5AD4AOgA+AD0AOQA4AD8AOQA/AD4AOAA7ADwAOAA8AD8AQABBAEIAQABCAEMARABFAEYARABGAEcAQwBCAEUAQwBFAEQAQgBBAEYAQgBGAEUAQQBAAEcAQQBHAEYAQABDAEQAQABEAEcASABJAEoASABKAEsATABNAE4ATABOAE8ASwBKAE0ASwBNAEwASgBJAE4ASgBOAE0ASQBIAE8ASQBPAE4ASABLAEwASABMAE8AUABRAFIAUABSAFMAVABVAFYAVABWAFcAUwBSAFUAUwBVAFQAUgBRAFYAUgBWAFUAUQBQAFcAUQBXAFYAUABTAFQAUABUAFcAWABZAFoAWABaAFsAXABdAF4AXABeAF8AWwBaAF0AWwBdAFwAWgBZAF4AWgBeAF0AWQBYAF8AWQBfAF4AWABbAFwAWABcAF8AYABhAGIAYABiAGMAZABlAGYAZABmAGcAYwBiAGUAYwBlAGQAYgBhAGYAYgBmAGUAYQBgAGcAYQBnAGYAYABjAGQAYABkAGcAaABpAGoAaABqAGsAbABtAG4AbABuAG8AawBqAG0AawBtAGwAagBpAG4AagBuAG0AaQBoAG8AaQBvAG4AaABrAGwAaABsAG8AcABxAHIAcAByAHMAdAB1AHYAdAB2AHcAcwByAHUAcwB1AHQAcgBxAHYAcgB2AHUAcQBwAHcAcQB3AHYAcABzAHQAcAB0AHcAeAB5AHoAeAB6AHsAfAB9AH4AfAB+AH8AewB6AH0AewB9AHwAegB5AH4AegB+AH0AeQB4AH8AeQB/AH4AeAB7AHwAeAB8AH8AgACBAIIAgACCAIMAhACFAIYAhACGAIcAgwCCAIUAgwCFAIQAggCBAIYAggCGAIUAgQCAAIcAgQCHAIYAgACDAIQAgACEAIcAiACJAIoAiACKAIsAjACNAI4AjACOAI8AiwCKAI0AiwCNAIwAigCJAI4AigCOAI0AiQCIAI8AiQCPAI4AiACLAIwAiACMAI8AkACRAJIAkACSAJMAlACVAJYAlACWAJcAkwCSAJUAkwCVAJQAkgCRAJYAkgCWAJUAkQCQAJcAkQCXAJYAkACTAJQAkACUAJcAmACZAJoAmACaAJsAnACdAJ4AnACeAJ8AmwCaAJ0AmwCdAJwAmgCZAJ4AmgCeAJ0AmQCYAJ8AmQCfAJ4AmACbAJwAmACcAJ8AoAChAKIAoACiAKMApAClAKYApACmAKcAowCiAKUAowClAKQAogChAKYAogCmAKUAoQCgAKcAoQCnAKYAoACjAKQAoACkAKcAqACpAKoAqACqAKsArACtAK4ArACuAK8AqwCqAK0AqwCtAKwAqgCpAK4AqgCuAK0AqQCoAK8AqQCvAK4AqACrAKwAqACsAK8AsACxALIAsACyALMAtAC1ALYAtAC2ALcAswCyALUAswC1ALQAsgCxALYAsgC2ALUAsQCwALcAsQC3ALYAsACzALQAsAC0ALcAuAC5ALoAuAC6ALsAvAC9AL4AvAC+AL8AuwC6AL0AuwC9ALwAugC5AL4AugC+AL0AuQC4AL8AuQC/AL4AuAC7ALwAuAC8AL8AwADBAMIAwADCAMMAxADFAMYAxADGAMcAwwDCAMUAwwDFAMQAwgDBAMYAwgDGAMUAwQDAAMcAwQDHAMYAwADDAMQAwADEAMcAyADJAMoAyADKAMsAzADNAM4AzADOAM8AywDKAM0AywDNAMwAygDJAM4AygDOAM0AyQDIAM8AyQDPAM4AyADLAMwAyADMAM8A0ADRANIA0ADSANMA1ADVANYA1ADWANcA0wDSANUA0wDVANQA0gDRANYA0gDWANUA0QDQANcA0QDXANYA0ADTANQA0ADUANcA2ADZANoA2ADaANsA3ADdAN4A3ADeAN8A2wDaAN0A2wDdANwA2gDZAN4A2gDeAN0A2QDYAN8A2QDfAN4A2ADbANwA2ADcAN8A4ADhAOIA4ADiAOMA5ADlAOYA5ADmAOcA4wDiAOUA4wDlAOQA4gDhAOYA4gDmAOUA4QDgAOcA4QDnAOYA4ADjAOQA4ADkAOcA6ADpAOoA6ADqAOsA7ADtAO4A7ADuAO8A6wDqAO0A6wDtAOwA6gDpAO4A6gDuAO0A6QDoAO8A6QDvAO4A6ADrAOwA6ADsAO8A8ADxAPIA8ADyAPMA9AD1APYA9AD2APcA8wDyAPUA8wD1APQA8gDxAPYA8gD2APUA8QDwAPcA8QD3APYA8ADzAPQA8AD0APcA+AD5APoA+gD7APwA/AD9APgA+gD8APgA/gD/AAABAAEBAQIBAgEDAf4AAAECAf4A+AD9AAAB+AAAAf8A/QD8AAEB/QABAQAB/AD7AAIB/AACAQEB+wD6AAMB+wADAQIB+gD5AP4A+gD+AAMB+QD4AP8A+QD/AP4ABAEFAQYBBgEHAQgBCAEJAQQBBgEIAQQBCgELAQwBDAENAQ4BDgEPAQoBDAEOAQoBBAEJAQwBBAEMAQsBCQEIAQ0BCQENAQwBCAEHAQ4BCAEOAQ0BBwEGAQ8BBwEPAQ4BBgEFAQoBBgEKAQ8BBQEEAQsBBQELAQoBEAERARIBEgETARQBFAEVARABEgEUARABFgEXARgBGAEZARoBGgEbARYBGAEaARYBEAEVARgBEAEYARcBFQEUARkBFQEZARgBFAETARoBFAEaARkBEwESARsBEwEbARoBEgERARYBEgEWARsBEQEQARcBEQEXARYBHAEdAR4BHgEfASABIAEhARwBHgEgARwBIgEjASQBJAElASYBJgEnASIBJAEmASIBHAEhASQBHAEkASMBIQEgASUBIQElASQBIAEfASYBIAEmASUBHwEeAScBHwEnASYBHgEdASIBHgEiAScBHQEcASMBHQEjASIB"],["#acb9bc",56,"B/y6C28ER/y6C28ER/y6C9gEB/y6C9gEB/w6GdgER/w6GdgER/w6GW8EB/w6GW8EIv+6C28EYv+6C28EYv+6C9gEIv+6C9gEIv86GdgEYv86GdgEYv86GW8EIv86GW8EPQK6C28EfQK6C28EfQK6C9gEPQK6C9gEPQI6GdgEfQI6GdgEfQI6GW8EPQI6GW8EWAW6C28EmAW6C28EmAW6C9gEWAW6C9gEWAU6GdgEmAU6GdgEmAU6GW8EWAU6GW8Ecwi6C28Eswi6C28Eswi6C9gEcwi6C9gEcwg6GdgEswg6GdgEswg6GW8Ecwg6GW8Ejgu6C28Ezgu6C28Ezgu6C9gEjgu6C9gEjgs6GdgEzgs6GdgEzgs6GW8Ejgs6GW8EqQ66C28E6Q66C28E6Q66C9gEqQ66C9gEqQ46GdgE6Q46GdgE6Q46GW8EqQ46GW8EAAABAAIAAAACAAMABAAFAAYABAAGAAcAAwACAAUAAwAFAAQAAgABAAYAAgAGAAUAAQAAAAcAAQAHAAYAAAADAAQAAAAEAAcACAAJAAoACAAKAAsADAANAA4ADAAOAA8ACwAKAA0ACwANAAwACgAJAA4ACgAOAA0ACQAIAA8ACQAPAA4ACAALAAwACAAMAA8AEAARABIAEAASABMAFAAVABYAFAAWABcAEwASABUAEwAVABQAEgARABYAEgAWABUAEQAQABcAEQAXABYAEAATABQAEAAUABcAGAAZABoAGAAaABsAHAAdAB4AHAAeAB8AGwAaAB0AGwAdABwAGgAZAB4AGgAeAB0AGQAYAB8AGQAfAB4AGAAbABwAGAAcAB8AIAAhACIAIAAiACMAJAAlACYAJAAmACcAIwAiACUAIwAlACQAIgAhACYAIgAmACUAIQAgACcAIQAnACYAIAAjACQAIAAkACcAKAApACoAKAAqACsALAAtAC4ALAAuAC8AKwAqAC0AKwAtACwAKgApAC4AKgAuAC0AKQAoAC8AKQAvAC4AKAArACwAKAAsAC8AMAAxADIAMAAyADMANAA1ADYANAA2ADcAMwAyADUAMwA1ADQAMgAxADYAMgA2ADUAMQAwADcAMQA3ADYAMAAzADQAMAA0ADcA"],["#ffedbc",32,"8P35B6UHoP75B6UHoP75B3II8P35B3II8P0aCHIIoP4aCHIIoP4aCKUH8P0aCKUHeQH5B6UHKQL5B6UHKQL5B3IIeQH5B3IIeQEaCHIIKQIaCHIIKQIaCKUHeQEaCKUHxwj5B6UHdwn5B6UHdwn5B3IIxwj5B3IIxwgaCHIIdwkaCHIIdwkaCKUHxwgaCKUHUQz5B6UHAA35B6UHAA35B3IIUQz5B3IIUQwaCHIIAA0aCHIIAA0aCKUHUQwaCKUHAAABAAIAAAACAAMABAAFAAYABAAGAAcAAwACAAUAAwAFAAQAAgABAAYAAgAGAAUAAQAAAAcAAQAHAAYAAAADAAQAAAAEAAcACAAJAAoACAAKAAsADAANAA4ADAAOAA8ACwAKAA0ACwANAAwACgAJAA4ACgAOAA0ACQAIAA8ACQAPAA4ACAALAAwACAAMAA8AEAARABIAEAASABMAFAAVABYAFAAWABcAEwASABUAEwAVABQAEgARABYAEgAWABUAEQAQABcAEQAXABYAEAATABQAEAAUABcAGAAZABoAGAAaABsAHAAdAB4AHAAeAB8AGwAaAB0AGwAdABwAGgAZAB4AGgAeAB0AGQAYAB8AGQAfAB4AGAAbABwAGAAcAB8A"]],"studio":[["#485257",176,"fPLlAGADkvLlAJEDEvLlAMoD/PHlAJkD/PFnCJkDEvJnCMoDkvJnCJEDfPJnCGADfPL+CmADkvL+CpEDEvL+CsoD/PH+CpkD/PGAEpkDEvKAEsoDkvKAEpEDfPKAEmADMvTlAE0GUvTlAHcG4vPlAMwGwvPlAKIGwvNnCKIG4vNnCMwGUvRnCHcGMvRnCE0GMvT+Ck0GUvT+CncG4vP+CswGwvP+CqIGwvOAEqIG4vOAEswGUvSAEncGMvSAEk0GhvblAMIIsPblAOQIVvblAFAJLfblAC4JLfZnCC4JVvZnCFAJsPZnCOQIhvZnCMIIhvb+CsIIsPb+CuQIVvb+ClAJLfb+Ci4JLfaAEi4JVvaAElAJsPaAEuQIhvaAEsIIW/nlAJ8Ki/nlALYKTPnlADQLHPnlAB0LHPlnCB0LTPlnCDQLi/lnCLYKW/lnCJ8KW/n+Cp8Ki/n+CrYKTPn+CjQLHPn+Ch0LHPmAEh0LTPmAEjQLi/mAErYKW/mAEp8KifzlAMoLvfzlANYLnfzlAF8MafzlAFIMafxnCFIMnfxnCF8MvfxnCNYLifxnCMoLifz+CsoLvfz+CtYLnfz+Cl8Mafz+ClIMafyAElIMnfyAEl8MvfyAEtYLifyAEsoL5f/lADMMGwDlADMMGwDlAMAM5f/lAMAM5f9nCMAMGwBnCMAMGwBnCDMM5f9nCDMM5f/+CjMMGwD+CjMMGwD+CsAM5f/+CsAM5f+AEsAMGwCAEsAMGwCAEjMM5f+AEjMMQwPlANYLdwPlAMoLlwPlAFIMYwPlAF8MYwNnCF8MlwNnCFIMdwNnCMoLQwNnCNYLQwP+CtYLdwP+CsoLlwP+ClIMYwP+Cl8MYwOAEl8MlwOAElIMdwOAEsoLQwOAEtYLdQblALYKpQblAJ8K5AblAB0LtAblADQLtAZnCDQL5AZnCB0LpQZnCJ8KdQZnCLYKdQb+CrYKpQb+Cp8K5Ab+Ch0LtAb+CjQLtAaAEjQL5AaAEh0LpQaAEp8KdQaAErYKUAnlAOQIegnlAMII0wnlAC4JqgnlAFAJqglnCFAJ0wlnCC4JeglnCMIIUAlnCOQIUAn+CuQIegn+CsII0wn+Ci4Jqgn+ClAJqgmAElAJ0wmAEi4JegmAEsIIUAmAEuQIrgvlAHcGzgvlAE0GPgzlAKIGHgzlAMwGHgxnCMwGPgxnCKIGzgtnCE0GrgtnCHcGrgv+CncGzgv+Ck0GPgz+CqIGHgz+CswGHgyAEswGPgyAEqIGzguAEk0GrguAEncGbg3lAJEDhA3lAGADBA7lAJkD7g3lAMoD7g1nCMoDBA5nCJkDhA1nCGADbg1nCJEDbg3+CpEDhA3+CmADBA7+CpkD7g3+CsoD7g2AEsoDBA6AEpkDhA2AEmADbg2AEpEDAAABAAIAAAACAAMABAAFAAYABAAGAAcAAwACAAUAAwAFAAQAAgABAAYAAgAGAAUAAQAAAAcAAQAHAAYAAAADAAQAAAAEAAcACAAJAAoACAAKAAsADAANAA4ADAAOAA8ACwAKAA0ACwANAAwACgAJAA4ACgAOAA0ACQAIAA8ACQAPAA4ACAALAAwACAAMAA8AEAARABIAEAASABMAFAAVABYAFAAWABcAEwASABUAEwAVABQAEgARABYAEgAWABUAEQAQABcAEQAXABYAEAATABQAEAAUABcAGAAZABoAGAAaABsAHAAdAB4AHAAeAB8AGwAaAB0AGwAdABwAGgAZAB4AGgAeAB0AGQAYAB8AGQAfAB4AGAAbABwAGAAcAB8AIAAhACIAIAAiACMAJAAlACYAJAAmACcAIwAiACUAIwAlACQAIgAhACYAIgAmACUAIQAgACcAIQAnACYAIAAjACQAIAAkACcAKAApACoAKAAqACsALAAtAC4ALAAuAC8AKwAqAC0AKwAtACwAKgApAC4AKgAuAC0AKQAoAC8AKQAvAC4AKAArACwAKAAsAC8AMAAxADIAMAAyADMANAA1ADYANAA2ADcAMwAyADUAMwA1ADQAMgAxADYAMgA2ADUAMQAwADcAMQA3ADYAMAAzADQAMAA0ADcAOAA5ADoAOAA6ADsAPAA9AD4APAA+AD8AOwA6AD0AOwA9ADwAOgA5AD4AOgA+AD0AOQA4AD8AOQA/AD4AOAA7ADwAOAA8AD8AQABBAEIAQABCAEMARABFAEYARABGAEcAQwBCAEUAQwBFAEQAQgBBAEYAQgBGAEUAQQBAAEcAQQBHAEYAQABDAEQAQABEAEcASABJAEoASABKAEsATABNAE4ATABOAE8ASwBKAE0ASwBNAEwASgBJAE4ASgBOAE0ASQBIAE8ASQBPAE4ASABLAEwASABMAE8AUABRAFIAUABSAFMAVABVAFYAVABWAFcAUwBSAFUAUwBVAFQAUgBRAFYAUgBWAFUAUQBQAFcAUQBXAFYAUABTAFQAUABUAFcAWABZAFoAWABaAFsAXABdAF4AXABeAF8AWwBaAF0AWwBdAFwAWgBZAF4AWgBeAF0AWQBYAF8AWQBfAF4AWABbAFwAWABcAF8AYABhAGIAYABiAGMAZABlAGYAZABmAGcAYwBiAGUAYwBlAGQAYgBhAGYAYgBmAGUAYQBgAGcAYQBnAGYAYABjAGQAYABkAGcAaABpAGoAaABqAGsAbABtAG4AbABuAG8AawBqAG0AawBtAGwAagBpAG4AagBuAG0AaQBoAG8AaQBvAG4AaABrAGwAaABsAG8AcABxAHIAcAByAHMAdAB1AHYAdAB2AHcAcwByAHUAcwB1AHQAcgBxAHYAcgB2AHUAcQBwAHcAcQB3AHYAcABzAHQAcAB0AHcAeAB5AHoAeAB6AHsAfAB9AH4AfAB+AH8AewB6AH0AewB9AHwAegB5AH4AegB+AH0AeQB4AH8AeQB/AH4AeAB7AHwAeAB8AH8AgACBAIIAgACCAIMAhACFAIYAhACGAIcAgwCCAIUAgwCFAIQAggCBAIYAggCGAIUAgQCAAIcAgQCHAIYAgACDAIQAgACEAIcAiACJAIoAiACKAIsAjACNAI4AjACOAI8AiwCKAI0AiwCNAIwAigCJAI4AigCOAI0AiQCIAI8AiQCPAI4AiACLAIwAiACMAI8AkACRAJIAkACSAJMAlACVAJYAlACWAJcAkwCSAJUAkwCVAJQAkgCRAJYAkgCWAJUAkQCQAJcAkQCXAJYAkACTAJQAkACUAJcAmACZAJoAmACaAJsAnACdAJ4AnACeAJ8AmwCaAJ0AmwCdAJwAmgCZAJ4AmgCeAJ0AmQCYAJ8AmQCfAJ4AmACbAJwAmACcAJ8AoAChAKIAoACiAKMApAClAKYApACmAKcAowCiAKUAowClAKQAogChAKYAogCmAKUAoQCgAKcAoQCnAKYAoACjAKQAoACkAKcAqACpAKoAqACqAKsArACtAK4ArACuAK8AqwCqAK0AqwCtAKwAqgCpAK4AqgCuAK0AqQCoAK8AqQCvAK4AqACrAKwAqACsAK8A"],["#acb9bc",176,"sfHQBeYBJfPQBSQF7fLQBT0FefHQBf8BefELBv8B7fILBj0FJfMLBiQFsfELBuYBsfHqD+YBJfPqDyQF7fLqDz0FefHqD/8BefEjEP8B7fIjED0FJfMjECQFsfEjEOYBFvPQBQsFPfXQBd8HDPXQBQQI5fLQBTAF5fILBjAFDPULBgQIPfULBt8HFvMLBgsFFvPqDwsFPfXqD98HDPXqDwQI5fLqDzAF5fIjEDAFDPUjEAQIPfUjEN8HFvMjEAsFKfXQBckH5vfQBQwKv/fQBTwKAfXQBfkHAfULBvkHv/cLBjwK5vcLBgwKKfULBskHKfXqD8kH5vfqDwwKv/fqDzwKAfXqD/kHAfUjEPkHv/cjEDwK5vcjEAwKKfUjEMkHzffQBfwJ/PrQBZAL4frQBccLsvfQBTQKsvcLBjQK4foLBscL/PoLBpALzfcLBvwJzffqD/wJ/PrqD5AL4frqD8cLsvfqDzQKsvcjEDQK4fojEMcL/PojEJALzfcjEPwJ4frQBYYLVv7QBVYMSP7QBZEM0/rQBcIL0/oLBsILSP4LBpEMVv4LBlYM4foLBoYL4frqD4YLVv7qD1YMSP7qD5EM0/rqD8IL0/ojEMILSP4jEJEMVv4jEFYM4fojEIYLOf7QBVIMxwHQBVIMxwHQBZAMOf7QBZAMOf4LBpAMxwELBpAMxwELBlIMOf4LBlIMOf7qD1IMxwHqD1IMxwHqD5AMOf7qD5AMOf4jEJAMxwEjEJAMxwEjEFIMOf4jEFIMqgHQBVYMHwXQBYYLLQXQBcILuAHQBZEMuAELBpEMLQULBsILHwULBoYLqgELBlYMqgHqD1YMHwXqD4YLLQXqD8ILuAHqD5EMuAEjEJEMLQUjEMILHwUjEIYLqgEjEFYMBAXQBZALMwjQBfwJTgjQBTQKHwXQBccLHwULBscLTggLBjQKMwgLBvwJBAULBpALBAXqD5ALMwjqD/wJTgjqDzQKHwXqD8cLHwUjEMcLTggjEDQKMwgjEPwJBAUjEJALGgjQBQwK1wrQBckH/wrQBfkHQQjQBTwKQQgLBjwK/woLBvkH1woLBskHGggLBgwKGgjqDwwK1wrqD8kH/wrqD/kHQQjqDzwKQQgjEDwK/wojEPkH1wojEMkHGggjEAwKwwrQBd8H6gzQBQsFGw3QBTAF9ArQBQQI9AoLBgQIGw0LBjAF6gwLBgsFwwoLBt8HwwrqD98H6gzqDwsFGw3qDzAF9ArqDwQI9AojEAQIGw0jEDAF6gwjEAsFwwojEN8H2wzQBSQFTw7QBeYBhw7QBf8BEw3QBT0FEw0LBj0Fhw4LBv8BTw4LBuYB2wwLBiQF2wzqDyQFTw7qD+YBhw7qD/8BEw3qDz0FEw0jED0Fhw4jEP8BTw4jEOYB2wwjECQFAAABAAIAAAACAAMABAAFAAYABAAGAAcAAwACAAUAAwAFAAQAAgABAAYAAgAGAAUAAQAAAAcAAQAHAAYAAAADAAQAAAAEAAcACAAJAAoACAAKAAsADAANAA4ADAAOAA8ACwAKAA0ACwANAAwACgAJAA4ACgAOAA0ACQAIAA8ACQAPAA4ACAALAAwACAAMAA8AEAARABIAEAASABMAFAAVABYAFAAWABcAEwASABUAEwAVABQAEgARABYAEgAWABUAEQAQABcAEQAXABYAEAATABQAEAAUABcAGAAZABoAGAAaABsAHAAdAB4AHAAeAB8AGwAaAB0AGwAdABwAGgAZAB4AGgAeAB0AGQAYAB8AGQAfAB4AGAAbABwAGAAcAB8AIAAhACIAIAAiACMAJAAlACYAJAAmACcAIwAiACUAIwAlACQAIgAhACYAIgAmACUAIQAgACcAIQAnACYAIAAjACQAIAAkACcAKAApACoAKAAqACsALAAtAC4ALAAuAC8AKwAqAC0AKwAtACwAKgApAC4AKgAuAC0AKQAoAC8AKQAvAC4AKAArACwAKAAsAC8AMAAxADIAMAAyADMANAA1ADYANAA2ADcAMwAyADUAMwA1ADQAMgAxADYAMgA2ADUAMQAwADcAMQA3ADYAMAAzADQAMAA0ADcAOAA5ADoAOAA6ADsAPAA9AD4APAA+AD8AOwA6AD0AOwA9ADwAOgA5AD4AOgA+AD0AOQA4AD8AOQA/AD4AOAA7ADwAOAA8AD8AQABBAEIAQABCAEMARABFAEYARABGAEcAQwBCAEUAQwBFAEQAQgBBAEYAQgBGAEUAQQBAAEcAQQBHAEYAQABDAEQAQABEAEcASABJAEoASABKAEsATABNAE4ATABOAE8ASwBKAE0ASwBNAEwASgBJAE4ASgBOAE0ASQBIAE8ASQBPAE4ASABLAEwASABMAE8AUABRAFIAUABSAFMAVABVAFYAVABWAFcAUwBSAFUAUwBVAFQAUgBRAFYAUgBWAFUAUQBQAFcAUQBXAFYAUABTAFQAUABUAFcAWABZAFoAWABaAFsAXABdAF4AXABeAF8AWwBaAF0AWwBdAFwAWgBZAF4AWgBeAF0AWQBYAF8AWQBfAF4AWABbAFwAWABcAF8AYABhAGIAYABiAGMAZABlAGYAZABmAGcAYwBiAGUAYwBlAGQAYgBhAGYAYgBmAGUAYQBgAGcAYQBnAGYAYABjAGQAYABkAGcAaABpAGoAaABqAGsAbABtAG4AbABuAG8AawBqAG0AawBtAGwAagBpAG4AagBuAG0AaQBoAG8AaQBvAG4AaABrAGwAaABsAG8AcABxAHIAcAByAHMAdAB1AHYAdAB2AHcAcwByAHUAcwB1AHQAcgBxAHYAcgB2AHUAcQBwAHcAcQB3AHYAcABzAHQAcAB0AHcAeAB5AHoAeAB6AHsAfAB9AH4AfAB+AH8AewB6AH0AewB9AHwAegB5AH4AegB+AH0AeQB4AH8AeQB/AH4AeAB7AHwAeAB8AH8AgACBAIIAgACCAIMAhACFAIYAhACGAIcAgwCCAIUAgwCFAIQAggCBAIYAggCGAIUAgQCAAIcAgQCHAIYAgACDAIQAgACEAIcAiACJAIoAiACKAIsAjACNAI4AjACOAI8AiwCKAI0AiwCNAIwAigCJAI4AigCOAI0AiQCIAI8AiQCPAI4AiACLAIwAiACMAI8AkACRAJIAkACSAJMAlACVAJYAlACWAJcAkwCSAJUAkwCVAJQAkgCRAJYAkgCWAJUAkQCQAJcAkQCXAJYAkACTAJQAkACUAJcAmACZAJoAmACaAJsAnACdAJ4AnACeAJ8AmwCaAJ0AmwCdAJwAmgCZAJ4AmgCeAJ0AmQCYAJ8AmQCfAJ4AmACbAJwAmACcAJ8AoAChAKIAoACiAKMApAClAKYApACmAKcAowCiAKUAowClAKQAogChAKYAogCmAKUAoQCgAKcAoQCnAKYAoACjAKQAoACkAKcAqACpAKoAqACqAKsArACtAK4ArACuAK8AqwCqAK0AqwCtAKwAqgCpAK4AqgCuAK0AqQCoAK8AqQCvAK4AqACrAKwAqACsAK8A"]]}
// END drury-panels
