'use strict'
// Street-level Springfield landmarks. All surfaces are built locally and
// share the existing city atlas and culling bins, including the letterwork.
function* SpringfieldPlaces({T,works,crown,clearRoad,box,shape,sign,tile,ink,post,plane,cyl,cone,ball,tree,store,row,car,parking,park,shop,grid,facades,route66,lamp,billboard}){
 const pi=Math.PI,half=pi/2,stone='#eadcc1',cream='#fff1cd',iron='#25374a',verde='#23544e',glass='#274862',brick='#9e4738',warm='#f7c45a'
 const timber='#854725',oak='#bd7840',oxide='#60382b',pale='#bfbab1',slate='#4a525c',grass='#93ad63'
 const beam=new T.BoxGeometry(1,1,1)
 // The shop's positive v axis points out toward the visitor.
 function facade(x,z,a=0){
  const c=Math.cos(a),s=Math.sin(a)
  function pos(u,v){return [x+c*u-s*v,z+s*u+c*v]}
  function b(u,y,v,w,h,d,color,face=0,side=0){
   let [X,Z]=pos(u,v);box(X,y,Z,w,h,d,color,a,face,side)
  }
  function bar(u,y,v,r,h,d,thick,color,depth=thick){
   let [X,Z]=pos((u+r)/2,(v+d)/2)
   const A=Math.atan2(d-v,r-u),B=Math.atan2(h-y,Math.hypot(r-u,d-v))
   shape(X,(y+h)/2,Z,beam,Math.hypot(r-u,h-y,d-v),thick,depth,color,0,-a-A,B)
  }
  function pole(u,y,v,r,h,color){let [X,Z]=pos(u,v);post(X,y,Z,r,h,color)}
  function name(u,y,v,w,h,txt,bg,fg=cream,line=false){b(u,y,v,w,h,.12,'white',sign(txt,bg,fg,line))}
  function plaque(u,y,v,w,h,texture){b(u,y,v,w,h,.072,'white',texture)}
  function band(y,v,w,h,c){b(0,y,v,w,h,.31,c)}
  return {pos,b,bar,pole,name,band,plaque}
 }
 // Roof finishes, duct runs and small mechanical islands share the city
 // atlas. All positions are local to the existing shell, including rotated bays.
 function serviceDeck(x,z,y,w,d,a=0,lights=false){
  const f=facade(x,z,a)
  plane(x,y+.035,z,w-.12,d-.12,'#aaa89e',a,works.roof)
  for(const j of [-1,1]){
   f.b(0,y+.24,j*(d-.35)/2,w,.45,.35,pale)
   f.b(j*(w-.35)/2,y+.24,0,.35,.45,d,pale)
  }
  const n=Math.min(5,Math.ceil(w/29)),pitch=.69*w/n
  for(let i=0;i<n;i++){
   const u=pitch*(i-(n-1)/2)
   const [X,Z]=f.pos(u,-d*.25)
   works.unit(X,y+.05,Z,a,Math.min(1.6,w/22))
   f.b(u,y+.34,-d*.17,.88,.4,d*.17,'#777c7a')
   if(lights){
    const [px,pz]=f.pos(u,.22*d)
    box(px,y+.29,pz,Math.min(8,pitch*.69),.54,3,'#bcb7aa',a,0,0,works.skylight)
   }
  }
  f.b(0,y+.36,-d*.09,(n-1)*pitch+1.28,.54,1.08,'#909790')
  if(w<34||d<29)return
  // The HVAC supply manifold has sleeve joints and a parallel service walk.
  const length=(n-1)*pitch+1.28
  f.b(0,y+.078,-d*.09+1.65,length+2,0,1.38,'#686e6c')
  for(let t=3;t<length;t+=6)f.b(t-length/2,y+.37,-d*.09,.145,.63,1.18,'#cfd3c9')
  if(d>45){
   const u=w*.39,v=d*.31
   f.b(u,y+1.32,v,5.62,2.59,4.3,'#7a8584',works.flutes,works.flutes)
   f.b(u,y+2.72,v,5.98,.19,4.63,'#d2d2c7')
   f.b(u-1.49,y+1.14,v+2.19,1.49,2.23,.11,slate)
   for(const side of [-1,1]){
    f.pole(u+side*1.125,y+3.18,v,.36,.81,iron)
    f.pole(u+side*1.125,y+3.61,v,.56,.139,pale)
   }
  }
  // Additional isolated condenser pairs at the far ends of large anchor roofs.
  if(w>=65&&d>=47){
   for(const side of [-1,1]){
    const v=d*.076,u=side*w*.307
    for(const offset of [-3.41,3.41]){
     const [X,Z]=f.pos(u+offset,v)
     works.unit(X,y+.062,Z,a,1.36)
     f.b(u+offset,y+.34,-d*.009,1.21,.48,d*.162,'#b5beb8')
    }
    f.b(u,y+.1,v-2.9,12.64,.09,1.16,'#727875')
   }
  }
 }
 // A recessed arched light with a segmented stone surround.
 function archLight(f,u,y,v,r,h,trim,fill){
  f.b(u,y+h/2,v,r*2,h,.18,fill)
  for(let i=0;i<8;i++){
   const a=pi*i/8,t=a+pi/8
   f.bar(u+r*Math.cos(a),y+h+r*Math.sin(a),v+.09,u+r*Math.cos(t),y+h+r*Math.sin(t),v+.09,.19,trim,.25)
   if(i<4){
    const height=r*Math.sqrt(1-((i+.5)/4)**2)
    for(const j of [-1,1])f.b(u+j*r*(i+.5)/4,y+h+height*.5,v,r*.252,height,.18,fill)
   }
  }
  f.b(u,y+h,v+.14,2*r,.11,.14,trim)
  f.b(u,y+(h+r)/2,v+.12,.12,h+r,.15,trim)
  f.b(u,y,v+.12,r*2+.43,.21,.41,trim)
 }
 function pennants(u,z,count,w,h){
  box(u+(count-1)*w/2,h+.224,z,(count-1)*w+.83,.063,.074,iron)
  for(let x of [u,u+(count-1)*w])post(x,h*.5,z,.11,h+.5,iron)
  for(let j=0;j<count;j++){
   box(u+j*w,h+.1,z,.06,.49,.07,slate)
   box(u+j*w+.32,h,z,.64,.33,.09,[brick,cream,'#285778'][j%3])
  }
 }
 // Three adjacent buildings and the freestanding rooftop sign on the north edge.
 function stadium(){
  const {b,band,bar,name,plaque}=facade(1053.15,-215.31,.813),green='#186357',tan='#dbc09c'
  for(let j of [-1,1]){
   let u=j*11.85
   b(j*19.1,4.267,-3.06,11.143,8.534,6.31,'#963d2e')
   b(u,6.036,-1.672,4.63,12.11,4.534,brick)
   for(let y of [1.338,6.671,10.547,11.547])b(u,y,.631,4.869,.208,.261,tan)
   for(let r of [-1,1]){
    b(u+2.105*r,6.285,.674,.21,11.009,.21,tan)
    b(u+r*1.052,8.56,.669,.388,1.44,.182,iron)
    b(u+1.66*r,12.617,.1,.145,1.19,.177,green)
    bar(u,13.906,.016,u+2.79*r,12.454,.016,.35,green,5.167)
   }
   for(let i=0;i<3;i++){
    let x=j*(15.538+i*3.175);b(x,3.455,.222,2.94,2.6,.16,iron);b(x,3.46,.32,2.641,2.016,.116,glass)
    b(x,2.463,.44,3,.18,.73,tan)
   }
   name(j*18.824,5.782,.319,9.232,1.122,'TICKETS',green,'white')
   b(j*19.342,8.582,-2.93,10.039,.291,6.95,green)
  }
  b(0,9.21,-2.48,19.626,5.25,5.356,'#2f4848')
  b(0,4.141,-3.449,20.611,6.202,.431,'#1f393b')
  for(let j=-4;j<=4;j++)b(j*2.276,8.879,.219,.091,5.198,.084,'#85a0a0')
  for(let y of [5.87,7.442,10.757,11.926])band(y,.307,19.693,.237,green)
  name(-5.377,9.04,.693,7.601,2.54,'R O U T E','#183632','white')
  name(5.407,9.04,.693,7.68,2.54,'S T A D I U M','#183632','white')
  const shield=tile(q=>{
   q.fillStyle='#163633';q.fillRect(0,0,256,256);q.fillStyle='#e6e2d8';q.strokeStyle=iron;q.lineWidth=7
   q.beginPath();q.moveTo(128,9);q.lineTo(241,48);q.lineTo(223,175);q.lineTo(128,246);q.lineTo(33,175);q.lineTo(15,48);q.closePath();q.fill();q.stroke()
   q.fillStyle='#b43130';q.fillRect(32,46,192,38);q.fillStyle='#191e2b';q.textAlign='center';q.font='137px Anton';q.fillText('66',128,199,164)
  })
  plaque(0,9.08,.829,3.907,4.162,shield)
  for(let u of [-9.24,0,9.24]){
   b(u,13.494,0,.066,4.27,.062,slate)
   b(u+.826,15.08,0,1.625,1.014,.07,u?'#bd2736':iron)
  }
  for(let i=-3;i<=3;i++){
    let u=i*2.97
    b(u,2.744,.012,.16,5.49,.23,green)
    for(let k=1;k<9&&i<3;k++)b(u+k*.325,1.555,.028,.048,3.066,.05,iron)
    if(i<3)for(let y of [.3,2.995])b(u+1.49,y,0,2.997,.099,.092,iron)
  }
 }
 function expo(){
  // Long concave marquee, glazed lobby and the repeated EXPO pennants.
  let ex=facade(616,-17)
  for(let i=-7;i<=7;i++){
   const u=i*2.66,v=-2.611+.042*i*i
   ex.b(u,2.69,v,2.657,5.392,2.76,'white',grid)
   // The concourse steps back one bay at a time. Each glazed return
   // gets its own aluminum rails, recessed threshold and soffit light.
   ex.b(u-1.27,2.69,v+1.437,.114,5.32,.194,slate)
   ex.b(u+1.27,2.69,v+1.437,.114,5.32,.194,slate)
   ex.b(u,2.69,v+1.426,.069,5.32,.098,pale)
   for(const y of [.155,2.63,4.93])ex.b(u,y,v+1.476,2.649,.122,.157,iron)
   ex.b(u,5.338,v+2.63,1.92,.109,.158,'#fff0cf')
   if(Math.abs(i)<3){
     for(const k of [-1,1])ex.b(u+k*.136,1.296,v+1.564,.054,.853,.102,'#ccd2cf')
     ex.b(u,.052,v+1.665,2.413,.087,.514,pale)
   }
   ex.b(u,6.371,v+1.21,2.682,1.972,3.772,stone)
   ex.b(u,5.446,v+2.242,2.689,.125,1.732,warm)
   ex.pole(u-1.253,2.681,v+1.995,.126,5.369,pale)
   if(i%2===0)ex.name(u,4.37,v+2.437,1.352,.74,'EXPO',i%4?verde:'#9d4837')
  }
  ex.name(0,6.46,2.04,12.819,1.346,'SPRINGFIELD EXPO CENTER',stone,iron)
 }
 stadium();yield
 expo();yield
 function market(){
  const x=225,z=-2336,m=facade(x,z),chalk='#f7efd8',canvas='#f4e5c5',pine='#315443'
  const vendors=[
   ['ORCHARD','#b93e37','#b86047',['#c53331','#e1a437','#7ea34e']],
   ['GARDEN GREENS','#53794f','#7b895c',['#517b40','#9bb55c','#355c38']],
   ['BAKERY','#cf9740','#c5a16c',['#b67339','#dca558','#eec48a']],
   ['LOCAL HONEY','#16807a','#8d9e83',['#e0a22e','#b36a26','#c78119']],
   ['ROOT VEGETABLES','#3c6591','#698292',['#c96429','#a14b66','#e6b37a']],
   ['CUT FLOWERS','#a53d68','#b9778c',['#d94374','#f7bd44','#9663aa']],
   ['JAMS & PICKLES','#87584a','#946e57',['#9d3040','#969348','#c0633d']]
  ]
  const marketPavers=tile(q=>{
   q.fillStyle='#ab8371';q.fillRect(0,0,256,256)
   for(let row=0;row<10;row++)for(let col=-1;col<8;col++){
    q.fillStyle=['#cba48d','#c1977e','#cca78d','#bd927c'][(col+1+row*3)%4]
    q.fillRect(col*32+1+row%2*16,row*25.6+1,30,23.6)
   }
  })
  for(let i=-3;i<=3;i++)for(let j=0;j<2;j++)
   plane(x+i*5.08,.088,z-.15+j*5.08,5.08,5.08,'white',0,marketPavers)
  for(const j of [-1,1]){
   m.b(j*7.82,2.12,2.32,.19,4.12,.19,iron)
   m.b(j*7.82,.13,2.32,.41,.26,.41,slate)
   m.bar(j*7.82,3.28,2.32,j*7.16,3.88,2.32,.086,iron)
  }
  m.b(0,3.88,2.32,16.72,.123,.148,iron)
  m.name(0,4.38,2.36,16.499,1.10,'C-STREET CITY MARKET','#865c24',chalk,true)
  const flagX=x-17,flagZ=z+7.27,flagCount=24,flagSpacing=1.529,flagHeight=4.92
  pennants(flagX,flagZ,flagCount,flagSpacing,flagHeight)
  for(const u of [flagX,flagX+(flagCount-1)*flagSpacing]){
   post(u,.16,flagZ,.205,.28,slate)
   ball(u,flagHeight+.27,flagZ,.147,iron)
  }

  function crate(u,v){
   m.b(u,1.08,v,.82,.07,.52,'#96643e')
   for(const j of [-1,1]){
    m.b(u+j*.415,1.152,v,.033,.202,.54,timber)
    m.b(u,1.152,v+j*.27,.85,.202,.034,timber)
    m.b(u,1.245,v+j*.27,.87,.036,.04,'#d3aa73')
   }
  }
  for(const [i,[label,color,cloth,produce]] of vendors.entries()){
   const u=(i-3)*5.08
   for(const j of [-1,1]){
    for(const v of [-1.98,1.86]){
     m.b(u+j*2.26,1.51,v,.115,2.99,.115,iron)
     m.b(u+j*2.26,.13,v,.25,.26,.22,slate)
    }
    for(let k=0;k<5;k++){
     const dye=k%2?canvas:color,from=k*.47,to=(k+1)*.47
     m.bar(u+j*from,3.72-from*.31,-.06,u+j*to,3.72-to*.31,-.06,.069,dye,4.12)
    }
    m.b(u+j*1.64,.54,.12,.096,1.03,1.08,oxide)
   }
   m.b(u,2.91,2.028,4.73,.272,.06,color)
   m.b(u,.95,.18,3.72,.125,1.29,'#aa845d')
   m.b(u,.53,.804,3.49,.746,.042,cloth)
   m.b(u,.18,.834,3.51,.079,.043,canvas)
   for(let j=-3;j<=3;j++)m.b(u+j*.46,.55,.835,.023,.673,.009,'#d6ba93')
   for(const j of [-1,1])m.b(u+j*.91,3.05,1.49,.045,.77,.047,iron)
   m.name(u,2.47,1.49,2.64,.44,label,color,chalk)

   for(let k=-1;k<=1;k++){
    const slot=u+k*1.09,v=.25+(k===0?.12:-.08)
    if(i===5){
     m.pole(slot,1.16,v,.142,.32,'#627565')
     for(let j=-3;j<=3;j++){
      const a=slot+j*.051,b=v+(j%3)*.037,h=1.58+Math.cos(j*1.8)*.102
      m.bar(slot,1.26,v,a,h,b,.021,pine)
      ball(x+a,h,z+b,.078,produce[(j+3)%3],.55)
     }
     continue
    }
    crate(slot,v)
    for(let j=0;j<3;j++)for(let l=0;l<2;l++){
     const a=slot+(j-1)*.221+(l-.5)*.022,b=v+(l-.5)*.20,dye=produce[(j+l+k+1)%3]
     if(i===3||i===6){
      m.pole(a,1.29,b,.079,.256,dye)
      m.pole(a,1.43,b,.083,.043,i===3?'#d3ac55':slate)
      m.b(a,1.286,b+.074,.103,.095,.022,chalk)
     }else if(i===2){
      shape(x+a,1.22,z+b,beam,.17,.184,.28,dye,0,.12*j,.16)
      for(let n=-1;n<=1;n++)m.b(a,1.314,b+n*.054,.119,.012,.014,'#e8bd79')
     }else{
      const h=i===1?.77:i===4?.83:1
      ball(x+a,1.22,z+b,.124,dye,h)
      m.b(a+.014,1.22+.125*h,b,.035,.049,.032,i===1?'#b7c874':pine)
     }
    }
   }
  }

  function shopper(u,v,yaw,height,skin,hair,shirt,pants,bag,lean=0){
   const p=facade(x+u,z+v,yaw),h=height/1.72,shoe='#353538'
   for(const j of [-1,1]){
    p.b(j*.108*h,.105*h,j*lean*.5,.16*h,.126*h,.29*h,shoe)
    p.bar(j*.103*h,.165*h,j*lean*.5,j*.10*h,.82*h,0,.182*h,pants,.214*h)
    p.bar(j*.221*h,1.28*h,.011,j*.293*h,.899*h,.055,.134*h,shirt,.157*h)
    p.b(j*.296*h,.885*h,.075,.128*h,.135*h,.133*h,skin)
   }
   p.b(0,1.105*h,0,.432*h,.516*h,.254*h,shirt)
   p.pole(0,1.389*h,0,.075*h,.126*h,skin)
   ball(x+u,1.545*h,z+v,.149*h,skin,1.14)
   ball(x+u,1.64*h,z+v-.027,.151*h,hair,.48)
   if(bag){
    p.bar(.237*h,.90*h,.08,.324*h,.72*h,.12,.023,bag)
    p.bar(.345*h,.90*h,.08,.324*h,.72*h,.12,.023,bag)
    p.b(.314*h,.586*h,.126,.247*h,.263*h,.153*h,bag)
   }
  }
  for(const [u,i] of [[-15.5,0],[-10.3,1],[-5.4,2],[.2,3],[5.45,4],[10.8,5],[15.3,6]])
   shopper(u,-.98,.24*(i%3-1),1.64+i%3*.079,['#aa6848','#d99667','#75442f'][i%3],
    ['#32231b','#513c31','#252530'][i%3],vendors[i][2],slate,null)
  for(const person of [
   [-14.5,2.2,pi-.13,1.72,'#cf8962','#3a251e','#475995','#3b4653','#ddbd82',.23],
   [-10.2,4.45,.91,1.63,'#a5654e','#251c21','#d89a48','#424a68','#ecded0',.28],
   [-6.05,2.8,pi+.28,1.78,'#e3ad7e','#69513a','#547273','#44474a','#c4a475',.08],
   [-1.3,5.75,-.51,1.67,'#c88968','#503a32','#ad5050','#37576b','#d0bea5',.34],
   [3.65,3.25,pi+.27,1.58,'#9a593d','#302118','#75658b','#3a4d56','#debb8d',.16],
   [8.23,5.69,-1.5,1.76,'#bd8262','#46332b','#2e7368','#464e5b','#edd2a0',.31],
   [12.14,2.46,pi-.36,1.67,'#e2aa80','#6f5136','#e38c68','#49546b','#87995a',.10],
   [13.87,3.25,pi-.55,1.18,'#b8774f','#3a2625','#c5a14f','#425171',null,.13]
  ])shopper(...person)

  const welcome=facade(x-16.5,z+6.4,-.29)
  for(const j of [-1,1]){
   welcome.bar(j*.34,.105,.295,j*.34,1.15,0,.079,timber)
   welcome.bar(j*.34,.105,-.28,j*.34,1.15,0,.079,timber)
  }
  welcome.b(0,.714,.16,.713,.77,.062,timber)
  welcome.name(0,.859,.198,.59,.238,'MARKET DAY',pine,chalk)
  welcome.name(0,.594,.198,.59,.218,'SHOP LOCAL',pine,chalk)
 }
 function commerce(){
  // The tracks parallel the north frontage. The stair flight rises
  // behind the market toward the long steel Jefferson Avenue span.
  const tr='#754337',span=facade(279,-2337)
  for(let j of [-1,1]){
    let x=j*1.614
    if(j===1)for(let i=0;i<40;i++)span.b(0,.14+i*.201,-i*.34,3.16,.35,.364,slate)
    span.bar(x,1,0,x,9.061,-13.62,.146,tr)
    for(let i=0;i<=8;i++)span.b(x,.587+i*1.005,-1.692*i,.105,1.19,.092,tr)
    for(let i=0;i<16;i++){
      let z=-13.326-i*9.69
      for(let y of [8.113,11.894])span.b(x,y,z-4.87,.232,.212,9.834,tr)
      span.b(x,10,z,.189,3.935,.2,tr)
      span.bar(x,8.125,z,x,11.828,z-9.69,.148,tr)
      span.bar(x,11.828,z,x,8.125,z-9.69,.148,tr)
      if(i%2===0)span.b(x,4.02,z,.392,8.12,.406,iron)
      if(j===1){span.b(0,8.109,z-4.87,3.202,.29,9.9,slate);span.b(0,11.814,z,3.29,.217,.15,tr)}
    }
  }
  // Braced overhead portals, central plate joints and a pair of deck rails.
  for(let i=0;i<16;i++){
   const v=-13.326-i*9.69
   for(const j of [-1,1]){
    span.bar(j*1.614,10.83,v,j*.66,11.81,v,.13,tr)
    span.b(j*1.614,9.18,v-4.84,.092,.098,9.7,iron)
    span.b(j*1.614,9.976,v-4.845,.22,.44,.47,'#5a342d')
   }
  }
  market()
  // Painted projecting blades and flower baskets over the brick sidewalks.
  for(let x of [-342,-194,-101,-42,58,123,173,242,331,461,518]){
   for(let j of [-1,1]){
    if(j===1&&x===18)continue
    const z=-2293-x*.092+j*8.52
    plane(x,.058,z,10,2.87,'#be8a72')
    post(x,2.646,z,.11,5.241,iron)
    post(x,5.31,z,.247,.19,iron)
    ball(x,5.71,z,.337,'#f6e7bf',1.25)
    post(x,6.135,z,.184,.125,iron)
    for(const k of [-1,1]){
     box(x,3.37,z+.29*k,.086,.09,.69,iron)
     post(x,2.78,z+.53*k,.34,.27,oxide)
    }
    box(x,4.379,z,1.628,2.38,.118,'#fff',half,sign('C-STREET',verde,cream),sign('C-STREET',verde,cream))
    for(let i of [-.52,.51]){ball(x,2.97,z+i,.454,'#446435');ball(x,2.992,z+i+.187,.244,j>0?'#e67347':'#ebb640')}
   }
  }
  // Limestone City Hall. Round corner turret, square tower and arched portal.
  const hall=facade(-5,-890,half)
  hall.b(0,7.195,-6.878,25.79,14.39,13.889,'#d6c8ac')
  for(let i=-5;i<=5;i++)for(let level=0;level<3;level++){
    let y=2.49+level*4.25
    hall.b(i*2.364,y,.126,1.548,3.13,.229,stone)
    hall.b(i*2.364,y,.24,1.233,2.73,.131,glass)
    hall.b(i*2.364,y,.349,.066,2.716,.086,cream)
    hall.b(i*2.364,y-1.394,.314,1.664,.129,.354,'#c4ae90')
    hall.b(i*2.364,y+.171,.31,1.321,.116,.116,pale)
  }
  for(let y of [4.558,9.227,14.48])hall.band(y,.346,26.406,.372,stone)
  hall.b(1.372,11.372,0,5.81,22.744,3.142,stone)
  for(let y of [6.108,16.024,21.035,22.771])hall.b(1.372,y,0,6.29,.335,3.794,pale)
  for(let y of [9,13,18.546])for(let u of [-.26,1.372,3.004]){
   hall.b(u,y,1.628,.948,2.389,.2,glass)
   hall.b(u,y,1.783,.054,2.36,.13,pale)
   hall.b(u,y+.789,1.765,.959,.092,.106,cream)
   hall.b(u,y-1.222,1.773,1.17,.117,.286,'#b8a68b')
   hall.pole(u,y+.976,1.628,.454,.628,glass)
  }
  hall.b(1.372,2.18,1.737,3.206,4.388,.352,oxide)
  for(let i=0;i<=14;i++){
   const a=pi*i/14
   hall.b(1.372+1.925*Math.cos(a),3.659+1.924*Math.sin(a),1.827,.562,.628,.512,pale)
  }
  hall.name(1.372,6.911,1.761,5.374,.904,'CITY HALL',stone,iron)
  // Wrap the limestone courses and arched sashes around the Chestnut facade.
  const side=facade(2,-877)
  for(let h of [4.558,9.227,14.48])side.band(h,.056,14.131,.33,stone)
  for(let u of [-2.613,.04,2.693,5.346])for(let k=0;k<3;k++){
   const y=2.469+4.25*k
   side.b(u,y,.083,1.832,3.1,.106,stone);side.b(u,y,.174,1.391,2.681,.127,glass)
   side.b(u,y,.241,.08,2.635,.057,pale);side.b(u,y+.331,.258,1.41,.096,.109,pale)
   for(let j=-3;j<=3;j++)side.b(u+.811*Math.sin(j*.49),y+1.03+.807*Math.cos(j*.49),.238,.388,.345,.193,stone)
   side.b(u,y-1.42,.27,1.991,.212,.344,pale)
  }
  for(const j of [-1,1]){
   hall.bar(0,17.5,-6.87,j*13,14.63,-6.87,.39,'#565958',13.85)
   hall.b(1.372+j*2.5,23.42,0,.53,1.45,3.24,stone)
   hall.b(1.372,23.22,j*1.38,5.45,.84,.44,pale)
  }
  hall.b(1.372,23.06,0,4.55,.11,2.42,slate)
  for(let i=-2;i<=2;i++)hall.b(1.372+i*1.15,23.96,1.38,.55,.72,.44,stone)
  const [cx,cz]=hall.pos(11.52,.11)
  post(cx,8.17,cz,2.595,16.29,stone)
  for(let i=0;i<11;i++)for(let y of [2.68,6.894,11.213,14.794]){
    const a=i*2*pi/11;box(cx+2.5*Math.sin(a),y,cz+2.5*Math.cos(a),.813,1.986,.223,glass,-a)
  }
  for(let y of [4.35,9.04,13.36,16.19])post(cx,y,cz,2.815,.316,pale)
  shape(cx,18.339,cz,cone,2.841,4.273,2.841,iron);post(cx,20.89,cz,.111,1.041,iron)
 }
 commerce();yield
 function institutional(x,z,width,depth,h,a,finish,signage=''){
  const f=facade(x,z,a),{b,band,name}=f
  b(0,h/2,-depth/2,width,h,depth,finish,0,facades[4])
  b(0,h,-depth/2,width+.65,.387,depth+.65,stone)
  const bays=Math.max(3,Math.floor(width/3.16)),step=width/bays
  for(let i=0;i<bays;i++){
    const u=(i-(bays-1)/2)*step
    for(let k=0;k<h-3.22;k+=3.894){
     b(u,k+2.012,.057,step*.685,2.243,.12,glass)
     b(u,k+2.019,.151,.062,2.239,.083,pale)
     b(u,k+2.476,.163,step*.684,.081,.124,pale)
     b(u,k+3.18,.147,step*.743,.156,.236,stone)
     b(u,k+.866,.173,step*.752,.178,.363,stone)
    }
  }
  band(.419,0,width+.078,.822,pale)
  band(h-.582,.021,width+.483,.244,stone)
  if(signage){
    b(0,2.348,.274,6.689,4.63,.5,stone)
    b(0,1.614,.558,3.873,3.12,.2,glass)
    b(0,1.5,.697,.083,2.88,.069,stone)
    for(const side of [-1,1]){
     b(side*1.882,1.652,.717,.123,3.05,.143,slate)
     b(side*.161,1.23,.782,.062,.717,.121,'#cab692')
     b(side*3.055,1.696,2.012,.318,3.382,.329,pale)
    }
    b(0,2.579,.716,3.84,.117,.113,slate)
    b(0,3.479,1.257,7.98,.218,2.46,slate)
    name(0,4.265,.658,6.474,.937,signage,stone,iron,false)
  }
  return f
 }
 const chapel=facade(455,-987,half)
 chapel.b(0,4.403,-9,14.037,8.83,18.17,'#b0a99b')
 for(let j of [-1,1]){
   chapel.bar(j*7.585,8.34,-9,0,14.375,-9,.43,slate,19.24)
   for(let i=0;i<13;i++)chapel.b(j*3.26*(1-i/13),8.68+i*.421,-.092,6.664*(1-i/13),.443,.218,pale)
   for(let i=0;i<3;i++){
     chapel.b(j*7.03,4.94,-3.64-i*5.02,.201,5.98,1.622,glass)
     chapel.b(j*7.11,4.99,-3.64-i*5.02,.135,6.011,.134,cream)
   }
 }
 chapel.b(0,2.411,.72,5.411,4.83,1.694,stone)
 chapel.b(0,1.755,1.587,2.652,3.48,.137,oxide)
 for(let i=0;i<13;i++)chapel.bar(1.773*Math.cos(i*.242),3.26+1.773*Math.sin(i*.242),1.706,1.773*Math.cos((i+1)*.242),3.26+1.773*Math.sin((i+1)*.242),1.706,.389,cream)
 for(let j of [-1,1])chapel.b(j*5.318,5.058,.59,3.231,10.146,2.536,pale)
 chapel.b(5.34,7.399,.439,3.934,14.798,3.717,pale)
 for(let h of [6.2,10.82,14.918])chapel.b(5.34,h,.439,4.286,.398,4.22,stone)
 for(let u of [4.716,5.938])chapel.b(u,8.288,2.413,.881,3.367,.248,iron)
 for(const j of [-1,1]){
  for(const v of [-1.45,-6.2,-11.1,-16.5]){
   chapel.b(j*7.16,3.74,v,.66,7.48,.54,'#93897e')
   chapel.b(j*7.16,7.48,v,.78,.23,.71,stone)
  }
  for(let i=0;i<11;i++)chapel.bar(0,14.61,-18+i*1.8,j*7.55,8.59,-18+i*1.8,.087,'#77828d')
 }
 archLight(chapel,0,5.68,.34,1.85,2.88,stone,glass)
 const sharp=new T.CylinderGeometry(.035,1,1,8)
 shape(454.562,19.138,-981.66,sharp,3.02,8.466,3.02,slate)
 const clock=tile(q=>{
  ink('#afa99d',0,0,256,256)
  q.fillStyle='#fbf3dc';q.beginPath();q.arc(128,128,123,0,7);q.fill()
  q.strokeStyle=iron;q.lineWidth=12;q.stroke()
  for(let i=0;i<12;i++){ink(iron,125,13,6,21);q.translate(128,128);q.rotate(pi/6);q.translate(-128,-128)}
  q.beginPath();q.moveTo(69,89);q.lineTo(128,128);q.lineTo(179,51);q.stroke()
 })
 chapel.plaque(5.34,12.838,2.319,2.673,2.673,clock)
 box(454.562,12.838,-979.758,2.681,2.681,.062,'white',0,clock)
 chapel.name(1.437,1.523,2.91,4.923,1.338,'STONE CHAPEL',slate)
 chapel.pole(1.437,.656,2.91,.085,1.32,iron)
 // Unbacked channel letters, with a painted drop edge for oblique views.
 function letters(label,color,font='bold 44px Arial,sans-serif',star=false){
  return tile(q=>{
   q.clearRect(0,0,256,256)
   if(star){
    q.fillStyle='#d72936';q.beginPath()
    for(let i=0;i<10;i++){
     const a=i*pi/5-half,d=i%2?.43:1
     q.lineTo(28+25*d*Math.cos(a),119+101*d*Math.sin(a))
    }
    q.fill()
   }
   q.scale(1,4.96);q.textAlign='center';q.textBaseline='middle';q.font=font
   for(let j of [1,0]){
    q.fillStyle=j?'#29201db0':color
    q.fillText(label,(star?153:128)+j*1.5,27+j*1.54,star?192:245)
   }
  })
 }
 function mall(){
  const m=facade(2484,5100,-half),{b,bar,name,pole}=m
  const plaster='#dacaaf',bronze='#655444'
  b(0,4.372,-17.158,84.12,8.761,34.351,plaster)
  for(let i=-5;i<=5;i++){
   let u=i*7.414
   b(u,2.481,.18,7.296,4.966,.485,'white',shop)
   b(u,5.314,.414,7.367,1.279,.613,[iron,'#b29464','#244e72',stone][(i+8)%4])
   b(u+3.579,3.27,.463,.42,6.62,.976,stone)
   b(u,4.386,1.241,7.12,.213,1.877,i%2?bronze:slate)
  }
  b(0,8.727,0,84.275,.498,.546,stone)
  // Glenstone food court, storefront bays and striped blue fabric canopies.
  for(let j of [-1,1]){
    const u=j*16.4
    b(u,6.58,.69,17.74,4.06,.76,j<0?'#e9d2a3':'#d5b795')
    b(u,3.98,1.09,17.71,.39,2.14,j<0?'#204768':'#443939')
    b(u,1.84,.69,16.87,3.69,.18,'white',grid)
    for(let k=-1;k<=1;k++){
     const x=u+k*5.51
     b(x,2.831,.872,5.427,.108,.141,bronze)
     b(x,.242,.907,5.427,.457,.177,bronze)
     for(const side of [-1,1])b(x+side*.92,1.872,.849,.081,3.529,.129,bronze)
     b(x,3.68,2.05,5.39,.39,.18,j<0?'#164066':'#3b302d')
     for(let side of [-1,1])bar(x+side*2.58,3.57,2.12,x+side*2.58,4.85,.77,.085,iron)
     for(let side of [-1,1])b(x+side*2.7,1.82,.85,.18,3.61,.21,bronze)
    }
  }
  m.plaque(-16.4,6.68,1.13,9.03,2.61,letters('Chick-fil-A','#af1834','italic bold 44px Georgia,serif'))
  b(-31.74,6.14,.8,12.91,4.78,.84,'#1265a3')
  b(-31.74,4.18,1.32,13.26,.36,2.24,'#e1b131')
  m.name(-31.74,6.47,1.27,11.69,1.93,'BUILD-A-BEAR','#1265a3','#ffedb3')
  for(let j of [-1,1])b(-31.74+5.94*j,1.95,1.01,.68,4.06,1.08,'#165990')
  const n=18,cap=6.943
  for(let i=0;i<n;i++){
   let t=(i+.5)*pi/n,A=-half+t,X=2484+cap*Math.cos(A),Z=5100+cap*Math.sin(A)
   for(let [y,h,c] of [[6.654,2.184,stone],[8.66,1.952,pale],[10.93,2.854,plaster],[9.512,.327,bronze],[12.513,.362,stone]]){
    box(X,y,Z,1.268,h,.456,c,-half+A)
   }
   if(i%3===1){
    box(X,3.116,Z,.92,6.246,.84,stone,A-half)
    box(X,.49,Z,.965,.98,.897,'#998273',A-half)
    box(X,5.471,Z,1.075,.33,1.03,cream,A-half)
   }
  }
  pole(0,9.45,0,6.906,.419,bronze)
  pole(0,12.439,0,6.923,.342,plaster)
    // Letter faces follow the cylindrical stone band.
  const cast={}
  for(let i=0;i<16;i++){
   const ch='BATTLEFIELD MALL'[15-i]
   if(ch===' ')continue
   let a=(i-7.5)*.173,tx=cast[ch]??=tile(q=>{
    q.clearRect(0,0,256,256);q.scale(1.48,1);q.fillStyle='#473b30'
    q.textAlign='center';q.font='bold 236px Georgia,serif';q.fillText(ch,86,212,157)
   })
   box(2484+7.247*Math.cos(a),10.99,5100+7.247*Math.sin(a),1.213,1.981,.064,'white',a-half,tx,tx)
  }
  const seal=tile(q=>{
   q.clearRect(0,0,256,256);q.fillStyle='#fbedd3';q.beginPath();q.arc(128,128,125,0,Math.PI*2);q.fill()
   q.strokeStyle=bronze;q.lineWidth=8;q.stroke()
   q.fillStyle=bronze;q.font='italic bold 180px Georgia';q.textAlign='center';q.fillText('B',128,194,177)
  })
  m.plaque(0,7.15,7.436,2.934,2.934,seal)
  for(let i=-4;i<=4;i++){b(i*1.352,2.08,1.2,1.312,4.12,.11,glass);b(i*1.352,2.094,1.294,.08,4.154,.088,pale)}
  for(let u of [-5,-2.42,2.42,5])pole(u,.578,9.37,.159,1.128,iron)
  // Shallow glazed radial cap over the round mall entrance.
  for(let i=0;i<16;i++){
   const a=i*pi/8
   m.bar(0,14.54,0,6.93*Math.sin(a),12.64,6.93*Math.cos(a),.18,bronze)
  }
  shape(2484,13.53,5100,new T.CylinderGeometry(.15,1,1,16),6.88,1.89,6.88,'#547680')
  pole(0,14.51,0,1.12,.29,bronze)
  // South Glenstone entrance pylon, visible before the front doors.
  box(2591,3.752,5103,7.921,7.453,1.877,plaster)
  const placard=sign('BATTLEFIELD MALL','#3d3b39',stone)
  box(2591,6.62,5103,10.695,1.945,2.272,'white',0,placard,placard)
  box(2591,3.13,5103,4.232,4.232,2.187,'white',0,seal,seal)
 }
 mall();yield

 function outdoorWorld(){
  const {b,bar,pole,name,plaque}=facade(-396,3209,-half)
  b(0,5.425,-16.486,69.45,10.87,32.81,oxide)
  // Blender pieces are welded by finish. Bake them into the city batches once.
  for(const [finish,count,encoded] of lodgeParts){
   const data=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0))
   const positions=Float32Array.from(new Int16Array(data.buffer,0,count*3),v=>v*.01)
   const part=new T.BufferGeometry()
   part.setAttribute('position',new T.BufferAttribute(positions,3))
   part.setIndex(new T.BufferAttribute(new Uint16Array(data.buffer,count*6),1))
   const hard=part.toNonIndexed()
   hard.computeVertexNormals()
   shape(-396,0,3209,hard,1,1,1,finish)
   hard.dispose();part.dispose()
  }
  // Logs, exposed king posts and the three overlapping peaks.
  for(let k=0;k<31;k++)b(0,k*.337+.186,.04,69,.274,.218,k%2?timber:'#78462c')
  for(let j of [-1,1]){
   b(j*25.97,6.881,.219,14.051,3.112,.237,'white',facades[5])
   for(let i=0;i<4;i++)b(j*(21.071+3.36*i),3.45,.376,2.55,4.694,.287,'white',shop)
   for(let i=1;i<=6;i++)pole(j*5.239*i,5.441,.47,.224,10.786,oak)
   bar(j*17,12.46,-8,j*17,10.277,1.86,.547,'#485437',34)
  }
  function gable(u,y,v,r,h){
    for(let i=0;i<18;i++)b(u,y+i*h/18,v,2*r*(1-i/18),h/18+.023,.421,i%2?timber:'#774329')
    for(let j of [-1,1]){
     bar(u,y+h+.187,v-1,u+j*(r+.61),y-.291,v-1,.587,oxide,4.223)
     bar(u,y+h+.262,v+1.204,u+j*(r+.61),y-.228,v+1.204,.311,'#d3914e')
     bar(u,y+.108,v+.58,u+j*(r*.671),y+h*.29,v+.58,.261,oak)
    }
    b(u,y+.03,v+.467,r*2.1,.346,.326,oak)
  }
  gable(0,9.89,.54,13.05,7.167)
  for(let j of [-1,1]){
   gable(j*12.417,7.859,1.97,5.88,3.692)
   name(j*12.417,9.06,2.277,6.479,1.264,j<0?'TRACKER':'REDHEAD',j<0?'#273434':'#f4dfb0',j<0?cream:'#365438')
   b(j*12.417,9.91,2.277,2.51,.39,.28,j<0?brick:'#81a351')
   pole(j*8.11,12.892,.83,.102,9.212,iron)
   b(j*8.11+1.253,16.836,.826,2.521,1.196,.063,j>0?brick:iron)
  }
  pole(0,18.96,.566,.073,4.31,iron)
  const stars=tile(q=>{
   for(let i=0;i<13;i++)ink(i%2?'#f5e7c9':'#b13635',0,i*256/13,256,21)
   ink('#1e3f69',0,0,110,138)
   for(let i=0;i<9;i++)for(let j=0;j<6-i%2;j++)ink(cream,5+18*j+i%2*9,5+15*i,7,8)
  })
  b(1.81,20.09,.53,3.62,1.94,.045,'white',stars,stars)
  const crest=tile(q=>{
    ink('#663725',0,0,256,256);q.fillStyle='#f9cf5d';q.beginPath();q.arc(140,128,110,0,pi*2);q.fill()
    q.strokeStyle='#942512';q.lineWidth=9;q.stroke()
    // Raised bass breaking past the left edge of the yellow oval.
    q.beginPath()
    for(let [x,y] of [[8,214],[14,156],[41,111],[33,82],[48,87],[58,65],[66,75],[86,60],[104,67],[115,36],[116,89],[83,97],[74,127],[89,155],[62,149],[57,178],[38,171],[39,214]])q.lineTo(x,y)
    q.closePath();q.fillStyle='#536a38';q.fill();q.lineWidth=5;q.strokeStyle='#312a19';q.stroke()
    q.beginPath();q.moveTo(32,173);q.quadraticCurveTo(65,77,101,79)
    q.quadraticCurveTo(82,151,32,173);q.fillStyle='#f3da97';q.fill()
    q.beginPath();q.arc(30,161,6,0,pi*2);q.fillStyle='#1b201d';q.fill()
    q.fillStyle='#95201c';q.textAlign='center';q.font='bold 54px Georgia,serif'
    for(let [t,x,y] of [['Bass',158,85],['Pro',161,139],['Shops',158,193]])q.fillText(t,x,y,141)
  })
  plaque(0,14.508,1.46,5.369,3.449,crest)
  const title=tile(q=>{
   ink('#36281d',0,0,256,256);ink('#e3ad63',0,1,256,9);ink('#e3ad63',0,246,256,9);q.fillStyle='#fff3c2';q.textAlign='center'
   q.scale(1,6.2);q.font='bold 35px Georgia';q.fillText('Outdoor World',128,33.8,241)
  })
  plaque(0,11.828,2.007,16.612,2.283,title)
  for(let i=-4;i<=4;i++){
   b(i*1.519,2.961,.665,1.513,5.919,.36,glass)
   // Timber casings over the fixed sidelights behind the vestibule.
   b(i*1.519,5.786,.934,1.506,.169,.217,oak)
   if(Math.abs(i)>2){
     b(i*1.519,.314,.959,1.488,.57,.255,timber)
     b(i*1.519,.632,.981,1.494,.094,.294,oak)
   }
   b(i*1.519-.724,2.945,.921,.154,5.877,.1,oxide)
  }
  for(let h of [2.187,4.127])b(0,h,.929,13.663,.166,.139,oxide)
  // Copper-red vestibule, stone landing and the suspended antler chandelier.
  b(0,.081,3.86,12.28,.162,6.17,'#bb9e7b')
  for(let j=-2;j<=2;j++){
    b(j*1.56,1.81,1.227,1.508,3.277,.335,'#923827')
    b(j*1.56,1.96,1.421,1.206,2.63,.07,'white',shop)
    b(j*1.56,2.742,1.485,1.242,.095,.077,oxide)
    b(j*1.56,.415,1.409,1.274,.313,.06,'#aa7651')
    b(j*1.56,1.321,1.489,1.237,.082,.074,oxide)
    for(const y of [1.234,1.867])b(j*1.56+.56,y,1.484,.085,.088,.154,'#a37638')
    b(j*1.56+.56,1.55,1.535,.054,.708,.111,'#dfb56a')
  }
  name(0,3.737,1.484,9.44,.662,'Welcome Fishermen, Hunters and Other Liars',timber,cream)
  pole(0,6.04,5.26,.046,3.91,iron)
  for(let i=0;i<12;i++){
   const a=i*pi/6,u=Math.cos(a),v=Math.sin(a)
   bar(u,4.64,5.26+v,1.54*u,5.04,5.26+1.54*v,.091,'#a57143')
   bar(u,4.64,5.26+v,Math.cos(a+pi/6),4.64,5.26+Math.sin(a+pi/6),.15,oxide)
   pole(u*1.54,5.18,5.26+1.54*v,.079,.287,'#ffdd83')
  }
  for(let v of [3.43,7.57]){
   for(let j of [-1,1]){
    const x=j*6.611
    b(x,1.11,v,1.374,2.2,1.356,'#877364')
    for(let k=0;k<6;k++)b(x,.25+k*.374,v,1.449,.091,1.445,'#b69b79')
    pole(x,3.53,v,.448,4.656,oak)
    for(const y of [2.354,5.019]){
     pole(x,y,v,.482,.169,oxide)
     for(const k of [-1,1])b(x+k*.179,y,v+.456,.068,.067,.064,'#c69a66')
    }
    bar(x,3.187,v,x-j*2.467,6.54,v,.366,timber)
    bar(x*1.36,5.653,v,0,9.084,v,.529,oak,1.02)
   }
   for(let i=-8;i<8;i++){
    const curve=t=>7.085-1.965*(t/8)**2
    bar(i,curve(i),v,i+1,curve(i+1),v,.558,oxide)
    b(i,curve(i)-.269,v+.18,.114,.162,.125,cream)
   }
  }
  const arch=tile(q=>{
    ink('#442e20',0,0,256,256);q.lineWidth=56;q.strokeStyle='#1e332f'
    q.beginPath();q.moveTo(0,220);q.quadraticCurveTo(128,-151,256,220);q.stroke()
    q.fillStyle=cream;q.textAlign='center';q.font='bold 33px Georgia,serif'
    const msg='THE GRANDADDY OF ALL OUTDOOR STORES'
    for(let i=0;i<msg.length;i++){
      const t=(i+.5)/msg.length
      q.save();q.translate(t*256,46+742*(t-.5)**2);q.transform(1,5.8*(t-.5),0,1,0,0)
      q.fillText(msg[i],0,0,6.58);q.restore()
    }
  })
  plaque(0,6.232,8.19,15.783,2.28,arch)
  for(let j of [-1,1]){
   bar(j*8.99,5.951,5.127,0,9.487,5.127,.353,'#495536',6.741)
   for(let i=0;i<6;i++){
    let x=-389.094+(i%2)*3.31,z=3209+j*(11+i*4.37)
    // Reserve the pickup stall and its entire proof camera sight line.
    if(Math.abs(z-3228)<5.5)continue
    post(x,1.895,z,.224,3.79,timber)
    for(let k=0;k<7;k++){
      const r=(2.12-.235*k)*(.97+.1*Math.sin(5*i+k)),y=1.8+k*.77+.23*Math.sin(i)
      shape(x,y,z,cone,r,2.31,r,k%2?'#33573e':'#264a34')
      for(let t=0;t<5;t++){
       const a=t*1.257+k*.92+i
       crown(x+.68*r*Math.cos(a),y-.42,z+.68*r*Math.sin(a),r*.42,k%2?'#376145':'#2b5239',.66)
      }
    }
    ball(x+2,.49,z+1,.929,pale,.752)
   }

  }
  for(const j of [-1,1]){
   for(let k=0;k<19;k++){
    const u=j*(9.8+k*1.26)
    if(j<0&&Math.abs(u+19)<5.5)continue
    const x=-391.8+Math.sin(k*2.85),z=3209-u
    ball(x,.45,z,.72+.19*Math.cos(k),k%2?'#907d64':'#b1997c',.76)
    crown(x-.63,.95,z,.85+.3*Math.sin(k),['#457143','#657936','#326342'][k%3],1)
    for(let v=0;v<3;v++)ball(x+.19,.89,z+v*.28,.14,v===1?'#efb255':'#bd5c38')
   }
   for(let i=0;i<3;i++){
    const u=j*(20+i*5)
    b(u,5.6,1.41,.19,1.26,.25,iron)
    b(u,5.42,1.67,.38,.65,.37,'#ffd18b')
    b(u,5.85,1.67,.62,.18,.64,iron)
   }
  }
  box(-283,3.469,3177,7.46,6.963,1.257,oxide)
  box(-283,9.421,3177,5.67,4.069,.244,'white',0,crest,crest)
  let banner=sign('BASS PRO SHOPS','#40271a',cream,true)
  box(-283,6.585,3177,9.271,2.009,1.66,'#fff',0,banner,banner)
  box(-283,4.721,3177,7.287,1.535,1.643,'#fff',0,sign('OUTDOOR WORLD',oxide,warm),sign('OUTDOOR WORLD',oxide,warm))
 }
 outdoorWorld();yield

 // Buildings with a distinctive outline at street level, including the
 // stepped upper floor and dark curtain wall of Hammons Tower.
 SpringfieldTowers({facade,box,plane,post,shape,crown,clearRoad,works})
 for(let [x,z,w,d,n,rot,txt] of [[152,-51,23,68,3,0,'GILLIOZ'],[178,-36,28,43,9,0,'WOODRUFF'],[-330,130,43,27,1,0,'BREWING CO.']])store(x,z,w,d,n,rot,txt)
 // Walnut Street. Keep the brick stage house behind the ornate street wall.
 function landers(){
   const f=facade(111,194),{b,bar,name}=f
   const terra='#f5ead6',sand='#cfbda8',masonry='#a54a35',bronze='#50392a',sash='#372425'
   b(0,8.52,-20.4,21.6,17.04,40.8,masonry)
   serviceDeck(111,173.6,17.04,21.6,40.8,0,true)
   b(0,18.43,-34.2,19.45,2.77,11.96,'#874436')
   serviceDeck(111,159.8,19.82,19.45,11.96)
   // A limestone base, recessed poster bays and the wood entrance doors.
   b(0,2.4,.09,21.62,4.8,.26,sand)
   b(0,2.37,.24,18.84,4.22,.09,sash)
   b(0,4.01,.401,5.41,.55,.23,'#482915')
   for(let j=-2;j<=2;j++){
     const u=j*1.08
     b(u,2.18,.34,1.042,3.84,.13,'#a36238')
     b(u,2.2,.43,.88,2.11,.085,glass)
     b(u,3.69,.43,.88,.62,.085,'#527187')
     b(u,1.74,.49,.92,.066,.09,warm)
   }
   for(const k of [-1,1]){
     const u=k*3.67
     b(u,2.21,.47,1.87,4.42,.86,terra)
     b(u,3.98,.51,2.12,.44,1.08,sand)
     b(u,2.25,.932,1.37,2.68,.13,bronze)
     name(u,3.84,1.07,1.72,.39,'LANDERS',bronze,'#ffe4ac')
     for(let j=0;j<5;j++){
       const v=j===4?u:k*(5.29+j*1.155)
       const paint=['#1f6260','#8c3342','#2b496c','#c26a30','#633b54'][j]
       const a=j===4?1.048:.409
       if(j!==4)b(v,2.39,.334,1.059,3.68,.115,glass)
       b(v,2.15,a,1.018,2.12,.085,paint)
       b(v,2.66,a+.051,.692,.43,.047,j%2?cream:warm)
       b(v,1.48,a+.051,.844,.12,.046,cream)
     }
     // Suspended bronze canopy, scalloped edge and incandescent footlights.
     for(const j of [-1,1])bar(k*3.19,8.14,.22,u+j*1.31,4.91,3.49,.069,iron)
     b(k*3.19,8.14,.241,.33,.38,.27,bronze)
   }
   b(0,4.64,1.99,10.13,.42,3.95,bronze)
   b(0,.113,1.29,5.58,.226,2.44,sand)
   b(0,.081,2.73,5.58,.156,.48,stone)
   for(const side of [-1,1])lamp(111+side*8.31,199.16+side*.492)
   b(0,4.902,1.98,10.36,.126,4.08,'#78654d')
   for(let i=-10;i<=10;i++){
     b(i*.487,5.006,3.953,.36,.157,.134,bronze)
     b(i*.487,4.586,3.978,.153,.153,.106,'#ffdfa0')
   }
   // Three paired sash bays and nine smaller lights above the stone course.
   function windowBay(u,y,w,h){
     b(u,y,.305,w+.19,h+.21,.22,sash)
     b(u,y,.421,w,h,.052,glass)
     b(u,y+.14,.462,w+.05,.094,.069,sash)
     b(u,y-h*.5-.136,.413,w+.38,.139,.33,sand)
   }
   for(const u of [-6.3,0,6.3]){
     b(u,8.73,.11,4.94,7.53,.32,terra)
     for(const y of [7.04,10.59])for(const j of [-1,1])windowBay(u+.844*j,y,1.217,2.41)
     for(const j of [-1,1]){
       for(let i=0;i<8;i++)b(u+2.43*j,5.53+i*.91,.16,i%2?.27:.59,.875,.31,terra)
       b(u+1.8*j,8.87,.326,.242,7.06,.17,sand)
     }
     b(u,8.93,.49,4.16,.21,.55,terra)
     for(let i=-3;i<=3;i++)b(u+i*.53,8.682,.447,.253,.275,.269,sand)
     b(u,12.16,.424,.53,.64,.39,terra)
     for(let i=-1;i<=1;i++)windowBay(u+i*1.18,13.835,.71,1.818)
   }
   for(const y of [4.59,5.03,12.458,15.256,15.888])b(0,y,.29,21.835,.274,.79,terra)
   for(let j=-23;j<=23;j++)b(.452*j,15.51,.46,.231,.33,.53,sand)
   for(let i=0;i<4;i++){
     const u=(i-1.5)*6.3
     b(u,13.95,.24,1.37,2.73,.54,terra)
     b(u,13.735,.55,1.01,1.49,.26,sand)
     b(u,13.727,.708,.76,1.12,.21,terra)
     for(const k of [-1,1])b(u+k*.83,15.321,.57,.48,1.12,.66,terra)
     b(u,16.608,.14,2.19,1.153,.56,terra)
   }
   for(let i=-16;i<=16;i++)b(i*.625,16.491,.23,.258,.966,.31,stone)
   b(0,17.044,.166,21.73,.242,.74,terra)
 }
 function vandivort(){
   const {b,name}=facade(87,193.8)
   const clay='#9e4935',frame='#332e31'
   b(0,10.72,-15.67,25,21.44,31.34,clay)
   serviceDeck(87,178.13,21.44,25,31.34,0,true)
   for(const y of [4.88,17.67,20.99,21.53])b(0,y,.26,25.47,.267,.85,stone)
   for(let i=-3;i<=3;i++){
     const u=i*3.45
     b(u,2.48,.084,2.81,4.37,.28,glass)
     b(u,2.49,.269,.155,4.37,.15,frame)
     for(let j=0;j<5;j++){
       const y=6.49+3.171*j
       b(u,y,.087,2.053,2.392,.211,frame)
       b(u,y,.217,1.772,2.141,.097,glass)
       b(u,y+.143,.287,1.874,.14,.07,frame)
       b(u,y-1.206,.226,2.364,.145,.47,stone)
     }
   }
   for(let i=-3.5;i<=3.5;i++)b(i*3.45,11.29,.163,.53,18.74,.53,'#b15840')
   b(0,4.077,1.755,13.85,.91,3.41,frame)
   name(0,4.12,3.48,11.45,.84,'HOTEL VANDIVORT',frame,cream)
 }
 landers()
 vandivort()
 // Low storefront east of the theater, with a continuous paved walk.
 {
   const {b,bar}=facade(127.98,194.36)
   b(0,4.47,-12.9,12.08,8.94,25.8,'#904333')
   serviceDeck(127.98,181.46,8.94,12.08,25.8)
   b(0,2.07,.08,11.61,3.68,.24,'white',shop)
   for(let i=-2;i<=2;i++){
     const u=i*2.12
     b(u,6.18,.11,1.77,2.39,.26,oxide)
     b(u,6.19,.27,1.47,2.17,.12,glass)
     b(u,6.49,.36,1.48,.122,.096,iron)
     b(u,4.94,.27,1.97,.17,.48,stone)
   }
   for(const y of [4.11,8.54])b(0,y,.18,12.27,.227,.56,'#ddbda0')
   for(let j=-9;j<=9;j++)b(j*.61,8.226,.152,.291,.42,.347,'#ba6746')
   for(let j=-1;j<=1;j++){
     for(let i=0;i<6;i++)b(j*3.88,3.88-i*.108,.346+i*.221,3.73,.193,.283,verde)
     for(const k of [-1,1])bar(j*3.88+k*1.75,3.06,.21,j*3.88+k*1.75,3.29,1.48,.084,iron)
   }
   box(105,.035,196.53,58,.103,5.31,'#d3c6af')
   for(let i=-9;i<=9;i++)plane(105+3*i,.091,196.54,.035,5.26,'#b8a995')
   for(const x of [85,97.5,125.8,133.36]){
     const z=198.34+.059*(x-105)
     if(!clearRoad(x,z,1.01))continue
     box(x,.23,z,1.74,.46,1.69,'#b68d68')
     box(x,.453,z,1.55,.091,1.51,'#564333')
     crown(x,.764,z,.79,'#557037',.54)
     for(let j=0;j<7;j++)ball(x+.61*Math.cos(j*2.4),.928,z+.58*Math.sin(j*2.4),.168,j%2?'#f1c84c':'#c83d50',.7)
   }
   // Share a single paved surface across the driveway strips opposite the theater.
   plane(122,.022,226.6,39.6,24.7,'#736f6a')
   for(const x of [106,118.5,131]){
     if(!clearRoad(x,214.96,1.3))continue
     box(x,.158,214.96,4.28,.29,2.137,stone)
     box(x,.299,214.96,4.026,.135,1.91,'#53432e')
     tree(x,214.96,1.715)
     for(const k of [-1,1])crown(x+k*1.267,.741,214.96,.733,'#719553',.835)
   }
   for(let j=0;j<13;j++){
     const x=103.61+j*3.091
     plane(x,.049,222.4,.089,5.6,'#f4efe0')
     if([0,1,4,6,7,9,11].includes(j))car(x+1.58,222.39,j%2?pi:0)
   }
 }
 // Narrow downtown parcels: ornate theater cornices and
 // brewery roof plant. Leave the projecting signs and ticket windows clear.
 for(const [x,z,w,d,h] of [[152,-51,23,68,16.85],[-330,130,43,27,8.85]]){
   const f=facade(x,z)
   serviceDeck(x,z,h+.53,w,d,0,x===152)
   for(const y of [h-.64,h+.35])f.b(0,y,d/2+.32,w+.32,.24,.74,stone)
   if(x!==-330)for(let i=-5;i<=5;i++)f.b(i*w*.085,h-.93,d/2+.33,.34,.42,.53,'#bc966f')
   if(x===-330)for(const u of [12,15,18]){
    f.pole(u,h+2.45,7,.47,3.98,'#8a918e')
    f.pole(u,h+4.53,7,.69,.24,slate)
   }
 }
 // Woodruff: recessed sash bays, limestone spandrels and a stepped cornice.
 for(let a=0;a<4;a++){
   const {b}=facade(178,-36,a*half),w=a%2?43:28,r=a%2?14:21.5,n=a%2?11:7
   for(let i=0;i<=n;i++){
     const u=(i/n-.5)*w
     b(u,22.85,r+.16,.76,36.3,.61,'#ae8764')
     if(i===n)continue
     const m=u+w/n/2
     for(let k=0;k<9;k++){
       const y=6.8+4*k
       b(m,y,r+.06,3.15,3.99,.22,k===8?'#bd9874':'#996d50')
       b(m,y,r+.21,2.59,2.84,.19,k%3?'#364655':'#4b6271')
       b(m,y,r+.36,.14,2.86,.11,stone)
       b(m,y+.55,r+.36,2.62,.12,.11,stone)
       b(m,y-1.45,r+.34,2.94,.19,.39,'#dcb990')
     }
   }
   for(const y of [5.01,36.88,40.62,41.33])b(0,y,r+.24,w+1.43,.38,1.12,stone)
   b(0,41.9,r-.16,w,.97,.51,'#906a56')
 }
 for(const u of [-7,6])for(const z of [-46,-37,-28])works.unit(178+u,40.94,z,0,1.28)
 box(178,42.43,-43,6.1,3.2,9.4,'#867d70',0,works.flutes,works.flutes)
 const dome=new T.SphereGeometry(1,22,12)
 institutional(532,-21,46,59,14,0,brick,'ABOU BEN ADHEM')
 const shrine=facade(532,-21)
 for(let i=-3;i<=3;i++)archLight(shrine,5.34*i,5.26,.34,1.96,4.77,'#e4bd86','#284557')
 for(const y of [4.95,12.39,13.25])shrine.band(y,.42,44,.33,y===12.39?verde:stone)
 for(let j=-1;j<=1;j++)post(532,14.44+j*.37,-52,22.15-.15*j,.36,j===0?verde:oxide)
 shape(532,14,-52,dome,22,12,22,'#8e644c')
 for(let x of [513,551]){
  post(x,10.6,-24,3,21,brick);post(x,21,-24,3.4,.75,stone)
  shape(x,21,-24,dome,3.3,4.1,3.3,'#498981');post(x,25,-24,.144,3,warm)
 }
 yield
 // Curved radial ribs follow the existing elliptical roof.
 for(let k=0;k<16;k++)for(let i=0;i<7;i++){
  const p=t=>[22.11*Math.cos(t)*Math.cos(k*pi/8),14+12.12*Math.sin(t),-31+22.11*Math.cos(t)*Math.sin(k*pi/8)]
  shrine.bar(...p(i*pi/14),...p((i+1)*pi/14),.199,'#af8462')
 }
 post(532,26.63,-52,.29,1.19,verde)
 serviceDeck(49,-1003,15.2,60,38,0,true)
 institutional(49,-984,60,38,15,0,stone,'GREENE COUNTY')
 for(let x of [41,45,49,53,57])post(x,6,-982,.52,12,stone)
 // Central High. The mapped campus already supplies the full rear shell.
 // The old classroom wings look across two lawns, well behind the hall
 // that projects towards the Central Street midblock crossing.
 function centralHigh(){
  const clay='#a64732',red='#963b2c',trim='#c26c4b',base='#b3aba1',ash='#e5ddce',roof='#837972'
  const sash='#292d34',pane='#688295'
  const peak=new T.Shape()
  peak.moveTo(-.5,0);peak.lineTo(.5,0);peak.lineTo(0,1);peak.closePath()
  const pediment=new T.ExtrudeGeometry(peak,{depth:1,bevelEnabled:false})
  const arch=new T.Shape()
  arch.absarc(0,0,1,0,pi,false);arch.closePath()
  const crown=new T.ShapeGeometry(arch,6)
  function wing(x,z){
   const {b,bar,pole}=facade(x,z)
   b(0,8.425,-11.4,40.7,16.85,22.8,clay)
   b(0,1.32,-.02,40.93,2.64,.51,base)
   for(const y of [2.67,6.96,16.58])b(0,y,.205,41,.183,.39,y<3?ash:trim)
   // A pitched roof, projecting end bays and the two tall brick stacks.
   shape(x,18.25,z-5.52,beam,41.23,.33,12.01,roof,.245,0,0,roofFinish(0,'metal'))
   shape(x,18.25,z-17.08,beam,41.23,.33,12.01,roof,-.245,0,0,roofFinish(0,'metal'))
   for(const j of [-1,1]){
    b(j*10.36,19.77,-6.15,1.31,5.36,1.51,red)
    b(j*10.36,22.32,-6.15,1.49,.34,1.69,trim)
    b(j*14.81,8.35,.43,11.16,16.7,1.19,clay)
    b(j*14.81,1.3,1.02,11.26,2.6,.42,base)
    for(const y of [2.63,7.01,16.58])b(j*14.81,y,1.09,11.39,.24,.48,y<3?ash:trim)
   }
   for(const u of [-14.81,0,14.81]){
    const v=u?1.36:1.89
    b(u,10.07,v-.58,5.58,14.92,1.16,red)
    shape(x+u,17.5,z+v-2.86,pediment,5.58,1.84,2.86,clay)
    for(const j of [-1,1])bar(u,19.41,v,u+2.99*j,17.45,v,.16,red,.42)
    for(const y of [6.99,11.24,15.57])b(u,y,v,5.95,.246,.41,trim)
    for(const k of [-1,0,1]){
     const h=k?1.28:2.06
     b(u+k*1.39,16.05+h/2,v+.046,.88,h,.121,sash)
     if(!k)shape(x+u,18.11,z+v+.108,crown,.443,.43,1,sash)
    }
    for(const j of [-1,1]){
     const X=u+j*1.08
     if(u)b(X,1.18,1.216,1.23,1.8,.11,sash)
     for(const y of [4.87,9.18,13.42]){
      if(!u&&y<6)continue
      b(X,y,v+.061,1.58,3.18,.14,sash)
      b(X,y+.019,v+.139,1.29,2.89,.059,pane)
      b(X,y+.43,v+.189,1.41,.117,.069,sash)
     }
    }
   }
   // Tall arched openings span the two upper floors of each recessed bay.
   for(const side of [-1,1])for(const k of [-1,0,1]){
    const u=side*(6.06+2.18*k)
    b(u,1.38,.277,1.42,1.59,.092,sash)
    b(u,4.88,.097,1.66,2.99,.205,sash)
    b(u,4.87,.192,1.42,2.57,.087,pane)
    b(u,10.89,.098,1.81,6.8,.21,sash)
    shape(x+u,14.28,z+.21,crown,.907,.955,1,sash)
    shape(x+u,14.28,z+.24,crown,.747,.795,1,'#9db2bc')
    for(const y of [9.25,12.87])b(u,y,.193,1.53,2.66,.089,pane)
    b(u,9.56,.246,.114,9.23,.059,sash)
    for(const y of [5.52,9.96,13.1])b(u,y,.247,1.68,.131,.064,sash)
   }
   b(0,4.4,1.96,3.42,3.84,.19,sash)
   b(0,1.36,3.46,5.27,2.72,3.48,base)
   for(let i=0;i<12;i++)b(0,1.26-i*.11,5.39+i*.34,3.76,2.58-i*.22,.36,ash)
   for(const j of [-1,1]){
    b(j*2.36,1.38,5.48,.92,2.76,2.13,base)
    for(const v of [2.58,5.17])pole(j*2.33,4.39,v,.245,3.32,ash)
    pole(j*3.21,1.89,10,.086,3.78,iron)
    for(const k of [-1,0,1])ball(x+j*3.21+.325*k,k?3.7:4.03,z+10,.221,'#fff2ca')
   }
   b(0,6.09,3.84,6.43,.42,5.28,ash)
   shape(x,6.29,z+1.19,pediment,6.57,1.17,5.36,ash)
  }
  wing(368.06,-999.35);wing(292.84,-1001.32)
  plane(368.06,.021,-983.12,2.52,14.62,'#cec5ad')
  plane(292.84,.021,-968.16,2.52,45.3,'#cec5ad')
  const {b,band}=facade(329.78,-956.73,.017)
  // Three stone-framed portals, roundels and a light flat roof.
  b(0,8.42,-12.73,29.42,16.84,20.81,red)
  b(0,8.41,-31.75,36.81,16.82,17.85,clay)
  b(0,8.44,-1.37,12.75,16.88,2.75,clay)
  b(0,16.98,-11.77,29.7,.34,19.97,ash)
  b(0,1.52,-2.36,29.67,3.04,.56,base)
  b(0,1.52,0,13.05,3.04,.55,ash)
  for(const y of [3,13.41,16.86]){
   band(y,.06,13.21,.33,ash)
   b(0,y,-2.28,29.63,.297,.58,ash)
  }
  for(const j of [-1,1]){
   b(j*10.53,8.14,-2.19,1.92,7.61,.24,trim)
   b(j*10.53,8.14,-2.041,1.42,7.09,.12,sash)
   b(j*10.53,1.39,-2.06,1.84,2.27,.15,iron)
   for(let k=0;k<5;k++){
    const X=j*14.742,V=-4.58-k*3.68
    b(X,8.68,V,.17,6.8,2.13,sash)
    b(X,8.68,V,.218,6.53,1.74,pane)
    b(X,8.68,V,.254,.38,1.96,sash)
   }
  }
  for(const j of [-1,0,1]){
   const X=j*3.89
   b(X,1.56,.252,2.3,3.13,.24,iron);b(X,1.48,.419,.086,2.97,.121,ash)
   b(X,5.48,.1,2.39,3.49,.23,sash)
   b(X,5.73,.223,1.99,2.8,.126,glass)
   b(X,15.11,.054,1.12,1.74,.131,sash)
   shape(329.78+X,10.47,-956.466,cyl,.86,.18,.86,base,half)
  }
  for(const X of [-5.83,-1.944,1.944,5.83])b(X,8.1,.342,.66,10.37,.879,ash)
  b(0,13.4,.397,13.21,.65,1.42,ash)
  b(0,.027,4.71,28.6,.052,11.68,'#d4bea4')
  b(0,.029,10.7,4.3,.056,2.18,'#d7c7ac')
  // Brick lawn monument in the open strip east of the drive. Keep the
  // footway and both approaches to the school crossing clear.
  const m=facade(359.91,-949.26,.32)
  m.b(0,.217,0,4.81,.43,.88,base)
  m.b(0,1.241,0,3.29,1.83,.64,red)
  const [mx,mz]=m.pos(0,-.315)
  shape(mx,2.154,mz,pediment,3.32,.32,.63,red,0,-.32)
  for(const j of [-1,1]){
    m.b(j*1.967,1.123,0,.741,1.48,.794,clay)
    m.b(j*1.967,1.88,0,.827,.17,.842,ash)
    m.bar(0,2.477,0,j*1.741,2.15,0,.127,ash,.83)
  }
  m.b(0,2.109,.333,.236,.227,.087,'#b51a1c')
  m.plaque(0,1.241,.359,2.91,1.33,tile(q=>{
    ink('#dedbd2',0,0,256,256);q.fillStyle='#252936';q.textAlign='center'
    q.font='bold 57px Georgia, serif';q.fillText('CENTRAL',128,69,159)
    q.fillText('HIGH SCHOOL',128,129,239)
    q.font='bold 33px DM, sans-serif';q.fillText('HOME OF THE BULLDOGS',128,186,235)
    q.font='bold 29px Georgia, serif';q.fillText('EST. 1893',128,229,96)
  }))
 }
 centralHigh()
 // Limestone gatehouse and twin projecting battlements on the south front.
 institutional(2079,-1356,37,56,14,0,'#998e7c')
 const gatehouse=facade(2079,-1356)
 gatehouse.b(0,7.5,1.28,8.6,15,2.56,pale)
 for(const h of [1.5,6.8,11.1,14.9])gatehouse.b(0,h,1.33,9.1,.31,2.96,stone)
 for(let j=-2;j<=2;j++)gatehouse.b(j*1.87,15.65,2.1,.91,1.46,1.15,pale)
 for(let j=-1;j<=1;j++)archLight(gatehouse,j*2.35,11.6,2.64,.69,1.65,stone,glass)
 for(const x of [-3.9,3.9]){
   gatehouse.b(x,7.55,2.66,.67,15.1,.56,stone)
   gatehouse.b(x,2.97,3.09,.99,5.94,.46,pale)
 }
 archLight(gatehouse,0,1.35,2.66,2.12,2.92,stone,iron)
 gatehouse.name(0,9.03,2.68,7.15,1.16,'PYTHIAN CASTLE',slate,cream)
 for(const x of [-1,1]){
  gatehouse.b(x*.94,2.84,2.84,1.76,2.95,.23,oxide)
  gatehouse.b(x*.94,3.35,2.99,1.34,1.45,.09,glass)
  gatehouse.b(x*3.1,.85,5.3,.49,1.7,5.57,pale)
 }
 for(let j=0;j<8;j++)gatehouse.b(0,.084*(8-j),3.16+j*.625,5.74,.168*(8-j),.67,stone)
 // Projecting gate piers, approach, rails and the inner row of evergreens.
 gatehouse.b(0,16.4,1.16,7.65,2.52,3.06,'#cabda4')
 for(let j=-1;j<=1;j++)archLight(gatehouse,j*2.16,15.56,2.78,.62,1.15,cream,iron)
 for(let k=-2;k<=2;k++)gatehouse.b(k*1.65,18.23,2.33,.86,1.21,.83,pale)
 plane(2079,.038,-1336,5.91,25,'#ccbda1')
 for(const side of [-1,1]){
   const u=side*3.77
   gatehouse.pole(u,9.22,2.69,.73,18.44,stone)
   gatehouse.pole(u,18.43,2.69,.81,.44,cream)
   for(const y of [2.4,6.9,11.3,14.98])gatehouse.pole(u,y,2.69,.793,.26,pale)
   for(let i=0;i<7;i++){
     const x=2079+side*(4.3+i*.26),z=-1349+i*2.29
     crown(x,.68,z,1.18,i%2?'#4d682a':'#75923e',.88)
     if(i%3===0){post(x+side*1.2,1.22,z,.081,2.48,iron);ball(x+side*1.2,2.53,z,.25,cream)}
   }
   for(let i=0;i<3;i++)shape(2079+side*6.55,3.1+i*1.28,-1350,cone,1.54-i*.21,5.74-i*.46,1.54-i*.21,'#244f30')
   for(let i=0;i<6;i++)tree(2079+side*(23+sin(i*1.8)*4),-1389+i*9,3.36+.72*cos(i))
   for(let j=0;j<5;j++)gatehouse.b(side*2.96,2.44-j*.272,3.28+j*1.08,.098,1.35,.099,iron)
   gatehouse.bar(side*2.96,3.11,3.29,side*2.96,2.02,7.61,.12,iron)
 }
 for(let x of [2065,2093]){
   box(x,7.33,-1356,6,14.66,6,'#a69782')
   const tower=facade(x,-1353)
   for(let y of [1.2,6.7,11.1,14.37])tower.b(0,y,-3,6.52,.32,6.52,'#d4ccba')
   for(let y of [2.1,7.4,11.5])for(let j of [-1,1])archLight(tower,j*1.27,y,.09,.68,2.23,stone,iron)
   for(let j of [-1,1])for(let i=1;i<=3;i++)tower.b(j*2.63,14.95,-i*1.8,.92,.99,1,pale)
   for(let i=-1;i<=1;i++)box(x+i*2,14.97,-1353,1.04,1.04,1,pale)
   for(const side of [-1,1]){
    tower.b(side*2.75,7.35,.16,.51,14.7,.48,stone)
    tower.b(side*2.75,14.99,.16,.94,1.1,.94,pale)
   }
 }
 serviceDeck(2079,-1384,14.21,37,56)
 for(let u=-5;u<=5;u++)box(2079+2*u,14.66,-1356,1,.97,.83,pale)
 serviceDeck(329.78,-968.31,17.19,28,18,0,true)
 function hall(x,z,w,d,h,rot,c,word){
  const f=facade(x,z,rot)
  f.b(0,h/2,0,w,h,d,c)
  f.b(0,h,0,w+.5,.58,d+.5,slate)
  for(let i=-2;i<=2;i++)f.b(i*w*.138,h*.31,d*.5,w*.136,h*.62,1.33,'#cfe6f1',grid)
  f.b(0,h*.63,d*.5,w*.74,.42,4.75,iron)
  if(word!=='OUTDOOR WORLD')serviceDeck(x,z,h+.3,w,d,rot,x===617||x===312||x===1194)
  const face=d/2
  if(word!=='OUTDOOR WORLD')for(const j of [-1,1]){
   const u=j*w*.416
   f.b(u,h*.49,face,.7,h*.98,.69,c===brick?'#c77450':pale)
   f.b(j*w*.345,h*.31,face+.78,.36,h*.62,.43,slate)
   for(let i=1;i<=5;i++)f.b(j*i*w*.058,h*.31,face+.7,.135,h*.62,.16,iron)
   if(j>0)f.b(0,h*.62,face+2.35,w*.735,.123,.18,stone)
   f.b(j*2.21,h*.24,face+.76,4.29,.16,.34,iron)
  }
  // Deep exhibition walls have recessed bays, maintenance grilles and a
  // masonry base. Keep the public side free for doors and lettering.
  if(word!=='OUTDOOR WORLD'){
   for(const sign of [-1,1]){
    const step=d/Math.max(3,Math.round(d/8.5))
    for(let v=-d/2+step*.5;v<d/2;v+=step){
     const u=sign*w*.5
     f.b(u,h*.49,v-step*.5,.67,h*.98,.73,x===818?'#bf7658':pale)
     f.b(u+sign*.075,h*.69,v,.17,h*.168,step*.69,iron,0,works.flutes)
     f.b(u+sign*.117,h*.598,v,.54,.216,step*.73,stone)
    }
    f.b(sign*w*.5,.65,0,.48,1.3,d,slate)
    f.b(sign*w*.5,h-1.025,0,.68,.36,d+.1,stone)
   }
  }
  if(x===818){
   for(let i=-3;i<=3;i++)f.b(i*6.61,5.88,face+1.68,.73,11.76,.83,stone)
   f.b(0,19.68,-6,32,1.36,20,'#7e5947')
   f.b(0,20.41,-6,32.56,.31,20.56,pale)
  }else if(x===677){
   for(let i=-3;i<=3;i++)f.b(i*11.4,h+.68,0,.43,.78,d-.76,'#c6d5da')
  }else if(x===1194){
   for(let i=-7;i<=7;i++)f.b(i*4.81,2.45,face+1.98,.19,4.91,.27,'#b8afa2')
   f.b(0,5.29,face+1.18,76,.26,2.47,cream)
  }else if(x===312){
   for(const j of [-1,1])archLight(f,j*20.43,2.44,face+.27,1.79,4.86,stone,'#355a6d')
  }
  f.name(0,h*.77,d*.5+.22,Math.min(w*.78,38),Math.min(3,h*.21),word,c,c===stone?iron:cream)
 }
 hall(617,-64,128,88,11,0,'#9b7d65','EXPO CENTER')
 hall(677,-200,90,83,12,0,'#538093','ICE PARK')
 hall(312,49,49,57,13,pi,brick,'DISCOVERY CENTER')
 hall(818,470,72,62,19,0,brick,'JUANITA K. HAMMONS HALL')
 hall(1194,2205,101,35,8,0,stone,'SPRINGFIELD ART MUSEUM')
 yield
 // The historic central portico of the federal medical center faces east
 // across the long lawn. The measured brick wings are in the footprint layer.
 {
   const f=facade(-2748,3480,-half+.032)
   f.b(0,9.64,12.9,20.31,19.28,7.15,brick)
   for(let j of [-1,1]){
    f.b(j*14,9.15,5.4,12,18.3,3.65,brick,facades[3])
    f.b(j*36.1,7.66,5.4,12.48,15.36,6.5,brick,facades[0])
    f.b(j*36.1,16.1,5.4,13.04,1,7.12,stone)
    for(let k=0;k<4;k++)f.b(j*36.1,k*3.39+3.2,8.661,11.81,.227,.58,cream)
   }
   for(let t=-7.4;t<=7.6;t+=2.957){
    f.pole(t,8.8,18,.57,15.4,stone)
    f.b(t,16.14,18,1.56,.714,1.61,cream)
    f.b(t,1.19,18,1.82,.719,1.82,stone)
   }
   for(let i=0;i<6;i++)f.b(0,.25+i*.21,18.6,20.8-i*.8,.22,7-i*.73,stone)
   for(let k=-8;k<=8;k++)f.b(k*1.13,18.06,19.36,.47,.41,.46,cream)
   for(const j of [-1,1]){
    f.bar(0,22,19.52,j*10.7,18.76,19.52,.37,cream,.55)
    for(let k=0;k<3;k++){
     const x=j*(11+k*3.76)
     for(let y=3;y<18;y+=3.34){
      f.b(x,y,7.39,1.64,2.22,.16,glass)
      f.b(x,y,7.5,.089,2.25,.115,cream)
      f.b(x,y+.39,7.5,1.67,.104,.12,cream)
      f.b(x,y-1.16,7.49,2.04,.18,.56,stone)
     }
    }
   }
   f.b(0,17.34,16.5,20.6,1.97,5.56,stone)
   f.b(0,18.52,16.61,21.29,.485,6.26,cream)
   for(let k=0;k<7;k++)f.b(0,18.8+k*.461,16.5,21-k*2.84,.478,5.81,stone)
   f.b(0,21.39,8.6,10.2,5.37,8.5,brick)
   for(let x of [-3.4,0,3.4])f.b(x,21.8,12.91,1.455,3.22,.2,glass)
   f.b(0,24.04,8.6,11.21,.74,9.67,cream)
   f.b(0,25.67,8.6,6.67,3.2,6.9,stone)
   const [cx,cz]=f.pos(0,8.6)
   shape(cx,28.21,cz,dome,4.18,2.21,4.18,'#43716b')
   f.pole(0,31.7,8.6,.14,4.4,iron)
   f.pole(-5,10,30,.16,20,iron)
   for(let j=0;j<13;j++)f.b(-2.4,19-j*.203,30,5.16,.21,.081,j%2?cream:'#bf4037')
   f.b(-3.95,18.5,30.13,2.31,1.36,.08,'#122c44')
   for(let j of [-1,1]){
     for(let i=0;i<7;i++)tree(-2520-22*i,3486+j*(96+i*1.9),3.2+i%3*.49)
   }
   // Low, freestanding entrance marker seen from the public road.
   const m=facade(-2328,3309,-.96)
   m.b(0,1.22,0,8.31,2.44,1.211,brick)
   m.b(0,2.54,0,8.71,.31,1.4,stone)
   m.name(0,1.64,.644,7.91,.79,'U.S. MEDICAL CENTER','#122c44')
   m.name(0,.826,.644,7.91,.66,'FOR FEDERAL PRISONERS','#122c44')
   for(let t of [-4.6,4.6]){m.b(t,1.49,0,1.18,3,1.57,brick);m.b(t,2.99,0,1.31,.41,1.75,stone)}
 }
 yield
 // Distinct water towers and the radio masts over the north side.
 for(const [x,z,h] of [[2715,903,34.5],[-3502,5214,42]]){
  const paint='#dbe4e6',a=x<0?0:half
  post(x,h*.346,z,1.206,h*.704,pale)
  for(let j of [-1,1])for(let k of [-1,1]){
    const f=facade(x+j*5.42,z+k*5.42)
    f.pole(0,h*.352,0,.326,h*.707,paint)
    if(j===1)for(let n=0;n<3;n++){
     f.bar(0,n*.222*h,0,-10.84,(n+1)*.222*h,0,.112,pale)
     f.bar(0,(n+1)*.222*h,0,-10.84,n*.222*h,0,.112,pale)
    }
    if(k===1)for(let n=0;n<3;n++)f.bar(0,n*.222*h,0,0,(n+1)*.222*h,-10.84,.114,paint)
  }
  shape(x,h*.733,z,cone,8.55,h*.176,8.55,paint,pi)
  post(x,h*.855,z,8.61,h*.171,paint)
  post(x,h*.798,z,9.22,.32,slate)
  // Segmented guard rail around the service gallery.
  for(let i=0;i<32;i++){
   const t=i*pi/16,r=9.06,Y=h*.798
   const X=x+r*Math.cos(t),Z=z+r*Math.sin(t)
   post(X,Y+.69,Z,.046,1.11,slate)
   for(const y of [.64,1.245])box(x+r*.995*Math.cos(t+pi/32),Y+y,z+r*.995*Math.sin(t+pi/32),1.82,.072,.066,slate,t+pi/32+half)
  }
  post(x,h*1.014,z,.19,1.16,slate)
  ball(x,h*1.014+.64,z,.22,'#ca4237')
  shape(x,h*.942,z,dome,8.65,h*.061,8.65,pale)
  for(let j of [-1,1]){
   const f=facade(x,z,a+(j<0?pi:0));f.name(0,h*.863,8.655,9.98,2.277,'SPRINGFIELD','#dce4df','#195091')
  }
 }
 for(let [x,z,h] of [[-2311,1543,84],[495,-3376,77],[496,-3389,69]]){
  const f=facade(x,z)
  for(let k=0;k<14;k++){
   const c=k%4<2?'#dbdad6':'#b9493b',d=h/14
   for(let j of [-1,1]){
    f.pole(j*.805,(k+.5)*d,0,.104,d,c)
    f.bar(j*.8,k*d,0,-j*.8,(k+1)*d,0,.104,c)
   }
   f.pole(0,(k+.5)*d,-1.01,.11,d,c)
  }
  ball(x,h,z,.39,'#fa3724')
 }
 // Freight and locomotive shops along the BNSF yard beneath the Kansas bridge.
 plane(-1724,-.014,-2384,704,122,'#857768',.126)
 for(let j=0;j<6;j++){
   const f=facade(-1724,-2398+j*7,.126)
   f.b(0,-.007,0,530,0,5.64,'#807369')
   for(let k of [-1,1])f.b(0,.048,k*.789,530,.119,.123,'#807f82')
   for(let t=-12;t<=10;t++){
     if((t+j*7)%6===0||Math.abs(t)<2||t===8&&j>2||j===5&&t< -4)continue
     const u=t*18.33,y=(t+j*52+144)%5,paint=['#b05835','#dbc396','#adaeac','#a44931','#be793f'][y]
     for(let k of [-6.3,6.3])f.b(u+k,.61,0,3.31,1.13,2.65,'#292d35')
     f.b(u,1.13,0,17.3,.51,3.06,'#4c4245')
     f.b(u,2.87,0,16.99,3.18,2.77,paint)
     for(let k=-8;k<=8;k+=2)f.b(u+k,2.87,0,.136,3.2,2.91,paint)
     f.b(u,4.52,0,17.03,.19,2.97,pale)
   }
 }
 for(let j=0;j<2;j++){
  let f=facade(-1826-j*23,-2374-j*3,.126)
  for(let side of [-1,1])f.b(0,.085,side*.78,22.4,.142,.147,slate)
  f.b(0,.85,0,21,1.51,3,iron)
  f.b(0,2.67,0,20.45,2.73,2.67,'#dc681e')
  f.b(-6,3.35,0,4.75,3,3.4,'#e47e2d')
  f.b(-6,4.07,0,4.8,1.12,3.48,glass)
  f.b(0,1.95,0,21.12,.37,2.94,'#ebbb51')
  f.b(0,3.93,0,19.21,.37,2.94,iron)
  for(const j of [-1,1]){
    for(let i=-4;i<=5;i++){
     f.b(i*1.86,2.27,j*1.64,.059,1.19,.066,warm)
     for(let k=0;k<5;k++)f.b(i*1.86+k*.217,3.26,j*1.349,.111,.81,.061,'#543d36')
    }
    f.b(.54,2.866,j*1.64,18.7,.067,.074,warm)
    for(let k=0;k<3;k++)f.b(-7.49+k*1.42,4.07,j*1.76,.12,1.2,.17,iron)
   }
   for(let k=0;k<3;k++)f.pole(3.31+2.45*k,4.22,0,.944,.27,slate)
  f.name(1,2.85,1.46,6.38,1.28,'BNSF','#e97926','#191f24')
 }
 yield
 // Department stores at the edges of the mall and the new west-side retail frontage.
 const macys=letters("macy’s",'#201d1d','46px Arial,sans-serif',true)
 const dillards=letters("Dillard’s",'#353a41','45px Georgia,serif')
 const penney=letters("JCPenney",'#29252b')
 function anchor(x,z,a,word){
  const f=facade(x,z,a),sand=word===dillards?'#eee7d6':'#e0cbb4'
  f.b(0,6.071,0,41.5,12.13,1.65,sand)
  f.b(0,8.46,.89,29.5,7.99,.87,sand)
  f.b(0,11.96,1.22,29.86,.64,.69,cream)
  f.b(0,4.91,1.62,30.1,.44,2.82,stone)
  f.b(0,2.24,.97,13.12,4.49,.27,'white',grid)
  for(let i=-4;i<=4;i++){
   f.b(i*1.63,2.24,1.17,.096,4.57,.17,slate)
   if(i!==4)f.b(i*1.63+.81,1.28,1.21,1.54,.113,.13,pale)
  }
  for(let j of [-1,1]){
   f.b(j*7.12,2.38,1.86,1.11,4.83,2.47,sand)
   f.b(j*7.12,.45,1.86,1.22,.91,2.54,'#a78f78')
   f.b(j*14.29,8.44,1.39,.38,7.56,.38,stone)
   for(let i=0;i<3;i++)f.pole(j*(3.17+1.93*i),.53,5.59,.151,1.06,slate)
  }
  if(word===dillards){
   for(let y of [10.96,11.51,12.96])f.b(0,y,1.04,27.28,.21,1.22,'#b6b3a7')
   f.b(0,12.59,.18,27.12,.89,2.41,sand)
  }else{
   for(let j of [-1,1])for(let u of [10,12,17,20])f.b(u*j,6,.82,.105,11.98,.075,'#a89481')
   f.b(0,10.98,1.4,28.59,.21,.3,stone)
  }
  f.plaque(0,8.03,1.44,20.26,4.14,word)
 }
 anchor(2431,4947,pi,macys)
 anchor(2209,4997,pi,dillards)
 anchor(1968,5168,half,dillards)
 anchor(2482,5223,-half,penney)
  for(let [x,z] of [[-5013,3008],[2582,6270]]){
   for(let i=0;i<3;i++)shape(x,7.4,z-.075*i,cyl,3.07-i*1.03,.13,3.07-i*1.03,i===1?'#fff6e6':'#be1835',half)
 }
 yield

 // Separate entrance, recessed wings and department-store anchors.
 for(let [x,z,w,d] of [[2130,5120,191,79],[2323,5100,126,50],[2209,5047,87,98],[2394,5118,110,119],[2428,4978,84,60],[2420,5331,119,77],[2002,5168,66,76],[2428,5227,107,127],[2400,5031,38,54],[2440,5162,89,30]]){
   serviceDeck(x,z,12.47,w,d,0,w>85)
   box(x,6,z,w,12,d,'#cfb49b');box(x,12,z,w+.5,.9,d+.5,'#efe4d2')
   for(let j of [-.35,-.22,.22,.35])box(x+w*j,7,z+d/2,5,11,1.14,'#9c7a60')
 }
 box(-446,6,3223,52,12,227,oxide)
 plane(-446,12.06,3223,52,227,'#8c877a',0,works.roof)
 for(let j of [-1,1]){
  box(-446+25.8*j,12.33,3223,.55,.74,227,'#695343')
  for(let k=0;k<9;k++){
   const z=3124+k*24
   works.unit(-446+j*14,12.09,z,half,1.55)
   box(-446+j*6,12.42,z,3.7,.65,12,'#9f9f8d',0,0,0,works.skylight)
   box(-446,12.14,z+10,51,.12,.13,'#676357')
  }
 }
 for(let z of [3141,3295])hall(-413,z,53,37,12,-half,timber,'OUTDOOR WORLD')
 hall(-344,3013,37,45,17,pi,'#615146','WONDERS OF WILDLIFE')
 for(let j of [-1,1]){
   post(-344+12*j,10,2995,5.1,20,'#907560')
   const x=-344+12*j
   for(let y of [1.18,4.76,11.8,18.81])post(x,y,2995,5.24,.47,'#b8a081')
   for(let i=-3;i<=3;i++){
    const a=i*pi/8,t=facade(x,2995,pi+a)
    t.b(0,15.32,5.03,1.59,4.91,.23,'#1e4145')
    t.b(0,15.33,5.19,.13,4.92,.09,'#bbad86')
    t.b(0,17.92,5.16,1.87,.32,.28,stone)
    t.bar(0,23.5,1.98,0,18.64,5.39,.155,'#77968a')
   }
   shape(-344+12*j,21,2995,cone,5.3,4.9,5.3,verde)
 }
 const aquarium=facade(-344,2990.5,pi)
 for(const j of [-1,1]){
  aquarium.bar(0,18.62,-.2,j*8.14,12.21,-.2,.53,oak,4.89)
  aquarium.bar(0,18.71,2.31,j*8.14,12.28,2.31,.32,stone)
  aquarium.b(6.11*j,5.36,1.25,.65,10.72,.74,oxide)
  aquarium.b(6.11*j,1.64,1.25,1.13,3.28,1.19,'#ad8967')
  aquarium.bar(j*6.11,8.74,1.22,j*3.68,10.76,1.22,.39,oak)
 }
 aquarium.b(0,10.83,.96,14,.38,3,verde)
 aquarium.b(0,10.58,2.39,14.13,.19,.19,oak)
 // Medical campuses use their surveyed outlines in HospitalScene.
 // Street-level details around the square, College and the south side.
 for(let [x,z,w,d] of [[151,-11,71,5],[105,190,60,7],[-11,-890,11,32],[613,-6,128,8],[1061,-199,125,10],[263,-2331,66,14]]){
   plane(x,.006,z,w,d,'#c3b2a1')
 }
 const theater=facade(2375,5331)
 theater.name(48,8.1,39,48,3.82,'BATTLEFIELD MALL','#524c4a')
 const classic=facade(-1909,78,pi)
 classic.b(0,4,-30,45,8,60,'#dfb947')
 classic.band(7.84,0,45.2,.45,'#ae342d')
 classic.name(0,6.14,.25,34,2.24,'ROUTE 66 CAR MUSEUM','#f0c537','#311f1c',false)
 classic.plaque(-17.7,3.9,.38,4,4,route66)
 for(let i=-3;i<=3;i++)classic.b(i*4,2,.083,3.851,3.79,.14,'#ffffff',grid)
 serviceDeck(-1909,108,8.09,45,60,pi,true)
 for(const j of [-1,1]){
  classic.b(18.49*j,1.31,.26,7.81,.43,.34,'#ad2920')
  classic.b(j*14.3,2.16,.38,.52,4.29,.47,'#c32e2a')
  classic.b(j*21.78,4.11,.31,.62,8.27,.54,'#ac2723')
 }
 classic.b(0,4.67,.9,29.91,.38,2.18,'#a73121')
 for(let i=-9;i<=9;i++)classic.b(i*1.56,4.52,1.99,.54,.12,.15,'#ffe9b2')
 for(let i=-3;i<=3;i++)classic.b(i*4,.94,.17,3.83,.15,.13,cream)
 // The Route 66 tribute on West Sunshine, preserved as it looked before closing.
 const diner=facade(-2855,2851),porcelain='#faf3df',pine='#355644',cherry='#be2330'
 diner.b(0,2.56,-13,28,5.12,26,porcelain)
 for(let i=0;i<16;i++)diner.b(0,5.19+i*.256,.009,28*(1-i/16),.26,.18,porcelain)
 for(let j of [-1,1]){
  diner.bar(0,9.29,-12,j*15.13,4.84,-12,.46,pine,28.8)
  diner.bar(0,9.29,2.47,j*15.13,4.84,2.47,.54,porcelain)
  for(let i=0;i<12;i++){
   const v=1.39-i*2.41
   diner.bar(0,9.551,v,j*15.12,5.11,v,.074,'#587565')
  }
  for(let k=-4;k<=4;k++)diner.b(j*7.8+k,2.21,.29,.083,2.54,.12,porcelain)
  diner.b(j*7.8,2.22,.125,9.16,2.58,.24,'white',shop)
  diner.b(j*7.8,3.65,.86,9.54,.32,1.85,pine)
  for(let i=-9;i<=9;i++)diner.b(j*7.8+i*.48,3.44,1.79,.47,i%2?.33:.45,.13,pine)
  diner.b(j*7.8,.878,.287,9.46,.24,.59,stone)
  diner.b(j*1.04,1.86,.26,1.97,3.76,.48,'white',grid)
 }
 diner.plaque(0,6.46,.276,10.11,2.11,letters("R E D ’ S",cherry,'bold 43px Arial'))
 diner.plaque(0,4.83,.31,1.34,1.33,route66)
 // The missing final E and R are intentional. The two words share an A.
 const enamel='#141219'
 const hamburg=tile(q=>{
  ink(enamel,0,0,256,256);q.textAlign='center';q.textBaseline='middle'
  q.scale(7.1,1);q.fillStyle='white';q.font='35px Anton, sans-serif'
  for(let i=0;i<7;i++)q.fillText('HAMBURG'[i],18,19+36.44*i,32)
 })
 const giant=tile(q=>{
  ink(enamel,0,0,256,256);q.textAlign='center';q.textBaseline='middle'
  q.scale(1,4.86);q.fillStyle='white';q.font='49px Anton,sans-serif'
  for(let i=0;i<5;i++)q.fillText('GIANT'[i],25.6+51.2*i,27,44)
 })
 const sx=-2855,sz=2897
 box(sx,4.31,sz,1.19,8.55,.61,'white',half,hamburg,hamburg)
 box(sx,6.739,sz,5.95,1.22,.686,'white',half,giant,giant)
 box(sx,.118,sz-3.59,3.41,.24,7.19,'#ede1d1')
 for(let x of [-1,1])box(sx+x*1.58,1.33,sz-3.67,.163,2.46,.146,enamel)
 box(sx,2.52,sz-3.67,3.25,.186,.168,enamel)
 for(let z of [-4.54,-2.8])post(sx,4.086,sz+z,.044,3.28,slate)
 box(sx,5.71,sz-3.67,.129,.086,2.43,iron)
 const reds=sign("R E D ’ S",porcelain,cherry,false)
 box(sx,4.21,sz-3.67,2.36,1.59,.267,'white',half,reds,reds)
 // Red and ivory two-tone display coupe with whitewalls, fins and chrome.
 const coupe=facade(sx,sz-3.67),chrome='#c3ccd3'
 coupe.b(0,.983,0,2.07,.71,5.32,cherry)
 coupe.b(0,1.574,-.23,1.846,.646,2.63,'#294252')
 coupe.b(0,1.944,-.23,1.863,.144,2.66,porcelain)
 coupe.b(0,1.375,0,2.105,.086,5.24,chrome)
 coupe.b(0,.967,2.679,1.362,.315,.125,chrome)
 for(let j of [-1,1]){
  coupe.b(j*.922,1.59,-.14,.049,.676,.103,porcelain)
  coupe.b(j*1.022,1.031,-1.13,.049,.375,3.08,porcelain)
  coupe.bar(j*.953,1.296,-1.19,j*.953,1.514,-2.62,.16,cherry)
  coupe.b(0,.686,j*2.644,2.146,.198,.189,chrome)
  ball(sx+j*.817,1.098,sz-1.02,.198,cream)
  for(let k of [-1,1])for(let [x,r,c] of [[.99,.392,enamel],[1.078,.301,porcelain],[1.092,.205,chrome]])
   shape(sx+j*x,.638,sz-3.67+k*1.619,cyl,r,x===.99?.213:.082,r,c,0,0,half)
 }
 yield
 hall(-237,-57,89,63,10,0,'#645447','COLLEGE STATION')
 // Jagged postwar porcelain face, script on the lower half, separate shield.
 const neon=tile(q=>{
  q.clearRect(0,0,256,256);q.beginPath()
  for(let [x,y] of [[128,22],[192,6],[231,32],[221,57],[247,76],[235,132],[247,149],[232,207],[240,238],[187,226],[128,249],[69,226],[16,238],[24,207],[9,149],[21,132],[9,76],[35,57],[25,32],[64,6]])q.lineTo(x,y)
  q.closePath();q.fillStyle='#fff7e6';q.fill()
  q.strokeStyle='#1b2a53';q.lineWidth=11;q.stroke()
  q.textAlign='center'
  for(let [txt,y,w] of [['R A I L',78,145],['H A V E N',134,199],['Motel',204,177]]){
   q.fillStyle=y===204?'#ba2926':'#222d59'
   q.font=y===204?'italic bold 77px Georgia,serif':'bold 46px Arial,sans-serif'
   q.fillText(txt,128,y,w)
  }
 })
 const rail=facade(2674,-24,.6)
 for(let j of [-1,1])rail.pole(j*1.447,2.45,0,.104,4.91,'#c9c0b5')
 rail.b(0,5.923,0,5.326,5.396,.211,'white',neon,neon)
 rail.b(1.45,2.463,0,.968,1.117,.135,'white',route66,route66)
 // Green neon outlines on the pitched portico facing Glenstone.
 const portico=facade(2665.5,-19,-half)
 for(let j of [-1,1]){
  const u=5.21*j
  portico.bar(0,3.92,8.52,j*2.38,4.66,8.52,.21,'#ae8766')
  portico.bar(u,2.63,7.15,u*.69,3.54,7.15,.22,'#885e41')
  for(let k=0;k<7;k++)portico.bar(0,5.961,k*1.43,j*6.4,3.697,k*1.43,.083,'#917354')
  portico.b(u,1.83,7.15,.741,3.66,.73,'#ab8464')
  portico.b(u,.707,7.15,1.13,1.42,1.16,'#8e6b51')
  portico.bar(0,5.721,3.89,j*6.42,3.452,3.89,.429,'#504538',9.72)
  portico.bar(0,5.721,8.79,j*6.42,3.452,8.79,.276,porcelain)
  portico.bar(0,5.721,8.98,j*6.42,3.452,8.98,.139,'#33df77')
  portico.b(j*6.39,3.46,3.89,.131,.129,9.72,'#33df77')
 }
 portico.b(0,3.592,3.73,11.66,.246,8.35,stone)
 for(let i=-2;i<=2;i++)portico.b(i*1.86,2.12,.13,1.77,4.22,.298,'white',shop)
 portico.name(0,3.936,.456,6.14,.881,'RAIL HAVEN','#283455')
 yield
}
// Blender lodge data generated by qa/lodge.py
const lodgeParts=[["#3b5144",16,"KADXBggAKAC7Bvj/QPe7Bvj/QPfXBggAQPfpAzkFQPcFBEkFKADpAzkFKAAFBEkFKAC7BggAKADXBvj/QPfXBvj/QPe7BggAQPcFBLf6QPfpA8f6KAAFBLf6KADpA8f6AAABAAIAAAACAAMAAwACAAQAAwAEAAUABQAEAAYABQAGAAcABwAGAAEABwABAAAAAwAFAAcAAwAHAAAABAACAAEABAABAAYACAAJAAoACAAKAAsACwAKAAwACwAMAA0ADQAMAA4ADQAOAA8ADwAOAAkADwAJAAgACwANAA8ACwAPAAgADAAKAAkADAAJAA4A"],["#667869",224,"KADMBhwAKADVBhwAQPfVBhwAQPfMBhwAQPfVBhYAQPfMBhYAKADVBhYAKADMBhYAKACWBoAAKACfBoAAQPefBoAAQPeWBoAAQPefBnoAQPeWBnoAKACfBnoAKACWBnoAKABhBuQAKABqBuQAQPdqBuQAQPdhBuQAQPdqBt4AQPdhBt4AKABqBt4AKABhBt4AKAArBkgBKAA0BkgBQPc0BkgBQPcrBkgBQPc0BkIBQPcrBkIBKAA0BkIBKAArBkIBKAD1BawBKAD+BawBQPf+BawBQPf1BawBQPf+BaYBQPf1BaYBKAD+BaYBKAD1BaYBKADABRACKADJBRACQPfJBRACQPfABRACQPfJBQoCQPfABQoCKADJBQoCKADABQoCKACKBXQCKACTBXQCQPeTBXQCQPeKBXQCQPeTBW4CQPeKBW4CKACTBW4CKACKBW4CKABUBdgCKABdBdgCQPddBdgCQPdUBdgCQPddBdICQPdUBdICKABdBdICKABUBdICKAAeBTwDKAAnBTwDQPcnBTwDQPceBTwDQPcnBTYDQPceBTYDKAAnBTYDKAAeBTYDKADpBKADKADyBKADQPfyBKADQPfpBKADQPfyBJoDQPfpBJoDKADyBJoDKADpBJoDKACzBAQEKAC8BAQEQPe8BAQEQPezBAQEQPe8BP4DQPezBP4DKAC8BP4DKACzBP4DKAB9BGgEKACGBGgEQPeGBGgEQPd9BGgEQPeGBGIEQPd9BGIEKACGBGIEKAB9BGIEKABIBMwEKABRBMwEQPdRBMwEQPdIBMwEQPdRBMYEQPdIBMYEKABRBMYEKABIBMYEKAASBDAFKAAbBDAFQPcbBDAFQPcSBDAFQPcbBCoFQPcSBCoFKAAbBCoFKAASBCoFKADMBur/KADVBur/QPfVBur/QPfMBur/QPfVBuT/QPfMBuT/KADVBuT/KADMBuT/KACWBob/KACfBob/QPefBob/QPeWBob/QPefBoD/QPeWBoD/KACfBoD/KACWBoD/KABhBiL/KABqBiL/QPdqBiL/QPdhBiL/QPdqBhz/QPdhBhz/KABqBhz/KABhBhz/KAArBr7+KAA0Br7+QPc0Br7+QPcrBr7+QPc0Brj+QPcrBrj+KAA0Brj+KAArBrj+KAD1BVr+KAD+BVr+QPf+BVr+QPf1BVr+QPf+BVT+QPf1BVT+KAD+BVT+KAD1BVT+KADABfb9KADJBfb9QPfJBfb9QPfABfb9QPfJBfD9QPfABfD9KADJBfD9KADABfD9KACKBZL9KACTBZL9QPeTBZL9QPeKBZL9QPeTBYz9QPeKBYz9KACTBYz9KACKBYz9KABUBS79KABdBS79QPddBS79QPdUBS79QPddBSj9QPdUBSj9KABdBSj9KABUBSj9KAAeBcr8KAAnBcr8QPcnBcr8QPceBcr8QPcnBcT8QPceBcT8KAAnBcT8KAAeBcT8KADpBGb8KADyBGb8QPfyBGb8QPfpBGb8QPfyBGD8QPfpBGD8KADyBGD8KADpBGD8KACzBAL8KAC8BAL8QPe8BAL8QPezBAL8QPe8BPz7QPezBPz7KAC8BPz7KACzBPz7KAB9BJ77KACGBJ77QPeGBJ77QPd9BJ77QPeGBJj7QPd9BJj7KACGBJj7KAB9BJj7KABIBDr7KABRBDr7QPdRBDr7QPdIBDr7QPdRBDT7QPdIBDT7KABRBDT7KABIBDT7KAASBNb6KAAbBNb6QPcbBNb6QPcSBNb6QPcbBND6QPcSBND6KAAbBND6KAASBND6AAABAAIAAAACAAMAAwACAAQAAwAEAAUABQAEAAYABQAGAAcABwAGAAEABwABAAAAAwAFAAcAAwAHAAAABAACAAEABAABAAYACAAJAAoACAAKAAsACwAKAAwACwAMAA0ADQAMAA4ADQAOAA8ADwAOAAkADwAJAAgACwANAA8ACwAPAAgADAAKAAkADAAJAA4AEAARABIAEAASABMAEwASABQAEwAUABUAFQAUABYAFQAWABcAFwAWABEAFwARABAAEwAVABcAEwAXABAAFAASABEAFAARABYAGAAZABoAGAAaABsAGwAaABwAGwAcAB0AHQAcAB4AHQAeAB8AHwAeABkAHwAZABgAGwAdAB8AGwAfABgAHAAaABkAHAAZAB4AIAAhACIAIAAiACMAIwAiACQAIwAkACUAJQAkACYAJQAmACcAJwAmACEAJwAhACAAIwAlACcAIwAnACAAJAAiACEAJAAhACYAKAApACoAKAAqACsAKwAqACwAKwAsAC0ALQAsAC4ALQAuAC8ALwAuACkALwApACgAKwAtAC8AKwAvACgALAAqACkALAApAC4AMAAxADIAMAAyADMAMwAyADQAMwA0ADUANQA0ADYANQA2ADcANwA2ADEANwAxADAAMwA1ADcAMwA3ADAANAAyADEANAAxADYAOAA5ADoAOAA6ADsAOwA6ADwAOwA8AD0APQA8AD4APQA+AD8APwA+ADkAPwA5ADgAOwA9AD8AOwA/ADgAPAA6ADkAPAA5AD4AQABBAEIAQABCAEMAQwBCAEQAQwBEAEUARQBEAEYARQBGAEcARwBGAEEARwBBAEAAQwBFAEcAQwBHAEAARABCAEEARABBAEYASABJAEoASABKAEsASwBKAEwASwBMAE0ATQBMAE4ATQBOAE8ATwBOAEkATwBJAEgASwBNAE8ASwBPAEgATABKAEkATABJAE4AUABRAFIAUABSAFMAUwBSAFQAUwBUAFUAVQBUAFYAVQBWAFcAVwBWAFEAVwBRAFAAUwBVAFcAUwBXAFAAVABSAFEAVABRAFYAWABZAFoAWABaAFsAWwBaAFwAWwBcAF0AXQBcAF4AXQBeAF8AXwBeAFkAXwBZAFgAWwBdAF8AWwBfAFgAXABaAFkAXABZAF4AYABhAGIAYABiAGMAYwBiAGQAYwBkAGUAZQBkAGYAZQBmAGcAZwBmAGEAZwBhAGAAYwBlAGcAYwBnAGAAZABiAGEAZABhAGYAaABpAGoAaABqAGsAawBqAGwAawBsAG0AbQBsAG4AbQBuAG8AbwBuAGkAbwBpAGgAawBtAG8AawBvAGgAbABqAGkAbABpAG4AcABxAHIAcAByAHMAcwByAHQAcwB0AHUAdQB0AHYAdQB2AHcAdwB2AHEAdwBxAHAAcwB1AHcAcwB3AHAAdAByAHEAdABxAHYAeAB5AHoAeAB6AHsAewB6AHwAewB8AH0AfQB8AH4AfQB+AH8AfwB+AHkAfwB5AHgAewB9AH8AewB/AHgAfAB6AHkAfAB5AH4AgACBAIIAgACCAIMAgwCCAIQAgwCEAIUAhQCEAIYAhQCGAIcAhwCGAIEAhwCBAIAAgwCFAIcAgwCHAIAAhACCAIEAhACBAIYAiACJAIoAiACKAIsAiwCKAIwAiwCMAI0AjQCMAI4AjQCOAI8AjwCOAIkAjwCJAIgAiwCNAI8AiwCPAIgAjACKAIkAjACJAI4AkACRAJIAkACSAJMAkwCSAJQAkwCUAJUAlQCUAJYAlQCWAJcAlwCWAJEAlwCRAJAAkwCVAJcAkwCXAJAAlACSAJEAlACRAJYAmACZAJoAmACaAJsAmwCaAJwAmwCcAJ0AnQCcAJ4AnQCeAJ8AnwCeAJkAnwCZAJgAmwCdAJ8AmwCfAJgAnACaAJkAnACZAJ4AoAChAKIAoACiAKMAowCiAKQAowCkAKUApQCkAKYApQCmAKcApwCmAKEApwChAKAAowClAKcAowCnAKAApACiAKEApAChAKYAqACpAKoAqACqAKsAqwCqAKwAqwCsAK0ArQCsAK4ArQCuAK8ArwCuAKkArwCpAKgAqwCtAK8AqwCvAKgArACqAKkArACpAK4AsACxALIAsACyALMAswCyALQAswC0ALUAtQC0ALYAtQC2ALcAtwC2ALEAtwCxALAAswC1ALcAswC3ALAAtACyALEAtACxALYAuAC5ALoAuAC6ALsAuwC6ALwAuwC8AL0AvQC8AL4AvQC+AL8AvwC+ALkAvwC5ALgAuwC9AL8AuwC/ALgAvAC6ALkAvAC5AL4AwADBAMIAwADCAMMAwwDCAMQAwwDEAMUAxQDEAMYAxQDGAMcAxwDGAMEAxwDBAMAAwwDFAMcAwwDHAMAAxADCAMEAxADBAMYAyADJAMoAyADKAMsAywDKAMwAywDMAM0AzQDMAM4AzQDOAM8AzwDOAMkAzwDJAMgAywDNAM8AywDPAMgAzADKAMkAzADJAM4A0ADRANIA0ADSANMA0wDSANQA0wDUANUA1QDUANYA1QDWANcA1wDWANEA1wDRANAA0wDVANcA0wDXANAA1ADSANEA1ADRANYA2ADZANoA2ADaANsA2wDaANwA2wDcAN0A3QDcAN4A3QDeAN8A3wDeANkA3wDZANgA2wDdAN8A2wDfANgA3ADaANkA3ADZAN4A"],["#ad6635",16,"QwDmBg0AQwC2BvP/HQC2BvP/HQDmBg0AHQDiAzQFHQASBE4FQwDiAzQFQwASBE4FQwC2Bg0AQwDmBvP/HQDmBvP/HQC2Bg0AHQASBLL6HQDiA8z6QwASBLL6QwDiA8z6AAABAAIAAAACAAMAAwACAAQAAwAEAAUABQAEAAYABQAGAAcABwAGAAEABwABAAAAAwAFAAcAAwAHAAAABAACAAEABAABAAYACAAJAAoACAAKAAsACwAKAAwACwAMAA0ADQAMAA4ADQAOAA8ADwAOAAkADwAJAAgACwANAA8ACwAPAAgADAAKAAkADAAJAA4A"],["#c48142",16,"XAOnAwUAXAONA/v/PgONA/v/PgOnAwUAPgMqAn8DPgNEAokDXAMqAn8DXANEAokDXAONAwUAXAOnA/v/PgOnA/v/PgONAwUAPgNEAnf8PgMqAoH8XANEAnf8XAMqAoH8AAABAAIAAAACAAMAAwACAAQAAwAEAAUABQAEAAYABQAGAAcABwAGAAEABwABAAAAAwAFAAcAAwAHAAAABAACAAEABAABAAYACAAJAAoACAAKAAsACwAKAAwACwAMAA0ADQAMAA4ADQAOAA8ADwAOAAkADwAJAAgACwANAA8ACwAPAAgADAAKAAkADAAJAA4A"],["#a76839",40,"QQPFAgcAQQPzAqgBSAPxAqgBSAPDAgcATAPsAqkBTAO+AggATAPkAqkBTAO2AgkASAPfAqoBSAOxAgoAQQPdAqoBQQOvAgoAOgPfAqoBOgOxAgoANgPkAqkBNgO2AgkANgPsAqkBNgO+AggAOgPxAqgBOgPDAgcAQQPFAvn/QQPzAlj+OgPxAlj+OgPDAvn/NgPsAlf+NgO+Avj/NgPkAlf+NgO2Avf/OgPfAlb+OgOxAvb/QQPdAlb+QQOvAvb/SAPfAlb+SAOxAvb/TAPkAlf+TAO2Avf/TAPsAlf+TAO+Avj/SAPxAlj+SAPDAvn/AAABAAIAAAACAAMAAwACAAQAAwAEAAUABQAEAAYABQAGAAcABwAGAAgABwAIAAkACQAIAAoACQAKAAsACwAKAAwACwAMAA0ADQAMAA4ADQAOAA8ADwAOABAADwAQABEABAACAAEAAQASABAAEAAOAAwADAAKAAgACAAGAAQABAABABAAEAAMAAgAEAAIAAQAEQAQABIAEQASABMAEwASAAEAEwABAAAAEwAAAAMAAwAFAAcABwAJAAsACwANAA8ADwARABMAEwADAAcABwALAA8ABwAPABMAFAAVABYAFAAWABcAFwAWABgAFwAYABkAGQAYABoAGQAaABsAGwAaABwAGwAcAB0AHQAcAB4AHQAeAB8AHwAeACAAHwAgACEAIQAgACIAIQAiACMAIwAiACQAIwAkACUAGAAWABUAFQAmACQAJAAiACAAIAAeABwAHAAaABgAGAAVACQAJAAgABwAJAAcABgAJQAkACYAJQAmACcAJwAmABUAJwAVABQAJwAUABcAFwAZABsAGwAdAB8AHwAhACMAIwAlACcAJwAXABsAGwAfACMAGwAjACcA"],["#c48a51",40,"HgNXAacCHgOiAucBFAOgAuQBFANVAaQCDgOcAt0BDgNRAZ0CDgOWAtMBDgNLAZMCFAOSAswBFANHAYwCHgOQAskBHgNFAYkCKAOSAswBKANHAYwCLgOWAtMBLgNLAZMCLgOcAt0BLgNRAZ0CKAOgAuQBKANVAaQCHgNXAVn9HgOiAhn+KAOgAhz+KANVAVz9LgOcAiP+LgNRAWP9LgOWAi3+LgNLAW39KAOSAjT+KANHAXT9HgOQAjf+HgNFAXf9FAOSAjT+FANHAXT9DgOWAi3+DgNLAW39DgOcAiP+DgNRAWP9FAOgAhz+FANVAVz9AAABAAIAAAACAAMAAwACAAQAAwAEAAUABQAEAAYABQAGAAcABwAGAAgABwAIAAkACQAIAAoACQAKAAsACwAKAAwACwAMAA0ADQAMAA4ADQAOAA8ADwAOABAADwAQABEABAACAAEAAQASABAAEAAOAAwADAAKAAgACAAGAAQABAABABAAEAAMAAgAEAAIAAQAEQAQABIAEQASABMAEwASAAEAEwABAAAAEwAAAAMAAwAFAAcABwAJAAsACwANAA8ADwARABMAEwADAAcABwALAA8ABwAPABMAFAAVABYAFAAWABcAFwAWABgAFwAYABkAGQAYABoAGQAaABsAGwAaABwAGwAcAB0AHQAcAB4AHQAeAB8AHwAeACAAHwAgACEAIQAgACIAIQAiACMAIwAiACQAIwAkACUAGAAWABUAFQAmACQAJAAiACAAIAAeABwAHAAaABgAGAAVACQAJAAgABwAJAAcABgAJQAkACYAJQAmACcAJwAmABUAJwAVABQAJwAUABcAFwAZABsAGwAdAB8AHwAhACMAIwAlACcAJwAXABsAGwAfACMAGwAjACcA"],["#87715b",48,"mAAAALUHmADQALUHCgDQALUHCgAAALUHCgDQADcHCgAAADcHmADQADcHmAAAADcHmAAAAIsKmADQAIsKCgDQAIsKCgAAAIsKCgDQAA0KCgAAAA0KmADQAA0KmAAAAA0KmAAAAGENmADQAGENCgDQAGENCgAAAGENCgDQAOMMCgAAAOMMmADQAOMMmAAAAOMMmAAAAMn4mADQAMn4CgDQAMn4CgAAAMn4CgDQAEv4CgAAAEv4mADQAEv4mAAAAEv4mAAAAPP1mADQAPP1CgDQAPP1CgAAAPP1CgDQAHX1CgAAAHX1mADQAHX1mAAAAHX1mAAAAB3zmADQAB3zCgDQAB3zCgAAAB3zCgDQAJ/yCgAAAJ/ymADQAJ/ymAAAAJ/yAAABAAIAAAACAAMAAwACAAQAAwAEAAUABQAEAAYABQAGAAcABwAGAAEABwABAAAAAwAFAAcAAwAHAAAABAACAAEABAABAAYACAAJAAoACAAKAAsACwAKAAwACwAMAA0ADQAMAA4ADQAOAA8ADwAOAAkADwAJAAgACwANAA8ACwAPAAgADAAKAAkADAAJAA4AEAARABIAEAASABMAEwASABQAEwAUABUAFQAUABYAFQAWABcAFwAWABEAFwARABAAEwAVABcAEwAXABAAFAASABEAFAARABYAGAAZABoAGAAaABsAGwAaABwAGwAcAB0AHQAcAB4AHQAeAB8AHwAeABkAHwAZABgAGwAdAB8AGwAfABgAHAAaABkAHAAZAB4AIAAhACIAIAAiACMAIwAiACQAIwAkACUAJQAkACYAJQAmACcAJwAmACEAJwAhACAAIwAlACcAIwAnACAAJAAiACEAJAAhACYAKAApACoAKAAqACsAKwAqACwAKwAsAC0ALQAsAC4ALQAuAC8ALwAuACkALwApACgAKwAtAC8AKwAvACgALAAqACkALAApAC4A"],["#ac9073",96,"ngAGALkHngAqALkHDAAqALkHDAAGALkHDAAqADIHDAAGADIHngAqADIHngAGADIHngCBALkHngClALkHDAClALkHDACBALkHDAClADIHDACBADIHngClADIHngCBADIHngAGAI8KngAqAI8KDAAqAI8KDAAGAI8KDAAqAAkKDAAGAAkKngAqAAkKngAGAAkKngCBAI8KngClAI8KDAClAI8KDACBAI8KDAClAAkKDACBAAkKngClAAkKngCBAAkKngAGAGUNngAqAGUNDAAqAGUNDAAGAGUNDAAqAN4MDAAGAN4MngAqAN4MngAGAN4MngCBAGUNngClAGUNDAClAGUNDACBAGUNDAClAN4MDACBAN4MngClAN4MngCBAN4MngAGAM74ngAqAM74DAAqAM74DAAGAM74DAAqAEf4DAAGAEf4ngAqAEf4ngAGAEf4ngCBAM74ngClAM74DAClAM74DACBAM74DAClAEf4DACBAEf4ngClAEf4ngCBAEf4ngAGAPf1ngAqAPf1DAAqAPf1DAAGAPf1DAAqAHH1DAAGAHH1ngAqAHH1ngAGAHH1ngCBAPf1ngClAPf1DAClAPf1DACBAPf1DAClAHH1DACBAHH1ngClAHH1ngCBAHH1ngAGACLzngAqACLzDAAqACLzDAAGACLzDAAqAJvyDAAGAJvyngAqAJvyngAGAJvyngCBACLzngClACLzDAClACLzDACBACLzDAClAJvyDACBAJvyngClAJvyngCBAJvyAAABAAIAAAACAAMAAwACAAQAAwAEAAUABQAEAAYABQAGAAcABwAGAAEABwABAAAAAwAFAAcAAwAHAAAABAACAAEABAABAAYACAAJAAoACAAKAAsACwAKAAwACwAMAA0ADQAMAA4ADQAOAA8ADwAOAAkADwAJAAgACwANAA8ACwAPAAgADAAKAAkADAAJAA4AEAARABIAEAASABMAEwASABQAEwAUABUAFQAUABYAFQAWABcAFwAWABEAFwARABAAEwAVABcAEwAXABAAFAASABEAFAARABYAGAAZABoAGAAaABsAGwAaABwAGwAcAB0AHQAcAB4AHQAeAB8AHwAeABkAHwAZABgAGwAdAB8AGwAfABgAHAAaABkAHAAZAB4AIAAhACIAIAAiACMAIwAiACQAIwAkACUAJQAkACYAJQAmACcAJwAmACEAJwAhACAAIwAlACcAIwAnACAAJAAiACEAJAAhACYAKAApACoAKAAqACsAKwAqACwAKwAsAC0ALQAsAC4ALQAuAC8ALwAuACkALwApACgAKwAtAC8AKwAvACgALAAqACkALAApAC4AMAAxADIAMAAyADMAMwAyADQAMwA0ADUANQA0ADYANQA2ADcANwA2ADEANwAxADAAMwA1ADcAMwA3ADAANAAyADEANAAxADYAOAA5ADoAOAA6ADsAOwA6ADwAOwA8AD0APQA8AD4APQA+AD8APwA+ADkAPwA5ADgAOwA9AD8AOwA/ADgAPAA6ADkAPAA5AD4AQABBAEIAQABCAEMAQwBCAEQAQwBEAEUARQBEAEYARQBGAEcARwBGAEEARwBBAEAAQwBFAEcAQwBHAEAARABCAEEARABBAEYASABJAEoASABKAEsASwBKAEwASwBMAE0ATQBMAE4ATQBOAE8ATwBOAEkATwBJAEgASwBNAE8ASwBPAEgATABKAEkATABJAE4AUABRAFIAUABSAFMAUwBSAFQAUwBUAFUAVQBUAFYAVQBWAFcAVwBWAFEAVwBRAFAAUwBVAFcAUwBXAFAAVABSAFEAVABRAFYAWABZAFoAWABaAFsAWwBaAFwAWwBcAF0AXQBcAF4AXQBeAF8AXwBeAFkAXwBZAFgAWwBdAF8AWwBfAFgAXABaAFkAXABZAF4A"],["#957d69",96,"ngAvALkHngBTALkHDABTALkHDAAvALkHDABTADIHDAAvADIHngBTADIHngAvADIHngCqALkHngDOALkHDADOALkHDACqALkHDADOADIHDACqADIHngDOADIHngCqADIHngAvAI8KngBTAI8KDABTAI8KDAAvAI8KDABTAAkKDAAvAAkKngBTAAkKngAvAAkKngCqAI8KngDOAI8KDADOAI8KDACqAI8KDADOAAkKDACqAAkKngDOAAkKngCqAAkKngAvAGUNngBTAGUNDABTAGUNDAAvAGUNDABTAN4MDAAvAN4MngBTAN4MngAvAN4MngCqAGUNngDOAGUNDADOAGUNDACqAGUNDADOAN4MDACqAN4MngDOAN4MngCqAN4MngAvAM74ngBTAM74DABTAM74DAAvAM74DABTAEf4DAAvAEf4ngBTAEf4ngAvAEf4ngCqAM74ngDOAM74DADOAM74DACqAM74DADOAEf4DACqAEf4ngDOAEf4ngCqAEf4ngAvAPf1ngBTAPf1DABTAPf1DAAvAPf1DABTAHH1DAAvAHH1ngBTAHH1ngAvAHH1ngCqAPf1ngDOAPf1DADOAPf1DACqAPf1DADOAHH1DACqAHH1ngDOAHH1ngCqAHH1ngAvACLzngBTACLzDABTACLzDAAvACLzDABTAJvyDAAvAJvyngBTAJvyngAvAJvyngCqACLzngDOACLzDADOACLzDACqACLzDADOAJvyDACqAJvyngDOAJvyngCqAJvyAAABAAIAAAACAAMAAwACAAQAAwAEAAUABQAEAAYABQAGAAcABwAGAAEABwABAAAAAwAFAAcAAwAHAAAABAACAAEABAABAAYACAAJAAoACAAKAAsACwAKAAwACwAMAA0ADQAMAA4ADQAOAA8ADwAOAAkADwAJAAgACwANAA8ACwAPAAgADAAKAAkADAAJAA4AEAARABIAEAASABMAEwASABQAEwAUABUAFQAUABYAFQAWABcAFwAWABEAFwARABAAEwAVABcAEwAXABAAFAASABEAFAARABYAGAAZABoAGAAaABsAGwAaABwAGwAcAB0AHQAcAB4AHQAeAB8AHwAeABkAHwAZABgAGwAdAB8AGwAfABgAHAAaABkAHAAZAB4AIAAhACIAIAAiACMAIwAiACQAIwAkACUAJQAkACYAJQAmACcAJwAmACEAJwAhACAAIwAlACcAIwAnACAAJAAiACEAJAAhACYAKAApACoAKAAqACsAKwAqACwAKwAsAC0ALQAsAC4ALQAuAC8ALwAuACkALwApACgAKwAtAC8AKwAvACgALAAqACkALAApAC4AMAAxADIAMAAyADMAMwAyADQAMwA0ADUANQA0ADYANQA2ADcANwA2ADEANwAxADAAMwA1ADcAMwA3ADAANAAyADEANAAxADYAOAA5ADoAOAA6ADsAOwA6ADwAOwA8AD0APQA8AD4APQA+AD8APwA+ADkAPwA5ADgAOwA9AD8AOwA/ADgAPAA6ADkAPAA5AD4AQABBAEIAQABCAEMAQwBCAEQAQwBEAEUARQBEAEYARQBGAEcARwBGAEEARwBBAEAAQwBFAEcAQwBHAEAARABCAEEARABBAEYASABJAEoASABKAEsASwBKAEwASwBMAE0ATQBMAE4ATQBOAE8ATwBOAEkATwBJAEgASwBNAE8ASwBPAEgATABKAEkATABJAE4AUABRAFIAUABSAFMAUwBSAFQAUwBUAFUAVQBUAFYAVQBWAFcAVwBWAFEAVwBRAFAAUwBVAFcAUwBXAFAAVABSAFEAVABRAFYAWABZAFoAWABaAFsAWwBaAFwAWwBcAF0AXQBcAF4AXQBeAF8AXwBeAFkAXwBZAFgAWwBdAF8AWwBfAFgAXABaAFkAXABZAF4A"],["#bca488",48,"ngBYALkHngB8ALkHDAB8ALkHDABYALkHDAB8ADIHDABYADIHngB8ADIHngBYADIHngBYAI8KngB8AI8KDAB8AI8KDABYAI8KDAB8AAkKDABYAAkKngB8AAkKngBYAAkKngBYAGUNngB8AGUNDAB8AGUNDABYAGUNDAB8AN4MDABYAN4MngB8AN4MngBYAN4MngBYAM74ngB8AM74DAB8AM74DABYAM74DAB8AEf4DABYAEf4ngB8AEf4ngBYAEf4ngBYAPf1ngB8APf1DAB8APf1DABYAPf1DAB8AHH1DABYAHH1ngB8AHH1ngBYAHH1ngBYACLzngB8ACLzDAB8ACLzDABYACLzDAB8AJvyDABYAJvyngB8AJvyngBYAJvyAAABAAIAAAACAAMAAwACAAQAAwAEAAUABQAEAAYABQAGAAcABwAGAAEABwABAAAAAwAFAAcAAwAHAAAABAACAAEABAABAAYACAAJAAoACAAKAAsACwAKAAwACwAMAA0ADQAMAA4ADQAOAA8ADwAOAAkADwAJAAgACwANAA8ACwAPAAgADAAKAAkADAAJAA4AEAARABIAEAASABMAEwASABQAEwAUABUAFQAUABYAFQAWABcAFwAWABEAFwARABAAEwAVABcAEwAXABAAFAASABEAFAARABYAGAAZABoAGAAaABsAGwAaABwAGwAcAB0AHQAcAB4AHQAeAB8AHwAeABkAHwAZABgAGwAdAB8AGwAfABgAHAAaABkAHAAZAB4AIAAhACIAIAAiACMAIwAiACQAIwAkACUAJQAkACYAJQAmACcAJwAmACEAJwAhACAAIwAlACcAIwAnACAAJAAiACEAJAAhACYAKAApACoAKAAqACsAKwAqACwAKwAsAC0ALQAsAC4ALQAuAC8ALwAuACkALwApACgAKwAtAC8AKwAvACgALAAqACkALAApAC4A"],["#a97140",120,"fwDIAHYHfwAGBHYHeQAGBIkHeQDIAIkHaQAGBJQHaQDIAJQHVQAGBJQHVQDIAJQHRQAGBIkHRQDIAIkHPwAGBHYHPwDIAHYHRQAGBGMHRQDIAGMHVQAGBFgHVQDIAFgHaQAGBFgHaQDIAFgHeQAGBGMHeQDIAGMHfwDIAEwKfwAGBEwKeQAGBF8KeQDIAF8KaQAGBGoKaQDIAGoKVQAGBGoKVQDIAGoKRQAGBF8KRQDIAF8KPwAGBEwKPwDIAEwKRQAGBDkKRQDIADkKVQAGBC4KVQDIAC4KaQAGBC4KaQDIAC4KeQAGBDkKeQDIADkKfwDIACINfwAGBCINeQAGBDUNeQDIADUNaQAGBEANaQDIAEANVQAGBEANVQDIAEANRQAGBDUNRQDIADUNPwAGBCINPwDIACINRQAGBA8NRQDIAA8NVQAGBAQNVQDIAAQNaQAGBAQNaQDIAAQNeQAGBA8NeQDIAA8NfwDIAIr4fwAGBIr4eQAGBJ34eQDIAJ34aQAGBKj4aQDIAKj4VQAGBKj4VQDIAKj4RQAGBJ34RQDIAJ34PwAGBIr4PwDIAIr4RQAGBHf4RQDIAHf4VQAGBGz4VQDIAGz4aQAGBGz4aQDIAGz4eQAGBHf4eQDIAHf4fwDIALT1fwAGBLT1eQAGBMf1eQDIAMf1aQAGBNL1aQDIANL1VQAGBNL1VQDIANL1RQAGBMf1RQDIAMf1PwAGBLT1PwDIALT1RQAGBKH1RQDIAKH1VQAGBJb1VQDIAJb1aQAGBJb1aQDIAJb1eQAGBKH1eQDIAKH1fwDIAN7yfwAGBN7yeQAGBPHyeQDIAPHyaQAGBPzyaQDIAPzyVQAGBPzyVQDIAPzyRQAGBPHyRQDIAPHyPwAGBN7yPwDIAN7yRQAGBMvyRQDIAMvyVQAGBMDyVQDIAMDyaQAGBMDyaQDIAMDyeQAGBMvyeQDIAMvyAAABAAIAAAACAAMAAwACAAQAAwAEAAUABQAEAAYABQAGAAcABwAGAAgABwAIAAkACQAIAAoACQAKAAsACwAKAAwACwAMAA0ADQAMAA4ADQAOAA8ADwAOABAADwAQABEABAACAAEAAQASABAAEAAOAAwADAAKAAgACAAGAAQABAABABAAEAAMAAgAEAAIAAQAEQAQABIAEQASABMAEwASAAEAEwABAAAAEwAAAAMAAwAFAAcABwAJAAsACwANAA8ADwARABMAEwADAAcABwALAA8ABwAPABMAFAAVABYAFAAWABcAFwAWABgAFwAYABkAGQAYABoAGQAaABsAGwAaABwAGwAcAB0AHQAcAB4AHQAeAB8AHwAeACAAHwAgACEAIQAgACIAIQAiACMAIwAiACQAIwAkACUAGAAWABUAFQAmACQAJAAiACAAIAAeABwAHAAaABgAGAAVACQAJAAgABwAJAAcABgAJQAkACYAJQAmACcAJwAmABUAJwAVABQAJwAUABcAFwAZABsAGwAdAB8AHwAhACMAIwAlACcAJwAXABsAGwAfACMAGwAjACcAKAApACoAKAAqACsAKwAqACwAKwAsAC0ALQAsAC4ALQAuAC8ALwAuADAALwAwADEAMQAwADIAMQAyADMAMwAyADQAMwA0ADUANQA0ADYANQA2ADcANwA2ADgANwA4ADkALAAqACkAKQA6ADgAOAA2ADQANAAyADAAMAAuACwALAApADgAOAA0ADAAOAAwACwAOQA4ADoAOQA6ADsAOwA6ACkAOwApACgAOwAoACsAKwAtAC8ALwAxADMAMwA1ADcANwA5ADsAOwArAC8ALwAzADcALwA3ADsAPAA9AD4APAA+AD8APwA+AEAAPwBAAEEAQQBAAEIAQQBCAEMAQwBCAEQAQwBEAEUARQBEAEYARQBGAEcARwBGAEgARwBIAEkASQBIAEoASQBKAEsASwBKAEwASwBMAE0AQAA+AD0APQBOAEwATABKAEgASABGAEQARABCAEAAQAA9AEwATABIAEQATABEAEAATQBMAE4ATQBOAE8ATwBOAD0ATwA9ADwATwA8AD8APwBBAEMAQwBFAEcARwBJAEsASwBNAE8ATwA/AEMAQwBHAEsAQwBLAE8AUABRAFIAUABSAFMAUwBSAFQAUwBUAFUAVQBUAFYAVQBWAFcAVwBWAFgAVwBYAFkAWQBYAFoAWQBaAFsAWwBaAFwAWwBcAF0AXQBcAF4AXQBeAF8AXwBeAGAAXwBgAGEAVABSAFEAUQBiAGAAYABeAFwAXABaAFgAWABWAFQAVABRAGAAYABcAFgAYABYAFQAYQBgAGIAYQBiAGMAYwBiAFEAYwBRAFAAYwBQAFMAUwBVAFcAVwBZAFsAWwBdAF8AXwBhAGMAYwBTAFcAVwBbAF8AVwBfAGMAZABlAGYAZABmAGcAZwBmAGgAZwBoAGkAaQBoAGoAaQBqAGsAawBqAGwAawBsAG0AbQBsAG4AbQBuAG8AbwBuAHAAbwBwAHEAcQBwAHIAcQByAHMAcwByAHQAcwB0AHUAaABmAGUAZQB2AHQAdAByAHAAcABuAGwAbABqAGgAaABlAHQAdABwAGwAdABsAGgAdQB0AHYAdQB2AHcAdwB2AGUAdwBlAGQAdwBkAGcAZwBpAGsAawBtAG8AbwBxAHMAcwB1AHcAdwBnAGsAawBvAHMAawBzAHcA"],["#b88451",240,"ZADkAmkHZADrAzsIbgDpAz4IbgDiAmwHdADkA0QIdADdAnIHdADeA0wIdADXAnoHbgDZA1IIbgDSAoAHZADXA1UIZADQAoMHWgDZA1IIWgDSAoAHVADeA0wIVADXAnoHVADkA0QIVADdAnIHWgDpAz4IWgDiAmwHZADkAoMHZADrA7EGWgDpA64GWgDiAoAHVADkA6gGVADdAnoHVADeA6AGVADXAnIHWgDZA5oGWgDSAmwHZADXA5cGZADQAmkHbgDZA5oGbgDSAmwHdADeA6AGdADXAnIHdADkA6gGdADdAnoHbgDpA64GbgDiAoAHZADkAj8KZADrAxELbgDpAxQLbgDiAkIKdADkAxoLdADdAkgKdADeAyILdADXAlAKbgDZAygLbgDSAlYKZADXAysLZADQAlkKWgDZAygLWgDSAlYKVADeAyILVADXAlAKVADkAxoLVADdAkgKWgDpAxQLWgDiAkIKZADkAlkKZADrA4cJWgDpA4QJWgDiAlYKVADkA34JVADdAlAKVADeA3YJVADXAkgKWgDZA3AJWgDSAkIKZADXA20JZADQAj8KbgDZA3AJbgDSAkIKdADeA3YJdADXAkgKdADkA34JdADdAlAKbgDpA4QJbgDiAlYKZADkAhUNZADrA+cNbgDpA+oNbgDiAhgNdADkA/ANdADdAh4NdADeA/gNdADXAiYNbgDZA/4NbgDSAiwNZADXAwEOZADQAi8NWgDZA/4NWgDSAiwNVADeA/gNVADXAiYNVADkA/ANVADdAh4NWgDpA+oNWgDiAhgNZADkAi8NZADrA10MWgDpA1oMWgDiAiwNVADkA1QMVADdAiYNVADeA0wMVADXAh4NWgDZA0YMWgDSAhgNZADXA0MMZADQAhUNbgDZA0YMbgDSAhgNdADeA0wMdADXAh4NdADkA1QMdADdAiYNbgDpA1oMbgDiAiwNZADkAn34ZADrA0/5bgDpA1L5bgDiAoD4dADkA1j5dADdAob4dADeA2D5dADXAo74bgDZA2b5bgDSApT4ZADXA2n5ZADQApf4WgDZA2b5WgDSApT4VADeA2D5VADXAo74VADkA1j5VADdAob4WgDpA1L5WgDiAoD4ZADkApf4ZADrA8X3WgDpA8L3WgDiApT4VADkA7z3VADdAo74VADeA7T3VADXAob4WgDZA673WgDSAoD4ZADXA6v3ZADQAn34bgDZA673bgDSAoD4dADeA7T3dADXAob4dADkA7z3dADdAo74bgDpA8L3bgDiApT4ZADkAqf1ZADrA3n2bgDpA3z2bgDiAqr1dADkA4L2dADdArD1dADeA4r2dADXArj1bgDZA5D2bgDSAr71ZADXA5P2ZADQAsH1WgDZA5D2WgDSAr71VADeA4r2VADXArj1VADkA4L2VADdArD1WgDpA3z2WgDiAqr1ZADkAsH1ZADrA+/0WgDpA+z0WgDiAr71VADkA+b0VADdArj1VADeA970VADXArD1WgDZA9j0WgDSAqr1ZADXA9X0ZADQAqf1bgDZA9j0bgDSAqr1dADeA970dADXArD1dADkA+b0dADdArj1bgDpA+z0bgDiAr71ZADkAtHyZADrA6PzbgDpA6bzbgDiAtTydADkA6zzdADdAtrydADeA7TzdADXAuLybgDZA7rzbgDSAujyZADXA73zZADQAuvyWgDZA7rzWgDSAujyVADeA7TzVADXAuLyVADkA6zzVADdAtryWgDpA6bzWgDiAtTyZADkAuvyZADrAxnyWgDpAxbyWgDiAujyVADkAxDyVADdAuLyVADeAwjyVADXAtryWgDZAwLyWgDSAtTyZADXA//xZADQAtHybgDZAwLybgDSAtTydADeAwjydADXAtrydADkAxDydADdAuLybgDpAxbybgDiAujyAAABAAIAAAACAAMAAwACAAQAAwAEAAUABQAEAAYABQAGAAcABwAGAAgABwAIAAkACQAIAAoACQAKAAsACwAKAAwACwAMAA0ADQAMAA4ADQAOAA8ADwAOABAADwAQABEABAACAAEAAQASABAAEAAOAAwADAAKAAgACAAGAAQABAABABAAEAAMAAgAEAAIAAQAEQAQABIAEQASABMAEwASAAEAEwABAAAAEwAAAAMAAwAFAAcABwAJAAsACwANAA8ADwARABMAEwADAAcABwALAA8ABwAPABMAFAAVABYAFAAWABcAFwAWABgAFwAYABkAGQAYABoAGQAaABsAGwAaABwAGwAcAB0AHQAcAB4AHQAeAB8AHwAeACAAHwAgACEAIQAgACIAIQAiACMAIwAiACQAIwAkACUAGAAWABUAFQAmACQAJAAiACAAIAAeABwAHAAaABgAGAAVACQAJAAgABwAJAAcABgAJQAkACYAJQAmACcAJwAmABUAJwAVABQAJwAUABcAFwAZABsAGwAdAB8AHwAhACMAIwAlACcAJwAXABsAGwAfACMAGwAjACcAKAApACoAKAAqACsAKwAqACwAKwAsAC0ALQAsAC4ALQAuAC8ALwAuADAALwAwADEAMQAwADIAMQAyADMAMwAyADQAMwA0ADUANQA0ADYANQA2ADcANwA2ADgANwA4ADkALAAqACkAKQA6ADgAOAA2ADQANAAyADAAMAAuACwALAApADgAOAA0ADAAOAAwACwAOQA4ADoAOQA6ADsAOwA6ACkAOwApACgAOwAoACsAKwAtAC8ALwAxADMAMwA1ADcANwA5ADsAOwArAC8ALwAzADcALwA3ADsAPAA9AD4APAA+AD8APwA+AEAAPwBAAEEAQQBAAEIAQQBCAEMAQwBCAEQAQwBEAEUARQBEAEYARQBGAEcARwBGAEgARwBIAEkASQBIAEoASQBKAEsASwBKAEwASwBMAE0AQAA+AD0APQBOAEwATABKAEgASABGAEQARABCAEAAQAA9AEwATABIAEQATABEAEAATQBMAE4ATQBOAE8ATwBOAD0ATwA9ADwATwA8AD8APwBBAEMAQwBFAEcARwBJAEsASwBNAE8ATwA/AEMAQwBHAEsAQwBLAE8AUABRAFIAUABSAFMAUwBSAFQAUwBUAFUAVQBUAFYAVQBWAFcAVwBWAFgAVwBYAFkAWQBYAFoAWQBaAFsAWwBaAFwAWwBcAF0AXQBcAF4AXQBeAF8AXwBeAGAAXwBgAGEAVABSAFEAUQBiAGAAYABeAFwAXABaAFgAWABWAFQAVABRAGAAYABcAFgAYABYAFQAYQBgAGIAYQBiAGMAYwBiAFEAYwBRAFAAYwBQAFMAUwBVAFcAVwBZAFsAWwBdAF8AXwBhAGMAYwBTAFcAVwBbAF8AVwBfAGMAZABlAGYAZABmAGcAZwBmAGgAZwBoAGkAaQBoAGoAaQBqAGsAawBqAGwAawBsAG0AbQBsAG4AbQBuAG8AbwBuAHAAbwBwAHEAcQBwAHIAcQByAHMAcwByAHQAcwB0AHUAaABmAGUAZQB2AHQAdAByAHAAcABuAGwAbABqAGgAaABlAHQAdABwAGwAdABsAGgAdQB0AHYAdQB2AHcAdwB2AGUAdwBlAGQAdwBkAGcAZwBpAGsAawBtAG8AbwBxAHMAcwB1AHcAdwBnAGsAawBvAHMAawBzAHcAeAB5AHoAeAB6AHsAewB6AHwAewB8AH0AfQB8AH4AfQB+AH8AfwB+AIAAfwCAAIEAgQCAAIIAgQCCAIMAgwCCAIQAgwCEAIUAhQCEAIYAhQCGAIcAhwCGAIgAhwCIAIkAfAB6AHkAeQCKAIgAiACGAIQAhACCAIAAgAB+AHwAfAB5AIgAiACEAIAAiACAAHwAiQCIAIoAiQCKAIsAiwCKAHkAiwB5AHgAiwB4AHsAewB9AH8AfwCBAIMAgwCFAIcAhwCJAIsAiwB7AH8AfwCDAIcAfwCHAIsAjACNAI4AjACOAI8AjwCOAJAAjwCQAJEAkQCQAJIAkQCSAJMAkwCSAJQAkwCUAJUAlQCUAJYAlQCWAJcAlwCWAJgAlwCYAJkAmQCYAJoAmQCaAJsAmwCaAJwAmwCcAJ0AkACOAI0AjQCeAJwAnACaAJgAmACWAJQAlACSAJAAkACNAJwAnACYAJQAnACUAJAAnQCcAJ4AnQCeAJ8AnwCeAI0AnwCNAIwAnwCMAI8AjwCRAJMAkwCVAJcAlwCZAJsAmwCdAJ8AnwCPAJMAkwCXAJsAkwCbAJ8AoAChAKIAoACiAKMAowCiAKQAowCkAKUApQCkAKYApQCmAKcApwCmAKgApwCoAKkAqQCoAKoAqQCqAKsAqwCqAKwAqwCsAK0ArQCsAK4ArQCuAK8ArwCuALAArwCwALEApACiAKEAoQCyALAAsACuAKwArACqAKgAqACmAKQApAChALAAsACsAKgAsACoAKQAsQCwALIAsQCyALMAswCyAKEAswChAKAAswCgAKMAowClAKcApwCpAKsAqwCtAK8ArwCxALMAswCjAKcApwCrAK8ApwCvALMAtAC1ALYAtAC2ALcAtwC2ALgAtwC4ALkAuQC4ALoAuQC6ALsAuwC6ALwAuwC8AL0AvQC8AL4AvQC+AL8AvwC+AMAAvwDAAMEAwQDAAMIAwQDCAMMAwwDCAMQAwwDEAMUAuAC2ALUAtQDGAMQAxADCAMAAwAC+ALwAvAC6ALgAuAC1AMQAxADAALwAxAC8ALgAxQDEAMYAxQDGAMcAxwDGALUAxwC1ALQAxwC0ALcAtwC5ALsAuwC9AL8AvwDBAMMAwwDFAMcAxwC3ALsAuwC/AMMAuwDDAMcAyADJAMoAyADKAMsAywDKAMwAywDMAM0AzQDMAM4AzQDOAM8AzwDOANAAzwDQANEA0QDQANIA0QDSANMA0wDSANQA0wDUANUA1QDUANYA1QDWANcA1wDWANgA1wDYANkAzADKAMkAyQDaANgA2ADWANQA1ADSANAA0ADOAMwAzADJANgA2ADUANAA2ADQAMwA2QDYANoA2QDaANsA2wDaAMkA2wDJAMgA2wDIAMsAywDNAM8AzwDRANMA0wDVANcA1wDZANsA2wDLAM8AzwDTANcAzwDXANsA3ADdAN4A3ADeAN8A3wDeAOAA3wDgAOEA4QDgAOIA4QDiAOMA4wDiAOQA4wDkAOUA5QDkAOYA5QDmAOcA5wDmAOgA5wDoAOkA6QDoAOoA6QDqAOsA6wDqAOwA6wDsAO0A4ADeAN0A3QDuAOwA7ADqAOgA6ADmAOQA5ADiAOAA4ADdAOwA7ADoAOQA7ADkAOAA7QDsAO4A7QDuAO8A7wDuAN0A7wDdANwA7wDcAN8A3wDhAOMA4wDlAOcA5wDpAOsA6wDtAO8A7wDfAOMA4wDnAOsA4wDrAO8A"],["#774427",16,"hwDFA48NhwADBI8NQQADBI8NQQDFA48NQQADBMEGQQDFA8EGhwADBMEGhwDFA8EGhwDFAz/5hwADBD/5QQADBD/5QQDFAz/5QQADBHHyQQDFA3HyhwADBHHyhwDFA3HyAAABAAIAAAACAAMAAwACAAQAAwAEAAUABQAEAAYABQAGAAcABwAGAAEABwABAAAAAwAFAAcAAwAHAAAABAACAAEABAABAAYACAAJAAoACAAKAAsACwAKAAwACwAMAA0ADQAMAA4ADQAOAA8ADwAOAAkADwAJAAgACwANAA8ACwAPAAgADAAKAAkADAAJAA4A"],["#71492f",480,"6QADBPQGc/6SBPQGc/6PBP0G6QAABP0Gcf6IBAIH5wD5AwIHb/5+BAIH5QDvAwIHbf53BP0G4wDoA/0Gbf50BPQG4wDlA/QGbf53BOsG4wDoA+sGb/5+BOYG5QDvA+YGcf6IBOYG5wD5A+YGc/6PBOsG6QAABOsG6QADBIQHc/6SBIQHc/6PBI0H6QAABI0Hcf6IBJIH5wD5A5IHb/5+BJIH5QDvA5IHbf53BI0H4wDoA40Hbf50BIQH4wDlA4QHbf53BHsH4wDoA3sHb/5+BHYH5QDvA3YHcf6IBHYH5wD5A3YHc/6PBHsH6QAABHsH6QADBBQIc/6SBBQIc/6PBB0I6QAABB0Icf6IBCII5wD5AyIIb/5+BCII5QDvAyIIbf53BB0I4wDoAx0Ibf50BBQI4wDlAxQIbf53BAsI4wDoAwsIb/5+BAYI5QDvAwYIcf6IBAYI5wD5AwYIc/6PBAsI6QAABAsI6QADBKQIc/6SBKQIc/6PBK0I6QAABK0Icf6IBLII5wD5A7IIb/5+BLII5QDvA7IIbf53BK0I4wDoA60Ibf50BKQI4wDlA6QIbf53BJsI4wDoA5sIb/5+BJYI5QDvA5YIcf6IBJYI5wD5A5YIc/6PBJsI6QAABJsI6QADBDQJc/6SBDQJc/6PBD0J6QAABD0Jcf6IBEIJ5wD5A0IJb/5+BEIJ5QDvA0IJbf53BD0J4wDoAz0Jbf50BDQJ4wDlAzQJbf53BCsJ4wDoAysJb/5+BCYJ5QDvAyYJcf6IBCYJ5wD5AyYJc/6PBCsJ6QAABCsJ6QADBMQJc/6SBMQJc/6PBM0J6QAABM0Jcf6IBNIJ5wD5A9IJb/5+BNIJ5QDvA9IJbf53BM0J4wDoA80Jbf50BMQJ4wDlA8QJbf53BLsJ4wDoA7sJb/5+BLYJ5QDvA7YJcf6IBLYJ5wD5A7YJc/6PBLsJ6QAABLsJ6QADBFQKc/6SBFQKc/6PBF0K6QAABF0Kcf6IBGIK5wD5A2IKb/5+BGIK5QDvA2IKbf53BF0K4wDoA10Kbf50BFQK4wDlA1QKbf53BEsK4wDoA0sKb/5+BEYK5QDvA0YKcf6IBEYK5wD5A0YKc/6PBEsK6QAABEsK6QADBOQKc/6SBOQKc/6PBO0K6QAABO0Kcf6IBPIK5wD5A/IKb/5+BPIK5QDvA/IKbf53BO0K4wDoA+0Kbf50BOQK4wDlA+QKbf53BNsK4wDoA9sKb/5+BNYK5QDvA9YKcf6IBNYK5wD5A9YKc/6PBNsK6QAABNsK6QADBHQLc/6SBHQLc/6PBH0L6QAABH0Lcf6IBIIL5wD5A4ILb/5+BIIL5QDvA4ILbf53BH0L4wDoA30Lbf50BHQL4wDlA3QLbf53BGsL4wDoA2sLb/5+BGYL5QDvA2YLcf6IBGYL5wD5A2YLc/6PBGsL6QAABGsL6QADBAQMc/6SBAQMc/6PBA0M6QAABA0Mcf6IBBIM5wD5AxIMb/5+BBIM5QDvAxIMbf53BA0M4wDoAw0Mbf50BAQM4wDlAwQMbf53BPsL4wDoA/sLb/5+BPYL5QDvA/YLcf6IBPYL5wD5A/YLc/6PBPsL6QAABPsL6QADBJQMc/6SBJQMc/6PBJ0M6QAABJ0Mcf6IBKIM5wD5A6IMb/5+BKIM5QDvA6IMbf53BJ0M4wDoA50Mbf50BJQM4wDlA5QMbf53BIsM4wDoA4sMb/5+BIYM5QDvA4YMcf6IBIYM5wD5A4YMc/6PBIsM6QAABIsM6QADBCQNc/6SBCQNc/6PBC0N6QAABC0Ncf6IBDIN5wD5AzINb/5+BDIN5QDvAzINbf53BC0N4wDoAy0Nbf50BCQN4wDlAyQNbf53BBsN4wDoAxsNb/5+BBYN5QDvAxYNcf6IBBYN5wD5AxYNc/6PBBsN6QAABBsN6QADBAz5c/6SBAz5c/6PBBX56QAABBX5cf6IBBr55wD5Axr5b/5+BBr55QDvAxr5bf53BBX54wDoAxX5bf50BAz54wDlAwz5bf53BAP54wDoAwP5b/5+BP745QDvA/74cf6IBP745wD5A/74c/6PBAP56QAABAP56QADBHz4c/6SBHz4c/6PBIX46QAABIX4cf6IBIr45wD5A4r4b/5+BIr45QDvA4r4bf53BIX44wDoA4X4bf50BHz44wDlA3z4bf53BHP44wDoA3P4b/5+BG745QDvA274cf6IBG745wD5A274c/6PBHP46QAABHP46QADBOz3c/6SBOz3c/6PBPX36QAABPX3cf6IBPr35wD5A/r3b/5+BPr35QDvA/r3bf53BPX34wDoA/X3bf50BOz34wDlA+z3bf53BOP34wDoA+P3b/5+BN735QDvA973cf6IBN735wD5A973c/6PBOP36QAABOP36QADBFz3c/6SBFz3c/6PBGX36QAABGX3cf6IBGr35wD5A2r3b/5+BGr35QDvA2r3bf53BGX34wDoA2X3bf50BFz34wDlA1z3bf53BFP34wDoA1P3b/5+BE735QDvA073cf6IBE735wD5A073c/6PBFP36QAABFP36QADBMz2c/6SBMz2c/6PBNX26QAABNX2cf6IBNr25wD5A9r2b/5+BNr25QDvA9r2bf53BNX24wDoA9X2bf50BMz24wDlA8z2bf53BMP24wDoA8P2b/5+BL725QDvA772cf6IBL725wD5A772c/6PBMP26QAABMP26QADBDz2c/6SBDz2c/6PBEX26QAABEX2cf6IBEr25wD5A0r2b/5+BEr25QDvA0r2bf53BEX24wDoA0X2bf50BDz24wDlAzz2bf53BDP24wDoAzP2b/5+BC725QDvAy72cf6IBC725wD5Ay72c/6PBDP26QAABDP26QADBKz1c/6SBKz1c/6PBLX16QAABLX1cf6IBLr15wD5A7r1b/5+BLr15QDvA7r1bf53BLX14wDoA7X1bf50BKz14wDlA6z1bf53BKP14wDoA6P1b/5+BJ715QDvA571cf6IBJ715wD5A571c/6PBKP16QAABKP16QADBBz1c/6SBBz1c/6PBCX16QAABCX1cf6IBCr15wD5Ayr1b/5+BCr15QDvAyr1bf53BCX14wDoAyX1bf50BBz14wDlAxz1bf53BBP14wDoAxP1b/5+BA715QDvAw71cf6IBA715wD5Aw71c/6PBBP16QAABBP16QADBIz0c/6SBIz0c/6PBJX06QAABJX0cf6IBJr05wD5A5r0b/5+BJr05QDvA5r0bf53BJX04wDoA5X0bf50BIz04wDlA4z0bf53BIP04wDoA4P0b/5+BH705QDvA370cf6IBH705wD5A370c/6PBIP06QAABIP06QADBPzzc/6SBPzzc/6PBAX06QAABAX0cf6IBAr05wD5Awr0b/5+BAr05QDvAwr0bf53BAX04wDoAwX0bf50BPzz4wDlA/zzbf53BPPz4wDoA/Pzb/5+BO7z5QDvA+7zcf6IBO7z5wD5A+7zc/6PBPPz6QAABPPz6QADBGzzc/6SBGzzc/6PBHXz6QAABHXzcf6IBHrz5wD5A3rzb/5+BHrz5QDvA3rzbf53BHXz4wDoA3Xzbf50BGzz4wDlA2zzbf53BGPz4wDoA2Pzb/5+BF7z5QDvA17zcf6IBF7z5wD5A17zc/6PBGPz6QAABGPz6QADBNzyc/6SBNzyc/6PBOXy6QAABOXycf6IBOry5wD5A+ryb/5+BOry5QDvA+rybf53BOXy4wDoA+Xybf50BNzy4wDlA9zybf53BNPy4wDoA9Pyb/5+BM7y5QDvA87ycf6IBM7y5wD5A87yc/6PBNPy6QAABNPyAAABAAIAAAACAAMAAwACAAQAAwAEAAUABQAEAAYABQAGAAcABwAGAAgABwAIAAkACQAIAAoACQAKAAsACwAKAAwACwAMAA0ADQAMAA4ADQAOAA8ADwAOABAADwAQABEABAACAAEAAQASABAAEAAOAAwADAAKAAgACAAGAAQABAABABAAEAAMAAgAEAAIAAQAEQAQABIAEQASABMAEwASAAEAEwABAAAAEwAAAAMAAwAFAAcABwAJAAsACwANAA8ADwARABMAEwADAAcABwALAA8ABwAPABMAFAAVABYAFAAWABcAFwAWABgAFwAYABkAGQAYABoAGQAaABsAGwAaABwAGwAcAB0AHQAcAB4AHQAeAB8AHwAeACAAHwAgACEAIQAgACIAIQAiACMAIwAiACQAIwAkACUAGAAWABUAFQAmACQAJAAiACAAIAAeABwAHAAaABgAGAAVACQAJAAgABwAJAAcABgAJQAkACYAJQAmACcAJwAmABUAJwAVABQAJwAUABcAFwAZABsAGwAdAB8AHwAhACMAIwAlACcAJwAXABsAGwAfACMAGwAjACcAKAApACoAKAAqACsAKwAqACwAKwAsAC0ALQAsAC4ALQAuAC8ALwAuADAALwAwADEAMQAwADIAMQAyADMAMwAyADQAMwA0ADUANQA0ADYANQA2ADcANwA2ADgANwA4ADkALAAqACkAKQA6ADgAOAA2ADQANAAyADAAMAAuACwALAApADgAOAA0ADAAOAAwACwAOQA4ADoAOQA6ADsAOwA6ACkAOwApACgAOwAoACsAKwAtAC8ALwAxADMAMwA1ADcANwA5ADsAOwArAC8ALwAzADcALwA3ADsAPAA9AD4APAA+AD8APwA+AEAAPwBAAEEAQQBAAEIAQQBCAEMAQwBCAEQAQwBEAEUARQBEAEYARQBGAEcARwBGAEgARwBIAEkASQBIAEoASQBKAEsASwBKAEwASwBMAE0AQAA+AD0APQBOAEwATABKAEgASABGAEQARABCAEAAQAA9AEwATABIAEQATABEAEAATQBMAE4ATQBOAE8ATwBOAD0ATwA9ADwATwA8AD8APwBBAEMAQwBFAEcARwBJAEsASwBNAE8ATwA/AEMAQwBHAEsAQwBLAE8AUABRAFIAUABSAFMAUwBSAFQAUwBUAFUAVQBUAFYAVQBWAFcAVwBWAFgAVwBYAFkAWQBYAFoAWQBaAFsAWwBaAFwAWwBcAF0AXQBcAF4AXQBeAF8AXwBeAGAAXwBgAGEAVABSAFEAUQBiAGAAYABeAFwAXABaAFgAWABWAFQAVABRAGAAYABcAFgAYABYAFQAYQBgAGIAYQBiAGMAYwBiAFEAYwBRAFAAYwBQAFMAUwBVAFcAVwBZAFsAWwBdAF8AXwBhAGMAYwBTAFcAVwBbAF8AVwBfAGMAZABlAGYAZABmAGcAZwBmAGgAZwBoAGkAaQBoAGoAaQBqAGsAawBqAGwAawBsAG0AbQBsAG4AbQBuAG8AbwBuAHAAbwBwAHEAcQBwAHIAcQByAHMAcwByAHQAcwB0AHUAaABmAGUAZQB2AHQAdAByAHAAcABuAGwAbABqAGgAaABlAHQAdABwAGwAdABsAGgAdQB0AHYAdQB2AHcAdwB2AGUAdwBlAGQAdwBkAGcAZwBpAGsAawBtAG8AbwBxAHMAcwB1AHcAdwBnAGsAawBvAHMAawBzAHcAeAB5AHoAeAB6AHsAewB6AHwAewB8AH0AfQB8AH4AfQB+AH8AfwB+AIAAfwCAAIEAgQCAAIIAgQCCAIMAgwCCAIQAgwCEAIUAhQCEAIYAhQCGAIcAhwCGAIgAhwCIAIkAfAB6AHkAeQCKAIgAiACGAIQAhACCAIAAgAB+AHwAfAB5AIgAiACEAIAAiACAAHwAiQCIAIoAiQCKAIsAiwCKAHkAiwB5AHgAiwB4AHsAewB9AH8AfwCBAIMAgwCFAIcAhwCJAIsAiwB7AH8AfwCDAIcAfwCHAIsAjACNAI4AjACOAI8AjwCOAJAAjwCQAJEAkQCQAJIAkQCSAJMAkwCSAJQAkwCUAJUAlQCUAJYAlQCWAJcAlwCWAJgAlwCYAJkAmQCYAJoAmQCaAJsAmwCaAJwAmwCcAJ0AkACOAI0AjQCeAJwAnACaAJgAmACWAJQAlACSAJAAkACNAJwAnACYAJQAnACUAJAAnQCcAJ4AnQCeAJ8AnwCeAI0AnwCNAIwAnwCMAI8AjwCRAJMAkwCVAJcAlwCZAJsAmwCdAJ8AnwCPAJMAkwCXAJsAkwCbAJ8AoAChAKIAoACiAKMAowCiAKQAowCkAKUApQCkAKYApQCmAKcApwCmAKgApwCoAKkAqQCoAKoAqQCqAKsAqwCqAKwAqwCsAK0ArQCsAK4ArQCuAK8ArwCuALAArwCwALEApACiAKEAoQCyALAAsACuAKwArACqAKgAqACmAKQApAChALAAsACsAKgAsACoAKQAsQCwALIAsQCyALMAswCyAKEAswChAKAAswCgAKMAowClAKcApwCpAKsAqwCtAK8ArwCxALMAswCjAKcApwCrAK8ApwCvALMAtAC1ALYAtAC2ALcAtwC2ALgAtwC4ALkAuQC4ALoAuQC6ALsAuwC6ALwAuwC8AL0AvQC8AL4AvQC+AL8AvwC+AMAAvwDAAMEAwQDAAMIAwQDCAMMAwwDCAMQAwwDEAMUAuAC2ALUAtQDGAMQAxADCAMAAwAC+ALwAvAC6ALgAuAC1AMQAxADAALwAxAC8ALgAxQDEAMYAxQDGAMcAxwDGALUAxwC1ALQAxwC0ALcAtwC5ALsAuwC9AL8AvwDBAMMAwwDFAMcAxwC3ALsAuwC/AMMAuwDDAMcAyADJAMoAyADKAMsAywDKAMwAywDMAM0AzQDMAM4AzQDOAM8AzwDOANAAzwDQANEA0QDQANIA0QDSANMA0wDSANQA0wDUANUA1QDUANYA1QDWANcA1wDWANgA1wDYANkAzADKAMkAyQDaANgA2ADWANQA1ADSANAA0ADOAMwAzADJANgA2ADUANAA2ADQAMwA2QDYANoA2QDaANsA2wDaAMkA2wDJAMgA2wDIAMsAywDNAM8AzwDRANMA0wDVANcA1wDZANsA2wDLAM8AzwDTANcAzwDXANsA3ADdAN4A3ADeAN8A3wDeAOAA3wDgAOEA4QDgAOIA4QDiAOMA4wDiAOQA4wDkAOUA5QDkAOYA5QDmAOcA5wDmAOgA5wDoAOkA6QDoAOoA6QDqAOsA6wDqAOwA6wDsAO0A4ADeAN0A3QDuAOwA7ADqAOgA6ADmAOQA5ADiAOAA4ADdAOwA7ADoAOQA7ADkAOAA7QDsAO4A7QDuAO8A7wDuAN0A7wDdANwA7wDcAN8A3wDhAOMA4wDlAOcA5wDpAOsA6wDtAO8A7wDfAOMA4wDnAOsA4wDrAO8A8ADxAPIA8ADyAPMA8wDyAPQA8wD0APUA9QD0APYA9QD2APcA9wD2APgA9wD4APkA+QD4APoA+QD6APsA+wD6APwA+wD8AP0A/QD8AP4A/QD+AP8A/wD+AAAB/wAAAQEB9ADyAPEA8QACAQABAAH+APwA/AD6APgA+AD2APQA9ADxAAABAAH8APgAAAH4APQAAQEAAQIBAQECAQMBAwECAfEAAwHxAPAAAwHwAPMA8wD1APcA9wD5APsA+wD9AP8A/wABAQMBAwHzAPcA9wD7AP8A9wD/AAMBBAEFAQYBBAEGAQcBBwEGAQgBBwEIAQkBCQEIAQoBCQEKAQsBCwEKAQwBCwEMAQ0BDQEMAQ4BDQEOAQ8BDwEOARABDwEQAREBEQEQARIBEQESARMBEwESARQBEwEUARUBCAEGAQUBBQEWARQBFAESARABEAEOAQwBDAEKAQgBCAEFARQBFAEQAQwBFAEMAQgBFQEUARYBFQEWARcBFwEWAQUBFwEFAQQBFwEEAQcBBwEJAQsBCwENAQ8BDwERARMBEwEVARcBFwEHAQsBCwEPARMBCwETARcBGAEZARoBGAEaARsBGwEaARwBGwEcAR0BHQEcAR4BHQEeAR8BHwEeASABHwEgASEBIQEgASIBIQEiASMBIwEiASQBIwEkASUBJQEkASYBJQEmAScBJwEmASgBJwEoASkBHAEaARkBGQEqASgBKAEmASQBJAEiASABIAEeARwBHAEZASgBKAEkASABKAEgARwBKQEoASoBKQEqASsBKwEqARkBKwEZARgBKwEYARsBGwEdAR8BHwEhASMBIwElAScBJwEpASsBKwEbAR8BHwEjAScBHwEnASsBLAEtAS4BLAEuAS8BLwEuATABLwEwATEBMQEwATIBMQEyATMBMwEyATQBMwE0ATUBNQE0ATYBNQE2ATcBNwE2ATgBNwE4ATkBOQE4AToBOQE6ATsBOwE6ATwBOwE8AT0BMAEuAS0BLQE+ATwBPAE6ATgBOAE2ATQBNAEyATABMAEtATwBPAE4ATQBPAE0ATABPQE8AT4BPQE+AT8BPwE+AS0BPwEtASwBPwEsAS8BLwExATMBMwE1ATcBNwE5ATsBOwE9AT8BPwEvATMBMwE3ATsBMwE7AT8BQAFBAUIBQAFCAUMBQwFCAUQBQwFEAUUBRQFEAUYBRQFGAUcBRwFGAUgBRwFIAUkBSQFIAUoBSQFKAUsBSwFKAUwBSwFMAU0BTQFMAU4BTQFOAU8BTwFOAVABTwFQAVEBRAFCAUEBQQFSAVABUAFOAUwBTAFKAUgBSAFGAUQBRAFBAVABUAFMAUgBUAFIAUQBUQFQAVIBUQFSAVMBUwFSAUEBUwFBAUABUwFAAUMBQwFFAUcBRwFJAUsBSwFNAU8BTwFRAVMBUwFDAUcBRwFLAU8BRwFPAVMBVAFVAVYBVAFWAVcBVwFWAVgBVwFYAVkBWQFYAVoBWQFaAVsBWwFaAVwBWwFcAV0BXQFcAV4BXQFeAV8BXwFeAWABXwFgAWEBYQFgAWIBYQFiAWMBYwFiAWQBYwFkAWUBWAFWAVUBVQFmAWQBZAFiAWABYAFeAVwBXAFaAVgBWAFVAWQBZAFgAVwBZAFcAVgBZQFkAWYBZQFmAWcBZwFmAVUBZwFVAVQBZwFUAVcBVwFZAVsBWwFdAV8BXwFhAWMBYwFlAWcBZwFXAVsBWwFfAWMBWwFjAWcBaAFpAWoBaAFqAWsBawFqAWwBawFsAW0BbQFsAW4BbQFuAW8BbwFuAXABbwFwAXEBcQFwAXIBcQFyAXMBcwFyAXQBcwF0AXUBdQF0AXYBdQF2AXcBdwF2AXgBdwF4AXkBbAFqAWkBaQF6AXgBeAF2AXQBdAFyAXABcAFuAWwBbAFpAXgBeAF0AXABeAFwAWwBeQF4AXoBeQF6AXsBewF6AWkBewFpAWgBewFoAWsBawFtAW8BbwFxAXMBcwF1AXcBdwF5AXsBewFrAW8BbwFzAXcBbwF3AXsBfAF9AX4BfAF+AX8BfwF+AYABfwGAAYEBgQGAAYIBgQGCAYMBgwGCAYQBgwGEAYUBhQGEAYYBhQGGAYcBhwGGAYgBhwGIAYkBiQGIAYoBiQGKAYsBiwGKAYwBiwGMAY0BgAF+AX0BfQGOAYwBjAGKAYgBiAGGAYQBhAGCAYABgAF9AYwBjAGIAYQBjAGEAYABjQGMAY4BjQGOAY8BjwGOAX0BjwF9AXwBjwF8AX8BfwGBAYMBgwGFAYcBhwGJAYsBiwGNAY8BjwF/AYMBgwGHAYsBgwGLAY8BkAGRAZIBkAGSAZMBkwGSAZQBkwGUAZUBlQGUAZYBlQGWAZcBlwGWAZgBlwGYAZkBmQGYAZoBmQGaAZsBmwGaAZwBmwGcAZ0BnQGcAZ4BnQGeAZ8BnwGeAaABnwGgAaEBlAGSAZEBkQGiAaABoAGeAZwBnAGaAZgBmAGWAZQBlAGRAaABoAGcAZgBoAGYAZQBoQGgAaIBoQGiAaMBowGiAZEBowGRAZABowGQAZMBkwGVAZcBlwGZAZsBmwGdAZ8BnwGhAaMBowGTAZcBlwGbAZ8BlwGfAaMBpAGlAaYBpAGmAacBpwGmAagBpwGoAakBqQGoAaoBqQGqAasBqwGqAawBqwGsAa0BrQGsAa4BrQGuAa8BrwGuAbABrwGwAbEBsQGwAbIBsQGyAbMBswGyAbQBswG0AbUBqAGmAaUBpQG2AbQBtAGyAbABsAGuAawBrAGqAagBqAGlAbQBtAGwAawBtAGsAagBtQG0AbYBtQG2AbcBtwG2AaUBtwGlAaQBtwGkAacBpwGpAasBqwGtAa8BrwGxAbMBswG1AbcBtwGnAasBqwGvAbMBqwGzAbcBuAG5AboBuAG6AbsBuwG6AbwBuwG8Ab0BvQG8Ab4BvQG+Ab8BvwG+AcABvwHAAcEBwQHAAcIBwQHCAcMBwwHCAcQBwwHEAcUBxQHEAcYBxQHGAccBxwHGAcgBxwHIAckBvAG6AbkBuQHKAcgByAHGAcQBxAHCAcABwAG+AbwBvAG5AcgByAHEAcAByAHAAbwByQHIAcoByQHKAcsBywHKAbkBywG5AbgBywG4AbsBuwG9Ab8BvwHBAcMBwwHFAccBxwHJAcsBywG7Ab8BvwHDAccBvwHHAcsBzAHNAc4BzAHOAc8BzwHOAdABzwHQAdEB0QHQAdIB0QHSAdMB0wHSAdQB0wHUAdUB1QHUAdYB1QHWAdcB1wHWAdgB1wHYAdkB2QHYAdoB2QHaAdsB2wHaAdwB2wHcAd0B0AHOAc0BzQHeAdwB3AHaAdgB2AHWAdQB1AHSAdAB0AHNAdwB3AHYAdQB3AHUAdAB3QHcAd4B3QHeAd8B3wHeAc0B3wHNAcwB3wHMAc8BzwHRAdMB0wHVAdcB1wHZAdsB2wHdAd8B3wHPAdMB0wHXAdsB0wHbAd8B"],["#837265",16,"EfwuBIYJEfxgBoYJj/pgBoYJj/ouBIYJj/pgBiMIj/ouBCMIEfxgBiMIEfwuBCMIEfwuBN33EfxgBt33j/pgBt33j/ouBN33j/pgBnr2j/ouBHr2EfxgBnr2EfwuBHr2AAABAAIAAAACAAMAAwACAAQAAwAEAAUABQAEAAYABQAGAAcABwAGAAEABwABAAAAAwAFAAcAAwAHAAAABAACAAEABAABAAYACAAJAAoACAAKAAsACwAKAAwACwAMAA0ADQAMAA4ADQAOAA8ADwAOAAkADwAJAAgACwANAA8ACwAPAAgADAAKAAkADAAJAA4A"],["#a18f7c",48,"F/xYBI0JF/yOBI0JifqOBI0JifpYBI0JifqOBBsIifpYBBsIF/yOBBsIF/xYBBsIF/wSBY0JF/xIBY0JifpIBY0JifoSBY0JifpIBRsIifoSBRsIF/xIBRsIF/wSBRsIF/zMBY0JF/wCBo0JifoCBo0JifrMBY0JifoCBhsIifrMBRsIF/wCBhsIF/zMBRsIF/xYBOX3F/yOBOX3ifqOBOX3ifpYBOX3ifqOBHP2ifpYBHP2F/yOBHP2F/xYBHP2F/wSBeX3F/xIBeX3ifpIBeX3ifoSBeX3ifpIBXP2ifoSBXP2F/xIBXP2F/wSBXP2F/zMBeX3F/wCBuX3ifoCBuX3ifrMBeX3ifoCBnP2ifrMBXP2F/wCBnP2F/zMBXP2AAABAAIAAAACAAMAAwACAAQAAwAEAAUABQAEAAYABQAGAAcABwAGAAEABwABAAAAAwAFAAcAAwAHAAAABAACAAEABAABAAYACAAJAAoACAAKAAsACwAKAAwACwAMAA0ADQAMAA4ADQAOAA8ADwAOAAkADwAJAAgACwANAA8ACwAPAAgADAAKAAkADAAJAA4AEAARABIAEAASABMAEwASABQAEwAUABUAFQAUABYAFQAWABcAFwAWABEAFwARABAAEwAVABcAEwAXABAAFAASABEAFAARABYAGAAZABoAGAAaABsAGwAaABwAGwAcAB0AHQAcAB4AHQAeAB8AHwAeABkAHwAZABgAGwAdAB8AGwAfABgAHAAaABkAHAAZAB4AIAAhACIAIAAiACMAIwAiACQAIwAkACUAJQAkACYAJQAmACcAJwAmACEAJwAhACAAIwAlACcAIwAnACAAJAAiACEAJAAhACYAKAApACoAKAAqACsAKwAqACwAKwAsAC0ALQAsAC4ALQAuAC8ALwAuACkALwApACgAKwAtAC8AKwAvACgALAAqACkALAApAC4A"],["#b49d83",48,"F/yWBI0JF/zMBI0JifrMBI0JifqWBI0JifrMBBsIifqWBBsIF/zMBBsIF/yWBBsIF/xQBY0JF/yGBY0JifqGBY0JifpQBY0JifqGBRsIifpQBRsIF/yGBRsIF/xQBRsIF/wJBo0JF/xABo0JifpABo0JifoJBo0JifpABhsIifoJBhsIF/xABhsIF/wJBhsIF/yWBOX3F/zMBOX3ifrMBOX3ifqWBOX3ifrMBHP2ifqWBHP2F/zMBHP2F/yWBHP2F/xQBeX3F/yGBeX3ifqGBeX3ifpQBeX3ifqGBXP2ifpQBXP2F/yGBXP2F/xQBXP2F/wJBuX3F/xABuX3ifpABuX3ifoJBuX3ifpABnP2ifoJBnP2F/xABnP2F/wJBnP2AAABAAIAAAACAAMAAwACAAQAAwAEAAUABQAEAAYABQAGAAcABwAGAAEABwABAAAAAwAFAAcAAwAHAAAABAACAAEABAABAAYACAAJAAoACAAKAAsACwAKAAwACwAMAA0ADQAMAA4ADQAOAA8ADwAOAAkADwAJAAgACwANAA8ACwAPAAgADAAKAAkADAAJAA4AEAARABIAEAASABMAEwASABQAEwAUABUAFQAUABYAFQAWABcAFwAWABEAFwARABAAEwAVABcAEwAXABAAFAASABEAFAARABYAGAAZABoAGAAaABsAGwAaABwAGwAcAB0AHQAcAB4AHQAeAB8AHwAeABkAHwAZABgAGwAdAB8AGwAfABgAHAAaABkAHAAZAB4AIAAhACIAIAAiACMAIwAiACQAIwAkACUAJQAkACYAJQAmACcAJwAmACEAJwAhACAAIwAlACcAIwAnACAAJAAiACEAJAAhACYAKAApACoAKAAqACsAKwAqACwAKwAsAC0ALQAsAC4ALQAuAC8ALwAuACkALwApACgAKwAtAC8AKwAvACgALAAqACkALAApAC4A"],["#94806a",48,"F/zUBI0JF/wKBY0JifoKBY0JifrUBI0JifoKBRsIifrUBBsIF/wKBRsIF/zUBBsIF/yOBY0JF/zEBY0JifrEBY0JifqOBY0JifrEBRsIifqOBRsIF/zEBRsIF/yOBRsIF/xIBo0JF/x+Bo0Jifp+Bo0JifpIBo0Jifp+BhsIifpIBhsIF/x+BhsIF/xIBhsIF/zUBOX3F/wKBeX3ifoKBeX3ifrUBOX3ifoKBXP2ifrUBHP2F/wKBXP2F/zUBHP2F/yOBeX3F/zEBeX3ifrEBeX3ifqOBeX3ifrEBXP2ifqOBXP2F/zEBXP2F/yOBXP2F/xIBuX3F/x+BuX3ifp+BuX3ifpIBuX3ifp+BnP2ifpIBnP2F/x+BnP2F/xIBnP2AAABAAIAAAACAAMAAwACAAQAAwAEAAUABQAEAAYABQAGAAcABwAGAAEABwABAAAAAwAFAAcAAwAHAAAABAACAAEABAABAAYACAAJAAoACAAKAAsACwAKAAwACwAMAA0ADQAMAA4ADQAOAA8ADwAOAAkADwAJAAgACwANAA8ACwAPAAgADAAKAAkADAAJAA4AEAARABIAEAASABMAEwASABQAEwAUABUAFQAUABYAFQAWABcAFwAWABEAFwARABAAEwAVABcAEwAXABAAFAASABEAFAARABYAGAAZABoAGAAaABsAGwAaABwAGwAcAB0AHQAcAB4AHQAeAB8AHwAeABkAHwAZABgAGwAdAB8AGwAfABgAHAAaABkAHAAZAB4AIAAhACIAIAAiACMAIwAiACQAIwAkACUAJQAkACYAJQAmACcAJwAmACEAJwAhACAAIwAlACcAIwAnACAAJAAiACEAJAAhACYAKAApACoAKAAqACsAKwAqACwAKwAsAC0ALQAsAC4ALQAuAC8ALwAuACkALwApACgAKwAtAC8AKwAvACgALAAqACkALAApAC4A"],["#cebaa4",16,"JvyABqAJJvykBqAJevqkBqAJevqABqAJevqkBggIevqABggIJvykBggIJvyABggIJvyABvj3JvykBvj3evqkBvj3evqABvj3evqkBmD2evqABmD2JvykBmD2JvyABmD2AAABAAIAAAACAAMAAwACAAQAAwAEAAUABQAEAAYABQAGAAcABwAGAAEABwABAAAAAwAFAAcAAwAHAAAABAACAAEABAABAAYACAAJAAoACAAKAAsACwAKAAwACwAMAA0ADQAMAA4ADQAOAA8ADwAOAAkADwAJAAgACwANAA8ACwAPAAgADAAKAAkADAAJAA4A"],["#443835",32,"lvubBmEJlvv/BmEJCvv/BmEJCvubBmEJCvv/BukICvubBukIlvv/BukIlvubBukIlvubBr8Ilvv/Br8ICvv/Br8ICvubBr8ICvv/BkcICvubBkcIlvv/BkcIlvubBkcIlvubBrn3lvv/Brn3Cvv/Brn3CvubBrn3Cvv/BkH3CvubBkH3lvv/BkH3lvubBkH3lvubBhf3lvv/Bhf3Cvv/Bhf3CvubBhf3Cvv/Bp/2CvubBp/2lvv/Bp/2lvubBp/2AAABAAIAAAACAAMAAwACAAQAAwAEAAUABQAEAAYABQAGAAcABwAGAAEABwABAAAAAwAFAAcAAwAHAAAABAACAAEABAABAAYACAAJAAoACAAKAAsACwAKAAwACwAMAA0ADQAMAA4ADQAOAA8ADwAOAAkADwAJAAgACwANAA8ACwAPAAgADAAKAAkADAAJAA4AEAARABIAEAASABMAEwASABQAEwAUABUAFQAUABYAFQAWABcAFwAWABEAFwARABAAEwAVABcAEwAXABAAFAASABEAFAARABYAGAAZABoAGAAaABsAGwAaABwAGwAcAB0AHQAcAB4AHQAeAB8AHwAeABkAHwAZABgAGwAdAB8AGwAfABgAHAAaABkAHAAZAB4A"],["#434f42",8,"MgDTBhYAMgDtBhYANvftBhYANvfTBhYANvftBur/NvfTBur/MgDtBur/MgDTBur/AAABAAIAAAACAAMAAwACAAQAAwAEAAUABQAEAAYABQAGAAcABwAGAAEABwABAAAAAwAFAAcAAwAHAAAABAACAAEABAABAAYA"],["#bb8048",20,"TAPCAgAATAOMAwAASgOMAwcASgPCAgcARAOMAwsARAPCAgsAPAOMAwsAPAPCAgsANgOMAwcANgPCAgcANAOMAwAANAPCAgAANgOMA/n/NgPCAvn/PAOMA/X/PAPCAvX/RAOMA/X/RAPCAvX/SgOMA/n/SgPCAvn/AAABAAIAAAACAAMAAwACAAQAAwAEAAUABQAEAAYABQAGAAcABwAGAAgABwAIAAkACQAIAAoACQAKAAsACwAKAAwACwAMAA0ADQAMAA4ADQAOAA8ADwAOABAADwAQABEABAACAAEAAQASABAAEAAOAAwADAAKAAgACAAGAAQABAABABAAEAAMAAgAEAAIAAQAEQAQABIAEQASABMAEwASAAEAEwABAAAAEwAAAAMAAwAFAAcABwAJAAsACwANAA8ADwARABMAEwADAAcABwALAA8ABwAPABMA"]]
