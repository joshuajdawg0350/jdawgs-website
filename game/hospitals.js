'use strict'
// Medical landmarks. Shared wall bays use the civic sign atlas. The actual
// outline is retained at street level, with distinct towers set on the podium.
function HospitalTile(q,id){
 const rect=(x,y,w,h,c)=>{q.fillStyle=c;q.fillRect(x,y,w,h)}
 if(id===11){
   rect(0,0,224,60,'#918573')
   rect(0,53,224,7,'#726655')
   q.fillStyle='#fffcf3';q.textAlign='center';q.textBaseline='middle'
   q.font='bold 28px Georgia,serif'
   q.fillText('MEDICAL   TOWER',112,29,211)
   return
 }
 if(id===12){
   rect(0,0,224,60,'#b3a48e')
   for(let j=0;j<40;j++){
     rect(j*5.6,0,1,60,'#96856e')
     rect(j*5.6+1,0,1,60,'#d3c7b2')
   }
   rect(0,4,224,26,'#172533')
   for(let j=0;j<8;j++){
     const x=28*j
     rect(x+1,6,26,22,['#374452','#475768','#384956','#506070'][j%4])
     rect(x+1,6,26,6,'#556573')
     rect(x+1,25,26,2,'#77838c')
   }
   rect(0,30,224,2,'#8e7f6d')
   return
 }
 if(id<5){
   const stone=id===0,glass=id===1,north=id===3,red=id===2
   const tint=['#d3b998','#225276','#914638','#8e4c3d','#b6a58c'][id]
   rect(0,0,224,60,tint)
   const frame=north?'#eee6da':'#c1d4d2'
   const n=stone?5:glass?6:4
   for(let k=0;k<n;k++){
     const x=k*224/n,w=224/n,r=glass?1.5:north?6:5
     const start=glass?1:north?11:9
     rect(x+r,start,w-2*r,glass?58:36,glass?'#316488':'#2d4550')
     rect(x+r+2,start+4,w-r*2-3,glass?32:18,glass?['#517f9e','#406c8a','#457491'][k%3]:red?'#659896':k%2?'#6a858d':'#809c9e')
     rect(x+r+2,start+5,w-r*2-3,4,glass?'#6994b2':'#9fb5ba')
     rect(x+w*.5,start,1.4,glass?58:35,glass?'#7a99ad':'#b7ccca')
     if(glass||north)rect(x-1,0,north?3:1.7,60,north?frame:'#b6d4dd')
   }
   rect(0,0,224,glass?4:north?8:3,frame)
   rect(0,glass?55:46,224,glass?2:4,glass?'#a6c6d4':frame)
   return
 }
 const [text,bg,fg]=[
    ['Mercy','#244d70','#fff'],['CoxHealth','#834437','#ffffff'],
    ['EMERGENCY','#b12128','#ffffff'],['NORTH ENTRANCE','#165167','#fff'],
    ['EAST ENTRANCE','#165167','#fff'],['MAIN ENTRANCE','#284b69','#fff']
 ][id-5]
 rect(0,0,224,60,bg)
 q.fillStyle=fg;q.textAlign='center';q.textBaseline='middle'
 q.font=id===5?'bold 51px DM,sans-serif':id===6?'bold 41px Georgia,serif':'bold 26px DM,sans-serif'
 q.fillText(text,id===5?90:112,31,id===5?147:202)
 if(id===5){
   rect(183,7,13,21,'#77bc49');rect(183,32,13,21,'#f09f38')
   rect(165,23,17,14,'#43b6d2');rect(197,23,18,14,'#cf4783')
 }
}
function HospitalScene({axes,quad,face,batch,stats,base,first}){
 const entries=new Map(),ids=new Set(),statsH=stats.hospitals={campuses:HOSPITALS.sites.length,blocks:0}
 for(const [i,site] of HOSPITALS.sites.entries())for(let [j,id] of site[5].entries()){
   const b=BLOCKS.buildings[id]
   if(!b||ids.has(id))continue
   entries.set(b,{id,i,main:j===0,name:site[1]});ids.add(id)
 }
 // Wheeler is across National, outside the main hospital parcel.
 entries.set(BLOCKS.buildings[811],{id:811,i:1,main:false,name:'Wheeler'})
 const sand='#d3b998',pale='#e6dfd1',blue='#30658a',teal='#416f78',rust='#914638',rail='#a8c0c6',gray='#868b87'
 // Frames project from the same surface as the atlas. Civic faces crop
 // two pixels off each edge, exposing x=2..222 and y=2..58. Share each
 // upright across floors and each lintel across adjacent tiles. No back
 // faces, transparent overlays or separate materials are needed.
 function reveals(X,Z,A,w,h,floor,tile,n,levels,depth=.09,overX=.024,overY=.016){
   const glass=tile===1,north=tile===3,fluted=tile===12
   const bays=fluted?8:glass?6:tile===0?5:4
   const frame=north?'#f5eee2':glass?'#a3bcc7':fluted?'#bfb39f':tile===2?'#d3c5ae':'#e0d5bd'
   const shade=glass?'#456175':fluted?'#6f675d':tile===2?'#744237':'#847967'
   const m=batch(X,Z),c=cos(A),s=sin(A)
   const p=(x,y,d)=>[X+c*x-s*d,y,Z+s*x+c*d]
   const step=w/n,rise=h/levels,pixel=(rise+overY)/56
   const left=-.5*(w+overX),right=-left,tip=depth+.091
   // Continuous projecting sill with dark soffit. The stone lintel
   // shades the recessed head without obscuring the colored transom.
   for(let j=0;j<levels;j++){
     const top=floor+(j+1)*rise+overY*.5
     const y=top-((glass?55:fluted?30:46)-2)*pixel
     const low=y-Math.min(.14,2.5*pixel)
     const l=p(left,y,tip),r=p(right,y,tip),a=p(left,low,tip),b=p(right,low,tip)
     quad(m,[...a,...b,...r,...l],[-s,0,c],frame)
     quad(m,[...l,...r,...p(right,y,depth),...p(left,y,depth)],[0,1,0],pale)
     quad(m,[...p(left,low,depth),...p(right,low,depth),...b,...a],[0,-1,0],shade)
     if(!glass){
       const head=top-((north?11:fluted?4:9)-2)*pixel
       quad(m,[...p(left,head,depth),...p(right,head,depth),...p(right,head,depth+.067),...p(left,head,depth+.067)],[0,-1,0],shade)
       quad(m,[...p(left,head,depth+.067),...p(right,head,depth+.067),...p(right,head+.081,depth+.067),...p(left,head+.081,depth+.067)],[-s,0,c],frame)
     }
   }
   // Folded two-face profiles create alternating light and shadow at
   // oblique angles. Keep narrow facets of the bow clear of heavy piers.
   const bottom=floor,top=floor+h
   const r=Math.min((glass||fluted?.038:north?.099:.069),step/bays*.058)
   const d=Math.min(.075,r*1.6),norm=Math.hypot(r,d)
   for(let k=0;k<=n*bays;k++){
     const frac=(k%bays)/bays
     const x=-w/2+step*k/bays+(frac?(frac-.5)*(4*step+224*overX)/220:0)
     const lo=p(x,bottom,depth+d),hi=p(x,top,depth+d)
     quad(m,[...p(x-r,bottom,depth),...lo,...hi,...p(x-r,top,depth)],[(-d*c-r*s)/norm,0,(r*c-d*s)/norm],shade)
     quad(m,[...lo,...p(x+r,bottom,depth),...p(x+r,top,depth),...hi],[(d*c-r*s)/norm,0,(r*c+d*s)/norm],frame)
   }
 }
 const wall=(X,Z,A,width,height,floor0,tile,spacing=12)=>{
   const levels=Math.max(1,Math.round(height/3.81)),n=Math.ceil(width/spacing)
   const {flat}=axes(X,Z,A)
   reveals(X,Z,A,width,height,floor0,tile,n,levels)
   for(let k=0;k<n;k++)for(let j=0;j<levels;j++){
     flat(base+tile,((k+.5)/n-.5)*width,floor0+height*(j+.5)/levels,.09,width/n+.024,height/levels+.016)
   }
 }
 function wing(x,z,a,w,d,floor,h,col,tile){
   const {b,point}=axes(x,z,a)
   b(0,floor+h*.5,0,w,h,d,col)
   b(0,floor+h+.28,0,w+.67,.56,d+.65,pale)
   for(let side of [-1,1]){
     const A=side<0?a+PI:a,[u,v]=point(0,d*.5*side)
     if(w>8)wall(u,v,A,w-2,h-.94,floor+.44,tile)
     const [U,V]=point(w*.5*side,0)
     if(d>11)wall(U,V,A-PI/2,d-3,h-.94,floor+.44,tile)
   }
   if(tile===0)for(let j=0;j<3;j++)b((j-1)*w*.216,floor+h+1.09,1,Math.min(7,w*.17),1.776,Math.min(6,d*.36),gray)
 }
 function bow(x,z,a,w,y,h,reach,glass,letter){
   const {point,b,flat}=axes(x,z,a)
   const N=18,at=u=>1.13+reach*(1-(2*u/w)**2)
   for(let k=0;k<N;k++){
     const u=w*(k/N-.5),v=u+w/N,s=at(u),t=at(v)
     const D=(s+t)/2,[X,Z]=point((u+v)/2,D),ang=a+Math.atan2(t-s,v-u),L=Math.hypot(v-u,t-s)
     const front=axes(X,Z,ang)
     b((u+v)/2,y+h*.5,(D-2)/2,w/N+.01,h,D+1.68,glass?blue:rust)
     const rows=Math.max(1,Math.round(h/3.93))
     for(let j=0;j<rows;j++)front.flat(base+(glass?1:2),0,y+h*(j+.5)/rows,.072,L+.052,h/rows+.01)
     reveals(X,Z,ang,L,h,y,glass?1:2,1,rows,.072,.052,.01)
     for(let Y of [y,y+h])front.b(0,Y,0,L+.12,.512,.78,pale)
     front.b(-L*.49,y+h*.5,.159,.159,h,.31,glass?'#9daeb5':pale)
     for(let j=1;j<rows;j++)front.b(0,y+j*h/rows,.146,L+.05,.19,.25,glass?'#576e7f':rust)
     if(!glass&&k%3===0)front.b(-L*.45,y+h*.5,.134,.336,h,.452,pale)
   }
   for(let j of [-1,1])b(j*w*.5,y+h*.5,.39,1.1,h+1.55,3.67,pale)
   if(letter!==undefined){
     const u=glass?-w*.246:0,H=glass?4.9:4.56
     const Q=axes(...point(u,at(u)+.18),a+Math.atan(-8*reach*u/(w*w)))
     Q.flat(base+letter,0,y+h-H*(letter===6?1.08:.81),.277,H*3.85,H)
   }
 }
 function porch(x,z,a,d,letter,barrel=false){
   const {b,pole,flat,point,clear}=axes(x,z,a)
   if(!clear(0,d*.5,Math.min(d*.5,5.1)))return
   b(0,2.26,0,15,4.52,2.84,teal)
   wall(...point(0,1.344),a,14.84,4.13,.19,1,8)
   b(0,2.91,1.545,14.91,.11,.156,rail)
   for(let j of [-1,1])b(j*.156,1.23,1.592,.055,.76,.077,pale)
   for(let i=-3;i<=3;i++)b(i*2,2.11,1.466,.161,4.22,.11,rail)
   for(let u of [-8,8])for(let t of [2,d-.9])if(clear(u,t,.87)){
     pole(u,2.53,t,.328,5.06,pale)
     b(u,.898,t,1,1.796,1,rust)
   }
   b(0,5,d*.48,19,.482,d+.9,pale)
   if(barrel){
     for(let k=-8;k<=8;k++){
       const y=5.36+2.67*(1-(k/8)**2)
       b(k,y,d*.48,1.073,.24,d+.9,teal)
       b(k,(y+5.21)/2,d,1.045,y-5.14,.156,blue)
       b(k,y+.186,d*.48,.078,.121,d+1.06,rail)
     }
   }
   flat(base+letter,0,barrel?5.87:5,d+.56,12.51,1.48)
 }
 // All roof and landscape details are baked into the same two batches as
 // the corresponding building. These are local metres, with +z south.
 const graphite='#4b5659',coping='#d7d6c9',roofSkin='#b6afa0',glassDark='#34444f'
 function circle(x,z,y,r,col,inner=0,n=14){
   const bin=batch(x,z),v=(a,r)=>[x+r*cos(a),y,z-r*sin(a)]
   for(let i=0;i<n;i++){
     const a=2*PI*i/n,b=2*PI*(i+1)/n
     quad(bin,[...v(a,inner),...v(a,r),...v(b,r),...v(b,inner)],[0,1,0],col)
   }
 }
 function machinery(x,z,y,a=0,n=2){
   const {b,point}=axes(x,z,a),w=3.5*n
   b(.4,y+.04,.34,w+1.7,0,5.5,'#666c68')
   b(0,y+.22,0,w+.5,.44,4.2,graphite)
   b(0,y+1.1,0,w,1.46,3.74,['#94a3a1','#9da39f','#828e8e','#828e8e','#d1d3c8'])
   for(const side of [-1,1]){
     b(0,y+1.1,side*1.9,w-.48,.8,.09,'#38474b')
     for(let k=-1;k<2;k++)b(0,y+1.1+k*.24,side*1.96,w-.58,.061,.09,'#a4afa9')
   }
   // Folded corners, motor guards and the seams between fan compartments.
   for(let i=1;i<n;i++)b(3.5*(i-n/2),y+1.842,0,.075,0,3.72,'#909e9b')
   for(let j=0;j<n;j++){
     const u=3.5*(j-(n-1)/2)
     circle(...point(u,0),y+1.86,1.3,'#313f43',0,12)
     circle(...point(u,0),y+1.88,1.34,'#81908e',1.17,12)
     circle(...point(u,0),y+1.89,.82,'#758280',.73,10)
     b(u,y+1.9,0,.17,0,2.6,'#8e9e9c')
     b(u,y+1.91,0,2.6,0,.17,'#8e9e9c')
     b(u,y+1.94,0,.48,.1,.48,coping)
   }
 }
 function plantRoom(x,z,y,w,d,a=0){
   const {b,point}=axes(x,z,a)
   b(.7,y+.03,.45,w+2.2,0,d+1.7,'#676c67')
   b(0,y+1.67,0,w,3.34,d,'#a8a59b')
   b(0,y+3.43,0,w+.43,.22,d+.43,coping,roofFinish(a,'metal'))
   b(w*.5+.05,y+1.23,.41,.17,2.46,1.39,graphite)
   b(w*.5+.15,y+1.21,.41,.1,2.39,1.21,'#718282')
   b(w*.5+.22,y+1.19,.83,.1,.16,.12,pale)
   b(w*.5+.47,y+.15,.41,1.01,.3,1.72,coping)
   for(const side of [-1,1]){
     b(-w*.34,y+3.85,side*(d*.5-.85),.73,.63,.73,graphite)
     b(-w*.34,y+4.22,side*(d*.5-.85),1.02,.15,1.02,coping)
   }
   for(let side of [-1,1])for(let j=0;j<3;j++)
     b(0,y+1.26+.57*j,side*d*.5,w-1.9,.39,.16,graphite)
   machinery(...point(0,0),y+3.54,a,Math.min(4,Math.floor((w-1)/3.5)))
 }
 function ledge(x,z,y,w,d,a=0){
   const {b}=axes(x,z,a)
   b(0,y+.024,0,w,0,d,roofSkin,roofFinish(a))
   for(let s of [-1,1]){
     b(s*(w/2-.21),y+.29,0,.42,.58,d,coping)
     b(0,y+.29,s*(d/2-.21),w-.84,.58,.42,coping)
   }
   for(let j=6;j<w-2;j+=6)b(j-w/2,y+.05,0,.13,0,d-.84,'#9c998e')
 }
 function mast(x,z,y,h){
   const {b}=axes(x,z,0)
   b(0,y+.42,0,1.68,.84,1.68,graphite)
   b(0,y+h*.5,0,.27,h,.27,'#657372')
   b(0,y+h+.11,0,.46,.46,.46,'#eb5039')
   for(let s of [-1,1]){
     b(0,y+h*.64,0,1.8,.15,.15,graphite)
     b(.86*s,y+h*.67,0,.32,2.47,.44,'#d9dbd8')
   }
 }
 function bed(x,z,a,n=6){
   const {b,point,clear}=axes(x,z,a)
   for(let i=0;i<n;i++){
     const u=(i-(n-1)/2)*1.6
     if(!clear(u,0,1.6))continue
     b(u,.19,0,1.61,.38,2.6,'#cfc5b1')
     b(u,.403,0,1.62,0,2.22,'#544639')
     const [X,Z]=point(u,.24*sin(2*i))
     // Two unequal rings of foliage keep the sides dark and crowns lit.
     const crown=(x,z,r,y,h,c)=>{
       const bin=batch(x,z),at=(a,k,v)=>[x+r*k*cos(a),y+v*h,z-r*k*sin(a)]
       for(let j=0;j<7;j++){
         const t=j*2*PI/7,s=(j+1)*2*PI/7
         quad(bin,[...at(s,.44,0),...at(s,1,.47),...at(t,1,.47),...at(t,.44,0)],[cos(t)*.94,.34,-sin(t)*.94],c)
         quad(bin,[...at(t,0,1),...at(t,1,.47),...at(s,1,.47),...at(s,0,1)],[cos(t)*.57,.82,-sin(t)*.57],c)
       }
     }
     crown(X,Z,.97,.37,1.36+.43*cos(i),['#446c3e','#5c813d','#345d45'][i%3])
     if(i===1&&clear(u,0,2.6)){
       b(u,1.87,0,.33,3.74,.33,'#685342')
       crown(X,Z,2.34,2.5,4.67,'#427144')
       crown(X+.46,Z-.24,1.85,4.3,3.65,'#67914d')
     }
   }
 }
 // The tower on Robberson rises above a much broader low podium.
 function medicalTower(h){
   const x=70,z=-1695,a=.024,H=38.4,span=36,depth=31
   const {b,point}=axes(x,z,a)
   b(0,(h+H)*.5,0,span,H-h,depth,'#b4a993')
   for(let s of [-1,1]){
     for(let side=0;side<2;side++){
       const w=side?depth:span,d=side?span:depth,ang=a+(s<0?PI:0)-side*PI/2
       const [X,Z]=side?point(s*d/2,0):point(0,s*d/2)
       const f=axes(X,Z,ang)
       wall(X,Z,ang,w-5.4,H-h-2.36,h,12,10)
       for(let j of [-1,1]){
         f.b(j*(w/2-1.3),(h+H)*.5,0,2.6,H-h,.82,'#d1c7b4')
         f.b(j*(w/2-2.5),(h+H)*.5,.5,.22,H-h,.26,'#ece2cd')
       }
       // Keep the wider concrete piers on panel breaks.
       const panels=Math.ceil((w-5.4)/10)
       for(let k=1;k<panels;k++)f.b((k/panels-.5)*(w-5.4),(h+H-2.36)*.5,.109,.118,H-h-2.36,.244,'#989485')
       if(!side)f.flat(base+11,0,H-1.17,.18,19.4,2.5)
     }
   }
   ledge(x,z,H,span+.7,depth+.7,a)
   plantRoom(x,z,H+.06,13,10,a)
   for(let s of [-1,1]){
     mast(...point(13*s,-11),H+.08,s===1?5.7:7.4)
     machinery(...point(s*11,6),H+.06,PI/2+a)
     b(0,H+.36,s*10,16,.56,1.09,'#959891')
     for(let j=0;j<2;j++)machinery(...point(29*s,7-14*j),h,a)
   }
   for(let [X,Z,A] of [[71,-1724,PI+a],[69,-1669,a]]){
     const q=axes(X,Z,A)
     q.b(0,4.72,2.12,18,.78,8.61,coping)
     q.b(0,4.25,2.12,17.7,.26,8.34,graphite)
     for(let j of [-1,1])q.b(j*7.4,2.2,5.46,.78,4.4,.76,pale)
     q.flat(base+11,0,4.64,6.49,9.7,1.04)
   }
   bed(48,-1726,a,9);bed(94,-1725,a,9)
   bed(47,-1666,a,7);bed(90,-1665,a,8)
 }
 function parkingDeck(h){
   const {b}=axes(942,7222,.024)
   for(let s of [-1,1]){
     b(40*s,h+.49,0,.53,.98,119,pale)
     b(0,h+.49,s*59,80,.98,.51,pale)
   }
   for(let i=0;i<6;i++){
     const u=(i-2.5)*12
     for(let j=-17;j<=17;j++)b(u,h+.03,j*3.1,5.64,0,.11,'#f3edd8')
     for(let j=-16;j<17;j++){
       // Keep the corner plant rooms and their access paths open.
       if(Math.abs(u)>28&&Math.sign(j)===Math.sign(u)&&Math.abs((j+.5)*3.1)>46)continue
       if(((j*11+i*4+258)%8)>=5)continue
       const d=(j+.5)*3.1,c=['#b5baba','#9e3936','#d4d6ce','#486570','#4a4e54'][(78+j*3+i)%5]
       b(u+.24,h+.051,d+.16,5.1,0,2.35,'#525b5d')
       b(u,h+.67,d,4.5,.87,1.94,c)
       b(u,h+1.28,d,2.92,.52,1.78,glassDark)
       b(u,h+1.55,d,2.16,.12,1.73,c)
     }
   }
   for(let s of [-1,1])plantRoom(942+33*s,7222+53*s,h,9,8,.024)
 }
 function coxSouth(h){
   // Curved glazing and two continuous limestone belts on the west face.
   const A=PI*.506,x=1021,z=6966
   bow(x,z,A,65,.31,h+30.1,5.6,true,6)
   const {point,b}=axes(x,z,A)
   for(let j=0;j<18;j++){
     const t=65*(j/18-.5),u=t+65/18,f=t=>1.13+5.6*(1-(2*t/65)**2)
     const q=axes(...point((t+u)/2,(f(t)+f(u))/2),A+Math.atan2(f(u)-f(t),u-t))
     for(let y of [h+3.1,h+15.4,h+29.45])q.b(0,y,.25,Math.hypot(u-t,f(t)-f(u))+.08,1.86,.56,pale)
   }
   for(let s of [-1,1])b(s*31.86,22.94,1.3,2.91,45.88,3.77,pale)
   porch(1014,6954,A,15,10,true)
   bed(1006,6936,A,9);bed(1009,6970,A,7)
   // The long patient wing has a continuous band at the transfer level.
   const long=axes(1098,7016,.026)
   for(let s of [-1,1]){
     long.b(0,h+15.57,s*14.64,121,2.63,.55,pale)
     for(let j of [-1,1]){
       long.b(j*50,h+15.5,s*14.65,4.62,31.01,.72,pale)
       long.b(j*50,h+15.5,s*15.04,2.77,30.63,.26,glassDark)
       wall(...long.point(j*50,s*15.107),.026+(s<0?PI:0),2.61,30.36,h+.32,1)
       for(const edge of [-1,1])long.b(j*50+edge*1.42,h+15.5,s*15.18,.17,30.62,.33,rail)
     }
   }
   ledge(1036,6966,45.77,68,30,A)
   ledge(1098,7016,45.57,121,29,.026)
   plantRoom(1037,6965,45.84,21,12,A)
   plantRoom(1108,7016,45.64,26,12,.026)
   for(let j of [-1,1]){
     machinery(1036,6966+24*j,45.84,A,3)
     machinery(1108+27*j,7016,45.64,.026,4)
     long.b(4,45.94,9*j,89,.62,1.25,'#808c89')
     for(const u of [-17,37]){
       long.b(u,45.91,5*j,1.18,.51,8,'#a4afae')
       for(const t of [3.1,6.4])long.b(u,45.93,t*j,1.25,.59,.13,graphite)
     }
     for(let k=-4;k<=4;k++)long.b(4+k*10,45.96,9*j,.17,.72,1.37,coping)
   }
   mast(1045,6940,45.84,5.45)
   mast(1147,7007,45.64,4.65)
   ledge(1056,7021,50.56,22,12,.02)
   machinery(1056,7021,50.64,0,4)
   // Keep the service courts and equipment well inside the surveyed footprint.
   for(let [X,Z,W,D] of [[1179,6996,29,14],[1159,7055,32,16],[1085,7077,35,20],[1124,7102,19,14],[1192,7140,18,12],[1140,7158,20,14],[1034,7198,30,13]])plantRoom(X,Z,h,W,D,.026)
   for(let [X,Z,n] of [[1091,6995,4],[1175,7030,3],[1067,7052,3],[1140,7079,4],[1174,7097,4],[1050,7107,4],[1071,7110,2],[1041,7173,3],[1123,7130,3],[1139,7174,2],[1192,7168,4]])machinery(X,Z,h,.026,n)
   for(let [X,Z,W] of [[1102,7065,66],[1121,7090,103],[1040,7120,43],[1041,7183,52]]){
     const q=axes(X,Z,.026)
     q.b(0,h+.035,0,W,0,2.59,'#525d5a')
     q.b(0,h+.55,0,W,1,1.49,'#bbc3bc')
     for(let u=4;u<W;u+=6)q.b(u-W/2,h+.56,0,.14,1.09,1.58,'#7e8987')
     q.b(0,h+.085,2.11,W,.14,1.12,'#808785')
   }
   bed(1093,6959,.026,9);bed(1131,6962,.026,8)
   bed(1201,7055,A,9);bed(1200,7094,A,9)
 }
 function wheeler(h){
   // The heart center's twin glazing stacks frame the recessed corner.
   for(const [X,Z,A] of [[1319,6928,.65],[1327,6922,.65]]){
     const {b,point}=axes(X,Z,A)
     b(0,h*.51,0,8,h*1.02,8,glassDark)
     wall(...point(0,-3.96),A+PI,7.84,h-.4,.3,1)
     wall(...point(-3.96,0),A+PI/2,7.84,h-.4,.3,1)
     b(-4.08,h/2,-4.08,.23,h,.23,rail)
     b(0,h*1.02,0,8.47,.36,8.47,pale)
   }
   porch(1317,6919,2.32,8.2,10)
   plantRoom(1348,6930,h,18,11,.026)
   machinery(1379,6927,h,.026,3)
   machinery(1326,6951,h,PI/2,3)
   bed(1308,6942,PI/2,8);bed(1345,6910,.026,8)
 }
 function helipad(h){
   const x=1037,z=7142,{b}=axes(x,z,.026)
   b(0,h+.18,0,31,.36,31,graphite)
   b(0,h+.4,0,30,.1,30,'#acaaa1')
   circle(x,z,h+.5,13.2,'#f7f5e5',12.65,32)
   b(0,h+.51,0,16,0,6,'#f8f9ee')
   b(0,h+.52,0,6,0,16,'#f8f9ee')
   for(let s of [-1,1])b(1.72*s,h+.56,0,1.26,0,6.3,'#bb3232')
   b(0,h+.58,0,2.4,0,1.22,'#bb3232')
   for(let j=0;j<12;j++)b(14*cos(j*PI/6),h+.62,14*sin(j*PI/6),.46,.34,.46,'#7df9bb')
 }
 return function hospital(record){
   const match=entries.get(record)
   if(!match)return false
   const {i,id,main,name}=match,[x,z,w,d,A,,k,dm,P]=record
   const mercy=id===3103,south=id===505,north=id===2449||id===1918,meyer=/Meyer/.test(name)
   const h=id===1918?7.6:mercy?27.3:south?14.8:meyer?8.64:Math.max(4.6,dm*.1),tint=mercy?sand:id===1918?'#b6ac9b':north||south||meyer||id===811?rust:'#ac937b'
   const pts=[],mesh=batch(x,z)
   statsH.blocks++
   for(let j=0;j<P.length;j+=2)pts.push(new T.Vector2(x+P[j]*.1,z+P[j+1]*.1))
   let best=null
   for(let j=0;j<pts.length;j++){
     const p=pts[j],t=pts[(j+1)%pts.length],X=(p.x+t.x)*.5,Z=(p.y+t.y)*.5,l=Math.hypot(p.x-t.x,p.y-t.y),a=Math.atan2(p.y-t.y,p.x-t.x)
     if(l<.08)continue
     const stamp=(lo,hi,c)=>quad(mesh,[t.x,lo,t.y,p.x,lo,p.y,p.x,hi,p.y,t.x,hi,t.y],[-sin(a),0,cos(a)],c)
     stamp(-.1,h-.54,tint);stamp(h-.54,h,pale)
     if(l>2.8&&(north||south||id===8721||id===811)){
       const {b}=axes(X,Z,a)
       b(0,h+.26,0,l+.04,.52,.46,coping)
       if(l>8)b(0,h+.02,-.73,l-.83,0,.98,'#737773')
     }
     if(l<4.55)continue
     const tile=id===1918?12:id===811?2:mercy?0:north?3:south||meyer?2:4
     wall(X,Z,a,l-.45,h-1.41,.55,tile)
     const sign=HOSPITALS.signs.find(q=>q[0]===i)
     if(sign){
       const angle=Math.atan2(sign[2]-z,sign[1]-x),score=cos(a+PI/2-angle)+Math.min(l,36)*.029
       if(!best||score>best.score)best={score,X,Z,a,l}
     }
   }
   for(let [a,b,c] of T.ShapeUtils.triangulateShape(pts,[])){
     const v=p=>[p.x,h,p.y]
     quad(mesh,[...v(pts[a]),...v(pts[c]),...v(pts[b]),...v(pts[b])],[0,1,0],north||south||id===811||id===8721?'#aaa89c':gray,id===1974?0:roofFinish(A*PI/180))
   }
   // Site ancillary compressors only inside solid portions of the
   // surveyed roof. The garages, helipad and custom wings have their own layout.
   if(![3103,505,1974,811,8721,2449,1918].includes(id)&&Math.min(w,d)>12){
     const angle=A*PI/180,deck=axes(x,z,angle)
     const fits=(u,v)=>{
       let inside=false
       for(let j=0;j<pts.length;j++){
         const p=pts[j],q=pts[(j+1)%pts.length],dx=q.x-p.x,dz=q.y-p.y
         if((p.y>v)!==(q.y>v)&&u<p.x+dx*(v-p.y)/dz)inside=!inside
         const t=Math.max(0,Math.min(1,((u-p.x)*dx+(v-p.y)*dz)/(dx*dx+dz*dz||1)))
         if((u-p.x-t*dx)**2+(v-p.y-t*dz)**2<33)return false
       }
       return inside
     }
     const nx=Math.ceil(w/32),nz=Math.ceil(d/32)
     for(let ix=0;ix<nx;ix++)for(let iz=0;iz<nz;iz++){
       const p=deck.point(w*((ix+.5)/nx-.5),d*((iz+.5)/nz-.5))
       if(fits(...p))machinery(...p,h,angle)
     }
   }
   if(mercy){
     wing(1445,3263,PI*.506,86,29,h,7.12,sand,0)
     wing(1451,3211,0,16,15,h,12.04,gray,0)
     wing(1499,3302,0,61,38,h,2.47,sand,0)
     bow(1429,3262,PI*.506,83,3.64,26.08,8.21,true,5)
     plantRoom(1490,3301,h+3.03,18,9)
     for(const z of [3238,3287])machinery(1446,z,h+7.68,PI/2,3)
     for(const x of [1485,1512,1540]){
       machinery(x,3254,h,.02,4)
       machinery(x,3261,h,.02,4)
       axes(x,3258,0).b(0,h+.21,0,1,.4,14,coping)
     }
     // Rooftop air handlers and maintenance runs behind the south wing.
     for(const x of [1472,1496,1520]){
       machinery(x,3338,h,.02,4)
       axes(x,3330,.02).b(0,h+.43,0,1.57,.78,14.4,gray)
     }
     porch(1502,3379.9,.038,12,10)
     porch(1454,3154,PI,10,7)
   }else if(south){
     wing(1036,6966,PI*.506,68,30,h,30.41,rust,2)
     wing(1098,7016,.026,121,29,h,30.21,rust,2)
     wing(1056,7021,.02,22,12,45,5,gray,1)
     const tower=axes(1158,7016,-PI*.493)
     // Keep the central plant room clear. The paired chiller banks sit
     // on either side, each served by the long duct runs in coxSouth().
     machinery(1070,7015.27,45.64,.026,2)
     machinery(1148,7017.3,45.64,.026,2)
     for(let i=-5;i<=5;i++)axes(1098,7016,.026).b(i*10.43,30.1,14.62,.56,30.21,.7,pale)
     tower.b(0,25.4,.41,30,2.746,.793,gray)
     for(let u of [-11,11]){
       tower.b(u,30.41,1.93,5.56,31,4.52,pale)
       tower.b(u,30.33,4.36,4.58,30.052,.57,teal)
       wall(...tower.point(u,4.58),-PI*.493,4.43,29.92,15.37,1)
       for(const side of [-1,1])tower.b(u+side*2.33,30.33,4.64,.165,30.13,.49,pale)
     }
     tower.flat(base+6,0,40.36,5.016,19.16,4.54)
     bow(1192,7075,-PI*.49,75,3.6,13.4,4.4,false)
     axes(1192,7075,-PI*.49).flat(base+6,0,14,5.9,19,4.1)
     porch(1198,7074,-PI*.49,11,9)
     porch(1113,6956,PI,12,8,true)
     porch(1057,7229,.04,9,7)
     coxSouth(h)
     helipad(h)
   }else if(id===1974){
     parkingDeck(h)
   }else if(id===811){
     wheeler(h)
   }else if(id===8721){
     plantRoom(974,6998,h,17,10,2.13)
     machinery(960,7015,h,.55)
     machinery(981,6982,h,.55)
     bed(947,6991,2.13,8)
   }else if(id===2449){
     const u=axes(204,-1888.55,PI+.021)
     u.b(0,13.19,.656,25.6,3.85,1.13,rust)
     u.flat(first+i,0,13.2,1.37,24.76,3.5)
     u.b(0,5.04,1.65,24,.49,3.7,pale)
     for(let k=-5;k<=5;k++)u.b(k*4.2,7.83,.436,.282,15.46,.53,pale)
     for(let j=-4;j<=4;j++){
       u.b(j*2.38,2.32,.83,2.23,4.34,.23,glassDark)
       u.flat(base+1,j*2.38,2.33,.957,2.212,4.27)
       u.b(j*2.38,2.3,.987,.061,4.24,.129,rail)
       u.b(j*2.38,3.65,.985,2.26,.11,.14,coping)
       u.b(j*2.38,4.728,2.49,1.12,.13,.52,'#ffefd0')
     }
     porch(159,-1770,PI*.506,8,7)
     for(let [X,Z,W] of [[175,-1871,17],[214,-1876,16],[180,-1784,20],[204,-1749,21],[240,-1741,15]])plantRoom(X,Z,h,W,10,.023)
     for(let [X,Z] of [[185,-1823],[219,-1838],[226,-1757],[179,-1722],[174,-1693],[184,-1680],[233,-1876],[212,-1785]])machinery(X,Z,h,.023)
     bed(181,-1895,.025,11);bed(233,-1894,.025,9)
     bed(151,-1787,PI*.506,8);bed(153,-1752,PI*.506,7)
   }else if(id===1918){
     medicalTower(h)
   }else if(main&&best){
     const {X,Z,l,a}=best,q=axes(X,Z,a),width=Math.min(18.3,l*.88)
     q.flat(first+i,0,h-1.62,.245,width,Math.min(2.34,width*.244))
     if(l>23&&h>7&&meyer)porch(X,Z,a,7,10,true)
   }
   return true
 }
}
