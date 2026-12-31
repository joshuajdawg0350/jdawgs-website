'use strict'
// Human Hands service fleet. The driver, hinges and loading floor use
// the same measurements as the worksite so hands meet the moving props.
function Van(parent,skin){
 const {shape,group,label,shadow,card,texture,at}=Shop
 const van=group(parent),door=group(van,-1.036,0,-1.61),wheels=[]
 const sides=[-1,1],body=['#24292c','#eeeee8','#135345','#782838','#f3f3eb','#16191e','#74152a'][skin]||'#24292c'
 const field=skin===4,city=skin===5,trades=skin===6,edition=field||city||trades
 const rise=field?.169:trades?.399:0,roof=2.463+rise
 const rocker=field?'#104c3b':body,accent=field?'#d0d4c6':city?'#bfc5ce':trades?'#efdec5':'#96d1b6'
 const tint=field?'#082d24':city?'#1d2026':trades?'#390d1c':'#10191a'
 const wheelSize=field?.89:city?.865:trades?.94:1,axle=.47*wheelSize
 const dark='#14191b',rubber='#242728',shadowed='#0c1011',steel='#778081',bright='#c8cecd',forest='#164c42',mint='#96d1b6',white='#f0f4ef'
 van.name='Human Hands • '+(field?'Field':city?'City':trades?'Trades':'Service')+' van'
 // One upload feeds both sides of the City Runner. The media loop owns
 // redraw timing. Keep printed graphics when the program is unavailable.
 const feed=city&&typeof vanScreenCanvas==='function'?vanScreenCanvas():null
 const ledMap=feed?new T.CanvasTexture(feed):null
 // Reuse the cover's blurred street lighting for the reflection. Upload
 // once per van, without capturing the scene again on every frame.
 const streetImage=feed&&typeof vanScreenReflection==='function'?vanScreenReflection():null
 const streetMap=streetImage?new T.CanvasTexture(streetImage):null
 if(streetMap){
  streetMap.colorSpace=T.SRGBColorSpace
  ledMap.addEventListener('dispose',()=>streetMap.dispose())
 }
 const screenY=1.675,screenZ=1.094,screenW=2.52,screenH=.98 // 18:7 active area
 if(ledMap){
  ledMap.colorSpace=T.SRGBColorSpace
  ledMap.minFilter=ledMap.magFilter=T.LinearFilter
  ledMap.generateMipmaps=false
 }
 // Match the fleet's clearcoat finish and preserve the original mean roughness.
 const paintMaps=typeof chargerPaintMaps==='function'?chargerPaintMaps(T):null
 const paint=new T.MeshPhysicalMaterial({
  ...paintMaps,normalScale:new T.Vector2(.12,.12),
  vertexColors:true,roughness:(city?.198:.26)/(paintMaps?78.5/255:1),metalness:city?.37:.24,
  clearcoat:1,clearcoatRoughness:city?.05:.075,envMapIntensity:.86
 })
 const glass=new T.MeshStandardMaterial({color:'#293d43',transparent:true,opacity:.435,depthWrite:false,roughness:.17,side:T.DoubleSide})
 // The reflected horizon sweeps around the curved shoulders. No cubemap
 // pass or additional scene lights are required on mobile.
 function finish(shader){
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 reflectedDirection=normalize((vec4(reflect(-normalize(vViewPosition),nonPerturbedNormal),0.)*viewMatrix).xyz);
   float grazing=pow(clamp(1.-abs(dot(nonPerturbedNormal,normalize(vViewPosition))),0.,1.),5.);
   float highline=reflectedDirection.y;
   float gleam=smoothstep(-.23,.13,highline)*(1.-smoothstep(.15,.71,highline));
   vec3 evening=mix(vec3(.057,.065,.052),vec3(.28,.374,.42),smoothstep(-.06,.092,highline));
   float az=atan(reflectedDirection.x,reflectedDirection.z);
   float skyline=.06+.032*sin(az*16.0)+.043*sin(az*57.0);
   float treeline=smoothstep(skyline-.012,skyline+.03,highline);
   vec3 warmReflection=evening*(.06+.24*grazing+.23*gleam)*(.46+.54*treeline);
   warmReflection+=vec3(.085,.076,.055)*(1.-smoothstep(.0,.038,abs(highline+.31)));
   outgoingLight+=warmReflection*(.53+.47*smoothstep(.01,.36,diffuseColor.g));
   #include <opaque_fragment>
  `)
 }
 paint.onBeforeCompile=finish;glass.onBeforeCompile=finish
 // The pixel bed sits behind 4 mm of bonded glass. Shade both interfaces
 // in the same opaque pass so distant panels keep their contrast and the
 // transparent windscreen can be sorted independently.
 function coverGlass(shader){
  const varyings='varying vec3 vGlassRay, vGlassNormal; varying vec2 vGlassOffset;\n'
  shader.vertexShader=varyings+shader.vertexShader.replace('#include <project_vertex>',`
   #include <project_vertex>
   vGlassRay=(modelMatrix*vec4(transformed,1.)).xyz-cameraPosition;
   vGlassNormal=normalize(modelMatrix[2].xyz);
   vGlassOffset=vec2(dot(vGlassRay,modelMatrix[0].xyz),dot(vGlassRay,modelMatrix[1].xyz));
  `)
  shader.uniforms.streetLights={value:streetMap}
  shader.fragmentShader='uniform sampler2D streetLights;\n'+varyings+shader.fragmentShader.replace('#include <map_fragment>',`
   vec3 eyeRay=normalize(vGlassRay);
   float incidence=clamp(-dot(eyeRay,vGlassNormal),0.,1.);
   // Snell's law for clear glass, n=1.5. The UV shift changes sign with
   // the viewing direction and leaves the lettering square head on.
   float depth=.004*inversesqrt(dot(vGlassRay,vGlassRay)*(1.25+incidence*incidence));
   vec2 pixelUV=vMapUv+depth*vGlassOffset/vec2(2.52,.98);
   #if __VERSION__ >= 300
    // Rotated subpixel taps only during minification. No mip chain to
    // regenerate every time the canvas frame changes.
    vec2 sx=dFdx(pixelUV),sy=dFdy(pixelUV);
    vec2 dims=vec2(textureSize(map,0));
    float span=max(length(sx*dims),length(sy*dims));
    float taps=.125*smoothstep(.95,1.9,span);
    vec2 u=taps*(3.*sx+sy),v=taps*(sx-3.*sy);
    diffuseColor*=.25*(texture2D(map,pixelUV-u)+texture2D(map,pixelUV+u)
                       +texture2D(map,pixelUV-v)+texture2D(map,pixelUV+v));
   #else
    diffuseColor*=texture2D(map,pixelUV);
   #endif
  `).replace('#include <opaque_fragment>',`
   // Recess occlusion and the small overhang of the upper seal.
   vec2 edge=min(vMapUv,1.-vMapUv)*vec2(2.52,.98);
   float inset=smoothstep(0.,.016,min(edge.x,edge.y));
   float shade=smoothstep(.002,.055+.018*vMapUv.x,1.-vMapUv.y);
   outgoingLight*=(.69+.31*inset)*(.72+.28*shade);
   // Reflect a soft tree line, pavement and sky in world space. A short
   // parallax term keeps the canopy moving as the vehicle travels.
   vec3 ray=reflect(eyeRay,vGlassNormal);
   vec2 grove=ray.xz*13.+(cameraPosition.xz+vGlassRay.xz)*.061;
   float leaves=sin(grove.x*2.3+grove.y)+sin(grove.x-grove.y*3.6);
   float trees=smoothstep(-.44,.57,sin(grove.x*.81)+cos(grove.y*.69));
   float crown=.01+trees*(.123+.022*leaves);
   vec3 sky=mix(vec3(.71,.80,.87),vec3(.27,.49,.76),smoothstep(.03,.71,ray.y));
   vec3 pavement=mix(vec3(.18,.15,.125),vec3(.047,.057,.062),smoothstep(-.34,-.07,ray.y));
   vec3 canopy=mix(pavement,vec3(.089,.13,.07)*(.93+leaves*.12),trees*smoothstep(-.09,.03,ray.y));
   vec3 outdoors=mix(canopy,sky,smoothstep(crown-.064,crown+.075,ray.y));
   float sun=max(dot(ray,vec3(-.451,.83,.326)),0.);
   outdoors+=vec3(.94,.76,.52)*pow(sun,48.);
   float grazing=1.-incidence;
   float fresnel=.013+.136*grazing*grazing*grazing;
   // Mirror the reflected azimuth to keep the street continuous through
   // turns. The reflected detail falls away above and below the horizon.
   vec2 here=cameraPosition.xz+vGlassRay.xz;
   float azimuth=atan(ray.x,ray.z)*.95492966+dot(here,vec2(.027,.015));
   vec2 streetUV=vec2(abs(2.*fract(.5*azimuth)-1.),.365+ray.y*1.27);
   vec3 shops=texture2D(streetLights,streetUV).rgb;
   float rowFade=1.-smoothstep(.28,.5,abs(streetUV.y-.5));
   outdoors+=shops*rowFade*2.15;
   outgoingLight=mix(outgoingLight,outdoors,fresnel);
   #include <opaque_fragment>
  `)
 }
 // One mesh for both bezels. The profile runs from the van's paint
 // across a rubber seal, anodized chamfer and lip, then down to the lens.
 function ledBezel(){
  const profile=[
   // distance from centerline, vertical and horizontal margin, corner radius, finish, light spill
   [1.068,.064,.038,.036,0x0c1012,0],
   [1.077,.059,.036,.034,0x1c2023,0],
   [1.106,.055,.035,.032,0x454b51,0],
   [1.116,.049,.030,.028,0x889297,0],
   [1.118,.045,.025,.023,0x1e242a,.012],
   [1.118,.018,.015,.014,0x575e64,.036],
   [1.116,.013,.010,.009,0x13191d,.09],
   [1.108,.005,.005,.006,0x080d12,.027],
   [1.104,.001,.001,.003,0x162428,.018],
   [1.099,.001,.001,.003,0x06090a,0]
  ]
  const pos=[],rgb=[],spill=[],idx=[],n=20
  for(const j of sides)for(let i=0;i<profile.length-1;i++){
   const base=pos.length/3,c=new T.Color(profile[i][4])
   for(const row of [profile[i],profile[i+1]]){
    const [x,dy,dz,r]=row
    for(let t=0;t<n;t++){
     const k=Math.floor(t/5),a=(k+t%5/4)*PI/2
     const y=(k<2?1:-1)*(screenH*.5+dy-r)+r*sin(a)
     const z=(k===0||k===3?1:-1)*(screenW*.5+dz-r)+r*cos(a)
     pos.push(j*x,screenY+y,screenZ+z)
     rgb.push(c.r,c.g,c.b)
     spill.push(.5-j*z/screenW,.5+y/screenH,row[5])
    }
   }
   for(let t=0;t<n;t++){
    const a=base+t,b=base+(t+1)%n
    if(j>0)idx.push(a,a+n,b,b,a+n,b+n)
    else idx.push(a,b,a+n,b,b+n,a+n)
   }
  }
  const g=new T.BufferGeometry()
  for(const [name,data] of [['position',pos],['color',rgb],['lightUV',spill]])
   g.setAttribute(name,new T.Float32BufferAttribute(data,3))
  g.setIndex(idx);g.computeVertexNormals()
  const metal=new T.MeshStandardMaterial({vertexColors:true,metalness:.54,roughness:.3})
  metal.onBeforeCompile=shader=>{
   finish(shader)
   shader.uniforms.vanFeed={value:ledMap}
   shader.vertexShader='attribute vec3 lightUV; varying vec3 vLip;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    vLip=lightUV;
   `)
   shader.fragmentShader='uniform sampler2D vanFeed; varying vec3 vLip;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    vec2 nearby=vLip.xy-.5;
    vec3 bounce=texture2D(vanFeed,.5+nearby*.87).rgb+texture2D(vanFeed,.5+nearby*.65).rgb;
    outgoingLight+=bounce*(.5*vLip.z);
    #include <opaque_fragment>
   `)
  }
  const rim=at(new T.Mesh(g,metal),van)
  rim.name='City Runner • inset display frames'
  rim.receiveShadow=true
 }
 if(ledMap)ledBezel()
 // Rounded rectangular pressings, with a changing shoulder, front radius
 // and rake in each cross-section. Bake them into the common chassis.
 function pressing(add,rows,color){
  const arr=[],ix=[],n=24
  rows.forEach(([y,w,f,b,r],i)=>{
   for(let j=0;j<n;j++){
    const side=Math.floor(j/6),a=PI*.5*(side+(j%6)/5)
    const u=(side===0||side===3?1:-1)*(w-r)
    arr.push(u+cos(a)*r,y,(side<2?b-r:f+r)+sin(a)*r)
    const k=i*n+j,l=i*n+(j+1)%n
    if(i)ix.push(k-n,k,l,k-n,l,l-n)
   }
  })
  const hi=(rows.length-1)*n
  for(let j=1;j<n-1;j++)ix.push(0,j,j+1,hi,hi+j+1,hi+j)
  const panel=new T.BufferGeometry()
  panel.setAttribute('position',new T.Float32BufferAttribute(arr,3));panel.setIndex(ix);panel.computeVertexNormals()
  add(panel,0,0,0,1,1,1,color);panel.dispose()
 }
 // Tape, panel gaps and body creases follow the pressings on each flank.
 // Twin edges per station, mirrored winding so both sides catch the sun.
 function strip(add,rows,color,j=1){
  const g=new T.BufferGeometry(),p=[],ix=[]
  rows.forEach(([x,y,z,h],i)=>{
   p.push(x,y,z,x,y+h,z)
   const k=i*2
   if(i)ix.push(k-2,k-1,k,k,k-1,k+1)
  })
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setIndex(j>0?ix:ix.reverse());g.computeVertexNormals()
  add(g,0,0,0,1,1,1,color);g.dispose()
 }
 shadow(van,0,.08,5.12,8.02,.041)
 const sunShade=shadow(van,.226,-.24,5.93,8.15,.039)
 for(const x of [-.986,.986])for(const z of [-1.62,1.62])shadow(van,x,z,1.1,1.461,.045)
 // The bed retains the strapped rack, toolcases and two interior rails.
 shape(van,({box,cyl,ell,pipe,loft,add})=>{
  box(0,.435,0,1.83,.251,4.56,dark);box(0,.585,-.75,2.035,.136,2.5,steel)
  // Full depth body, ribbed bed, bulkhead, wheel wells and padded sign channel.
  box(0,.552,1.026,2.049,.173,2.76,body)
  box(0,1.45+rise/2,-.297,1.987,1.714+rise,.098,dark)
  box(0,.638,1.033,1.898,.049,2.78,'#b48150')
  for(let k=-7;k<=7;k++)box(k*.122,.665,1.033,.034,.011,2.772,'#523d30')
  box(0,.635,2.437,1.715,.044,.108,'#afb5b3')
  box(0,2.288+rise,1.069,.118,.045,2.52,'#404955')
  box(0,2.263+rise,1.753,.651,.034,.122,'#fff2c9')
  box(0,.708,2.081,1.154,.076,.388,dark)
  box(0,.755,2.222,1.121,.046,.065,mint)
  for(let j of [-1,1]){
   box(j*.977,.953,1.012,.105,.98,2.78,rocker)
   box(j*.985,1.823+rise/2,1.04,.093,1.018+rise,2.759,body)
   box(j*.926,1.43+rise/2,1.015,.043,1.694+rise,2.63,'#828a87')
   for(let a=0;a<5;a++)box(j*.902,1.508+rise/2,.146+a*.496,.053,1.562+rise,.072,'#b1b9b7')
   for(let a of [1.13,1.858])box(j*.87,a,.97,.046,.086,2.41,dark)
   box(j*.769,.821,1.654,.32,.358,1.22,steel)
   box(j*.936,1.447+rise/2,2.356,.187,1.711+rise,.126,body)
   box(j*.541,.844,2.067,.056,.24,.364,dark)
   box(j*.541,.95,2.07,.067,.027,.38,mint)
   box(j*.473,.969,1.823,.081,.58,.076,'#303949')
   box(j*.473,1.229,1.823,.096,.064,.095,mint)
   box(j*.44,.946,.41,.719,.545,.894,j===1?'#df6a1e':'#34574f')
   box(j*.44,1.199,.41,.742,.068,.93,dark)
   box(j*.44,1.146,.89,.228,.083,.027,'#b4bdc6')
  }
  // Different roof stampings share one windshield frame and cargo floor.
  // The rack, load, straps and mounts are baked in one draw with the body.
  const cap=[[2.277,1.032,-1.557,2.463,.133],[2.304,1.066,-1.583,2.478,.174]]
  if(rise)cap.push([2.304+rise*.72,1.055,-1.535+rise*.45,2.476,.179])
  cap.push([2.354+rise,1.051,-1.553+rise*.61,2.467,.19],
   [2.414+rise,.964,-1.462+rise*.67,2.402,.222],
   [2.447+rise,.851,-1.364+rise*.81,2.334,.237],[roof,.733,-1.273+rise,2.259,.252])
  pressing(add,cap,body)
  for(let i=-3;i<=3;i++)box(i*.191,roof+.002,.531+rise/2,.046,.011,3.29-rise,body)
  if(edition){
   for(const z of [-.79,.59,1.987]){
    box(0,roof+.1,z,1.974,.063,.077,dark)
    for(const j of sides){
     box(j*.821,roof+.014,z,.119,.158,.172,dark)
     for(const y of [-.025,.054])cyl(j*.888,roof+y,z,.014,.019,bright,0,0,PI/2)
    }
   }
   if(field||city){
    // Nested ladder, alloy stiles, rubber feet, rungs and two ratchets.
    for(const z of [-.79,.59,1.987])for(const j of sides){
     // Rubber saddles between each crossbar and the alloy ladder rails.
     box(-.2+j*.318,roof+.134,z,.078,.009,.092,rubber)
     if(city){
      box(j*.968,roof+.133,z,.042,.12,.083,dark)
      box(j*.968,roof+.194,z,.046,.013,.089,rubber)
      box(j*.992,roof+.108,z,.008,.023,.049,'#797f82')
     }
    }
    for(const j of sides)for(const layer of [0,1]){
     const x=-.2+j*(.318-layer*.033),y=roof+.179+layer*.089
     box(x,y,.451,.051,.086,3.59,bright)
     box(x+j*.026,y+.024,.451,.004,.012,3.59,steel)
     for(const k of sides)box(x,y,.451+k*1.794,.064,.094,.041,'#9e2b24')
     for(let i=0;i<11;i++)cyl(x+j*.027,y,-1.113+i*.312,.016,.006,dark,0,0,PI/2)
    }
    for(let i=0;i<11;i++){
     cyl(-.2,roof+.179,-1.113+i*.312,.021,.598,steel,0,0,PI/2)
     cyl(-.2,roof+.268,-1.113+i*.312,.022,.548,bright,0,0,PI/2)
    }
    for(const z of [-.79,1.987]){
     box(-.2,roof+.323,z,.742,.028,.072,shadowed)
     box(-.2,roof+.071,z,.762,.017,.079,shadowed)
     for(const j of sides){
      box(-.2+j*.38,roof+.222,z,.031,.235,.072,shadowed)
      box(-.2+j*.402,roof+.206,z,.019,.092,.077,'#e49a29')
      box(-.2+j*.414,roof+.211,z,.009,.047,.059,shadowed)
     }
    }
   }else{
    // Long lockable conduit tube mounted along the driver's side.
    cyl(-.717,roof+.235,.472,.108,3.592,'#b4bfc9',PI/2)
    for(const z of [-1.3,-.79,.59,1.987,2.243])cyl(-.717,roof+.235,z,.114,.037,dark,PI/2)
    for(const j of sides){
     const z=.472+j*1.799
     cyl(-.717,roof+.235,z,.103,.022,steel,PI/2)
     cyl(-.717,roof+.235,z+j*.014,.03,.013,dark,PI/2)
     box(-.717,roof+.234,z+j*.022,.023,.037,.01,bright)
    }
    for(let i=-2;i<=2;i++){
     const x=i*.374
     box(x,2.377,-1.549,.104,.062,.073,dark,.51)
     ell(x,2.393,-1.58,.044,.027,.024,'#ff8b19')
     box(x,2.398,-1.602,.049,.016,.012,'#fff0a1')
    }
   }
  }
  for(const j of sides){
   if(!edition)for(const k of [-1.11,.58,2.109])box(j*.803,2.452,k,.093,.148,.225,dark)
   box(j*.803,roof+.063,.49,.085,.061,3.46,edition?dark:steel)
   box(j*.803,roof+.091,.49,.072,.017,3.451,dark)
   // Weather seals, body creases, recessed handles and running boards.
   cyl(j*.985,1.715+rise/2,2.375,.066,1.175+rise,body)
   cyl(j*1.02,2.3+rise,.493+rise*.39,.026,3.56-rise*.78,body,PI/2)
   box(j*1.037,1.608+rise/2,.992,.019,1.257+rise,2.606,field?rocker:body)
   box(j*1.043,1.016,1.025,.025,.081,2.709,edition?rocker:dark)
   box(j*1.058,1.034,1.025,.006,.012,2.672,edition?rocker:bright)
   box(j*1.038,.919,1.01,.027,.101,2.72,edition?rocker:forest)
   box(j*1.039,.561,.986,.041,.15,2.816,city?body:dark)
   if(edition){
    box(j*1.039,.475,.983,.039,.157,2.82,rocker)
    box(j*1.034,.39,.99,.043,.033,2.763,dark)
    box(j*1.051,.72,1.01,.03,.178,2.737,city?body:rubber)
    box(j*1.046,.829,1.02,.038,.018,2.737,city?body:shadowed)
    box(j*1.055,1.671+rise/2,1.04,.028,1.154+rise,2.585,tint)
    box(j*1.06,1.055,.793,.018,.018,1.94,shadowed)
    box(j*1.06,1.033,.793,.015,.018,1.94,steel)
    box(j*1.063,.76,.868,.019,.658,.011,dark)
    if(field){
     // Paired pinstripes sweep up over the rear arch.
     for(const k of [0,1])strip(add,Array.from({length:21},(_,i)=>{
      const t=i/20
      return [j*1.082,.943+.142*t+.355*t**5+.044*k,-.334+2.696*t,k?.013:.027]
     }),white,j)
    }
    if(ledMap){
     // Sealed pixel bed. The glass is 4 mm forward of the display and
     // 14 mm behind the metal perimeter. Vents stay outside the aperture.
     box(j*1.083,screenY,screenZ,.034,screenH+.042,screenW+.024,'#06090b')
     for(const k of sides){
      for(const end of sides){
       const y=screenY+k*.518
       box(j*1.118,y,screenZ+end*.86,.006,.019,.391,'#30353a')
       for(let n=-3;n<=3;n++)box(j*1.122,y,screenZ+end*.86+n*.053,.004,.013,.042,'#07090b')
       cyl(j*1.119,y,screenZ+end*1.259,.011,.008,steel,0,0,PI/2)
      }
     }
     box(j*1.119,screenY-.518,screenZ+1.154,.006,.009,.034,'#a8f5d6')
    }
    if(city){
     for(const k of [0,1])strip(add,Array.from({length:20},(_,i)=>{
      const t=i/19
      return [j*1.071,.512+.115*t+.137*ease(t)+k*.097,-.344+1.677*t,k?.032:.064]
     }),k?bright:'#a0a8af',j)
    }
    if(trades){
     strip(add,[[.247,.417,.016],[.87,.417,.328],[1.676,.925,.253],[1.924,1.071,.245],[2.392,1.711,.389]]
       .map(([z,y,h])=>[j*1.082,y,z,h]),accent,j)
    }
   }
   box(j*1.04,1.424,-.344,.027,1.724,.048,shadowed)
   box(j*1.051,1.252,-.239,.046,.114,.059,shadowed)
   box(j*1.079,1.252,-.238,.043,.083,.038,bright)
   box(j*.995,1.838,edition?-1.705:-1.632,.088,1.116,.095,body,edition?.411:.235)
   if(edition){
    box(j*.994,1.314,-1.751,.094,.124,.31,body)
    box(j*1.004,1.094,-1.707,.079,.388,.211,body)
    if(field)box(j*1.047,1.076,-1.781,.014,.029,.341,rocker)
    strip(add,[[j*1.018,1.345,-1.916,.005],[j*1.018,1.345,-1.565,.811]],dark,j)
    box(j*1.023,1.82,-1.672,.023,.992,.029,'#2a3538',.411)
    box(j*1.041,2.262,.996,.016,.031,2.68,dark)
    box(j*1.041,2.28,1.006,.018,.013,2.61,body)
   }
   box(j*.986,1.811,-.378,.123,1.141,.137,body)
   box(j*.519,.835,-.882,.69,.253,.666,dark)
   box(j*.519,1.236,-.568,.669,.792,.208,'#303937',.13)
   ell(j*.519,1.738,-.518,.226,.198,.117,dark)
   const stepZ=trades?0:-.766,stepLength=trades?2.133:.716
   box(j*.976,.397,stepZ,city?.248:.376,.079,stepLength,dark)
   if(!city){
    const n=trades?9:2
    for(let k=-n;k<=n;k++)box(j*1.108,.437,stepZ+k*.109,.111,.008,.061,steel)
    box(j*1.156,.418,stepZ,.018,.026,stepLength,bright)
   }
   for(const k of sides){
    const arch=[],lip=[],r=edition?axle+.056:.514
    for(let i=0;i<=18;i++){
     const a=PI*i/18
     arch.push([j*(edition?1.085:1.05),axle+r*sin(a),1.62*k+r*cos(a)])
     lip.push([j*1.069,axle+(r+.054)*sin(a),1.62*k+(r+.054)*cos(a)])
    }
    pipe(arch,.049,edition&&!city?'#18191a':rubber,20)
    if(edition){
     pipe(lip,.019,k===1?rocker:body,20)
     cyl(j*1.076,axle+.014,k*1.62,axle,.021,'#0a0a0a',0,0,PI/2)
     box(j*.975,.324,k*1.62+r,.218,.338,.039,dark,-.12)
    }
   }
   // Rear D-pillar trim, tall smoked lamp housings and reverse reflectors.
   box(j*.93,1.409+rise/2,2.424,.18,1.741+rise,.097,body)
   box(j*.934,1.31+rise/2,2.485,.165,1.438+rise,.073,dark)
   if(rise)box(j*.934,2+rise/2,2.526,.136,rise,.035,'#751421')
   box(j*.934,1.326,2.526,.136,1.319,.035,'#751421')
   box(j*.934,1.069,2.55,.106,.184,.026,white)
   box(j*.934,1.237,2.55,.104,.112,.028,'#c8542e')
   for(let i=0;i<8+Math.floor(rise/.079);i++)box(j*.935,1.364+i*.079,2.546,.096,.028,.025,'#ae2326')
   box(j*.691,.443,2.552,.227,.046,.024,'#c7393e')
   box(j*.938,.503,2.538,.099,.047,.042,bright)
   // Low-beam projectors, chrome bezels, DRL strips and side repeaters.
   box(j*.725,1.089,-2.411,.506,.261,.118,shadowed,0,0,j*.069)
   if(edition){
    pipe([[j*.526,.971,-2.481],[j*.838,1.006,-2.481],[j*.908,1.205,-2.466],[j*.524,1.18,-2.485]],.018,'#fffbeb',12)
    box(j*.735,1.291,-2.18,.023,.018,.367,'#adb2b1',.185,j*.063)
    box(j*.733,1.311,-2.144,.031,.017,.349,body,.184,j*.063)
   }
   box(j*.702,.974,-2.475,.439,.015,.025,bright)
   for(let i=0;i<2;i++){
    const x=j*(.611+.166*i)
    cyl(x,1.087,-2.467,.081,.036,steel,PI/2)
    cyl(x,1.087,-2.488,.066,.021,white,PI/2)
    cyl(x,1.087,-2.501,.04,.009,'#ccdbdb',PI/2)
   }
   box(j*.722,1.197,-2.479,.446,.03,.025,white,0,0,j*.069)
   box(j*.913,1.07,-2.473,.048,.152,.018,'#ed802c')
   box(j*.996,1.089,-2.211,.045,.062,.226,'#cb5e2e')
   box(j*.733,.594,-2.484,.275,.124,.059,dark)
   box(j*.733,.601,-2.518,.209,.037,.045,white)
  }
  // Softly tapered bonnet leading into a dark, six-bar grille.
  pressing(add,[[.419,.909,-2.318,-1.681,.18],[.716,1.006,-2.433,-1.65,.196],
   [1.159,1.008,-2.428,-1.601,.191],[1.241,.986,-2.414,-1.626,.21],
   [1.315,.884,-2.303,-1.717,.219],[1.361,.783,-2.124,-1.773,.123]],body)
  pressing(add,[[.343,.919,-2.455,-2.219,.109],[.389,1.008,-2.51,-2.186,.128],
   [.531,1.035,-2.515,-2.12,.171],[.711,1.008,-2.476,-2.103,.142]],dark)
  if(edition){
   // Octagonal intake bezel and open diamond grille.
   const grille=(z,w,y,h,c)=>strip(add,[[-w,y+.083,z,h-.166],[-w+.077,y,z,h],[w-.077,y,z,h],[w,y+.083,z,h-.166]],c)
   grille(-2.455,.536,.702,.527,field?bright:rubber)
   grille(-2.465,.508,.727,.478,shadowed)
   for(let i=0;i<6;i++)box(0,.766+i*.079,-2.472,i===0||i===5?.884:.995,.012,.024,'#3a3c3c')
   for(let i=-6;i<=6;i++)for(const j of sides)
    box(i*.069,.964,-2.474,.009,.419,.015,'#252729',0,0,j*.327)
   box(0,1.297,-2.317,1.451,.011,.017,'#1c2424',.106)
   box(0,1.365,-1.969,1.642,.043,.101,shadowed,.119)
   box(0,.537,-2.545,.683,.248,.042,dark)
  }else{
   box(0,.963,-2.436,.965,.515,.037,shadowed)
   for(let i=0;i<6;i++)box(0,1.153-i*.074,-2.468,.911,.014,.025,i%2?steel:bright)
   for(const j of sides)box(j*.476,.961,-2.448,.035,.492,.024,bright)
  }
  box(0,.537,-2.509,1.101,.26,.025,shadowed)
  for(let i=-6;i<=6;i++)box(i*.081,.527,-2.536,.014,.183,.028,'#48534f')
  box(0,.41,-2.54,1.271,.032,.025,steel)
  box(0,1.072,-1.65,1.961,.413,.415,dark)
  box(0,1.312,-1.816,1.956,.131,.21,body)
  for(const j of sides) {
   box(.414*j,1.422,edition?-1.926:-1.796,.691,.018,.036,shadowed,.22,-.018,.035)
   box(.466*j,1.39,edition?-1.917:-1.789,.032,.098,.053,dark,.239)
  }
  // Transverse rear step, ribbed rubber top, chrome tread and hitch.
  pressing(add,[[.33,.906,2.29,2.482,.092],[.419,1.045,2.228,2.562,.12],
   [.569,1.055,2.176,2.561,.152],[.595,1.023,2.201,2.532,.134]],dark)
  box(0,.566,2.544,1.413,.068,.075,steel)
  for(let i=-9;i<=9;i++)box(i*.073,.608,2.526,.025,.021,.101,dark)
  box(0,.334,2.478,.141,.094,.218,steel)
  box(0,.336,2.59,.114,.069,.02,shadowed)
  box(0,2.296+rise,2.412,1.709,.082,.102,dark)
  for(const j of sides)for(const y of [.814,2.151+rise]){
   box(j*.851,y,2.49,.051,.131,.047,steel)
   box(j*.851,y,2.519,.037,.104,.018,bright)
  }
  let wheel=[];for(let k=0;k<21;k++)wheel.push([-.535+.219*cos(TW*k/20),1.231+.178*sin(TW*k/20),-1.326-.124*sin(TW*k/20)])
  pipe(wheel,.024,dark,24)
 },paint)
 const windshield=at(new T.Mesh(new T.BoxGeometry(1.917,edition?1.068:.992,.008),glass),van,0,1.834,edition?-1.717:-1.661)
 windshield.rotation.x=edition?.411:.249
 // A continuous photographic print split at the hinges. The original
 // human and robotic hands retain their aspect ratio on every panel.
 function panel(type){
  const back=type==='rear',small=type==='badge',w=small?768:1536
  const h=back?1152:small?448:Math.round((1.115+rise)/2.55*w)
  const map=texture(w,h,(q,w,h)=>{
   const bg=q.createLinearGradient(0,0,w*.12,h)
   if(edition){
    bg.addColorStop(0,field?'#577065':body)
    bg.addColorStop(.62,tint)
    bg.addColorStop(1,field?rocker:body)
   }else{
    bg.addColorStop(0,'#0b1112');bg.addColorStop(.51,'#10191a');bg.addColorStop(1,'#142e29')
   }
   q.fillStyle=bg;q.fillRect(0,0,w,h)
   function print(word,x,y,size,width,ink=white,face='Manrope'){
    q.font='700 '+size+'px '+face+', Arial, sans-serif'
    q.textAlign='center';q.textBaseline='middle';q.fillStyle=ink
    q.fillText(word,x,y,width)
   }
   function image(x,y,width){
    if(!emblem?.naturalWidth)return
    const height=width*emblem.naturalHeight/emblem.naturalWidth
    q.save();q.globalCompositeOperation='screen';q.drawImage(emblem,x-width/2,y-height/2,width,height);q.restore()
   }
   const line=(y,x,l)=>{q.fillStyle=accent;q.fillRect(x,y,l,5)}
   if(small){image(w/2,h/2,768);return}
   if(back){
    image(w/2,311,1200)
    print('HUMAN',396,677,203,683)
    print('HANDS',1140,677,203,679)
    line(819,82,1372)
    print('humanhands.digital',768,914,133,1354)
    print('J-Dawgs Industries LLC',768,1064,77,1312,accent)
   }else if(edition){
    // The original hands are never flipped. Only the striping below is
    // mirrored. Reserve a clean band beneath the fingertips for the type.
    image(w/2,h*.335,Math.min(w*.977,h*1.4))
    print('HUMAN HANDS',w/2,h*.792,132,trades?1010:1152,'#fafafa')
    if(field){
     const pearl=q.createLinearGradient(0,0,0,h*.31)
     pearl.addColorStop(0,'#f3f3ebaa');pearl.addColorStop(1,'#f3f3eb00')
     q.fillStyle=pearl;q.fillRect(0,0,w,h*.31)
    }
   }else{
    image(364,264,723)
    print('HUMAN',1118,156,202,695)
    print('HANDS',1118,361,202,694)
    line(483,51,w-102)
    print('humanhands.digital',w/2,568,112,1300)
   }
  })
  return map
 }
 const logo=panel('badge'),sideskin=ledMap?null:panel('side')
 // The ridged sidewall and low-profile rim are reused on each axle.
 const tire=new T.TorusGeometry(.395,.075,8,32),bead=new T.TorusGeometry(.318,.015,6,32)
 const rim=new T.CylinderGeometry(1,1,1,32)
 for(const j of sides){
  const g=j<0?door:group(van,1.036,0,-1.61)
  shape(g,({box,cyl,ell,add})=>{
   if(edition){
    // The door clears the tire as it swings out. Align the two bands
    // across the live hinge only while the door is closed.
    box(0,1.151,.608,.093,.41,1.246,body)
    box(0,.687,.877,.093,.527,.708,rocker)
    strip(add,Array.from({length:11},(_,i)=>{
     const z=i*.0524,h=Math.sqrt(Math.max(0,(axle+.073)**2-z*z))
     return [j*.046,axle+h,z,.95-axle-h]
    }),body,j)
    box(j*.052,.721,.874,.024,.175,.72,city?body:rubber)
    box(j*.051,.429,.874,.027,.036,.711,dark)
    if(field){
     box(j*.05,1.076,.605,.012,.031,1.232,rocker)
     for(const k of [0,1])
      strip(add,[[j*.054,.883+.044*k,.492,k?.013:.027],[j*.054,.943+.044*k,1.231,k?.013:.027]],white,j)
    }
    if(city)for(const k of [0,1])
     strip(add,[[j*.062,.46+.097*k,.495,k?.032:.061],[j*.062,.512+.097*k,1.231,k?.032:.064]],k?bright:'#a0a8af',j)
   }else box(0,.965,.608,.093,.783,1.246,body)
   box(0,1.319,.608,.111,.119,1.246,body)
   box(0,1.789,1.177,.072,.92,.084,dark)
   box(0,1.819,.017,.072,.94,.07,body,.167)
   box(0,1.379,.598,.092,.085,1.214,dark)
   box(0,2.27,.651,.091,.091,1.169,body)
   if(!edition){
    box(j*.061,.654,.61,.04,.116,1.236,dark)
    box(j*.064,.725,.604,.033,.026,1.21,mint)
   }
   box(j*.059,1.229,1.018,.025,.089,.235,dark)
   box(j*.085,1.237,1.021,.044,.045,.188,bright)
   box(j*.105,1.481,.121,.216,.068,.084,dark)
   box(j*.231,1.603,.127,.161,.282,.154,dark)
   if(edition){
    ell(j*.232,1.638,.09,.106,.158,.088,city?steel:'#383c3d')
    box(j*.232,1.532,.011,.151,.023,.022,'#ebbd79')
    box(j*.234,1.722,.056,.126,.013,.036,'#616764')
   }
   if(edition)box(j*.231,1.629,.216,.107,.129,.009,'#506570')
   ell(j*.231,1.623,.061,.086,.14,.061,edition?rubber:body)
   if(edition)box(j*.307,1.557,.093,.023,.077,.042,'#f69836')
   box(j*.231,1.629,.207,.135,.188,.012,'#9eacb1')
   box(j*.231,1.502,.207,.133,.048,.012,'#61737c')
   box(j*.231,1.494,.042,.112,.024,.017,'#fde7c3')
   box(-j*.081,1.065,.616,.07,.091,.531,dark)
   box(-j*.104,1.091,.712,.018,.039,.181,steel)
  },paint)
  at(new T.Mesh(new T.BoxGeometry(.008,.822,1.064),glass),g,0,1.835,.63)
  if(city&&j<0){
   const badge=card(g,-.064,1.071,.594,.693,.396,logo,-PI/2,true)
   badge.name='Human Hands • driver door';badge.material.toneMapped=false
  }
  if(!edition)card(g,j*.054,1.069,.51,.787,.456,logo,j*PI/2,true)
  if(ledMap){
   // Outward facing normals and unmirrored UVs on both sides.
   const screen=card(van,j*1.104,screenY,screenZ,screenW,screenH,ledMap,j*PI/2,true)
   screen.name='Human Hands LED • '+(j<0?'driver':'passenger')
   screen.material.toneMapped=false
   screen.material.polygonOffset=false
   screen.material.onBeforeCompile=coverGlass
  }else card(van,j*(edition?1.073:1.053),1.678+rise/2,1.027,2.55,1.115+rise,sideskin,j*PI/2,true)
  for(const k of sides){
   const hub=group(van,j*.998,axle,1.62*k),wh=group(hub)
   wh.scale.set(1,wheelSize,wheelSize)
   wheels.push({hub,wh,front:k<0})
   shape(wh,({box,cyl,add})=>{
    add(rim,0,0,0,.433,.246,.433,rubber,0,0,PI/2)
    for(const s of sides)add(tire,s*.067,0,0,1,1,1,'#16181a',0,PI/2)
    add(rim,j*.126,0,0,.325,.025,.325,steel,0,0,PI/2)
    add(rim,j*.143,0,0,.299,.019,.299,dark,0,0,PI/2)
    add(bead,j*.147,0,0,1,1,1,bright,0,PI/2)
    for(let l=0;l<30;l++){
     const a=l*TW/30
     box(0,.46*cos(a),.46*sin(a),.165,.022,.057,'#202425',a)
    }
    const count=city?5:trades?8:6
    for(let i=0;i<count;i++){
     const a=i*TW/count,u=cos(a),v=sin(a)
     box(j*.16,.189*u,.189*v,.039,.234,city?.094:field?.054:.067,trades?'#202225':city?'#a6acb5':steel,a)
     if(!trades)for(let s of sides){
      const dx=s*(city?.037:.024)
      box(j*.185,.199*u-dx*v,.199*v+dx*u,.011,.217,field?.023:.018,bright,a+s*(field?.112:city?-.057:0))
     }
     cyl(j*.192,.083*u,.083*v,.017,.026,bright,0,0,PI/2)
     if(trades)for(let s=0;s<3;s++){
      const b=a+s*TW/24
      box(j*.162,.316*cos(b),.316*sin(b),.008,.01,.01,dark,b)
     }
    }
    cyl(j*.162,0,0,.119,.052,'#4a5356',0,0,PI/2)
    cyl(j*.194,0,0,.061,.027,bright,0,0,PI/2)
    cyl(j*.209,0,0,.043,.01,dark,0,0,PI/2)
   },paint)
  }
 }
 tire.dispose();bead.dispose();rim.dispose()
 const pilot=Actor(van,-1)
 pilot.root.position.set(-.527,.37,-.91);pilot.root.rotation.y=PI;pilot.shadow.visible=false
 pilot.pose(.01,0,'sit',1);pilot.root.visible=false
 function driver(on){
  pilot.root.visible=on
  if(on)for(let j of sides)pilot.reach(j,van,-.535-j*.184,1.296,-1.338)
 }
 const indicate=signalLights(van,[
  [.934,1.237,2.575,.133,.134,.033],
  [.913,1.07,-2.492,.066,.168,.022],
  [1.021,1.089,-2.211,.026,.068,.23]
 ])
 const lamps=luminous(new T.MeshBasicMaterial({color:0xed3023}),2.2,.75,1.5),lens=new T.BoxGeometry(.023,1.316+rise,.027)
 for(const j of sides)for(const d of [-1,1])at(new T.Mesh(lens,lamps),van,j*.934+d*.059,1.327+rise/2,2.551)
 at(new T.Mesh(new T.BoxGeometry(.536,.059,.031),lamps),van,0,2.323+rise,2.488)
 const cargo=group(van,0,1.135,2.09)
 cargo.visible=false
 produceBoard(group(cargo));produceBoard(group(cargo,.058,.041,-.135))
 const rear=[],wrap=city?null:panel('rear')
 // The City Runner has two open door frames with smoked, bonded panes.
 const rearGlass=city?glass.clone():null
 if(city){
  rearGlass.color.set('#263f4b');rearGlass.opacity=.72;rearGlass.roughness=.095
  rearGlass.onBeforeCompile=finish
 }
 const plate=texture(512,174,q=>{
  q.fillStyle='#0d0e10';q.fillRect(0,0,512,174)
  q.strokeStyle='#a8abaa';q.lineWidth=5;q.strokeRect(6,6,500,162)
  for(const x of [28,484])for(const y of [25,149]){
   q.fillStyle=steel;q.beginPath();q.arc(x,y,6,0,TW);q.fill()
  }
  q.textBaseline='middle';q.textAlign='center';q.font='bold 123px Manrope, Arial'
  q.fillStyle='#f9faf9';q.fillText('J DAWGS',256,92,412)
 })
 for(const j of sides){
  const pivot=group(van,j*.84,0,2.466),k=-j*.42
  rear.push(pivot)
  shape(pivot,({box,cyl})=>{
   if(city){
    // Jambs and header surround a real aperture, including on the inside.
    box(k,1.041,-.04,.833,.736,.145,body)
    box(k,2.194,-.04,.833,.112,.145,body)
    for(const side of [-1,1]){
     box(k+side*.381,1.773,-.04,.071,.731,.145,body)
     box(k+side*.347,1.774,.021,.042,.765,.057,shadowed)
     box(k+side*.362,1.774,.048,.009,.74,.012,steel)
    }
    for(const y of [1.409,2.139])box(k,y,.023,.728,.047,.061,shadowed)
    for(let i=1;i<=8;i++)box(k,1.434+i*.075,.033,.664,.0026,.002,'#755842')
    box(k,1.181,.03,.724,.216,.016,tint)
    box(k,1.073,.041,.72,.014,.017,steel)
    box(k,1.046,-.124,.756,.617,.036,'#5f6669')
   }else{
   box(k,1.459+rise/2,-.061,.833,1.577+rise,.103,dark)
   box(k,1.455+rise/2,.007,.824,1.555+rise,.042,body)
   box(k,.86,.024,.816,.345,.052,rocker)
   box(k,1.518+rise/2,-.117,.735,1.198+rise,.023,'#939e9c')
   for(let y of [.79,1.06,1.82,2.133+rise])box(k,y,-.147,.753,.072,.056,white)
   box(k,1.429,-.15,.612,.52,.044,dark)
   }
   for(let y of [.814,2.113+rise]){
    cyl(0,y,0,.037,.177,steel)
    box(-j*.044,y,.038,.128,.078,.034,steel)
    box(-j*.043,y,.061,.083,.022,.014,bright)
   }
   box(k,.689,.046,.803,.055,.041,edition?dark:forest)
   box(k,.724,.053,.803,.012,.046,accent)
   if(j>0){
    box(k-.107,.864,.06,.317,.124,.065,dark)
    box(k-.107,.881,.101,.266,.034,.032,bright)
    cyl(k+.136,.867,.071,.035,.031,steel,PI/2)
   }else box(k,.865,.054,.664,.218,.049,dark)
  },paint)
  if(city){
   const pane=at(new T.Mesh(new T.PlaneGeometry(.682,.712),rearGlass),pivot,k,1.774,.026)
   pane.name='Rear window '+j
   pane.renderOrder=2
  }else{
  const half=j===-1?wrap:wrap.clone()
  half.repeat.x=.5;half.offset.x=j===1?.5:0
  card(pivot,k,1.625+rise/2,.053,.833,1.231,half,0,true)
  }
  if(!city)card(pivot,k,1.43,-.176,.572,.334,logo,PI,true)
  if(j<0)card(pivot,k,.864,.081,.619,.174,plate,0,true)
 }
 card(van,0,.531,-2.575,.628,.214,plate,PI,true)
 // Each baked panel uses its dominant face for local, metre-scaled UVs.
 // Door hinges move the finish with the panel.
 if(paintMaps)van.traverse(m=>{
  if(m.material!==paint||m.geometry.attributes.uv)return
  const g=m.geometry,{position:p,normal:n}=g.attributes
  const uv=new Float32Array(2*p.count)
  for(let i=0;i<p.count;i++){
   const x=Math.abs(n.getX(i)),y=Math.abs(n.getY(i)),z=Math.abs(n.getZ(i))
   uv[2*i]=(x>=y&&x>=z?p.getZ(i):p.getX(i))*.62
   uv[2*i+1]=(y>x&&y>=z?p.getZ(i):p.getY(i))*.62
  }
  g.setAttribute('uv',new T.BufferAttribute(uv,2))
 })
 let previousSpeed=0,lastHeading=null,steering=0,roadWheel=0
 function place(p,a,open,load,v=0,dt=0,gate=null){
  rear[0].rotation.y=-2.19*(gate?.[0]||0);rear[1].rotation.y=2.19*(gate?.[1]||0)
  van.position.set(p.x,.042+(p.lift||0),p.z);van.rotation.set(0,a,0);door.rotation.y=-open*1.43;cargo.visible=!!load
  placeSunShade(sunShade,a,roof,parent)
  // Manual driving reports signed speed, brake pedal and steering geometry.
  // The guided route is measured from its own path.
  if(p.wheelAngle!==undefined)v=p.v
  lamps.color.set((p.braking??(v<.05||v<previousSpeed-.002))?'#ff5340':'#a30e1b')
  const delta=Math.min(.065,dt/4)
  const yaw=lastHeading===null?0:angleDiff(lastHeading,a)
  const bend=p.wheelAngle??Math.atan(3.24*yaw/Math.max(dt,.004)/Math.max(1.4,Math.abs(v)))
  roadWheel=mix(roadWheel,sat(bend,-.63,.63),1-Math.exp(-Math.min(.1,dt)*12))
  steering=sat(roadWheel*1.35,-.62,.62)
  lastHeading=a
  if(pilot.root.visible&&dt){
   pilot.pose(delta,0,'sit',1)
   pilot.head.rotation.y+=steering*.68
   pilot.head.rotation.x+=sat((previousSpeed-v)*.02,-.03,.056)
   for(const j of sides){
    const angle=.374-j*steering
    pilot.reach(j,van,-.535-j*.213*cos(angle),1.231+.178*sin(angle),-1.326-.124*sin(angle))
   }
  }
  previousSpeed=v
  for(const {wh,hub,front} of wheels){
   wh.rotation.x-=v*dt/axle
   // Ackermann geometry: both front axles aim at one turning centre.
   if(front){const k=Math.tan(roadWheel)/3.24;hub.rotation.y=Math.atan(3.24*k/(1+k*hub.position.x))}
  }
 }
 return {root:van,door,rear,cargo,place,driver,ledMap,indicate}
}
