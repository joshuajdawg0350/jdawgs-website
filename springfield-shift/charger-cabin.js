'use strict'
// A left-hand driving position. All interior parts are meshes in the 3D world.
// The windshield and steering column adapt to the visible opening on each screen.
function ChargerCab(scene,purple=false){
 const {shape,texture,group,card}=Shop
 const root=group(scene),body=group(root),column=group(root),rim=group(column)
 const leather='#191b20',black='#090a0e',carbon='#303237',silver='#bec1c4',steel='#707478'
 const glove='#1b2024',graphite='#34373c',stitch='#a33933'
 const dashMaterial=new T.MeshStandardMaterial({vertexColors:true,emissive:0x030303,roughness:.58,metalness:.05,envMapIntensity:.85})
 root.name='2008 Charger SRT8 · driver’s seat'
 // A long bonnet between the front fenders. Two offset creases catch the
 // moving sky, with a darker inset under each side of the centre bulge.
 const bonnet=group(body)
 const panel=new T.BufferGeometry(),positions=[],triangles=[],shades=[]
 const profile=[[0,.051,0x13171b],[.26,.046,0x191d21],[.33,.04,0x282d32],[.342,.037,0x40464a],[.37,.005,0x16191e],[.399,-.006,0x0f1013],[.55,.001,0x181a1e],[.74,.013,0x22272b],[.762,.016,0x363e45],[.785,.001,0x14161a],[.796,-.009,0x06080a],[.8,.002,0x191c22],[.926,.035,0x303940],[.97,.019,0x191a1f],[1,-.037,0x090b0d]]
 const lines=[...profile.slice(1).reverse().map(([u,h,k])=>[-u,h,k]),...profile]
 for(let row=0;row<=9;row++){
  const t=row/9,depth=-1.12-t*1.37,width=1.13+.352*t
  for(let k=0;k<lines.length;k++){
    const [u,h,v]=lines[k],x=u*width
    positions.push(x,-.425-.121*t-.055*t**5+h*(1-.6*t**4),depth+.16*u*u*t)
    const c=new T.Color(v)
    if(purple)c.add(new T.Color(0x7026a1))
    shades.push(c.r,c.g,c.b)
    if(k&&row){
      const n=positions.length/3-1,l=n-lines.length
      triangles.push(l-1,l,n,n,n-1,l-1)
    }
  }
 }
 panel.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 panel.setAttribute('color',new T.Float32BufferAttribute(shades,3))
 panel.setIndex(triangles);panel.computeVertexNormals()
 const gloss=new T.MeshPhongMaterial({vertexColors:true,specular:0xb0bac4,shininess:55,emissive:0x040507})
 const bonnetSkin=new T.Mesh(panel,gloss)
 bonnetSkin.name=purple?'Cheryl’s Charger · purple hood':'Charger SRT8 · black hood and scoop';bonnet.add(bonnetSkin)
 // Shallow, forward-facing scoop. The driver sees the rising back and
 // the slim overhanging lip along its front edge.
 const scoop=group(bonnet)
 scoop.name='Hood scoop'
 if(!purple){
   scoop.scale.set(.84,.8,.86)
   scoop.position.set(0,-.096,-.266)
 }
 shape(scoop,({pipe,box,loft})=>{
   loft([[-.551,.434,.488,-1.827],[-.428,.396,.446,-1.826],[-.379,.322,.311,-1.931],[-.354,.307,.175,-2.067],[-.35,.036,.017,-2.063]],purple?'#622397':'#16191e',28)
   box(0,-.39,-2.205,.605,.076,.113,'#121418',-.069)
   box(0,-.361,-2.243,.589,.031,.072,'#262d34',-.039)
   for(let i of [-1,1])pipe([[i*.368,-.43,-1.61],[i*.337,-.385,-1.93],[i*.288,-.356,-2.233]],.0072,'#46515d',8)
 },gloss)

 // Window edging, seat-side trim, rubber seals, visor rails and dash.
 shape(body,({box,ell,pipe})=>{
   box(0,-.82,-.96,3.5,.78,.44,carbon)
   box(0,-.863,-.81,3.43,.73,.39,leather)
   box(0,-.439,-.947,3.3,.061,.434,leather)
   box(0,-.485,-.752,3.36,.065,.059,carbon)
   box(0,-.525,-.741,3.36,.019,.024,steel)
   box(0,-.544,-.739,3.4,.009,.025,black)
   box(0,-.40,-1.149,3.2,.044,.057,black)
   // Double stitching, passenger-side taper and satin strip.
   for(let k of [0,.009])pipe([[-1.12,-.44+k,-.722],[-.29,-.433+k,-.728],[.22,-.435+k,-.727],[.73,-.45+k,-.73],[1.1,-.459+k,-.725]],.0026,k?stitch:steel)
   pipe([[.032,-.548,-.712],[.367,-.553,-.709],[.778,-.52,-.711],[1.087,-.51,-.723]],.0094,silver)
   pipe([[.038,-.562,-.713],[.367,-.567,-.709],[.778,-.534,-.711],[1.087,-.524,-.723]],.0045,black)
   // Matte black wiper arms sit just above the frit.
   for(let j of [-1,1]){
    const f=j*.535
    pipe([[f-.205,-.397,-1.178],[f-.115,-.355,-1.199],[f+.176,-.334,-1.202]],.009,black,5)
    pipe([[f-.265,-.352,-1.193],[f+.18,-.337,-1.192],[f+.42,-.329,-1.181]],.007,leather)
    box(f+.055,-.34,-1.191,.25,.012,.026,black,0,0,.029)
    // A pillar, exterior seam, inner moulding and side window.
    for(let [a,b,c] of [[1.019,.046,black],[1.075,.062,carbon],[1.131,.028,steel],[1.173,.047,leather]]){
     pipe([[j*(a+.152),-.6,-1.13],[j*a,.06,-1.018],[j*(a-.201),.699,-.952],[j*(a-.31),.832,-.922]],b,c,9)
    }
    box(j*1.142,-.555,-.156,.096,.48,2,leather)
    box(j*1.092,-.336,-.12,.1,.056,2,carbon)
    box(j*1.092,-.402,-.12,.1,.016,2,steel)
    box(j*.742,-.704,-.61,.253,.175,.071,steel)
    box(j*.742,-.701,-.592,.23,.148,.055,black)
    for(let n=-2;n<=2;n++)box(j*.742,-.7+n*.027,-.559,.213,.009,.015,carbon)
    box(j*.742,-.704,-.544,.057,.019,.024,silver)
    for(let i=0;i<10;i++)box(j*(.427+i*.023),-.402,-.99,.012,.007,.138,black,.02)
    ell(j*1.014,-.155,-.719,.157,.157,.054,leather,0,-j*.31)
    ell(j*1.014,-.157,-.688,.138,.127,.046,'#8ca2ae',0,-j*.31)
   }
   box(0,.829,-.85,3.3,.264,.418,leather)
   box(0,.721,-.915,2.56,.082,.13,black)
   box(0,.679,-.941,2.43,.017,.05,carbon)
   for(let j of [-1,1]){
    box(j*.498,.69,-.76,.685,.22,.034,carbon,.1)
    box(j*.498,.59,-.791,.675,.016,.052,leather,.1)
   }
 },dashMaterial)
 // Keep the gauge hood, column, driver's hands and wheel in one
 // left-hand driving position while the windscreen spans the whole cab.
 const binnacle=group(root)
 shape(binnacle,({ell})=>{
   ell(0,-.598,-.828,.491,.197,.162,black)
   ell(0,-.576,-.834,.48,.183,.16,carbon)
   ell(0,-.568,-.812,.451,.17,.16,black)
 },dashMaterial)
 // Framed media stack with shallow silver edges and a bank of climate switches.
 const consolePanel=group(root)
 shape(consolePanel,({box,cyl,pipe})=>{
   box(0,0,-.02,.348,.296,.082,leather)
   box(0,.009,.019,.341,.294,.012,'#a1a5a5')
   box(0,.012,.028,.314,.267,.012,'#787b7d')
   for(const j of [-1,1]){
     const u=j*.147
     pipe([[u,-.102,.049],[u*1.06,.039,.046],[u,.125,.044],[u*.83,.136,.044]],.0053,silver)
     box(.08*j,.099,.04,.119,.063,.015,steel)
     box(.08*j,.1,.049,.111,.057,.009,black)
     for(let k=-2;k<=2;k++)box(.08*j,.1+k*.01,.055,.107,.003,.007,carbon)
     box(.077*j,.1,.061,.012,.018,.009,silver)
     cyl(.109*j,-.083,.061,.025,.035,steel,PI/2)
     cyl(.109*j,-.083,.065,.021,.041,black,PI/2)
     box(.109*j,-.071,.088,.002,.009,.004,'#fefcf6')
     box(.108*j,-.112,.054,.058,.004,.007,j<0?'#4b90b0':'#ad362e')
   }
   box(0,.098,.052,.029,.034,.008,leather)
   pipe([[-.009,.091,.061],[0,.106,.061],[.009,.091,.061],[-.009,.091,.061]],.0027,'#f03624',3)
   box(0,.003,.051,.274,.121,.015,graphite)
   for(let i=-2;i<=2;i++){
     box(i*.029,-.077,.057,.026,.017,.011,carbon)
     box(i*.029,-.079,.064,.012,.002,.003,i?'#bbb8af':'#be362e')
     box(i*.029,-.103,.057,.025,.014,.01,leather)
   }
 },dashMaterial)
 const media=texture(640,274,(q,w,h)=>{
   q.fillStyle='#08090b';q.fillRect(0,0,w,h)
   if(emblem?.naturalWidth){
     const W=325,H=W*emblem.naturalHeight/emblem.naturalWidth
     q.drawImage(emblem,(w-W)/2,11,W,H)
   }
   q.textBaseline='middle';q.textAlign='center';q.font='bold 54px DM, sans-serif'
   q.fillStyle='#f5f7f9';q.fillText('HUMAN HANDS',w/2,224,527)
   for(let j of [0,1])for(let k=0;k<4;k++){
     q.fillStyle='#5c5b5d';q.fillRect(18+j*556,28+k*40,47,5)
   }
 })
 card(consolePanel,0,.003,.061,.261,.113,media,0,true)
 // The SRT8 speedometer sits on the left, with an 8,000 rpm tach on the
 // right and two lower outboard pods. A digital mph repeater stays legible
 // on narrow screens. Printed marks and pointers use the same angles.
 const unit=.00039,sweep=1.936,center=310,mpsPerMph=.44704,scaleMph=180
 const face=texture(1312,328,(q,w,h)=>{
   q.translate(w/2,h/2)
   q.textAlign='center';q.textBaseline='middle'
   const ring=(r,s,f,c,b)=>{q.beginPath();q.arc(0,0,r,s,f);q.lineWidth=b;q.strokeStyle=c;q.stroke()}
   const disc=(r,c)=>{q.beginPath();q.arc(0,0,r,0,TW);q.fillStyle=c;q.fill()}
   function pod(){
     const chrome=q.createLinearGradient(-86,-158,72,158)
     for(const [p,c] of [[0,'#323337'],[.17,'#dfe5ea'],[.28,'#696c6f'],[.51,'#181b20'],[.86,'#a9aeb2'],[1,'#e2e0d7']])chrome.addColorStop(p,c)
     disc(164,'#0c0c0e')
     ring(154,0,TW,chrome,10);ring(148,0,TW,'#040506',6)
     const dial=q.createRadialGradient(0,35,30,0,8,145)
     dial.addColorStop(0,'#fbfaf5');dial.addColorStop(.64,'#e0dfda');dial.addColorStop(1,'#858888')
     disc(144,dial)
     q.save();q.beginPath();q.arc(0,0,144,0,TW);q.clip()
     q.beginPath();q.moveTo(-157,68);q.quadraticCurveTo(0,48,157,68);q.lineTo(157,155);q.lineTo(-157,155);q.fillStyle='#10161a';q.fill()
     q.restore()
   }
   q.fillStyle='#101214';q.fillRect(-316,-162,632,324)
   for(let j of [-1,1]){
     q.save();q.translate(j*551,55);q.scale(.628,.628)
     pod()
     ring(116,-2.85,-.29,'#191c1e',4)
     for(let i=-4;i<=4;i++){
       q.save();q.rotate(i*.32);q.fillStyle=(j*i>3)?'#bc2529':'#15171b'
       q.fillRect(-4,-131,8,i%2?17:31);q.restore()
     }
     q.fillStyle='#17181a';q.font='italic bold 36px DM,sans-serif'
     q.fillText(j<0?'E':'170',-76,-14);q.fillText(j<0?'F':'260',76,-14)
     q.fillText(j<0?'½':'215',0,-76)
     q.font='bold 25px DM,sans-serif';q.fillText(j<0?'FUEL':'°F',0,32)
     q.save();q.rotate(j<0?.69:-.13);q.fillStyle='#c11a20';q.fillRect(-5,-120,10,134);q.restore()
     disc(17,'#292e33');disc(11,'#9c9996')
     q.restore()
   }
   for(let j of [-1,1]){
     q.save();q.translate(j*center,0)
     pod()
     const count=j<0?36:32
     ring(128,-PI*.5-sweep,-PI*.5+sweep,'#373b3d',3)
     if(j>0)ring(127,-PI*.5+.59*sweep,-PI*.5+sweep,'#c01a23',7)
     for(let i=0;i<=count;i++){
       const angle=-sweep+sweep*i*2/count
       q.save();q.rotate(angle)
       q.fillStyle=i>=26&&j>0?'#aa191d':'#151619'
       const k=i%4===0?6:i%2===0?4:2
       q.fillRect(-k/2,-139,k,k*3.8)
       if(i%4===0){
         q.translate(0,-96);q.rotate(-angle)
         q.font='italic bold '+(j<0?24:29)+'px DM,sans-serif'
         q.fillText(String(i*(j<0?scaleMph:8)/count),0,0,j<0?39:30)
       }
       q.restore()
     }
     q.fillStyle='#212327';q.font='italic bold 20px DM,sans-serif'
     q.fillText(j<0?'MPH':'RPM',0,44)
     if(j>0){
       q.font='italic bold 26px DM,sans-serif';q.fillText('SRT 8',0,-45)
       q.font='bold 15px DM,sans-serif';q.fillText('×1000',-48,44)
     }else{
       q.fillStyle='#6b6e70';q.font='bold 12px DM,sans-serif'
       for(let km=40;km<290;km+=40){
         const a=sweep*(2*km/(scaleMph*1.609344)-1)
         q.fillText(String(km),63*sin(a),-63*cos(a))
       }
       q.fillText('km/h',-46,45)
     }
     q.fillStyle='#97e7c5';q.font='bold 19px DM,sans-serif'
     q.fillText(j<0?'SPRINGFIELD':'P R N D',0,89,137)
     if(j>0){q.fillStyle='#d8fcef';q.fillRect(22,103,16,3)}
     q.restore()
   }
   q.fillStyle='#0d1315';q.fillRect(-148,-161,296,322)
   q.fillStyle='#505a5c';q.fillRect(-142,-155,284,4);q.fillRect(-142,150,284,4)
   q.font='bold 49px DM,sans-serif';q.fillStyle='#b5dfd6';q.fillText('MPH',0,71)
   q.fillRect(-130,69,51,4);q.fillRect(79,69,51,4)
   q.font='italic bold 42px DM,sans-serif';q.fillStyle='#e3e6e7';q.fillText('SRT',-14,125)
   q.fillStyle='#f43d36';q.fillText('8',43,125)
 })
 const cluster=group(column,0,.115,-.067)
 card(cluster,0,0,0,1312*unit,328*unit,face,0,true,true)
 cluster.rotation.x=-.21
 const indicate=dashSignals(cluster,unit)
 const illuminated=luminous(new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}),.75)
 const needles=[1,-1].map(j=>{
   const pivot=group(cluster,j*center*unit,0,.003)
   shape(pivot,({box,cyl})=>{
     box(0,.022,0,.0043,.065,.002,'#bf1b13')
     box(0,.029,.0013,.0017,.046,.0009,'#ff6842')
     cyl(0,0,.001,.009,.003,silver,PI/2)
     cyl(0,0,.004,.0069,.003,'#26292b',PI/2)
   },illuminated)
   return pivot
 })
 // A single, pre-rendered strip. The two digit quads change UVs only on
 // a change of displayed speed, without re-uploading a canvas per frame.
 const glyphs=texture(1280,192,(q,w,h)=>{
   q.fillStyle='#0d1315';q.fillRect(0,0,w,h)
   q.textAlign='center';q.textBaseline='middle';q.font='bold 210px DM,sans-serif'
   q.fillStyle='#d9f5ee'
   for(let i=0;i<10;i++)q.fillText(String(i),64+i*128,103,109)
 })
 const digits=new T.BufferGeometry(),duv=new T.BufferAttribute(new Float32Array(16),2)
 const digitW=137*unit,digitH=192*unit
 digits.setAttribute('position',new T.Float32BufferAttribute([
   -digitW,0,0,0,0,0,0,digitH,0,-digitW,digitH,0,
   0,0,0,digitW,0,0,digitW,digitH,0,0,digitH,0
 ],3))
 digits.setAttribute('uv',duv)
 const display=new T.Mesh(digits,luminous(new T.MeshBasicMaterial({map:glyphs,toneMapped:false}),.55))
 display.position.set(0,-42*unit,.001)
 cluster.add(display)
 digits.setIndex([0,1,2,0,2,3,4,5,6,4,6,7])
 let indicated=-1
 function digit(offset,i){
   const u=i*.1
   duv.setXY(offset,u,.001);duv.setXY(offset+1,u+.1,.001)
   duv.setXY(offset+2,u+.1,.999);duv.setXY(offset+3,u,.999)
 }
 function instruments(v){
   const mph=sat(v/mpsPerMph,0,scaleMph),rounded=Math.min(99,Math.round(mph))
   needles[0].rotation.z=sweep*(1-sat(.74+v*.09,.74,6.4)/4)
   needles[1].rotation.z=sweep*(1-2*mph/scaleMph)
   if(rounded===indicated)return
   indicated=rounded
   if(rounded>=10)digit(0,Math.floor(rounded/10))
   digit(4,rounded%10)
   display.position.x=rounded<10?-digitW*.5:0
   digits.setDrawRange(rounded<10?6:0,rounded<10?6:12)
   duv.needsUpdate=true
 }
 instruments(0)
 // Wheel, stitch holes, thumb rests, spoke buttons and branded centre boss.
 const torus=new T.TorusGeometry(.241,.0215,10,62),steelBand=new T.TorusGeometry(.229,.0034,6,56)
 shape(rim,({add,box,ell,dot,cyl,pipe})=>{
   add(torus,0,0,0,1,1,1,leather)
   add(steelBand,0,0,.014,1,1,1,'#34363a')
   for(let i=0;i<78;i++)box(.233*cos(i*TW/78),.233*sin(i*TW/78),.02,.009,.0026,.0018,stitch,0,0,i*TW/78+1.15)
   box(0,.242,.018,.027,.035,.009,leather)
   for(let j of [-1,1]){
    box(j*.148,-.025,0,.184,.072,.045,leather,0,0,-.046*j)
    box(j*.148,-.019,.017,.159,.062,.019,silver,0,0,-.046*j)
    box(j*.152,-.047,.023,.152,.006,.012,steel,0,0,-.046*j)
    box(j*.154,-.019,.028,.083,.045,.012,black,0,0,-j*.046)
    for(let i of [-1,1])for(let k of [-1,1]){
     box(j*.154+i*.019,-.019+k*.01,.034,.035,.018,.005,'#292b2d')
     box(j*.154+i*.019,-.019+k*.01,.037,.008,.003,.002,silver)
    }
    box(j*.124,-.137,0,.057,.161,.041,leather,0,0,j*.75)
    box(j*.123,-.138,.024,.042,.142,.011,steel,0,0,j*.75)
    box(j*.123,-.138,.031,.034,.137,.003,silver,0,0,j*.75)
    box(j*.172,-.19,.012,.062,.036,.037,black,0,0,j*.75)
   }
   ell(0,-.016,.008,.11,.098,.045,black)
   ell(0,-.016,.017,.103,.095,.045,'#242629')
   // Padded work gloves. Fingers curve away around the rim, thumbs fold in front.
   for(let j of [-1,1]){
    const x=j*.24
    ell(x,.013,.012,.047,.067,.047,glove,0,0,-j*.16)
    for(let n=0;n<4;n++){
     const y=.075-n*.025,H=Math.sqrt(.24*.24-y*y)
     pipe([[j*(H+.015),y,.03],[j*(H+.029),y+.005,.011],[j*(H+.018),y+.006,-.025],[j*(H-.008),y+.005,-.027]],.0139,n?leather:carbon,7)
     dot(j*(H+.024),y+.003,.029,.016,.016,.013,'#373a3d')
    }
    ell(j*.224,.042,.032,.028,.052,.026,graphite,0,0,-j*.29)
    ell(j*.211,.058,.031,.017,.039,.018,leather,0,0,-j*.38)
    ell(j*.199,.083,.023,.016,.019,.013,carbon)
    ell(j*.263,.009,.041,.032,.046,.023,graphite,0,0,-j*.16)
    box(j*.267,.017,.064,.039,.008,.005,'#dcaa54',0,0,-j*.19)
    cyl(j*.265,-.044,.037,.052,.05,glove,-.44,0,j*.28)
    cyl(j*.266,-.046,.04,.053,.011,'#dcaa54',-.44,0,j*.28)
    cyl(j*.267,-.061,.046,.053,.022,carbon,-.44,0,j*.28)
   }
  },dashMaterial)
 torus.dispose();steelBand.dispose()
 // Brushed Dodge wordmark on a black steering wheel medallion.
 const wheelCap=texture(320,320,(q,w,h)=>{
   q.translate(160,128)
   const silver=q.createLinearGradient(-40,-83,40,91)
   for(const [p,c] of [[0,'#687076'],[.29,'#f9fafb'],[.48,'#b1b7b9'],[.64,'#707579'],[1,'#f7fbfa']])silver.addColorStop(p,c)
   q.fillStyle='#101213';q.strokeStyle=silver;q.lineWidth=7
   q.beginPath();q.arc(0,0,93,0,TW);q.fill();q.stroke()
   q.textAlign='center';q.textBaseline='middle'
   q.font='italic 900 46px Arial, sans-serif'
   q.fillStyle=silver;q.fillText('DODGE',0,-5,153)
   q.fillStyle=purple?'#bc73ee':'#d62b3b'
   for(let j of [0,1]){
     const x=19*j
     q.beginPath();q.moveTo(x-21,36);q.lineTo(x-10,21);q.lineTo(x+2,21);q.lineTo(x-9,36);q.fill()
   }
   q.textAlign='center';q.textBaseline='middle';q.fillStyle='#95999c'
   q.font='bold 31px DM, sans-serif';q.fillText('A I R B A G',0,148)
 })
 card(rim,0,-.021,.064,.096,.096,wheelCap,0,true,true)
 // The gloves follow the rotating wheel, but both elbows stay by the seat.
 const wrist=new V(),direction=new V(),axis=new V(0,1,0),sleeves=[]
 for(let j of [-1,1]){
  const mesh=shape(column,({loft,pipe})=>{
   loft([[0,.064,.062],[.06,.073,.072],[.31,.069,.069],[.72,.056,.06],[.81,.063,.067],[.859,.056,.061],[.933,.054,.055],[.98,.048,.052],[1,.048,.049]],graphite,14)
   pipe([[0,.13,.069],[0,.58,.06],[0,.83,.063],[0,.96,.054]],.0024,steel,6)
  },dashMaterial)
  sleeves.push({j,mesh,elbow:new V(j*.419,-.382,.202)})
 }
 function steerArms(){
  for(const {j,mesh,elbow} of sleeves){
   wrist.set(j*.267,-.067,.049).applyQuaternion(rim.quaternion)
   direction.subVectors(wrist,elbow)
   mesh.position.copy(elbow);mesh.scale.y=direction.length()
   mesh.quaternion.setFromUnitVectors(axis,direction.normalize())
  }
 }
 // The Charger’s rear camera feeds a recessed, rounded mirror. Its left
 // edge shows the driver's left, so the horizontal UV reversal lives in
 // the glass mesh and the camera retains a conventional projection.
 const mirrorRatio=3.5,mount=group(root),mirror=group(mount,.16,.25,-.58)
 mirror.scale.setScalar(.16)
 mount.rotation.x=-.067
 mirror.name='Rear-view mirror'
 const rear=new T.PerspectiveCamera(24,mirrorRatio,.24,14500)
 const reflected={value:null}
 const mirrorTrim=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false})
 const glassMaterial=new T.ShaderMaterial({
   uniforms:{image:reflected},
   vertexShader:`varying vec2 point;
     void main(){
       point=uv;
       gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
     }`,
   fragmentShader:`varying vec2 point;
     uniform sampler2D image;
     void main(){
       vec3 sceneColor=texture2D(image,point).rgb;
       float stripe=point.x+.113*point.y;
       float glint=1.-smoothstep(.01,.068,abs(stripe-.18));
       float top=1.-smoothstep(0.,.18,1.-point.y);
       gl_FragColor=vec4(sceneColor*vec3(.818,.91,.975)+
         vec3(.57,.78,1.)*(.014+.051*glint+.067*top),1.);
       #include <colorspace_fragment>
     }`
 })
 {
   const trim=[],tints=[],faces=[],surface=[0,0,0],uv=[.5,.5],fan=[]
   const points=24,H=1/(2*mirrorRatio)
   // Trace each nested edge counterclockwise. The change in both depth
   // and radius gives the moulded case a polished inner lip.
   function loop(pad,depth,color){
     const radius=.033+pad*.78,base=trim.length/3
     const tint=new T.Color(color)
     for(let i=0;i<points;i++){
       const corner=Math.floor(i/6),a=(corner+i%6/5)*PI/2
       const x=(corner===0||corner===3?1:-1)*(.5+pad-radius)+radius*cos(a)
       const y=(corner<2?1:-1)*(H+pad-radius)+radius*sin(a)
       const j=(i+1)%points,k=base+i,l=base+j
       if(pad===0){
         surface.push(x,y,0);uv.push(.5-x,.5+y*mirrorRatio)
         fan.push(0,i+1,j+1)
       }
       const light=.79+y*.98
       trim.push(x,y,depth);tints.push(tint.r*light,tint.g*light,tint.b*light)
       if(base)faces.push(k,l,k-points,k-points,l,l-points)
     }
   }
   loop(0,0,'#4c657a');loop(.006,.006,'#afc5ca');loop(.012,.01,'#1c2534')
   loop(.029,.01,'#090f19');loop(.037,.003,'#465267');loop(.042,-.009,'#161c28')
   loop(.034,-.081,'#101b27')
   const bevel=new T.BufferGeometry(),pane=new T.BufferGeometry()
   bevel.setAttribute('position',new T.Float32BufferAttribute(trim,3))
   bevel.setAttribute('color',new T.Float32BufferAttribute(tints,3))
   bevel.setIndex(faces)
   pane.setAttribute('position',new T.Float32BufferAttribute(surface,3))
   pane.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   pane.setIndex(fan)
   const glass=new T.Mesh(pane,glassMaterial)
   glass.name='Rear camera glass'
   mirror.add(new T.Mesh(bevel,mirrorTrim),glass)
   shape(mirror,({box})=>{
     box(0,.246,-.062,.075,.246,.064,black)
     box(.018,.248,-.027,.011,.247,.005,carbon)
     box(0,-.188,-.016,.124,.028,.047,black)
     box(0,-.188,.008,.049,.005,.004,steel)
   },mirrorTrim)
 }
 let target=null,stamp=-Infinity,hz=12,prevW=0,prevH=0,visible=false,active=false
 const viewport=new T.Vector2()
 function placeMirror(w,h){
   const compact=Math.min(w,h)<520
   const view=document.getElementById('view')?.getBoundingClientRect?.()
   const topLimit=view?.bottom||((h<=540?7:Math.max(14,h*.03))+44)
   const right=(view?.left||w-(w<=700?177:253))-10
   const left=w*.03+89
   const portrait=h>w
   let width=Math.min(w*(portrait?.338:.224),h*.324,360)
   const cx=w*.512
   // Central windscreen mount. Leave the top row to the logo and the
   // camera controls when the phone is too narrow to fit all three.
   const above=cx+width*.55<right&&cx-width*.55>left
   const cy=(above?h*.016:topLimit+5)+width*.193
   const half=Math.tan((51+sat((1.53-w/h)/.95)*28)*PI/360)*.58
   mirror.position.set((cx*2-w)*half/h,(1-2*cy/h)*half,-.58)
   mirror.scale.setScalar(width*2*half/h)
   const height=compact?64:112
   hz=compact?12:15
   if(!target){
     target=new T.WebGLRenderTarget(height*mirrorRatio,height,{minFilter:T.LinearFilter,magFilter:T.LinearFilter,generateMipmaps:false,stencilBuffer:false})
     target.texture.name='Charger rear camera'
     reflected.value=target.texture
   }else target.setSize(height*mirrorRatio,height)
   prevW=w;prevH=h;stamp=-Infinity
 }
 function reflect(renderer,time){
   if(active||!root.visible||!visible||!renderer.setRenderTarget)return
   renderer.getSize(viewport)
   if(prevW!==viewport.x||prevH!==viewport.y)placeMirror(viewport.x,viewport.y)
   if(time>=stamp&&time-stamp<1/hz-.0001)return
   const old=renderer.getRenderTarget(),shadows=renderer.shadowMap
   const update=shadows.needsUpdate,automatic=shadows.autoUpdate
   active=true
   try{
     // The second pass uses the sun, sky and cached shadow map already
     // in the scene. It never advances the simulation or reflects itself.
     root.visible=false
     shadows.autoUpdate=false;shadows.needsUpdate=false
     renderer.setRenderTarget(target)
     renderer.render(scene,rear)
     stamp=time
     mirror.visible=true
   }finally{
     renderer.setRenderTarget(old)
     shadows.autoUpdate=automatic;shadows.needsUpdate=update
     root.visible=true;active=false
   }
 }
 mirror.visible=false
 root.traverse(m=>{m.castShadow=false;m.receiveShadow=false})
 root.visible=false
 let wheel=0,head=0,up=0
 function render(cam,p,yaw,path,s,v,dt,look,detail=null){
   const W=cam.aspect,form=sat((1.53-W)/.95),vf=51+form*28
   const y=Math.tan(vf*PI/360),x=y*W
   const before=path.smooth(s-3,0,3),after=path.smooth(s+5,0,3)
   const curve=angleDiff(Math.atan2(before.dz,before.dx),Math.atan2(after.dz,after.dx))
   const slope=sat(Math.atan2((after.lift||0)-(before.lift||0),8),-.089,.089)
   wheel=mix(wheel,sat(-curve*1.73,-.98,.98),1-Math.exp(-dt*10))
   const rate=1-Math.exp(-dt*7.3)
   // A glance turns the driver's head in place. Limit automatic movement
   // to the visible windscreen, accounting for the offset steering column.
   // Dragging or tapping a sight still allows a full look out the side.
   const half=Math.atan(x)
   const left=Math.min(.49,half*(W<1?.95:.78))
   const right=Math.min(.32,half*(W<1?.52:.43))
   const turn=detail?.auto?sat(look,-right,left)*detail.weight:sat(look,-1.64,1.64)
   const tilt=detail?.auto?sat(detail.pitch,-.02,.035)*detail.weight:sat(detail?.pitch??0,-.12,.19)
   head=angleTo(head,turn,rate)
   up=mix(up,tilt,rate)
   const rightX=-p.dz,rightZ=p.dx
   root.position.set(p.x+p.dx*.24-rightX*.41,1.22+(p.lift||0)+Math.sin(s*.39)*.004,p.z+p.dz*.24-rightZ*.41)
   const road=1-ease(Math.abs(head)/.33)
   const glance=(p.leadYaw||0)*road,pitch=slope-(p.lookDown||0)*road
   root.rotation.set(pitch,yaw+glance*.94,0,'YXZ')
   // Keep the mirror and hood physically attached. Let the frustum
   // move them off screen instead of toggling them during a glance.
   visible=Math.abs(head)<half*1.55+.1
   if(visible){
     // The rear lens sits just beyond the trailing edge of the trunk.
     rear.position.set(p.x+2.64*sin(yaw),1.048+(p.lift||0)-2.64*sin(slope),p.z+2.64*cos(yaw))
     rear.rotation.set(-slope-.049,yaw+PI,0,'YXZ')
   }
   body.scale.set(x,y,1)
   // Off-axis projection in the dash's own space keeps the digits,
   // needle and steering hub on the same sightline at every depth.
   const seat=.399-.152*form,shift=seat*x
   const size=Math.min(y*1.083,x*1.163)
   column.matrixAutoUpdate=false
   column.matrix.set(size,0,size*shift,-.535*shift, 0,size,0,-y*.493, 0,0,size,-.535, 0,0,0,1)
   column.matrixWorldNeedsUpdate=true
   binnacle.matrixAutoUpdate=false
   binnacle.matrix.set(Math.min(.61*x,.627*y),0,shift,0, 0,y,0,0, 0,0,1,0, 0,0,0,1)
   binnacle.matrixWorldNeedsUpdate=true
   consolePanel.position.set(x*(.112+.174*form),-y*.45,-.546)
   consolePanel.scale.setScalar(Math.min(y*.596,x*.64))
   consolePanel.rotation.x=-.146
   // Keep both dial arcs inside the wheel while clearing the centre boss.
   cluster.position.y=.094+.005*(1-form)
   rim.rotation.set(-.31,0,wheel,'XYZ')
   steerArms()
   instruments(v)
   cam.position.copy(root.position)
   cam.rotation.set(pitch-.067+up,yaw+glance+head,-wheel*.012,'YXZ')
   cam.fov=vf;cam.near=.16
   cam.updateProjectionMatrix()
 }
 return {root,render,reflect,rim,needles,display,indicate,reset(){
   wheel=head=up=0;instruments(0)
   mirror.visible=visible=false;stamp=-Infinity
 }}
}
