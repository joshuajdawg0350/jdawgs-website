'use strict'
// Springfield-Branson National sits about 8.6 km west and 4.1 km north
// of the square. These are scenic traffic patterns, not live flight tracks.
function AirportTraffic(T,scene){
 const V=T.Vector3,up=new V(0,1,0),tau=Math.PI*2
 const traffic=new T.Group()
 traffic.name='SGF • regional air traffic'
 scene.add(traffic)
 const weather={value:0}
 function jet(name,accent,scale){
   // The nose points along local +Z. Merge all skin, fins, nacelles
   // and cabin details into one indexed airframe before the first frame.
   const pos=[],col=[],ix=[],tint=new T.Color()
   function vertex(x,y,z,c){
     tint.set(c);pos.push(x,y,z);col.push(tint.r,tint.g,tint.b)
     return pos.length/3-1
   }
   const white=0xe9eef0,steel=0x9daeb9,dark=0x1a2938
   function hull(x,y,sections,count=14){
     let prev
     for(const [z,r,h,dy,color] of sections){
       const base=pos.length/3
       for(let i=0;i<count;i++){
         const a=i*tau/count
         vertex(x+r*Math.cos(a),y+dy+h*Math.sin(a),z,color)
         if(prev!=null){
           const n=(i+1)%count
           ix.push(prev+i,prev+n,base+i,prev+n,base+n,base+i)
         }
       }
       prev=base
     }
   }
   function panel(points,color){
     const first=pos.length/3
     for(const [x,y,z] of points)vertex(x,y,z,color)
     for(let i=2;i<points.length;i++)ix.push(first,first+i-1,first+i)
   }
   hull(0,0,[[-18,.05,.06,.84,accent],[-16,.54,.51,.7,accent],[-11,1.34,1.42,.21,accent],[-8,1.63,1.72,0,white],[11.6,1.63,1.72,0,white],[14,1.51,1.52,-.08,white],[15.8,1.22,1.04,-.27,white],[17.25,.61,.51,-.4,white],[17.72,0,0,-.43,white]])
   for(const s of [-1,1]){
     const side=(points,color)=>panel(points.map(([x,y,z])=>[s*x,y,z]),color)
     side([[.02,1.43,14],[1.36,.84,13.48],[1.42,.42,14.8],[.02,.74,15.96]],dark)
     for(let j=0;j<24;j++){
       const z=-8.1+j*.843
       side([[1.646,.13,z],[1.646,.13,z+.39],[1.596,.59,z+.39],[1.596,.59,z]],dark)
     }
     side([[1.64,-.14,-8],[1.64,-.14,12],[1.52,-.69,12],[1.52,-.69,-8]],accent)
     side([[.87,-.92,4.5],[14.6,.48,-3.27],[14.6,.49,-4.74],[5.12,-.79,-3.45],[.87,-.92,-4.7]],steel)
     side([[1,-1.15,4.5],[14.6,.43,-3.27],[14.6,.43,-4.74],[5.12,-.95,-3.45],[1,-1.15,-4.7]],0x768997)
     side([[1,-1.15,4.5],[14.6,.43,-3.27],[14.6,.48,-3.27],[1,-.92,4.5]],white)
     side([[14.6,.43,-3.27],[15.16,2.34,-4.55],[15.16,2.34,-5.1],[14.6,.43,-4.74]],accent)
     side([[.23,.81,-12.1],[5.86,1.47,-15.77],[5.86,1.47,-17.18],[.23,.81,-16.4]],white)
     side([[4.48,-.41,2.9],[4.48,-1.57,4.3],[4.48,-1.57,.66],[4.48,-.48,-.95]],steel)
     hull(s*4.48,-1.87,[[.45,0,0,0,dark],[.51,.61,.61,0,dark],[1.1,.78,.78,0,steel],[1.55,1,1,0,accent],[4.3,1.02,1.02,0,accent],[4.42,.92,.92,0,white],[4.39,.83,.83,0,dark],[4.18,0,0,0,dark]],10)
   }
   panel([[0,.87,-9.5],[0,5.94,-15.02],[0,5.94,-17.31],[0,.87,-16.64]],accent)
   panel([[0,5.94,-15.02],[0,6.36,-15.37],[0,6.36,-17.39],[0,5.94,-17.31]],white)
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   g.setAttribute('color',new T.Float32BufferAttribute(col,3))
   g.setIndex(ix);g.computeVertexNormals()
   const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,fog:false,roughness:.34,metalness:.22,envMapIntensity:.8})
   mat.onBeforeCompile=shader=>{
     shader.uniforms.airRain=weather
     shader.vertexShader='varying float airRange;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nairRange=length(mvPosition.xyz);')
     shader.fragmentShader='varying float airRange;uniform float airRain;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
       float d=airRange;
       float mist=1.-exp(-d*mix(.000155,.00057,airRain));
       outgoingLight=mix(outgoingLight,mix(vec3(.55,.716,.84),vec3(.31,.39,.46),airRain),mist);
       #include <opaque_fragment>
     `)
   }
   const body=new T.Mesh(g,mat)
   body.name=name;body.scale.setScalar(scale);traffic.add(body)
   const lamps=new T.BufferGeometry()
   lamps.setAttribute('position',new T.Float32BufferAttribute([15.16,2.34,-4.66,-15.16,2.34,-4.66,0,1.8,1.8,0,-1.79,-1,0,.83,-18],3))
   const flash={value:0}
   body.add(new T.Points(lamps,new T.ShaderMaterial({
     uniforms:{flash,airRain:weather},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
     vertexShader:`
       varying vec3 bulb; uniform float flash,airRain;
       void main(){
         vec4 p=modelViewMatrix*vec4(position,1.);
         float d=length(p.xyz);
         float k=1.-smoothstep(1000.,mix(4800.,2200.,airRain),d);
         bulb=position.z< -17.?vec3(.96):position.x< -1.?vec3(.02,.9,.22):vec3(1.,.06,.02);
         bulb*=k*(abs(position.x)<1.&&position.z> -17.?flash:.67);
         gl_Position=projectionMatrix*p;
         gl_PointSize=clamp(3400./max(1.,d),1.,6.);
       }`,
     fragmentShader:`varying vec3 bulb; void main(){ gl_FragColor=vec4(bulb,1.-smoothstep(.04,.5,length(gl_PointCoord-.5))); }`
   })))
   return {body,flash}
 }
 function flight(craft,points,offset,speed){
   const path=new T.CatmullRomCurve3(points.map(p=>new V(...p)))
   path.arcLengthDivisions=480
   const distance=path.getLength(),step=speed/distance
   const p=new V(),q=new V(),forward=new V(),right=new V(),top=new V(),basis=new T.Matrix4()
   const clamp=u=>Math.max(0,Math.min(1,u))
   return time=>{
     const u=(((time+offset)%540+540)%540)*step
     const {body,flash}=craft
     body.visible=u<1
     if(!body.visible)return
     path.getPointAt(u,body.position)
     body.position.y=Math.max(3,body.position.y)
     path.getPointAt(clamp(u-step*2),p)
     path.getPointAt(clamp(u+step*2),q)
     forward.subVectors(q,p).normalize()
     right.crossVectors(up,forward).normalize()
     top.crossVectors(forward,right)
     body.quaternion.setFromRotationMatrix(basis.makeBasis(right,top,forward))
     // Lateral acceleration over a four-second sample sets coordinated bank.
     const lateral=p.add(q).addScaledVector(body.position,-2).dot(right)*.25
     body.rotateZ(-Math.max(-.46,Math.min(.46,Math.atan(lateral/9.81))))
     body.rotateX(-.034*Math.min(1,body.position.y/42))
     flash.value=Math.pow(Math.max(0,Math.cos((time+offset)*tau*.82)),24)
   }
 }
 // Turn east after clearing runway 14. An arriving regional jet later
 // passes northbound, then turns west onto the base leg for runway 20.
 const departure=[
   [-9040,3,-4620],[-8550,4,-4020],[-7890,71,-3210],[-6570,205,-1680],[-5320,315,-810],[-3550,435,-470],[-860,586,-390],[1570,723,-145],[5360,1070,795],[15600,1970,4310]
 ]
 const arrival=[
   [4940,1350,15500],[2490,890,6150],[840,672,1780],[320,605,-700],[310,552,-3960],[-120,530,-7360],[-1830,510,-9670],[-3900,458,-9970],[-6110,338,-8730],[-7270,170,-6870],[-8035,53,-4890],[-8390,3,-3970],[-8620,3,-3370]
 ]
 // Stagger three services per circuit. Only the aircraft near the
 // city need to draw, the turnaround happens out beyond the route.
 const flights=[]
 for(let i=0;i<3;i++){
   flights.push(flight(jet('SGF • eastbound departure '+(i+1),[0x175083,0x156b62,0x173670][i],1.09),departure,[160,340,442][i],98))
   flights.push(flight(jet('SGF • inbound regional '+(i+1),[0x9d3438,0x245977,0xab6726][i],.91),arrival,87+180*i,91))
 }
 // North-side climb crosses the J-Dog’s view just after roof lift.
 flights.push(flight(jet('SGF • north departure',0x174c68,1.04),[
   [-8620,3,-3370],[-8320,7,-4190],[-7810,88,-5130],[-6560,186,-5650],[-4600,285,-5350],
   [-2420,364,-4600],[490,561,-3990],[4260,839,-3850],[14200,1490,-2550]
 ],69,98))
 return function update(time,rain){
   weather.value=rain?1:0
   for(const move of flights)move(time)
 }
}
