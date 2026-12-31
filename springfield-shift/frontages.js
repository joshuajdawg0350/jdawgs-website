'use strict'
// Stable block colors shared by the street meshes and permanent skyline.
// Draw roof colors from the same materials even several districts away.
const SpringfieldFinishes=(()=>{
 const sides=['#efe8d6','#bfdbd1','#87a4b8','#c67a60','#e6c694','#a0b699','#c7a384','#f1deb6']
 const roofs=['#575962','#786961','#596777','#516665','#6e5854','#928172','#884e43']
 const commercial=['#b07251','#e6c598','#b2c0bc','#eeeade','#b76046','#d69b73','#99503e','#d7c49e','#849daa']
 const membrane=['#c8c3b4','#929f99','#9d9b8e','#d6d4c9','#787f85','#b5b5ab','#847d76','#97a2a3','#9b9f92']
 const sheet=['#536877','#b0a998','#74908b','#708391','#886e61','#82948f']
 function deck(k,hash){return k===0?roofs[hash%7]:k===3?sheet[hash%6]:membrane[(hash^(hash>>>5))%9]}
 const mill=hash=>['#a0b8bb','#c4a477','#d1c8b2','#719794','#ab6553','#afbdca'][hash%6]
 return {sides,commercial,deck,mill}
})()
const {sides:districtSides,commercial:districtWalls}=SpringfieldFinishes

// Street frontage, shade and distance meshes. One local atlas holds the place names.
// Footprint rings are east/south decimetre offsets. Positive winding puts the
// street side to the right of each directed edge.
function Frontages({solid,lotPaving,rooftops,isParked,box,shape,plane,post,quad,batch,tile,ink,glass,facades,grid,shop,shopB,smallShop,cornerGlass,sign,clearRoad,compact,crown,concrete,slab,cone,ico,stats}){
 const houseFences=typeof HouseFences==='function'?HouseFences({batch,quad,tile,solid}):null
 const cream='#eee4d3',metal='#91a0ac',iron='#464f58',tarmac='#757980',stone='#ccc2ad',shade='#594d4c'
 const accent=['#15564f','#9f3637','#0c4469','#26486d','#aa5023','#4c435b','#ac2c31','#516765']
 const wc='#f7f7f4'
 // Walls, trim, sign panel, type. See qa/shopfronts.md for the references.
 const swatches={
 "ALDI":"c9b398303f60072a69ffffff",
 "Ziggie's Cafe":"ddd4bd70645a211d24f79da4",
 "Bambino's":"dac49e315637f3dfac40512b",
 "Hong Kong Inn":"bdb1a1206274fff5e6a32132",
 "Canton Inn":"9f6147da2923f0c42e911723",
 "Purple Burrito":"a46145c93730704da1fffafa",
 "Flame Steakhouse":"995d43242022181619f8e5c9",
 "Team Taco":"b73c41812b2e252123fcf3dc",
 "Nonna's Italian Cafe":"b28264176da7fcf5e7214f80",
 "Neighbor's Mill Bakery & Cafe":"e2dece5d524a4d433ffff4db",
 "Arris Pizza":"c2b7a3355958f4e6ceb83223",
 "FD's Grillhouse":"b5a58e52483e22242aff9271",
 "Billiards Sports Bar & Grill":"e5dbcfb92532f7f2e7921627",
 "Harbell's Grill & sports Bar":"9b4d36ba563c262225fff5e5",
 "Primas Mexican Kitchen":"e3c891a92738291a30ff93a0",
 "Avanzare Italian Dining":"c9bdac744237ece4db232022",
 "Signal":"b383645c4c42b51625fff9de",
 "Murphy USA":"d7c1a1264681254780fff8e9",
 "Sinclair":"efdfba117543147245fff6ed",
 "VP Racing":"cfbaad2133741d3266ffffff",
 "Eagle Stop":"b68b66aa2530b02732fdf6e7",
 "Rapid Robert’s":"b68f66585946224170fffef9",
 "Maverik":"b1977c625656fffaf1c51e2a",
 "Conoco":"b2a28cc81928cb1925ffffff",
 "Shell":"efe2c2ecbb19fff8ead71b17",
 "Gas Plus":"b89274ae2332b82626ffffff",
 "Hy-Vee Fast & Fresh":"c8b79cc01f27f7efdec81c2d",
 "Signal Food Store":"ad85665c4c42b51625fff9de",
 "Cenex":"b79784ba1b2e1c3575ffffff",
 "Greenlight Dispensary":"554e46a3c95220392cf6fbf5",
 "Tobacco World":"b197774646403e3530e6d8bd",
 "Royalty Vape":"9a81653b3e40262524efdbb1",
 "Vapor X":"b1907d505358363a41f4f9ef",
 "Nakato Japanese Steakhouse & Sushi Bar":"e3d2b7a42c2f39272cf2e5d2",
 "Springfield Brewing Company":"a35642523b2d453338f8dab1",
 "Freddy's Frozen Custard & Steakburgers":"e2d5bcbe2b2dc22a2afffff7",
 "Andy's Frozen Custard":"ede3d1d02731ae1623ffda55",
 "Steak 'n Shake":"f5f1e8d6322efffff5272727",
 "Mexican Villa's El Taco":"f6f1dfb72626fdf8eb235e3b",
 "Grizzly Industrial":"e4e5da006348cdd0ccbf3d21",
 "Hy-Vee":"d1b99b4e5559f1dfc3c61828",
 "Braum's":"dfd2b66b5345f8ead5243982",
 "Relics Antique Mall":"9a8168dcb793e5c6aa412e29",
 "Classic Rock Coffee":"b86e4a444a36801827fff6ed",
 "O’Reilly Auto Parts":"d9ceb9c62834176e42fffef6",
 "Race Brothers Farm & Home Supply":"b0a590463730f7f1df81372d",
 "Leong's Asian Diner":"e0d4bfa53028233337f9e2b2",
 "Pizza House":"9d543748626cc92334ffd552",
 "Askinosie Chocolate":"969e9cbc61397e5240f7e3c1",
 "Lindberg's Tavern":"ddc9af622f22462c24f2d3a9",
 "Price Cutter":"d1bea8ab2634444d54ffffff",
 "Cashew Station":"f5f2ec9d232df5f2ec9d232d",
 "Rest Haven Court":"c8b5949f28238a1f24b4ff68",
 "Food 4 Less":"b5714ad7a336f4c45f43292a",
 "Crosstown Barbecue":"afa89a9e3c31f2dfa630231a",
 "Rockwood Motor Court":"ba987b81392d176232c1ff94",
 "Jimm's Steakhouse & Pub":"d0b28e7e44384e3423ffdfab",
 "Mexican Villa":"f4ebdfb6202ab6202afffff0",
 "Big Momma's Coffee & Espresso":"eae5db939b8e2c2826f89038",
 "Cafe Cusco":"aa634d77ae9c253235f8f2df",
 "City Butcher and Barbecue":"894d36e2d5c053372ef7f4ea",
 "Corwin Ford of Springfield":"d8dce198acc0c7d1de1e2e48",
 "Reliable Chevrolet":"d4d6d81964a711579bf7f5ed",
 "Kearney Street Cafe":"92563ad5ae718a3341fff8eb",
 "Black Sheep Burgers and Shakes":"ae6144edd7b826252efffdf4",
 "Target":"e6dcc4935743f4ebdfc9292d",
 "Krispy Kreme":"a25943146354faf8ecc72c36",
 "Hobby Lobby":"d6c3b4cd653ef7f0e8dd511e",
 "Walmart":"c1b7a621638a155a98ffffff",
 "Neighborhood Market":"cdc2b92977582a6945f9f9ec",
 "McDonald's":"8978653c3b39b32929ffcf27",

 "Culver's":"c6a18323438115396cffffff",
 "AutoZone":"dfd4c0db442af6ecd9da291f",
 "Dollar General":"c6c4bc353737feda0d1a1918",
 "Dollar Tree":"d5c6b5138657f3f0e4108a58",
 "Starbucks":"9484773238320d684bffffff",
 "Subway":"cca98513844911713bffd033",
 "Wendy's":"b6a797ba1a26bf243afffffc",
 "Casey's":"cca792c81e24bb1623fff7dc",
 "Walgreens":"b17153e5c997f7efdfc51332",
 "CVS Pharmacy":"a44e3fe4dfcaf6f2eac01632",
 "Bank of America":"c0aa929d4835f4f4f40a3b83",
 "Great Southern Bank":"b4856f214635194b33f9eee1",
 "Commerce Bank":"bead97297255fefcf1317f56",
 "Taco Bell":"a996834546454b2383ffffff",
 "KFC":"dbd2c8c3282ec52031fdfcfa",
 "Burger King":"a77054b8301af8a33cbd2415",
 "Dunkin'":"c8aa86f47420fff5ecda2875",
 "Popeyes":"e2b26add5223e54f1dfffdf3",
 "Domino's":"a55942036590fbf7ed145b96",
 "Arby's":"cec4b9be2721f6f1e9bd262a",
 "Chick-fil-A":"994735c22035fcfbf4ce1731",
 "Sonic":"be9d8cac2730f5ecb2b71924",
 "Brown Derby":"955238906342553325f5d393",
 "Phillips 66":"c9c3bcaf211cf6f6efcf2524",
 "The Home Depot":"d0bb9ddc6311e56b20ffffff",
 "Best Buy":"969b9b003b89154180fffaf5",
 "Lowe's":"ada69d204674154582ffffff",
 "Sherwin-Williams":"c1c2bb133d7c133d7cffffff",
 "Panera Bread":"be94574659272b4527f5f2d7",
 "Pizza Hut":"cca47ac32427c32427ffffff",
 "Jimmy John's":"ad554b151813161413ffffff",
 "Little Caesars":"a89983e1601ce95516fcf6ed",
 "Hardee's":"bea381b81822bd2123ffcf18",
 "Whataburger":"f3e9d5ef6b11ed6916fefdf8",
 "The UPS Store":"c1ab964f341f4c2b14ffcc45"
 }
 if(typeof Avenues!=='undefined')Object.assign(swatches,Avenues.swatches)
 const theme=n=>swatches[n]?.match(/.{6}/g).map(c=>'#'+c)

 function colorName(n,i){
  if(/Walgreen|Hy-Vee|Target|Arby|KFC|Wendy|Pizza Hut|QT |Casey|Phillips 66|Auto[Zz]one|Dairy Queen|Macy|McDonald|Chick-fil|State Farm/i.test(n))return '#c3192c'
  if(/Grizzly|Starbucks|Dollar Tree|O.Reilly|Subway|Regions|Maverik/i.test(n))return '#136745'
  if(/Hobby Lobby|Home Depot|AutoZone|Whataburger|Little Caesars|Bra[uü]m/i.test(n))return '#dd581c'
  if(/Walmart|Lowe.s|BNSF|Bank|Best Buy|Car Wash|Culver/i.test(n))return '#135097'
  if(/Coffee|Dillard|Outback|Qdoba|Grill/i.test(n))return '#3f2f27'
  return accent[(i*53+13)%accent.length]
 }
 // Keep all storefront lettering in one material. The bottom nine rows hold
 // larger, individually painted signs, including the lettering on the glass.
 const retired=new Set(["Taylor's Drive In",'Family Video','Tuesday Morning',"Casper's","Prima's Mexican Grill",'California Opulence Dispensary','Hemporium','Swin Dispensaries'])
 const occupied=(id,x,z)=>!retired.has(labels[id])&&!(labels[id]==='Avanzare Italian Dining'&&x>2500&&z<3500)
 const labels=BLOCKS.labels.map(n=>n==='Incredible Pizza Company'?'Incredible Food & Fun':n)
 const chain=new Map()
 for(const [i,site] of GROCERS.sites.entries()){
   const b=BLOCKS.buildings[site[5][0]]||GROCERS.extras.find(t=>t[0]===i)?.[1]
   if(b)chain.set(b,storeAlias(site[1]))
 }
 const strips=new Map()
 for(const i of PLAZAS.other)strips.set(BLOCKS.buildings[i],-1)
 for(const [i,[name,x,z,ids]] of PLAZAS.centers.entries()){
   labels.push(name)
   for(const j of ids)strips.set(BLOCKS.buildings[j],i)
 }
 const profiles=labels.map(theme)
 const colors=labels.map((n,i)=>profiles[i]?.[2]||colorName(n,i))
 const rect=[]
 const extra=['312','ENTER','PIZZA HOUSE','TAKHOMASAK','S T E A K   n   S H A K E','ASKINOSIE','GRIZZLY','MEXICAN VILLA','COFFEE CO. & KITCHEN','FOOD & PHARMACY','RACE BROTHERS',...Object.keys(typeof Chestnut!=='undefined'?Chestnut.signs:{}),...Object.keys(typeof SquareSE!=='undefined'?SquareSE.signs:{})]
 const plain=labels.map((_,i)=>i).filter(i=>!profiles[i])
 const feature=labels.map((_,i)=>i).filter(i=>profiles[i])
 const split=Math.ceil(plain.length/18)*23
 const index=n=>labels.length+extra.indexOf(n)
 const tileH=Math.floor((2048-split)/Math.ceil((feature.length+extra.length)/8))
 const words=Shop.texture(2048,2048,(q,w,h)=>{
  q.textBaseline='middle';q.textAlign='center'
  for(const [s,i] of plain.entries()){
   const n=labels[i],x=s%18*113,y=Math.floor(s/18)*23
   rect[i]=[x+1,y+1,111,21]
   q.fillStyle=colors[i];q.fillRect(x,y,113,23)
   q.fillStyle='#fffcef';q.font='16px Anton,sans-serif'
   q.fillText(n.toUpperCase(),x+56.5,y+12,105)
  }
  const second={
   "Andy's Frozen Custard":["Andy’s","FROZEN CUSTARD"],"Race Brothers Farm & Home Supply":["Race Brothers","FARM & HOME SUPPLY"],
   "O’Reilly Auto Parts":["O’Reilly","AUTO PARTS"],"Leong's Asian Diner":["LEONG’S","ASIAN DINER"],
   "Jimm's Steakhouse & Pub":["Jimm’s","STEAKHOUSE & PUB"],"Classic Rock Coffee":["CLASSIC ROCK","COFFEE CO. & KITCHEN"],
   "Rockwood Motor Court":["ROCKWOOD","MOTOR COURT"],"Rest Haven Court":["REST HAVEN","COURT"],
   "Black Sheep Burgers and Shakes":["BLACK SHEEP","BURGERS & SHAKES"],"Big Momma's Coffee & Espresso":["BIG MOMMA’S","COFFEE & ESPRESSO"],
   "Braum's":["BRAUM’S","ICE CREAM & DAIRY"],"Corwin Ford of Springfield":["CORWIN","FORD OF SPRINGFIELD"],
   "Mexican Villa's El Taco":["MEXICAN VILLA","EL TACO"],"Reliable Chevrolet":["RELIABLE","CHEVROLET"],
   "Askinosie Chocolate":["ASKINOSIE","CHOCOLATE"],"City Butcher and Barbecue":["CITY BUTCHER","AND BARBECUE"]
  }
  const flourishes={
    ...(typeof Chestnut!=='undefined'?Chestnut.signs:{}),
    ...(typeof SquareSE!=='undefined'?SquareSE.signs:{}),
    '312':['#bd1022','#ffd24b'],ENTER:['#bd1022','#ffecc9'],'PIZZA HOUSE':['#344450','#ffc255'],
    TAKHOMASAK:['#fcf2e8','#af000f'],'S T E A K   n   S H A K E':['#fffcf2','#1f2021'],
    ASKINOSIE:['#8b9390','#fff7e7'],GRIZZLY:['#aababe','#942d11'],'MEXICAN VILLA':['#99372c','#ffe091'],
    'COFFEE CO. & KITCHEN':['#a3151c','#fff'], 'FOOD & PHARMACY':['#d9c3a6','#be1421'],'RACE BROTHERS':['#f9f2df','#751419']
  }
  for(const [s,i] of [...feature,...extra.map(index)].entries()){
    const text=labels[i]||extra[i-labels.length],x=s%8*256,y=split+Math.floor(s/8)*tileH
    rect[i]=[x+2,y+2,252,tileH-4]
    q.save();q.translate(x,y);q.scale(1,tileH/56)
    const bg=profiles[i]?.[2]||flourishes[text][0],fg=profiles[i]?.[3]||flourishes[text][1]
    q.fillStyle=bg;q.fillRect(0,0,256,56)
    const write=(txt,X,Y,face,color,max=238)=>{
      q.font=face;q.fillStyle=color;q.fillText(txt,X,Y,max)
    }
    const hand=/^Andy|Krispy|Villa|Leong|Walgreen|Cashew|Jimm|Hy-Vee|Race Bro|Lindberg|Price Cutter|Chick-fil|Classic Rock|Pizza House|Braum/
    const font=hand.test(text)?'italic bold 42px Georgia,serif':'bold 40px DM,sans-serif'
    if((typeof Avenues!=='undefined'&&Avenues.paint(q,text,write,bg,fg))||(typeof SquareSE!=='undefined'&&SquareSE.paint?.(q,text,write,bg,fg))||shopPanel(q,text)){/* shared with the roadside mast */}
    else if(text==='Target'){
      const target=text==='Target'
      for(let r of [22,15,8]){
       q.beginPath();q.arc(32,28,r,0,PI*2);q.fillStyle=r===15?bg:fg
       if(target)q.fill()
      }
      if(!target)for(let j=0;j<6;j++){
        q.save();q.translate(32,28);q.rotate(j*PI/3);q.fillStyle='#ffbe38';q.fillRect(-2.8,-23,5.6,15);q.restore()
      }
      write(target?'TARGET':text,151,30,'bold 43px DM,sans-serif',fg,182)
    }else if(text==="Steak 'n Shake"){
      for(let j=0;j<4;j++)for(const k of [-1,1]){
        q.fillStyle='#222';q.fillRect(128+29*k-(k<0?78-j*11:0),13+j*8,78-j*11,5)
      }
      q.fillStyle='#cd1720';q.beginPath();q.arc(128,28,26,0,PI*2);q.fill()
      write('STEAK',128,18,'18px Anton','#fff',38);write('n SHAKE',128,37,'17px Anton','#fff',40)
    }else if(text==='Krispy Kreme'){
      q.fillStyle='#066341';q.fillRect(0,38,256,18)
      write(text,128,21,'italic bold 38px Georgia',fg)
      write('D O U G H N U T S',128,46,'bold 13px DM','#fff')
    }else if(text==='Grizzly Industrial'){
      q.fillStyle='#416454';q.fillRect(0,0,256,56)
      q.fillStyle='#b6c7c2';q.beginPath();q.ellipse(128,28,122,26,0,0,2*PI);q.fill()
      write('Grizzly',128,24,'italic bold 35px Georgia','#a02711',185)
      write('INDUSTRIAL',128,44,'bold 13px DM','#243038')
    }else if(second[text]){
      const [top,sub]=second[text]
      write(top,128,21,hand.test(text)?'italic bold 34px Georgia':'bold 33px DM',fg)
      write(sub,128,44,'bold 15px DM',text.startsWith('Race')?'#2b2319':text.startsWith('Braum')?'#ce3052':fg)
    }else{
      if(/^(Lindberg|Pizza House|PIZZA HOUSE|Rockwood|Cashew|Rest Haven)/.test(text)){
       q.shadowBlur=6;q.shadowColor='#fa601d'
      }
      write(hand.test(text)||/McDonald|Dunkin|Casey|Arby|Culver|Hardee|Relics/.test(text)?text:text.toUpperCase(),128,29,font,fg)
    }
    q.restore()
  }
 })
 words.anisotropy=4
 const wordMaterial=new T.MeshBasicMaterial({map:words,side:T.FrontSide})
 function face(id,x,z,y,A,w,h){
   const b=batch(x,z),target=b.signs||(b.signs={v:[],n:[],c:[],u:[],i:[]})
   const [a,t,W,H]=rect[id],u=a/2048,v=1-(t+H)/2048,X=w*cos(A)*.5,Z=w*sin(A)*.5
   const m=y-h*.5,n=y+h*.5,s=target.v.length/3
   target.v.push(x-X,m,z-Z,x+X,m,z+Z,x+X,n,z+Z,x-X,n,z-Z)
   for(let j=0;j<4;j++){target.n.push(-sin(A),0,cos(A));target.c.push(1,1,1)}
   target.u.push(u,v,u+W/2048,v,u+W/2048,v+H/2048,u,v+H/2048)
   target.i.push(s,s+1,s+2,s,s+2,s+3)
 }

 const siding=districtSides.map((c,i)=>tile(q=>{
   ink(c,0,0,256,256)
   for(let j=0;j<256;j+=13){ink('#121e2c31',0,j,256,2);ink('#fff8dc38',0,j+2,256,1)}
   for(let x of [36,158]){
    if(i%2){ink('#303c45',x-20,54,14,132);ink('#303c45',x+67,54,14,132)}
    ink('#2c272859',x-6,50,84,147);ink('#fffbea',x-6,46,75,139);glass(q,x,52,63,126)
    ink('#fcf6e5',x+30,52,3,128);ink('#fff7e8',x,110,63,5)
    ink('#fff7e8',x-10,180,81,8);ink('#41392c4f',x-10,188,81,5)
   }
 }))
 const mill=tile(q=>{
  ink('#c4bdb2',0,0,256,256)
  for(let a=1;a<256;a+=6){ink('#00000038',a,0,1,256);ink('#ffffff50',a+2,0,1,256)}
  ink('#534a41',0,35,256,44);ink('#7197a6',0,37,256,38)
  for(let i=0;i<256;i+=25)ink('#414044',i,37,3,39)
  ink('#8c847b',0,204,256,52);ink('#7e574a',0,9,256,9)
 })
 const hospital=tile(q=>{
  ink('#984d3a',0,0,256,256)
  for(let a=0;a<256;a+=8)ink('#682d243b',0,a,256,2)
  for(let x of [20,106,192]){
   ink('#ece2c7',x-4,35,52,177);glass(q,x,40,44,164)
   for(let k=1;k<6;k++)ink('#ebe7d8',x,40+k*27,44,2)
   ink('#ebe7d8',x+20,40,3,164);ink('#dacaa9',x-6,209,57,9)
  }
  ink('#d1b894',0,243,256,8)
 })
 const rollup=tile(q=>{
  ink('#58585b',0,0,256,256);ink('#d2cfc5',9,8,238,248)
  for(let y=18;y<256;y+=24)ink('#8b877e',9,y,238,3)
  for(let i=0;i<4;i++){ink('#313d4c',19+i*56,71,48,27);ink('#667b86',23+i*56,73,41,8)}
 })
 // Service-door frames, safety glass, rubber bumper and corner reflectors.
 const dock=tile(q=>{
   ink('#262c32',0,0,256,256)
   for(let x of [4,236]){
     ink('#4c5151',x,6,16,247)
     for(let y=172;y<245;y+=24)ink('#e5ae42',x,y,16,11)
   }
   ink('#8b9394',23,14,210,234)
   for(let j=0;j<10;j++){
     const y=18+22*j
     ink(j===3?'#344753':'#c7c8c4',25,y,206,19)
     ink('#eceee6',25,y,206,2)
     for(let k=0;k<4;k++)ink('#828b8b',31+k*62,y+14,7,6)
   }
   for(let x=32;x<211;x+=50){
     ink('#182931',x,85,42,17)
     ink('#748e99',x+2,87,38,6)
   }
   ink('#1f2426',22,239,212,10)
 })
 const panes=[smallShop,shopB,shop,cornerGlass]
 function pylon([x,z,deg,ids]){
  ids=ids.filter(id=>occupied(id,x,z))
  if(!ids.length||onLot(x,z,4))return
  const directory=ids[0]>=BLOCKS.labels.length
  if(directory)ids=ids.slice(0,5)
  const a=deg*PI/180,j=ids[0],w=Math.min(6.7,Math.max(3.7,labels[j].length*.43)),h=7.06+ids.length*.83
  const u=cos(a),v=sin(a)
  if(directory){
   for(const t of [-.459,.459]){
     const U=x+t*w*u,Z=z+t*w*v
     box(U,h*.5,Z,.47,h+.34,.73,'#8e6754',a)
     box(U,1.32,Z,.652,2.64,.94,'#b18a70',a)
     box(U,2.71,Z,.764,.163,1.04,cream,a)
     box(U,h+.29,Z,.651,.243,.917,stone,a)
   }
   box(x,.63,z,w,1.26,.77,'#957061',a)
   box(x,1.3,z,w+.19,.125,.93,cream,a)
   stats.directories=(stats.directories||0)+1
  }else box(x,h*.48,z,.32,h,.32,iron)
  box(x,.32,z,.92,.66,.74,stone,a)
  box(x,h+.16,z,w+.37,.21,.75,cream,a)
  let y=h
  for(let i of ids){
    const d=i===j?1.54:1.14
    y-=d*.5
    box(x,y,z,w+.17,d+.057,.48,colors[i],a)
    for(let k of [-1,1])face(i,x-k*v*.26,z+k*u*.26,y,a+(k<0?PI:0),w,d-.04)
    y-=d*.5+.08
  }
  box(x,y,z,w+.26,.11,.58,iron,a)
  if(labels[j]==="Andy's Frozen Custard"){
    // Waffle cone, collar and illuminated spiral crown.
    shape(x,h+1.55,z,cone,1.14,2.86,1.14,'#e5a33d',PI)
    for(let k=0;k<5;k++){
      let r=1.24-k*.191
      shape(x+k*.039,h+2.97+k*.405,z,ico,r,.61,r,'#fff2ce')
    }
    shape(x+.179,h+4.968,z,cone,.273,.715,.31,'#fff7de')
  }
  stats.poles++
 }
 // A local frame on the best street-facing wall. u runs along the lintel,
 // v is depth toward the curb. Keep every entrance tight on narrow sidewalks.
 const shopGlass=tile(q=>{
   ink('#243237',0,0,256,256)
   glass(q,4,3,248,246)
   for(let i=0;i<6;i++){
     ink('#12171660',4,115+22*i,248,9)
     for(let j=0;j<9;j++)ink(['#fad9978a','#76c4ce47','#fe916c65','#ffffff55'][(i+j*3)%4],8+j*28,106+i*22,22,7)
   }
   for(let i=0;i<3;i++){
     ink('#ffefaf78',22+i*75,28,58,4);ink('#fff7c6',22+i*75,29,58,2)
   }
   // Layered shelf ends, stock and reflections behind the structural mullions.
   for(let j=0;j<5;j++)for(let col=0;col<17;col++){
     const h=6+(j*11+col*3)%9
     ink(['#efbe6a94','#dad0bf93','#287c9380','#c448317d'][(j*13+col*7)%4],7+col*14,136+j*20-h,12,h)
   }
   for(let x of [12,123,143]){
     q.fillStyle='#dcf1ff24';q.beginPath();q.moveTo(x,0);q.lineTo(x+12,0)
     q.lineTo(x+99,238);q.lineTo(x+87,238);q.fill()
   }
   for(let i=1;i<4;i++)ink('#2b3238',64*i,0,4,256)
   ink('#202932',0,48,256,5)
   ink('#daeaff24',4,55,242,42)
   ink('#27232195',0,214,256,42)
   ink('#777574',0,250,256,6)
 })
 // Glass, reflections and warm pendant pools along the main dining window.
 const dinnerWindow=tile(q=>{
   const dusk=q.createLinearGradient(0,0,0,256)
   dusk.addColorStop(0,'#294855');dusk.addColorStop(.44,'#526c73');dusk.addColorStop(.53,'#24323a');dusk.addColorStop(1,'#4b3329')
   q.fillStyle=dusk;q.fillRect(0,0,256,256)
   for(let j=0;j<3;j++){
     let x=44+84*j
     const light=q.createRadialGradient(x,80,2,x,80,54)
     light.addColorStop(0,'#ffdda8be');light.addColorStop(1,'#eda36000')
     q.fillStyle=light;q.fillRect(x-52,32,104,104)
     ink('#292826',x-1,0,2,63)
     ink('#ffcf8e',x-12,63,24,9);ink('#ffebba',x-9,72,18,6)
     // Place settings and a small vase catch the light from the pendants.
     ink('#e6bc8f',x-16,170,14,3);ink('#e6bc8f',x+8,170,11,3)
     ink('#d7dace',x,162,5,11);ink('#618556',x+1,151,2,11)
     ink('#d4854b',x-2,150,7,5)
     ink('#160e0d',x-2,175,4,77);ink('#d3a976',x-28,173,56,5)
     for(let u of [-1,1]){
       ink('#602d22',x+u*34-4,151,8,67);ink('#874336',x+u*24-12,195,24,8)
       ink('#312a28',x+u*24-8,202,4,44)
     }
   }
   for(let j=0;j<3;j++){
     const x=14+76*j
     q.fillStyle='#d2eff817';q.beginPath();q.moveTo(x,0);q.lineTo(x+23,0);q.lineTo(x+82,241);q.lineTo(x+58,241);q.fill()
     ink('#242527',83*j,0,5,256)
   }
   ink('#252528',0,36,256,6);ink('#282a2b',0,232,256,24)
 })
 const masonry=tile(q=>{
   ink('#cec0ad',0,0,256,256)
   for(let j=0;j<32;j++)for(let i=-1;i<12;i++){
     const x=i*24+(j%2)*12
     ink(['#f6eae2','#ebe2de','#eee8e0','#fcf7ef'][(j*13+i*3+(j*i)%5+20)%4],x,j*8+1,23,7)
     ink('#6654412d',x,j*8+7,23,1)
   }
 })
 function decorate({x,z,U,Z,L,h,R,dx,dz,f,free,scheme,ids,primary:n,hash,plaza}){
   const [wall,trim,bg,fg]=scheme,glass='#273640',dark='#322c29',cap='#efe7d3'
   const strip=plaza!==undefined&&L>=12
   const span=Math.min(L-.21,strip?122:48),m=span/2
   const street=z< -2080&&z> -2420&&Math.abs(x)<610
   const depth=free(0,2.3,1)&&!street?2.48:free(0,1.02,.7)?1.25:.62
   const y=Math.min(3.37,h*.648)
   const label=(id,u,Y,v,w,t,c=bg)=>{
     f(u,Y,v,w+.088,t+.095,.171,c)
     face(id,U+u*dx-(v+.093)*dz,Z+u*dz+(v+.093)*dx,Y,R,w,t)
   }
   function rafter(a,Y,b,B,v,t,c,D=.33){
     const X=(a+b)/2
     // Orient a narrow, inclined beam on this wall using a rotated quad.
     const len=Math.hypot(a-b,Y-B),p=(B-Y)*.5*t/len,k=(a-b)*.5*t/len
     const coord=(u,y,v)=>[U+u*dx-v*dz,y,Z+u*dz+v*dx]
     const F=(u,y)=>coord(u,y,v+D/2),G=(u,y)=>coord(u,y,v-D/2)
     const batchHere=batch(U,Z)
     quad(batchHere,[...F(a+p,Y+k),...F(b+p,B+k),...F(b-p,B-k),...F(a-p,Y-k)],[-dz,0,dx],c)
     quad(batchHere,[...F(a-p,Y-k),...F(b-p,B-k),...G(b-p,B-k),...G(a-p,Y-k)],[0,1,0],c)
     quad(batchHere,[...G(a+p,Y+k),...G(b+p,B+k),...F(b+p,B+k),...F(a+p,Y+k)],[0,-1,0],dark)
   }
   function peak(u,w,base,top,v,c,edge){
     const r=w*.5,V=(a,y)=>[U+a*dx-v*dz,y,Z+a*dz+v*dx]
     quad(batch(U,Z),[...V(u-r,base),...V(u+r,base),...V(u,top),...V(u,top)],[-dz,0,dx],c)
     rafter(u-r-.18,base-.06,u,top+.15,v+.12,.28,edge,v+.37)
     rafter(u,top+.15,u+r+.18,base-.06,v+.12,.28,edge,v+.37)
   }
   function bay(u,w,header,col,offset=.102,base=.318){
     f(u,header*.5,offset-.033,w,header,.158,col)
     f(u,(header+base)*.5,offset+.061,w-.19,header-base-.147,.07,'#fdfdfa',dining?dinnerWindow:shopGlass)
     f(u,.19,offset+.03,w,.38,.25,col)
     f(u,header-.15,offset+.083,w,.15,.249,col)
   }
   function sconce(u,Y,v){
     f(u,Y,v,.26,.64,.24,iron)
     f(u,Y,v+.123,.193,.42,.127,'#ffe4a6')
     f(u,Y+.322,v+.033,.39,.092,.39,shade)
   }
   function doors(u,W,col,dual=true){
     const ht=Math.min(2.87,y-.137)
     for(let j of dual?[-1,1]:[0]){
       const width=dual?W*.5:W,a=u+j*W*.25
       f(a,ht*.5,.263,width-.031,ht,.172,col)
       f(a,ht*.562,.366,width-.176,ht*.724,.059,'#304650')
       f(a-j*width*.323,1.164,.426,.045,.63,.057,'#f6dc9a')
       f(a,.201,.371,width-.2,.208,.052,iron)
     }
   }
   function posts(u,v,w,ht,col,r=.193){
     for(let j of [-1,1]){
       f(u+j*w/2,ht*.5,v,r,ht,r,col)
       f(u+j*w/2,.251,v,r+.135,.5,r+.13,stone)
     }
   }
   function roof(u,w,Y,d,c,thick=.24){
     f(u,Y,d*.5,w,thick,d,c)
     f(u,Y-thick*.5-.051,d-.064,w,.1,.139,shade)
     if(d>1.1){
       // Close the soffit. Ordinary city wall boxes omit their undersides.
       const v=(x,z,drop=0)=>[U+dx*x-dz*z,Y-thick*.5-.01-drop,Z+dz*x+dx*z]
       const l=u-w/2,r=u+w/2,b=batch(U,Z)
       quad(b,[...v(l,0),...v(r,0),...v(r,d),...v(l,d)],[0,-1,0],'#a89c8b')
       for(let j=-w/2+2;j<w/2;j+=4.2){
         const a=u+j
         quad(b,[...v(a-.59,d*.53,.023),...v(a+.59,d*.53,.023),...v(a+.59,d*.66,.023),...v(a-.59,d*.66,.023)],[0,-1,0],'#fff1cb')
       }
     }
   }
   const dining=ids.length===1&&BLOCKS.dining.has(ids[0])
   if(strip&&!street&&(ids.length>1||!profiles[ids[0]])){
     // The placement of shop bays within a shared footprint is illustrative.
     // Unidentified units have windows, never an invented tenant.
     const rows=Math.min(12,Math.max(2,ids.length,Math.round(span/11.4)))
     const W=span/rows,F=Math.min(3.42,h*.609),Y=Math.max(F+.944,Math.min(F+1.25,h-.6))
     const brick=['#a25e47','#7e4d40','#c29e81','#956153'][hash%4]
     const stone=['#d9c6a2','#dccdb8','#d1c2b4','#eddfc2'][hash%4]
     const D=depth>.9?depth:.52,T=plaza===-1?null:BLOCKS.labels.length+plaza
     const line=ids.length?ids:T?[T]:[]
     const show=new Map(line.map((i,k)=>[Math.floor(rows*(k+.5)/line.length),i]))
     f(0,F*.5,.054,span,F,.16,brick)
     f(0,Y,.067,span,Y-F+1.57,.25,stone)
     f(0,Y+.831,.294,span,.153,.6,brick)
     roof(0,span,F-.052,D,shade,.19)
     f(0,F-.07,D,span,.265,.109,cream)
     for(let k=0;k<rows;k++){
       const u=(k+.5)*W-m,id=show.get(k),color=colors[id]||trim
       const featured=id!==undefined&&W>6.5
       bay(u,W-.396,F-.166,glass,.169,.196)
       doors(u,Math.min(2.26,W*.39),iron,W>6)
       if(featured){
         for(let j of [-1,1])sconce(u+j*(W*.5-.69),F-.71,.407)
         const top=Y+(k%2?.064:.3)
         f(u,top,.32,W-.149,1.88,.63,brick)
         f(u,top+.973,.394,W+.061,.177,.852,stone)
         label(id,u,top,.771,W*.873,Math.min(1.446,W*.189),color)
       }else if(id!==undefined)label(id,u,Y,.44,W*.925,Math.min(1.22,W*.23),color)
       if((k+hash)%3===0&&D>1){
         for(let i=0;i<3;i++)f(u,F-.22-.091*i,D-.09+.134*i,W-.69,.127,.211,color)
       }
     }
     for(let k=0;k<=rows;k++){
       const u=k*W-m
       if(!free(u,D-.2,.54))continue
       f(u,F*.5,D-.22,.38,F,.396,brick)
       f(u,.508,D-.22,.582,1.016,.58,stone)
       f(u,1.061,D-.22,.62,.126,.625,cream)
       f(u,F-.335,D-.22,.64,.284,.646,stone)
     }
     stats.strips=(stats.strips||0)+1
     stats.bays=(stats.bays||0)+rows
     return
   }
   // Roadside courts have room doors, sills and shaded eaves rather than shop bays.
   if(n==='Rest Haven Court'){
     const count=Math.max(1,Math.round(span/5.8)),w=span/count
     roof(0,span,h-.43,Math.min(1.54,depth),trim,.28)
     for(let i=0;i<count;i++){
       const a=(i+.5)*w-m
       f(a,1.66,.079,w-.03,3.32,.16,wall,masonry)
       f(a-w*.28,1.21,.197,1.19,2.42,.13,cream)
       f(a-w*.28,1.16,.281,1.03,2.32,.105,'#6d3434')
       f(a-w*.28,1.68,.349,.67,.53,.06,'#93b4ba')
       f(a+w*.127,1.79,.21,w*.449,1.63,.161,cream)
       f(a+w*.127,1.79,.312,w*.408,1.45,.082,'#46707c')
       f(a+w*.127,1.79,.373,.102,1.52,.08,cream)
       f(a+w*.127,.981,.247,w*.48,.13,.413,stone)
       sconce(a-w*.082,2.26,.244)
     }
     const W=Math.min(9.9,span*.93)
     label(ids[0],0,h+.485,.62,W,1.721)
     for(const j of [-1,1])f(0,h+.485+j*.966,.64,W+.32,.123,.22,'#d62629')
     return
   }
   const row=Math.max(1,Math.round(span/6.44))
   const opening=Math.min(3.933,h*.69)
   for(let i=0;i<row;i++)bay((i+.5)*span/row-m,span/row-.046,opening,street?trim:glass)
   doors(0,Math.min(span*.55,2.83),glass)
   if(ids.length===1&&/^(Walmart|Neighborhood Market|ALDI|AutoZone|O’Reilly Auto Parts|Dollar General|Dollar Tree)$/.test(n)){
     const wm=n==='Walmart'||n==='Neighborhood Market',az=n==='AutoZone',or=n==='O’Reilly Auto Parts'
     const color=az?'#c92218':or?'#bf2133':n==='Dollar General'?'#2b2a26':trim
     const W=Math.min(span*.89,wm?24:or?13.1:14.5)
     const wide=Math.min(span,W+2.52),size=Math.min(wm?4.06:2.52,W*.239),Y=opening+.47+size*.5
     const top=Y+size*.5+.537
     f(0,opening+.218,.276,span,.584,.51,color)
     f(0,Y,.269,wide,size+.962,.71,wm||or?color:wc)
     f(0,top+.079,.29,wide+.051,.18,.799,metal)
     if(or||az){
       // Storefront glazing extends under the full red fascia on these branches.
       for(let j of [-1,1]){
         const width=(span-wide)*.5
         if(width>.1)f(j*(wide+width)*.5,Y,.224,width,size+.74,.48,color)
         for(let i=2.5;i<m-.52;i+=2.22)f(i*j,opening*.5,.244,.115,opening,.16,or?'#106044':iron)
         sconce(j*(wide*.5-.273),opening-.69,.815)
       }
     }
     if(az){
       for(const [i,c] of ['#ee6616','#ffab18'].entries())f(0,opening+.214+.131*i,.577,span,.121,.16,c)
       for(let i=-1;i<2;i++)rafter(-W*.48+i*.35,opening,-W*.42+i*.35,opening+.78,.717,.149,'#d3291c')
     }
     if(or||az)for(let a=1.2;a<m-.63;a+=.89)for(let j of [-1,1])if(a>wide*.5)f(j*a,(h+opening)*.5,.06,.079,Math.max(.2,h-opening),.23,cream)
     label(ids[0],0,Y,.83,W,size,or?color:bg)
     for(const j of [-1,1]){
       f(j*(wide*.5-.273),opening*.5,.382,.566,opening,.72,color)
       f(j*(wide*.5-.273),.39,.402,.641,.78,.79,stone)
     }
     if(wm||n==='ALDI'){
       roof(0,Math.min(wide,14),opening-.092,depth,trim,.31)
       if(wide>9){
         for(const j of [-1,1]){
          f(j*2.67,1.46,.343,2.46,2.92,.21,metal)
          f(j*2.67,1.674,.483,2.29,2.23,.105,'#8eaab4',shopGlass)
          f(j*2.67,1.12,.554,2.3,.19,.064,color)
         }
         f(0,3.014,.362,7.83,.277,.41,metal)
       }
       if(depth>1.06)for(let i=-4;i<=4;i++)if(i&&Math.abs(i)*1.47<wide*.5){
          f(1.47*i,.484,depth-.2,.149,.968,.149,'#ffbd16')
          f(1.47*i,.82,depth-.2,.158,.096,.158,cream)
       }
     }
     stats.retail=(stats.retail||0)+1
     return
   }
   if(street){
      // Commercial Street's work is at sidewalk height, with the old brick
      // second stories, painted storefront frames and inset show windows.
      const slices=ids.length,slot=span/slices
      for(let i=0;i<slices;i++){
       const u=(i+.5)*slot-m,id=ids[i],name=labels[id],W=slot-.12
       const pizza=name==='Pizza House',choc=name==='Askinosie Chocolate',pub=name==="Lindberg's Tavern"
       const frame=choc?'#838f90':pizza?'#41607b':pub?'#4c2922':profiles[id]?.[1]||trim
       const sill=choc?h:Math.min(h,4.84)
       f(u,h*.5,.191,W,h,.166,choc?'#b7bab1':wall,masonry)
       bay(u,W*.929,sill-.21,frame,.35,.57)
       for(let j of [-1,1]){
         f(u+j*W*.476,sill*.5,.393,.424,sill,.39,'#884530',masonry)
         f(u+j*W*.476,.357,.446,.594,.643,.514,cream)
       }
       if(!choc&&h>6.1){
        const count=pub?3:Math.max(3,Math.floor(W/3.14)),winH=(h-sill)*.622
        for(let j=0;j<count;j++){
         const a=u+((j+.5)/count-.5)*W*.92,y=sill+(h-sill)*.448
         f(a,y,.34,W*.588/count,winH,.19,pub?'#803927':'#ede0c8')
         f(a,y,.447,W*.498/count,winH-.31,.079,'#314254')
         f(a,y,.492,W*.498/count,.095,.08,cap)
         f(a,y-winH*.5,.407,W*.66/count,.187,.29,cream)
         if(pub)for(let j=-2;j<=2;j++)f(a+j*.337,y+winH*.5+.1-j*j*.05,.458,.37,.23,.139,'#7e3e2f')
        }
       }
       for(let j of [0,1,2])f(u,h-j*.166,.376,W+.16,.133,.682-j*.13,j===1?dark:frame)
       f(u,sill-.003,.438,W+.09,.165,.568,frame)
       f(u,sill-.216,.448,W,.144,.373,cream)
       for(let k=-W*.46;k<W*.47;k+=.636)f(u+k,h-.529,.39,.28,.285,.319,cream)
       const tint=choc?'#cf6630':frame
       for(let j of [-1,1]){
         f(u+j*.684,1.572,.583,1.333,3.141,.178,tint)
         f(u+j*.681,1.935,.687,1.112,2.038,.067,'#303841')
         f(u+j*.167,1.366,.786,.059,.69,.056,cream)
       }
       if(pizza){
        roof(u,2.985,3.523,1.265,'#b21d29')
        label(index('312'),u,3.45,1.267,2.89,.802,'#c32334')
        for(let j of [-1,1])label(index('PIZZA HOUSE'),u+j*W*.267,2.74,.593,W*.26,.823,frame)
       }else if(choc){
        label(index('ASKINOSIE'),u,4.262,.812,Math.min(W*.41,8),1.253,frame)
       }else label(id,u,3.641,.734,W*.78,1.04,frame)
      }
      return
   }
   const grizzly=n==='Grizzly Industrial',relics=n==='Relics Antique Mall',jimm=n.startsWith('Jimm'),leong=n.startsWith('Leong')
   const bakery=n==='Krispy Kreme',diner=n==="Steak 'n Shake",custard=n.startsWith('Andy'),classic=n==='Classic Rock Coffee'
   if(grizzly||relics||jimm||leong||n==='Rockwood Motor Court'){
     const w=Math.min(span*.84,grizzly?17:relics?10.2:jimm?10:14.3),Y=grizzly?8.1:Math.max(4,h*.86)
     const Z=Y+(grizzly||relics?4.309:2.61),c=grizzly?'#bec8bd':relics?'#dcb892':wall
     for(let i of [-1,1]){
       f(i*(m+w/2)/2,y+.521,.65,m-w/2,1.275,1.28,trim)
       f(i*(m+w/2)/2,y+1.212,.59,m-w/2,.168,1.26,cream)
     }
     if(jimm)for(let k of [-.62,.71]){
       f(k*m,(h+2.267)*.5,.311,1.615,h+2.267,1.752,'#c8aa7c',masonry)
       for(let j of [-.47,.47])f(k*m+j,h+2.683,.38,.22,1.2,.32,dark)
       f(k*m,h+3.26,.38,1.68,.182,.924,iron)
     }
     const D=depth-.14
     if(grizzly||jimm){
       bay(0,w*.932,Y+.1,glass,.198,.17)
       for(let k=-2;k<=2;k++)f(w*.153*k,Y*.5,.33,.167,Y,.205,metal)
       f(0,Y*.536,.376,w,.146,.16,metal)
       doors(0,4.01,'#939797')
     }else{
       f(0,Y*.5,.312,w,Y,.568,c,masonry)
       bay(0,w*.63,Y*.668,glass,.654)
       f(0,1.441,.96,2.796,2.88,.22,dark)
       for(let j of [-.64,.64])f(j,1.704,1.151,1.137,2.05,.173,'#34465a')
     }
     const lodge=n==='Rockwood Motor Court'
     if(lodge){
       for(let j of [-1,1]){
         f(j*.64,1.343,1.28,1.199,2.67,.128,'#196149')
         f(j*.64,1.743,1.366,.83,1.032,.09,'#80a1ab')
         f(j*.139,1.097,1.428,.065,.29,.084,'#dad09a')
         sconce(j*1.94,2.11,1.14)
         rafter(0,Z,j*w*.5,Y,D-1.98,.36,'#96362b',4.14)
         rafter(0,Z+.094,j*w*.5,Y+.094,D+.265,.102,'#fd5145',.092)
       }
     }
     if(leong||grizzly){
       for(const j of [-1,1]){
         const W=m-w*.5
         if(W>.72)for(let k=0;k<6;k++)f(j*(m+w*.5)*.5,y+1.45-k*.076,.191+k*.178,W,.118,.25,leong?'#96362c':'#1e5f48')
       }
     }
     peak(0,w,Y-.046,Z,D,c,trim)
     for(let j of [-1,1]){
       const r=grizzly?.258:.642
       f(j*(w*.47-r*.5),Y*.5,D-.13,r,Y+.055,r,grizzly?'#a6b8b7':c)
       if(grizzly)f(j*w*.38,Y*.49,D,.158,Y,.158,metal)
       if(relics){
         f(j*w*.375,3.97,1.19,.64,.852,.454,iron)
         f(j*w*.375,3.94,1.34,.492,.517,.245,'#ffe8a8')
       }
     }
     label(ids[0],0,Y+(Z-Y)*.093,D+.22,w*(grizzly?.74:.719),grizzly?2.785:1.68)
     return
   }
   if(custard||diner||n.startsWith('Mexican Villa')){
     const W=span+.473,d=depth+.215,H=Math.max(3.19,y+.323)
     roof(0,W,H,d,custard?'#f5f0d3':wall,.35)
     if(custard){
       for(let [k,c] of ['#18548d','#fffecf','#db233b'].entries())f(0,H-.141+.141*k,d,W,.098,.119,c)
       posts(0,d-.289,W*.896,H,'#dad6ce',.208)
       f(0,.965,.497,W*.83,.16,.96,metal)
       for(let j of [-1,1])f(W*.279*j,2.527,.261,1.383,.748,.132,'#fff8c1')
       label(ids[0],0,H+.894,.583,Math.min(W*.68,8.56),1.743)
       return
     }
     const a=Math.ceil(W/.326),stripe=W/a
     for(let k=0;k<a;k++){
      const color=k%2?'#cf2e2d':cream
      f((k+.5)*stripe-W*.5,H-.213,d,stripe+.008,.627,.148,color)
      f((k+.5)*stripe-W*.5,H-.553,d,stripe*.75,.106,.125,color)
     }
     if(diner){
      label(index('TAKHOMASAK'),0,H-.217,d+.11,W*.41,.704,cream)
      f(0,H+.221,d,W,.162,.206,trim)
      const logo=x===1399?index('S T E A K   n   S H A K E'):ids[0]
      label(logo,0,H+1.168,.419,W*.73,1.746,cream)
      posts(0,.21,W*.724,H,metal)
     }else{
      posts(0,d-.31,W*.931,H,'#e6b958')
      label(ids[0],0,H+.881,.746,W*.73,1.764,trim)
     }
     return
   }
   if(classic||n.startsWith('Race Brothers')||n==='Cashew Station'||n==='Price Cutter'||n==='Hy-Vee'||n==='Food 4 Less'){
     const w=Math.min(span*.841,classic?13:n==='Price Cutter'?22:18.85)
     if(classic||n==='Price Cutter'){
      // Stepped curved eave and distinct deep display bays.
      for(let k=-9;k<=9;k++){
       const v=(.52+.48*Math.sqrt(1-(k/9.56)**2))*depth
       f(k*span/19,y+.249,v*.5,span/19+.011,.46,v,trim)
       f(k*span/19,y+.514-.28*(k/9)**2,v,span/19+.012,.151,.083,classic?iron:'#da322f')
      }
     }else{
      roof(0,span+.06,y+.15,depth,n==='Cashew Station'?wall:trim,n==='Cashew Station'?.872:.379)
     }
     if(n==='Cashew Station')doors(0,1.318,'#9d232d',false)
     if(n.startsWith('Race')||n==='Food 4 Less')f(0,h+.116,.21,w*.66,1.908,.267,bg)
     if(n==='Food 4 Less')for(const y of [h-.26,h-.68])f(0,y,.25,span,.184,.411,'#ffd13e')
     if(n==='Hy-Vee'){
       f(0,y+.774,.277,span,1.091,.38,'#28434c')
       for(let u=-m+.61;u<m;u+=2.35)f(u,y+.774,.481,.118,1.114,.11,metal)
       for(let j of [-1,1]){
        f(j*w*.61,h*.508,.36,1.88,h+.21,1.151,'#a56441',masonry)
        f(j*w*.61,h+.272,.322,2.23,.366,1.373,cream)
       }
     }
     posts(0,depth-.31,span*.893,y,classic?stone:trim,classic?.63:.213)
     label(ids[0],0,Math.max(y+1.734,h*.798),.978,w,Math.min(w*.249,2.51))
     return
   }
   const J=ids.length,slot=span/J
   for(let j=0;j<J;j++){
     const i=ids[j],a=profiles[i],u=(j+.5)*slot-m
     const top=Math.max(y+.72,h-.79)
     const base=a?.[1]||colors[i],width=Math.min(.88*slot,18)
     if(BLOCKS.dining.has(i)&&slot>3){
       const W=slot-.22,D=Math.min(depth,.26+W*.15),overhang=D*.88
       if(J>1)bay(u,W*.946,y-.061,iron,.22,.32)
       doors(u,Math.min(2.18,slot*.42),base,slot>5.5)
       const striped=/Cafe|Pizza|Bistro|Italian|Grill|Taco|Mexic|Inn|Bambino/i.test(labels[i])
       for(let k=0;k<5;k++)f(u,y+.327-k*.097,overhang*(k+.5)/5,W,.151,overhang*.21,base)
       f(u,y-.195,overhang,W,.271,.123,base)
       f(u,y-.32,overhang,W,.061,.146,cream)
       if(striped){
        const count=Math.min(22,Math.floor(W/.68))
        for(let k=0;k<count;k++)f(u+((k+.5)/count-.5)*W,y-.156,overhang+.064,W/(count*2),.22,.024,cream)
       }
       if(slot>9&&depth>1.9&&free(u+W*.32,1.35,1)&&free(u-W*.32,1.35,1)){
         for(let j of [-1,1]){
           const t=u+j*W*.32
           f(t,.34,.98,1.924,.647,.664,'#895640')
           f(t,.64,.98,2.135,.144,.737,'#be8e67')
           for(let m=-2;m<=2;m++){
             const v=t+.36*m
             shape(U+dx*v-dz*.95,.887,Z+dz*v+dx*.95,ico,.337,.317+.04*(m%2),.324,m%2?'#557837':'#79914d')
           }
         }
       }
     }else if(a){
       const arch=/Target|Ford|Chevrolet|Hobby Lobby|Walmart|Walgreen|O.Reilly|AutoZone/.test(labels[i])
       f(u,top,.209,arch?width+.63:slot-.09,arch?2.69:1.413,.539,base)
       if(arch)for(let k of [-1,1])f(u+k*(width*.5+.18),top*.5,.215,.497,top+1.74,.685,base)
       roof(u,slot-.152,y+.066,depth*.639,base,.281)
       f(u,y-.125,depth*.63,slot-.163,.088,.092,cream)
       if(bakery||n.startsWith('Braum'))f(u,y+.24,.62,slot-.1,.082,1.09,cream)
     }
     label(i,u,top,.58,width,Math.min(width*.273,2.056,h*.357),colors[i])
   }
 }

 // These are illustrative residential fixtures. The separate mapped hydrants,
 // postal collection boxes, bus stops and distribution poles take precedence.
 const reservations=new Map(),placed=new WeakMap()
 const key=(x,z)=>Math.floor(x/16)*2048+Math.floor(z/16)
 function reserve(x,z,r){
   const k=key(x,z)
   if(!reservations.has(k))reservations.set(k,[])
   reservations.get(k).push([x,z,r])
 }
 if(typeof CURB!=='undefined'){
   for(const [kind,r] of [['mail',3],['bus',5],['hydrant',12],['drain',1.4]])
     for(const [x,z] of CURB[kind])reserve(x,z,r)
   for(const line of [...CURB.lines,...CURB.arterials])for(const [x,z] of line)reserve(x,z,1.48)
 }
 function residentialSpot(home,U,Z,dx,dz,L,hash){
   // Resolve from the left of the entrance, opposite any garage apron.
   // Cast toward the street along the actual wall normal, then orient the
   // mail door or pumper coupling to the road, even on oblique lots.
   if(L<6.2||L>32||hash%5===2)return null
   const offset=Math.min(5.2,L*.354),X=U-offset*dx,Y=Z-offset*dz
   let nearest=18,road,faceX,faceZ
   Streets.nearby(X,Y,54,k=>{
     for(const t of k.roads){
       const e=t.e
       if(e.cls>4||e.wide||e.bridge||e.one||e.circle||t.h>.05)continue
       const dot=dx*t.dx+dz*t.dz
       if(Math.abs(dot)<.92)continue
       const sign=Math.sign(dot),nx=-t.dz*sign,nz=t.dx*sign
       const dist=((t.x-X)*nx+(t.z-Y)*nz-e.half-.73)/Math.abs(dot)
       if(dist<3.9||dist>=nearest)continue
       const along=(X-dz*dist-t.x)*t.dx+(Y+dx*dist-t.z)*t.dz
       if(Math.abs(along)>t.len*.5-.4)continue
       if(t.a?.arms.length>2&&along+t.len*.5<7||t.b?.arms.length>2&&t.len*.5-along<7)continue
       nearest=dist;road=t;faceX=nx;faceZ=nz
     }
   })
   if(!road)return null
   const x=X-dz*nearest,z=Y+dx*nearest,k=key(x,z),hydrant=hash%11===0
   if(!clearRoad(x,z,.54)||isParked(x,z,4.6))return null
   for(let i=k-2048;i<=k+2048;i+=2048)for(let j=i-1;j<=i+1;j++){
     const list=reservations.get(j)
     if(list)for(const [u,v,r] of list)if((x-u)**2+(z-v)**2<r*r)return null
   }
   // Also protect other parcels' modeled doors and drive cuts, and leave
   // the entire corner clear of crossing traffic rather than just a pole.
   let blocked=false
   Streets.nearby(x,z,42,cell=>{
     if(blocked)return
     for(const j of cell.jct)if((x-j.x)**2+(z-j.z)**2<100){blocked=true;return}
     for(const t of cell.roads)if(t.e!==road.e&&Math.abs(t.dx*road.dx+t.dz*road.dz)<.87){
       const a=x-t.x,b=z-t.z
       if(Math.abs(a*t.dx+b*t.dz)<t.len*.5+3&&Math.abs(a*t.dz-b*t.dx)<t.e.half+2.6){blocked=true;return}
     }
     for(const b of cell.buildings){
       if(b===home)continue
       const X=x-b[0],Z=z-b[1],w=b[2],d=b[3]
       if(Math.abs(X)+Math.abs(Z)>w+d+28)continue
       const angle=b[4]*PI/180,c=cos(angle),s=sin(angle),u=X*c+Z*s,v=Z*c-X*s
       if(Math.abs(u)<w*.5+1.3&&v> -d*.5-1.1&&v<d*.5+15){blocked=true;return}
     }
   })
   if(blocked)return null
   reserve(x,z,hydrant?9:2.38)
   const kind=hydrant?'residentialHydrants':'residentialMailboxes'
   stats[kind]=(stats[kind]||0)+1
   return {x,z,nx:faceX,nz:faceZ,hydrant}
 }
 const drum=new T.CylinderGeometry(1,1,1,8),mailColors=['#324555','#f5eee2','#475e52','#243036','#7c463a']
 function streetFixture(home,U,Z,dx,dz,L,hash){
   if(!placed.has(home))placed.set(home,residentialSpot(home,U,Z,dx,dz,L,hash))
   const spot=placed.get(home)
   if(!spot)return
   const {x,z,nx,nz,hydrant}=spot,a=Math.atan2(-nx,nz)
   const part=(u,y,v,w,h,d,c)=>box(x+nz*u+nx*v,y,z-nx*u+nz*v,w,h,d,c,a)
   const steel='#434d51'
   if(hydrant){
     const body=hash%3?'#e6a322':'#cc472f'
     post(x,.075,z,.182,.155,steel)
     post(x,.454,z,.131,.663,body)
     post(x,.716,z,.17,.056,'#f2bd41')
     shape(x,.823,z,cone,.157,.162,.157,body)
     part(0,.938,0,.088,.082,.091,iron)
     for(let j of [-1,1]){
       part(j*.15,.526,0,.133,.141,.151,body)
       part(j*.226,.526,0,.044,.087,.095,steel)
     }
     shape(x+.154*nx,.417,z+.154*nz,drum,.107,.196,.107,iron,PI/2,a,0)
     part(0,.417,.268,.081,.091,.052,steel)
   }else{
     const c=mailColors[(hash>>3)%mailColors.length],wood=hash%2?'#8f613c':'#ece3cc'
     part(0,.509,-.141,.111,1.028,.113,wood)
     part(0,1.003,.011,.174,.084,.573,wood)
     part(0,1.132,0,.247,.176,.493,c)
     // Folded arch, door seam, latch and a side-mounted outgoing flag.
     part(0,1.24,0,.205,.061,.49,c)
     part(0,1.281,0,.141,.032,.481,c)
     part(0,1.144,.252,.208,.162,.021,hash%4?iron:metal)
     part(0,1.25,.249,.072,.034,.074,metal)
     part(.132,1.148,.055,.031,.034,.219,'#cf3525')
     part(.132,1.188,.131,.033,.098,.074,'#db3824')
   }
 }
 function parcel([x,z,w,d,deg,lv,k,dm,P,ids=[]],distant=false){
   if(!distant)stats.buildings++
   // Leave the west freight track clear beside the loading dock.
   if(arguments[0]===BLOCKS.buildings[10926])P=P.slice(0,24).concat(P.slice(42))
   ids=ids.filter(i=>!CIVIC.hideLabels.includes(i)&&occupied(i,x,z)&&labels[i]!=='Relics Antique Mall Tea Room')
   const storeInfo=chain.get(arguments[0]),plaza=strips.get(arguments[0])
   if(plaza!==undefined)k=1
   if(arguments[0]===BLOCKS.buildings[612]||arguments[0]===BLOCKS.buildings[44947])ids=ids.filter(i=>storeAlias(labels[i])!=='Price Cutter')
   if(storeInfo){
     k=1
     const id=labels.indexOf(storeInfo)
     if(id>=0)ids=[id,...ids.filter(u=>storeAlias(labels[u])!==storeInfo)]
   }
   const primary=labels[ids[0]]||'',scheme=profiles[ids[0]]
   if(primary==="Lindberg's Tavern")deg=175
   if(primary==='Grizzly Industrial')deg=-44
   if(primary==="Andy's Frozen Custard"&&x===2711)deg=90
   const A=deg*PI/180,S=sin(A),C=cos(A),H=dm*.1
   const n=P.length/2,hash=(Math.abs(x*191+z*337)+13)>>>0
   const home=k===0,works=k===3,office=k===2,store=k===1,fuel=k===4,center=x< -2700&&x> -3070&&z>3290&&z<3650
   const wall=scheme?scheme[0]:center?'#954533':home?districtSides[hash%8]:works?SpringfieldFinishes.mill(hash):districtWalls[hash%9]
   const cap=center&&!home&&!works?'#5f6861':SpringfieldFinishes.deck(k,hash)
   const band=scheme?scheme[1]:ids.length?colors[ids[0]]:accent[hash%8]
   // Downtown masonry carries one strip of sash windows per storey.
   // The curtain-wall atlas cell contains eight floors, not one pane.
   const walnutBlock=(office||works)&&H<32&&Math.abs(x-70)<430&&Math.abs(z-85)<420
   const tile=walnutBlock?facades[[0,1,3,4,5,6,8,9][(hash^(hash>>>4))%8]]:home?(hash%5===0?facades[hash%10]:siding[hash%8]):works?mill:center?hospital:office&&H>14?grid:facades[hash%10]
   const pitch=home?Math.min(H*.31,Math.min(w,d)*.243,2.75):0,h=H-pitch
   const b=batch(x,z),points=[]
   let U=x,Z=z,L=0,R=A,best=-1
   if(fuel&&!distant){
    fuelStation({face,box,batch,quad},x,z,w,d,A,ids[0],H,primary)
    stats.forecourts=(stats.forecourts||0)+1
    return
   }
   for(let i=0;i<n;i++)points.push(new T.Vector2(x+P[2*i]*.1,z+P[2*i+1]*.1))
   for(let i=0;i<n;i++){
    const a=points[i],e=points[(i+1)%n],X=a.x,m=e.x-X,l=e.y-a.y,r=Math.hypot(m,l)
    if(r<.02)continue
    const dx=m/r,dz=l/r,tx=dz,tz=-dx,midX=X+m*.5,midZ=a.y+l*.5
    if(distant&&!walnutBlock){
      quad(b,[e.x,-.08,e.y,X,-.08,a.y,X,h,a.y,e.x,h,e.y],[tx,0,tz],wall,tile)
      continue
    }
    const score=storeInfo||plaza!==undefined?
      retailScore(r,tz*C-tx*S,(midZ-z)*C-(midX-x)*S,d):
      (primary==='Grizzly Industrial'&&tz>.44&&tx>.45?85:0)+(tz*C-tx*S)*Math.min(34,r)*(1+Math.min(.21,((midZ-z)*C-(midX-x)*S)/Math.max(1,d)*.28))
    if(score>best&&r>2.3){R=Math.atan2(-dz,-dx);U=midX;Z=midZ;L=r;best=score}
    const normal=[tx,0,tz]
    function wallFace(t,f,y,Y,col,tex=0){
     const ax=X+m*t,az=a.y+l*t,bx=X+m*f,bz=a.y+l*f
     quad(b,[bx,y,bz,ax,y,az,ax,Y,az,bx,Y,bz],normal,col,tex)
    }
    if(walnutBlock){
     const levels=Math.max(1,Math.round(h/3.92))
     const bays=Math.max(1,Math.round(r/8.7))
     const turn=Math.atan2(dz,dx),color=['#a5593c','#ad6a46','#c8865c','#894932','#cda576'][hash%5]
     if(r<3.4)wallFace(0,1,-.05,h,color)
     else for(let bay=0;bay<bays;bay++){
       const l=bay/bays,q=(bay+1)/bays
       for(let j=0;j<levels;j++){
         const shopfront=j===0&&r>7&&levels>1&&tz>-.2
         wallFace(l,q,j*h/levels,(j+1)*h/levels,'white',shopfront?(hash%2?shop:shopB):tile)
       }
       if(!distant&&levels>1){
         box(X+m*l+tx*.078,h*.5,a.y+(e.y-a.y)*l+tz*.078,.442,h,.4,color,turn)
       }
     }
     if(!distant&&r>3.4){
       box(midX+tx*.085,h-.33,midZ+tz*.085,r,.27,.5,'#e8d3ae',turn)
       if(levels>1)box(midX+tx*.14,h/levels,midZ+tz*.14,r,.32,.66,hash%3===0?'#374e4f':'#debb8e',turn)
     }
     continue
    }
    if(r<2){wallFace(0,1,-.05,h,wall);continue}
    // Green standing seam canopies return around both sides of the Grizzly showroom.
    if(primary==='Grizzly Industrial'&&r>14&&(tx>.94||tz>.94)){
      const rot=Math.atan2(dz,dx)
      for(let j=0;j<5;j++){
       const s=.34+j*.391
       box(midX+tx*s,6.59-j*.359,midZ+tz*s,r,.389,.51,band,rot)
      }
      for(let k=2;k<r;k+=5.3)box(X+dx*k+tx*1.24,5.986,a.y+dz*k+tz*1.24,1.662,.126,.831,cream,rot)
    }
    const rows=tile===grid?Math.max(1,Math.round(lv/8)):home?Math.min(lv,2):store||works?1:Math.min(lv,18)
    // Long articulated strips turn through several facades. Continue
    // the covered walk and storefront bays past the main named frontage.
    if(plaza!==undefined&&w>112&&r>23&&(tz*C-tx*S)>.87){
     const angle=Math.atan2(dz,dx),side=Math.max(2,Math.round(r/11.4))
     const top=Math.min(h*.61,3.42)
     box(midX+tx*.61,top+.072,midZ+tz*.61,r,.61,1.24,'#984e3e',angle)
     box(midX+tx*1.24,top+.21,midZ+tz*1.24,r,.136,.13,cream,angle)
     for(let i=0;i<side;i++){
       const x=X+m*i/side+tx*.95,z=a.y+l*i/side+tz*.95
       if(clearRoad(x,z,.46))box(x,top*.5,z,.36,top,.4,'#a77359',angle)
     }
    }
    const glazing=store&&r>4.1&&(tz*C-tx*S>.41||w<30||primary==='Grizzly Industrial'&&(tx>.5||tz>.5))
    const cols=Math.min(18,Math.max(1,Math.round(r/(tile===grid?22:home?7.5:office?9.2:12))))
    for(let j=0;j<rows;j++)for(let v=0;v<cols;v++){
      const u=v/cols,o=(v+1)/cols
      if(store){
       if(glazing){
         wallFace(u,o,0,h*.123,wall)
         wallFace(u,o,h*.123,Math.min(h*.68,4.78),wc,panes[(v+hash)%4])
         wallFace(u,o,Math.min(h*.68,4.78),h,wall)
       }else{
         wallFace(u,o,0,h,wall)
         if(r>17){
           const A=Math.atan2(dz,dx)
           box(X+m*u,h*.47,a.y+l*u,.28,h*.94,.36,cream,A)
           // Service-side doors and clerestories are below the coping,
           // flush with the wall and kept off the glazed shopfronts.
           const door=v===hash%cols&&h>3.65&&r/cols>6
           const width=Math.min(door?3.9:3.36,r/cols*.54)
           const a0=(u+o)*.5,b0=door?1.58:h*.67
           const front=door?rollup:rooftops.flutes
           const top=door?3.14:Math.min(1.18,h*.22)
           const xx=X+m*a0,zz=a.y+l*a0
           box(xx+tx*.081,b0,zz+tz*.081,width,top,.144,door?'#c6c9c8':'#b4bcb9',A,0,front)
           box(xx+tx*.139,b0+top*.5+.086,zz+tz*.139,width+.3,.17,.39,cream,A)
         }
       }
      }else wallFace(u,o,j*h/rows,(j+1)*h/rows,'white',tile)
    }
    if(!home&&r>3){
      wallFace(0,1,h,h+.22,cap)
      if(works||store)box(midX+tx*.047,h-.253,midZ+tz*.047,r+.035,.31,.201,works?'#606472':band,Math.atan2(dz,dx))
    }
   }
   // Triangulate each concave roof. Residential roofs meet at a centre ridge.
   const deck=roofFinish(A,works&&hash%3?'metal':'membrane')
   const addRoof=(u,v,q)=>quad(b,[u.x,H,u.y,v.x,H,v.y,q.x,H,q.y,q.x,H,q.y],[0,1,0],cap,deck)
   if(home){
     // Surveyed width follows the frontage. On a deep, narrow house
     // build the ridge lengthwise so the flashing and vents fit.
     const deep=d>w,span=Math.max(w,d)*.5-Math.min(w,d)*.334
     const ridge=residentialRoof(points,x,z,deep?-S:C,deep?C:S,span,h,H,(v,normal)=>quad(b,v,normal,cap,roofFinish(Math.atan2(normal[0],-normal[2]),"shingles")))
     if(ridge&&w*d>37){
       residentialHardware(box,masonry,points,ridge,h,H,hash,distant)
       // The departure and return views skim these hipped roofs. Fold a
       // metal cap over each hip and put the gutters just below the eaves.
       if(!distant&&n===4&&Math.hypot(x+410,z+2183)<180&&
          Math.abs(Math.hypot(ridge[1][0]-ridge[0][0],ridge[1][2]-ridge[0][2])-2*span)<.01){
         for(let j=0;j<4;j++){
           const p=points[j],q=points[(j+1)%4]
           const X=q.x-p.x,Z=q.y-p.y
           box((p.x+q.x)/2,h-.046,(p.y+q.y)/2,Math.hypot(X,Z),.145,.21,'#72716d',Math.atan2(Z,X))
           const end=ridge[(p.x-x)*(deep?-S:C)+(p.y-z)*(deep?C:S)>0?1:0]
           const dx=end[0]-p.x,dz=end[2]-p.y,L=Math.hypot(dx,dz)
           if(L<.45)continue
           const dx1=-dz/L,dz1=dx/L
           const crest=[p.x,h+.143,p.y],top=[end[0],H+.134,end[2]]
           for(const side of [1,-1]){
             const sx=dx1*side*.15,sz=dz1*side*.15
             const a=[p.x+sx,h+.022,p.y+sz],d=[end[0]+sx,H+.013,end[2]+sz]
             const r=side===1?[a,d,top,crest]:[crest,top,d,a]
             const N=new T.Vector3(-dx*pitch/(L*L)+side*.8*dx1,1,-dz*pitch/(L*L)+side*.8*dz1).normalize()
             quad(b,r.flat(),N.toArray(),side===1?'#6a6664':'#48464a')
           }
         }
       }
     }
   }else{
     for(let [i,j,k] of T.ShapeUtils.triangulateShape(points,[]))addRoof(points[i],points[k],points[j])
     rooftops.service(x,z,H,w,d,A,points,hash,distant)
   }
   if(distant)return
   if(L<2.5)return
   const dx=cos(R),dz=sin(R)
   function f(u,y,v,width,height,depth,c,t=0){
     box(U+dx*u-dz*v,y,Z+dz*u+dx*v,width,height,depth,c,R,t,0,c===tarmac?lotPaving:0)
   }
   const free=(u,v,a)=>clearRoad(U+dx*u-dz*v,Z+dz*u+dx*v,a)
   // Stagger foundation planting along clear sections of frontage,
   // leaving doors, garage openings, driveways and sidewalks unobstructed.
   if((home||office)&&L>9&&hash%5!==1){
    for(let side of [-1,1]){
     if(side>0&&home&&(hash%4===0||hash%3===1))continue
     const count=Math.min(7,Math.floor(L*.32)),start=side*(L*.5-1.02)
     const mid=start-side*(count-1)*.468
     if(![start,mid,start-side*(count-1)*.936].every(i=>free(i,1.04,1.2)))continue
     f(mid,.087,.98,count*.936+.37,.182,1.6,home?'#5c4531':'#887e6b')
     if(office)f(mid,.186,.98,count*.936+.19,.077,1.38,'#513e2e')
     const palette=['#52703b','#708343','#486a43','#839a50','#395e43']
     for(let j=0;j<count;j++){
      const u=start-side*.936*j,v=1.02+sin(j*2+hash)*.117
      const r=.56+.106*cos(j*1.9+hash),h=.85+.25*cos(j+side)
      const X=U+dx*u-dz*v,W=Z+dz*u+dx*v
      crown(X,.42+(office?.17:0),W,r,palette[(hash+j)%5],h)
      if((hash+j)%4===0)crown(X+.15,.68+(office?.18:0),W+.19,r*.59,'#93ad55',.92)
     }
    }
   }
   if(home){
     if(!free(0,1.21,.57))return
     streetFixture(arguments[0],U,Z,dx,dz,L,hash)
     if(typeof houseFences==='function')houseFences({U,Z,L,dx,dz,hash,free,f,points,isParked,stats})
     f(0,1.17,.06,1.37,2.26,.164,cream);f(0,1.11,.16,1.06,2.15,.07,band)
     f(0,1.68,.204,.731,.673,.043,'#62869b');f(0,.187,.86,2.37,.36,1.74,'#beb5a7')
     f(0,2.54,.787,2.99,.184,1.761,cap)
     for(let j of [-1,1])f(j*1.111,1.33,1.312,.141,2.43,.141,cream)
     f(0,-.003,4.54,1.21,0,6.83,'#ddd2bb')
     if(L>10&&hash%4===0){
      let t=L*.287;f(t,1.31,.082,3.4,2.61,.137,cream,rollup)
      f(t,-.009,7,3.86,0,14.06,'#bdb9aa')
     }
     return
   }
   if(ids.length)stats.tenants=(stats.tenants||0)+ids.length
   const historic=ids.length&&z< -2110&&z> -2420&&Math.abs(x)<610&&h>5.08
   const isFood=ids.some(i=>BLOCKS.dining.has(i))
   const styled=(scheme||historic||isFood||plaza!==undefined)&&L>4.1&&store&&h>2.79
   if(styled){
     decorate({x,z,U,Z,L,h,R,dx,dz,f,free,scheme:scheme||[historic?'#a75a40':wall,band,colors[ids[0]]||band,cream],ids,primary,hash,plaza})
     stats.styled=(stats.styled||0)+1
   }else if(L>6&&free(0,1,.38)){
     f(0,.013,1.26,L+.24,0,2.5,'#c8c1b5',0)
     if(works){
       for(let i=-L*.36;i<L*.42;i+=6.5){
         const H=Math.min(h-.4,3.64)
         f(i,H*.5,.067,3.1,H,.23,steelColor,dock)
         if(h>4.3&&L>15){
           f(i,H+.155,.317,3.51,.18,.861,'#4c565e')
           f(i,H+.054,.69,.653,.098,.14,'#ffebb6')
         }
       }
     }else{
       f(0,1.564,.113,3.36,3.1,.26,cream)
       f(0,1.47,.262,2.935,2.872,.08,'#c8d6d8',shopB)
       f(0,3.16,.931,Math.min(L*.81,7.4),.235,2.046,band)
       for(let t of [-1.72,1.72])f(t,1.55,1.65,.152,3.144,.15,iron)
     }
   }
   if(ids.length&&!styled){
     // Repeating storefront bays attach to the tenants sharing a strip.
     if(store&&L>7.3&&h>3.05){
       const bays=Math.min(11,Math.max(ids.length,Math.round(L/9.45)))
       const Y=Math.min(3.01,h*.59)
       for(let j=0;j<bays;j++){
         const c=colors[ids[Math.floor(j*ids.length/bays)]],t=((j+.5)/bays-.5)*L
         f(t,Y*.542,.07,L/bays-.109,Y*.918,.144,'#fdfaf2',shopGlass)
         // Recess the awning against the glass where a service bay
         // runs beside the shop, leaving clearance for the van roof.
         const inset=onLot(U+dx*t-dz*.93,Z+dz*t+dx*.93)? .694:0
         f(t,Y+.013,.454-inset/2,L/bays-.03,.2,.938-inset,c)
         f(t,Y-.11,.903-inset,L/bays-.04,.073,.053,cream)
         f(t-L/bays*.5,Y*.5,.213,.195,Y,.266,hash%2?cream:wall)
       }
     }
     const num=Math.min(ids.length,Math.max(1,Math.floor(L/5.2))),width=Math.min(30,.918*L/num)
     for(let i=0;i<num;i++){
      const id=ids[i],u=(i-(num-1)/2)*width*1.041
      const Ht=Math.min(Math.max(1.05,width*.178),3.42,h*.32)
      const y=office||works?Math.min(7.8,h-.72):h-Ht*.35-.275
      f(u,y,.213,width,Ht,.34,colors[id])
      face(id,U+dx*u-dz*.4,Z+dz*u+dx*.4,y,R,width*.997,Ht*.975)
      f(u,y+Ht*.51,.202,width+.194,.101,.51,cream)
     }
   }
   if(L>10&&(store||works)&&free(0,4,.89)&&!(z< -2110&&z> -2420&&Math.abs(x)<600)){
    const lots=free(0,13,4.36)?2:free(0,7,2)?1:0
    const D=lots===2?20:lots?11:5.5
    f(0,-.006,D*.5,L+4.3,0,D,tarmac)
    // Five cars per eight clear bays, with balanced prefixes on shorter rows.
    const offset=[0,1,2,6,7][hash%5]
    let stall=0
    for(let i=-L*.5+2;lots&&i<L*.5-1.5;i+=3.35){
     if(Math.abs(i)<3.65||!free(i,5.85,5.89)||isParked(U+dx*i-dz*5.85,Z+dz*i+dx*5.85,5.39))continue
     f(i-1.68,.002,5.88,.088,0,5.55,'#f3edcf')
     if(((offset+5*stall++)&7)<5)compact(U+dx*i-dz*5.85,Z+dz*i+dx*5.85,R)
    }
   }
 }
 const steelColor='#bebfc4'
 return {siding,hospital,wordMaterial,parcel,pylon,face,index,shopGlass,dinnerWindow,masonry,rollup,rooftops}
}


// A single hip ridge can bridge over the yard of an L- or U-shaped house.
// Only use that ridge if both ends lie inside every edge's inward half-plane.
// Otherwise join triangulated wings at shared interior edge midpoints.
function residentialRoof(points,x,z,C,S,span,h,H,emit){
 const n=points.length
 const peak=p=>{const t=Math.max(-span,Math.min(span,(p.x-x)*C+(p.y-z)*S));return [x+C*t,H,z+S*t]}
 function face(a,b,c,d=c){
   const u=b[0]-a[0],v=b[1]-a[1],w=b[2]-a[2],i=c[0]-a[0],j=c[1]-a[1],k=c[2]-a[2]
   let X=v*k-w*j,Y=w*i-u*k,Z=u*j-v*i
   if(Y<0)return face(b,a,d,c)
   const len=Math.hypot(X,Y,Z)
   if(len>1e-8)emit([...a,...b,...c,...d],[X/len,Y/len,Z/len])
 }
 const base=p=>[p.x,h,p.y]
 if(points.every((a,i)=>{
   const b=points[(i+1)%n],u=b.x-a.x,v=b.y-a.y
   return u*(z-a.y)-v*(x-a.x)>span*Math.abs(u*S-v*C)
 })){
   for(let i=0;i<n;i++){
     const a=points[i],b=points[(i+1)%n]
     face(base(b),base(a),peak(a),peak(b))
   }
   return [[x-C*span,H,z-S*span],[x+C*span,H,z+S*span]]
 }
 const triangles=THREE.ShapeUtils.triangulateShape(points,[])
 let ridge,best=0
 const edges=new Map()
 function mid(i,j){
   const a=points[i],b=points[j],key=Math.min(i,j)*n+Math.max(i,j)
   if(!edges.has(key)){
     const side=Math.abs(i-j)
     edges.set(key,[(a.x+b.x)/2,side===1||side===n-1?h:H,(a.y+b.y)/2])
   }
   return edges.get(key)
 }
 for(const [i,j,k] of triangles){
   const a=mid(i,j),b=mid(j,k),c=mid(k,i)
   face(base(points[i]),a,c);face(base(points[j]),b,a)
   face(base(points[k]),c,b);face(a,b,c)
   // A re-entrant plan can have several separate ridges. Fit the
   // flashing to the longest actual peak edge, never across a courtyard.
   for(const [u,v] of [[a,b],[b,c],[c,a]])if(u[1]===H&&v[1]===H){
     const len=(u[0]-v[0])**2+(u[2]-v[2])**2
     if(len>best){best=len;ridge=[u,v]}
   }
 }
 return ridge
}

function residentialHardware(box,masonry,points,[a,b],h,H,hash,distant){
 const u=b[0]-a[0],v=b[2]-a[2],length=Math.hypot(u,v)
 if(length<1.55)return
 const yaw=Math.atan2(v,u),x=(a[0]+b[0])*.5,z=(a[2]+b[2])*.5
 if(!distant)box(x,H-.042,z,length-.27,.17,.275,'#47444a',yaw)
 const brick=hash%5<2||Math.hypot(x+460,z+2237)<2
 if(!brick&&distant)return
 const t=((hash>>3)&1?1:-1)*.236
 const X=x+u*t,Z=z+v*t
 const radius=brick?.677:.359
 // Allow space for the cap and drip edge even on very narrow wings.
 for(let i=0;i<points.length;i++){
   const p=points[i],q=points[(i+1)%points.length],dx=q.x-p.x,dz=q.y-p.y
   const f=Math.max(0,Math.min(1,((X-p.x)*dx+(Z-p.y)*dz)/(dx*dx+dz*dz||1)))
   if((X-p.x-f*dx)**2+(Z-p.y-f*dz)**2<radius*radius)return
 }
 if(brick){
   const top=H+.85+(hash%7)*.069
   const tone=['#9a5945','#946c55','#814735','#75675d'][(hash>>>4)%4]
   box(X,(top+h)*.5,Z,.86,top-h,.58,tone,yaw,masonry,masonry)
   box(X,top+.065,Z,1.03,.15,.738,'#cec6b4',yaw)
   if(!distant){
     box(X,H-.106,Z,.978,.31,.698,'#57575a',yaw)
     for(const off of [-.215,.215]){
       const cx=X+u/length*off,cz=Z+v/length*off
       box(cx,top+.255,cz,.265,.246,.285,'#a76449',yaw)
       box(cx,top+.381,cz,.183,0,.203,'#292625',yaw)
     }
   }
 }else{
   box(X,H-.032,Z,.387,.398,.366,'#383d42',yaw)
   box(X,H+.196,Z,.534,.087,.455,hash%3?'#66676a':'#a69f96',yaw)
 }
}
