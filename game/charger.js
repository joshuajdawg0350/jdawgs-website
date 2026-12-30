'use strict'
let chargerFinishMaps
function chargerPaintMaps(T){
 if(chargerFinishMaps)return chargerFinishMaps
 const size=64, normal=new Uint8Array(size*size*4), roughness=new Uint8Array(size*size*4)
 let seed=2008
 for(let i=0;i<normal.length;i+=4){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  // Avoid the short repeating low bits of this generator on a 64px tile.
  const x=seed>>>24
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  const y=seed>>>24
  normal[i]=128+(x-128)*.23
  normal[i+1]=128+(y-128)*.23
  normal[i+2]=253
  normal[i+3]=255
  roughness[i]=roughness[i+1]=roughness[i+2]=63+((seed>>>16)&31)
  roughness[i+3]=255
 }
 const dataTexture=bytes=>{
  const map=new T.DataTexture(bytes,size,size,T.RGBAFormat)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.generateMipmaps=true
  map.magFilter=T.LinearFilter
  map.minFilter=T.LinearMipmapLinearFilter
  map.repeat.set(3,3)
  map.needsUpdate=true
  return map
 }
 const normalMap=dataTexture(normal), roughnessMap=dataTexture(roughness)
 return chargerFinishMaps={normalMap,roughnessMap}
}
// 2008 four-door Charger. Local front is -Z. Door graphics and window
// lettering are baked at device-independent resolution on the curved panels.
function Charger(parent,purple=false){
 const plateText=purple?'CHERYL':'J DAWGS'
 const {group,at,card,label,texture,shape,shadow}=Shop
 const root=group(parent);root.name='J Dawgs · Human Hands Charger'
 const dark='#0a0c0e',ink='#11151b',chrome='#e2e7eb',grey='#62666b',tyre='#111317'
 const sides=[-1,1],wheels=ChargerWheels(root,{rim:'#b8c3cb',edge:'#eef5fb',caliper:'#71777b',split:false})
 const base=group(root)
 shadow(root,.095,0,4.18,7.71,.034);const sunShade=shadow(root,.22,-.28,4.81,7.42,.026)
 for(const z of [-1.50,1.55])for(const j of sides)shadow(root,j*.837,z,.89,1.28,.033)
 // A lightweight, rotating reflection of the skyline and sky keeps the
 // clear coat readable without a second full scene render on mobile.
 let seed=2008
 const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const panorama=texture(1024,512,(q,w,h)=>{
   const band=q.createLinearGradient(0,0,0,h)
   for(let [a,c] of [[0,'#39739d'],[.31,'#8ab8dd'],[.453,'#f8f8ef'],[.49,'#ffe8bf'],[.51,'#686866'],[.58,'#252939'],[.69,'#91958d'],[.72,'#777d7b'],[.98,'#181c23']])band.addColorStop(a,c)
   q.fillStyle=band;q.fillRect(0,0,w,h)
   for(let k=0;k<32;k++){
    let x=rnd()*w,y=95+rnd()*125
    q.fillStyle='#fffef197'
    for(let i=0;i<11;i++){q.beginPath();q.ellipse(x+50*rnd(),y+12*rnd(),27*rnd()+8,11*rnd()+5,0,0,TW);q.fill()}
   }
   for(let x=-10;x<w;){
    const width=12+rnd()*45,y=183+rnd()*75
    if(rnd()<.67){
     q.fillStyle=rnd()<.6?'#34353c':'#6c5953';q.fillRect(x,y,width,286-y)
     q.fillStyle='#cbbeb1';q.fillRect(x,y,width,3)
     for(let j=y+9;j<256;j+=13)for(let i=x+2;i<x+width-5;i+=8){
      q.fillStyle=rnd()<.5?'#969ea2':'#23242b';q.fillRect(i,j,5,8)
     }
    }else for(let i=0;i<130;i++){
     q.fillStyle=i%3?'#253736':'#51614c'
     q.beginPath();q.arc(x+width*rnd(),y+(275-y)*rnd(),2+rnd()*8,0,TW);q.fill()
    }
    x+=width
   }
   for(let j=0;j<12;j++){
    q.fillStyle='#f2ede3';q.fillRect(j*97,288,53,3)
   }
 })
 panorama.wrapS=T.RepeatWrapping
 function finish(glass=false){
  const maps=glass?{}:chargerPaintMaps(T)
  const mat=new T.MeshPhysicalMaterial({
   color:glass?'#172531':purple?'#7224a9':'#0e1217',
   metalness:glass?0:.44,roughness:glass?.16:.86,
   clearcoat:glass?.9:1,clearcoatRoughness:glass?.035:.045,
   envMapIntensity:glass?.7:1.05,
   ...maps,normalScale:new T.Vector2(.13,.13),
   side:T.DoubleSide,transparent:glass,opacity:glass?.705:1,depthWrite:!glass,map:panorama
  })
  mat.customProgramCacheKey=()=>glass?'tinted-auto':'carbon-clearcoat-90'
  mat.onBeforeCompile=sh=>{
   sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>','')
    .replace('#include <opaque_fragment>',`
     vec3 eyeDir=-normalize(vViewPosition);
     // The flake lies under the lacquer, so the mirror uses the smooth panel.
     vec3 mirrorDir=inverseTransformDirection(reflect(eyeDir,nonPerturbedNormal),viewMatrix);
     float grazing=pow(clamp(1.0-abs(dot(eyeDir,nonPerturbedNormal)),0.,1.),5.0);
     vec2 lookup=vec2(atan(mirrorDir.z,mirrorDir.x)/6.2831853+.5,.5+asin(clamp(mirrorDir.y,-1.,1.))/3.14159265);
     vec3 imageColor=texture2D(map,lookup,${glass?'0.4':'0.7'}).rgb;
     // Lacquer reflects four per cent head-on and nearly all light at the
     // edge. What it reflects never reaches the flake underneath.
     float lacquer=${glass?'.10':'.045'}+.62*grazing;
     outgoingLight=outgoingLight*(1.-.55*lacquer)+imageColor*imageColor*lacquer*${glass?'1.35':'1.5'};
     #include <opaque_fragment>
    `)
  }
  return mat
 }
 const paint=finish(),glass=finish(true)
 function shell(mat,name){
  const verts=[],tri=[],uv=[]
  function panel(rows,cols,fn){
   let id=verts.length/3
   for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
    verts.push(...fn(j/cols,i/rows,i,j));uv.push(j/cols,i/rows)
    if(j&&i){let a=id+i*(cols+1)+j;tri.push(a-cols-2,a-cols-1,a,a-cols-2,a,a-1)}
   }
  }
  function bake(){
   let geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(verts,3))
   geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   geo.setIndex(tri);geo.computeVertexNormals()
   const body=new T.Mesh(geo,mat)
   body.name=name;body.receiveShadow=true;base.add(body)
  }
  return {panel,bake}
 }
 const body=shell(paint,purple?'Purple clear coat':'Black clear coat'),windows=shell(glass,'Tinted glass')
 function profile(points,z){
  let i=1;while(i<points.length-1&&z>points[i][0])i++
  const a=points[i-1],b=points[i]
  // Shape-preserving cubic sections: continuous reflections at the
  // fenders and haunches without overshooting the wheel openings.
  const span=b[0]-a[0],t=sat((z-a[0])/span)
  const slope=(p,q)=>(q[1]-p[1])/(q[0]-p[0])
  const d=slope(a,b),tangent=k=>k*d>0?2*k*d/(k+d):0
  const m=i>1?tangent(slope(points[i-2],a)):d
  const n=i+1<points.length?tangent(slope(b,points[i+1])):d
  return mix(a[1],b[1],t)+span*t*(1-t)*((1-t)*(m-d)+t*(d-n))
 }
 const belt=z=>profile([[-2.50,.75],[-2.37,.824],[-2,.879],[-1.52,.917],[-1.12,.936],[-.7,.924],[.41,.964],[.94,1.014],[1.36,1.069],[1.82,1.067],[2.38,1.032],[2.51,.985]],z)
 const width=z=>profile([[-2.5,.748],[-2.41,.842],[-2.24,.928],[-1.75,.976],[-1.45,.982],[-.95,.945],[-.64,.934],[.44,.938],[.99,.962],[1.42,.985],[1.85,.978],[2.17,.955],[2.39,.901],[2.51,.781]],z)
 const arch=z=>Math.min(Math.abs(z+1.5),Math.abs(z-1.55))
 const sill=z=>{
  const r=arch(z)
  return r<.438?.363+Math.sqrt(.438*.438-r*r):mix(.363,.159,sat((r-.438)/.052))
 }
 const flank=(z,y)=>width(z)-.032*(1-sat((y-.174)/.46))+.011*Math.exp(-((y-.782)**2)*103)
 const nose=(x,z)=>belt(z)+.025+.041*(1-x*x)+.022*Math.exp(-((Math.abs(x)-.72)**2)*150)
 const roof=(z,u)=>1.452-.031*u*u-.061*((z-.25)**2)-.018*u**14-.012*Math.min(1,Math.abs(z-.302)/.577)**8
 const seam='#08090c'
 for(const j of sides){
  body.panel(224,8,(u,v)=>{
   const z=-2.50+v*5.01,y=mix(sill(z),belt(z)-.056,u)
   return [j*flank(z,y),y,z]
  })
  // Match the flank point for point and tuck the inner lip under the hood and
  // deck, so no daylight shows through the seams between pressings.
  body.panel(224,8,(u,v)=>{
   const z=-2.50+v*5.01,y=belt(z),a=u*PI*.53
   return [j*mix(flank(z,y-.056),width(z)-.118,1-cos(a)),y-.056+.081*sin(a),z]
  })
  for(const z0 of [-1.5,1.55]){
   body.panel(40,3,(u,v)=>{
    const a=PI*v,r=.437+.034*u,z=z0+r*cos(a),y=.363+r*sin(a)
    return [j*(flank(z,y)+.017*(1-u)),y,z]
   })
  }
 }
 // Hood, rear shelf and the radiused belt around the light housings.
 body.panel(30,32,(u,v)=>{
  const x=2*u-1,z=mix(-2.50,-.817,v)
  return [x*(width(z)-.118),nose(x,z),z]
 })
 body.panel(16,28,(u,v)=>{
  const x=2*u-1,z=mix(1.487,2.51,v)
  return [x*(width(z)-.118),belt(z)+.025+.027*(1-x*x),z]
 })
 // Roll the bumper into the exact hood, deck and shoulder profiles.
 // Cluster sections at the lip and bottom return for shallow highlights.
 for(const j of sides)body.panel(22,44,(u,v)=>{
  const z=j<0?-2.50:2.51,w=width(z),h=belt(z)
  const x=u*2-1,q=Math.abs(x)*22,side=Math.sign(x)
  const t=Math.min(1,q/16),angle=Math.max(0,q-16)*PI/12
  const top=q<=16?(j<0?nose(t,z):h+.025+.027*(1-t*t)):h-.056+.081*cos(angle)
  const f=.5-.5*cos(v*PI),y=mix(.159,top,f)
  const shoulder=mix(flank(z,y),flank(z,h-.056),f**5)
  const radius=(w-.118)*t+(shoulder-w+.118)*sin(angle)
  const roll=(1-(radius/shoulder)**4)*(.051+.01*sin(f*PI)+.009*Math.exp(-((y-.33)**2)*170))
  return [side*radius,y,z+j*roll*Math.sqrt(Math.max(0,1-(2*f-1)**12))]
 })
 const roofW=z=>.704-.031*((z-.19)**2)
 body.panel(24,30,(u,v)=>{
   const z=mix(-.275,.879,v),x=2*u-1
   return [x*roofW(z),roof(z,x),z]
 })
 const glassPoint=(j,u,v)=>{
   const x=2*u-1,z=mix(j<0?-.862:1.628,j<0?-.275:.879,v)
   const y=mix(j<0?.966:1.098,roof(z,x),v)
   return [x*mix(.818,roofW(z),v),y+sin(v*PI)*.012,z+j*(1-x*x)*(.036*(1-v)+.012*sin(PI*v))]
 }
 const lower=z=>belt(z)+.025
 const sideGlass=(j,u,v)=>{
   const z=mix(mix(-.862,-.275,v),mix(1.564,.879,v),u)
   return [j*(mix(width(z)-.118,roofW(z),v)+.025*sin(v*PI)),mix(lower(z),roof(z,1),v),z]
 }
 for(const j of sides){
  windows.panel(12,24,(u,v)=>glassPoint(j,u,v))
  windows.panel(10,22,(u,v)=>sideGlass(j,u,v))
  body.panel(12,4,(u,v)=>{
   const a=sideGlass(j,.95+.05*u,v),b=glassPoint(1,(j+1)/2,v)
   return [mix(a[0],b[0],u)+j*.035*sin(PI*u),mix(a[1],b[1],u),mix(a[2],b[2],u)]
  })
  // Convex painted A-pillar bridging the windscreen and door seals.
  body.panel(16,8,(u,v)=>{
    const a=glassPoint(-1,j<0?.044:.956,v),b=sideGlass(j,.042,v)
    const bulge=sin(PI*u)
    return [mix(a[0],b[0],u)+j*.065*bulge,mix(a[1],b[1],u)+.025*bulge,mix(a[2],b[2],u)-.057*bulge]
  })
  // Rolled drip rail follows the roof crown into the door opening.
  body.panel(24,8,(u,v)=>{
    const z=mix(-.275,.879,v),a=u*PI*.5
    return [j*(roofW(z)-.052+.084*sin(a)),roof(z,.926)+.002-.066*(1-cos(a)),z]
  })
  // Rising rear-quarter haunch and thick C pillar.
  body.panel(10,10,(u,v)=>{
    const a=sideGlass(j,1,v),z=mix(a[2]-.122,1.76-.28*v,u)
    return [j*mix(Math.abs(a[0])+.012,width(z)-.077,u),mix(a[1],lower(z)-.013,u),z]
  })
 }
 const scoop=(u,v)=>{
   const x=u*2-1,z=-1.995+v*.695
   return [x*(.269-.02*v),nose(0,z)+(.104-.037*x*x)*(1-v**2)+.002,z]
 }
 body.panel(14,16,scoop)
 for(let j of sides)body.panel(13,2,(u,v)=>{
   let [x,y,z]=scoop(j<0?0:1,v)
   return [x+j*.032*u,mix(y,nose(.35,z)-.003,u),z]
 })
 for(const j of sides){
  // Give the outer mirrors a thin polished shell.
  body.panel(14,20,(u,v)=>[j*(1.028+.146*sin(PI*v)*cos(TW*u)),1.047+.079*cos(v*PI),-.679+.096*sin(PI*v)*sin(TW*u)])
 }
 body.bake();windows.bake()
 const trimMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.32,metalness:.18})
 function curve(fn,n=12){return Array.from({length:n+1},(_,i)=>fn(i/n))}
 shape(base,({box,cyl,ell,pipe})=>{
   box(0,.23,0,1.59,.17,4.72,tyre)
   box(0,.509,0,1.406,.549,4.52,ink)
   box(0,.721,1.723,1.521,.45,1.41,ink)
   box(0,.65,-1.58,1.451,.324,1.4,ink)
   box(0,.817,-.744,1.578,.209,.27,tyre)
   box(0,.995,1.412,1.542,.123,.415,ink,.092)
   // Raised sliding glass panel and its black sunroof gasket.
   box(0,1.458,.07,1.074,.026,.642,seam)
   box(0,1.491,.078,1.045,.019,.613,'#344553',-.096)
   box(0,1.525,.382,1.039,.025,.023,ink)
   box(0,1.29,-.472,.245,.064,.042,tyre)
   cyl(0,1.359,-.476,.014,.104,tyre)
   for(const j of sides){
    const rail=curve(u=>sideGlass(j,u,1),16)
    pipe(rail,.016,ink,18)
    pipe(curve(v=>sideGlass(j,0,v)),.022,ink,10)
    pipe(curve(v=>sideGlass(j,.49,v)),.042,ink,8)
    pipe(curve(v=>sideGlass(j,.886,v)),.023,ink,8)
    pipe(curve(v=>sideGlass(j,.943,v)),.047,ink,8)
    pipe(curve(u=>sideGlass(j,u,0)),.014,grey,20)
    for(const v of [0,1])pipe(curve(u=>glassPoint(j,u,v)),.027,ink,16)
    for(const s of [-1,1])pipe(curve(v=>glassPoint(j,s<0?0:1,v)),j<0?.018:.036,ink,13)
    pipe(curve(t=>{const z=mix(-2.431,-.87,t);return [j*(width(z)-.263),nose(.816,z)+.002,z]}),.005,tyre,17)
    pipe(curve(t=>{const z=mix(-1.005,1.05,t);return [j*flank(z,.229),.229,z]}),.013,grey,19)
    for(const z0 of [-1.50,1.55]){
     pipe(curve(u=>{const z=z0+.428*cos(u*PI);return [j*(width(z)-.042),.357+.424*sin(u*PI),z]},24),.047,seam,25)
    }
    for(let z of [-.886,.316,1.368]){
     pipe(curve(u=>{const y=mix(sill(z),belt(z)-.042,u);return [j*(flank(z,y)+.003),y,z]}),.0045,seam,11)
    }
    for(const z of [.145,1.14]){
     const h=belt(z)-.134
     ell(j*flank(z,h),h,z,.022,.047,.104,seam)
     box(j*(flank(z,h)+.019),h+.011,z,.023,.031,.149,'#4e565d')
     box(j*(flank(z,h)+.031),h+.026,z,.006,.005,.128,chrome)
    }
    // The body shell already includes both paint-matched mirror housings.
    box(j*.904,1.004,-.67,.219,.052,.095,ink)
    ell(j*1.028,1.045,-.597,.126,.059,.023,'#435869')
    box(j*.407,.441,.038,.657,.173,.623,tyre)
    box(j*.407,.822,.328,.648,.705,.143,'#202429',.145)
    ell(j*.407,1.203,.37,.194,.134,.086,'#151c20')
    box(j*.389,.736,1.11,.616,.521,.181,tyre,.183)
    ell(j*.389,1.067,1.167,.184,.146,.107,tyre)
    // Wing, fascia, exhaust tips.
    box(j*.521,1.122,2.288,.122,.11,.195,ink,-.166)
    cyl(j*.668,.242,2.524,.091,.146,chrome,PI/2)
    cyl(j*.668,.242,2.599,.074,.014,dark,PI/2)
   }
   for(let k=-1;k<=1;k++){
    pipe(curve(t=>{const x=2*t-1;return [x*.807,1.188-.05*x*x+k*.008,2.359+k*.059-x*x*.063]},22),.039,ink,24)
   }
   pipe(curve(t=>[-.408+.182*cos(TW*t),.917+.167*sin(TW*t),-.585-.067*sin(TW*t)],28),.018,tyre,27)
   box(-.408,.917,-.598,.188,.109,.062,ink)
 },trimMat)
 // Window banner conforms to the rear glass. Shrink the side decal
 // into a gradient so the clearcoat remains visible around the edge.
 function graphic(name,map,fn,clear=false,radiance=1){
  const mat=new T.MeshBasicMaterial({map,transparent:clear,depthWrite:!clear,side:T.DoubleSide,alphaTest:.035})
  mat.color.setScalar(radiance)
  const g=shell(mat,name)
  g.panel(8,32,fn);g.bake()
 }
 function lettering(q,s,x,y,w,h,c='#ffffff'){
  q.fillStyle=c;q.textAlign='center';q.textBaseline='middle'
  q.font='800 '+h+'px Manrope, sans-serif';q.fillText(s,x,y,w)
 }
 const strip=texture(1536,192,(q,w,h)=>{
  q.fillStyle=dark;q.fillRect(0,0,w,h)
  q.fillStyle=purple?'#bc73ee':'#c8d3d9';for(const y of [8,h-12])q.fillRect(0,y,w,4)
  lettering(q,purple?'CHERYL  •  SRT8':'J-DAWGS INDUSTRIES',w/2,98,w*.91,135,purple?'#ebd3ff':'#fff')
 })
 graphic(purple?'Cheryl · rear glass':'J-Dawgs Industries · rear glass',strip,(u,v)=>{
  const p=glassPoint(1,.031+.938*u,.625+.3*v)
  return [p[0],p[1]+.009,p[2]+.004]
 })
 function drawEmblem(q,w,h){
  q.clearRect(0,0,w,h)
  if(emblem?.naturalWidth){
   q.drawImage(emblem,334,-23,868,466)
   const grad=q.createRadialGradient(w*.5,205,112,w*.5,205,438)
   grad.addColorStop(0,'#000');grad.addColorStop(.66,'#000');grad.addColorStop(1,'#0000')
   q.fillStyle=grad;q.globalCompositeOperation='destination-in';q.fillRect(0,0,w,h)
   q.globalCompositeOperation='source-over'
  }
  q.shadowColor=dark;q.shadowBlur=12
  lettering(q,'HUMAN HANDS',w/2,442,1308,163)
  q.shadowBlur=0
 }
 const logo=texture(1536,552,drawEmblem)
 if(emblem&&!emblem.naturalWidth)emblem.addEventListener?.('load',()=>{drawEmblem(logo.image.getContext('2d'),1536,552);logo.needsUpdate=true},{once:true})
 for(const j of sides){
  graphic('Human Hands · door',logo,(u,v)=>{
   let z=.082-j*(u-.5)*1.414,y=.273+v*.5
   return [j*(flank(z,y)+.006),y,z]
  },true)
  label(base,j*(flank(-.928,.678)+.006),.678,-.928,.107,.077,'DUB',ink,chrome,j*PI/2,true)
 }
 // Recessed honeycomb grilles, polished split crosspiece and a
 // raised intake on the hood.
 const mesh=texture(768,220,(q,w,h)=>{
   q.fillStyle='#07090b';q.fillRect(0,0,w,h);q.lineWidth=2.5
   for(let i=-1;i<18;i++)for(let j=0;j<47;j++){
    q.beginPath()
    for(let k=0;k<=6;k++){
     const t=PI/3*k+PI*.5
     q.lineTo(j*17.32+(i%2)*8.66+10*cos(t),i*15+10*sin(t))
    }
    q.strokeStyle='#51555b';q.stroke()
   }
 })
 card(base,0,.589,-2.565,.784,.259,mesh,PI,true)
 card(base,0,.236,-2.570,.829,.086,mesh,PI,true)
 graphic('Hood air intake',mesh,(u,v)=>{
  const [x,y,z]=scoop(.034+.932*u,0)
  return [x,mix(nose(x/.82,z)+.003,y-.009,v),z-.003]
 })
 shape(base,({box,ell,pipe,cyl})=>{
  box(0,.589,-2.546,.862,.295,.035,seam)
  box(0,.597,-2.59,.067,.268,.044,chrome)
  box(0,.581,-2.587,.805,.034,.046,chrome)
  box(0,.57,-2.613,.058,.055,.014,grey)
  box(0,.575,-2.624,.038,.031,.011,tyre)
  for(const j of sides){
   pipe([[-.389,.591+j*.127,-2.57],[-.17,.591+j*.131,-2.571],[.17,.591+j*.131,-2.571],[.389,.591+j*.127,-2.57]],.009,chrome,9)
   box(j*.395,.586,-2.57,.012,.255,.023,grey)
   cyl(j*.636,.298,-2.502,.094,.066,ink,PI/2)
   cyl(j*.636,.298,-2.536,.069,.024,grey,PI/2)
   ell(j*.636,.298,-2.557,.056,.056,.017,'#fff3ce')
   pipe([[j*.12,.178,-2.538],[j*.608,.178,-2.528],[j*.828,.189,-2.391],[j*.888,.21,-2.226]],.024,seam,10)
   box(j*.933,.511,2.248,.013,.037,.125,'#c62e24',0,j*.226)
  }
  box(0,.5,2.575,1.076,.034,.036,ink)
  box(0,.882,2.568,.616,.023,.022,chrome)
 },trimMat)
 // Flush compound lenses wrap over the corners of the fenders.
 // Each reflector has its own faceted silver bowl, projector and glass.
 const lamps=texture(840,408,(q,w,h)=>{
  const fade=q.createLinearGradient(0,0,0,h)
  for(const [p,c] of [[0,'#080c12'],[.21,'#293340'],[.23,'#202934'],[.34,'#101621'],[.85,'#2e3339'],[1,'#0d1116']])fade.addColorStop(p,c)
  q.fillStyle=fade;q.fillRect(0,0,w,h)
  for(let x of [184,489]){
   const y=190
   function disc(r,c){
    q.beginPath();q.arc(x,y,r,0,TW);q.fillStyle=c;q.fill()
   }
   disc(151,'#0a0f13');disc(144,'#828583');disc(137,'#394755')
   for(let i=0;i<72;i++){
    const a=i/72*TW
    q.beginPath();q.moveTo(x,y);q.arc(x,y,133,a,a+TW/72+.01)
    let v=.56+.3*sin(a+.2)+.133*sin(i*PI*.974)
    q.fillStyle='rgb('+Math.round(243*v)+','+Math.round(250*v)+','+Math.round(250*v+5)+')';q.fill()
   }
   const beam=q.createRadialGradient(x-22,y-27,3,x,y,108)
   for(const [t,c] of [[0,'#fffcf0'],[.27,'#ffefd0'],[.6,'#ffe2ac'],[.84,'#f5c779'],[1,'#ffc96d19']])beam.addColorStop(t,c)
   disc(114,beam)
   q.lineWidth=7;q.strokeStyle='#fbf8e5ba';q.beginPath();q.arc(x,y,123,3.7,5.7);q.stroke()
  }
  q.fillStyle='#070a0f';q.fillRect(650,0,190,h)
  q.fillStyle='#a54b12';q.fillRect(662,20,139,351)
  for(let x=674;x<800;x+=9){
   q.fillStyle='#ffb748';q.fillRect(x,27,4,334)
  }
  q.fillStyle='#e4f2ff5e';q.fillRect(656,20,6,354)
  for(let j=0;j<3;j++){q.fillStyle='#bbced26a';q.fillRect(14,356+j*9,622,3)}
  q.fillStyle='#ddeaff38';q.beginPath();q.moveTo(0,20);q.lineTo(w,0);q.lineTo(w,112);q.lineTo(180,75);q.fill()
 })
 const tail=texture(768,384,(q,w,h)=>{
  const tone=q.createLinearGradient(0,0,0,h)
  for(let [t,c] of [[0,'#5b0e11'],[.1,'#c32931'],[.2,'#f44846'],[.4,'#b90c1e'],[.5,'#600010'],[.66,'#c51222'],[.83,'#eb2e28'],[1,'#6c0006']])tone.addColorStop(t,c)
  q.fillStyle=tone;q.fillRect(0,0,w,h)
  q.fillStyle='#64151d';q.fillRect(24,125,216,151);q.fillStyle='#c9c9bd';q.fillRect(32,135,200,130)
  for(let x=7;x<w;x+=11){q.fillStyle='#fff8df32';q.fillRect(x,18,3,h-36)}
  for(let y=10;y<h;y+=12){q.fillStyle='#13030532';q.fillRect(12,y,w-24,3)}
  q.strokeStyle='#46030a';q.lineWidth=18;q.strokeRect(4,4,w-8,h-8)
  q.fillStyle='#ffffff3b';q.fillRect(11,17,w-22,11)
 })
 const indicate=signalLights(base,[
   [.697,.786,2.56,.154,.073,.034,.18],
   [.726,.609,-2.557,.137,.057,.031,-.21]
 ])
 const brake=luminous(new T.MeshBasicMaterial({map:tail,side:T.DoubleSide}),2.2,.75,1.5)
 for(const j of sides){
  const front=(u,v)=>{
   let x=.408+.426*u+.011*(1-v)-.018*((v-.5)**2)
   let z=-2.569+.05*u+.058*u**6
   return [j*x,.493+.014*u+(.221-.023*u)*v+.025*u*v,z-.008*sin(PI*v)]
  }
  const rear=(u,v)=>{
   const x=.377+.492*u+.031*(1-v)
   const z=2.582-.047*u-.083*u**5
   return [j*x,.671+.028*u+v*(.223+.021*u),z+.006*sin(PI*v)]
  }
  graphic('Projector headlights',lamps,front,false,1.84)
  const lens=shell(brake,'Rear lamps')
  lens.panel(9,26,rear);lens.bake()
  const gasket=shell(paint,'Lamp surrounds')
  for(const fn of [front,rear]){
   const dir=fn===front?1:-1
   for(let edge of [0,1]){
    gasket.panel(3,21,(u,v)=>{
     const [x,y,z]=fn(u,edge)
     return [x-j*.018*v*u,y+v*(edge?.034:-.034),z+dir*.097*v]
    })
    gasket.panel(3,9,(u,v)=>{
     const [x,y,z]=fn(edge,u)
     return [x+j*v*(edge?.036:-.024),y,z+dir*.111*v]
    })
   }
  }
  gasket.bake()
  shape(base,({pipe})=>{
   for(const fn of [front,rear])for(const edge of [0,1]){
    pipe(curve(u=>fn(u,edge),20),.009,ink,20)
    pipe(curve(v=>fn(edge,v),8),.009,ink,8)
   }
  },trimMat)
 }
 label(base,0,.808,2.569,.403,.053,'D O D G E',ink,chrome,0,true)
 label(base,-.576,.969,2.562,.239,.052,'CHARGER',ink,chrome,0,true)
 const plate=texture(768,280,(q,w,h)=>{
   q.fillStyle='#0e1214';q.fillRect(0,0,w,h);q.strokeStyle='#c8d1d6';q.lineWidth=7;q.strokeRect(10,10,w-20,h-20)
   lettering(q,plateText,w/2,h/2+6,w*.87,211,'#fcf9f2')
   for(let x of [61,w-61])for(let y of [36,h-36]){
    q.fillStyle='#aaaeb3';q.beginPath();q.arc(x,y,9,0,TW);q.fill()
   }
 })
 for(let j of sides){
  const z=j<0?-2.593:2.585,y=j<0?.382:.651
  shape(base,({box})=>box(0,y,z,.494,.191,.035,ink),trimMat)
  card(base,0,y,z+j*.019,.467,.17,plate,j<0?PI:0,true).name=plateText
 }
 const pilot=Actor(base,-1)
 pilot.root.position.set(-.405,-.045,.04);pilot.root.rotation.y=PI;pilot.root.scale.setScalar(.866)
 pilot.shadow.visible=false;pilot.pose(.01,0,'sit',1);pilot.root.visible=false
 let previousSpeed=0,lastHeading=null,steering=0,roadWheel=0
 function driver(on){pilot.root.visible=on}
 function place(p,a,open,load,v=0,dt=0){
  root.position.set(p.x,.04+(p.lift||0),p.z);root.rotation.set(0,a,0)
  placeSunShade(sunShade,a,1.42,parent)
  if(p.wheelAngle!==undefined)v=p.v
  const delta=Math.min(.065,dt),turn=lastHeading==null?0:angleDiff(lastHeading,a)
  const bend=p.wheelAngle??Math.atan(3.05*turn/Math.max(dt,.004)/Math.max(1.4,Math.abs(v)))
  roadWheel=mix(roadWheel,sat(bend,-.63,.63),1-Math.exp(-delta*12))
  steering=sat(roadWheel*1.3,-.52,.52)
  lastHeading=a;wheels(v,dt,roadWheel)
  brake.color.setScalar((p.braking??v<previousSpeed-.003)?1.9:.79)
  if(pilot.root.visible&&dt){
   pilot.pose(delta,0,'sit',1)
   pilot.head.rotation.y+=steering*.59
   pilot.head.rotation.x+=sat((previousSpeed-v)*.016,-.028,.046)
   for(const j of sides){
    const t=.32-j*steering
    pilot.reach(j,base,-.408-j*.179*cos(t),.917+.167*sin(t),-.585-.067*sin(t))
   }
  }
  previousSpeed=v
 }
 return {root,driver,place,indicate,purple,charger:true}
}

// Angles around the car, height, distance, framing width, aim height,
// and focus shift along the body. Travel on an arc so the lens never
// passes through the car when moving from the grille to the back glass.
const chargerViews=[
 ['North Main · Station 2',.80,1.46,6.7,6.46,1.082,.48],
 ['J DAWGS',.25,1.04,5.82,4.75,.891,.35],
 ['Human Hands',1.63,1.32,6.53,6.61,.981,.11],
 ['J-Dawgs Industries',3.22,2.06,6.51,4.87,.813,-.38],
 ['Charger SRT8',2.237,1.29,6.58,6.05,.924,-.3],
 ['Station 2 · the tower',.734,2.33,7.72,8.41,1.45,.23]
]
function chargerLens(cam,a,b,w,pan,tilt){
 const get=k=>mix(a[k],b[k],w)
 const angle=get(1)+pan,rad=get(3),x=-396.87,z=-2186.91
 const focus=get(6),h=get(2),y=get(5)
 cam.position.set(x+sin(angle)*rad,h,z+cos(angle)*rad)
 const vfov=2*Math.atan(get(4)/(2*rad*cam.aspect))
 cam.fov=Math.max(32,Math.min(111,vfov*180/PI));cam.near=.11
 cam.lookAt(x+.109*focus,y,z+.994*focus);cam.rotateX(tilt);cam.updateProjectionMatrix()
}

// Parked widebody coupe. Sections run nose to tail along local +Z.
function employeeDemon(parent){
 const root=Shop.group(parent),purple='#8b36cd',black='#12101a',glass='#203042'
 root.name='Purple Challenger Demon · Cheryl'
 ChargerWheels(root,{front:-1.48,rear:1.47,track:.886,width:.315,radius:.37,rimRadius:.23,rim:'#282936',edge:'#6b6b7a',caliper:'#db2739'})()
 Shop.shadow(root,0,0,3.42,6.48,.018)
 function skin(rows,color,metalness=.34){
   const verts=[],index=[]
   for(const [z,w,base,top,taper] of rows){
     const n=verts.length/3
     for(const [u,v] of [[-1,0],[-.998,.32],[-taper,.89],[-taper*.94,.992],[0,1],[taper*.94,.992],[taper,.89],[.998,.32],[1,0]]){
       verts.push(w*u,mix(base,top,v),z)
     }
     if(n)for(let i=n;i<n+8;i++)index.push(i-9,i,i+1,i-9,i+1,i-8)
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(verts,3))
   g.setIndex(index);g.computeVertexNormals()
   const m=new T.Mesh(g,new T.MeshStandardMaterial({color,metalness,roughness:.25,side:T.DoubleSide}))
   root.add(m);m.castShadow=m.receiveShadow=true
 }
 skin([[-2.51,.84,.15,.83,.98],[-2.34,.967,.14,.88,.95],[-1.48,.977,.15,.937,.94],[-.76,.96,.14,.969,.94],[.6,.96,.14,.99,.96],[1.47,.992,.18,1.049,.96],[2.27,.949,.24,1.01,.97],[2.49,.85,.23,.97,.98]],purple)
 skin([[-.875,.846,.902,.94,.98],[-.207,.84,.915,1.385,.834],[.04,.85,.936,1.422,.84],[.895,.85,.975,1.4,.846],[1.73,.85,.989,1.029,.95]],glass,.15)
 skin([[-.235,.719,1.325,1.394,.95],[.08,.74,1.383,1.454,.95],[.882,.738,1.369,1.429,.96],[1.733,.827,1.008,1.051,.968]],purple)
 const plate=Shop.texture(512,192,q=>{
   q.fillStyle='#181422';q.fillRect(0,0,512,192)
   q.lineWidth=6;q.strokeStyle='#e5dafc';q.strokeRect(6,6,500,180)
   q.fillStyle='#fff';q.font='bold 128px Manrope, sans-serif'
   q.textAlign='center';q.textBaseline='middle';q.fillText('CHERYL',256,99,457)
 })
 for(const j of [-1,1]){
   const tag=Shop.card(root,0,.357,j<0?-2.568:2.54,.423,.158,plate,j<0?PI:0,true)
   tag.name='CHERYL '+(j<0?'front':'rear')
 }
 Shop.shape(root,({box,cyl,pipe,ell})=>{
   box(0,.48,-2.486,1.79,.631,.091,purple)
   box(0,.667,-2.538,1.71,.244,.023,black)
   box(0,.336,-2.537,1.55,.169,.039,black)
   box(0,.153,-2.474,1.934,.065,.281,black)
   for(let k=-2;k<=2;k++)box(0,.67+k*.038,-2.551,.91,.007,.011,'#383640')
   box(0,.904,-1.714,.91,.118,1.032,black,-.062)
   box(0,.981,-1.684,.733,.095,.893,black,.07)
   box(0,1.002,-2.136,.639,.069,.022,'#020208')
   box(0,.602,2.455,1.794,.692,.12,purple)
   box(0,.797,2.521,1.687,.216,.045,black)
   box(0,1.048,2.356,1.817,.092,.26,black,-.19)
   for(const j of [-1,1]){
     for(const x of [.546,.744]){
       for(const [z,r,c] of [[-2.553,.098,'#35313f'],[-2.564,.085,'#fff7cb'],[-2.574,.065,'#171823'],[-2.583,.033,'#91bada']])cyl(x*j,.672,z,r,.014,c,PI/2)
     }
     for(const y of [.748,.854])box(.493*j,y,2.548,.607,.025,.013,'#ff3636')
     for(const x of [.199,.785])box(x*j,.801,2.548,.024,.126,.014,'#ff3636')
     box(.74*j,.273,2.526,.245,.087,.046,'#565463')
     box(.965*j,.177,0,.096,.107,2.18,black)
     for(const z of [-1.48,1.47]){
       const arc=Array.from({length:23},(_,i)=>[1.003*j,.375+.419*sin(i*PI/22),z+.448*cos(i*PI/22)])
       pipe(arc,.065,purple)
     }
     // A single long door and a fixed rear quarter window on each side.
     box(.968*j,.813,.616,.035,.035,.194,black)
     box(.967*j,.533,.782,.009,.602,.012,'#491868')
     box(.828*j,1.154,.796,.072,.48,.085,black,0,0,j*.242)
     pipe([[.851*j,.968,-.835],[.718*j,1.389,-.198]],.037,purple)
     pipe([[.736*j,1.385,.837],[.85*j,1.012,1.39]],.093,purple)
     ell(.959*j,1.019,-.548,.132,.063,.089,purple)
   }
 },Shop.paint)
 return root
}
