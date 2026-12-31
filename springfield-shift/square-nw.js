'use strict'
// Park Central Square, looking north and west. Coordinates use Springfield's
// existing footprint survey. See qa/square-nw.md for historical and current references.
function SquareNW({roofLight,box,quad,batch,shape,post,plane,tile,ink,district,prominent}){
 const T=THREE,{sin,cos,PI}=Math,{masonry,shopGlass,dinnerWindow}=district
 const pale='#fff4e0',white='#fff',zinc='#bab8b3',tin='#797675',black='#1f272c',inkblue='#163149',gold='#f6bf48',copper='#674338',red='#b0272d'
 const barGeo=new T.BoxGeometry(1,1,1),urn=new T.CylinderGeometry(1,.71,1,10),leaf=new T.DodecahedronGeometry(1)
 const board=(paint)=>tile(q=>{
   q.clearRect(0,0,256,256);q.textAlign='center';q.textBaseline='middle';q.lineJoin='round'
   const text=(s,x,y,px,col,max=237,font='bold',family='DM, sans-serif',stroke=null,t=2)=>{
     q.font=font+' '+px+'px '+family
     if(stroke){q.strokeStyle=stroke;q.lineWidth=t;q.strokeText(s,x,y,max)}
     q.fillStyle=col;q.fillText(s,x,y,max)
   }
   paint(q,text)
 })
 // Keep the space between letters transparent on the two neon signs.
 const skyline=board((q,write)=>{
   for(let [s,y] of [['HISTORY',66],['MUSEUM',190]]){
     write(s,128,y,116,inkblue,230,'normal','Anton,sans-serif',inkblue,16)
     write(s,128,y,116,'#fffbee',230,'normal','Anton,sans-serif','#eed3a3',2)
   }
 })
 const fox=board((q,write)=>{
   // Rounded, outlined tube lettering on the horizontal grilles.
   q.translate(0,14);q.transform(1,-.15,-.065,1,7,26)
   write('FOX',128,109,201,black,220,'italic bold','Georgia,serif',black,20)
   write('FOX',128,107,201,'#493537',220,'italic bold','Georgia,serif',pale,10)
   write('FOX',128,107,201,pale,220,'italic bold','Georgia,serif','#352431',4)
 })
 const theatre=board((q,write)=>{
   let sky=q.createLinearGradient(0,0,244,214);sky.addColorStop(0,'#371e49');sky.addColorStop(.55,'#074585');sky.addColorStop(1,'#251538')
   q.fillStyle=sky;q.fillRect(0,0,256,256)
   for(let i=0;i<2;i++){
     q.strokeStyle=['#ff8261','#edc17d'][i];q.lineWidth=[5,2][i];q.strokeRect(8+i*9,12+i*14,240-i*18,232-i*28)
   }
   write('THE HISTORIC',128,68,40,'#ffe8a8',203)
   write('FOX',128,133,109,white,190,'italic bold','Georgia,serif')
   write('T H E A T R E',128,200,35,'#ffdd83',202)
 })
 const commercial=board((q,write)=>{
   ink('#e9d8b8',0,0,256,86)
   write('HEER’S',128,48,74,'#343337',228)
   ink('#e8e2d5',0,86,256,86)
   write('SPRINGFIELD STATE',128,112,32,'#382e29')
   write('OFFICE BUILDING',128,148,32,'#382e29')
   ink(black,0,172,256,84)
   write('H E E R ’ S',128,201,41,pale)
   write('L U X U R Y   L I V I N G',128,238,21,'#efc078')
 })
 const shops=board((q,write)=>{
   write('Golden',85,34,50,inkblue,132,'italic bold','Georgia,serif')
   write('Girl',119,73,45,inkblue,89,'italic bold','Georgia,serif')
   write('RUM',197,37,25,inkblue,75);write('CLUB',197,64,25,inkblue,80)
   ink('#f9f6ec',0,100,256,89);ink(red,8,112,43,66)
   write('福',29,148,45,pale,37);write('Riksha',151,139,59,'#262124',181,'normal','Georgia,serif')
   write('C H I N E S E',152,174,17,red)
   ink('#e4dccc',0,189,256,67);write('134',128,225,54,'#2c423c',175,'normal','Georgia,serif')
 })
 const museum=board((q,write)=>{
   ink('#222124',0,0,256,256)
   write('HISTORY MUSEUM',128,49,64,'#fff2cb',226,'normal','Anton,sans-serif')
   write('O N   T H E   S Q U A R E',128,98,25,pale)
   ink('#b3975d',8,127,240,3)
   write('M',128,189,100,'#f5c878',127,'normal','Georgia,serif')
   for(let x of [38,218])for(let y of [164,188,212])ink('#ffeaaf',x-5,y-5,10,10)
 })
 // Architectural glass textures keep even distant upper floors legible.
 function panes(count,transom,col,warm=false){return tile(q=>{
   ink(col,0,0,256,256)
   const pitch=244/count
   for(let i=0;i<count;i++){
     let x=6+i*pitch,w=pitch-5
     let g=q.createLinearGradient(0,7,0,252)
     g.addColorStop(0,warm?'#587383':'#334550')
     g.addColorStop(.43,warm?'#9ea4a3':'#567280')
     g.addColorStop(.65,warm?'#726761':'#344556')
     g.addColorStop(1,'#192a35')
     q.fillStyle=g;q.fillRect(x,8,w,240)
     for(let j=0;j<3+i%3;j++)ink('#e7d5ba19',x,11+j*6,w,4)
     for(let j=0;j<6;j++){
       let y=153+((j*7+i*11)%5)*9
       ink('#191f283c',x+j*w/6,y,w/6+1,248-y)
     }
     ink('#ffffff25',x+2,9,w*.17,239)
     ink('#0000001f',x,8,w,13)
     if(transom)ink(col,x,transom,w,7)
     if(warm&&i%2)ink('#ffd99f90',x+8,transom+15,w*.61,4)
     ink('#d5dbd732',x,241,w,6)
   }
 })}
 const double=panes(2,123,'#333a40'),triplet=panes(3,93,'#36383c',true),single=panes(1,79,'#44484b')
 // Each architectural elevation has its own local coordinates. Positive v
 // faces the street, and u increases to the viewer's right.
 function frame(X,Z,A,L){
   const C=cos(A),S=sin(A),at=(u,y,v)=>[X+C*u-S*v,y,Z+S*u+C*v]
   const b=(u,y,v,w,h,d,col,tex=0)=>box(...at(u,y,v),w,h,d,col,A,tex)
   function panel(u,y,v,w,h,col,tex=0,top=0,bottom=256){
     const m=u-w/2,r=u+w/2,l=y-h/2,t=y+h/2,bin=batch(X,Z)
     quad(bin,[...at(m,l,v),...at(r,l,v),...at(r,t,v),...at(m,t,v)],[-S,0,C],col,tex)
     if(top||bottom!==256){
       const uv=bin.u,j=uv.length,origin=1-(tex>>4)/16
       uv[j-7]=uv[j-5]=origin-(bottom-2)/4096
       uv[j-3]=uv[j-1]=origin-(top+2)/4096
     }
   }
   function beam(u,y,v,U,Y,V,r,col){
     let d=V-v,w=U-u,h=Y-y
     shape(...at((u+U)/2,(y+Y)/2,(v+V)/2),barGeo,Math.hypot(w,h,d),r,r,col,0,-A-Math.atan2(d,w),Math.atan2(h,Math.hypot(w,d)))
   }
   const band=(y,h,d,color)=>b(0,y,d*.36,L+.053,h,d,color)
   function shop(u,w,top,base=.29,trim=black,glass=shopGlass,n=3){
     let h=top-base,y=base+h/2
     b(u,y,.058,w,h,.126,trim)
     for(let j=0;j<n;j++)panel(u+w*((j+.5)/n-.5),y,.133,w/n-.071,h-.12,white,glass)
     for(let a of [-1,1])b(u+a*(w/2-.034),y,.136,.09,h,.097,trim)
     b(u,top-.58,.152,w,.087,.094,trim)
     b(u,base,.125,w,.087,.24,trim)
   }
   function entry(u,trim=black,v=.234){
     b(u,1.39,v,2.31,2.79,.158,trim)
     for(let a of [-1,1]){
       panel(u+.55*a,1.44,v+.09,.995,2.453,'#c1cdd5',single)
       b(u+.55*a,1.062,v+.114,.985,.079,.063,trim)
       b(u+.176*a,1.148,v+.183,.05,.65,.082,'#e4c796')
     }
   }
   function blooms(u,v){
     shape(...at(u,.419,v),urn,.47,.77,.47,'#ab9c87')
     post(...at(u,.806,v),.51,.125,'#d3c1aa')
     for(let j=0;j<8;j++){
       const x=u+.34*cos(j*PI/4),z=v+.34*sin(j*PI/4)
       shape(...at(x,.957,z),leaf,.234,.199,.231,j%2?'#4e7823':'#6e9c42')
       shape(...at(x,1.079+.085*(j%3),z),leaf,.14,.127,.139,['#f77250','#ffce4c','#ec3b71'][j%3])
     }
   }
   function sub(u,len,v=0){
     const [x,,z]=at(u,0,v);return frame(x,z,A,len)
   }
   return {at,b,panel,beam,band,shop,entry,blooms,sub,L}
 }
 // The two staggered roofs above the west service lot have different
 // footprints. Run ducts along their long axes and leave the lanterns clear.
 function westDeck(i,H){
   const {unit,skylight,flutes}=district.rooftops
   const A=.019
   const metal='#a5acac',flashing='#555d5c'
   function equipment(x,z,turn,n){
     const a=A+turn,c=cos(a),s=sin(a)
     const part=(u,v,y,w,h,d,col,t=0)=>box(x+c*u-s*v,H+y,z+s*u+c*v,w,h,d,col,a,t,t)
     // Shared plinth, return elbow with raised collars and removable grille.
     part(0,1.29,.031,4.67,.06,5.76,flashing)
     unit(x,H+.05,z,a,n)
     part(0,2.1,.55,1.27,.76,2.56,metal)
     for(const v of [1.32,2.04,2.79])part(0,v,.56,1.376,.82,.094,'#778182')
     part(0,3.34,.56,1.66,1.08,1.09,metal,flutes)
     part(0,3.34,1.149,1.78,.112,1.21,'#e2e1d7')
   }
   if(i===2219){
     equipment(-84.25,13.83,PI,1.18)
     equipment(-59.7,10.25,0,.98)
     for(const x of [-76,-67.8]){
       box(x,H+.101,17.6,6.55,.21,2.89,flashing,A)
       box(x,H+.38,17.6,6.24,.38,2.58,'#c4d6d6',A,0,0,skylight)
       for(const v of [-1,1])box(x,H+.57,17.6+v*1.3,6.46,.138,.148,'#ddd8c7',A)
     }
   }else{
     for(let j=0;j<3;j++)equipment(-82.1,32.7+12.6*j,-PI/2,j===1?1.3:1.12)
     for(let j=0;j<2;j++)equipment(-57.65,51.2+j*7.66,PI/2,1.06)
     box(-75,H+.053,44.75,1.28,.096,28.3,'#727872',A)
     for(let j=0;j<20;j++)box(-74.75-.026*j,H+.113,31.37+1.407*j,1.12,.046,1.32,'#bcbeb6',A)
     box(-71,H+.97,63.3,6.2,1.94,4.94,'#9e7460',A,masonry,masonry)
     box(-71,H+2.02,63.3,6.55,.21,5.25,'#d0cabc',A)
     box(-74.14,H+.923,63.24,.112,1.844,1.31,'#414c51',A)
   }
 }
 // West-facing alley elevations, with transoms, brick piers, drains
 // and roll-up service doors. Stay within the rear face of each lot.
 function rear(wall,H,tall){
   const {L,b,panel,band}=wall
   const count=tall?4:8,pitch=(L-.8)/count,trim=tall?'#c49c71':'#99533b'
   band(.36,.72,.22,'#756d63')
   band(H-.46,.32,.37,tall?'#d1b386':'#daac86')
   band(H-.93,.14,.29,trim)
   for(let j=0;j<count;j++){
     const x=pitch*(j+.5-count/2)
     b(x-pitch*.5,H/2,.115,.46,H,.41,trim)
     for(let level=0;level<(tall?2:1);level++){
       const y=tall?6.64+4.03*level:5.29
       const span=pitch*(tall?.59:.72),height=tall?2.16:1.19
       panel(x,y,.056,span+.32,height+.31,'#503c34')
       panel(x,y,.073,span,height,level?'#e2eef1':'#bdc9c6',tall?double:triplet)
       b(x,y-height*.5-.16,.159,span+.53,.225,.42,'#ddd0b9')
       b(x,y+height*.5+.156,.14,span+.49,.2,.34,'#b89b79')
     }
     if(j===(tall?1:2)||(!tall&&j===6)){
       b(x,1.72,.088,3.94,3.48,.17,'#493f38')
       panel(x,1.6,.186,3.57,3.18,'#c1c5bf',district.rollup)
       b(x,3.52,.467,4.49,.17,1.24,'#656960')
       b(x,3.43,1.04,4.52,.151,.14,'#d5c9ad')
     }else if(j===0||j===count-1){
       b(x,1.26,.129,1.43,2.53,.25,'#3a4140')
       panel(x,1.22,.26,1.18,2.44,'#65706b')
       panel(x,1.79,.268,.82,.51,'#dad8c4',single)
     }else {
       panel(x,2.29,.082,1.88,.98,'#a09b8d',district.rooftops.flutes)
       b(x,2.827,.123,2.06,.125,.32,'#d7bf9b')
     }
     if(j%3===0){
       const u=x+pitch*.42
       b(u,H*.49,.219,.171,H*.98,.203,'#717879')
       for(let h=1;h<H;h+=3.36)b(u,h,.232,.247,.136,.241,'#c8c1ac')
     }
   }
 }
 function shell(i,H,color,patch){
   const rec=BLOCKS.buildings[i],[x,z,,,,,,,vertices]=rec
   prominent.add(rec)
   const ring=[]
   for(let j=0;j<vertices.length;j+=2)ring.push(new T.Vector2(x+vertices[j]*.1,z+vertices[j+1]*.1))
   if(patch)patch(ring)
   let walls=ring.map((a,j)=>{
     const e=ring[(j+1)%ring.length],L=e.distanceTo(a),f=frame((a.x+e.x)/2,(a.y+e.y)/2,Math.atan2(a.y-e.y,a.x-e.x),L)
     const m=Math.ceil(L/6),n=Math.ceil(H/5)
     for(let j=0;j<m;j++)for(let k=0;k<n;k++)f.panel(((j+.5)/m-.5)*L,(k+.5)*H/n,0,L/m+.002,H/n+.002,color,masonry)
     f.b(0,H-.064,-.033,L+.015,.175,.219,'#a19b94')
     return f
   })
   for(let [a,b,c] of T.ShapeUtils.triangulateShape(ring,[])){
     const roof=[a,c,b,b].flatMap(j=>[ring[j].x,H,ring[j].y])
     quad(batch(x,z),roof,[0,1,0],i===2219?'#87928e':i===2218?'#b9b4a2':SpringfieldFinishes.deck(1,Math.abs(Math.round(x*191+z*337))+13),roofFinish(BLOCKS.buildings[i][4]*Math.PI/180))
   }
   // Keep the original surveyed ring even where two neighbors share a party wall.
   // Zinc coping and a dark counterflashing leg read from both sides of the square.
   for(const {L,b} of walls){
     if(L<.6)continue
     b(0,H+.17,-.18,L+.04,.37,.34,'#766f65')
     b(0,H+.383,-.181,L+.082,.09,.53,'#ddd8c9')
     b(0,H+.069,-.406,L-.08,.134,.16,'#474b49')
   }
   if(i===2218||i===2219)westDeck(i,H)
   // Set a glazed roof lantern back from the perimeter of each historic lot.
   const mid=ring.reduce((s,t)=>s.add(t),new T.Vector2()).multiplyScalar(1/ring.length)
   let inside=false,margin=Infinity
   for(let j=0;j<ring.length;j++){
    const a=ring[j],b=ring[(j+1)%ring.length],delta=b.clone().sub(a)
    if((a.y>mid.y)!==(b.y>mid.y)&&mid.x<a.x+(mid.y-a.y)*delta.x/delta.y)inside=!inside
    const t=Math.max(0,Math.min(1,mid.clone().sub(a).dot(delta)/(delta.lengthSq()||1)))
    margin=Math.min(margin,mid.distanceTo(a.clone().lerp(b,t)))
   }
   if(inside&&margin>3.5){
    const count=margin>8?3:1
    for(let k=0;k<count;k++){
     const X=mid.x+(k-(count-1)*.5)*3.65
     box(X,H+.045,mid.y,2.58,.09,4.07,'#474844')
     roofLight(X,H+.08,mid.y)
    }
   }
   return walls
 }

 // 149 — Landers State Office. Nine dark rows above street level, with a
 // double-height pilaster order, bronze infill and bracketed crown at the top.
 {
   const ivory='#f0ede1',concrete='#d7d1c9',H=34.9
   const f=shell(326,H,'#fffaf4',ring=>{ring[5].y=-75.31;ring.splice(3,2)})
   function elevation({L,b,panel,shop,entry,band},n,front){
     const W=(L-1.05)/n
     for(let j=0;j<n;j++){
       let u=(j-(n-1)/2)*W
       for(let k=0;k<7;k++){
         let y=5.94+3.12*k
         if(!k)b(u,y,.044,W*.91,2.32,.145,concrete)
         panel(u,y,.141,W*.655,2.123,(k+j)%4?'#e5ecfa':'#fff1db',double)
         b(u,y-1.09,.135,W*.694,.103,.284,ivory)
       }
       b(u,30.59,.068,W-.57,6.33,.179,'#574941')
       for(let y of [28.895,32.18])panel(u,y,.172,W-.73,2.737,white,triplet)
       for(let t of [-1,1])b(u+t*W*.217,30.604,.174,W*.395,.365,.107,'#352f30')
       shop(u,W-.43,3.605,.504,concrete,single,3)
       b(u,3.62,.208,W-.42,.311,.406,'#302d28')
     }
     for(let j=0;j<=n;j++){
       let u=(j-n/2)*W
       b(u,30.54,.158,.531,6.96,.391,ivory)
       b(u,33.798,.217,.77,.397,.462,concrete)
       b(u,27.291,.217,.747,.212,.462,concrete)
       b(u,1.939,.166,.453,3.887,.382,j&&j<n?'#a07f6a':ivory)
     }
     for(let [y,h,d,c] of [[.278,.42,.42,concrete],[3.85,.111,.36,concrete],[4.17,.31,.44,ivory],[7.392,.242,.375,ivory],[26.666,.138,.55,concrete],[26.948,.285,.61,ivory],[34.04,.233,.57,concrete],[34.802,.44,.868,ivory]])band(y,h,d,c)
     for(let j=0;j<n*4;j++)b(L*((j+.5)/(n*4)-.5),34.442,.262,.339,.393,.436,ivory)
     if(front){
       entry(0,'#665147',.27)
       b(0,3.46,.36,4.578,1.392,.468,'#966c59')
       panel(0,3.416,.611,4.226,1.223,white,commercial,86,172)
       for(let x of [-2.316,2.316])b(x,2.055,.263,.291,4.157,.542,'#865a47')
     }
   }
   elevation(f[0],7,true);elevation(f[3],5,false)
   for(let wall of [f[1],f[2]]){
     for(let i=0;i<6;i++)for(let k=0;k<9;k++)
       wall.panel((i-2.5)*wall.L/6,5.88+k*3.35,.074,wall.L/8.92,2,white,double)
     wall.band(34.69,.41,.49,ivory)
   }
   // Two-story Olive Street annex.
   box(-30.3,4.395,-81.762,31.355,8.79,12.38,concrete,.008)
   let rear=frame(-30.3,-87.973,-PI+.008,31.15)
   rear.band(8.716,.273,.353,ivory)
   for(let j=-3;j<=3;j++)for(let k of [2.274,6.443])rear.panel(j*4.309,k,.063,3.71,2.56,white,triplet)
   let side=frame(-14.614,-81.721,-PI/2+.008,12.422)
   for(let u of [-3.83,0,3.83])for(let y of [2.274,6.443])side.panel(u,y,.062,3.351,2.56,white,triplet)
   side.entry(0)
   box(-35.57,H+1.177,-64.11,10.299,2.355,7.232,'#bcb7af',.009)
   box(-35.57,H+2.427,-64.11,10.51,.17,7.446,zinc,.009)
 }
 // 138 — Heer's. The taller 1915 store ends at the Landers party line.
 // Its north addition has a separate, much lower roof along Olive.
 {
   const H=29.01,cream='#ebdcc0',border='#d1b798',peach='#ffebca'
   const f=shell(327,H,'#ffedd1',ring=>{
     ring[2].lerp(ring[1],.485);ring[3].lerp(ring[0],.485)
   })
   function store({L,b,panel,shop,entry,band,blooms,beam},front){
     const W=(L-1.115)/5
     for(let j=-2;j<=2;j++){
       const u=j*W
       for(let k=0;k<5;k++){
         let y=8.803+4.031*k
         b(u,y,.071,W*.807,2.687,.153,'#b3977e')
         panel(u,y,.164,W*.767,2.41,(k+j)%4?white:'#bedaef',triplet)
         for(let t of [-1,1])b(u+t*W*.127,y,.178,.097,2.44,.123,'#49433d')
         b(u,y-1.357,.113,W*.841,.163,.348,peach)
         b(u,y+1.341,.092,W*.837,.105,.237,cream)
       }
       shop(u,W-.572,6.257,.25,zinc,shopGlass,4)
       panel(u,5.39,.19,W-.601,1.835,'#b2c3c9',triplet)
       for(let t of [-1,1])beam(u+t*2.463,5.97,.151,u+t*2.463,4.283,1.788,.055,'#474338')
       for(let t of [-1.31,1.31])b(u+t,3.954,.944,.944,.079,.634,'#fff4c7')
     }
     for(let j=0;j<=5;j++){
       const u=(j-2.5)*W
       b(u,13.982,.16,.607,27.637,.36,cream)
       b(u,.381,.249,.898,.773,.573,'#906e54')
       b(u,2.378,.248,.811,3.512,.511,'#bba084')
       b(u,26.544,.222,.856,.363,.469,peach)
       b(u,27.61,.243,.983,.498,.611,peach)
       if(j!==5||!front){
         b(u,29.285,.004,.872,.962,.718,cream)
         b(u,29.904,.004,.361,.451,.324,'#9d8367')
         post(...f[front?3:0].at(u,30.358,.004),.1,.646,'#706960')
       }
     }
     for(let [y,h,d,c] of [[4.124,.257,2.292,'#574e46'],[4.327,.122,2.332,zinc],[6.574,.34,.575,border],[6.865,.16,.58,peach],[26.675,.329,.487,border],[27.39,.113,.635,border],[27.957,.293,.823,peach],[28.796,.399,.482,cream]])band(y,h,d,c)
     for(let i=0;i<25;i++)b(L*((i+.5)/25-.5),27.644,.25,.339,.368,.415,cream)
     entry(0,zinc)
     b(0,3.379,.392,5.078,1.049,.381,black)
     panel(0,3.375,.598,4.19,1.039,white,commercial,172,256)
     if(front)for(let u of [-4.94,4.94])blooms(u,1.063)
   }
   store(f[3],true);store(f[0],false)
   for(let wall of [f[1],f[2]]){
     for(let j=-2;j<=2;j++)for(let y of [8.89,12.93,16.95,20.98,25])wall.panel(j*7.075,y,.055,4.381,2.429,white,triplet)
     wall.band(28.832,.336,.451,border)
   }
   const X=-67.903,Z=-39.231,A=.019
   box(X,H+4.527,Z,7.475,9.068,7.475,'#cbad88',A,masonry,masonry)
   for(let j=0;j<4;j++){
     let a=A+j*PI/2
     const {b,panel,band}=frame(X-3.738*sin(a),Z+3.738*cos(a),a,7.483)
     for(let i of [-1,0,1])panel(i*1.329,H+4.69,.086,1.129,2.759,white,single)
     band(H+6.696,.257,.519,peach)
     panel(0,H+7.824,.152,7.449,2.067,white,commercial,0,86)
     band(H+9.034,.312,.508,cream)
   }
   for(let i of [-2.897,2.897])post(X+i,H+10.524,Z,.056,3.152,tin)
   box(-68.487,4.971,-71.946,37.042,9.942,34.765,'#d9c8b8',.019,masonry,masonry)
   const olive=frame(-68.155,-89.348,-PI+.019,36.99)
   for(let j=-3;j<=3;j++){
     olive.shop(j*5.229,4.918,4.556,.531,zinc)
     olive.panel(j*5.229,7.152,.099,4.911,2.786,white,triplet)
   }
   olive.band(4.713,.247,1.529,tin);olive.entry(0);olive.band(9.851,.347,.495,cream)
 }

 // 154 — History Museum. The two sign faces share a steel roof truss,
 // with daylight through every counter and between the two lines.
 {
   const H=11.69,trim='#f8efdb',brick='#b28e71',f=shell(2222,H,brick)
   function lights({panel,b},u,y,n,step,v){
     for(let i=0;i<n;i++){
       let x=u+step*(i-(n-1)/2)
       b(x,y,v,.094,.105,.083,'#fff4be')
     }
   }
   function elevation(wall,n,front){
     const {L,b,beam,band,panel,shop,entry,at}=wall,W=(L-.289)/n
     for(let j=0;j<n;j++){
       const u=(.5+j-n*.5)*W
       b(u,7.64,.063,W*.804,2.927,.152,trim)
       for(let s of [-1,0,1]){
         let x=u+s*.249*W
         panel(x,7.63,.153,.218*W,2.655,white,single)
         b(x,8.116,.18,.25*W,.087,.095,trim)
       }
       b(u,6.098,.104,W*.865,.175,.418,trim)
       shop(u,W-.234,4.988,.283,black,dinnerWindow,1)
       panel(u,4.311,.188,W-.279,1.366,'#a7c5d1',triplet)
       b(u,3.573,.178,W-.251,.112,.18,black)
       for(let s of [-1,1]){
         let x=u+s*.397*W
         b(x,5.489,.211,.17,.425,.22,copper)
         b(x,5.484,.342,.134,.245,.117,'#ffde83')
       }
       if(front){
         entry(u,black)
         b(u,3.848,1.038,W-.012,.949,1.945,'#37302a')
         b(u,3.402,1.089,W-.024,.098,1.967,'#d8aa56')
       }
     }
     for(let j=0;j<=n;j++){
       const x=(j-n*.5)*W
       b(x,2.577,.17,.325,5.141,.417,'#987051',masonry)
       b(x,9.611,.125,.214,4.249,.286,trim)
       b(x,9.375,.151,.434,.419,.336,trim)
       b(x,10.941,.165,.559,.178,.34,trim)
       b(x,11.365,.137,.617,.864,.31,trim)
       b(x,11.353,.321,.36,.521,.093,brick)
       if(front)for(let j=0;j<12;j++)b(x,.587+j*.219,.439,.084,.093,.087,'#ffe8a2')
     }
     for(let y of [5.151,5.927,9.563,10.618,11.696])band(y,.156,.354,trim)
     if(!front)return
     // Marquee and bulb rows. A separate soffit stays visible from below.
     let corners=[at(-L/2,3.345,.121),at(L/2,3.345,.121),at(L/2,3.345,2.052),at(-L/2,3.345,2.052)]
     quad(batch(corners[0][0],corners[0][2]),corners.flat(),[0,-1,0],copper)
     for(let j=0;j<3;j++)lights(wall,0,3.318,34,.347,.628+j*.674)
     b(0,3.866,2.045,L-.073,.818,.135,'#2d2824')
     panel(0,3.852,2.13,8.578,.821,white,museum,0,126)
     for(let u of [-5.25,5.25]){
       panel(u,3.845,2.128,1.269,.818,white,museum,133,256)
       b(u,1.701,.247,1.143,1.938,.16,'#b99656')
       panel(u,1.705,.343,1.071,1.827,white,museum)
     }
     lights(wall,0,3.457,54,.219,2.163)
     for(let t of [-1,1]){
       beam(t*5.304,5.011,.18,t*5.304,4.246,1.929,.044,black)
       beam(t*2.082,5.011,.18,t*2.082,4.246,1.929,.044,black)
       let x=t*5.38
       b(x,14.359,-.253,.092,5.866,.132,'#403f3d')
       beam(x,16.49,-.253,x,H,-4.748,.084,black)
       beam(x,15.948,-.253,t*4.32,16.911,-.253,.099,black)
       beam(t*4.32,16.912,-.253,0,17.024,-.253,.092,black)
       for(let k=0;k<12;k++){
         const p=k*PI/6,q=p+PI/6
         beam(x+.309*cos(p),17.093+.266*sin(p),-.253,x+.309*cos(q),17.093+.266*sin(q),-.253,.09,'#c36c2a')
       }
       b(x,17.081,-.247,.252,.226,.17,gold)
     }
     for(let y of [12.027,14.461,16.373])b(0,y,-.256,10.805,.056,.081,black)
     for(let u of [-3.977,-1.278,1.278,3.977])b(u,14.483,-.26,.061,4.874,.076,black)
     panel(0,14.531,-.151,9.563,5.116,white,skyline)
     const [x,,z]=at(0,0,-.362)
     frame(x,z,PI+.017,L).panel(0,14.531,0,9.563,5.116,white,skyline)
   }
   elevation(f[2],3,true);elevation(f[3],7,false)
   // Two narrow pale storefronts between the museum and the theater.
   for(let i of [2223,2224]){
     let ornate=i===2224,h=ornate?10.36:10.645
     const {L,b,shop,band,panel,entry}=shell(i,h,'#fffaf0')[3]
     shop(0,L-.366,4.109,.186,tin,shopGlass,2)
     entry(-.894,black)
     for(let y of [3.227,4.288,4.743,h-.631,h-.124])band(y,.168,.374,trim)
     for(let x of [-1,1]){
       b(x*(L/2-.14),h*.5,.118,.242,h,.267,'#fffaf1')
       b(x*(L/2-.14),.342,.206,.324,.668,.289,'#a29587')
     }
     if(ornate){
       b(0,7.055,.108,4.932,3.23,.27,'#bbb0a1')
       b(0,7.055,.206,4.692,2.943,.248,'#e9dfd0')
       for(let j=-6;j<=6;j++)b(j*.406,9.437,.196,.21,.314,.414,'#fff8ef')
     }else{
       for(let j=-1.5;j<=1.5;j++){
         panel(j*1.221,7.121,.116,1.074,2.845,white,single)
         b(j*1.221,7.633,.186,1.152,.081,.122,trim)
       }
       b(0,5.604,.119,5.254,.16,.381,trim)
       b(0,h+.107,.056,2.34,.391,.337,trim)
     }
   }
 }
 // 157 — the Historic Fox's long auditorium is behind the other block.
 // The square sees only the narrow lobby, returning marquee and sign.
 {
   const H=11.294,f=shell(2225,H,'#d8c9ba'),trim='#fff6e3',wine='#673235',navy='#24262d'
   const {L,b,panel,band,entry,shop,at}=f[8].sub(6.063-f[8].L/2,12.126)
   b(0,H-.1,.03,12.012,.261,.611,trim)
   b(0,8.699,.079,9.438,4.126,.195,'#413636')
   for(let y of [6.73,7.723,8.673,9.625,10.63])b(0,y,.219,9.715,.372,.276,'#f0e8db')
   for(let x of [-3.883,0,3.883])b(x,8.66,.181,.127,4.227,.117,tin)
   panel(0,8.775,.469,7.488,4.052,white,fox)
   for(let x of [-5.313,5.313])b(x,8.355,.158,1.245,5.682,.359,'#e3d6c6',masonry)
   shop(0,L-.14,3.171,.268,navy,dinnerWindow,3)
   for(let j of [-1,1]){
     entry(j*2.358,wine)
     let u=j*4.855
     b(u,1.631,.205,1.318,2.149,.166,trim)
     panel(u,1.631,.305,1.207,2.013,white,theatre)
   }
   b(0,1.308,.437,1.89,2.637,.822,wine)
   b(0,1.753,.857,1.664,1.29,.066,navy)
   panel(0,1.769,.899,1.492,1.139,white,double)
   b(0,1.107,.927,2.08,.146,.525,'#d4aa61')
   b(0,2.644,.76,2.287,.198,1.021,'#b58551')
   // Radiused Art Deco corners. Each curved strip carries the stripe
   // continuously from the box office toward the returns on either side.
   function fascia(y,h,width,color,lip){
     const r=.803+lip,z=1.214,U=width-r+lip
     b(0,y,z+r,U*2,h,.137,color)
     for(let s of [-1,1]){
       b(s*(U+r),y,z/2,.141,h,z+.041,color)
       for(let j=0;j<6;j++){
         const a=(j+.5)*PI/12
         const x=U+r*sin(a),d=z+r*cos(a)
         const [px,,pz]=at(x*s,y,d)
         box(px,y,pz,2*r*Math.tan(PI/24)+.024,h,.139,color,.0211-s*a)
       }
     }
   }
   for(let [y,h,w,c,d] of [[3.433,.717,4.07,'#6c4538',.016],[3.113,.089,4.07,trim,.157],[3.321,.079,4.07,trim,.164],[3.522,.089,4.07,trim,.155],[3.727,.115,4.07,gold,.117],[4.906,2.264,4.02,wine,.027],[4.371,.112,4.02,trim,.118],[5.035,.112,4.02,trim,.118],[5.635,.117,4.02,trim,.118],[6.104,.182,4.02,'#e8bc5e',.103]])fascia(y,h,w,c,d)
   b(0,4.994,2.283,5.789,2.652,.324,'#e6cb95')
   panel(0,4.99,2.463,5.565,2.474,white,theatre)
   const soffit=[at(-3.925,3.009,.118),at(3.925,3.009,.118),at(3.095,3.009,2.064),at(-3.095,3.009,2.064)]
   quad(batch(33,-52),soffit.flat(),[0,-1,0],'#efcd8c')
   for(let i=-8;i<=8;i++)b(.369*i,3.013,1.851,.176,.109,.156,'#ffedb9')
   // Back-of-house service walls on Olive.
   for(let u of [-7,-3.5,0,3.5,7]){
     f[5].panel(u,7.236,.111,1.769,2.441,white,double)
     if(u===0)f[5].entry(0)
   }
 }

 // 222 Park Central North. The distinctive black and red Riksha corner
 // turns onto Olive, at the north end of the museum's west wall.
 {
   const h=11.288,f=shell(2221,h,'#b5634b')
   for(let w of [f[0],f[1]]){
     const {b,panel,band,shop,entry,L}=w,front=w===f[0],n=front?2:4
     for(let j=0;j<n;j++){
       let x=((j+.5)/n-.5)*L
       for(let y of [6.221,9.292]){
         panel(x,y,.096,1.147,1.989,white,single)
         b(x,y-1.037,.092,1.348,.154,.246,'#e0c79e')
         b(x,y+1.04,.094,1.329,.142,.243,copper)
       }
       if(!front&&j){
         panel(x,2.304,.091,1.289,1.781,white,single)
         b(x,1.408,.111,1.467,.161,.281,pale)
       }
     }
     const u=front?0:2.101-L/2,W=front?L:4.184
     shop(u,W,3.122,.589,black,dinnerWindow,2)
     b(u,.349,.119,W,.616,.286,black)
     b(u,3.902,.131,W,1.54,.351,black)
     for(let i=-8;i<=8;i++)b(u+W*i/17,3.849,.331,.046,1.443,.059,'#404045')
     for(let y of [.647,3.174,4.653])b(u,y,.212,W+.277,.16,.51,red)
     if(front){
       panel(0,3.893,.384,3.813,1.25,white,shops,100,189)
       entry(-1.855,copper,.262)
     }
     band(h-.145,.185,.336,copper)
   }
 }
 // 137 — white stucco and a round-window yellow door at the Golden Girl.
 {
   const f=shell(2220,8.423,'#fffcf6')
   const {L,b,panel,band,shop,at,blooms}=f[2]
   panel(0,4.167,.064,L,8.334,'#fbfafa')
   band(8.352,.197,.347,pale);band(5.378,.123,.267,zinc)
   shop(-.943,3.943,3.093,.197,black,dinnerWindow,1)
   panel(-.904,4.288,.139,3.163,1.252,white,shops,0,100)
   b(2.002,1.529,.094,1.794,3.091,.227,black)
   b(2.001,1.439,.229,1.482,2.852,.134,'#f4c34c')
   const disc=new T.CylinderGeometry(1,1,1,28)
   for(let [r,v,c] of [[.489,.318,white],[.443,.349,'#4b6466']])
     shape(...at(2.005,1.753,v),disc,r,.05,r,c,0,.015,PI/2)
   b(1.458,1.096,.348,.074,.486,.092,tin)
   for(let u of [-1.097,1.097]){
     panel(u,6.791,.141,1.296,2.096,white,single)
     b(u,5.707,.154,1.426,.123,.282,pale)
   }
   for(let i=-2;i<=2;i++){
     let u=i*4.251
     f[1].shop(u,3.649,3.128,.367,black,dinnerWindow,1)
     f[1].panel(u,6.43,.112,1.646,2.133,white,double)
   }
   f[1].band(5.338,.132,.403,'#d5d1c5')
   blooms(-2.586,.837)
   // Bistro table, stools, and the low terrace rail.
   post(...at(-.781,.5,.948),.058,1.016,black)
   post(...at(-.781,1.046,.948),.429,.069,'#bb774a')
   for(let x of [-1.636,.121]){
     b(x,.657,.964,.462,.078,.447,'#a67455')
     for(let j of [-1,1])for(let k of [-1,1])b(x+j*.178,.347,.964+k*.173,.034,.66,.034,black)
   }
   b(-.941,1.047,1.527,3.758,.071,.084,black)
   for(let i=0;i<7;i++)b(-.941+.617*(i-3),.573,1.527,.045,.944,.045,black)
 }
 // 134 — former Woolworth. Slot windows above a flat metal canopy.
 {
   const wool=board((q,write)=>{
     ink('#21384299',0,0,256,117)
     write('@FIGHTCRC',128,60,84,'#e1edf8',234)
     write('LA LUNA',128,163,67,'#f8e7d9',236,'normal','Georgia,serif')
     write('H A I R   A C A D E M Y',128,223,25,pale,227)
   })
   const f=shell(2219,14.342,'#edcf9e')
   rear(f[0],14.342,true)
   for(let wall of [f[4],f[1]]){
     let {L,band,b,panel,shop,entry}=wall,main=wall===f[4]
     let W=L*(main?.625:.684),u=main?.238:0
     b(u,8.936,.077,W+.07,5.473,.199,'#5c6661')
     for(let y of [6.951,10.89]){
       let n=main?5:4
       for(let j=0;j<n;j++){
         let x=u+W*((j+.5)/n-.5)
         panel(x,y,.184,W/n-.048,1.482,white,double)
         b(x,y-.758,.188,W/n,.063,.111,zinc)
       }
     }
     if(main)panel(u,6.969,.234,W-.067,1.324,white,wool,0,117)
     for(let i=0;i<4;i++)shop(((i+.5)/4-.5)*L,L/4-.149,3.503,.388,zinc,shopGlass,2)
     for(let i=0;i<=4;i++)b((i-2)*L/4,1.793,.132,.171,3.479,.347,'#5c6661')
     band(3.613,.215,1.596,'#999e9a');band(3.795,.146,1.622,'#d2cfbd')
     band(14.25,.22,.315,'#b09d7d')
     let door=main?-L*.368:.033
     entry(door,zinc)
     panel(door,3.106,.364,1.38,.467,white,shops,189,256)
     if(main)panel(2.071,1.867,.274,3.793,1.512,white,wool,118,256)
   }
 }
 // 127 — vacant Newberry storefront. The plywood mural was removed in June 2026.
 {
   const f=shell(2218,7.693,'#b87e64'),{L,b,panel,band,shop,entry}=f[5]
   rear(f[3],7.693,false)
   for(let j=0;j<4;j++){
     let x=(j-1.5)*L/4
     b(x,1.992,.093,L/4-.071,3.887,.205,'#a59e92')
     panel(x,2.063,.214,L/4-.159,3.31,'#b9c5c7',double)
     b(x,3.756,.182,L/4-.062,.743,.163,zinc)
     for(let i=-4;i<=4;i++)b(x+i*.313,3.762,.271,.045,.749,.057,'#918e89')
   }
   for(let j=-2;j<=2;j++)b(j*L/4,2.066,.231,.112,4.081,.213,'#e0e4dd')
   for(let x of [-3.091,3.091])entry(x,zinc,.348)
   for(let [y,h,d,c] of [[.212,.253,.39,tin],[4.172,.086,.575,'#726a61'],[4.371,.298,.412,zinc],[7.573,.171,.37,'#76473b']])band(y,h,d,c)
   // The short northward return meets the library without hiding its edge.
   f[6].shop(0,3.699,4.105,.276,zinc,single,3)
   f[6].band(4.371,.298,.417,zinc)
   f[1].shop(0,9.62,3.718,.514,zinc,single,6)
   for(let u of [-8.595,8.595])f[1].entry(u,zinc)
 }
 barGeo.dispose();urn.dispose();leaf.dispose()
}
