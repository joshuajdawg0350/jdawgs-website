'use strict'

// A high-dynamic-range daylight panorama, built in scene-linear light at load
// so no photograph has to be downloaded. It holds the same sky the player sees:
// deep zenith, pale horizon, a bright aureole, sunlit cumulus with cool bases, a
// broken line of trees and roofs, and the warm bounce of grass and pavement.
// Three prefilters it once into mirror-sharp to fully diffuse levels.
function SpringfieldEnvironment(T, sun, overcast=false) {
 const width=512, height=256, pixels=new Uint16Array(width*height*4)
 const encode=T.DataUtils.toHalfFloat
 const zenith=[.040,.115,.30], skyline=[.42,.52,.63], sunlight=[1,.88,.69]
 const lawn=[.075,.098,.036], pavement=[.150,.139,.121], leaf=[.034,.055,.022], wall=[.150,.105,.080]
 const smooth=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
 const lattice=(x,y,z)=>{const n=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return n-Math.floor(n)}
 function noise(x,y,z){
  const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),u=smooth(0,1,x-i),v=smooth(0,1,y-j),w=smooth(0,1,z-k)
  const row=(b,c)=>lattice(i,b,c)*(1-u)+lattice(i+1,b,c)*u
  const face=c=>row(j,c)*(1-v)+row(j+1,c)*v
  return face(k)*(1-w)+face(k+1)*w
 }
 const billow=(x,y,z)=>.55*noise(x,y,z)+.28*noise(x*2.1+5,y*2.1,z*2.1)+.17*noise(x*4.3,y*4.3+9,z*4.3)
 for(let y=0;y<height;y++){
  const elevation=Math.PI*((y+.5)/height-.5)
  const up=Math.sin(elevation), radius=Math.cos(elevation)
  for(let x=0;x<width;x++){
   const azimuth=2*Math.PI*((x+.5)/width-.5)
   const east=radius*Math.cos(azimuth), north=radius*Math.sin(azimuth)
   const towardSun=Math.max(0,east*sun.x+up*sun.y+north*sun.z)
   // The directional light already draws the disk itself on every surface. Keep
   // the aureole here: broad scatter plus a hot core well above display white.
   const aureole=.16*Math.pow(towardSun,7)+9*Math.pow(towardSun,260)
   const horizon=Math.exp(-Math.max(0,up)*4.6)
   let cloud=0,lit=0
   if(up>.02){
    const px=east/(up+.22),pz=north/(up+.22)
    const mass=billow(px*1.7+3,pz*1.7+7,1.5)
    cloud=smooth(.50,.66,mass)*smooth(.02,.16,up)
    lit=smooth(-.05,.13,mass-billow((px+.24*sun.x)*1.7+3,(pz+.24*sun.z)*1.7+7,1.5)+.04)
   }
   // Crowns and rooflines stand a few degrees above the street.
   const skylineHeight=.030+.085*noise(Math.cos(azimuth)*9+20,Math.sin(azimuth)*9+20,3)+.035*noise(azimuth*31,4,8)
   const built=noise(Math.cos(azimuth)*6+60,Math.sin(azimuth)*6+60,2)>.56
   const solid=1-smooth(skylineHeight-.012,skylineHeight+.012,up)
   const ground=smooth(.0,.05,-up)
   const paved=smooth(.42,.58,noise(east*3/(-up+.2)+30,north*3/(-up+.2)+30,6))
   const face=.62+.62*Math.max(0,-(Math.cos(azimuth)*sun.x+Math.sin(azimuth)*sun.z))
   const index=4*(y*width+x)
   for(let c=0;c<3;c++){
    let light=zenith[c]+(skyline[c]-zenith[c])*horizon+aureole*sunlight[c]
    const top=[1.02,.98,.92][c]*(1+.55*Math.pow(towardSun,5)),base=[.30,.355,.43][c]
    light+=(base+(top-base)*lit-light)*cloud*.86
    // Overcast is one broad cool ceiling with no solar disk.
    if(overcast)light=.25+.028*c+.16*horizon+.05*cloud
    const edge=(built?wall:leaf)[c]*(overcast?.55:face*1.35)
    light+=(edge-light)*solid
    const floor=(lawn[c]+(pavement[c]-lawn[c])*paved)*(overcast?.62:1.12)
    light+=(floor-light)*ground
    pixels[index+c]=encode(light)
   }
   pixels[index+3]=encode(1)
  }
 }
 const texture=new T.DataTexture(pixels,width,height,T.RGBAFormat,T.HalfFloatType)
 texture.mapping=T.EquirectangularReflectionMapping
 texture.colorSpace=T.LinearSRGBColorSpace
 texture.magFilter=texture.minFilter=T.LinearFilter
 texture.needsUpdate=true
 return texture
}

// The sun is a disk, not a point. A shadow is crisp where an object touches the
// ground and melts with the distance to whatever casts it. Find the average
// caster first, then filter over the width of penumbra that distance gives.
// light.shadow.radius carries the penumbra slope in shadow-map units.
function SpringfieldSoftShadows(T) {
 const chunk=T.ShaderChunk.shadowmap_pars_fragment
 const from=chunk.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )'),to=chunk.indexOf('#elif defined( SHADOWMAP_TYPE_VSM )')
 if(from<0||to<0||chunk.includes('sunPenumbra'))return
 // Leaves, distant ground and reduced quality take five taps. No eye can find
 // a penumbra in moving foliage or eighty metres away.
 T.ShaderChunk.shadowmap_pars_fragment='float shadowDetail=1.;\n'+chunk.slice(0,from)+`#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
   vec2 cell=1./shadowMapSize;
   if(shadowDetail<.5||shadowRadius<.0001||gl_FragCoord.w<.0145){
     vec2 q=shadowCoord.xy,e=cell*1.1;
     shadow=(texture2DCompare(shadowMap,q,shadowCoord.z)*2.
      +texture2DCompare(shadowMap,q+vec2(e.x,e.y*.4),shadowCoord.z)+texture2DCompare(shadowMap,q+vec2(-e.x,-e.y*.4),shadowCoord.z)
      +texture2DCompare(shadowMap,q+vec2(-e.x*.4,e.y),shadowCoord.z)+texture2DCompare(shadowMap,q+vec2(e.x*.4,-e.y),shadowCoord.z))/6.;
     vec2 edge=abs(q-.5);
     shadow=mix(shadow,1.,smoothstep(.43,.498,max(edge.x,edge.y)));
   }else{
   float turn=6.2831853*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
   float search=clamp(shadowRadius*.10,2.*cell.x,26.*cell.x),caster=0.,found=0.;
   for(int i=0;i<10;i++){
     float a=turn+float(i)*2.39996,d=sqrt((float(i)+.5)/10.)*search;
     float depth=unpackRGBAToDepth(texture2D(shadowMap,shadowCoord.xy+d*vec2(cos(a),sin(a))));
     if(depth<shadowCoord.z){caster+=depth;found+=1.;}
   }
   if(found>.5){
     float sunPenumbra=clamp((shadowCoord.z-caster/found)*shadowRadius,1.15*cell.x,22.*cell.x);
     shadow=0.;
     for(int i=0;i<18;i++){
       float a=turn+float(i)*2.39996,d=sqrt((float(i)+.5)/18.)*sunPenumbra;
       shadow+=texture2DCompare(shadowMap,shadowCoord.xy+d*vec2(cos(a),sin(a)),shadowCoord.z);
     }
     shadow/=18.;
     // Ease out at the edge of the mapped area instead of stopping on a line.
     vec2 rim=abs(shadowCoord.xy-.5);
     shadow=mix(shadow,1.,smoothstep(.43,.498,max(rim.x,rim.y)));
   }
   }
  `+chunk.slice(to)
}

function SpringfieldPost(T, renderer) {
 const root=new T.Scene(), camera=new T.Camera()
 const quad=new T.Mesh(new T.PlaneGeometry(2,2))
 quad.frustumCulled=false
 root.add(quad)
 function pass(uniforms, fragmentShader) {
  return new T.ShaderMaterial({
   uniforms, fragmentShader, toneMapped:false, depthWrite:false, depthTest:false,
   vertexShader:'varying vec2 screenUV; void main(){screenUV=uv;gl_Position=vec4(position.xy,0.,1.);}'
  })
 }
 const colorTarget=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,samples:4})
 colorTarget.depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType)
 const glowTarget=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthBuffer:false})
 // Contact shade is solved at half size: fourteen taps on a spiral that turns
 // from pixel to pixel, followed by a blur that never crosses an edge.
 const shadeTarget=new T.WebGLRenderTarget(1,1,{depthBuffer:false}),softTarget=new T.WebGLRenderTarget(1,1,{depthBuffer:false})
 const occlude=pass({
  depthImage:{value:colorTarget.depthTexture},projection:{value:new T.Matrix4()},unproject:{value:new T.Matrix4()},
  size:{value:new T.Vector2()}
 },`
 varying vec2 screenUV;
 uniform sampler2D depthImage;
 uniform mat4 projection,unproject;
 uniform vec2 size;
 vec3 pointAt(vec2 uv){
  vec4 p=unproject*vec4(uv*2.-1.,texture2D(depthImage,uv).r*2.-1.,1.);
  return p.xyz/max(.00005,p.w);
 }
 void main(){
  vec3 point=pointAt(screenUV);
  float range=-point.z;
  if(range>95.){gl_FragColor=vec4(1.);return;}
  // Take the shorter side of each axis, so silhouettes keep a true normal.
  vec2 px=1./size;
  vec3 l=point-pointAt(screenUV-vec2(px.x,0.)),r=pointAt(screenUV+vec2(px.x,0.))-point;
  vec3 d=point-pointAt(screenUV-vec2(0.,px.y)),u=pointAt(screenUV+vec2(0.,px.y))-point;
  vec3 dx=abs(l.z)<abs(r.z)?l:r,dy=abs(d.z)<abs(u.z)?d:u;
  vec3 normal=normalize(cross(dx,dy));
  float turn=6.2831853*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  // About a metre and a half at the kerb, never more than a tenth of the view.
  float reach=min(.10,1.45*projection[1][1]*.5/max(.6,range));
  float shade=0.;
  for(int i=0;i<14;i++){
   float f=(float(i)+.5)/14.,angle=turn+float(i)*2.39996;
   vec2 tap=screenUV+vec2(cos(angle)*size.y/size.x,sin(angle))*reach*f*f+vec2(cos(angle),sin(angle))*px;
   if(tap.x<0.||tap.y<0.||tap.x>1.||tap.y>1.)continue;
   vec3 gap=pointAt(tap)-point;
   float distance=length(gap);
   float facing=dot(gap,normal)/max(.0005,distance);
   shade+=max(0.,facing-.10-.0009*range)*(1.-smoothstep(.55,1.9,distance));
  }
  float open=clamp(1.-shade*.205,0.,1.);
  gl_FragColor=vec4(mix(open,1.,smoothstep(62.,95.,range)));
 }
 `)
 const soften=pass({
  image:{value:null},depthImage:{value:colorTarget.depthTexture},unproject:{value:new T.Matrix4()},stride:{value:new T.Vector2()}
 },`
 varying vec2 screenUV;
 uniform sampler2D image,depthImage;
 uniform mat4 unproject;
 uniform vec2 stride;
 float rangeAt(vec2 uv){vec4 p=unproject*vec4(uv*2.-1.,texture2D(depthImage,uv).r*2.-1.,1.);return -p.z/max(.00005,p.w);}
 void main(){
  float range=rangeAt(screenUV),sum=texture2D(image,screenUV).r*.22,weight=.22;
  float tolerance=.05+.020*range;
  for(int i=1;i<=3;i++){
   vec2 step=stride*float(i);
   float w=i==1?.19:i==2?.13:.07;
   float a=w*max(0.,1.-abs(rangeAt(screenUV+step)-range)/tolerance);
   float b=w*max(0.,1.-abs(rangeAt(screenUV-step)-range)/tolerance);
   sum+=texture2D(image,screenUV+step).r*a+texture2D(image,screenUV-step).r*b;
   weight+=a+b;
  }
  gl_FragColor=vec4(sum/weight);
 }
 `)
 // Dry air: fine dust that thins with height and drifts in slow banks. March
 // from the lens and ask the sun's shadow map whether each sample is lit, so
 // beams appear between buildings and branches. No moisture, rain or droplets.
 const airTarget=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthBuffer:false})
 const airSoft=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthBuffer:false})
 const dust=pass({
  depthImage:{value:colorTarget.depthTexture},unproject:{value:new T.Matrix4()},viewToWorld:{value:new T.Matrix4()},
  shadeMap:{value:null},toShade:{value:new T.Matrix4()},sunDirection:{value:new T.Vector3()},
  hasShade:{value:0},amount:{value:1},drift:{value:0},reach:{value:120}
 },`
 varying vec2 screenUV;
 uniform sampler2D depthImage,shadeMap;
 uniform mat4 unproject,viewToWorld,toShade;
 uniform vec3 sunDirection;
 uniform float hasShade,amount,drift,reach;
 float unpackDepth(vec4 v){return dot(v,vec4(255./256.)/vec4(16777216.,65536.,256.,1.));}
 float grain(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
 float bank(vec3 p){
  vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(mix(grain(i),grain(i+vec3(1.,0.,0.)),f.x),mix(grain(i+vec3(0.,1.,0.)),grain(i+vec3(1.,1.,0.)),f.x),f.y),
   mix(mix(grain(i+vec3(0.,0.,1.)),grain(i+vec3(1.,0.,1.)),f.x),mix(grain(i+vec3(0.,1.,1.)),grain(i+1.),f.x),f.y),f.z);
 }
 float sunAt(vec3 world){
  if(hasShade<.5)return 1.;
  vec4 p=toShade*vec4(world,1.);vec3 q=p.xyz/p.w;
  vec2 rim=abs(q.xy-.5);
  float inside=1.-smoothstep(.44,.498,max(rim.x,rim.y));
  if(inside<=0.||q.z>1.)return 1.;
  return mix(1.,step(q.z-.0009,unpackDepth(texture2D(shadeMap,q.xy))),inside);
 }
 void main(){
  vec4 p=unproject*vec4(screenUV*2.-1.,texture2D(depthImage,screenUV).r*2.-1.,1.);
  vec3 view=p.xyz/max(.00005,p.w);
  vec3 eye=viewToWorld[3].xyz,ray=mat3(viewToWorld)*view;
  float range=length(ray);ray/=max(.001,range);
  float end=min(range,reach);
  float jitter=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  // Dust throws most light forward, so beams glow when looking sunward.
  float c=dot(ray,sunDirection),g=.62;
  float phase=.32+.62*(1.-g*g)/pow(max(.02,1.+g*g-2.*g*c),1.5)*.28;
  float light=0.,shade=0.,clear=1.,previous=0.;
  for(int i=0;i<18;i++){
   float f=(float(i)+jitter)/18.,at=end*f*f+.05,step=at-previous;previous=at;
   vec3 world=eye+ray*at;
   float density=.0014*exp(-max(0.,world.y)*.055)*(.55+.9*bank(world*.045+vec3(-drift,.0,-drift*.2)));
   float open=sunAt(world),take=density*step*amount;
   light+=clear*take*open;shade+=clear*take;clear*=exp(-take);
  }
  gl_FragColor=vec4(light*phase,shade,clear,1.);
 }
 `)
 const smooth=pass({image:{value:null},stride:{value:new T.Vector2()}},`
 varying vec2 screenUV;uniform sampler2D image;uniform vec2 stride;
 void main(){
  vec4 sum=texture2D(image,screenUV)*.24;
  sum+=(texture2D(image,screenUV+stride)+texture2D(image,screenUV-stride))*.2;
  sum+=(texture2D(image,screenUV+2.*stride)+texture2D(image,screenUV-2.*stride))*.12;
  sum+=(texture2D(image,screenUV+3.*stride)+texture2D(image,screenUV-3.*stride))*.06;
  gl_FragColor=sum;
 }`)
 const bright=pass({
  image:{value:colorTarget.texture}, pixel:{value:new T.Vector2()}
 },`
 varying vec2 screenUV;
 uniform sampler2D image;
 uniform vec2 pixel;
 // Weigh each tap by its own brightness, so one hot pixel cannot flicker.
 vec3 highlights(vec2 uv){
  vec3 color=min(texture2D(image,uv).rgb,vec3(18.));
  float peak=max(max(color.r,color.g),color.b);
  return color*smoothstep(1.20,2.9,peak)/(1.+.35*peak);
 }
 void main(){
  vec3 glow=highlights(screenUV)*.28;
  for(int i=0;i<4;i++){
   vec2 side=vec2(i<2?-1.:1.,mod(float(i),2.)*2.-1.);
   glow+=highlights(screenUV+pixel*side*.5)*.12+highlights(screenUV+pixel*side)*.06;
  }
  gl_FragColor=vec4(glow,1.);
 }
 `)
 // A lens scatters light at every scale at once: a tight halo, a soft disk and
 // a faint wide veil. Halve the picture four times, then gather it back up.
 const veil=Array.from({length:4},()=>new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthBuffer:false}))
 const shrink=pass({image:{value:null},pixel:{value:new T.Vector2()}},`
 varying vec2 screenUV;uniform sampler2D image;uniform vec2 pixel;
 void main(){
  vec3 sum=texture2D(image,screenUV).rgb*.25;
  sum+=(texture2D(image,screenUV+pixel).rgb+texture2D(image,screenUV-pixel).rgb+texture2D(image,screenUV+pixel*vec2(1.,-1.)).rgb+texture2D(image,screenUV+pixel*vec2(-1.,1.)).rgb)*.125;
  sum+=(texture2D(image,screenUV+pixel*vec2(1.8,0.)).rgb+texture2D(image,screenUV-pixel*vec2(1.8,0.)).rgb+texture2D(image,screenUV+pixel*vec2(0.,1.8)).rgb+texture2D(image,screenUV-pixel*vec2(0.,1.8)).rgb)*.0625;
  gl_FragColor=vec4(sum,1.);
 }`)
 const gather=pass({image:{value:null},pixel:{value:new T.Vector2()},weight:{value:1}},`
 varying vec2 screenUV;uniform sampler2D image;uniform vec2 pixel;uniform float weight;
 void main(){
  vec3 sum=texture2D(image,screenUV).rgb*.25;
  for(int i=0;i<4;i++){
   vec2 side=vec2(i<2?-1.:1.,mod(float(i),2.)*2.-1.);
   sum+=texture2D(image,screenUV+pixel*side).rgb*.0625;
   sum+=texture2D(image,screenUV+pixel*(i<2?vec2(side.y,0.):vec2(0.,side.y))).rgb*.125;
  }
  gl_FragColor=vec4(sum*weight,1.);
 }`)
 gather.blending=T.AdditiveBlending;gather.transparent=true
 const uniforms={
  image:{value:colorTarget.texture}, depthImage:{value:colorTarget.depthTexture}, glow:{value:glowTarget.texture}, shadeImage:{value:shadeTarget.texture}, airImage:{value:airTarget.texture}, sunColor:{value:new T.Color()}, exposure:{value:1},
  carry:{value:new T.Vector4()}, heading:{value:new T.Vector2(0,1)},
  size:{value:new T.Vector2()}, projection:{value:new T.Matrix4()}, unproject:{value:new T.Matrix4()},
  viewToWorld:{value:new T.Matrix4()}, previous:{value:new T.Matrix4()},
  hazeColor:{value:new T.Color()}, sunDirection:{value:new T.Vector3()},
  storm:{value:0}, blur:{value:0}, phase:{value:0}, road:{value:0}, air:{value:0}
 }
 const composite=pass(uniforms,`
 varying vec2 screenUV;
 uniform sampler2D image,depthImage,glow,shadeImage,airImage;
 uniform vec3 sunColor;
 uniform float exposure;
 // World position of the player's vehicle, switched on by w, and its heading.
 uniform vec4 carry;
 uniform vec2 heading;
 uniform mat4 projection,unproject,viewToWorld,previous;
 uniform vec2 size;
 uniform vec3 hazeColor,sunDirection;
 uniform float storm,blur,phase,road,air;
 vec3 atDepth(vec2 uv,float depth){
  vec4 point=unproject*vec4(uv*2.-1.,depth*2.-1.,1.);
  return point.xyz/max(.00005,point.w);
 }
 float depthAt(vec2 uv){return texture2D(depthImage,uv).r;}
 bool inside(vec2 uv){return all(greaterThan(uv,vec2(.002)))&&all(lessThan(uv,vec2(.998)));}
 vec2 toScreen(vec3 position){
  vec4 clip=projection*vec4(position,1.);
  return clip.xy/clip.w*.5+.5;
 }
 float hash(vec2 uv){return fract(sin(dot(uv,vec2(41.61,121.53)))*43911.2);}
 // Only smooth, upward-facing near-road geometry receives SSR. The ray
 // marches through the current depth buffer and fades towards screen edges.
 vec3 reflectedRoad(vec2 uv,vec3 point,vec3 normal,vec3 original){
  if(road<.5||point.z> -1.2||point.z< -42.)return original;
  vec3 worldNormal=mat3(viewToWorld)*normal;
  if(worldNormal.y<.92)return original;
  vec3 worldPoint=(viewToWorld*vec4(point,1.)).xyz;
  if(abs(worldPoint.y)>.38)return original;
  float neutral=1.-smoothstep(.035,.19,max(original.r,max(original.g,original.b))-min(original.r,min(original.g,original.b)));
  float strength=neutral*mix(.022,.27,storm);
  if(strength<.014)return original;
  vec3 ray=reflect(normalize(point),normal);
  vec3 start=point+normal*.055;
  float last=0.;
  for(int i=1;i<=12;i++){
   float distance=.29*float(i)+.115*float(i*i);
   vec3 samplePoint=start+ray*distance;
   if(samplePoint.z>-.2)break;
   vec2 sampleUV=toScreen(samplePoint);
   if(!inside(sampleUV))break;
   float gap=atDepth(sampleUV,depthAt(sampleUV)).z-samplePoint.z;
   if(gap>=0.){
    // Refine the first depth crossing and reject sky/foreground
    // discontinuities when no actual surface was reached.
    float low=last, high=distance;
    for(int step=0;step<4;step++){
     float mid=(low+high)*.5;
     vec3 probe=start+ray*mid;
     vec2 probeUV=toScreen(probe);
     float separation=atDepth(probeUV,depthAt(probeUV)).z-probe.z;
     if(separation>=0.)high=mid; else low=mid;
    }
    samplePoint=start+ray*high;
    sampleUV=toScreen(samplePoint);
    gap=atDepth(sampleUV,depthAt(sampleUV)).z-samplePoint.z;
    // Reject silhouettes where the ray jumps across a foreground edge.
    // Shorter thickness keeps bumper and wheel highlights off open sky.
    float tolerance=.095+.032*high;
    if(gap>=0.&&gap<tolerance&&depthAt(sampleUV)<.99999){
     float confidence=1.-smoothstep(tolerance*.44,tolerance,gap);
     float edge=smoothstep(.0,.14,min(min(sampleUV.x,sampleUV.y),min(1.-sampleUV.x,1.-sampleUV.y)));
     float fresnel=pow(1.-clamp(dot(-normalize(point),normal),0.,1.),5.);
     vec2 spread=vec2(1.,.45)*(1.+high*.15)/size;
     vec3 reflection=texture2D(image,sampleUV).rgb*.64
      +(texture2D(image,sampleUV-spread).rgb+texture2D(image,sampleUV+spread).rgb)*.18;
     return mix(original,reflection,confidence*edge*strength*(.41+.59*fresnel));
    }
   }
   last=distance;
  }
  return original;
 }
 vec2 dropletRefraction(vec2 uv){
  vec2 scale=vec2(38.*size.x/size.y,38.);
  vec2 grid=uv*scale;
  grid.y+=phase*.45+hash(vec2(floor(grid.x),3.))*.68;
  vec2 cell=floor(grid);
  float seed=hash(cell);
  vec2 bead=fract(grid)-vec2(.19+seed*.62,.48);
  bead.y*=.68;
  float lens=1.-smoothstep(.065,.21,length(bead));
  return uv+bead*lens*storm*.53/scale*step(.49,seed);
 }
 void main(){
  vec2 uv=screenUV;
  if(storm>.1)uv=dropletRefraction(uv);
  uv=clamp(uv,vec2(.5)/size,1.-vec2(.5)/size);
  float depth=depthAt(uv);
  vec3 point=atDepth(uv,depth);
  vec3 dx=dFdx(point),dy=dFdy(point);
  vec3 surface=cross(dx,dy);
  float area=dot(surface,surface);
  vec3 rgb=texture2D(image,uv).rgb;
  if(depth<1.&&point.z> -6500.){
   vec3 worldPoint=(viewToWorld*vec4(point,1.)).xyz;
   if(blur>.0&&point.z< -1.65){
    // The player's own vehicle travels with the lens, so it never smears.
    vec3 own=worldPoint-carry.xyz;
    vec2 body=abs(vec2(own.x*heading.y-own.z*heading.x,own.x*heading.x+own.z*heading.y));
    float riding=carry.w*step(body.x,1.42)*step(body.y,3.25)*step(.045,own.y)*step(own.y,3.4);
    vec4 last=previous*vec4(worldPoint,1.);
    vec2 movement=last.w>.1?(last.xy/last.w*.5+.5-uv)*blur*(1.-riding):vec2(0.);
    // A half-open shutter, capped so signs and turns stay readable.
    movement*=min(1.,.022/max(.00001,length(movement*vec2(size.x/size.y,1.))));
    if(dot(movement*size,movement*size)>.4){
     float tolerance=.14+.021*length(point),total=1.;
     float offset=hash(gl_FragCoord.xy)-.5;
     vec3 sum=rgb;
     for(int i=1;i<9;i++){
      float t=(float(i)+offset)/9.;
      vec2 tap=uv+movement*(t-.35);
      if(!inside(tap))continue;
      vec3 there=atDepth(tap,depthAt(tap));
      // Keep dashboard edges and anything crossing in front of the lens clean.
      float same=1.-smoothstep(tolerance,tolerance*3.,point.z-there.z<0.?there.z-point.z:.35*(point.z-there.z));
      vec3 away=(viewToWorld*vec4(there,1.)).xyz-carry.xyz;
      vec2 side=abs(vec2(away.x*heading.y-away.z*heading.x,away.x*heading.x+away.z*heading.y));
      same*=1.-carry.w*step(side.x,1.42)*step(side.y,3.25)*step(.045,away.y)*step(away.y,3.4);
      sum+=min(texture2D(image,tap).rgb,vec3(6.))*same;total+=same;
     }
     rgb=sum/total;
    }
   }
   if(area>1.e-15&&point.z> -56.&&max(length(dx),length(dy))<1.6){
    vec3 normal=surface*inversesqrt(area);
    rgb=reflectedRoad(uv,point,normal,rgb);
   }
   // Shade the crevice, not the sunlit face around it: bright surfaces are
   // mostly direct light, which contact shade does not touch.
   float contact=texture2D(shadeImage,uv).r;
   float lit=smoothstep(.55,1.5,dot(rgb,vec3(.3,.59,.11)));
   rgb*=mix(vec3(contact),vec3(1.),.45*lit)+vec3(.028,.012,.0)*(1.-contact);
   // Exponential height density, analytically integrated along the view ray.
   float distance=length(point);
   float low=min(worldPoint.y,viewToWorld[3].y);
   float heightChange=abs(worldPoint.y-viewToWorld[3].y)*.12;
   float falloff=heightChange>.001?(1.-exp(-heightChange))/heightChange:1.;
   float absorption=exp(-max(-2.,low)*.12)*falloff*distance*mix(.00028,.0051,storm);
   float glare=pow(max(0.,dot(normalize(worldPoint-viewToWorld[3].xyz),sunDirection)),10.);
   // Aerial surfaces already carry this haze. Add only the sun's own veil.
   float fog=(1.-exp(-absorption))*mix(1.,.10,air);
   rgb=mix(rgb,hazeColor*(.85+.37*glare),fog);
  }
  // Lit dust adds sun, shaded dust only veils. Both come from the same march.
  vec3 dustAir=texture2D(airImage,uv).rgb;
  rgb=rgb*dustAir.b+hazeColor*dustAir.g*.30+sunColor*dustAir.r;
  rgb+=texture2D(glow,screenUV).rgb*mix(.115,.070,air);
  // Slight falloff toward the corners, as through any real lens.
  vec2 corner=(screenUV-.5)*vec2(min(1.25,size.x/size.y),1.);
  rgb*=1.-.13*smoothstep(.18,.85,dot(corner,corner)*2.);
  // ACES filmic: the same fitted curve the engine uses when drawing direct, so
  // both paths agree. Highlights roll off and keep their hue; blacks stay open.
  rgb*=exposure/.6;
  rgb=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777)*rgb;
  rgb=(rgb*(rgb+.0245786)-.000090537)/(rgb*(.983729*rgb+.4329510)+.238081);
  rgb=clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*rgb,0.,1.);
  rgb=mix(rgb*12.92,1.055*pow(rgb,vec3(.41666))-.055,step(.0031308,rgb));
  // Break the last bit up so a clear sky never steps from tone to tone.
  rgb+=(hash(gl_FragCoord.xy+.37)-.5)/255.;
  gl_FragColor=vec4(rgb,1.);
 }
 `)
 // Leaves, wires and thin trim are cut from textures or are narrower than a
 // pixel, which multisampling cannot help. Find their edges in the developed
 // picture and blend along them.
 const finish=pass({image:{value:null},pixel:{value:new T.Vector2()}},`
 varying vec2 screenUV;uniform sampler2D image;uniform vec2 pixel;
 float tone(vec3 c){return dot(c,vec3(.299,.587,.114));}
 void main(){
  vec3 here=texture2D(image,screenUV).rgb;
  float m=tone(here);
  float a=tone(texture2D(image,screenUV+pixel*vec2(-1.,-1.)).rgb),b=tone(texture2D(image,screenUV+pixel*vec2(1.,-1.)).rgb);
  float c=tone(texture2D(image,screenUV+pixel*vec2(-1.,1.)).rgb),d=tone(texture2D(image,screenUV+pixel*vec2(1.,1.)).rgb);
  float low=min(m,min(min(a,b),min(c,d))),high=max(m,max(max(a,b),max(c,d)));
  if(high-low<max(.035,high*.11)){gl_FragColor=vec4(here,1.);return;}
  vec2 along=vec2(-((a+b)-(c+d)),(a+c)-(b+d));
  float ease=max((a+b+c+d)*.03125,.0078125);
  along=clamp(along/(min(abs(along.x),abs(along.y))+ease),-6.,6.)*pixel;
  vec3 close=.5*(texture2D(image,screenUV-along/6.).rgb+texture2D(image,screenUV+along/6.).rgb);
  vec3 wide=close*.5+.25*(texture2D(image,screenUV-along*.5).rgb+texture2D(image,screenUV+along*.5).rgb);
  float t=tone(wide);
  gl_FragColor=vec4(mix(here,t<low||t>high?close:wide,.82),1.);
 }`)
 const developed=new T.WebGLRenderTarget(1,1,{depthBuffer:false})
 const drawingSize=new T.Vector2(), worldToClip=new T.Matrix4()
 const previousPosition=new T.Vector3(),previousRotation=new T.Quaternion()
 let previousFov=0
 const reducedMotion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')
 let previousTime=-1
 function run(material,target){quad.material=material;renderer.setRenderTarget(target);renderer.render(root,camera)}
 function draw(scene, view, {time,rain,speed,ground,fromAir,sun,lamp,own,frame}){
  // A photograph names its own size. The live view follows the canvas.
  if(frame)drawingSize.set(frame.width,frame.height)
  else renderer.getDrawingBufferSize(drawingSize)
  const scale=Math.min(1,Math.sqrt(3800000/Math.max(1,drawingSize.x*drawingSize.y)))
  const width=Math.max(1,Math.floor(drawingSize.x*scale))
  const height=Math.max(1,Math.floor(drawingSize.y*scale))
  const resized=colorTarget.width!==width||colorTarget.height!==height
  if(resized){
   colorTarget.setSize(width,height);developed.setSize(width,height)
   glowTarget.setSize(Math.max(1,width>>2),Math.max(1,height>>2))
   veil.forEach((level,i)=>level.setSize(Math.max(1,width>>i+3),Math.max(1,height>>i+3)))
   for(const target of [airTarget,airSoft])target.setSize(Math.max(1,width>>2),Math.max(1,height>>2))
   for(const target of [shadeTarget,softTarget])target.setSize(Math.max(1,width>>1),Math.max(1,height>>1))
  }
  const destination=renderer.getRenderTarget()
  try{
   renderer.setRenderTarget(colorTarget)
   renderer.render(scene,view)
   worldToClip.multiplyMatrices(view.projectionMatrix,view.matrixWorldInverse)
   uniforms.projection.value.copy(view.projectionMatrix)
   uniforms.unproject.value.copy(view.projectionMatrixInverse)
   uniforms.viewToWorld.value.copy(view.matrixWorld)
   uniforms.size.value.set(width,height)
   uniforms.hazeColor.value.copy(scene.fog.color)
   uniforms.sunDirection.value.copy(sun)
   uniforms.storm.value=rain?1:0
   uniforms.road.value=ground||(fromAir&&view.position.y<19)?1:0
   uniforms.air.value=fromAir?1:0
   uniforms.phase.value=time
   if(own&&!fromAir){uniforms.carry.value.set(own.x,own.lift||0,own.z,1);uniforms.heading.value.set(own.dx,own.dz)}
   else uniforms.carry.value.w=0
   const continuous=!resized&&previousTime>=0&&time-previousTime>0&&time-previousTime<.12
    && previousPosition.distanceToSquared(view.position)<Math.max(1.9,speed*.15)**2
    && Math.abs(previousRotation.dot(view.quaternion))>.997 && Math.abs(previousFov-view.fov)<.65
   // Cap aerial blur so that narrow parapets and the map stay legible.
   const velocity=fromAir&&continuous?previousPosition.distanceTo(view.position)/(time-previousTime):speed
   uniforms.blur.value=continuous&&!reducedMotion?.matches ?
     (fromAir?.21*Math.min(1,Math.max(0,(velocity-21)/35)):Math.min(.9,Math.max(0,(velocity-5)/17))) : 0
   bright.uniforms.pixel.value.set(1/glowTarget.width,1/glowTarget.height)
   for(const p of [occlude,soften])p.uniforms.unproject.value.copy(view.projectionMatrixInverse)
   occlude.uniforms.projection.value.copy(view.projectionMatrix)
   occlude.uniforms.size.value.set(shadeTarget.width,shadeTarget.height)
   run(occlude,shadeTarget)
   soften.uniforms.image.value=shadeTarget.texture
   soften.uniforms.stride.value.set(1.35/shadeTarget.width,0)
   run(soften,softTarget)
   soften.uniforms.image.value=softTarget.texture
   soften.uniforms.stride.value.set(0,1.35/shadeTarget.height)
   run(soften,shadeTarget)
   dust.uniforms.unproject.value.copy(view.projectionMatrixInverse)
   dust.uniforms.viewToWorld.value.copy(view.matrixWorld)
   dust.uniforms.sunDirection.value.copy(sun)
   const cast=lamp?.shadow?.map?.texture
   dust.uniforms.hasShade.value=cast?1:0
   if(cast){dust.uniforms.shadeMap.value=cast;dust.uniforms.toShade.value.copy(lamp.shadow.matrix)}
   // Rain has its own weather. The dust settles out of it completely.
   dust.uniforms.amount.value=rain?0:fromAir?.45:1
   dust.uniforms.reach.value=fromAir?420:130
   dust.uniforms.drift.value=reducedMotion?.matches?0:time*.045
   uniforms.sunColor.value.copy(lamp?.color||uniforms.hazeColor.value).multiplyScalar(rain?0:1.15)
   run(dust,airTarget)
   smooth.uniforms.image.value=airTarget.texture;smooth.uniforms.stride.value.set(1/airTarget.width,0)
   run(smooth,airSoft)
   smooth.uniforms.image.value=airSoft.texture;smooth.uniforms.stride.value.set(0,1/airTarget.height)
   run(smooth,airTarget)
   quad.material=bright
   renderer.setRenderTarget(glowTarget)
   renderer.render(root,camera)
   let above=glowTarget
   for(const level of veil){
    shrink.uniforms.image.value=above.texture;shrink.uniforms.pixel.value.set(1/above.width,1/above.height)
    run(shrink,level);above=level
   }
   // Add each level into the next larger one without clearing it first.
   const clearing=renderer.autoClear
   renderer.autoClear=false
   try{
    for(let i=veil.length-1;i>=0;i--){
     const below=veil[i],into=i?veil[i-1]:glowTarget
     gather.uniforms.image.value=below.texture;gather.uniforms.pixel.value.set(1/below.width,1/below.height)
     gather.uniforms.weight.value=[.95,.85,.75,.65][i]
     run(gather,into)
    }
   }finally{renderer.autoClear=clearing}
   uniforms.exposure.value=renderer.toneMappingExposure
   run(composite,developed)
   finish.uniforms.image.value=developed.texture
   finish.uniforms.pixel.value.set(1/width,1/height)
   quad.material=finish
   renderer.setRenderTarget(destination)
   renderer.render(root,camera)
   uniforms.previous.value.copy(worldToClip)
   previousPosition.copy(view.position)
   previousRotation.copy(view.quaternion)
   previousFov=view.fov
   previousTime=time
  }finally{
   if(renderer.getRenderTarget()!==destination)renderer.setRenderTarget(destination)
  }
 }
 return {
  draw,
  get scene(){return colorTarget},
  samples(n){if(colorTarget.samples!==n){colorTarget.dispose();colorTarget.samples=n;previousTime=-1}},
  reset(){previousTime=-1},
  dispose(){for(const x of [developed,finish,...veil,shrink,gather,shadeTarget,softTarget,airTarget,airSoft,occlude,soften,dust,smooth])x.dispose();colorTarget.dispose();glowTarget.dispose();bright.dispose();composite.dispose();quad.geometry.dispose()}
 }
}
