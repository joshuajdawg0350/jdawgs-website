'use strict'
// A left-hand driving position. All interior parts are meshes in the 3D world.
// The windshield and steering column adapt to the visible opening on each screen.
function DriverCab(scene){
 const {shape,texture,group,card,badge}=Shop
 const root=group(scene),body=group(root),column=group(root),rim=group(column)
 const leather='#141c27',black='#080f18',carbon='#273341',silver='#b6c5ce',steel='#667584',navy='#092855',blue='#1a58a6',gold='#ffbd38',light='#6284a9'
 const dashMaterial=new T.MeshStandardMaterial({vertexColors:true,emissive:0x05080c,roughness:.64,metalness:.04,envMapIntensity:.75})
 // Window edging, seat-side trim, rubber seals, visor rails and dash.
 shape(body,({box,ell,pipe})=>{
   box(0,-.82,-.96,3.5,.78,.44,carbon)
   box(0,-.863,-.81,3.43,.73,.39,leather)
   box(0,-.439,-.947,3.3,.061,.434,leather)
   box(0,-.485,-.752,3.36,.065,.059,carbon)
   box(0,-.525,-.741,3.36,.019,.024,steel)
   box(0,-.544,-.739,3.4,.009,.025,black)
   box(0,-.40,-1.149,3.2,.044,.057,black)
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
 // Centre stack between the driver and the dash-mounted navigation.
 const consolePanel=group(root)
 shape(consolePanel,({box,cyl})=>{
   box(0,0,-.02,.344,.29,.079,leather)
   box(0,.009,.019,.322,.278,.012,'#384656')
   box(0,.012,.028,.313,.266,.012,black)
   for(const j of [-1,1]){
     box(.088*j,.096,.04,.113,.058,.015,'#050910')
     for(let k=-1;k<=1;k++)box(.088*j,.095+k*.014,.051,.103,.005,.007,steel)
     box(.071*j,.095,.057,.012,.018,.011,silver)
     cyl(.113*j,-.08,.061,.022,.038,steel,PI/2)
     cyl(.113*j,-.08,.065,.019,.04,black,PI/2)
     box(.113*j,-.07,.088,.003,.009,.004,'#ebf0f3')
   }
   box(0,.096,.052,.036,.032,.008,'#ac3f33')
   box(0,.099,.058,.008,.017,.003,'#ffd6b7')
   box(0,.086,.058,.008,.005,.003,'#ffd6b7')
   box(0,.003,.052,.227,.116,.013,leather)
   for(let i=-2;i<=2;i++)box(i*.033,-.077,.057,.028,.017,.01,i===1?'#386992':carbon)
 },dashMaterial)
 badge(consolePanel,0,.003,.061,.182,.103,0)
  // The printed ticks and both needle pivots use the same local dimensions.
 // The speed needle reads continuously. Its central digital repeater rounds
 // once to whole mph, exactly like the GPS. Both read world velocity in m/s.
 const unit=.00039,sweep=2.21,center=310,mpsPerMph=.44704
 const face=texture(1024,328,(q,w,h)=>{
   const frame=q.createRadialGradient(512,110,16,512,164,552)
   frame.addColorStop(0,'#17304c');frame.addColorStop(1,'#070f19')
   q.fillStyle=frame;q.fillRect(0,0,w,h)
   q.lineWidth=4;q.strokeStyle='#64778b';q.strokeRect(2,2,w-4,h-4)
   q.textAlign='center';q.textBaseline='middle'
   for(let j of [-1,1]){
     q.save();q.translate(w/2+j*center,h/2)
     const ring=(r,s,f,c,b)=>{q.beginPath();q.arc(0,0,r,s,f);q.lineWidth=b;q.strokeStyle=c;q.stroke()}
     q.beginPath();q.arc(0,0,155,0,TW);q.fillStyle='#040c16';q.fill()
     ring(155,0,TW,steel,5)
     ring(150,0,TW,'#b8ccd9',3)
     ring(141,-PI*.5-sweep,-PI*.5+sweep,'#317199',8)
     if(j<0)ring(141,-PI*.5+.5*sweep,-PI*.5+sweep,'#ee493a',8)
     for(let i=0;i<=32;i++){
       const angle=-sweep+sweep*i/16
       q.save();q.rotate(angle)
       q.fillStyle=i>=24&&j<0?'#ff6749':'#e7f9ff'
       const k=i%4===0?6:i%2===0?4:2
       q.fillRect(-k/2,-144,k,k*4)
       if(i%4===0){
         q.translate(0,-98);q.rotate(-angle)
         q.font='bold 29px DM,sans-serif'
         q.fillText(String(i*(j<0?1:10)/4),0,0)
       }
       q.restore()
     }
     q.font='bold 20px DM,sans-serif';q.fillStyle='#8ecbef'
     q.fillText(j>0?'MPH':'×1000',0,57)
     q.font='bold 24px DM,sans-serif';q.fillStyle=j>0?'#ffc53c':'#c8dff2'
     q.fillText(j>0?'HH':'RPM',0,93)
     q.restore()
   }
   q.fillStyle='#071627';q.fillRect(362,7,300,314)
   q.fillStyle='#284d72';q.fillRect(370,12,284,4);q.fillRect(370,312,284,4)
   q.font='bold 58px DM,sans-serif';q.fillStyle='#ffc744'
   q.fillText('MPH',512,243)
   q.fillRect(379,240,51,5);q.fillRect(594,240,51,5)
 })
 const cluster=group(column,0,.115,-.067)
 card(cluster,0,0,0,1024*unit,328*unit,face,0,true)
 cluster.rotation.x=-.21
 const indicate=dashSignals(cluster,unit)
 const illuminated=luminous(new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}),.75)
 const needles=[-1,1].map(j=>{
   const pivot=group(cluster,j*center*unit,0,.003)
   shape(pivot,({box,cyl})=>{
     box(0,.022,0,.0043,.065,.002,'#fd502c')
     box(0,.029,.0013,.0017,.046,.0009,'#ffb65b')
     cyl(0,0,.001,.009,.003,silver,PI/2)
     cyl(0,0,.004,.0069,.003,'#12253a',PI/2)
   },illuminated)
   return pivot
 })
 // A single, pre-rendered strip. The two digit quads change UVs only on
 // a change of displayed speed, without re-uploading a canvas per frame.
 const glyphs=texture(1280,192,(q,w,h)=>{
   q.fillStyle='#071627';q.fillRect(0,0,w,h)
   q.textAlign='center';q.textBaseline='middle';q.font='bold 210px DM,sans-serif'
   q.fillStyle='#f6fcff'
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
   const mph=sat(v/mpsPerMph,0,80),rounded=Math.round(mph)
   needles[0].rotation.z=sweep*(1-(.9+v*.081)/4)
   needles[1].rotation.z=sweep*(1-mph/40)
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
   add(steelBand,0,0,.014,1,1,1,'#495362')
   for(let i=0;i<58;i++)box(.233*cos(i*TW/58),.233*sin(i*TW/58),.02,.006,.0014,.0014,steel,0,0,i*TW/58+PI/2)
   box(0,.242,.018,.028,.035,.009,gold)
   for(let j of [-1,1]){
    box(j*.148,-.024,0,.184,.072,.045,carbon,0,0,-.14*j)
    box(j*.152,-.055,.018,.152,.011,.024,steel,0,0,-.143*j)
    box(j*.137,-.013,.028,.068,.039,.012,black,0,0,-j*.14)
    for(let i=-1;i<=1;i++)box(j*.137+i*.019,-.013,.035,.012,.006,.004,silver)
    box(j*.043,-.14,0,.036,.202,.034,steel,0,0,-j*.16)
   }
   ell(0,-.014,.008,.121,.095,.045,leather)
   ell(0,-.014,.017,.116,.089,.045,carbon)
   // Padded work gloves. Fingers curve away around the rim, thumbs fold in front.
   for(let j of [-1,1]){
    const x=j*.24
    ell(x,.013,.012,.047,.067,.047,'#202b32',0,0,-j*.16)
    for(let n=0;n<4;n++){
     const y=.075-n*.025,H=Math.sqrt(.24*.24-y*y)
     pipe([[j*(H+.015),y,.03],[j*(H+.029),y+.005,.011],[j*(H+.018),y+.006,-.025],[j*(H-.008),y+.005,-.027]],.0139,n?leather:carbon,7)
     dot(j*(H+.024),y+.003,.029,.016,.016,.013,'#39464c')
    }
    ell(j*.224,.042,.032,.028,.052,.026,'#39464c',0,0,-j*.29)
    ell(j*.211,.058,.031,.017,.039,.018,leather,0,0,-j*.38)
    ell(j*.199,.083,.023,.016,.019,.013,carbon)
    ell(j*.263,.009,.041,.032,.046,.023,'#39464c',0,0,-j*.16)
    box(j*.267,.017,.064,.039,.008,.005,'#dcaa54',0,0,-j*.19)
    cyl(j*.265,-.044,.037,.052,.05,'#202b32',-.44,0,j*.28)
    cyl(j*.266,-.046,.04,.053,.011,'#dcaa54',-.44,0,j*.28)
    pipe([[j*.263,-.06,.049],[j*.323,-.15,.104],[j*.398,-.329,.185]],.055,blue)
   }
  },dashMaterial)
 torus.dispose();steelBand.dispose()
 const crest=badge(rim,0,-.007,.064,.136,.083)
 // The van's rear camera feeds a recessed, rounded mirror. Its left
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
     target.texture.name='Van rear camera'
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
 let wheel=0,head=0,focus=0,up=0,windowLook=0
 function render(cam,p,yaw,path,s,v,dt,look,detail=null){
   const W=cam.aspect,form=sat((1.53-W)/.95),vf=51+form*28
   const y=Math.tan(vf*PI/360),x=y*W
   const before=path.smooth(s-3,0,3),after=path.smooth(s+5,0,3)
   const curve=angleDiff(Math.atan2(before.dz,before.dx),Math.atan2(after.dz,after.dx))
   const slope=sat(Math.atan2((after.lift||0)-(before.lift||0),8),-.089,.089)
   wheel=mix(wheel,sat(-curve*1.73,-.98,.98),1-Math.exp(-dt*10))
   const rate=1-Math.exp(-dt*7.3)
   head=angleTo(head,look,rate)
   focus=mix(focus,detail?detail.zoom:0,rate)
   windowLook=mix(windowLook,detail?.shop?(detail.smooth??1):0,rate)
   up=mix(up,detail?detail.pitch:0,rate)
   const rightX=-p.dz,rightZ=p.dx
   root.position.set(p.x+p.dx*.91-rightX*.552,1.786+(p.lift||0)+Math.sin(s*.39)*.005,p.z+p.dz*.91-rightZ*.552)
   const road=1-ease(Math.max(focus,Math.abs(head))/.33)
   const glance=(p.leadYaw||0)*road,pitch=slope-(p.lookDown||0)*road
   root.rotation.set(pitch,yaw+glance*.94,0,'YXZ')
   visible=!detail&&Math.abs(head)<.16&&focus<.01&&windowLook<.01
   if(!visible){mirror.visible=false;stamp=-Infinity}
   else{
     // Mount high on the rear doors, outside the vehicle silhouette.
     rear.position.set(p.x+2.64*sin(yaw),2.171+(p.lift||0)-2.64*sin(slope),p.z+2.64*cos(yaw))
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
   instruments(v)
   cam.fov=vf*(1-focus);cam.position.copy(root.position)
   // Lean toward the window when deliberately looking across a wide setback.
   cam.position.x-=Math.sin(yaw+head)*focus*.61
   cam.position.z-=Math.cos(yaw+head)*focus*.61
   cam.rotation.set(pitch-.067+up,yaw+glance+head,-wheel*.012,'YXZ')
   // On a deliberate shop look, move the lens toward the glass and clip
   // the inside frame so the A-pillar cannot cover a shop entrance.
   cam.near=.16+windowLook*1.98
   cam.position.y+=.44*windowLook
   cam.updateProjectionMatrix()
 }
 return {root,render,reflect,rim,needles,display,indicate,reset(){
   wheel=head=up=focus=windowLook=0;instruments(0)
   mirror.visible=visible=false;stamp=-Infinity
 }}
}
