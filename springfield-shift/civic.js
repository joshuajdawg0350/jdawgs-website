'use strict'
// Reuse the street scene's streaming cells and draw one lettering layer per
// occupied cell. Footprints are the same rings that appear in the GPS.
function CivicScene({works,aircraft,mirrorDrone,citySun,box,post,plane,shape,ball,slab,ico,cone,quad,batch,clearRoad,stats}){
 const {sites,signs,fields}=CIVIC
 const counts=stats.civic={sites:sites.length,signs:0,fronts:0,grounds:fields.length,byKind:{}}
 const tile=224,cols=9,rows=Math.ceil((sites.length+25)/cols),W=cols*tile,H=rows*60
 const brick='#9a4938',buff='#ccbaa3',trim='#eee6d8',blue='#274655',iron='#343e44',slate='#4a5457'
 const colors=sites.map(([kind,name],i)=>{
   counts.byKind[kind]=(counts.byKind[kind]||0)+1
   if(kind==='hospital')return [name.startsWith('Mercy')?'#23566b':'#184b76','#faffff','#86d0d8']
   if(kind==='fire')return ['#94252d','#fff2df','#f3c666']
   if(kind==='golf')return name==='Fun Acre'?['#047775','#fff5c7','#fb8a55']:['#164831','#fffbe8','#d4bf74']
   if(kind==='cemetery')return [name.includes('Hazelwood')?'#702640':name.includes('Maple')?'#55301a':'#263638','#f9f5e8','#cfbc8b']
   if(kind==='park')return ['#15503f','#fff3d6','#b8df80']
   if(/Central High/.test(name))return ['#e9dfc9','#262629','#a9302e']
   if(/Parkview/.test(name))return ['#074a3a','#fffcee','#efc84b']
   if(/Kickapoo/.test(name))return ['#4b2c21','#ffffe4','#eac445']
   if(/Glendale/.test(name))return ['#162e53','#fff','#cc4543']
   if(kind==='college')return ['#612538','#fff9e6','#f4ce86']
   if(kind==='apartments')return [['#1e3a42','#422c2f','#30354b','#3c4630'][i%4],'#fff4dc','#d1af76']
   if(kind==='church')return [['#413143','#33435a','#524137','#265054'][i%4],'#fffcf3','#dfb970']
   return [['#193552','#37515b','#573442'][i%3],'#fff8e8','#f9c765']
 })
 const churchWindow=sites.length+6,schoolWindow=churchWindow+1,bay=churchWindow+2,lancet=bay+1,rose=bay+2,garage=bay+3
 const words=Shop.texture(W,H,q=>{
   const rect=(x,y,w,h,col)=>{q.fillStyle=col;q.fillRect(x,y,w,h)}
   const line=(txt,font,fg,x,y,wide)=>{q.font=font;q.fillStyle=fg;q.fillText(txt,x,y,wide)}
   for(let i=0;i<=garage+13;i++){
     q.save();q.translate((i%cols)*tile,Math.floor(i/cols)*60)
     q.textBaseline='middle';q.textAlign='center'
     if(i<sites.length){
       const [kind,name]=sites[i],[bg,fg,accent]=colors[i]
       rect(0,0,tile,60,bg)
       rect(7,5,210,1,accent);rect(7,54,210,1,accent)
       const fire=kind==='fire',park=kind==='park'
       const text=name.replace(/Springfield Fire Station /,'Fire Station ').toUpperCase()
       if(kind==='market'||kind==='parts'){
         q.save();q.scale(224/256,60/56);shopPanel(q,name);q.restore()
       }else if(fire){
         line(/Battlefield/.test(name)?'B A T T L E F I E L D':'S P R I N G F I E L D','bold 11px DM, sans-serif',accent,112,15,191)
         line(text.replace('BATTLEFIELD ','').replace('STATION ','STATION  No. '),'28px Anton, sans-serif',fg,112,36,197)
       }else if(kind==='cemetery'||kind==='golf'){
         const lines={'Maple Park Cemetery':['MAPLE PARK','CEMETERY   •   EST. 1876'],'Springfield National Cemetery':['SPRINGFIELD','NATIONAL CEMETERY'],'Hazelwood Cemetery':['HAZELWOOD','CEMETERY   •   EST. 1867'],'Horton Smith Golf Course':['HORTON SMITH','G O L F   C O U R S E'],'Twin Oaks Country Club':['TWIN OAKS','C O U N T R Y   C L U B']}[name]
         if(lines){
           line(lines[0],'bold 25px Georgia,serif',fg,112,22,201)
           line(lines[1],'bold 13px DM,sans-serif',accent,112,43,199)
         }else line(text,'bold 21px Georgia,serif',fg,112,31,201)
       }else if(park){
         q.beginPath();q.moveTo(23,11);q.lineTo(10,38);q.lineTo(36,38);q.closePath();q.fillStyle=accent;q.fill();rect(21,32,4,13,accent)
         line(text,'26px Anton, sans-serif',fg,126,31,173)
       }else if(kind==='apartments'){
         const base=text.replace(/ (APARTMENT HOMES|APARTMENTS)$/,'')
         if(base!==text){
           line(base,'bold 25px Georgia,serif',fg,112,21,195)
           line('A P A R T M E N T S','bold 12px DM,sans-serif',accent,112,43,185)
         }else line(text,'bold 22px Georgia,serif',fg,112,30,200)
       }else if(text.length<=22){
         line(text,kind==='church'?'bold 22px Georgia, serif':'24px Anton, sans-serif',fg,112,31,199)
       }else{
         let cut=0
         for(let i=1;i<text.length;i++)if(text[i]===' '&&Math.abs(i-text.length*.5)<Math.abs(cut-text.length*.5))cut=i
         line(text.slice(0,cut),'20px Anton,sans-serif',fg,112,20,202)
         line(text.slice(cut+1),'18px Anton,sans-serif',fg,112,41,202)
       }
     }else if(i<churchWindow){
       ApartmentPane(q,i-sites.length)
     }else if(i===churchWindow){
       rect(0,0,tile,60,'#d1ab82')
       for(let j=1;j<6;j++){
        const X=j*37
        q.beginPath();q.moveTo(X-13,56);q.lineTo(X-13,17);q.lineTo(X,5);q.lineTo(X+13,17);q.lineTo(X+13,56)
        q.fillStyle='#1f2a38';q.fill()
        for(let k=0;k<5;k++)for(let u=0;u<3;u++)rect(X-10+u*7,18+7*k,5.5,6,['#335b82','#9e4938','#deb165','#718faa'][(u+k*j)%4])
       }
     }else if(i===schoolWindow){
       rect(0,0,tile,60,'#a4553b')
       for(let j=0;j<8;j++){rect(0,j*8,224,.72,'#794736');for(let t=0;t<7;t++)rect(t*36+(j%2)*18,j*8,.7,8,'#794736')}
       rect(12,10,200,38,'#e2dcca');rect(16,13,192,31,'#243f52')
       for(let j=0;j<7;j++){
         rect(17+27*j,14,25,9,'#94b4bf');rect(17+27*j,25,25,17,j%3===1?'#547181':'#39576c')
         rect(42+27*j,12,1,32,'#d3dadb')
       }
       rect(9,47,206,3,'#c1b7a1')
     }else if(i===lancet||i===rose){
       rect(0,0,tile,60,'#855d4e')
       const ring=i===rose
       for(const [w,h,col] of [[97,ring?26:12,'#efe6da'],[76,ring?21:9,'#18232f'],[67,ring?18:8,'#33455b']]){
         q.beginPath();q.ellipse(112,ring?30:15,w,h,0,0,TW);q.fillStyle=col;q.fill()
         if(!ring)rect(112-w,15,w*2,43,col)
       }
       if(ring){
         for(let k=0;k<10;k++){
           const t=k*TW/10
           q.beginPath();q.ellipse(112+cos(t)*45,30+sin(t)*12,11,3,0,0,TW);q.fillStyle=['#c38e5d','#7695ba','#904d41'][k%3];q.fill()
         }
         rect(104,19,16,23,trim);rect(84,26,56,3,trim)
       }else{
         for(let j=1;j<=4;j++)rect(38,6+10*j,148,1.25,'#bcc0c8')
         for(let j=-1;j<=1;j++)rect(110+j*39,13,4,45,'#1f2835')
       }
     }else if(i>garage){HospitalTile(q,i-garage-1)
     }else if(i===garage){
       rect(0,0,tile,60,'#191c21')
       rect(22,19,180,40,'#9b2e23');rect(24,12,176,12,'#c74732')
       for(let j=0;j<2;j++){
          rect(30+j*86,16,78,15,'#121a23');rect(32+j*86,16,73,11,'#3e505c')
          rect(31+j*86,37,36,5,'#f2cc83');rect(28+j*88,48,80,10,'#212327')
       }
       rect(70,33,84,18,'#292831')
       for(let k=0;k<6;k++)rect(74,34+3*k,76,1.6,'#a3aab2')
       rect(24,52,176,5,'#d2cbbb');rect(34,10,156,2,'#c9b29f')
     }else{
       rect(0,0,tile,60,'#392837');rect(6,3,212,57,'#ae2825')
       for(let j=0;j<8;j++)rect(7,6+7*j,210,.75,'#7d1d20')
       for(let k=0;k<2;k++)for(let j=0;j<5;j++){
         rect(12+j*41,17+11*k,35,9,'#141f28');rect(15+j*41,18+11*k,29,6,'#546c79')
         rect(16+j*41,18+11*k,26,1.7,'#afc9d4')
       }
       rect(6,57,212,2,'#512826')
     }
     q.restore()
   }
 })
 words.anisotropy=4
 const material=new T.MeshBasicMaterial({map:words,side:T.FrontSide,vertexColors:true})
 const glazing=medicalGlass(words,cols,rows,garage+1,aircraft,mirrorDrone,citySun)
 function face(id,x,y,z,a,w,h,shade='#fff'){
   const b=batch(x,z),kind=id-garage-1,slot=(kind>=-12&&kind<=4||kind===12)?"glazing":"civic",m=b[slot]||(b[slot]={v:[],n:[],c:[],u:[],i:[]})
   const ca=cos(a),sa=sin(a),X=w*ca*.5,Z=w*sa*.5
   const lo=y-h*.5,hi=y+h*.5
   quad(m,[x-X,lo,z-Z,x+X,lo,z+Z,x+X,hi,z+Z,x-X,hi,z-Z],[-sa,0,ca],shade)
   const u=((id%cols)*tile+2)/W,t=1-(Math.floor(id/cols)*60+58)/H
   const r=u+(tile-4)/W,v=t+56/H
   m.u.splice(m.u.length-8,8,u,t,r,t,r,v,u,v)
 }
 function axes(x,z,A){
   const u=cos(A),v=sin(A),point=(a,b)=>[x+a*u-b*v,z+a*v+b*u]
   function b(a,y,d,w,h,t,c,top=0){
     box(x+a*u-d*v,y,z+a*v+d*u,w,h,t,c,A,0,0,top)
   }
   function flat(i,a,y,d,w,h,col){face(i,x+a*u-d*v,y,z+a*v+d*u,A,w,h,col)}
   function clear(a,b,r){return clearRoad(...point(a,b),r)}
   function pole(a,y,d,w,h,c){post(x+a*u-d*v,y,z+a*v+d*u,w,h,c)}
   function roof(a,y,d,w,h,t,c){
     const X=x+a*u-d*v,Z=z+a*v+d*u,p=(l,H,r)=>[X+l*u-r*v,y+H,Z+l*v+r*u]
     for(let side of [-1,1]){
       const l=side*w*.5,D=side*t*.5
       quad(batch(X,Z),[...p(l,0,-D),...p(0,h,-D),...p(0,h,D),...p(l,0,D)],[side*u*.44,.894,side*v*.44],c,roofFinish(A+PI/2,"shingles"))
       quad(batch(X,Z),[...p(-l,0,D),...p(l,0,D),...p(0,h,D),...p(0,h,D)],[-side*v,0,side*u],buff)
     }
   }
   return {b,point,flat,clear,pole,roof}
 }
 const inCell=new Map(),buildings=new Map(),front=new Map()
 function add(x,z,fn){
   const k=Streets.partition(x,z).i
   if(!inCell.has(k))inCell.set(k,[])
   inCell.get(k).push(fn)
 }
 for(const [i,[kind,name,x,z,park,ids]] of sites.entries()){
   if(['park','apartments','hospital','market','parts'].includes(kind))continue
   ids.forEach((id,j)=>{
     const b=BLOCKS.buildings[id]
     if(!b||b[2]*b[3]<83||buildings.has(b)||kind==='college'&&j>0||kind==='church'&&b[9]?.length>1)return
     buildings.set(b,{i,main:!j&&name!=='Central High School'})
   })
 }
 for(let [i,b] of CIVIC.extras||[])buildings.set(b,{i,main:true})
 function placard(i,x,z,A){
   const [kind,name]=sites[i],park=kind==='park'||kind==='golf',fire=kind==='fire',c=colors[i]
   const grounds=kind==='golf'||kind==='cemetery'||kind==='hospital'
   const width=grounds?6.17:park?4.96:fire?4.38:5.8,height=grounds?1.79:park?1.24:1.42
   const {b,point,pole}=axes(x,z,A),stone=park?'#958571':fire?brick:'#b99a7b'
   if(kind==='market'||kind==='parts'){
     const high=name==='Walmart Supercenter',W=high?8.44:6.78,H=high?2.27:1.86,Y=high?9.1:6.53
     pole(0,Y*.5,0,.252,Y,iron)
     pole(0,.412,0,.538,.824,'#949797')
     b(0,Y,0,W+.18,H+.17,.39,iron)
     b(0,Y-H*.5-.13,0,W+.17,.122,.42,'#b9bbb9')
     for(const j of [-1,1])face(i,x-j*sin(A)*.214,Y,z+j*cos(A)*.214,A+(j<0?PI:0),W,H)
     return
   }
   const y=grounds?1.99:park?1.83:1.66
   if(name==='Maple Park Cemetery'){
     axes(x,z,A).roof(0,y+1,0,width+.4,.79,.67,'#443528')
   }
   if(/Fassnight|Phelps Grove/.test(name)){
     for(let j of [-1,1]){
       const u=j*(width/2+.23)
       b(u,.315,0,1.09,.63,1.09,buff)
       for(let t=0;t<8;t++)b(u,.76+t*.29,0,.878,.28,.884,['#9b8f7e','#9e9481','#aa9d8b'][t%3])
       b(u,3.06,0,1.1,.19,1.1,trim)
       const [X,Z]=point(u,0);ball(X,3.39,Z,.302,'#c4baa7')
     }
   }else for(let j of [-1,1]){
     const u=j*(width/2-.18)
     b(u,1.23,0,.39,2.46,.47,stone)
     b(u,2.515,0,.5,.135,.575,trim)
     b(u,.29,0,.55,.58,.647,stone)
   }
   if(park||kind==='college'||kind==='cemetery'){
     const r=width*.5
     b(0,.144,-.13,width+.63,.31,1.43,'#9c856a')
     b(0,.329,-.13,width+.38,.086,1.16,'#5d4936')
     for(let k=-3;k<=3;k++){
       const [X,Z]=point(k*r*.28,.258)
       shape(X,.499,Z,ico,.44,.272,.28,k%2?'#587334':'#6b823a')
       if(k%2)ball(X,.664,Z,.146,kind==='cemetery'?'#f7f0dc':k<0?'#e69047':'#c74644')
     }
   }
   if(!park){
     b(0,.44,0,width+.41,.88,.69,fire?brick:'#a56c56')
     b(0,.916,0,width+.55,.161,.78,trim)
   }
   b(0,y,0,width+.09,height+.12,.35,iron);b(0,y+height/2+.096,0,width+.17,.084,.46,c[2])
   for(const j of [-1,1])face(i,x-j*sin(A)*.19,y,z+j*cos(A)*.19,A+(j<0?PI:0),width,height)
   if(fire){
     pole(-1,.34,.76,.159,.68,'#d62e26');pole(-1,.73,.76,.22,.11,'#f7ce4e')
     pole(-1,.833,.76,.149,.122,'#d33f30')
   }
 }
 for(let [i,x,z,deg] of signs){
   if(!front.has(i))front.set(i,{x,z,deg})
   if(['Central High School','Saint Agnes Cathedral','Fire Station 2'].includes(sites[i][1]))continue
   if(sites[i][1]==='Fire Station 13')x-=10.5
   for(const shift of [0,1.6,3,4.5,6.2]){
     const A=deg*PI/180,u=x+cos(A)*shift,v=z+sin(A)*shift
     if(!clearRoad(u,v,4))continue
     add(u,v,()=>placard(i,u,v,A));counts.signs++;break
   }
 }

 // A campus' longer wings share the same masonry but only its street
 // entrance gets a canopy. Facade segments come from the building ring.
 function parcel(record){
   const site=buildings.get(record)
   if(!site)return false
   const {i,main}=site,[kind,name]=sites[i],fire=kind==='fire',church=kind==='church'
   const [x,z,w,d,deg,floors,category,dm,P]=record
   const agnes=name==='Saint Agnes Cathedral',grand=name==='Fire Station 1'
   const H=grand?6.6:agnes?11.53:fire?sat(dm*.1,6.3,9.25):church?sat(dm*.1,5.2,16):Math.max(4.8,dm*.1)
   const n=P.length/2,pts=[],base=colors[i][0],station=+name.match(/\d+/)?.[0]
   const old=/Agnes|Episcopal|Cathedral|Christ Church|Calvary Temple|St\.? Paul|Presbyterian|First Baptist|First and Calvary|Grace United|Catholic/.test(name)
   const wall=agnes?'#855d4e':grand?brick:fire?station===1?'#b6947a':brick:church?(old?'#d5c5a9':['#99523d','#c9ad92','#d7cebd'][i%3]):['#98513a','#b46345','#a95a43'][i%3]
   const facing=front.get(i)
   const alpha=facing?Math.atan2(facing.z-z,facing.x-x):deg*PI/180+PI*.5
   const b=batch(x,z),segments=[]
   for(let j=0;j<n;j++)pts.push(new T.Vector2(x+P[2*j]*.1,z+P[2*j+1]*.1))
   for(let j=0;j<n;j++){
     const p=pts[j],t=pts[(j+1)%n],dx=p.x-t.x,dz=p.y-t.y,l=Math.hypot(dx,dz)
     if(l<.03)continue
     const A=Math.atan2(dz,dx),X=(p.x+t.x)*.5,Z=(p.y+t.y)*.5
     const side=cos(A+PI*.5-alpha)
     const score=side+(Math.min(l,fire?19:25)*.042)+.004*((X-x)*cos(alpha)+(Z-z)*sin(alpha))
     segments.push({X,Z,l,A,score,p,t})
   }
   if(!segments.length)return false
   segments.sort((a,b)=>b.score-a.score)
   const primary=segments[0]
   for(let {X,Z,l,A,p,t} of segments){
     const m=primary.X===X&&primary.Z===Z&&main
     const C=cos(A),S=sin(A),nx=-S,nz=C
     const cover=(lo,hi,col)=>quad(b,[t.x,lo,t.y,p.x,lo,p.y,p.x,hi,p.y,t.x,hi,t.y],[nx,0,nz],col)
     cover(-.09,H,wall)
     if(l<1.2)continue
     coverAt(.44,.89,fire?'#ac8f75':'#aa987f')
     function coverAt(y,h,col){
       const q=v=>[v.x+nx*.047,y-h/2,v.y+nz*.047],r=v=>[v.x+nx*.047,y+h/2,v.y+nz*.047]
       quad(b,[...q(t),...q(p),...r(p),...r(t)],[nx,0,nz],col)
     }
     coverAt(H-.37,.286,church?trim:'#e0bd98')
     if(l>3.5)box(X,H+.089,Z,l+.14,.19,.365,fire?trim:church?'#9c9b8e':slate,A)
     if(agnes){
       if(X>184&&l>6)continue
       for(let k=0,cols=Math.floor(l/4.3);k<cols;k++){
         const a=l*((k+.5)/cols-.5)
         face(lancet,X+C*a+nx*.066,5.48,Z+S*a+nz*.066,A,2.63,5.96)
       }
       continue
     }
     if(l<5||m&&fire)continue
     if(!fire&&!church){
       if(kind==='college'||main&&l>14){
         const N=Math.max(1,Math.round(l/8.2))
         for(let j=0;j<=N;j++){
           const u=l*(j/N-.5)
           if(m&&Math.abs(u)<8.1)continue
           box(X+C*u+nx*.15,H*.5,Z+S*u+nz*.15,.55,H,.54,wall,A)
           box(X+C*u+nx*.23,H-.311,Z+S*u+nz*.23,.76,.38,.67,trim,A)
         }
         box(X+nx*.08,H+.29,Z+nz*.08,l+.12,.21,.63,trim,A)
       }
       const floors=sat(Math.round(H/3.93),1,6),cols=sat(Math.floor(l/8),1,14)
       for(let k=0;k<cols;k++)for(let j=0;j<floors;j++){
          if(m&&Math.abs(k-(cols-1)*.5)<1&&j===0)continue
          const u=l*((k+.5)/cols-.5)
          face(schoolWindow,X+C*u+nx*.067,H*(j+.514)/floors,Z+S*u+nz*.067,A,l/cols,H*.9/floors,'#e8e5dd')
       }
     }else{
       const cols=sat(Math.floor(l/(church?4.5:6)),1,12),h=Math.min(church?4.13:1.86,H*.5)
       for(let k=0;k<cols;k++){
         if(m&&Math.abs(k-(cols-1)*.5)<1)continue
         let u=l*((k+.5)/cols-.5),a=X+C*u+nx*.081,v=Z+S*u+nz*.081
         box(a,H*.48,v,2.02,h,.19,trim,A)
         box(a+nx*.107,H*.48,v+nz*.107,1.68,h-.29,.083,blue,A)
         box(a+nx*.166,H*.48,v+nz*.166,.132,h-.17,.071,trim,A)
         if(church){
            box(a+nx*.163,H*.53,v+nz*.163,1.75,.122,.05,'#d9cba8',A)
            box(a+nx*.182,H*.48,v+nz*.182,.136,h-.44,.037,'#d3a16f',A)
         }
       }
     }
   }
   const key=(Math.abs(x*191+z*337)+13)>>>0,turn=deg*PI/180
   const cap=church?'#828a8b':SpringfieldFinishes.deck(2,key)
   const finish=roofFinish(turn,church&&w*d<360?'metal':'membrane')
   for(let [j,k,t] of T.ShapeUtils.triangulateShape(pts,[])){
     const a=pts[j],c=pts[t],d=pts[k]
     quad(b,[a.x,H,a.y,c.x,H,c.y,d.x,H,d.y,d.x,H,d.y],[0,1,0],cap,finish)
   }
   // The pitched nave and station have their own ridge geometry.
   if(!grand&&w*d>225){
     const chapel=church?(main?(agnes?{X:189,Z:531,A:-PI/2,span:21}:{...primary,span:Math.min(primary.l,42)}):{...primary,span:0}):null
     works.service(x,z,H,w,d,turn,pts,key,false,true,chapel)
   }
   if(!main)return true
   counts.fronts++
   if(agnes){cathedral(i);return true}
   if(grand){grandStation(i);return true}
   const {X,Z,l,A}=primary,{b:f,flat,clear,pole,point,roof}=axes(X,Z,A)
   const span=Math.min(l,42)
   if(fire){
     const count=station===1&&span>=18?3:span>11?2:1,entry=span-count*4.9>4.6
     const w=Math.min(5.59,(span-(entry?5.6:0))/count)
     const offset=entry?2.75:0
     const h=Math.min(4.67,H*.667)
     if(station===1)roof(offset,H+.14,-4.52,w*count+.56,2.15,10,'#843d31')
     for(let j=0;j<count;j++){
       const u=offset+(j-(count-1)*.5)*w
       f(u,h*.5+.069,.16,w-.28,h+.17,.309,buff)
       flat(bay,u,h*.5,.329,w-.71,h)
       f(u,h+.38,.21,w-.1,.33,.38,trim)
       if(H-h>2.18)for(let k=-1;k<=1;k++){
         f(u+k*.928,h+1.06,.117,.74,.74,.233,trim)
         f(u+k*.928,h+1.06,.243,.58,.57,.067,blue)
       }
       if(clear(u,2.52,w*.57))f(u,.004,1.74,w+.02,0,3.5,'#c9bfb3')
       if(clear(u,6.7,w*.59))f(u,.003,5.5,w+.02,0,4.2,'#c9bfb3')
       for(let k of [-1,1])if(clear(u+k*(w*.5-.203),.821,.28))pole(u+k*(w*.5-.203),.505,.821,.111,1.01,'#ffbf20')
     }
     const mid=entry?offset-(count*w+5.3)/2:0
     if(entry){
       f(mid,H*.544,.352,5.03,H*1.09,.833,wall)
       f(mid,H*1.097,.34,5.25,.244,.96,trim)
       f(mid,1.628,.778,2.88,3.256,.122,iron)
       for(const j of [-1,1])f(mid+j*.65,1.539,.87,1.18,2.9,.098,blue)
       f(mid,3.4,1.044,3.51,.247,1.43,trim)
     }
     const wid=entry?4.71:Math.min(8.7,span*.98),height=Math.min(1.5,wid*.284)
     f(mid,entry?5.03:H-1.02,entry?.798:.079,wid+.176,height+.127,.183,trim)
     flat(i,mid,entry?5.03:H-1.02,entry?.913:.196,wid,height)
   }else if(church){
     const w=Math.min(span*.86,11),height=H+.15
     if(span>6.2){
       roof(0,height,-2.44,w,Math.min(w*.35,4),6.7,slate)
       if(old||/Methodist|Baptist|Lutheran|Orthodox|Chapel/.test(name)&&i%3===0){
         const u=span*.3,h=old?6:3.71
         f(u,H+h/2,-2.17,3.31,h,3.5,wall);f(u,H+h,-2.17,3.68,.364,3.8,trim)
         for(let j of [-1,1])f(u+j*.66,H+h*.528,-.386,.654,h*.5,.105,iron)
         const [sx,sz]=point(u,-2.17)
         shape(sx,H+h+3.51,sz,steeple,2.48,7,2.48,'#434e52',0,-A+PI/4)
         if(!/Salvation|Latter.day|Kingdom Hall/.test(name)){
           f(u,H+h+7.53,-2.17,.123,1.84,.147,'#dfca90');f(u,H+h+7.83,-2.17,1.05,.128,.147,'#dfca90')
         }
       }
     }
     f(0,1.89,.213,Math.min(4.84,span),3.78,.392,trim)
     for(let j of [-1,1])f(j*.75,1.7,.454,1.426,3.35,.135,'#63402e')
     if(H>6)flat(churchWindow,0,H*.695,.238,w*.647,Math.min(3.3,H-4.62))
     for(let k=0;k<3;k++)if(clear(0,1.8,1.52))f(0,.071+k*.127,1-k*.25,5.1-k*.17,.14,2-k*.5,buff)
   }else{
     const w=Math.min(14.75,l*.857),height=Math.min(H-.69,4.79)
     const parkview=/Parkview/.test(name),h=parkview?Math.min(H,7.51):3.18
     f(0,h/2,.316,w,h,.566,trim)
     for(let j=0;j<6;j++)f(w*((j+.5)/6-.5),h/2,.622,w/6-.176,h-.24,.132,parkview?'#326273':blue)
     if(clear(0,2.31,1.54)){
       f(0,3.46,1.62,w+.69,.38,3.39,parkview?'#eddcb9':base)
       for(let j of [-1,1]){
         pole(j*w*.414,1.7,2.75,.156,3.4,iron)
         pole(j*w*.414,.43,2.75,.251,.86,buff)
         f(j*w*.28,3.224,2.16,1.43,.09,.42,'#fff1d5')
       }
       f(0,3.672,1.62,w+.85,.08,3.54,trim)
       if(kind==='college')for(let j=-2;j<=2;j++)f(j*w/6,1.55,.731,.09,3.09,.124,iron)
     }
     flat(i,0,height,.766,w*.84,Math.min(1.817,w*.185))
   }
   return true
 }
 // Grand Street faces north. Keep the irregular hall behind the apparatus wing.
 function grandStation(i){
   const {b,flat,pole,roof}=axes(651.1,1356.56,PI)
   b(0,3.51,-6.61,18.76,7.02,13.43,'#caba9e')
   b(0,.006,3.05,19.76,0,6.39,'#c6bfb1')
   roof(0,7.04,-6.53,19.13,3.6,13.89,'#a84234')
   b(0,6.85,.194,19,.33,.47,buff)
   for(let j=-1;j<=1;j++){
     const u=j*5.86
     b(u,2.48,.15,5.42,4.96,.336,trim)
     flat(garage,u,2.377,.34,4.97,4.74)
     b(u,5.79,.16,.92,1.07,.23,trim)
     b(u,5.79,.31,.59,.83,.09,'#6c7271')
     for(let side of [-1,1])pole(u+side*2.69,.53,.904,.095,1.06,'#ffd34b')
   }
   b(-15.83,3.21,-10.9,13.5,6.42,9.04,brick)
   roof(-15.85,6.44,-10.4,14.05,2,9.78,'#9e3c34')
   flat(i,-15.83,5,-6.26,6.2,1.52)
   b(-15.83,3.33,-5.15,8.2,.43,3.02,'#9e3c34')
   for(let s of [-1,1]){
     pole(-15.83+s*3.6,1.61,-4.02,.152,3.22,trim)
     b(-15.83+s*.91,1.51,-6.31,1.72,3,.23,blue)
   }
 }
 // Jefferson elevation, with the raised stoop, four white columns and oculus.
 function cathedral(i){
   const {b,flat,pole,roof}=axes(189.14,530.95,-PI/2)
   b(0,5.74,-2.45,20.6,11.48,5.04,'#855d4e')
   b(0,1.06,.11,20.76,2.12,.48,'#69554d')
   b(0,9.83,.16,20.76,.48,.52,trim)
   b(0,11.25,.194,20.9,.39,.58,trim)
   for(let u of [-8,8]){
     flat(lancet,u,6,.181,2.9,5.91)
     b(u,3.08,.247,2.83,.15,.46,trim)
     for(let j=0;j<12;j++)b(Math.sign(u)*(5.818+j*.383),2.16-j*.188,1.24,.429,.195,2.41,'#bdaea0')
   }
   b(0,1.05,1.26,11.72,2.12,2.74,'#70574e')
   b(0,2.12,1.4,11.99,.18,2.81,trim)
   flat(i,0,1.26,2.65,5.47,1.21)
   for(let u of [-5.34,-1.96,1.96,5.34]){
     pole(u,6.14,1.926,.46,7.95,trim)
     for(const y of [2.42,9.79]){
       b(u,y,1.926,1.13,.34,1.13,trim)
       pole(u,y+(y>5?-.205:.205),1.926,.558,.17,buff)
     }
   }
   for(let u of [-3.61,0,3.61]){
     const h=u===0?4.71:4.11
     b(u,2.19+h*.5,.186,2.43,h,.271,trim)
     b(u,2.19+h*.5-.18,.381,1.82,h-.36,.153,'#402726')
     b(u,2.16+h,.26,2.65,.233,.69,trim)
     if(u)flat(lancet,u,8,.21,1.74,2.05)
     else flat(rose,u,7.79,.19,1.66,1.66)
   }
   b(0,10.403,1.29,12.22,1.03,2.62,trim)
   b(0,11.042,1.31,12.93,.263,2.97,buff)
   roof(0,11.192,-.22,12.96,3.41,5.96,'#69534b')
   const g=batch(189,531)
   for(let [w,h,z,c] of [[6.48,3.52,2.87,trim],[5.38,2.94,2.91,'#855d4e']]){
     quad(g,[189.14+z,11.23,530.95+w,189.14+z,11.23,530.95-w,189.14+z,11.23+h,530.95,189.14+z,11.23+h,530.95],[1,0,0],c)
   }
   flat(rose,0,12.44,2.992,1.86,1.86)
   b(0,15.52,2.42,.142,1.93,.16,'#988980');b(0,15.84,2.42,1.16,.173,.16,'#988980')
 }
 const steeple=new T.ConeGeometry(1,1,4)

 // Low equipment and field markings are streamed only near the drive.
 // Home points down the local +x axis. The two foul lengths are separate
 // ray intersections with this park's real, often asymmetric, perimeter.
 function diamond([x,z,deg,base,left,right],wall,complex){
   const A=deg*PI/180,{point,b,pole}=axes(x,z,A)
   const chalk='#fff7e2',clay='#bd7750',earth='#d69365',pine='#20534a',gold='#ffc039'
   const q=Math.SQRT1_2,k=base*q,full=base>24,soft=base<19
   const mark=(u,v,w,d,col=chalk,y=.062)=>b(u,y,v,w,0,d,col)
   function angled(u,v,y,w,h,d,c,angle){
     const [X,Z]=point(u,v)
     box(X,y,Z,w,h,d,c,A+angle)
   }
   function vec(u,v,h){const [X,Z]=point(u,v);return [X,h,Z]}
   function fan(radius,t,y){return vec(radius*cos(t),radius*sin(t),y)}
   // Mown fan and infield skin. The dirt arc is centered near the rubber.
   let reach=Math.min(left,right)
   for(let j=1;j<wall.length;j++){
     const [u,v]=wall[j-1],dx=wall[j][0]-u,dz=wall[j][1]-v
     const t=Math.min(1,Math.max(0,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz||1)))
     reach=Math.min(reach,Math.hypot(u+dx*t-x,v+dz*t-z))
   }
   const mow=reach*.91,depth=base*.68,r=base*.946
   const theta=PI/4+Math.asin(depth*q/r)
   const dirt=t=>vec(depth+r*cos(t),r*sin(t),.021)
   const sector=(p,u,v,c)=>quad(batch(x,z),[...p,...v,...u,...p],[0,1,0],c)
   for(let j=0;j<16;j++){
     const t=(j-8)*PI/32
     if(j%2===0)sector(vec(0,0,.011),fan(mow,t,.011),fan(mow,t+PI/32,.011),'#6b9b55')
     sector(vec(0,0,.021),dirt((j-8)*theta/8),dirt((j-7)*theta/8),earth)
   }
   if(!soft||complex)angled(k,0,.03,base-3.85,0,base-3.85,'#578d4c',PI/4)
   pole(0,.018,0,2.67,.055,clay)
   const pitch=full?18.44:Math.min(13.1,k)
   pole(pitch,.039,0,full?2.73:2.36,.067,clay)
   if(full)shape(...vec(pitch,0,.177),cone,2.54,.247,2.54,earth)
   mark(pitch,0,.25,.8,chalk,full?.309:.086)
   for(let s of [-1,1]){
     const L=s<0?left:right,a=s*PI/4
     angled(k/2,s*k/2,.031,base+1.6,0,2.32,earth,a)
     angled(L*q/2,s*L*q/2,.054,L,0,.23,chalk,a)
     angled(k,s*k,.137,.685,.167,.685,chalk,a)
     for(let t of [-1,1]){
       mark(t*.94,s*.96,.093,1.17)
       mark(0,s*(.96+t*.55),1.95,.093)
     }
     const h=full?10.6:6.87
     pole(L*q,h/2,s*L*q,.112,h,gold)
     b(L*q,h*.824,s*(L*q-.36),.094,h*.35,.68,gold)
   }
   angled(k*2,0,.137,.685,.167,.685,chalk,PI/4)
   mark(.06,0,.28,.5)
   sector(vec(-.33,0,.063),vec(-.075,-.25,.063),vec(-.075,.25,.063),chalk)
   // Meador's cluster shares the center behind the backstops. Keep
   // dugout roofs, benches and floodlights beyond the chalk.
   if(complex){
    for(const j of [-1,1]){
     const t=k*.51,angle=j*PI/4,d=t+5.81
     angled(t,j*d,.24,8.2,.491,1.59,'#b8b9ad',angle)
     angled(t,j*d,2.63,8.8,.23,2.36,pine,angle)
     angled(t,j*d,2.439,8.85,.16,2.31,chalk,angle)
     for(const v of [-2.65,0,2.65])pole(t+v,1.46,j*(d+v),.092,2.5,iron)
     const a=j<0?left:right,V=a*.441,H=full?22:16.6
     pole(V,H/2,j*(V+5.3),.168,H,'#94a2a7')
     b(V,H,j*(V+5.3),3.5,1.31,.271,'#63707a')
     for(const offset of [-1.26,-.42,.42,1.26])for(const row of [-.31,.31]){
       b(V+offset,H+row,j*(V+5.3),.695,.522,.47,'#e4e2d0')
     }
    }
   }
   // Padded outfield panels, capped rails and a low warning track.
   const height=full?2.91:1.86
   for(let j=1;j<wall.length;j++){
     const [u,v]=wall[j-1],[U,V]=wall[j],L=Math.hypot(U-u,V-v)
     if(L<.05)continue
     const X=(u+U)/2,Z=(v+V)/2,a=Math.atan2(V-v,U-u)
     const width=full?3.85:1.57
     plane(X-sin(a)*width/2,.017,Z+cos(a)*width/2,L,width,'#ba8864',a)
     box(X,height/2,Z,L+.09,height,.129,j%2?pine:'#23594f',a)
     box(X,height,Z,L+.17,.156,.21,gold,a)
   }
   // Three-sided backstop. Leave the upper cage open between steel rails.
   const size=full?7:base>17?4.8:3.6,H=full?5.17:3.82
   function screen(u,v,U,V){
     const l=Math.hypot(U-u,V-v),a=Math.atan2(V-v,U-u)
     for(let y of [1.04,H*.68,H])angled((u+U)/2,(v+V)/2,y,l,.084,.096,'#9ca8aa',a)
     angled((u+U)/2,(v+V)/2,.483,l,.966,.155,pine,a)
     b((u+U)/2,H*.5,(v+V)/2,.079,H,.079,slate)
   }
   screen(-size,-size*.56,-size,size*.56)
   for(let s of [-1,1]){
     screen(-size,s*size*.56,-size*.41,s*size*1.15)
     for(const [u,v] of [[-1,.56],[-.41,1.15]])b(size*u,H/2,s*size*v,.13,H,.13,slate)
   }
 }
 function ground([i,sport,x,z,w,d,deg,index,outline,layout,wall]){
   const A=deg*PI/180,{b,point,clear,pole}=axes(x,z,A)
   const line='#f2f2de'
   const mark=(a,c,W,D,col=line,y=.005)=>b(a,y,c,W,0,D,col)
   const hoop=(a,c,y,r,col)=>{
     for(let j=0;j<18;j++){
       const theta=TW*j/18,[u,v]=point(a+r*cos(theta),c+r*sin(theta))
       box(u,y,v,r*.366,.039,.077,col,A+theta+PI/2)
     }
   }
   function fill(col,h){
     const ring=outline?.length?outline:BLOCKS.parks[index]
     if(!ring?.length)return mark(0,0,w,d,col,h)
     const pts=ring.map(p=>new T.Vector2(...p))
     for(const [i,j,k] of T.ShapeUtils.triangulateShape(pts,[])){
       let a=pts[i],c=pts[k],t=pts[j]
       quad(batch(x,z),[a.x,h,a.y,c.x,h,c.y,t.x,h,t.y,t.x,h,t.y],[0,1,0],col)
     }
   }
   if(sport==='playground'){
     fill('#c89e73',-.007)
     if(!clear(0,0,4.2)||d<4.4)return
     const red='#d4432c',gold='#fac54b',green='#067473'
     for(let j of [-1,1]){
       for(let k of [-1,1]){
         pole(j*.904,1.463,k*.9,.068,2.9,green)
         b(j*.72,2.032,k*.92,.14,1.13,.11,gold)
       }
       b(0,2.51,j*.921,1.87,.132,.132,red)
       if(clear(-3,0,1.52)&&w>7){
         pole(-3,1.51,j*1.13,.081,3.02,green)
         for(let n of [-1,1])pole(-3,.98,j*.511+n*.19,.028,1.87,iron)
         b(-3,.61,j*.51,.41,.12,.57,red)
       }
     }
     if(w>7&&clear(-3,0,1.52))b(-3,3.02,0,.144,.144,2.54,gold)
     for(let i=-3;i<=3;i++){
       b(i*.25,2.013,-.926,.062,.981,.072,gold)
       b(i*.25,2.013,.926,.062,.981,.072,gold)
     }
     b(0,1.53,0,2,.176,2,red)
     shape(x,3.35,z,cone,1.583,.995,1.583,green)
     const [u,v]=point(2.18,0)
     shape(u,.869,v,slab,3.02,.134,1.064,gold,0,-A,-.486)
     for(let j=0;j<6;j++)b(-1.167,.276+j*.23,0,.162,.079,.903,green)
   }else if(sport==='basketball'||sport==='tennis'||sport==='multi'||sport==='beachvolleyball'){
     const tennis=sport==='tennis',sand=sport==='beachvolleyball'
     fill(sand?'#e9d4ad':tennis?'#397577':'#577789',-.006)
     const a=Math.min(w*.455,tennis?11.8:13.9),h=Math.min(d*.45,tennis?5.41:7.51)
     if(a<4||h<2||!clear(0,0,2))return
     if(tennis||sand){
       for(let s of [-1,1])mark(s*.507*a,0,a*.981,1.55*h,sand?'#dfc593':'#386697',.001)
     }
     mark(0,0,.11,2*h)
     for(let j of [-1,1]){
       mark(j*a,0,.113,2*h);mark(0,j*h,2*a,.107)
       if(tennis||sand){
         if(!clear(0,j*h,.5))continue
         pole(0,sand?1.31:.56,j*h,.071,sand?2.62:1.12,iron)
         mark(a*j*.52,0,a,.091);mark(j*a*.61,0,.094,1.57*h);mark(0,j*h*.78,a*2,.095)
       }else if(clear(a*j,0,1.84)){
         mark(j*(a-1.96),0,3.91,3.19,'#af5d47',.001)
         if(a>7&&h>4){
           hoop(j*(a-3.91),0,.024,1.62,line)
           for(let m of [-1,1])mark(j*(a-1.96),m*1.62,3.91,.087)
           mark(j*(a-3.91),0,.092,3.3)
         }
         pole(j*a,1.74,0,.119,3.48,iron)
         b(j*(a-.45),3.475,0,1.04,.14,.13,iron)
         b(j*(a-1),3.49,0,.121,1.096,1.87,trim)
         hoop(j*(a-1.34),0,3.05,.246,'#de5416')
       }
     }
     if(tennis||sand){
       b(0,sand?2.4:1.04,0,.07,.065,h*2,line)
       for(let j=0;j<8;j++)b(0,(sand?1.51:.18)+.108*j,0,.035,.022,h*2,iron)
     }else hoop(0,0,.015,1.43,line)
   }else if(sport==='american_football'||sport==='soccer'){
     const foot=sport==='american_football',a=w*.468,h=d*.461
     fill('#548446',-.008)
     if(a<7||h<4)return
     for(let j of [-1,1]){
       mark(j*a,0,.147,h*2);mark(0,j*h,2*a,.164)
       if(clear(a*j,0,4)){
        b(j*a,foot?3.05:2.45,0,.146,.146,foot?5.64:7.37,line)
        for(let m of [-1,1])pole(a*j,foot?5.38:1.224,m*(foot?2.8:3.67),.078,foot?4.96:2.44,line)
        if(foot)pole(j*a,1.52,0,.14,3.06,'#ffc843')
        else{
          const D=Math.min(16.5,a*.33),B=Math.min(h*.79,20.16)
          for(const side of [-1,1]){
            mark(j*(a-D*.5),side*B,D,.156)
            mark(j*(a-D/6),side*B*.46,D/3,.14)
          }
          mark(j*(a-D),0,.14,2*B)
          mark(j*(a-D/3),0,.14,.92*B)
          mark(j*(a-D*.667),0,.28,.28)
          if(clear(j*(a+1),0,3.98)){
            for(let s of [-1,1])b(j*(a+.78),.11,s*3.67,1.56,.14,.14,line)
            for(let k=-3;k<=3;k++)b(j*(a+1.49),1.03,k*1.17,.038,2.06,.038,line)
            for(let k=0;k<4;k++)b(j*(a+1.49),.21+.61*k,0,.045,.039,7.31,line)
            for(let k=-3;k<=3;k++)b(j*(a+.76),2.09,k*1.17,1.55,.041,.047,line)
            for(let side of [-1,1])b(j*a,2.27,side*3.67,.09,.35,.09,line)
          }
        }
       }
     }
     mark(0,0,.159,h*2)
     if(foot)for(let j=-5;j<=5;j++)mark(j*a/6,0,.154,h*2)
     else hoop(0,0,.014,Math.min(9.15,h*.5),line)
   }else if(sport==='track'||sport==='athletics'){
     const ring=outline?.length?outline:BLOCKS.parks[index]
     if(d<16)fill('#ae6750',-.012)
     else if(ring?.length)for(let j=0;j<ring.length;j++){
       const [u,v]=ring[j],[U,V]=ring[(j+1)%ring.length]
       const span=Math.hypot(U-u,V-v)
       if(span<.3)continue
       const a=Math.atan2(V-v,U-u)
       plane((u+U)/2,-.006,(v+V)/2,span+.75,3.73,'#b3624b',a)
       for(let m=-1;m<=1;m++)plane((u+U)/2-m*1.18*sin(a),-.001,(v+V)/2+m*1.18*cos(a),span+.25,.089,line,a)
     }
   }else if(sport==='baseball'||sport==='softball'){
     if(x===1131&&z===-301.9)return
     fill('#61934e',.003)
     diamond(layout,wall,sites[i]?.[1]==='Meador Park')
   }
 }
 SpringfieldGrounds({axes,add,clearRoad,box,post,ball,shape,quad,batch,cone,stats})
 for(let field of fields)add(field[2],field[3],()=>ground(field))
 // The Bennett Street shelter and the stone bathhouse are kept at
 // mapped building locations, with open sides and a layered cornice.
 const shelter=BLOCKS.buildings[3829],bath=BLOCKS.buildings[16737]
 function parkBuilding(record){
    if(record!==shelter&&record!==bath)return false
    const [x,z]=record,open=record===shelter
    const {b,roof}=axes(x,z,open?0:PI*.5),stone='#aa967b'
    const w=open?10:21,D=open?39:36,h=open?3.37:6.21
    b(0,.083,0,w+.32,.163,D+.47,'#d1cabb')
    if(!open){
      b(0,h/2,0,w-6,h,D-4,stone)
      for(let side of [-1,1])for(let j=-4;j<=4;j++)b(side*(w/2-2.996),3.32,j*3.16,.14,2.29,1.56,blue)
    }
    for(let n=-3;n<=3;n++){
      for(let j of [-1,1]){
        b(j*(w*.5-.51),h*.5,n*(D-1)/6,.712,h,.72,stone)
        b(j*(w*.5-.51),1.194,n*(D-1)/6,.985,.292,.976,buff)
      }
      if(open){
        b(0,.871,n*4.8,3.42,.147,1.1,'#955b36')
        for(let side of [-1,1]){
          b(0,.509,n*4.8+side*.93,3.42,.116,.331,'#945b38')
          b(side*1.13,.426,n*4.8,.212,.845,1.96,iron)
        }
      }
    }
    b(0,h,0,w+1,.24,D+1.11,buff);roof(0,h+.109,0,w+1.2,open?2.84:3.6,D+1.42,open?'#65483b':'#ab5b40')
    b(0,h+(open?2.99:3.78),0,.45,.27,D+1.51,'#6e4738')
    for(const j of [-1,1]){
      b(j*w*.5,h-.22,0,.441,.21,D+.62,'#795949')
      for(let i=-3;i<=3;i++){
        b(j*(w*.5-.51),h-.39,i*(D-1)/6,1.01,.37,1.07,buff)
        b(j*(w*.5-.51),.363,i*(D-1)/6,.96,.72,.986,'#85725a')
      }
      if(!open){
        b(0,2.07,j*16.09,4.64,4.14,.41,buff)
        for(let m of [-1,1]){
          b(m,1.84,j*16.32,1.89,3.53,.11,'#3e574e')
          b(m,2.47,j*16.42,1.53,1.85,.15,blue)
        }
      }
    }
    return true
 }
 const hospital=HospitalScene({axes,quad,face,batch,stats,base:garage+1,first:localGrounds.hospitalStart})
 const apartment=ApartmentScene({box,post,plane,shape,ball,slab,ico,cone,quad,batch,clearRoad,stats,axes,add,first:localGrounds.first})
 return {material,glazing,parcel:b=>parkBuilding(b)||hospital(b)||parcel(b)||apartment(b),draw(k){for(let render of inCell.get(k.i)||[])render()},hidePoles:new Set(CIVIC.hidePoles),hideLabels:new Set(CIVIC.hideLabels)}
}

// Atlas coordinates identify only the glazed parts of each bay. Keep the
// printed frame and the masonry outside them, including the Cox North flutes.
function medicalGlass(map,cols,rows,start,aircraft,mirrorDrone,citySun){
 const mat=new THREE.MeshBasicMaterial({map,vertexColors:true})
 mat.name='Medical facades • insulated glass'
 const clouds={value:null},clock={value:0},rain={value:0}
 mat.userData.update=(tex,time,storm)=>{clouds.value=tex;clock.value=time;rain.value=storm}
 mat.customProgramCacheKey=()=> 'glazing-'+start+'-'+rows
 mat.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{aircraft,citySun,medCloud:clouds,medTime:clock,medRain:rain})
  const vary='varying vec3 medPoint,medNormal,medTile;\n'
  shader.vertexShader=vary+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   medPoint=(modelMatrix*vec4(position,1.)).xyz;
   medNormal=mat3(modelMatrix)*normal;
   vec2 sheet=vec2(uv.x,1.-uv.y)*vec2(${cols}.0,${rows}.0);
   medTile=vec3(fract(sheet)*vec2(224.,60.),floor(sheet.y)*${cols}.0+floor(sheet.x)-${start}.0);
  `)
  shader.fragmentShader=mirrorDrone+vary+`
  uniform vec3 citySun;
  uniform sampler2D medCloud;
  uniform float medTime,medRain;
  float medSeed(vec2 p){
    vec3 v=fract(p.xyx*vec3(.1031,.1030,.0973));
    v+=dot(v,v.yzx+33.33);
    return fract((v.x+v.y)*v.z);
  }
  `+shader.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   float kind=floor(medTile.z+.5);
   bool tower=kind>11.,curtain=kind==1.;
   float bays=tower?8.:(curtain?6.:(kind==0.?5.:4.));
   float width=224./bays;
   float jamb=tower?1.4:(curtain?2.:(kind==3.?6.:5.));
   float head=tower?6.:(curtain?4.:(kind==3.?11.:9.));
   float span=tower?22.:(curtain?50.:35.);
   vec2 pane=vec2((mod(medTile.x,width)-jamb)/(width-2.*jamb),(medTile.y-head)/span);
   // Negative atlas slots are civic panes. Keep their original sashes,
   // stonework, door handles and leading opaque outside each opening.
   bool dwelling=kind<=-7.,entry=kind==-7.;
   bool stained=kind==-6.||kind==-3.||kind==-2.;
   float trimMask=1.,panelID=0.;
   vec2 at=medTile.xy;
   if(dwelling){
     width=entry?51.:102.;
     panelID=floor((at.x-10.)/width);
     pane=vec2((at.x-12.-panelID*width)/(width-7.),(at.y-(entry?15.:7.))/(entry?34.:46.));
     if(kind<=-10.)trimMask=smoothstep(.8,1.4,abs(at.y-30.));
     if(entry){
       trimMask=smoothstep(.65,1.,abs(at.y-35.7));
       if(at.y>30.&&at.y<41.)trimMask*=smoothstep(1.3,2.,abs(at.x-102.))*smoothstep(1.3,2.,abs(at.x-119.5));
     }
   }else if(kind==-5.){
     panelID=floor((at.x-17.)/27.);
     pane=vec2((at.x-17.-panelID*27.)/25.,(at.y-14.)/28.);
     trimMask=smoothstep(.8,1.4,abs(at.y-24.))*step(0.,panelID)*step(panelID,6.);
   }else if(kind==-6.){
     panelID=floor(at.x/37.+.5);
     pane=vec2((at.x-37.*panelID+10.)/20.,(at.y-18.)/34.);
     trimMask=step(1.,panelID)*step(panelID,5.);
   }else if(kind==-4.){
     panelID=floor((at.x-12.)/41.);
     pane=vec2((at.x-15.-panelID*41.)/29.,mod(at.y-18.,11.)/6.);
     trimMask=step(18.,at.y)*step(at.y,35.);
   }else if(kind==-3.){
     pane=(at-vec2(45.,15.))/vec2(134.,42.);
     trimMask=smoothstep(.5,1.1,abs(mod(at.y-16.,10.)-.6))*smoothstep(1.8,2.5,abs(mod(at.x-92.5,39.)-19.5));
   }else if(kind==-2.){
     pane=(at-vec2(45.,12.))/vec2(134.,36.);
     trimMask=1.-smoothstep(.46,.5,length(pane-.5));
     if(abs(at.x-112.)<8.&&abs(at.y-30.)<11.5||abs(at.x-112.)<28.&&abs(at.y-27.5)<1.5)trimMask=0.;
   }else if(kind==-1.){
     panelID=floor((at.x-30.)/86.);
     pane=vec2((at.x-32.-panelID*86.)/73.,(at.y-16.)/11.);
   }
   if(dwelling||kind==-1.)trimMask*=step(0.,panelID)*step(panelID,entry?3.:1.);
   if(kind==-4.)trimMask*=step(0.,panelID)*step(panelID,4.);
   vec2 edge=min(pane,1.-pane);
   float border=min(edge.x,edge.y);
   float aa=clamp(fwidth(pane.x)+fwidth(pane.y),.006,.4);
   float coverage=smoothstep(0.,aa*.42,border)*(kind<0.?trimMask:tower?1.:smoothstep(.016,.016+aa*.26,abs(pane.x-.52)));
   vec3 ray=medPoint-cameraPosition;
   float dist=length(ray);
   coverage*=1.-smoothstep(420.,1100.,dist);
   if(coverage>0.){
    vec3 N=normalize(medNormal),V=normalize(-ray);
    vec3 tangent=vec3(N.z,0.,-N.x);
    float cosine=clamp(dot(V,N),0.,1.);
    vec2 cell=floor(vec2(dot(medPoint,tangent)/2.7,medPoint.y/3.9)+.031);
    float seed=medSeed(cell+floor(medTile.x/width)*.143);
    if(kind<0.)seed=medSeed(vec2(kind,panelID));
    vec3 R=reflect(-V,N);
    R.y+=.009*(seed-.5)+.006*sin(pane.y*6.28);
    float elev=max(0.,R.y);
    vec2 uvSky=.176*R.xz/(elev+.185)+vec2(.48,.25)-medTime*vec2(.00054,.00012);
    vec3 cloud=texture2D(medCloud,uvSky).rgb;
    vec3 sky=mix(vec3(.64,.82,.93),vec3(.038,.23,.53),1.-exp(-4.6*elev));
    sky=mix(sky,vec3(.87,.92,.96),.74*smoothstep(.42,.7,cloud.g));
    float az=atan(R.z,R.x)*14.;
    float silhouette=.015+.083*medSeed(vec2(floor(az),.39));
    float horizon=R.y+medPoint.y*.008;
    vec3 street=mix(vec3(.053,.113,.091),vec3(.19,.235,.258),cloud.r);
    street*=.67+.45*medSeed(vec2(floor(az),floor(horizon*36.)));
    vec3 outside=mix(street,sky,smoothstep(silhouette-.018,silhouette+.02,horizon));
    outside+=vec3(1.,.85,.6)*pow(max(0.,dot(normalize(R),citySun)),210.)*.86;
    outside=mix(outside,vec3(.16,.23,.29),medRain*.58);
    // Shift the inner pane and blinds behind the outer glass as the viewer passes.
    vec2 inner=pane+vec2(-dot(tangent,V),V.y)*.176/max(.24,cosine);
    float room=step(0.,min(min(inner.x,inner.y),min(1.-inner.x,1.-inner.y)));
    vec3 inside=mix(vec3(.024,.055,.073),vec3(.13,.195,.21),seed);
    float blind=1.-smoothstep(.05+seed*.56,.11+seed*.56,inner.y);
    float slats=.84+.14*cos(56.*inner.y)*(1.-smoothstep(.015,.09,aa));
    inside=mix(inside,vec3(.31,.36,.35)*slats,blind);
    if(seed>.825)inside+=vec3(.4,.248,.09)*(1.-blind);
    inside*=.45+.55*room;
    float fresnel=.32+.56*pow(1.-cosine,3.);
    vec3 tint=curtain?vec3(.37,.66,.86):kind==2.?vec3(.47,.77,.73):vec3(.64,.84,.94);
    vec3 glass=mix(inside,outside*tint,fresnel+.064*seed);
    if(kind<0.){
      // Let the original warm rooms, curtains and stained glass show
      // through the outer pane. The recess follows the viewing angle.
      float reveal=smoothstep(.0,.065,min(min(inner.x,inner.y),min(1.-inner.x,1.-inner.y)));
      vec3 backing=diffuseColor.rgb*(.42+.58*reveal);
      if(kind==-5.||entry)backing=mix(backing,inside,.49);
      vec3 reflection=outside*vec3(.65,.85,.97);
      glass=mix(backing,reflection,stained?.14+.29*fresnel:.17+.74*fresnel);
      glass+=vec3(.09,.105,.117)*exp(-42.*abs(pane.y-.94));
    }
    glass=airMirror(glass,medPoint,normalize(R));
    glass*=.58+.42*smoothstep(.0,.09,border);
    diffuseColor.rgb=mix(diffuseColor.rgb,glass,coverage);
   }
  `)
 }
 return mat
}
