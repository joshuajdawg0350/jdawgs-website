'use strict'
// Art for the four roadside one-photo jobs. The camera and proof see these same
// meshes. All fine details in each lot bake into a single vertex-color mesh.
function newCheckPlot(g,lot){
 const {texture,card,shape,label,shadow}=Shop
 const id=lot.id,night='#1c303b',steel='#98a3a6',milk='#fff0cc',gold='#edb442',oak='#b67744',walnut='#633b29',leaf='#3c773f',red='#c54937'
 const lettering=(x,y,z,w,h,bg,fg,name,font='bold 63px Georgia,serif')=>{
  const map=texture(512,96,(q,W,H)=>{
   q.fillStyle=bg;q.fillRect(0,0,W,H)
   q.strokeStyle=fg;q.lineWidth=2;q.strokeRect(6,6,500,84)
   q.font=font;q.textAlign='center';q.textBaseline='middle'
   q.fillStyle=fg;q.fillText(name,256,52,466)
  })
  card(g,x,y,z,w,h,map,0,true)
 }
 const geo=new THREE.CylinderGeometry(1,1,1,6),bud=new THREE.IcosahedronGeometry(1),torus=new THREE.TorusGeometry(1,.072,6,30)
 const dir=new V(0,1,0),q=new THREE.Quaternion(),rot=new THREE.Euler()
 shape(g,({box:b,pipe,cyl,ell,add,dot})=>{
  const small=(x,y,z,w,h,d,c,a=0,r=0,l=0)=>add(bud,x,y,z,w,h,d,c,a,r,l)
  const rod=(x,y,z,u,v,w,r,c)=>{
   const v3=new V(u-x,v-y,w-z),len=v3.length()
   rot.setFromQuaternion(q.setFromUnitVectors(dir,v3.normalize()))
   add(geo,(x+u)/2,(y+v)/2,(z+w)/2,r,len,r,c,rot.x,rot.y,rot.z)
  }
  function pot(x,z,h){
   cyl(x,h*.26,z,h*.25,h*.52,'#9c492f')
   cyl(x,h*.49,z,h*.29,h*.1,'#c4784b')
   cyl(x,h*.547,z,h*.256,.025,walnut)
   for(let j=0;j<17;j++){
    const a=2.4*j,k=h*(.18+.078*cos(3*j))
    small(x+sin(a)*k,h*(.793+.154*cos(1.95*j)),z+cos(a)*k,h*.097,h*.28,h*.089,j%2?'#649843':leaf,.53*cos(a),0,-.52*sin(a))
   }
   shadow(g,x,z,h*1.25,h*.892)
  }
  function wheel(x,y,z,r,n){
   add(torus,x,y,z,r,r,r,'#20212a')
   add(torus,x,y,z+.009,r*.901,r*.901,r*.58,steel)
   cyl(x,y,z,.042,.163,night,PI/2)
   for(let i=0;i<n;i++){
    const a=PI*i/n
    b(x,y,z+.008,r*1.78,.008,.009,steel,0,0,a)
   }
  }
  function lamps(v,y){
   let p=[-4.51,y,v]
   for(let j=1;j<=14;j++){
    let k=j/14,u=(k-.5)*9.02,t=y-.516*sin(PI*k)
    rod(...p,u,t,v,.011,night)
    if(j<14){
     cyl(u,t-.074,v,.036,.158,night)
     dot(u,t-.187,v,.059,.081,.059,'#fff3bb')
    }
    p=[u,t,v]
   }
  }
  const rear=id===25?.02:id===26?-1.53:id===27?-1.64:-1.143
  const paint=id===25?'#ded8c6':id===26?'#c78459':id===27?'#ac543e':'#274657'
  b(0,2.075,(rear-6.24)/2,10.38,4.187,rear+6.24,paint)
  b(0,4.188,(rear-6.05)/2,10.42,.203,rear+6.39,night)
  b(0,3.998,rear+.138,10.4,.121,.31,walnut)
  b(0,.142,rear+.015,10.396,.284,.112,'#483c36')
  // A short raised apron bridges the 64 mm gap between the city pavement
  // and job floor. Keep the near edge just inside the player collision wall.
  const lip=1.615,depth=lip-rear+.12,mid=lip-depth*.5
  b(0,-.041,mid,10.394,.082,depth,'#a78c72')
  const paving=texture(512,192,(q,W,H)=>{
   let seed=id*76831
   const random=()=>((seed=seed*16807%2147483647)/2147483647)
   const colors=[['#8d8c87','#918d87'],['#c5ae91','#ccb697'],['#c38860','#d1a181','#cc9176','#b88162'],['#87958e','#98a7a1']][id-25]
   const across=[6,15,25,12][id-25],rows=[2,6,14,5][id-25],w=W/across,h=H/rows
   q.fillStyle=['#767672','#a4937f','#875640','#6a7874'][id-25];q.fillRect(0,0,W,H)
   for(let j=0;j<rows;j++)for(let i=-1;i<across;i++){
    let x=(i+((id===26||id===27)&&j%2 ? .5 : 0))*w
    q.fillStyle=colors[Math.floor(random()*colors.length)]
    q.fillRect(x,j*h,w-.7,h-.94)
    q.fillStyle='#fff8cf4d';q.fillRect(x,j*h,w-.85,.91)
   }
   for(let i=0;i<4900;i++){
    q.fillStyle=i%2?'#63341522':'#fffeeb1b'
    q.fillRect(W*random(),H*random(),1.85*random(),1.91*random())
   }
  })
  card(g,0,.002,mid,10.388,depth-.01,paving).rotation.x=-PI/2
  if(id===25){
   // Corrugated blue self-storage door. Rails, rubber seal, sliding latch,
   // locking staple, U shackle and cylinder are all distinct geometry.
   for(let j=-1;j<=1;j++){
    const x=j*3.394,color=j?'#425f77':'#156698'
    b(x,1.586,.079,3.129,3.202,.106,night)
    b(x,1.56,.144,3.024,3.017,.053,color)
    for(let k=0;k<18;k++){
     const y=.15+.164*k
     b(x,y,.172,3.006,.114,.038,color)
     b(x,y+.055,.189,3.006,.021,.046,j?'#657f91':'#3582b6',-.331)
     b(x,y-.061,.18,3.006,.014,.037,'#153a56')
    }
    for(let side of [-1,1]){
     const a=x+1.546*side
     b(a,1.59,.177,.104,3.182,.167,steel)
     b(a+side*.046,1.59,.267,.026,3.182,.059,'#d8ddd4')
    }
    b(x,.096,.237,3.013,.099,.082,steel)
    b(x,3.164,.244,3.271,.243,.414,'#545f63')
    b(x,3.276,.251,3.33,.057,.451,'#d2c7b4')
    if(!j){
     b(0,3.627,.068,4.308,.658,.123,night)
     lettering(0,3.627,.138,4.244,.611,night,milk,lot.task?'SPRINGFIELD STORAGE':'WEST CHESTNUT STORAGE','61px Anton,sans-serif')
    }
    const badge=x-.272
    b(badge,2.012,.216,.637,.413,.064,steel)
    label(g,badge,2.012,.254,.583,.369,''+(17+j),night,milk,0,true)
    for(let u of [-.277,.277])cyl(u+badge,2.011,.254,.014,.023,steel,PI/2)
    for(let dx of [-.879,.879]){
     b(x+dx,.539,.235,.336,.108,.066,steel)
     pipe([[x+dx-.12,.526,.235],[x+dx-.096,.45,.339],[x+dx+.088,.45,.339],[x+dx+.12,.526,.235]],.022,'#d3dacf',6)
    }
    if(j){
     const u=j*1.694
     cyl(u,.603,.658,.113,1.208,gold)
     dot(u,1.208,.658,.113,.084,.113,gold)
     for(let y of [.765,.961])cyl(u,y,.658,.115,.093,night)
     b(u,3.6,.127,.34,.196,.221,night)
     b(u,3.56,.245,.26,.091,.051,'#fff6bf')
     shadow(g,u,.658,.83,.67)
    }
   }
   b(0,1.428,.243,1.032,.273,.074,'#162732')
   b(0,1.426,.287,.982,.228,.048,steel)
   b(.019,1.429,.327,.706,.096,.085,'#d4dddd')
   b(-.281,1.431,.37,.12,.151,.091,night)
   for(let i of [-1,1])for(let j of [-1,1])cyl(.437*i,1.425+j*.069,.318,.019,.019,'#46576a',PI/2)
   pipe([[-.371,1.22,.396],[-.371,1.397,.391],[-.273,1.489,.383],[-.181,1.405,.384],[-.181,1.22,.396]],.035,'#e3e6e6',14)
   b(-.274,1.16,.396,.352,.267,.176,'#b47422')
   b(-.274,1.164,.479,.331,.227,.039,gold)
   cyl(-.274,1.177,.509,.052,.037,night,PI/2)
   b(-.274,1.13,.511,.036,.084,.034,night)
   for(let j of [-1,1])for(let k=0;k<4;k++)b(j*(1.913+k*.44),.011,.51,.131,.019,.843,gold,0,-.57)
   shadow(g,0,.132,9.9,1.556)
  }else if(id===26){
   // Bouquet cart with slatted sides, canvas valance, pull handles and metal pails.
   for(let i=-17;i<=17;i++){
    b(i*.296,2.055,rear+.048,.285,4.08,.11,['#966542','#af7652','#956040','#b2774c'][(i+17)%4])
    for(let y of [.443,2.873])cyl(i*.296,y,rear+.109,.013,.021,steel,PI/2)
   }
   for(let y of [.343,3.728])b(0,y,rear+.129,10.38,.125,.135,walnut)
   lamps(rear+.442,3.604)
   const spruce='#185d51',birch='#d39457',rose='#db4f5d'
   for(const side of [-1,1]){
    const x=side*1.053
    wheel(x,.348,.881,.323,10)
    rod(x,.347,.129,x,.347,.915,.048,night)
    b(x,.255,.102,.082,.51,.081,spruce)
    b(x,1.658,.274,.088,2.448,.091,spruce)
    b(x,1.706,.728,.073,1.765,.076,spruce)
    b(x,2.551,.474,.093,.131,1.011,spruce)
   }
   for(let j=0;j<4;j++)b(0,.511+j*.117,.855,2.273,.109,.071,j%2?oak:birch)
   b(0,.543,.49,2.254,.201,.711,spruce)
   for(let k of [-1,1]){
    b(k*1.128,.706,.485,.051,.44,.734,birch)
    b(k*1.127,.699,.895,.065,.447,.05,spruce)
    for(let j=0;j<4;j++)cyl(k*1.076,.518+j*.113,.897,.012,.023,spruce,PI/2)
   }
   b(0,.938,.469,2.433,.083,.89,milk)
   b(0,.98,.479,2.32,.018,.753,walnut)
   for(let z of [.28,.741])b(1.381,.815,z,.794,.077,.085,walnut,0,0,.097)
   b(0,.726,.929,1.457,.342,.066,spruce)
   lettering(0,.727,.971,1.421,.298,spruce,milk,'FRESH CUTS')
   b(0,2.198,.813,2.175,.381,.1,spruce)
   lettering(0,2.198,.87,1.927,.347,spruce,milk,'FLOWER MARKET','58px Anton,sans-serif')
   for(let j=-6;j<=6;j++){
    let color=j%2?rose:milk
    for(let k of [-1,1])b(j*.217,2.701,.47+k*.36,.218,.064,.812,color,.412*k)
    b(j*.217,2.481,1.209,.218,.214,.046,color)
    dot(j*.217,2.387,1.211,.109,.077,.024,color)
   }
   const colors=['#f4be35','#eb566b','#fff1cb','#c46cd0','#f59a4a']
   for(let j=-2;j<=2;j++){
    const x=j*.437,z=.47+.088*cos(j*4)
    cyl(x,1.119,z,.176,.281,'#7e9a9b')
    cyl(x,1.251,z,.185,.046,'#c8d6cc')
    for(let k=0;k<11;k++){
     const a=k*2.397+j*.59,t=x+sin(a)*.21,u=z+cos(a)*.252,h=1.587+.107*cos(k*1.977+j)-.067*Math.abs(j)
     rod(x,1.182,z,t,h,u,.009,leaf)
     small(t,h-.095,u,.046,.128,.041,k%2?'#81aa48':leaf,.622*cos(a),0,-.66*sin(a))
     for(let i=0;i<6;i++){
      const l=i*PI/3
      small(t+.059*sin(l),h+.056*cos(l),u,.038,.054,.041,colors[(j+2+(k%5===1?2:0))%5],0,0,-l)
     }
     small(t,h,u+.029,.04,.04,.042,j===-2?walnut:gold)
    }
   }
   shadow(g,0,.506,3.76,2.184)
   pot(-2.183,.168,1.116);pot(2.275,.007,.824)
  }
  else if(id===27){
   // South Campbell: a narrow brick cafe, glazed front and string lights.
   const facade=texture(1024,384,(q,W,H)=>{
    q.fillStyle='#b2856e';q.fillRect(0,0,W,H)
    for(let i=0;i<28;i++)for(let j=-1;j<29;j++){
     let x=j*37+i%2*18.5,y=i*14
     q.fillStyle=['#843a29','#a64d34','#b96144','#983d2e','#9f4738'][(i*7+j*3+1+10+i*j%5)%5]
     q.fillRect(x,y,36,12.6);q.fillStyle='#6b2c26';q.fillRect(x,y+11,36,.9)
    }
    for(let i=0;i<4;i++){
     let x=52+243*i
     const glass=q.createLinearGradient(0,95,0,334)
     glass.addColorStop(0,'#25343f');glass.addColorStop(.36,'#456478');glass.addColorStop(.42,'#303c47');glass.addColorStop(1,'#131c25')
     q.fillStyle=glass;q.fillRect(x,80,190,244)
     for(let j=0;j<3;j++){
      const dx=x+29+j*64,y=142+15*(j%2)
      q.fillStyle='#19222a';q.fillRect(dx,80,3,y-80)
      const glow=q.createRadialGradient(dx,y,2,dx,y,33)
      glow.addColorStop(0,'#ffd678bb');glow.addColorStop(1,'#ffa82900')
      q.fillStyle=glow;q.fillRect(dx-32,y-32,64,64)
      q.fillStyle='#dd9654';q.fillRect(dx-14,y-5,28,6)
      q.fillStyle='#fff2ad';q.fillRect(dx-8,y+1,16,4)
      q.fillStyle='#c38b5e';q.fillRect(dx-22,257,44,6)
      q.fillStyle='#875338';q.fillRect(dx-4,260,8,64)
     }
     q.fillStyle='#d8faf51a';q.beginPath();q.moveTo(x+18,80);q.lineTo(x+57,80);q.lineTo(x+167,324);q.lineTo(x+128,324);q.fill()
    }
   })
   card(g,0,2.035,rear+.064,10.37,4.068,facade)
   for(let k=0;k<4;k++){
    const x=-3.704+2.46*k
    for(let i of [-1,0,1])b(x+.962*i,1.912,rear+.105,.061,2.625,.113,night)
    for(let y of [.602,2.564,3.224])b(x,y,rear+.105,2.024,.081,.138,night)
    b(x,.506,rear+.132,2.119,.117,.29,milk)
   }
   b(0,3.699,rear+.14,3.69,.712,.116,night)
   lettering(0,3.702,rear+.208,3.594,.627,night,milk,lot.task?'PATIO CAFÉ':'CAMPBELL CAFÉ')
   for(let x of [-4.51,4.51])cyl(x,1.704,-.877,.044,3.41,night)
   lamps(-.877,3.393)
   // Tented fabric panels, each drawn on both faces with actual rib depth.
   const panel=new T.BufferGeometry()
   const points=[]
   function fabric(a,b,c){points.push(...a,...b,...c,...a,...c,...b)}
   function hem(theta,dy=0){return [sin(theta),-.309+dy,cos(theta)]}
   const left=hem(-PI/10),right=hem(PI/10),middle=[0,-.317,.974],top=[0,0,0]
   const dm=[0,-.486,.974],dl=hem(-PI/10,-.124),dr=hem(PI/10,-.124)
   fabric(top,left,middle);fabric(top,middle,right)
   fabric(left,middle,dl);fabric(dl,middle,dm)
   fabric(middle,right,dr);fabric(middle,dr,dm)
   panel.setAttribute('position',new T.Float32BufferAttribute(points,3));panel.computeVertexNormals()
   for(const side of [-1,1]){
    const x=1.278*side,z=side>0?.193:.492,h=side>0?2.68:2.514
    cyl(x,.071,z,.285,.142,night)
    cyl(x,h*.5,z,.037,h+.047,walnut)
    cyl(x,.755,z,.548,.095,walnut)
    cyl(x,.797,z,.511,.021,'#cb8d56')
    for(let i=-4;i<=4;i++)b(x+i*.109,.811,z,.007,.008,2*Math.sqrt(.51**2-(i*.109)**2),'#9e633f')
    for(let k of [-1,1]){
     const X=x+k*.716
     // Ash slats, sprung bronze frames, bent chair back.
     for(let n of [-1,1]){
      const u=z+n*.182
      rod(X-.144,0,u,X+.108,.445,u,.016,night)
      rod(X+.144,0,u,X-.108,.445,u,.016,night)
      rod(X+k*.139,.397,u,X+k*.216,.884,u,.02,night)
     }
     for(let j=-2;j<=2;j++)b(X+j*.074,.457,z,.069,.029,.405,oak)
     for(let j=0;j<3;j++)b(X+k*(.187+j*.012),.704+j*.08,z,.036,.067,.402,oak,0,0,-k*.15)
     rod(X+k*.212,.892,z-.183,X+k*.212,.892,z+.183,.02,night)
     shadow(g,X,z,.823,.74)
     // Each cover has a plate, folded napkin and water tumbler.
     const u=x+k*.29
     cyl(u,.818,z,.127,.012,'#e6d7be')
     cyl(u,.831,z,.115,.018,milk)
     b(u,.853,z,.077,.023,.149,side<0?'#193e53':red,0,.17*k)
     cyl(u,.897,z-.216,.041,.142,'#9bbdc7')
     cyl(u,.97,z-.216,.043,.009,'#d4e2eb')
    }
    b(x+.021,.917,z+.224,.126,.197,.074,night)
    b(x+.021,.917,z+.27,.105,.154,.012,milk)
    for(let k of [-1,1])b(x+.021,.922+k*.033,z+.28,.076,.01,.009,night)
    cyl(x,h-.72,z,.073,.133,steel)
    for(let i=0;i<10;i++){
     const a=i*PI/5,U=sin(a-PI/10),W=cos(a-PI/10)
     add(panel,x,h,z,1.154,1.147,1.154,i%2?milk:side<0?red:'#236962',0,a)
     rod(x,h-.733,z,x+.586*U,h-.209,z+.586*W,.011,'#b08555')
     rod(x,h-.028,z,x+1.145*U,h-.369,z+1.145*W,.015,walnut)
    }
    dot(x,h+.044,z,.071,.073,.071,gold)
    shadow(g,x,z,2.843,2.632)
    pot(side*3.252,.051,1.385)
   }
   panel.dispose()
  }else if(id===28){
   // Rental wall and return rack below a painted Ozark foothills mural.
   const mural=texture(1024,384,(q,W,H)=>{
    const sky=q.createLinearGradient(0,0,0,H)
    sky.addColorStop(0,'#1c3d56');sky.addColorStop(.63,'#4b837c');sky.addColorStop(1,'#153448')
    q.fillStyle=sky;q.fillRect(0,0,W,H)
    q.fillStyle='#f6a958';q.beginPath();q.arc(771,162,74,0,TW);q.fill()
    for(let l=0;l<3;l++){
     q.fillStyle=['#35605b','#214953','#102e3b'][l];q.beginPath();q.moveTo(0,H)
     for(let i=-20;i<W+30;i+=9)q.lineTo(i,159+58*l+25*sin(i*.018+l)+12*sin(i*.047+2*l))
     q.lineTo(W,H);q.fill()
    }
    for(let i=0;i<75;i++){
     const x=i*14.5,h=43+34*cos(i*1.27)+11*sin(3*i),y=273+23*sin(x*.035)
     q.fillStyle='#102e3b';q.beginPath();q.moveTo(x-13,y+18);q.lineTo(x,y-h);q.lineTo(x+13,y+18);q.fill()
    }
    for(let y=0;y<H;y+=16){
     q.fillStyle='#11212a2c';q.fillRect(0,y,W,1.5)
     q.fillStyle='#c7dce11f';q.fillRect(0,y+1,W,1)
    }
   })
   card(g,0,1.984,rear+.084,10.375,3.968,mural,0,true)
   b(0,2.782,rear+.173,4.421,.863,.159,night)
   lettering(0,2.787,rear+.267,4.309,.751,night,milk,'BIKE RENTALS','66px Anton,sans-serif')
   b(0,3.427,rear+.634,5.367,.124,1.223,'#ecb047')
   for(let k of [-1,1]){
    rod(k*2.295,2.913,rear+.132,k*2.295,3.41,rear+1.183,.027,night)
    pot(k*2.445,.22,1.257)
   }
   // Rounded steel staple stands with two foot bolts and a numbered tag.
   for(const x of [-1.622,-.449,1.586]){
    pipe([[x-.328,.032,.067],[x-.328,.817,.067],[x-.273,.947,.067],[x,.967,.067],[x+.273,.947,.067],[x+.328,.817,.067],[x+.328,.032,.067]],.05,steel,24)
    for(const j of [-1,1]){
     const u=x+j*.328
     cyl(u,.032,.067,.123,.064,night)
     for(let k of [-1,1])cyl(u+k*.084,.068,.067,.011,.012,steel)
    }
    b(x,.874,.069,.478,.184,.077,night)
    if(x>1)label(g,x,.871,.114,.437,.14,'RETURN',night,milk,0,true)
    shadow(g,x,.087,1.086,.437)
   }
   // Step-through frame, chain case, tyres, cranks, spokes, fenders and basket.
   const teal='#25b5ab',rubber='#161d21',leather='#9d552f'
   const z=.63,R=.351,H=.379
   for(let k of [-1,1]){
    const x=k*.635
    wheel(x,H,z,R,12)
    const arc=[]
    for(let i=0;i<=13;i++){
     const a=-.249+2.129*i/13
     arc.push([x+.416*k*sin(a),H+.416*cos(a),z])
    }
    pipe(arc,.028,teal,16)
    rod(x,H,z+.042,x+k*.354,.581,z+.042,.008,steel)
    const gamma=1.1*k-.38
    b(x+.223*cos(gamma),H+.223*sin(gamma),z+.031,.092,.041,.024,gold,0,0,gamma)
   }
   const segment=(x,y,u,v,r,c=teal,off=0)=>rod(x,y,z+off,u,v,z+off,r,c)
   segment(-.635,H,-.294,.912,.029,teal,.054)
   segment(-.635,H,-.112,.403,.028,teal,.052)
   segment(-.112,.403,-.31,.94,.039)
   segment(-.314,.928,-.356,1.082,.028,steel)
   segment(.635,H,.456,.94,.034,teal,.045)
   segment(.635,H,.456,.94,.034,teal,-.045)
   segment(.493,.852,.387,1.109,.05)
   segment(.387,1.109,.359,1.235,.023,steel)
   segment(-.12,.424,.503,.898,.042)
   pipe([[-.259,.812,z],[-.116,.678,z],[.055,.693,z],[.437,1.028,z]],.031,teal,10)
   pipe([[.307,1.203,z-.283],[.394,1.247,z],[.307,1.203,z+.283]],.021,steel,10)
   for(let k of [-1,1])cyl(.299,1.199,z+k*.251,.034,.126,leather,PI/2)
   ell(-.343,1.087,z,.178,.063,.101,leather)
   ell(-.429,1.094,z,.109,.07,.143,leather)
   b(-.389,1.043,z,.204,.031,.209,rubber)
   cyl(-.115,.424,z+.083,.123,.051,teal,PI/2)
   b(-.376,.415,z+.088,.533,.087,.041,teal,0,0,.089)
   cyl(-.115,.424,z+.122,.052,.039,steel,PI/2)
   for(let k of [-1,1]){
    segment(-.115,.424,-.115+.054*k,.424-.191*k,.016,steel,.143*k)
    b(-.115+.054*k,.424-.191*k,z+.173*k,.109,.032,.145,rubber)
    b(-.115+.054*k,.424-.191*k,z+.25*k,.074,.019,.008,gold)
   }
   segment(.401,1.028,.791,.93,.018,night)
   b(.733,.946,z,.467,.038,.357,walnut)
   for(let j=0;j<5;j++){
    const w=.461+j*.019,d=.365+j*.017
    for(let k of [-1,1]){
     b(.733,.974+j*.054,z+k*d*.5,w,.041,.012,oak)
     b(.733+k*w*.5,.974+j*.054,z,.012,.041,d,oak)
    }
   }
   for(let x of [.574,.91])for(let k of [-1,1])b(x,1.084,z+.21*k,.024,.29,.024,walnut,-.14*k)
   // Rear parcel rack, bell, headlamp and red reflector, above the fenders.
   b(-.733,.848,z,.474,.024,.269,night)
   for(let k of [-1,1])rod(-.635,H,z+.079*k,-.9,.84,z+.125*k,.012,night)
   b(-.962,.819,z,.057,.081,.166,red)
   segment(-.483,.836,-.292,.903,.012,night)
   cyl(.328,1.246,z+.181,.046,.055,steel)
   dot(.328,1.273,z+.181,.046,.026,.046,milk)
   cyl(.893,.881,z,.053,.092,night,0,0,PI/2)
   cyl(.944,.881,z,.042,.023,'#ffebb9',0,0,PI/2)
   rod(-.07,.364,z-.042,.178,.02,z-.161,.018,night)
   pipe([[-.431,.887,.068],[-.399,.924,.408],[-.283,.811,.743],[-.436,.734,.532],[-.431,.855,.067]],.021,'#ebae37',14)
   shadow(g,0,z,2.719,.964)
  }
 },Shop.fabric)
 geo.dispose();bud.dispose();torus.dispose()
}
