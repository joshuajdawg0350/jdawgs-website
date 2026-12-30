'use strict';
// A local practice globe. No live addresses, geo permission, account or API calls.
function Globe(){
 const holder=document.getElementById('planet'),earth=document.getElementById('earth'),pin=document.getElementById('spring'),home=document.getElementById('home')
 let draw=new T.WebGLRenderer({canvas:earth,alpha:true,antialias:true,powerPreference:'low-power'})
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(40,1,.03,15),group=new T.Group()
 scene.add(group);cam.position.z=3.39;cam.updateMatrixWorld()
 let uploaded=false,firstFrame=true
 const globeMap=new T.TextureLoader().load('earth.jpg',()=>{uploaded=true})
 globeMap.anisotropy=2
 const globe=new T.Mesh(new T.SphereGeometry(1,84,56),new T.ShaderMaterial({
  uniforms:{globeMap:{value:globeMap}},
  vertexShader:'varying vec2 point; varying vec3 basis;void main(){point=uv;basis=normalMatrix*normal; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader:`uniform sampler2D globeMap;
   varying vec2 point; varying vec3 basis;
   void main(){
     vec3 v=normalize(basis);
     vec3 raw=texture2D(globeMap,point).rgb;
     float warm=smoothstep(.24,.9,raw.r);
     float edge=1.-clamp((v.z-.294)*1.405,0.,1.);
     float dawn=max(0.,dot(v,normalize(vec3(.65,.94,.34))));
     vec3 c=raw*vec3(.95,1.44,2.04)+vec3(.07,.158,.31)*dawn*dawn;
     c+=vec3(.032,.218,.645)*pow(edge,2.)*(.56+dawn);
     c=mix(c,raw*vec3(1.51,1.08,.644)+vec3(.025),warm);
     c+=pow(edge,13.)*vec3(.41,.81,1.)*(.73+.31*dawn);
     gl_FragColor=vec4(c,1.);
    }`
 }))
 group.add(globe)
 function geo(lat,lon,r=1.005){let a=lat*PI/180,b=lon*PI/180;return new V(cos(b)*cos(a)*r,sin(a)*r,-sin(b)*cos(a)*r)}
 let focus=geo(37.209,-93.292,1.012)
 for(let [a,b] of [[33,-116],[43,-77],[49,-123],[31,-86],[42,-87],[30,-97]]){
  let p=geo(a,b)
  let arc=new T.QuadraticBezierCurve3(p,focus.clone().lerp(p,.5).normalize().multiplyScalar(1.064),focus)
  group.add(new T.Line(new T.BufferGeometry().setFromPoints(arc.getPoints(32)),new T.LineBasicMaterial({color:0x63ccff,transparent:true,opacity:.46})))
  let spot=new T.Mesh(new T.SphereGeometry(.0065,6,5),new T.MeshBasicMaterial({color:0x80e9ff}));spot.position.copy(p);group.add(spot)
 }
 const moon=new T.Group();scene.add(moon)
 for(let j of [-1,1]){
  let line=[],v=new V()
  for(let i=0;i<=116;i++){let b=TW*i/116;line.push(new V(1.131*cos(b),.228*sin(b),1.14*sin(b)).applyAxisAngle(new V(0,0,1),.52*j))}
  let path=new T.Line(new T.BufferGeometry().setFromPoints(line),new T.LineBasicMaterial({color:0x91ccff,opacity:.26,transparent:true}));moon.add(path)
 }
 let prev=0,w=0,z=0,off=0,start=null,still=matchMedia('(prefers-reduced-motion:reduce)').matches
 earth.onpointerdown=e=>{start=[off,e.clientX];earth.setPointerCapture(e.pointerId)}
 earth.onpointermove=e=>{if(start)off=sat(start[0]+.005*(e.clientX-start[1]),-.72,.72)}
 earth.onlostpointercapture=earth.onpointerup=earth.onpointercancel=()=>start=null
 function run(time){
  requestAnimationFrame(run)
  if(!uploaded||home.hidden||document.hidden||time-prev<45)return
  let dt=Math.min(80,time-prev)*.001;prev=time;let width=holder.clientWidth
  if(!width)return
  if(w!==width){w=width;draw.setPixelRatio(Math.min(devicePixelRatio,1.67,1060/w));draw.setSize(w,w,false)}
  if(!start)off*=Math.pow(.386,dt)
  if(!still)z+=dt;
  group.rotation.set(.50+.018*cos(z*.168),.08+.157*sin(z*.209)+off,-.076)
  moon.rotation.z=.293+.134*sin(z*.267)
  draw.render(scene,cam)
  if(firstFrame){holder.classList.add('rendered');firstFrame=false}
  let p=focus.clone().applyMatrix4(group.matrixWorld).project(cam)
  pin.style.left=(50+p.x*50)+'%';pin.style.top=(50-p.y*50)+'%'
 }
 requestAnimationFrame(run)
}
