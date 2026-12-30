// Park Central Square. Coordinates in the same local metre grid as Streets.
// Plan based on © OpenStreetMap contributors, ODbL. See qa/square-plaza.md.
function SquarePlaza({T,scene,box,shape,post,plane,quad,batch,tree,cyl,cone,ball,smallLeaf,crown,concrete,sign,tile,ink}){
 const plan={
  bollard:[[-39.33,8.66],[-39.0,12.66],[-37.57,16.54],[-34.75,19.78],[-30.88,21.84],[-26.3,22.5],[-21.98,22.71],[6.08,23.15],[10.46,23.27],[14.53,22.83],[18.58,21.11],[21.44,18.52],[23.37,14.53],[24.12,10.23],[24.12,5.75],[24.98,-21.48],[25.31,-26.05],[24.74,-30.4],[23.02,-34.1],[20.27,-37.07],[16.64,-39.32],[13.14,-39.8],[8.94,-39.8],[0.04,-39.91],[-4.39,-39.94],[-8.65,-40.03],[-12.84,-40.21],[-21.47,-40.39],[-25.56,-40.44],[-29.25,-39.91],[-33.02,-38.22],[-36.03,-35.29],[-37.85,-31.44],[-38.44,-27.77],[-38.44,-22.91]],
  tree:[[17.67,-10.28],[19.89,-15.0],[-15.6,-35.07],[-9.75,-34.65],[-14.98,-30.89],[-9.13,-30.89],[-12.06,-27.27],[-8.29,-26.38],[3.14,-21.94],[2.22,-27.51],[9.96,-21.85],[5.43,-34.06],[8.23,-34.06],[6.2,-31.19],[7.81,-27.21],[14.74,-23.47],[20.02,-27.16],[20.08,-30.68],[20.11,-34.26],[16.65,-34.5],[12.96,-34.47],[-11.0,-17.97],[0.31,-16.87],[5.08,-17.93],[-6.83,-17.72],[19.93,-20.69],[13.62,13.07],[6.24,18.41],[3.05,18.23],[6.87,14.95],[4.34,15.13],[0.43,15.0],[-6.32,14.38],[3.03,11.72],[-10.09,14.21],[-6.32,6.08],[-10.13,7.45],[-17.97,14.59],[-31.69,16.55],[-27.97,16.64],[-24.61,16.81],[-31.56,13.05],[-28.0,13.32],[-24.45,13.58],[-31.42,9.91],[-27.79,10.09],[-24.52,10.23],[-34.79,5.79],[-27.93,-2.99],[-31.01,2.03],[-32.91,-2.36],[-33.21,-7.37],[-33.32,-21.18],[-28.41,-14.36],[-28.8,-20.98],[-25.95,-10.81],[-20.76,-8.22],[-17.17,-7.67],[-14.49,-3.36],[-18.84,-3.87],[-22.87,-1.94],[-23.71,-15.58],[-34.7,-31.64],[-34.93,-28.64],[9.03,-9.77]],
  street_lamp:[[24.93,-17.26],[24.51,1.65],[4.41,-39.82],[-17.08,-40.3]],
  flagpole:[[-10.28,21.99],[-8.02,21.99],[-5.49,21.99]],
  737:[[7.81,3.31],[7.99,-5.64],[12.9,-5.54],[13.0,-11.02],[11.36,-11.05],[11.38,-11.81],[11.45,-15.65],[13.56,-15.6],[13.62,-16.74],[18.15,-16.6],[18.09,-13.89],[15.15,-13.95],[14.99,-5.98],[20.34,-5.87],[20.19,2.86],[12.64,2.72],[12.6,4.73],[9.42,4.62],[9.44,3.34],[7.81,3.31]],
  738:[[12.6,4.73],[12.64,2.72],[20.19,2.86],[20.34,-5.87],[14.99,-5.98],[15.15,-13.95],[18.09,-13.89],[18.15,-16.6],[13.62,-16.74],[13.56,-15.6],[11.45,-15.65],[11.38,-11.81],[11.36,-11.05],[13.0,-11.02],[12.9,-5.54],[7.99,-5.64],[7.81,3.31],[9.44,3.34],[9.42,4.62],[12.6,4.73]],
  739:[[12.6,4.73],[12.56,7.45],[15.23,7.5]],
  740:[[14.99,-5.98],[15.15,-13.95],[18.09,-13.89],[18.15,-16.6],[20.05,-16.56],[20.04,-16.08],[21.1,-16.06],[20.89,-5.86],[20.34,-5.87],[14.99,-5.98]],
  741:[[23.53,-10.68],[23.43,-6.31]],
  742:[[23.53,-10.68],[23.59,-13.43],[24.86,-13.4],[24.61,-1.95],[24.24,-1.96],[24.26,-2.96],[23.36,-2.99],[23.43,-6.31],[23.53,-10.68]],
  743:[[23.43,-6.31],[23.36,-2.99],[24.26,-2.96],[24.24,-1.96],[24.61,-1.95],[24.86,-13.4],[23.59,-13.43],[23.53,-10.68]],
  744:[[-14.51,23.0],[-1.75,23.27],[-1.71,21.63],[-4.89,21.56],[-11.05,21.38],[-14.48,21.3],[-14.51,23.0]],
  745:[[-14.48,21.3],[-11.05,21.38],[-11.08,22.57],[-4.92,22.71],[-4.89,21.56],[-1.71,21.63],[-1.75,23.27],[-14.51,23.0],[-14.48,21.3]],
  746:[[-19.42,-37.46],[-19.52,-33.25],[-18.73,-33.23],[2.84,-32.99],[2.81,-29.68],[15.91,-29.38],[15.7,-19.33],[17.84,-19.3]],
  747:[[-18.73,-33.23],[-18.83,-29.04],[-15.54,-28.97],[-7.22,-28.81],[-7.28,-25.14],[13.59,-24.96],[13.53,-19.37],[15.7,-19.33]],
  748:[[17.84,-19.3],[17.95,-25.39],[18.06,-32.51],[10.68,-32.62],[10.75,-36.96]],
  749:[[-19.42,-37.46],[10.75,-36.96],[10.68,-32.62],[18.06,-32.51],[17.95,-25.39],[22.41,-25.33],[22.32,-19.23],[17.84,-19.3],[15.7,-19.33],[13.53,-19.37],[11.47,-19.4],[-9.2,-19.72],[-9.15,-23.13],[-15.68,-23.23],[-15.54,-28.97],[-18.83,-29.04],[-18.73,-33.23],[-19.52,-33.25],[-19.42,-37.46]],
  750:[[-15.54,-28.97],[-15.68,-23.23],[-9.15,-23.13],[-9.2,-19.72],[11.47,-19.4],[13.53,-19.37]],
  3:[[12.21,15.22],[14.93,15.27],[15.02,10.78],[12.3,10.72],[12.21,15.22]],
  4:[[19.52,10.93],[16.96,10.87],[16.83,16.54],[16.79,17.42],[15.43,17.39],[12.21,17.28],[12.13,19.58]],
  5:[[12.21,17.28],[12.13,19.58],[15.35,19.69],[15.43,17.39],[12.21,17.28]],
  6:[[16.83,16.54],[19.39,16.59],[19.52,10.93],[16.96,10.87],[16.83,16.54]],
  7:[[12.21,15.22],[12.3,10.72],[15.02,10.78],[14.93,15.27],[12.21,15.22]],
  14:[[15.23,7.5],[19.61,7.66]],
  15:[[-12.6,18.84],[-12.57,16.99],[-12.48,12.37],[-7.23,12.4],[-7.21,10.68],[9.13,10.92],[9.1,12.73],[9.03,17.38],[8.98,20.34],[2.61,20.25],[2.63,19.13],[-12.6,18.84]],
  16:[[-12.48,12.37],[-12.57,16.99],[-12.6,18.84],[-22.0,18.67]],
  17:[[8.98,20.34],[9.03,17.38],[9.1,12.73],[9.13,10.92],[-7.21,10.68],[-7.23,12.4]],
  18:[[9.03,17.38],[-12.57,16.99]],
  19:[[9.1,12.73],[-7.23,12.4],[-12.48,12.37]],
  20:[[-14.37,12.34],[-18.47,12.22],[-21.94,12.17]],
  21:[[-14.37,12.34],[-14.45,16.64]],
  22:[[-22.02,16.49],[-14.45,16.64]],
  23:[[-21.94,12.17],[-22.02,16.49],[-14.45,16.64],[-14.37,12.34],[-18.47,12.22],[-21.94,12.17]],
  24:[[-21.94,12.17],[-21.85,7.28],[-25.69,7.21],[-29.52,7.14]],
  25:[[-18.47,12.22],[-18.38,4.1],[-25.58,3.95]],
  26:[[-25.69,7.21],[-25.58,3.95],[-25.32,-4.31],[-27.67,-4.37],[-27.14,-19.61],[-27.05,-23.32]],
  27:[[-29.52,7.14],[-29.16,-1.76],[-31.56,-1.85],[-31.06,-23.98],[-33.35,-24.03],[-35.47,-24.13],[-36.25,0.57],[-33.21,0.63],[-33.33,7.99],[-33.37,10.04]],
  28:[[-33.37,10.04],[-36.54,9.94],[-36.25,0.57],[-35.47,-24.13],[-33.35,-24.03],[-31.06,-23.98],[-27.03,-23.88],[-27.05,-23.32],[-27.14,-19.61],[-27.67,-4.37],[-25.32,-4.31],[-25.58,3.95],[-25.69,7.21],[-29.52,7.14],[-29.54,8.06],[-33.33,7.99],[-33.37,10.04]],
  29:[[-39.2,-14.17],[-37.59,-14.14],[-37.65,-11.45],[-37.73,-6.75],[-37.79,-3.46],[-39.39,-3.48],[-39.2,-14.17]],
  30:[[-37.65,-11.45],[-37.73,-6.75]],
  31:[[-37.65,-11.45],[-37.59,-14.14],[-39.2,-14.17],[-39.39,-3.48],[-37.79,-3.46],[-37.73,-6.75]],
  32:[[-31.52,-25.35],[-31.47,-29.68],[-27.07,-29.62],[-25.08,-31.55],[-24.99,-36.09],[-20.5,-36.0],[-20.58,-31.34],[-26.92,-25.29],[-31.52,-25.35]],
  33:[[11.45,-15.65],[11.46,-18.19],[11.47,-19.4],[-9.2,-19.72],[-9.15,-23.13],[-15.68,-23.23],[-15.76,-19.34],[-27.14,-19.61],[-27.67,-4.37],[-25.32,-4.31],[-25.58,3.95],[-18.38,4.1],[-18.47,12.22],[-14.37,12.34],[-12.48,12.37],[-7.23,12.4],[-7.21,10.68],[9.13,10.92],[9.2,9.23],[9.42,4.62],[9.44,3.34],[7.81,3.31],[7.99,-5.64],[7.32,-5.65],[7.39,-11.85],[11.38,-11.81],[11.45,-15.65]],
  36:[[11.38,-11.81],[7.39,-11.85],[7.32,-5.65],[7.99,-5.64]],
  101:[[-25.69,7.21],[-25.58,3.95],[-18.38,4.1],[-18.47,12.22],[-21.94,12.17],[-21.85,7.28],[-25.69,7.21]],
  102:[[-29.52,7.14],[-25.69,7.21],[-21.85,7.28],[-21.94,12.17],[-22.02,16.49],[-14.45,16.64],[-14.37,12.34],[-12.48,12.37],[-12.57,16.99],[-12.6,18.84],[-22.0,18.67],[-33.53,18.45],[-33.37,10.04],[-33.33,7.99],[-29.54,8.06],[-29.52,7.14]],
  103:[[-33.35,-24.03],[-33.06,-36.35],[-33.02,-37.78],[-31.15,-37.73],[-19.42,-37.46],[-19.52,-33.25],[-18.73,-33.23],[-18.83,-29.04],[-15.54,-28.97],[-15.68,-23.23],[-15.76,-19.34],[-27.14,-19.61],[-27.05,-23.32],[-27.03,-23.88],[-31.06,-23.98],[-33.35,-24.03]],
  104:[[7.99,-5.64],[7.32,-5.65],[7.39,-11.85],[11.38,-11.81],[11.36,-11.05],[13.0,-11.02],[12.9,-5.54],[7.99,-5.64]],
 }
 const {sin,cos,PI,hypot,atan2,ceil}=Math,half=PI/2,slab=new T.BoxGeometry(1,1,1)
 const iron='#263135',bronze='#846242',buff='#dac5a8',limestone='#ede1d1',stone='#b7aa99'
 const brick=tile(()=>{
   ink('#916c59',0,0,256,256)
   for(let j=0;j<20;j++)for(let i=-1;i<10;i++){
     let x=(i+.5*(j%2))*25.6,z=j*12.8
     ink(['#c7846d','#b66f58','#ca8269','#bd7157','#d59376','#cd8666'][Math.floor((sin(i*32+j*71.99)+1)*2.999)],x,z,24.8,12.05)
     ink('rgba(254,224,197,.27)',x,z,24.7,1)
   }
 })
 // The four one-way approaches share a single inset/outset pair at each
 // surveyed vertex. Never lay a box across a corner, or across an entry.
 const edges=SGF.circles.find(q=>q[4]==='Park Central Square')[3].map(i=>Streets.edges[i])
 const loop=[],up=[0,1,0]
 let arc=edges[0]
 for(let i=0;i<edges.length;i++){
   for(let j=0;j<arc.ps.length-1;j++){
     const a=arc.ps[j],b=arc.ps[j+1],dx=b.x-a.x,dz=b.z-a.z,L=hypot(dx,dz)
     loop.push({x:a.x,z:a.z,dx:dx/L,dz:dz/L,L,entry:!j})
   }
   arc=edges.find(q=>q.a===arc.b)
 }
 plane(-7,-.004,-9,102,101,'#c3b9a8',0,concrete)
 for(let i=0;i<loop.length;i++){
   const a=loop[(i+loop.length-1)%loop.length],b=loop[i],s=1+a.dx*b.dx+a.dz*b.dz
   b.nx=(a.dz+b.dz)/s
   b.nz=-(a.dx+b.dx)/s
 }
 for(let i=0;i<loop.length;i++){
   const a=loop[i],b=loop[(i+1)%loop.length],m=ceil(a.L/2.56)
   const at=(u,v,y)=>[a.x+u*(b.x-a.x)+v*(a.nx+u*(b.nx-a.nx)),y,a.z+u*(b.z-a.z)+v*(a.nz+u*(b.nz-a.nz))]
   const fill=(l,r,p,q,y,col,id=0)=>quad(batch(a.x,a.z),[...at(l,p,y),...at(r,p,y),...at(r,q,y),...at(l,q,y)],up,col,id)
   const edge=(l,r,p,top,side)=>quad(batch(a.x,a.z),[...at(l,p,.024),...at(r,p,.024),...at(r,p,top),...at(l,p,top)],[-side*a.dz,0,side*a.dx],stone)
   const start=a.entry?6.75/a.L:0,end=b.entry?1-6.75/a.L:1
   for(let j=0;j<m;j++){
     for(let k=-1;k<=0;k++)fill(j/m,(j+1)/m,k*2.53,(k+1)*2.53,.025,'#e9dcd5',brick)
   }
   fill(0,1,2.53,2.76,.025,stone)
   fill(0,1,-2.77,-2.53,.025,stone)
   fill(0,1,2.76,2.99,.143,limestone)
   edge(0,1,2.76,.143,1)
   fill(0,1,2.99,4.76,.135,'#e2d8c8',concrete)
   if(end>start){
     fill(start,end,-3.01,-2.77,.15,limestone)
     edge(end,start,-2.77,.15,-1)
     fill(start,end,-5.05,-3.01,.121,'#ddd3c3',concrete)
   }
   quad(batch(a.x,a.z),[...at(0,4.76,.135),...at(1,4.76,.135),-7,.045,-9,-7,.045,-9],up,'#dcd2c3',concrete)
 }
 const area=([a,b],[c,d],[e,f])=>(c-a)*(f-b)-(e-a)*(d-b)
 function polygon(points,y,c,id=0){
   const ring=points.slice(0,-1)
   for(let [i,j,k] of T.ShapeUtils.triangulateShape(ring.map(p=>new T.Vector2(...p)),[])){
     const a=ring[i],b=ring[j],d=ring[k]
     const points3=area(a,b,d)>0?[a,d,b]:[a,b,d]
     if(id!==brick){
       let [A,B,C]=points3.map(([x,z])=>[x,y,z])
       quad(batch(a[0],a[1]),[...A,...B,...C,...C],up,c,id)
       continue
     }
     // Clip to the texture grid so courses run straight through seams in
     // the irregular, triangulated brick plaza and stage apron.
     const lo=n=>Math.floor(Math.min(...points3.map(p=>p[n]))/2.56)
     const hi=n=>Math.floor(Math.max(...points3.map(p=>p[n]))/2.56)
     for(let u=lo(0);u<=hi(0);u++)for(let v=lo(1);v<=hi(1);v++){
       let patch=points3
       for(let [n,m,s] of [[0,u,1],[0,u+1,-1],[1,v,1],[1,v+1,-1]]){
         const cut=[]
         for(let j=0;j<patch.length;j++){
           const p=patch[j],q=patch[(j+1)%patch.length],l=s*(p[n]-m*2.56),r=s*(q[n]-m*2.56)
           if(l>=0)cut.push(p)
           if((l<0)!==(r<0))cut.push([p[0]+(q[0]-p[0])*l/(l-r),p[1]+(q[1]-p[1])*l/(l-r)])
         }
         patch=cut
       }
       for(let j=1;j+1<patch.length;j++){
         const tri=[patch[0],patch[j],patch[j+1],patch[j+1]],g=batch(patch[0][0],patch[0][1])
         quad(g,tri.flatMap(([x,z])=>[x,y,z]),up,c,id)
         let o=g.u.length-8
         for(const [x,z] of tri){
           g.u[o++]=(brick%16+.009+.982*(x/2.56-u))/16
           g.u[o++]=1-((brick>>4)+.009+.982*(z/2.56-v))/16
         }
       }
     }
   }
 }
 function along(points,fn){
   for(let i=1;i<points.length;i++){
     const [a,b]=points[i-1],[x,z]=points[i],u=x-a,v=z-b
     fn((x+a)/2,(z+b)/2,hypot(u,v),atan2(v,u))
   }
 }
 function wall(points,h=.61,d=.34){
   along(points,(x,z,L,A)=>{
     box(x,h*.5,z,L+.05,h,d,'#bcae98',A)
     box(x,h-.08,z,L+.063,.047,d+.012,'#95836d',A)
     box(x,h,z,L+.07,.108,d+.046,limestone,A)
   })
 }
 function rail(x,z,L,A,h=.98){
   const n=ceil(L/1.34)
   for(let i=0;i<=n;i++){
     const s=L*(i/n-.5)
     box(x+s*cos(A),h*.5,z+s*sin(A),.052,h,.052,iron,A)
   }
   box(x,h,z,L+.069,.061,.062,iron,A)
 }
 polygon(plan[33],.139,'white',brick)
 for(let i of [101,102,103,104])polygon(plan[i],.151,'#eee7de',brick)
 for(let i of [15,23,28,749,740,5,6,7,742,745,29]){
   const h=[742,745,29].includes(i)?.275:i===749?.45:.377
   polygon(plan[i],h,i===749?'#94b363':i===28?'#8ca961':i===15?'#92b45f':'#739345')
   along(plan[i],(x,z,L,A)=>box(x,h*.5,z,L+.05,h,.093,stone,A))
 }
 for(let j of [746,747,748,26,27,20,21,22,16,17,18,19,3,4,14,739])wall(plan[j],j===746||j===27||j===18?.846:.609,.407)
 for(let j of [24,25,31,36,743,744,750])wall(plan[j],j===750?.456:.304,.223)
 // Grass tiers on both sides of the court end at the caps of the seat walls.
 for(let [left,right,z,d] of [[-18.7,2.84,-31,3.63],[2.8,13.55,-27.3,4.34],[-12.46,8.92,14.84,4.13]]){
   box((left+right)*.5,.46,z,right-left,.235,d,'#8ca95a',.016)
 }
 for(let [x,z,a,w] of [[13.6,9.13,half,2.57],[10.65,18.59,0,2.68],[-20.5,9.3,0,3.32],[-17.8,-20.4,0,6.4]]){
   for(let j=0;j<5;j++){
     const s=.392*(j-2),h=.224+.092*j
     box(x+s*cos(a),h/2,z+s*sin(a),.397,h,w,j%2?buff:limestone,a)
   }
   for(let side of [-1,1]){
     const X=x-side*sin(a)*w*.445,Z=z+side*cos(a)*w*.445
     shape(X,1.299,Z,slab,2.62,.067,.064,iron,0,-a,.223)
     for(let j of [-1,1])box(X+j*.95*cos(a),.695+.106*j,Z+j*.95*sin(a),.057,1.39+.212*j,.057,iron)
   }
 }
 for(let k of [746,748,4])along(plan[k],(x,z,L,A)=>{if(L>4.7)rail(x,z,L,A,1.59)})
 // Raised planters and entry walls facing east and west.
 const title=sign('PARK CENTRAL SQUARE','#ddcbb3','#72543c',false)
 for(let [j,k] of [[30,-1],[741,1]]){
   along(plan[j],(x,z,L)=>{
     box(x,.67,z,.39,1.29,L,buff,.019)
     box(x,1.35,z,.53,.122,L+.074,limestone,.019)
     box(x+.209*k,.909,z, L-.152,.39,.048,'white',-half*k+.019,title)
     box(x,.337,z,.571,.374,L+.049,'#b59c82',.019)
   })
 }
 function hedge(x,z,n,angle){
   for(let i=0;i<n;i++){
     let X=x+.392*i*cos(angle),Z=z+.392*i*sin(angle)
     for(let k of [-1,1]){
       let u=X+.237*k*sin(angle),v=Z-.237*k*cos(angle)
       shape(u,.46,v,smallLeaf,.419,.25+.082*sin(i*2),.417, (i+k)%3===0?'#719338':'#4f782d',0,i+z)
       if(i%3!==1)shape(u+.065*sin(i),.662+.087*sin(i*2),v+.075*cos(i),smallLeaf,.114,.122,.124,i%3?'#ffd249':i%2?'#fff5e1':'#d94545')
     }
   }
 }
 hedge(-38.52,-13.74,26,half+.018)
 hedge(24.19,-13,25,half+.021)
 hedge(-14.01,22.11,8,.019)
 hedge(-4.68,22.22,7,.019)
 hedge(13.28,11.14,11,half+.018)
 // Seasonal planting ribbons follow the terrace edges. All foliage stays
 // within the stone beds, leaving the brick court and stairs unobstructed.
 for(const [start,end,z] of [[-18,1.84,-29.91],[4.34,12.76,-26.1],[-11.57,8,13.53]]){
   const span=end-start,n=Math.ceil(span/.72)
   box((start+end)/2,.599,z,span,.04,1.23,'#64432f',.016)
   for(let i=0;i<n;i++){
     const x=start+(i+.5)*span/n,Z=z+.016*(x-(start+end)/2)
     shape(x,.76,Z,smallLeaf,.54,.26+.08*sin(i),.63,i%3?'#3c672e':'#718c37',0,i)
     for(let k of [-1,1]){
       const col=['#f3ae38','#fff1db','#d24b34','#934980'][Math.floor(i/4)%4]
       shape(x+k*.132,1+.067*sin(2*i+k),Z+k*.242,smallLeaf,.269,.135,.251,col,0,k*i)
     }
   }
 }
 // The SW gridded grove, plaza trees in grates, and taller north shade
 // trees. Reserve the world's dense two-level foliage for mature crowns.
 const mature=new Set([0,1,2,3,5,7,9,10,13,16,18,20,22,24,25,29,31,32,34,37,39,41,46,49,51,53,57,61])
 for(let i=0;i<plan.tree.length;i++){
   const [x,z]=plan.tree[i],r=1.49+.293*sin(i*2.2)
   if(i>=38&&i<=46||i>=55||i>=21&&i<=24||i===35||i===36){
     plane(x,.164,z,1.13,1.13,'#554e3d',.02)
     for(let j of [-1,1])plane(x,.177,z+j*.51,1.126,.055,iron,.02)
   }
   if(mature.has(i)){tree(x,z,r+.98);continue}
   shape(x,1.935,z,cone,.153,3.86,.151,'#5d4c40')
   let y=3.671+.414*cos(i*2.9)
   for(let j=0;j<5;j++){
     const a=i+j*2.39,h=.61+.18*sin(j*1.68+i)
     crown(x+.49*r*cos(a),y+h*r*.78,z+.49*r*sin(a),r*.74,
       ['#85c255','#86b55b','#91bb53','#b5cb54','#89b95b'][(i+j)%5],1.19)
   }
 }
 for(const [x,z] of plan.bollard){
   post(x,.238,z,.163,.211,iron)
   post(x,.692,z,.097,.863,'#303537')
   post(x,.92,z,.122,.082,'#dbc49d')
   post(x,1.054,z,.128,.066,iron)
   ball(x,1.143,z,.117,iron)
 }
 for(const [x,z] of plan.street_lamp){
   post(x,.68,z,.207,1.12,iron)
   shape(x,4.29,z,cone,.115,7.85,.115,'#243139')
   for(let y of [1.2,1.38,6.31,8.26])post(x,y,z,.14,.088,'#5b5c57')
   for(let j=0;j<3;j++){
     const a=atan2(-9-z,-7-x)+(j-1)*.48,y=6.63+.62*j
     box(x+.223*cos(a),y,z+.223*sin(a),.5,.078,.09,iron,a)
     shape(x+.433*cos(a),y-.087,z+.433*sin(a),cyl,.205,.4,.205,iron,0,-a,1.131)
     shape(x+.597*cos(a),y-.168,z+.597*sin(a),cyl,.168,.073,.168,'#fff6d4',0,-a,1.131)
   }
 }
 // A folded metal canopy follows the mapped dog-leg of the stage.
 const steel='#748085',roof='#dacdb8'
 polygon(plan[32],4.897,roof)
 polygon(plan[32],.346,stone,concrete)
 along(plan[32],(x,z,L,a)=>{
   box(x,.18,z,L+.02,.341,.127,stone,a)
   box(x,4.478,z,L+.056,.812,.164,steel,a)
   box(x,4.09,z,L+.113,.121,.226,'#a39686',a)
   box(x,4.884,z,L+.131,.092,.23,'#bcc0b8',a)
   const n=ceil(L/.165)
   for(let i=0;i<n;i++){
     const u=L*((i+.5)/n-.5)
     box(x+u*cos(a),4.48,z+u*sin(a),.067,.782,.189,roof,a)
   }
 })
 for(let i of [0,1,2,3,4,5,6,7]){
   const [x,z]=plan[32][i],a=atan2(-30.2-z,-25.6-x),X=x+.48*cos(a),Z=z+.48*sin(a)
   box(X,2.27,Z,.17,4.13,.17,steel,a)
   box(X,.522,Z,.246,.384,.246,stone,a)
   shape(X+.368*cos(a),3.57,Z+.368*sin(a),slab,1.49,.143,.15,steel,0,-a,.831)
 }
 for(let [x,z,L,a] of [[-29.31,-27.52,4.39,0],[-24.82,-29.41,5,-.763],[-22.812,-33.77,4.54,-half]]){
   box(x,4.677,z,L,.346,4.41,roof,a)
   for(let i of [-1,1]){
     const X=x+i*cos(a),Z=z+i*sin(a)
     box(X,4.344,Z,.148,.4,4.29,steel,a)
     box(X,4.129,Z,.49,.095,.643,'#fff1d6',a)
   }
 }
 // Powder-coated slatted benches and paired litter bins face inward.
 for(let [x,z,a] of [[-34.2,8.65,-half],[-32.51,19.22,PI],[-26.97,19.36,PI],[-3.7,-38.43,.017],[5.3,-38.24,.017],[22.38,-21.5,half],[22.16,10.4,half],[5.48,21,PI]]){
   function piece(u,y,v,w,h,d,col){
     box(x+u*cos(a)-v*sin(a),y,z+u*sin(a)+v*cos(a),w,h,d,col,a)
   }
   for(let k of [-1,1]){
     piece(.724*k,.405,0,.08,.56,.458,iron)
     piece(.724*k,.826,-.242,.076,.612,.06,iron)
     piece(.724*k,.816,0,.061,.054,.476,iron)
     piece(.724*k,.743,.19,.054,.141,.05,iron)
   }
   for(let j=0;j<5;j++){
     piece(0,.632,.177-.087*j,1.95,.069,.075,j%2?'#6a5540':bronze)
     piece(0,.756+.085*j,-.202,1.95,.067,.058,j%2?'#6a5540':bronze)
   }
   if(x>10||x< -29){
     const X=x+1.64*cos(a),Z=z+1.64*sin(a)
     post(X,.606,Z,.329,.956,iron)
     post(X,1.017,Z,.365,.063,steel)
     post(X,1.084,Z,.289,.041,'#161b17')
   }
 }
 // Welded, folded weathering steel. One of the Tumbler's possible
 // orientations, anchored to the stepped SW plinth rather than a roundabout.
 const steelColors=['#563b32','#705043','#473538','#794c38','#4b3630','#8e614c']
 box(-20.4,.239,6.2,3.14,.231,3.069,'#986449',.018,0,0,brick)
 for(let [i,[x,y,z,w,h,d,rx,ry,rz]] of [
   [-.856,.876,-.59,.56,1.216,.626,0,.24,-.35],[.852,.907,.341,.69,1.341,.782,.3,-.27,.47],
   [-.195,1.22,-.53,2.098,.396,.494,.12,.16,.434],[.17,1.604,.227,1.78,.477,.43,.5,-.572,-.76],
   [-1.04,1.839,.098,.544,1.582,.651,.551,-.209,.205],[.952,1.834,-.385,.701,1.73,.422,.45,.821,.283],
   [-.424,2.622,.115,1.61,.497,.645,.37,.166,.29],[.216,2.744,.254,.562,.465,1.85,.29,.478,-.329],
   [.753,2.325,.331,.82,.859,.549,.283,-.831,-.721],[-.974,2.02,.821,1.131,.479,.739,-.118,.665,.586],
   [-.618,1.062,.799,1.069,.506,.423,.391,-.7,-.583],[.637,1.323,-.899,.429,1.32,.784,.069,-.453,1.08],
   [-.22,1.769,-.542,.564,.751,1.87,.804,.451,-.309],[.983,2.818,-.184,.872,.64,.347,.15,.796,-.245]
 ].entries())shape(-20.4+x,y,6.2+z,slab,w,h,d,steelColors[i%6],rx,ry,rz)
 // Low interpretive lecterns at the mapped history-marker positions.
 for(let z of [12.2,13.5]){
   box(19.16,.637,z,.116,1.041,.115,iron)
   shape(19.16,1.161,z,slab,.676,.066,1.061,iron,0,0,-.34)
   shape(19.168,1.187,z,slab,.597,.036,.991,'#ddc696',0,0,-.34)
   shape(19.011,1.271,z,slab,.152,.033,.914,'#644f40',0,0,-.34)
   for(let j=0;j<5;j++)shape(19.165+j*.045,1.225-j*.016,z,slab,.014,.017,.787,'#786453',0,0,-.34)
 }
 // The low L-shaped east basin continues north as a narrow channel.
 wall(plan[738],.595,.323)
 polygon(plan[737],.475,'#428991')
 // Concentric foam and glints underneath each fountain spill. Place on
 // the water, with a small gap from the raised perimeter coping.
 for(const [x,z,r] of [[10,-1.9,.72],[13,.99,1.03],[18.99,-2.18,.55],[16.25,-13.56,.64],[16.87,1.11,.88]]){
   for(let j=0;j<16;j++){
     const a=j*PI/8,rho=r*(1+.09*sin(7*a))
     shape(x+rho*cos(a),.495,z+rho*sin(a),smallLeaf,.064,.015,r*(.104+.08*sin(j*2.19)),j%3?'#87cac6':'#cee4d1',0,-a)
   }
 }
 const animation=new T.Group()
 animation.name='Park Central Square • cascade and flags'
 scene.add(animation)
 const jet=[14.4,-2.5],sheets=[]
 const sandstone=['#bb9163','#c7a678','#bd8b5a','#d3ae7d','#aa7a4d','#bda076']
 function course(x,z,w,d,layers,base=.504){
   const h=.119
   box(x,base-.1,z,w-.191,.201,d-.191,'#69533a')
   for(let i=0;i<layers;i++){
     const lip=i%3===2?.121:i%2?.044:.076
     box(x,base+(i+.5)*h,z,w+lip,h*.96,d+lip,sandstone[(i+Math.round(d))%6],.018)
   }
   const top=base+h*layers
   box(x,top,z,w+.19,.075,d+.19,'#e3c18d',.018)
   plane(x,top+.044,z,w+.108,d+.108,'#94b3a7',.018)
   return top+.047
 }
 const tiers=[
   [13.83,-1.56,6.34,4.48,9],[14.94,-2.14,5.88,4.6,12],
   [16.78,-2.74,3.17,3.64,8],[13.67,-.46,5.54,2.76,8,.463],
   [12.2,-1.89,2.91,2.88,10],[14.36,-2.43,3.018,3.032,7,1.93],
   [15.7,-15.24,2.7,1.47,5]
 ]
 // The upper cap floats clear of the shadow line of the middle course.
 const lips=tiers.map(t=>course(...t))
 function spill(i,j,run,offset=0,bed=.476){
   const [x,z,w,d]=tiers[i],a=.018+half*j,s=j%2?w:d,
   u=x+cos(a)*offset-sin(a)*(s*.5+.106),v=z+sin(a)*offset+cos(a)*(s*.5+.106),H=lips[i]
   if(H<bed)return
   for(let k=0;k<run*5.1;k++){
     let pos=(k+.5)/5.1-run*.5,p=u+pos*cos(a),q=v+pos*sin(a),
     r=.182-.045*cos(2.57*k)
     sheets.push({x:p,z:q,dx:cos(a),dz:sin(a),bed,H,r})
     if(k%3===0)shape(p-.102*sin(a),bed+.012,q+.102*cos(a),smallLeaf,.384,.049,.238,'#bddecc',0,-a)
   }
 }
 for(let i=0;i<4;i++)spill(5,i,2.914,0,i===1||i===0?1.504:1.977)
 spill(0,0,4.61);spill(1,2,4.428);spill(1,0,3.754,0,1.504)
 spill(2,3,2.89);spill(4,1,2.307);spill(3,0,3.517);spill(6,0,1.62)
 const curtains=new Float32Array(18*sheets.length),curtain=new T.BufferGeometry()
 curtain.setAttribute('position',new T.BufferAttribute(curtains,3))
 curtain.boundingSphere=new T.Sphere(new T.Vector3(13,1,-7),17)
 animation.add(new T.Mesh(curtain,new T.MeshBasicMaterial({color:0xc7e8e6,transparent:true,opacity:.52,depthWrite:false,side:T.DoubleSide})))
 // Droplets travel in ballistic arcs. A second lower frothy burst feeds
 // the channel at the opposite end of the pool. All spray shares one draw.
 const drops=1224,cloud=new Float32Array(drops*3),spray=new T.BufferGeometry()
 spray.setAttribute('position',new T.BufferAttribute(cloud,3).setUsage(T.DynamicDrawUsage))
 // Freeze each drop's launch speed for its full ballistic arc. Varying the
 // period every frame used to multiply phase errors by elapsed game time.
 const jets=Array.from({length:drops},(_,i)=>{
   const main=i<1060,h=main?5.23+.551*sin(i*2.62)+.471*sin(i*1.12):.739+.104*sin(i*2.62)
   const radius=(.167+1.638*(.5+.5*sin(i*9.852))**3)*(main?1:.331)
   return {h,freq:Math.sqrt(9.81/(8*h)),x:radius*cos(i*2.4),z:radius*sin(i*2.4)}
 })
 spray.boundingSphere=curtain.boundingSphere
 const mistImage=document.createElement('canvas')
 mistImage.width=mistImage.height=32
 const q=mistImage.getContext('2d'),halo=q.createRadialGradient(16,16,1,16,16,16)
 halo.addColorStop(0,'rgba(255,255,255,1)');halo.addColorStop(.6,'rgba(255,255,255,.77)');halo.addColorStop(1,'rgba(255,255,255,0)')
 q.fillStyle=halo;q.fillRect(0,0,32,32)
 const mist=new T.PointsMaterial({map:new T.CanvasTexture(mistImage),color:0xe5f9ff,transparent:true,depthWrite:false,size:.212,opacity:.68})
 animation.add(new T.Points(spray,mist))
 const plumes=new T.Group()
 plumes.position.set(jet[0],lips[5],jet[1]);animation.add(plumes)
 const nozzle=new T.CylinderGeometry(.103,.181,1,10)
 const rush=new T.MeshBasicMaterial({color:0xc7e5ed,transparent:true,opacity:.39,depthWrite:false})
 for(let k=0;k<8;k++){
   const m=new T.Mesh(nozzle,rush)
   m.position.set(.098*sin(k*2.39),.5,.098*cos(k*2.39))
   plumes.add(m)
 }
 // The three flags share a small locally drawn atlas. The city flag's
 // blue fields, white river and compass crown identify Springfield.
 const flagImg=document.createElement('canvas')
 flagImg.width=768;flagImg.height=156
 const g=flagImg.getContext('2d')
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 const disk=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,2*PI);g.fill()}
 const red='#ba2436',navy='#173c6c',blue='#1180be'
 rect(0,0,768,156,'white')
 for(let i=0;i<13;i+=2)rect(0,i*12,256,12,red)
 rect(0,0,106,84,navy)
 for(let i=0;i<9;i++)for(let j=0;j<6-i%2;j++)disk(10+17*j+(i%2)*8.5,8+i*8.5,2.2,'white')
 rect(256,0,256,52,red);rect(256,104,256,52,navy)
 disk(384,78,50,navy);disk(384,78,44,'#eadfc2')
 for(let i=0;i<24;i++)disk(384+47*cos(i*PI/12),78+47*sin(i*PI/12),1.7,'white')
 for(let k of [-1,1])disk(384+k*22,78,15,'#9c6137')
 disk(384,78,21,red);disk(384,78,16,navy)
 rect(512,0,256,56,blue);rect(512,100,256,56,blue)
 g.fillStyle=navy;g.beginPath()
 for(let k=0;k<16;k++){
   const a=k*PI/8,r=k%2?18:k%4?38:54
   g.lineTo(640+r*cos(a),78+r*sin(a))
 }
 g.fill();disk(640,78,8,'white')
 const n=13,flagIndices=[],uv=[],flags=new Float32Array((n+1)*3*6)
 for(let [i,[x,z]] of plan.flagpole.entries()){
   post(x,5.449,z,.059,10.896,'#b9b5ab')
   post(x,.598,z,.157,.923,iron)
   ball(x,10.984,z,.108,'#cc9e5b')
   for(let j=0;j<=n;j++){
     const u=(i+.009+j/n*.982)/3
     uv.push(u,.99,u,.01)
     let k=2*(i*(n+1)+j)
     if(j<n)flagIndices.push(k,k+1,k+3,k,k+3,k+2)
   }
 }
 const cloth=new T.BufferGeometry()
 cloth.setAttribute('position',new T.BufferAttribute(flags,3))
 cloth.setAttribute('uv',new T.Float32BufferAttribute(uv,2));cloth.setIndex(flagIndices)
 cloth.boundingSphere=new T.Sphere(new T.Vector3(-7,9,22),7)
 const flagMap=new T.CanvasTexture(flagImg)
 flagMap.colorSpace=T.SRGBColorSpace
 animation.add(new T.Mesh(cloth,new T.MeshBasicMaterial({map:flagMap,side:T.DoubleSide})))
 // Two neighbors by the spillway and a walker on the open brick court.
 // The tree grates, low walls, seats and water stay clear of their feet.
 let visitors=null,posedAt=-1
 function visit(t,p){
   const near=(p.x+5)**2+(p.z+7)**2<94**2
   if(!visitors&&near)visitors=[3,6,11].map((id,i)=>Actor(scene,id,[.977,.935,1.024][i]))
   if(!visitors)return
   for(const a of visitors)a.root.visible=near
   if(!near||t-posedAt<.042&&t>=posedAt)return
   const dt=Math.min(.35,Math.max(.016,t-posedAt));posedAt=t
   for(let k=0;k<2;k++){
     const a=visitors[k]
     a.root.position.set(5.73+k*.99,.151,-.74+k*.72)
     a.root.rotation.y=(k?2.374:1.827)+.275*sin(t*.88+k)
     a.pose(dt,0,'idle',0,.3)
   }
   const w=visitors[2],u=t*.147
   w.root.position.set(-4.1+6.29*sin(u),.151,-7.89+4.27*cos(u))
   w.root.rotation.y=atan2(6.29*cos(u),-4.27*sin(u))
   w.pose(dt,.147*hypot(6.29*cos(u),4.27*sin(u)))
 }
 function update(t,p,travel=0,motion=1){
   visit(t,p)
   const distance=Math.hypot(p.x+7,p.z+9)
   animation.visible=distance<230
   mist.opacity=.68*Math.min(1,Math.max(0,(230-distance)/54))
   if(!animation.visible)return
   for(let k=0;k<8;k++){
     let h=4.582+.275*sin(t*2.52+k*2.9)+.178*sin(t*4.31+k)
     const m=plumes.children[k]
     m.scale.y=h;m.position.y=.5*h
     m.rotation.x=.022*sin(k+t*1.34);m.rotation.z=.021*cos(t*2.11-k)
   }
   const sprayDrift=motion*(.83+.22*sin(.39*travel))
   for(let i=0;i<drops;i++){
     const {h,freq,x,z}=jets[i],main=i<1060,b=3*i
     const phase=t*freq+i*.6180339,s=phase-Math.floor(phase)
     cloud[b]=(main?jet[0]:15.7)+s*(x+sprayDrift*s*(main?1:.24))
     cloud[b+1]=(main?lips[5]:lips[6])+4*h*s*(1-s)
     cloud[b+2]=(main?jet[1]:-15.24)+s*(z+sprayDrift*.21*s)
   }
   spray.attributes.position.needsUpdate=true
   for(let i=0;i<sheets.length;i++){
     const {x,z,dx,dz,bed,H,r}=sheets[i],w=.056+.36*r+.022*sin(5.64*i+t*6.1),curl=.122+.046*sin(t*4-i*2)
     const l=x-w*dx,m=z-w*dz,u=x+w*dx,v=z+w*dz,X=x-dz*curl,Z=z+dx*curl,R=w*.669
     const k=i*18
     curtains[k]=curtains[k+15]=l;curtains[k+1]=curtains[k+16]=H;curtains[k+2]=curtains[k+17]=m
     curtains[k+3]=u;curtains[k+4]=H;curtains[k+5]=v
     curtains[k+6]=curtains[k+9]=X+R*dx;curtains[k+7]=curtains[k+10]=bed;curtains[k+8]=curtains[k+11]=Z+R*dz
     curtains[k+12]=X-R*dx;curtains[k+13]=bed;curtains[k+14]=Z-R*dz
   }
   curtain.attributes.position.needsUpdate=true
   for(let i=0;i<3;i++){
     const [x,z]=plan.flagpole[i]
     for(let j=0;j<=n;j++){
       const s=j/n,w=sin(8.1*s-travel*1.62+i*.94),h=10.73-s*(.118+.077*w),X=x+s*1.95,Z=z+s*(.21*w+.41)
       const k=6*(i*(n+1)+j)
       flags[k]=flags[k+3]=X;flags[k+1]=h;flags[k+2]=Z;flags[k+4]=h-1.149;flags[k+5]=Z+s*w*.066
     }
   }
   cloth.attributes.position.needsUpdate=true
 }
 update(0,{x:-7,z:-9})
 return {people:()=>visitors||[],update}
}
