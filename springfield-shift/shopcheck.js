'use strict'
// Shared photo-job sets. The display starts behind the glass, and the rear
// retail wall is a second plane. Moving the camera gives real depth between
// the panes, suspended lights, merchandise, shelving and entrance.
function makeShops(){
 const {texture,card,shape,shadow}=Shop
 const ink='#15232c',cream='#fff3d5',brass='#d39c54',nickel='#a2a198',coal='#222424'
 const gradient=(q,x,y,u,v,...tones)=>{
  const g=q.createLinearGradient(x,y,u,v)
  tones.forEach((t,i)=>g.addColorStop(i/(tones.length-1),t));return g
 }
 // Hand-bent tube paths. Use the same suspended sign in the work shot and
 // in the photo the customer actually receives.
 const neon=texture(640,320,q=>{
   q.lineCap='round';q.lineJoin='round'
   q.fillStyle='rgba(9,14,24,.86)';q.beginPath();q.ellipse(320,160,284,126,0,0,2*PI);q.fill()
   function tube(path,color,core){
    q.beginPath();path()
    for(const [size,blur,c] of [[28,36,color+'55'],[16,20,color],[10,9,color],[5,3,core]]){
      q.strokeStyle=c;q.shadowColor=color;q.shadowBlur=blur;q.lineWidth=size;q.stroke()
    }
   }
   tube(()=>q.ellipse(320,160,277,119,0,0,PI*2),'#008fff','#b9f9ff')
   tube(()=>{
    q.moveTo(130,141);q.arc(169,141,39,PI,2*PI);q.lineTo(208,179);q.arc(169,179,39,0,PI);q.lineTo(130,149)
    q.moveTo(245,218);q.lineTo(245,102);q.lineTo(289,102);q.arc(289,134,32,-PI/2,PI/2);q.lineTo(253,166)
    q.moveTo(418,102);q.lineTo(352,102);q.lineTo(352,218);q.lineTo(418,218)
    q.moveTo(360,159);q.lineTo(408,159)
    q.moveTo(452,218);q.lineTo(452,102);q.lineTo(519,218);q.lineTo(519,102)
   },'#ff1831','#ffecd9')
 })
 const reflection=texture(1024,256,(q,w,h)=>{
   if(setsImage.naturalWidth){
     q.save();q.translate(w,0);q.scale(-1,1);q.globalAlpha=.21
     q.drawImage(setsImage,9,648,592,364,0,0,w,h);q.restore()
   }
   q.fillStyle=gradient(q,0,0,0,h,'#0b1c2d88','#a8daff43','#9bcaea29','#0c1e324d','#f1e2c01b');q.fillRect(0,0,w,h)
   for(let x of [37,58,326,549,583,734,923]){
    q.fillStyle='#e2f4ff16';q.beginPath();q.moveTo(x,0);q.lineTo(x+7+x%36,0);q.lineTo(x-86,h);q.lineTo(x-98,h);q.fill()
   }
 })
 const brick=texture(128,768,(q,w,h)=>{
   let seed=7254,rand=()=>((seed=seed*16807%2147483647)/2147483647)
   q.fillStyle='#af9381';q.fillRect(0,0,w,h)
   for(let j=0;j<48;j++)for(let i=-1;i<4;i++){
    let x=i*40+(j%2)*20,y=j*16
    q.fillStyle=['#95462e','#914836','#b05d41','#a35c42','#ac5036','#713a2c'][Math.floor(rand()*6)]
    q.fillRect(x,y,38,14);q.fillStyle='#622d20a1';q.fillRect(x,y+12,38,2)
    for(let k=0;k<43;k++){q.fillStyle=rand()<.58?'#ffc9ac28':'#38181139';q.fillRect(x+rand()*35,y+rand()*13,rand()*6,rand()*3)}
   }
   q.fillStyle=gradient(q,0,0,w,0,'#210a0249','#0000','#0000','#210a0260');q.fillRect(0,0,w,h)
 })
 const pane=(g,x,y,z,w,h,map,clear=false)=>{
   const o=card(g,x,y,z,w,h,map,0,true,clear)
   if(clear){o.material.depthWrite=false;o.renderOrder=1}
   return o
 }
 const glow=texture(128,128,q=>{
   const g=q.createRadialGradient(64,64,0,64,64,64)
   g.addColorStop(0,'#fff1ccff');g.addColorStop(.13,'#ffc360a8');g.addColorStop(.5,'#ff922525');g.addColorStop(1,'#ff6f0000')
   q.fillStyle=g;q.fillRect(0,0,128,128)
 })
 return function(g,lot){
  const kitchen=lot.id===23,baker=lot.id===20
  const name=kitchen?'OZARK':baker?'WESTSIDE':'C-STREET'
  const trade=kitchen?'KITCHEN SUPPLY':baker?'BAKEHOUSE':'MERCANTILE'
  const trim=kitchen?'#19324a':baker?'#8e3230':'#18524c',edge=kitchen?'#33536b':baker?'#b54934':'#36746a'
  const fascia=texture(1024,160,(q,w,h)=>{
    q.fillStyle=gradient(q,0,0,0,h,ink,edge,trim,trim,ink);q.fillRect(0,0,w,h)
    q.strokeStyle='#daa059';q.lineWidth=2;q.strokeRect(12,10,w-24,h-20)
    q.font=kitchen?'bold 102px Georgia,serif':'bold 94px Georgia,serif';q.textAlign='center';q.textBaseline='middle'
    q.fillStyle=cream;q.shadowColor='#030c18';q.shadowOffsetY=6;q.shadowBlur=4
    q.fillText(name,274,88,396)
    q.font='66px Anton, sans-serif';q.fillStyle='#ffd794';q.fillText(trade,732,84,394)
    q.fillStyle='#eab25d';q.beginPath();q.moveTo(503,51);q.lineTo(518,80);q.lineTo(503,109);q.lineTo(488,80);q.fill()
    q.fillRect(502,28,2,104)
   })
  const wall=texture(1024,384,(q,w,h)=>{
   q.fillStyle='#402615';q.fillRect(0,0,w,h)
   if(kitchen){
    // Wire pantry racks, different stock heights, printed tins and shelf-edge tags.
    for(let j=0;j<4;j++){
      let y=118+j*84
      for(let i=0;i<36;i++){
        let x=i*29,h=29+((i*11+j*3)%5)*8
        q.fillStyle=['#c68943','#e8c690','#a45d3a','#cdb28c','#a1a9a8','#53636b'][((i>>2)+j)%6]
        q.fillRect(x,y-h,25,h)
        q.fillStyle='#fce6c4';q.fillRect(x+2,y-h*.79,21,h*.41)
        q.fillStyle='#473837';q.fillRect(x+6,y-h*.72,13,3)
        q.fillStyle='#42271885';q.fillRect(x+20,y-h,5,h)
      }
      q.fillStyle='#a37247';q.fillRect(0,y,1024,10);q.fillStyle='#ecc893';q.fillRect(0,y,w,2)
    }
    for(let i=0;i<=10;i++){q.fillStyle='#241f1e';q.fillRect(i*111,0,8,h)}
   }else if(baker&&setsImage.naturalWidth)q.drawImage(setsImage,636,65,605,469,0,0,w,h)
   else if(detailImage.naturalWidth)q.drawImage(detailImage,54,818,474,262,0,0,w,h)
   q.fillStyle=gradient(q,0,0,0,h,'#130e15cb','#4c2e1554','#7a3d1212','#110f15c8');q.fillRect(0,0,w,h)
  })
  pane(g,0,3.661,.342,6.32,.986,fascia)
  pane(g,0,1.585,-1.95,10.28,3.12,wall)
  // The casing is open, with masonry returns and a deep shadow line.
  shape(g,({box:b,cyl,dot,pipe})=>{
   b(0,2.24,-4.63,10.65,4.5,5.31,'#864e39')
   b(0,3.746,-.849,10.65,1.47,2.31,trim)
   b(0,4.536,-3.25,10.91,.146,8.08,coal)
   b(0,4.425,.46,10.89,.11,.66,cream)
   b(0,4.266,.38,10.76,.095,.327,edge)
   b(0,3.668,.295,6.498,1.12,.078,brass)
   b(0,3.052,-.896,9.38,.12,3.35,'#9e7650')
   b(0,3.065,.876,10.29,.095,1.66,coal)
   b(0,3.063,1.659,10.345,.197,.126,trim)
   b(0,3.147,1.735,10.357,.032,.052,brass)
   for(let i=-5;i<=5;i++)b(i*.94,2.983,.921,.041,.067,1.607,ink)
   for(let x of [-4.98,4.98]){
    b(x,2.238,-.711,.75,4.48,2.68,'#a05135')
    b(x,.28,.02,.844,.59,1.39,'#b69471')
    b(x,.596,.08,.91,.106,1.417,cream)
    b(x,4.351,.066,.923,.177,1.36,cream)
    pipe([[x*.875,3.072,1.62],[x*.875,3.514,1.033],[x*.875,3.894,.311]],.03,ink,3)
   }
   b(0,.023,-.87,9.48,.085,3.257,'#b7a384')
   for(let [x,w] of [[-1.86,5.5],[3.424,2.37]]){
    b(x,.253,-.315,w,.513,1.327,trim)
    b(x,.539,.165,w,.078,.53,cream)
    b(x,.092,.308,w,.086,.18,edge)
    for(let i=0;i<w-.5;i+=.85)b(x-w/2+.42+i,.278,.35,.76,.199,.033,edge)
   }
   for(let x of [-4.6,-2.786,-1.292,.89,2.24,3.415,4.6])b(x,1.749,.24,.103,2.51,.211,ink)
   for(let y of [.614,2.442,2.926])b(0,y,.235,9.32,.094,.207,ink)
   for(let x of [-4.3,-3.78,-3.26,-2.27,-1.73,-.82,-.2,.42,1.564,2.82,3.98])b(x,2.697,.188,.036,.401,.064,brass)
   // Recessed vestibule with sidelight, lock, push bar and a raised kick plate.
   for(let x of [.926,2.208]){
    b(x,1.215,.014,.128,2.427,.465,trim)
    b(x,1.213,-.196,.154,2.38,.086,edge)
   }
   b(1.563,2.364,-.198,1.268,.118,.068,edge)
   b(1.563,.173,-.153,1.218,.287,.092,nickel)
   b(1.563,1.044,-.139,1.239,.074,.088,ink)
   b(1.563,.042,.138,1.361,.065,.607,nickel)
   b(1.563,.022,1.012,1.41,.04,.885,coal)
   b(1.563,.045,1.012,1.29,.016,.769,'#574538')
   for(let i=0;i<8;i++)b(1.563,.055,.735+i*.079,1.224,.012,.026,'#362b25')
   cyl(1.146,1.195,.025,.025,.62,brass)
   for(let y of [.905,1.483])cyl(1.146,y,-.048,.024,.166,brass,PI/2)
   // Sign suspended on two short leads with a brass mounting rail.
   for(let x of [-.844,.452])cyl(x,2.305,.091,.011,.352,coal)
   b(-.196,2.147,.079,1.285,.024,.034,coal)
   for(let x of [-3.571,-1.973,1.599,3.821]){
    cyl(x,2.654,-.593,.012,.955,coal)
    cyl(x,2.245,-.593,.107,.192,'#a66731')
    cyl(x,2.18,-.593,.219,.099,'#c38340')
    dot(x,2.116,-.593,.088,.081,.088,'#fff1bf')
   }
   for(let x of [-3.718,-1.981,3.439]){
    b(x,.752,-.729,1.48,.368,.933,'#755039')
    b(x,.97,-.709,1.535,.083,.997,'#d39e66')
    if(kitchen){
     for(let i=-1;i<=1;i++){
       const a=x+i*.426
       for(let n=0;n<3+i;n++)cyl(a,1.046+n*.043,-.492,.173,.038,n%2?cream:nickel)
       cyl(a,1.247,-.924,.168,.456,i===1?brass:'#b2b9ba')
       cyl(a,1.47,-.924,.179,.034,ink)
       cyl(a,1.488,-.924,.04,.06,coal)
     }
    }else{
     for(let i=-1;i<=1;i++){
      const a=x+i*.412
      cyl(a,1.111,-.775,.145,.188,baker?cream:'#ae6841')
      for(let k=0;k<4;k++)dot(a+.076*sin(k*5),1.235+k*.041,-.76+.076*cos(k*5),.091,baker?.159:.126,.086,baker?'#f3ac48':k%2?'#bd583c':'#6b8f48')
     }
    }
   }
   for(let x of [-3.908,3.985]){
    cyl(x,.325,1.04,.337,.627,trim);cyl(x,.605,1.04,.366,.088,brass)
    for(let i=0;i<14;i++){
      let a=i*2.4,r=.34*(i/14)
      dot(x+sin(a)*r,.967-.549*r,1.04+cos(a)*r,.137,.242,.128,i%2?'#4b773a':'#78933f')
      if(i%2)dot(x+sin(a)*r,1.152-.549*r,1.04+cos(a)*r,.066,.069,.066,i%3?'#fead46':'#ec6245')
    }
   }
  },Shop.fabric)
  for(let x of [-4.98,4.98])pane(g,x,2.459,.636,.756,3.62,brick)
  for(let x of [-3.571,-1.973,1.599,3.821])pane(g,x,2.134,-.39,.648,.648,glow,true)
  pane(g,-.196,1.668,.083,2.186,1.093,neon,true)
  const glaze=pane(g,0,1.724,.227,9.17,2.482,reflection,true)
  glaze.renderOrder=2
  const hours=texture(256,256,(q,w,h)=>{
   q.fillStyle='#fff6e4';q.textAlign='center'
   q.font='48px Anton, sans-serif';q.fillText('PICKUP',128,87)
   q.fillRect(23,110,210,4);q.font='bold 28px DM, sans-serif'
   q.fillText('MON – SAT',128,159);q.fillText('8 AM – 6 PM',128,200)
  })
  pane(g,1.623,1.636,-.096,.686,.686,hours,true)
  for(let x of [-3.908,3.985])shadow(g,x,1.04,1.54,1.3)
  shadow(g,0,.422,12.3,3.4)
 }
}
