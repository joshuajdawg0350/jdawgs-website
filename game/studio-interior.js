'use strict'
// The showroom is modelled at full scale. Geometry is baked into the building's
// local frame. The leather and each screen design are batched independently.
function studioInside(T,group,logo){
 const TAU=Math.PI*2,S=Math.sin,C=Math.cos
 let seed=1639
 const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const pick=a=>a[Math.floor(rnd()*a.length)]
 const linen='#eee1cb',brass='#cc9855',ink='#292724',brown='#8f5837',dark='#171a1b',milk='#fff7e3'
 // A private atlas for the upholstery, joinery, terrazzo, wall art and screens.
 const sheet=document.createElement('canvas');sheet.width=sheet.height=1024
 const q=sheet.getContext('2d'),uv={}
 const fill=(c,x,y,w,h)=>{q.fillStyle=c;q.fillRect(x,y,w,h)}
 const disc=(x,y,r,c)=>{q.fillStyle=c;q.beginPath();q.arc(x,y,r,0,TAU);q.fill()}
 function patch(k,x,y,w,h,fn){
   q.save();q.translate(x,y);q.beginPath();q.rect(0,0,w,h);q.clip();fn();q.restore()
   uv[k]=[(x+2)/1024,1-(y+h-2)/1024,(x+w-2)/1024,1-(y+2)/1024]
 }
 function fibres(count,w,h){
   for(let i=0;i<count;i++)fill(i%2?'#25150624':'#ffffef30',rnd()*w,rnd()*h,1+rnd()*2,.7+rnd()*1.8)
 }
 patch('oak',0,0,256,512,()=>{
   fill('#b97946',0,0,256,512)
   for(let i=0;i<285;i++){
     const x=rnd()*256,a=rnd()*8,b=rnd()*7
     q.beginPath();q.moveTo(x,-10)
     q.bezierCurveTo(x+8-b,176,x-a,366,x+b*.3,520)
     q.lineWidth=.55+rnd()*2.7;q.strokeStyle=pick(['#2814031f','#42190829','#ffefbc26','#f8d29036']);q.stroke()
   }
   for(let i=0;i<830;i++)fill('#3615051c',rnd()*256,rnd()*512,.6,6+rnd()*32)
 })
 for(let i=0;i<8;i++)uv['grain'+i]=[(3+i*28)/1024,.503,(29+i*28)/1024,.997]
 patch('linen',256,0,256,256,()=>{
   fill('#faf8ed',0,0,256,256)
   for(let i=0;i<256;i+=3){
     fill('#55422e15',i,0,1,256);fill('#46332312',0,i,256,1)
   }
   fibres(4000,256,256)
 })
 patch('hide',256,256,256,256,()=>{
   const g=q.createLinearGradient(0,0,0,256)
   g.addColorStop(0,'#ffffff');g.addColorStop(.38,'#e4ded5');g.addColorStop(1,'#b6a594')
   fill(g,0,0,256,256);fibres(5600,256,256)
 })
 patch('stone',512,0,512,256,()=>{
   fill('#f4e9d8',0,0,512,256)
   for(let i=0;i<1160;i++){
     const x=rnd()*512,y=rnd()*256
     fill('#81613d18',x,y,2+rnd()*12,.5+rnd()*2)
     if(i%3===0)fill('#7c5d3b12',x-13,y+2,30+rnd()*44,1)
   }
   fibres(10000,512,256)
 })
 for(let i=0;i<2;i++)patch('print'+i,512+i*208,256,208,256,()=>{
   fill(i?'#243f39':'#f4e5ca',0,0,208,256)
   disc(118,81,46,i?'#efbe7a':'#b3512d')
   for(let j=0;j<5;j++){
     q.beginPath();q.moveTo(-5,125+j*23)
     q.bezierCurveTo(49,36+j*34,149,215+j*7,220,98+j*24)
     q.lineTo(220,262);q.lineTo(-5,262);q.closePath()
     q.fillStyle=['#b88c5c','#784533','#606344','#2e4843','#1b2929'][i?4-j:j];q.fill()
   }
   fibres(1800,208,256)
 })
 fill('#fff',928,256,96,256);uv.plain=[.955,.62,.955,.62]
 for(let i=0;i<2;i++)patch('display'+i,i*512,512,512,256,()=>{
   fill('#16252c',0,0,512,256)
   fill('#29414d',5,4,502,16)
   for(let j=0;j<3;j++)disc(14+j*10,12,2.5,['#f37a58','#ffd97c','#58d4b2'][j])
   for(let k=0;k<9;k++){
     fill('#698794',16,39+k*16,7,5)
     fill(k===1?'#5ee0c4':'#89979e',28,40+k*16,18+rnd()*28,3)
   }
   fill('#203643',86,28,339,173)
   if(!i){
     q.fillStyle='#e0f0df';q.font='bold 18px sans-serif';q.fillText('Human Hands',103,54)
     for(let x=0;x<3;x++)q.drawImage(sheet,512+x%2*208,256,208,256,104+104*x,71,94,98)
     for(let x=0;x<3;x++)fill('#adbeaf',104+x*104,179,55,4)
   }else{
     for(let k=0;k<20;k++){
       const x=88+k*17;fill('#415661',x,29,1,171)
       fill('#46b49f',x,110-39*S(k*.57),12,77+39*S(k*.57))
     }
   }
   for(let k=0;k<5;k++){
     fill('#a4cbcd',444,43+31*k,51,4)
     fill('#4e968b',444,55+31*k,23+rnd()*29,3)
   }
   for(let k=0;k<12;k++)fill(['#8f6443','#bf8447','#538279','#487e9c'][k%4],16+k*40,214+9*(k%2),37,15)
 })
 patch('rug',0,768,512,256,()=>{
   fill('#b19d86',0,0,512,256);fill('#76624d',4,4,504,248);fill('#d3c3a9',7,7,498,242)
   for(let i=-60;i<148;i++){
     q.beginPath();q.moveTo(i*5,0);q.lineTo(i*5+90,128);q.lineTo(i*5,256)
     q.lineWidth=i%3?1:1.6;q.strokeStyle=i%2?'#5747373b':'#ffeecd80';q.stroke()
   }
   fibres(12500,512,256)
 })
 patch('shade',640,768,256,256,()=>{
   const g=q.createRadialGradient(128,128,0,128,128,124)
   for(const [f,a] of [[0,.93],[.36,.79],[.68,.34],[1,0]])g.addColorStop(f,'rgba(27,17,11,'+a+')')
   fill(g,0,0,256,256)
 })
 // The two remaining atlas strips hold an operations dashboard and cooling fans.
 patch('display2',512,768,128,256,()=>{
   fill('#0e2630',0,0,128,256)
   q.font='bold 14px sans-serif';q.fillStyle='#f9faf4';q.fillText('Human Hands',9,28,110)
   for(let i=0;i<3;i++){
     fill('#1b3942',7,37+i*70,114,65)
     fill('#b4d9d8',15,44+i*70,34,4)
     for(let k=0;k<13;k++){
       const y=19+13*S(i*1.7+k*.79)
       fill(i===1?'#efae71':'#59d2c8',16+k*7.65,93+i*70-y,5.1,y)
     }
   }
 })
 patch('fan',896,768,128,128,()=>{
   fill('#121a1e',0,0,128,128)
   disc(64,64,56,'#394953');disc(64,64,51,'#74daca');disc(64,64,46,'#19242b')
   q.save();q.translate(64,64)
   for(let n=0;n<8;n++){
     q.rotate(TAU/8)
     q.beginPath();q.moveTo(5,4);q.quadraticCurveTo(14,36,40,17);q.lineTo(43,0);q.closePath()
     q.fillStyle='#496975';q.fill()
   }
   q.restore()
   disc(64,64,12,'#152732')
   for(let k=3;k<128;k+=4)fill('#0b151973',0,k,128,1)
 })
 patch('display3',896,896,128,128,()=>{
   fill('#10232b',0,0,128,128)
   q.font='bold 12px sans-serif';q.fillStyle='#eefcf6';q.fillText('Human Hands',10,19,61)
   for(let i=0;i<4;i++){
     const x=9+(i%2)*56,y=28+Math.floor(i/2)*47
     fill('#1c3841',x,y,53,43)
     fill('#9cb7b6',x+5,y+6,22,3)
     q.strokeStyle=i===1?'#ffb364':'#71e5ce';q.lineWidth=2
     q.beginPath()
     for(let k=0;k<16;k++)q.lineTo(x+4+k*3,y+32-k*.71+S(k*1.62+i)*4);q.stroke()
   }
 })
 const texture=new T.CanvasTexture(sheet);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4
 const batch=()=>({p:[],u:[],rgb:[],ix:[]}),body=batch(),shadows=batch(),hides=batch(),greens=batch()
 const screens={display0:batch(),display1:batch(),display3:batch()}
 let transform=new T.Matrix4()
 const vector=new T.Vector3(),normal=new T.Vector3(),tones=new Map()
 function at(x,y,z,yaw,draw,tilt=0,roll=0){
   const old=transform
   transform=old.clone().multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(tilt,yaw,roll,'YXZ')).setPosition(x,y,z))
   draw();transform=old
 }
 function rgb(c){
   if(!tones.has(c))tones.set(c,new T.Color(c).toArray())
   return tones.get(c)
 }
 // Bake soft window light and warm ceiling bounce per vertex. The slat wash
 // stays in the same place as the building even when the sun cache moves.
 function face(a,b,c,d,col,key,scale=1){
   const data=key==='leaf'?greens:key==='shade'?shadows:key==='hide'?hides:screens[key]||body,j=data.p.length/3,[u,v,U,V]=uv[key]||uv.plain
   const bright=col==='light',screen=key?.startsWith('display')||key==='fan'||col==='#7ce2d6'
   const [r,g,h]=rgb(bright?'#ffdfab':col)
   const e=b[0]-a[0],f=b[1]-a[1],i=b[2]-a[2],x=c[0]-a[0],y=c[1]-a[1],z=c[2]-a[2]
   normal.set(f*z-i*y,i*x-e*z,e*y-f*x).transformDirection(transform)
   const facing=.68+.285*normal.y+.16*normal.z-.13*normal.x
   const glint=col===brass?Math.pow(Math.max(0,.819*normal.z-.574*normal.x),24)*1.015:0
   for(const p of d?[a,b,c,d]:[a,b,c]){
     vector.fromArray(p).applyMatrix4(transform)
     data.p.push(vector.x,vector.y,vector.z)
     const Y=vector.y>4.2?vector.y-4.77:vector.y-.12
     const level=Y<.42?.62+.905*Math.max(Y,0):1
     const wash=vector.z< -5&&Y>2.15?(Y-2.15)*.34:0
     const l=(bright?1.8:screen?1.26:data===shadows?scale:(facing+wash+glint)*level*scale*(1.09+vector.z*.023))
     data.rgb.push(r*l,g*l*.978,h*l*.921)
   }
   data.u.push(u,v,U,v,U,V);data.ix.push(j,j+1,j+2)
   if(d){data.u.push(u,V);data.ix.push(j,j+2,j+3)}
 }
 function flat(x,y,z,w,d,col,key,intensity=1){
   face([x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],col,key,intensity)
 }
 function shade(x,z,w,d,y=.006){
   flat(x,y,z,w*1.7,d*1.7,'#fff','shade')
 }
 function panel(x,y,z,w,h,col,key){
   face([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],col,key)
 }
 function box(x,y,z,w,h,d,col,key){
   const l=x-w/2,r=x+w/2,t=y+h/2,k=y-h/2,u=z-d/2,v=z+d/2
   const A=[l,k,v],B=[r,k,v],D=[l,t,v],E=[r,t,v],a=[l,k,u],b=[r,k,u],e=[r,t,u],f=[l,t,u]
   face(A,B,E,D,col,key);face(b,a,f,e,col,key)
   face(B,b,e,E,col,key,.9);face(a,A,D,f,col,key,.9)
   face(D,E,e,f,col,key);face(a,b,B,A,col,key,.89)
 }
 function lathe(x,y,z,profile,col,count=16,aspect=1){
   for(let j=0;j<count;j++){
     const u=j*TAU/count,v=(j+1)*TAU/count
     const pt=(a,[r,h])=>[x+S(a)*r,y+h,z+C(a)*r*aspect]
     for(let k=1;k<profile.length;k++){
       const m=profile[k-1],n=profile[k]
       const A=pt(u,m),B=pt(v,m),D=pt(u,n),E=pt(v,n)
       if(!m[0])face(A,E,D,null,col)
       else face(A,B,E,n[0]?D:null,col)
     }
   }
 }
 function disk(x,y,z,r,h,col,n=12,a=1){
   lathe(x,y,z,[[0,0],[r,0],[r,h],[0,h]],col,n,a)
 }
 function stem(x,y,z,u,v,w,r,col){
   const dx=u-x,dy=v-y,dz=w-z,L=Math.hypot(dx,dy,dz)
   at((u+x)/2,(y+v)/2,(w+z)/2,Math.atan2(dx,dz),()=>box(0,0,0,r,L,r,col),Math.acos(dy/L))
 }
 // Separate bevel rings round the cushions, with a stitched welt around the seam.
 function pad(x,y,z,w,h,d,r,col,key='linen'){
   const ring=(size,t)=>{
     const points=[]
     for(let k=0;k<4;k++){
       const u=(k<2?1:-1)*(w/2-r),v=(k===0||k===3?1:-1)*(d/2-r)
       for(let i=0;i<=2;i++){
         const a=(i*.5+k)*Math.PI*.5
         points.push([x+u+S(a)*size,y+t,z+v+C(a)*size])
       }
     }
     return points
   }
   const edge=Math.min(r*.65,h*.245)
   let prior
   for(const [k,t] of [[.56,-h/2],[1,-h/2+edge],[1,h/2-edge],[.95,h/2-edge*.43],[.58,h/2]]){
     const row=ring(r*k,t)
     if(prior)for(let j=0;j<row.length;j++){
       const n=(j+1)%row.length
       face(prior[j],prior[n],row[n],row[j],col,key,t<0?.79:1)
     }
     prior=row
   }
   for(let j=0;j<prior.length;j++){
     face(prior[j],prior[(j+1)%prior.length],[x,y+h/2+.013,z],null,col,key)
   }
 }
 const stone='#f1eadb',wood='#fff5e2'
 function vase(x,y,z,s,col){
   lathe(x,y,z,[[.074*s,0],[.122*s,.06*s],[.126*s,.14*s],[.073*s,.227*s],[.052*s,.26*s],[.051*s,.304*s],[.035*s,.304*s],[.035*s,.259*s]],col,14)
   disk(x,y+.257*s,z,.037*s,.003,dark)
 }
 // Folded leaf halves share a midrib. Use a separate seed to keep the
 // furnishings and landscaping stable as the other changes.
 let nurserySeed=59813
 function nursery(){return ((nurserySeed=Math.imul(1664525,nurserySeed)+1013904223>>>0)>>>8)/16777216}
 function leafPanel(a,b,c,d,tint,k,u,v,gain){
   face(a,b,c,d,tint,'leaf',gain*(k===1?1.09:.94))
   const edge=.5+k*.5,j=greens.u.length-8
   greens.u[j]=greens.u[j+2]=.5
   greens.u[j+4]=greens.u[j+6]=edge
   greens.u[j+1]=greens.u[j+7]=u
   greens.u[j+3]=greens.u[j+5]=v
 }
 function shoot(x,y,z,a,rise,reach,width,tint,grass){
   const dx=C(a),dz=S(a),curve=rise*(.27+nursery()*.58)
   function shape(t,k){
     const r=reach*t,w=k*width*(grass?1-t*t:Math.sin(t*Math.PI))
     return [x+dx*r-dz*w,y+t*(rise-curve*t)-.38*Math.abs(w),z+dz*r+dx*w]
   }
   for(let j=0;j<3;j++){
     const u=.005+.33*j,v=u+.33
     if(grass){
       leafPanel(shape(u,-1),shape(v,-1),shape(v,1),shape(u,1),tint,1,u,v,.74+u)
       greens.u[greens.u.length-8]=greens.u[greens.u.length-6]=0
     }else for(const k of [-1,1])
       leafPanel(shape(u,0),shape(v,0),shape(v,k),shape(u,k),tint,k,u,v,1.31+u*.41)
   }
 }
 // Upright pleated leaves with distinct midribs and swept, drooping tips.
 function foliage(x,y,z,s,count){
   for(let n=0;n<count;n++){
     const a=n*2.4+rnd()*.3,outer=n/count,h=s*(1.128-outer*.61+rnd()*.239)
     const radius=(.175+.382*outer)*s,width=(.06+rnd()*.049)*s
     const tint=pick(['#547431','#638238','#2e5322','#466327','#769436','#325522'])
     const p=(t,l)=>{
       const w=width*l*Math.pow(Math.max(0,S(t*Math.PI)),.78)
       const d=radius*(.12+t*.88)
       return [x+d*S(a)+w*C(a),y+h*(.21+1.345*t-(.604+outer*.193)*t*t*t)-Math.abs(w)*.38,z+d*C(a)-w*S(a)]
     }
     stem(x,y,z,...p(.04,0),s*.011,'#5b6f27')
     for(let j=0;j<5;j++){
       const u=.035+j*.192,v=u+.192
       for(const k of [-1,1]){
         const A=p(u,0),B=p(v,0),D=p(u,k),E=p(v,k)
         leafPanel(A,B,E,D,tint,k,u,v,1.35)
       }
     }
   }
 }
 function plant(x,z,s){
   shade(x,z,.783*s,.814*s)
   lathe(x,0,z,[[.202*s,0],[.22*s,.053*s],[.283*s,.616*s],[.27*s,.658*s],[.244*s,.658*s],[.245*s,.593*s]],'#30302c',16)
   disk(x,.588*s,z,.245*s,.018*s,'#3c2a1b')
   foliage(x,.6*s,z,s*1.115,17)
 }
 const signs=[-1,1]
 function sofa(){
   shade(0,0,2.65,1.14,.033)
   for(const a of signs)for(const b of signs){
     box(a*1.087,.089,b*.396,.052,.176,.06,ink)
     box(a*1.087,.038,b*.396,.054,.032,.064,brass)
   }
   box(0,.183,0,2.405,.08,.937,'#382e28')
   pad(0,.252,0,2.43,.112,.98,.068,'#743d28','hide')
   pad(0,.58,-.386,2.428,.644,.213,.082,'#935236','hide')
   for(const s of signs){
     pad(1.116*s,.487,0,.213,.541,.986,.074,'#ac643d','hide')
     pad(.508*s,.406,.107,.991,.217,.729,.082,'#b66b42','hide')
     at(.508*s,.723,-.202,0,()=>{
       pad(0,0,0,1.003,.544,.245,.096,'#a75b35','hide')
       // Topstitched piping, recessed ties and covered buttons in cognac leather.
       for(const side of signs){
         box(0,.202*side,.123,.83,.009,.009,'#7e4024')
         box(.425*side,0,.123,.008,.405,.009,'#7e4024')
         for(const row of signs)at(side*.177,.096*row,.12,0,()=>{
            disk(0,0,0,.023,.004,'#6c311e');disk(0,.004,0,.015,.009,'#bb7949')
         },Math.PI/2)
       }
     },-.126)
     box(.508*s,.468,.479,.866,.007,.008,'#e4a56b')
     box(1.116*s,.659,.493,.138,.006,.008,'#e0a471')
     at(.776*s,.717,.046,-s*.235,()=>pad(0,0,0,.462,.449,.174,.08,s===1?'#516454':'#bc6746'),-.259,s*-.196)
   }
 }
 function chair(x,z,yaw,leather,wide=false,shadowY=.006){
   at(x,0,z,yaw,()=>{
     shade(0,0,.78,.85,shadowY)
     const w=wide?.706:.544
     for(const a of signs)for(const b of signs)stem(a*(w*.5-.028),.018,b*.285,a*(w*.5-.085),.427,b*.185,.035,ink)
     box(0,.399,0,w-.032,.054,.519,brown)
     pad(0,.479,.019,w,.133,.541,.075,leather,'hide')
     at(0,.689,-.241,0,()=>pad(0,0,0,w,.472,.126,.052,leather,'hide'),-.136)
     if(wide)for(const s of signs){
       stem(s*.343,.374,.205,s*.343,.695,.187,.038,ink)
       pad(s*.343,.699,-.012,.076,.055,.483,.027,leather,'hide')
       box(s*.343,.661,-.012,.071,.012,.452,brass)
     }
   })
 }
 function books(x,y,z,count){
   for(let j=0;j<count;j++){
     box(x+(rnd()-.5)*.035,y+.019+j*.038,z,.279,.037,.214,[linen,ink,'#b0764a','#e2c89f'][j%4])
     box(x,y+.019+j*.038,z+.107,.233,.02,.009,'#efddc4')
   }
 }
 function art(x,y,z,i,scale){
   box(x,y,z,scale*1.36,scale*1.73,.079,ink)
   panel(x,y,z+.044,scale*1.297,scale*1.663,milk)
   panel(x,y,z+.046,scale*1.112,scale*1.391,'#fff','print'+i)
 }
 function shelves(x,z,width,count,top){
   at(x,0,z,0,()=>{
     const h=top-.289,pitch=width/count
     box(0,h*.5,-.2,width,h,.122,'#7c654a','oak')
     for(let i=0;i<=count;i++)box(i*pitch-width/2,h*.5,0,.055,h,.455,wood,'oak')
     box(0,.368,.004,width,.728,.445,'#d2b593','oak')
     for(let i=0;i<count;i++){
       const X=(i+.5)*pitch-width/2
       box(X,.401,.235,pitch-.029,.676,.044,wood,'oak')
       box(X,.611,.27,.209,.025,.026,brass)
       const n=h>3?5:4,step=(h-.751)/n
       for(let j=0;j<n;j++){
         const Y=.752+j*step
         box(X,Y,0,pitch,.041,.448,brown)
         box(X,Y+step-.031,.115,pitch-.089,.017,.025,'light')
         if((i+j)%3===2)vase(X,Y+.028,0,1.2,[linen,ink,brass][i%3])
         else if((i+j)%3===1){
           books(X-.13,Y+.028,.026,4)
           disk(X+.17,Y+.026,.031,.107,.176,'#7c4832')
         }else{
           let offset=-pitch*.41
           for(let k=0;k<8;k++){
             const w=.043+.049*rnd(),v=.193+.2*rnd()
             box(X+offset,Y+.025+v*.5,.047,w,v,.222,pick([linen,ink,'#914522','#43575a','#ddc9a6']))
             offset+=w+.01
           }
         }
       }
     }
     box(0,h,0,width+.069,.094,.459,wood,'oak')
   })
 }
 function display(x,y,z,yaw,key,scale=1){
   at(x,y,z,yaw,()=>{
     box(0,.016,0,.266,.027,.183,steel)
     box(0,.157,-.044,.059,.281,.048,steel)
     box(0,.356,0,.713*scale,.385*scale,.048,dark)
     panel(0,.36,.025,.688*scale,.346*scale,'#fff','display'+key)
     box(0,.354,-.03,.552*scale,.285*scale,.021,steel)
     box(.278*scale,.173,.026,.017,.006,.003,'light')
   })
 }
 const steel='#657073'
 function keyboard(x,y,z){
   box(x,y+.016,z,.42,.032,.139,'#424548')
   for(let i=0;i<5;i++)for(let j=0;j<16;j++){
     if(i===4&&j>4&&j<10)continue
     const space=i===4&&j===4
     box(x-.182+.0243*j+(space?.061:0),y+.034,z-.048+.024*i,space?.142:.021,.007,.019,i===0&&j===0?'#cc7850':'#717978')
   }
   pad(x+.286,y+.025,z,.072,.042,.119,.03,ink)
 }
 function desk(x,z,w){
   at(x,0,z,0,()=>{
     shade(0,0,w*.79,1.012)
     for(const s of signs){
       const X=s*(w/2-.14)
       for(const k of signs)box(X,.367,k*.343,.044,.723,.052,ink)
       box(X,.053,0,.058,.056,.738,ink)
     }
     box(0,.742,0,w,.084,.933,wood,'oak')
     box(0,.719,0,w+.018,.021,.94,ink)
     display(-.386,.787,-.189,.185,0)
     display(.39,.787,-.189,-.185,1)
     keyboard(-.109,.786,.201)
     books(-w/2+.214,.788,.149,2)
     disk(w/2-.178,.789,.203,.064,.124,linen)
     disk(w/2-.178,.912,.203,.057,.004,brown)
     chair(.059,.818,Math.PI-.251,ink)
   })
 }
 function consoleDesk(){
   // Sit-stand rail with adjustable arms, angled monitors and two front intake fans.
   at(-2.38,0,-.777,0,()=>{
     shade(0,0,3.13,.735)
     for(const s of signs){
       const x=s*1.41
       box(x,.059,0,.124,.084,.652,ink)
       box(x,.341,0,.094,.577,.118,dark)
       box(x,.708,0,.071,.226,.098,steel)
     }
     box(0,.827,0,3.72,.074,.789,wood,'oak')
     box(0,.785,.364,3.699,.038,.045,dark)
     box(0,.789,.388,3.504,.008,.007,'#7ce2d6')
     box(-.186,1.177,-.289,.068,.703,.067,steel)
     box(-.186,1.372,-.289,2.264,.057,.055,ink)
     const monitor=(x,z,w,h,yaw,key)=>{
       box(x,1.39,(z-.33)*.5,.064,.064,.27+z,steel)
       at(x,1.413,z,yaw,()=>{
         box(0,0,0,w,h,.055,dark)
         box(0,0,-.034,w*.75,h*.68,.036,steel)
         panel(0,.002,.028,w-.027,h-.036,'#fff','display'+key)
         box(0,h/2,.001,w-.011,.003,.045,'#9badaf')
         box(0,-h/2+.003,.027,w-.015,.004,.003,'#666f72')
         panel(w*.402,-h/2+.008,.029,.018,.006,'#7ce2d6')
       },.078)
     }
     monitor(-.186,-.145,1.128,.655,0,3)
     monitor(-1.258,.014,1.042,.607,.32,0)
     monitor(.917,.014,1.092,.635,-.296,1)
     box(-.186,1.77,-.14,.105,.047,.06,ink)
     panel(-.186,1.77,-.107,.032,.026,'#7ce2d6')
     flat(-.108,.866,.208,.906,.298,ink)
     keyboard(-.193,.872,.208)
     box(1.643,1.161,.037,.308,.598,.482,ink)
     box(1.643,1.16,.275,.284,.565,.024,dark)
     for(const y of [1.041,1.282])panel(1.643,y,.289,.229,.229,'#fff','fan')
     for(let i=0;i<5;i++)panel(1.546+i*.042,1.42,.289,.021,.007,steel)
     panel(1.747,1.42,.289,.023,.012,'#7ce2d6')
     for(let k=0;k<9;k++)box(1.798,1.25,-.107+k*.028,.005,.203,.013,dark)
   })
 }
 function checkIn(){
   // Reception status board sits to the right of the chrome emblem.
   box(-.683,2.306,-6.717,.564,.991,.114,ink)
   panel(-.683,2.31,-6.657,.526,.938,'#fff','display2')
   box(-.683,1.772,-6.688,.406,.024,.064,'#7ce2d6')
   at(-1.487,1.186,-5.016,-.192,()=>{
     box(0,.008,0,.239,.017,.139,steel)
     box(0,.068,0,.057,.119,.046,ink)
     at(0,.196,.014,0,()=>{
       box(0,0,0,.424,.257,.027,ink)
       panel(0,0,.015,.397,.227,'#fff','display0')
     },-.245)
     box(.359,.045,.028,.133,.084,.157,ink)
     panel(.359,.056,.108,.081,.01,'#7ce2d6')
     flat(.359,.088,.028,.086,.102,'#8ccfd0')
   })
 }
 function pendant(x,z,ceiling,drop,r){
   disk(x,ceiling-.063,z,.089,.055,ink)
   disk(x,ceiling-drop,z,.011,drop-.05,ink,6)
   disk(x,ceiling-drop-.023,z,r*.262,.115,brass)
   lathe(x,ceiling-drop,z,[[r*1.02,-r*.59],[r*1.03,-r*.49],[r*.43,-.024],[r*.192,0]],brass,20)
   lathe(x,ceiling-drop,z,[[0,-.98*r],[r*.414,-.922*r],[r*.664,-.729*r],[r*.746,-r*.51],[0,-r*.5]],'light',20)
   disk(x,ceiling-drop-r*.609,z,r*1.006,.025,'light',16)
 }
 function lighting(ceiling){
   for(const z of [-.94,-4.27,-8.68])for(let i=-2;i<=2;i++){
     disk(i*2.373,ceiling-.031,z,.108,.029,'#a99373')
     disk(i*2.373,ceiling-.042,z,.082,.017,'light')
   }
   for(const x of [-4.46,.2]){
     box(x,ceiling-.037,-3.616,.098,.047,5.058,'#b59562')
     box(x,ceiling-.063,-3.616,.069,.021,5.03,'light')
   }
 }
 function slats(x,z,w,h,count){
   box(x,h*.5,z-.122,w+.066,h,.166,'#36241c')
   for(let i=0;i<count;i++){
     const X=x+(i+.5)*w/count-w/2
     box(X,h*.5,z,w/count*.67,h,.124,pick([wood,'#e3c5a3','#e9c9a5','#e4caac']),'grain'+(i%8))
   }
   box(x,h-.081,z+.035,w+.075,.134,.33,ink)
   box(x,h-.152,z+.181,w-.083,.018,.049,'light')
   box(x,.079,z+.042,w,.155,.093,'#33281f')
 }
 // Street-side bay trees and arching ornamental grasses
 for(const x of [.32,3.18]){
   for(let i=0;i<23;i++){
     const a=i*2.4,f=i/23,r=(.21+.12*nursery())*(1-.64*f*f),h=1.31+.42*f,dy=.19+.21*f
     const dx=C(a)*r,dz=S(a)*r
     stem(x,h,.7,x+dx,h+dy,.7+dz,.013,'#785232')
     for(let j=0;j<13;j++){
       const t=.18+.82*j/12
       shoot(x+dx*t,h+dy*t,.7+dz*t,a+(j%2?1:-1)*(.5+nursery()*1.4),
         .05+.14*nursery(),.084+.087*nursery(),.027+.021*nursery(),
         ['#457334','#598337','#375d28','#739538','#739f45'][Math.floor(nursery()*5)],false)
     }
   }
 }
 for(const x of [-5.92,5.8])for(let i=0;i<68;i++){
   const xx=x+(nursery()-.5)*.78,z=2.15+(nursery()-.5)*3.54
   for(let j=0;j<8;j++)shoot(xx,.464,z,j*2.4+nursery(),.31+.38*nursery(),
     .06+.24*nursery(),.009+.014*nursery(),['#9b9844','#779338','#c3b65c','#76863a'][j%4],true)
 }
 at(0,.12,0,0,()=>{
   lighting(3.6)
   // Window lounge, centred on the long west pane.
   flat(-2.02,.017,-2.795,4.165,2.855,'#fff','rug',1.41)
   at(-2.024,0,-3.584,0,sofa)
   chair(-3.584,-2.262,1.956,'#453428',true,.032)
   chair(-.45,-2.216,-2.017,'#364240',true,.032)
   at(-2.024,0,-2.354,.102,()=>{
     shade(0,0,1.389,.787,.029)
     disk(0,.028,0,.316,.296,'#493c31',24,.765)
     disk(0,.313,0,.674,.035,brass,32,.606)
     disk(0,.347,0,.698,.054,'#aa6c40',32,.605)
     books(-.246,.402,.011,2)
     vase(.214,.402,.056,.854,'#e7d6bd')
     for(let i=0;i<6;i++)stem(.213,.638,.056,.215+.131*S(i*2),.69+rnd()*.188,.065+.089*C(i*2),.009,'#716947')
   })
   // Oak pier and a bed of overlapping broadleaf plants in a bronze trough.
   const X=-4.843
   box(X,1.8,-2.987,.598,3.6,.595,wood,'oak')
   box(X,.066,-2.987,.616,.136,.614,ink)
   box(X,3.532,-2.987,.618,.129,.62,brass)
   shade(X,-1.552,1.496,.848)
   box(X,.109,-1.552,1.653,.166,.589,ink)
   box(X,.339,-1.552,1.786,.467,.675,'#333434')
   box(X,.582,-1.552,1.676,.031,.574,'#30261e')
   foliage(X-.343,.586,-1.594,1.234,17)
   foliage(X+.443,.588,-1.508,.824,15)
   foliage(X-.087,.59,-1.391,.56,10)
   // Reception, staggered stone waterfall and fluted oak counter.
   slats(-2.107,-6.834,4.581,3.6,57)
   box(-2.107,2.347,-6.693,1.365,1.365,.112,ink)
   const mark=new T.Mesh(new T.PlaneGeometry(1.344,1.344),new T.MeshBasicMaterial({map:logo,alphaTest:.3}))
   mark.name='Studio reception · chrome J';mark.position.set(-2.107,2.467,-6.632);group.add(mark)
   at(-2.12,0,-5.306,0,()=>{
     shade(0,0,3.67,1.128)
     box(0,.087,0,3.138,.163,.758,ink)
     box(0,.163,.367,3.099,.026,.064,'light')
     box(0,.559,.213,3.31,.795,.398,'#4a301c')
     for(let i=0;i<32;i++)box(-1.581+i*.066,.558,.437,.047,.77,.055,wood,'grain'+(i%8))
     box(0,.797,-.164,3.231,.082,.661,brown)
     box(.984,.626,0,1.336,1.07,.99,stone,'stone')
     box(-.014,1.093,.277,3.372,.176,.436,stone,'stone')
     box(-1.612,.606,.204,.184,1.032,.582,stone,'stone')
     box(-.599,.99,.459,1.824,.027,.042,'light')
     display(-.608,.832,-.097,-.083,0,1.17)
     display(.033,.842,-.132,-.527,1,.786)
     vase(1.213,1.164,.092,.937,ink)
     chair(-.814,-.733,.177,ink)
   })
   checkIn()
   plant(-4.226,-4.808,1.082);plant(.087,-5.555,1.121)
   shelves(-4.716,-9.678,2.625,2,3.52)
   art(1.699,1.862,-9.89,0,1.258)
   art(-1.502,1.963,-9.89,1,.998)
   plant(2.69,-8.67,1.108)
   desk(4.411,-2.762,2.398)
   plant(5.90,-1.189,.94);plant(2.81,-4.61,.864)
   shelves(4.675,-6.594,2.91,3,3.565)
   for(let j=0;j<3;j++)pendant(3.712+j*.701,-2.717,3.6,.449+(j%2)*.101,.205)
   pendant(-2.058,-2.501,3.6,.509,.367)
 })
 at(0,4.77,0,0,()=>{
   lighting(2.8)
   consoleDesk()
   slats(-2.34,-5.415,4.847,2.8,43)
   art(-2.37,1.592,-5.277,0,.997)
   shelves(4.187,-5.151,3.636,3,2.79)
   art(1.299,1.494,-9.863,1,1.036)
   desk(3.482,-2.877,2.528)
   plant(1.618,-2.329,.945);plant(.37,-3.429,1.164);plant(-5.298,-1.14,1.152)
   shade(-2.471,-2.626,3.786,1.776)
   box(-2.471,.756,-2.626,3.814,.102,1.167,wood,'oak')
   for(const s of signs){
     box(-2.471+s*1.403,.369,-2.626,.119,.716,.972,ink)
     for(let i=-1;i<2;i++)chair(-2.471+i*1.12,-2.626+s*.847,s>0?Math.PI:0,ink)
   }
   for(const x of [-3.95,-1.038])disk(x,2.139,-2.61,.011,.652,ink,6)
   box(-2.479,2.14,-2.61,3.415,.08,.134,ink)
   box(-2.479,2.096,-2.61,3.383,.021,.11,'light')
   books(-3.624,.819,-2.607,3);vase(-2.25,.811,-2.644,.981,linen)
 })
 function merge(data,transparent,name){
   const g=new T.BufferGeometry()
   for(const [key,values,size] of [['position',data.p,3],['uv',data.u,2],['color',data.rgb,3]])
     g.setAttribute(key,new T.Float32BufferAttribute(values,size))
   g.setIndex(data.ix);g.computeBoundingSphere()
   const mat=new T.MeshBasicMaterial({map:texture,vertexColors:true,side:transparent?T.FrontSide:T.DoubleSide,transparent,depthWrite:!transparent,opacity:transparent?.66:1})
   const mesh=new T.Mesh(g,mat);mesh.name=name;mesh.renderOrder=transparent?-5:0
   group.add(mesh);return mesh
 }
 merge(body,false,'Studio · joinery and furnishings')
 merge(shadows,true,'Studio · soft contact shadows')

 // One mipmapped leaf surface for the street planters and both floors.
 const leaves=merge(greens,false,'Studio · living foliage')
 leaves.geometry.computeVertexNormals()
 const lamina=document.createElement('canvas')
 lamina.width=128;lamina.height=256
 const vein=lamina.getContext('2d')
 vein.fillStyle='#e5e5da';vein.fillRect(0,0,128,256)
 for(let i=0;i<2900;i++){
   vein.fillStyle=i%2?'rgba(92,110,80,.12)':'rgba(255,255,225,.26)'
   vein.fillRect(nursery()*128,nursery()*256,1+nursery()*2,1+nursery()*4)
 }
 for(const side of [-1,1])for(let y=26;y<306;y+=18){
   vein.beginPath();vein.moveTo(64,y)
   vein.quadraticCurveTo(64+side*48,y-14,64+side*68,y-52)
   vein.strokeStyle='rgba(255,255,224,.72)';vein.lineWidth=1.35;vein.stroke()
 }
 vein.fillStyle='#abb39c';vein.fillRect(61,0,2,256)
 vein.fillStyle='#ffffda';vein.fillRect(63,0,3,256)
 leaves.material.map=new T.CanvasTexture(lamina)
 leaves.material.map.colorSpace=T.SRGBColorSpace
 leaves.material.map.anisotropy=4
 leaves.material.onBeforeCompile=shader=>{
   const vary='varying vec3 leafEye; varying vec3 leafN;\n'
   shader.vertexShader=vary+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    leafEye=cameraPosition-(modelMatrix*vec4(position,1.)).xyz;
    leafN=mat3(modelMatrix)*normal;
   `)
   shader.fragmentShader=vary+shader.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 n=normalize(leafN),v=normalize(leafEye);
    vec3 sky=normalize(vec3(.35,.84,.38));
    vec3 ray=reflect(-v,n);
    float wax=pow(max(dot(ray,sky),0.),26.);
    float rim=pow(1.-clamp(abs(dot(v,n)),0.,1.),4.);
    outgoingLight+=vec3(.91,.98,1.)*(.095*wax+.017*rim);
    vec2 uvLeaf=vMapUv*vec2(1.,2.);
    float closeLeaf=1.-smoothstep(.035,.14,length(fwidth(uvLeaf)));
    if(closeLeaf>0.){
      vec2 bead=(uvLeaf-vec2(.69,1.13))/.092;
      vec2 smallBead=(uvLeaf-vec2(.31,.72))/.055;
      if(dot(smallBead,smallBead)<dot(bead,bead))bead=smallBead;
      float rho=dot(bead,bead);
      float mask=(1.-smoothstep(.76,1.12,rho))*closeLeaf;
      vec3 dome=vec3(bead,sqrt(max(0.,1.-rho)));
      vec3 lightDir=normalize(vec3(-.42,.5,.86)+v*.28);
      float spot=pow(max(dot(dome,lightDir),0.),42.);
      outgoingLight=mix(outgoingLight,outgoingLight*(.61+max(0.,-bead.y))+
        vec3(.83,.93,1.)*(.87*spot+.085*rho+.028),mask);
    }
    #include <opaque_fragment>
   `)
 }
 const leather=merge(hides,false,'Studio · hand-finished leather')
 leather.geometry.computeVertexNormals()
 // The bright storefront moves across the waxed edges as the visitor moves.
 leather.material.onBeforeCompile=shader=>{
   const vary='varying vec3 leatherEye; varying vec3 leatherN;\n'
   shader.vertexShader=vary+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    leatherEye=cameraPosition-(modelMatrix*vec4(position,1.)).xyz;
    leatherN=mat3(modelMatrix)*normal;
   `)
   shader.fragmentShader=vary+shader.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 n=normalize(leatherN),v=normalize(leatherEye);
    vec3 ray=reflect(-v,n);
    float windowShine=smoothstep(.58,.96,ray.x)*smoothstep(-.08,.14,ray.y);
    float grazing=pow(1.-clamp(abs(dot(n,v)),0.,1.),3.);
    float lamp=pow(max(0.,dot(ray,normalize(vec3(.32,.89,.26)))),16.);
    outgoingLight+=vec3(.98,.79,.56)*(.041*lamp+.012*grazing)+vec3(.079,.082,.088)*windowShine;
    #include <opaque_fragment>
   `)
 }
 const banks=Object.values(screens).map((data,i)=>merge(data,false,'Studio · screen bank '+i))
 let requested=false
 return files=>{
   if(requested)return
   requested=true
   files.forEach((file,i)=>{
     const image=new Image()
     image.onload=()=>{
       const panel=banks[i],uv=panel.geometry.attributes.uv
       // Preserve the baked atlas until each complete photograph is decoded.
       const limit=typeof matchMedia==='function'&&matchMedia('(pointer: coarse)').matches?1280:2560
       let source=image
       if(image.naturalWidth>limit){
         source=document.createElement('canvas');source.width=limit;source.height=limit*9/16
         source.getContext('2d').drawImage(image,0,0,source.width,source.height)
       }
       const tex=new T.Texture(source)
       tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;tex.needsUpdate=true
       for(let v=0;v<uv.count;v+=4)uv.array.set([0,0,1,0,1,1,0,1],v*2)
       uv.needsUpdate=true
       panel.material.map=tex;panel.material.vertexColors=false;panel.material.needsUpdate=true
       if(typeof stroll!=='undefined'&&stroll?.studio)stroll.stillFrame=null
     }
     image.src=file
   })
 }
}
