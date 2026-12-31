'use strict'
// Persistent sets for the short carry jobs. Counter surfaces remain empty
// even after a replay. Worksite owns the parcel and the handoff.
function errandPlot(g,lot){
 const {shape,texture,card,shadow}=Shop
 const kind=lot.id-29,books=kind===0,garden=kind===1,orders=kind===2,garage=kind===3
 const [street,name,source,destination,base,accent,body]=[
  ['NORTH GLENSTONE','Campus Book Drive','SORTING','DONATION TABLE','#5b1c30','#ffd574','#8d4c3a'],
  ['SOUTH WEST BYPASS','Fern House','POTTING BENCH','DISPLAY','#0c443a','#d1f08b','#547963'],
  ['EAST BATTLEFIELD','Order Pickup','PACKING','PICKUP HERE','#113453','#66ede0','#306186'],
  ['WEST KEARNEY','Auto Service','WORKBENCH','SERVICE COUNTER','#232a34','#ffc449','#a93e29']
 ][kind]
 const wall='#f1e9d7',chrome='#b6c2c8',black='#18222b',rubber='#242526',steel='#62717c',oak='#bc8047',honey='#dfac70',coffee='#593521'
 const palette=['#c56532','#313e67','#c39b4a','#7e333c','#3c7370','#9fb2a1','#885529','#983432','#dcbd83','#587b89']
 let seed=lot.id*211
 const rand=()=>((seed=seed*48271%2147483647)/2147483647)
 const panel=(x,y,z,w,h,map)=>card(g,x,y,z,w,h,map,0,true)
 const heading=texture(1024,192,(q,w,h)=>{
   const grad=q.createLinearGradient(0,0,0,h)
   grad.addColorStop(0,'#111a22');grad.addColorStop(.18,base);grad.addColorStop(.72,base);grad.addColorStop(1,'#12181b')
   q.fillStyle=grad;q.fillRect(0,0,w,h)
   q.strokeStyle=accent;q.lineWidth=3;q.strokeRect(10,9,w-20,h-18)
   q.textAlign='center';q.textBaseline='middle'
   q.fillStyle=accent
   q.font='bold 35px DM, sans-serif'
   q.fillText((lot.task?'SPRINGFIELD':street).split('').join(' '),512,45,677)
   q.font=books||garden?'bold 95px Georgia,serif':'100px Anton,sans-serif'
   q.fillStyle='#fff8dc';q.shadowColor='#0009';q.shadowOffsetY=4;q.shadowBlur=3
   q.fillText(orders||garage?name.toUpperCase():name,512,119,780)
   q.shadowBlur=0;q.shadowOffsetY=0
   for(let s of [-1,1]){
    q.save();q.translate(512+438*s,96)
    q.strokeStyle=accent;q.lineWidth=7;q.fillStyle=accent
    if(books){
     for(let a of [-1,1]){
      q.beginPath();q.moveTo(0,33);q.lineTo(38*a,23);q.lineTo(38*a,-33);q.lineTo(0,-23);q.closePath();q.stroke()
     }
    }else if(garden){
     q.beginPath();q.moveTo(0,35);q.lineTo(0,-36);q.stroke()
     for(let i=-1;i<=1;i++)for(let a of [-1,1]){
      q.beginPath();q.ellipse(16*a,21*i-6,19,7,-a*.54,0,2*PI);q.fill()
     }
    }else if(orders){
     q.beginPath();q.moveTo(-38,0);q.lineTo(29,0);q.moveTo(8,-27);q.lineTo(35,0);q.lineTo(8,27);q.stroke()
    }else for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)if((i+j)%2===0)q.fillRect(i*15-8,j*15-8,15,15)
    q.restore()
   }
 })
 panel(0,3.14,-.026,4.72,.885,heading)
 // Deep shelves are behind the 3D stock. A single material carries hundreds
 // of book spines, seed packets, parcel labels or pegboard holes.
 const rear=texture(1024,320,(q,w,h)=>{
   const fill=(x,y,a,b,c)=>{q.fillStyle=c;q.fillRect(x,y,a,b)}
   fill(0,0,w,h,garage?'#4a555a':garden?'#597b77':'#302522')
   if(garage){
    for(let i=0;i<128;i++)for(let j=0;j<40;j++){
     fill(i*8,j*8,2,3,'#a0a39e');fill(i*8,j*8,2,2,'#1c272f')
    }
    for(let j=0;j<3;j++)fill(0,j*100,w,5,'#252e31')
   }else{
    const n=garden?4:books?7:5
    for(let j=0;j<n;j++){
     let y=h*(j+1)/n
     for(let x=0;x<w;){
      const W=books?4+rand()*7:garden?22:rand()*39+24
      const H=(.51+rand()*.39)*h/n
      if(books){
       fill(x,y-H,W-1,H,palette[Math.floor(rand()*10)])
       fill(x+1,y-H+4,W-3,2,'#edcf91')
       fill(x+1,y-H+9,W-3,3,'#15121877')
       fill(x+1,y-10,W-3,5,'#eee6cf')
      }else if(orders){
       fill(x+1,y-H,W-2,H,rand()>.48?'#ba8450':'#ceaa7a')
       fill(x+W*.45,y-H,W*.11,H,'#746040')
       fill(x+W*.09,y-H*.77,W*.27,H*.44,'#ede8df')
       for(let i=0;i<5;i++)fill(x+W*.11+i*1.6,y-H*.56,1,4,'#322e26')
      }else{
       fill(x+2,y-21,17,21,rand()>.62?'#975636':'#78432b')
       for(let k=0;k<32;k++){
        q.fillStyle=['#3b612a','#678730','#133c27','#679e3b','#829644'][k%5]
        q.beginPath();q.ellipse(x+11+rand()*23-11,y-20-rand()*(H-14),7,3,rand()*PI,0,PI*2);q.fill()
       }
       fill(x+2,y-18,9,6,'#e8dcaa')
      }
      x+=W
     }
     fill(0,y-4,w,4,books?'#795130':'#7e8680')
     fill(0,y-4,w,1,'#e9d197')
     fill(0,y,w,4,'#0c101a7a')
    }
    for(let i=0;i<=12;i++)fill(i*w/12,0,6,h,books?'#503524':'#303a3a')
   }
   const shade=q.createLinearGradient(0,0,0,h)
   shade.addColorStop(0,'#070a14dd');shade.addColorStop(.56,'#10131736');shade.addColorStop(1,'#0d111ae3')
   fill(0,0,w,h,shade)
 })
 panel(0,1.34,-2.58,10.17,2.78,rear)
 for(let s of [-1,1]){
  const word=s<0?source:destination
  const sign=texture(512,112,(q,w,h)=>{
   q.fillStyle=s<0?base:accent;q.fillRect(0,0,w,h)
   q.fillStyle=s<0?'#fff6db':black
   q.font='78px Anton,sans-serif';q.textBaseline='middle';q.textAlign='center'
   q.fillText(word,256,57,462)
   for(let y of [10,101])for(let x of [10,501]){
    q.beginPath();q.arc(x,y,4,0,PI*2);q.fill()
   }
  })
  panel(1.82*s,1.997,-.06,1.58,.346,sign)
  panel(1.82*s,.633,1.091,1.14,.249,sign)
  shadow(g,s*1.82,.603,2.81,1.28,.014)
 }
 shadow(g,0,-.21,10.29,2.38,.016)
 if(books){
  const crest=texture(256,256,(q,w,h)=>{
   q.fillStyle=base;q.fillRect(0,0,w,h)
   q.fillStyle=accent;q.textAlign='center';q.textBaseline='middle'
   q.strokeStyle=accent;q.lineWidth=3
   q.beginPath();q.arc(128,90,76,0,2*PI);q.stroke()
   for(let j of [-1,1]){
    q.beginPath();q.moveTo(128+j*4,122);q.quadraticCurveTo(128+j*28,100,128+j*49,111)
    q.lineTo(128+j*49,58);q.quadraticCurveTo(128+j*27,51,128+j*4,67);q.fill()
    q.beginPath();q.moveTo(128+j*58,69);q.lineTo(128+j*58,120);q.lineTo(128+j*35,120);q.lineTo(128,132);q.stroke()
   }
   q.fillStyle=wall;q.font='bold 31px Georgia,serif';q.fillText('SHARE A',128,194)
   q.font='bold 36px Georgia,serif';q.fillText('STORY',128,232)
  })
  panel(0,1.799,-.56,.888,.888,crest)
 }
 // Curled broad leaves share a crease along the midrib. All vegetation and
 // merchandise share one static mesh with the architecture and furniture.
 const leaf=new T.BufferGeometry()
 leaf.setAttribute('position',new T.Float32BufferAttribute([0,0,0,-.53,.59,.13,0,.48,.24,.53,.59,.13,0,1,.48],3))
 leaf.setIndex([0,2,1,0,3,2,2,4,1,2,3,4,1,2,0,2,3,0,1,4,2,4,3,2])
 leaf.setAttribute('normal',new T.Float32BufferAttribute(Array(5).fill([0,.7,.714]).flat(),3))
 shape(g,({box:b,cyl,pipe,add,dot,loft})=>{
  // A recessed shop opening keeps reflections, hanging signs and foreground
  // fixtures in separate planes. The sidewalk and two pickup points stay clear.
  b(0,1.886,-4.43,10.28,3.85,3.65,body)
  b(0,-.053,-1.27,10.26,.114,2.62,books?'#75523c':'#828583')
  b(0,3.13,-1.32,10.27,1.13,2.57,base)
  b(0,2.647,-.126,10.31,.096,.213,accent)
  b(0,3.703,-3.147,10.37,.148,6.26,garden?'#89ada2':black)
  b(0,3.63,-.102,10.35,.07,.18,chrome)
  for(let s of [-1,1]){
   b(s*4.986,1.361,-1.3,.318,2.77,2.56,body)
   for(let j of [1,2,3]){
    const x=s*(j===1?.727:j===2?2.913:4.847)
    b(x,1.31,-.155,j===3?.374:.159,2.625,.292,garage?steel:garden?'#496254':base)
    b(x,.148,-.153,j===3?.447:.231,.297,.296,garage?accent:honey)
    b(x,2.476,-.173,j===3?.418:.209,.18,.326,wall)
   }
   if(books)for(let i=0;i<23;i++){
    b(4.985*s,.077+i*.112,-.026,.337,.1,.051,i%3===0?'#994635':'#ad5843')
   }
   b(1.82*s,1.997,-.096,1.63,.393,.061,garage?black:coffee)
   for(let j of [-1,1])b(1.82*s+.542*j,2.37,-.115,.021,.45,.022,chrome)
   // Centerline of each placement is (±1.82, .88, .67).
   const x=1.82*s
   const top=books?honey:garden?oak:orders?wall:chrome
   const table=garage?'#9c3127':garden?'#826138':base
   b(x,.842,.67,1.76,.076,.836,top)
   b(x,.793,.67,1.713,.026,.796,garden?coffee:steel)
   b(x,.636,.67,1.685,.302,.785,table)
   b(x,.633,1.067,1.195,.282,.038,books?honey:steel)
   for(let u of [-1,1])for(let v of [-1,1]){
    b(x+.753*u,.407,.67+.317*v,.095,.789,.095,table)
    b(x+.753*u,.044,.67+.317*v,.113,.088,.105,rubber)
   }
   if(garage||orders){
    b(x,.287,.67,1.58,.455,.722,garage?black:body)
    if(garage)for(let j=0;j<3;j++){
     b(x,.139+j*.131,1.046,1.474,.117,.046,'#b93222')
     b(x,.174+j*.131,1.079,1.282,.026,.032,chrome)
    }
    if(orders)for(let i=-8;i<=8;i++)b(x+i*.082,.285,1.038,.044,.4,.026,base)
   }else{
    b(x,.176,.67,1.612,.047,.647,table)
    if(garden)for(let i=-3;i<=3;i++)b(x,.833,.67+i*.114,1.763,.074,.003,coffee)
    if(books)for(let j=0;j<8;j++){
     const X=x+(j%4-1.5)*.324,Y=.223+Math.floor(j/4)*.057
     b(X,Y,.679,.31,.048,.304,palette[j],0,j*.017)
     b(X,Y,.837,.295,.031,.006,wall,0,j*.017)
    }
   }
   b(x,2.512,-1.56,1.75,.042,.19,'#ffebbf')
  }

  function bookpile(x,y,z,n,m=1){
   for(let i=0;i<n;i++){
    const len=(.34+rand()*.083)*m,h=(.032+.039*rand())*m
    const tone=palette[Math.floor(rand()*10)],a=(rand()-.5)*.16
    b(x,y+h*.5,z,len,h,.28*m,tone,0,a)
    b(x,y+h*.5,z+.013*m,len-.021*m,h*.71,.267*m,'#f6e8c8',0,a)
    y+=h
   }
  }
  function carton(x,y,z,w,h,d,side){
   b(x,y+h/2,z,w,h,d,side?'#be8755':'#daaf7d')
   b(x,y+h/2,z,w*.106,h+.008,d+.005,'#96653f')
   b(x+w*.251,y+h*.61,z+d*.5+.008,w*.299,h*.369,.009,wall)
   for(let i=0;i<5;i++)b(x+w*(.168+i*.036),y+h*.653,z+d*.5+.015,w*(.011+.015*(i%2)),h*.09,.006,inkColor)
   b(x+w*.246,y+h*.534,z+d*.5+.015,w*.158,.011,.007,inkColor)
  }
  function pot(x,y,z,r,petals=false,terracotta='#b45335'){
   // Rolled lip, coarse compost and alternating leaf fans.
   loft([[y,.62*r,.62*r,z,x],[y+.06*r,.74*r,.74*r,z,x],[y+1.17*r,.95*r,.95*r,z,x],
    [y+1.19*r,r,r,z,x],[y+1.44*r,r,r,z,x],[y+1.45*r,.83*r,.83*r,z,x]],terracotta,10)
   cyl(x,y+1.38*r,z,.86*r,.088*r,coffee)
   for(let j=0;j<20;j++){
    const a=j*2.399963,k=(j%5),l=(.95+rand())*r
    add(leaf,x+.41*r*sin(a),y+1.35*r,z+.41*r*cos(a),r*(.61+.15*rand()),l,l*.71,
     ['#357742','#3e8f41','#6f9d3c','#1f5636','#8eb13f'][(j*3+kind)%5],.11+.19*k,a,0)
   }
   if(petals)for(let j=0;j<3;j++){
    const a=j*2.094,px=x+r*.7*sin(a),pz=z+r*.7*cos(a)
    const tone=['#f98c3b','#ffd86b','#fbc6c7'][j]
    for(let k=0;k<5;k++)add(leaf,px,y+2.77*r,pz,.43*r,.63*r,.49*r,tone,.3,k*1.257,0)
   }
  }
  const inkColor='#182330'
  if(books){
   // Freestanding stacks, gold registration lines, book carts and library
   // lamps. Real jacket edges in front of the distant printed spines.
   for(let s of [-1,1]){
    b(s*1.86,1.28,-1.78,2.18,2.55,.36,coffee)
    for(let j=0;j<5;j++){
     let y=.263+.438*j
     b(s*1.86,y,-1.43,2.16,.059,.626,oak)
     b(s*1.86,y-.018,-1.106,2.16,.045,.031,honey)
     for(let k=0;k<13;k++){
      const x=s*1.86+(k-6)*.144,H=.212+rand()*.189,z=-1.376+rand()*.048
      b(x,y+.031+H*.5,z,.122,H,.293,palette[(j*3+k)%10])
      if((j+k)%3===0)b(x,y+.069,z+.148,.088,.052,.008,wall)
      if(k%2===0)b(x,y+H-.02,z+.149,.12,.008,.006,'#e3bc6c')
     }
    }
    // Two wooden book trucks at the outer returns.
    const x=s*3.81
    for(let j of [-1,1]){
     b(x+j*.567,.669,.45,.075,1.13,.58,coffee)
     cyl(x+j*.5,.115,.724,.114,.079,black,PI/2)
    }
    for(let j=0;j<3;j++){
     b(x,.23+.377*j,.46,1.265,.058,.64,oak)
     bookpile(x+s*.273,.259+.377*j,.537,5,.89)
     bookpile(x-s*.223,.259+.377*j,.527,4,.84)
    }
    // Bent brass arm of the green reading light.
    b(3.75*s,1.304,-.277,1.696,.075,.514,oak)
    for(let side of [-1,1])b(3.75*s+side*.692,1.165,-.298,.056,.445,.056,honey,-.57)
    cyl(3.72*s,1.364,-.244,.143,.047,honey)
    pipe([[3.72*s,1.36,-.244],[3.72*s,1.722,-.244],[3.67*s,1.79,-.205],[3.62*s,1.783,-.163]],.022,honey,5)
    dot(3.61*s,1.758,-.163,.225,.099,.121,'#0d513e')
    dot(3.61*s,1.711,-.163,.212,.053,.111,'#ffe9aa')
   }
   b(0,1.297,-.697,1.248,2.594,.26,base)
   for(let j of [-1,1])b(j*.546,1.647,-.543,.026,1.51,.04,accent)
   b(0,.827,-.454,1.187,.043,.573,honey)
   bookpile(-.23,.85,-.417,5,.93)
   bookpile(.22,.85,-.36,3,.89)
   for(let x of [-3.81,3.81])for(let i=-5;i<=5;i++)b(x+i*.176,3.13,-.052,.122,.62,.018,i%2?body:'#7a2b39')
  }else if(garden){
   // Open timber potting house with sloping roof ribs and two depths of
   // trailing baskets. Pots and leaves never overlap either tabletop.
   for(let s of [-1,1]){
    b(s*2.553,4.235,-3.171,5.24,.088,6.04,'#96b6ad',0,0,-s*.187)
    b(s*2.55,4.212,-.11,5.22,.127,.157,'#3e5048',0,0,-s*.187)
    for(let j=0;j<7;j++){
     const X=s*(.33+j*.676),h=.82-j*.126
     b(X,3.766+h*.5,-.165,.665,h,.128,'#8faea7')
     b(X,3.766+h*.5,-.084,.058,h,.061,base)
    }
    for(let j=0;j<2;j++){
     const x=3.879*s,z=.35-.521*j,y=.43+.472*j
     b(x,y,z,1.734,.082,.523,honey)
     for(let k of [-1,1])b(x+.72*k,y*.5,z,.088,y,.295,oak)
     for(let k=-1;k<=1;k++)pot(x+.557*k,y+.044,z,.193,k===0)
    }
    for(let j=0;j<2;j++){
     const x=(3.332+j*1.064)*s,z=-.535,y=1.561+j*.15
     for(let k of [-1,1])pipe([[x+.194*k,y+.12,z],[x+.088*k,y+.642,z],[x,2.635,z]],.009,steel,2)
     pot(x,y,z,.207,true,'#71442e')
    }
    for(let j=0;j<3;j++){
     const y=.374+j*.574
     b(s*1.846,y,-1.18,2.06,.048,.422,'#8d5f41')
     for(let k=-2;k<=2;k++)pot(s*1.846+.385*k,y+.024,-1.18,.151,j===1,'#73523a')
    }
    b(s*1.846,.564,-1.66,2.134,1.117,.453,base)
    for(let a of [-1,1])b(s*1.846+.94*a,1.01,-1.28,.069,2.01,.078,oak)
    // Slats over both side openings with striped shade at the roofline.
    for(let j=-4;j<=4;j++)b(s*3.79+.295*j,3.08,-.062,.153,.761,.046,'#22624c')
   }
   b(0,.523,-.713,.91,1.05,.651,'#6b4633')
   b(0,1.045,-.692,1.014,.078,.747,honey)
   pot(0,1.084,-.716,.32,true)
  }else if(orders){
   // Recessed lockers, corrugated metal cladding, tape-sealed parcels and a
   // packing terminal with angled display and handheld barcode reader.
   for(let s of [-1,1]){
    b(s*3.824,1.257,-.594,1.737,2.503,.782,black)
    for(let j=0;j<6;j++)for(let i=-1;i<=1;i++){
     const x=s*3.824+.558*i,y=.225+j*.399
     b(x,y,-.154,.534,.377,.09,(j+i)%3?body:base)
     b(x+.166,y,-.102,.103,.044,.018,chrome)
     b(x+.172,y-.032,-.089,.062,.027,.012,black)
     b(x-.16,y+.095,-.1,.131,.074,.024,wall)
    }
    b(1.82*s,1.14,-1.753,2.074,2.271,.47,base)
    for(let j=0;j<4;j++){
     const y=.183+j*.51
     b(1.82*s,y,-1.358,2.073,.042,.539,steel)
     for(let i=-1;i<=1;i++)carton(1.82*s+i*.593,y+.023,-1.349,.53,.299+rand()*.132,.433,(j+i)%2)
    }
    for(let i=-6;i<=6;i++)b(s*3.766+.206*i,3.127,-.055,.137,.752,.055,body)
   }
   b(0,.622,-.811,1.223,1.238,.879,base)
   b(0,1.252,-.784,1.28,.073,1.007,wall)
   b(-.163,1.422,-.795,.127,.342,.154,black)
   b(-.163,1.71,-.752,.777,.536,.124,black,-.12)
   b(-.163,1.712,-.685,.703,.464,.009,'#345d75',-.12)
   for(let i=0;i<4;i++)b(-.233,1.82-i*.065,-.657+i*.001,.465-i*.026,.021,.018,i===2?accent:wall)
   b(.407,1.329,-.531,.184,.077,.279,black)
   b(.394,1.459,-.497,.074,.267,.065,black,.34)
   b(.396,1.594,-.497,.164,.102,.193,steel)
   b(.396,1.593,-.399,.121,.052,.015,'#ad302b')
   // Additional consignments wait clear of the route at the far end.
   carton(-3.708,.004,.601,.742,.472,.628,true)
   carton(-3.683,.476,.553,.664,.376,.471,false)
   carton(-4.528,.004,.546,.581,.343,.543,false)
  }else{
   // Lift door and red tool chest, brakes, sockets and hose reels.
   for(let s of [-1,1]){
    const x=s*3.829
    b(x,1.327,-.489,1.715,2.641,.331,steel)
    for(let i=0;i<14;i++)b(x,.108+i*.176,-.297,1.67,.164,.083,i===8?black:'#a6adb1')
    for(let j=0;j<3;j++)b(x+(j-1)*.477,1.513,-.247,.425,.098,.038,'#58798a')
    for(let j=0;j<3;j++){
     const y=.152+j*.293
     cyl(x,y,.38,.511,.284,rubber)
     for(let i of [-1,1])cyl(x,y+.076*i,.38,.517,.016,black)
     cyl(x,y+.147,.38,.336,.024,steel)
    }
    cyl(x,1.215,.559,.445,.232,rubber,PI/2)
    cyl(x,1.215,.68,.294,.037,steel,PI/2)
    cyl(x,1.215,.704,.207,.028,black,PI/2)
    for(let j=0;j<5;j++){
     const a=j*2*PI/5
     b(x+.104*sin(a),1.215+.104*cos(a),.723,.065,.217,.023,chrome,0,0,-a)
    }
    cyl(x,1.215,.756,.066,.047,chrome,PI/2)
    b(1.819*s,1.144,-1.208,2.172,2.263,.425,'#3b4650')
    for(let i=0;i<=6;i++){
     const X=1.819*s-.747+i*.249,y=1.404-i*.055
     b(X,y,-.943,.047,.482+i*.065,.119,chrome)
     cyl(X,y+.241+i*.032,-.925,.081,.109,chrome,PI/2)
     cyl(X,y+.241+i*.032,-.863,.042,.037,black,PI/2)
     b(X,y-.141-i*.025,-.92,.063,.212,.134,i%2?body:accent)
    }
    for(let i=-4;i<=4;i++)for(let j=-1;j<=1;j++)if((j+i)%2===0)b(s*3.762+.271*i,3.123+.253*j,-.05,.27,.252,.042,wall)
   }
   b(0,1.755,-.983,1.188,1.631,.196,'#49525a')
   b(0,1.818,-.84,.19,.51,.189,steel)
   for(let s of [-1,1])b(s*.53,1.77,-.84,.069,1.565,.091,chrome)
   b(0,.588,-.716,1.16,1.142,.747,black)
   for(let i=0;i<6;i++){
    b(0,.142+i*.174,-.321,1.073,.147,.07,body)
    b(0,.182+i*.174,-.277,.888,.026,.037,chrome)
   }
   b(0,1.162,-.695,1.26,.075,.824,chrome)
   cyl(0,1.804,-.67,.352,.251,black,PI/2)
   cyl(0,1.804,-.541,.313,.082,body,PI/2)
   cyl(0,1.804,-.492,.134,.038,chrome,PI/2)
   pipe([[.042,1.666,-.51],[.42,1.596,-.436],[.49,1.247,-.523],[.277,1.197,-.643]],.023,accent,11)
  }
 },Shop.fabric)
 leaf.dispose()
}
