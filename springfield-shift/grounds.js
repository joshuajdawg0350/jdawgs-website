'use strict'
// Map features are independent of the illustrative furnishings on top.
// Align the sign atlas with the civic atlas once, before a scene is built.
const localGrounds=(()=>{
 const start=CIVIC.sites.length,entries=[],land=[],bunkers=[],greens=[],ponds=[]
 // Second gate on Brookside, opposite Dollison.
 CIVIC.signs.push([CIVIC.sites.findIndex(s=>s[1]==='Phelps Grove Park'),748,2249.4,-89.7])
 CIVIC.sites.push(...GROUNDS.sites)
 for(const [id,x,z,deg] of GROUNDS.signs)entries.push([start+id,x,z,deg])
 // Hazelwood's Seminole entrance is next to the National Cemetery.
 entries.push([start+GROUNDS.sites.findIndex(t=>t[1]==='Hazelwood Cemetery'),2417,3843.2,91.2])
 CIVIC.signs.push(...entries)
 const hospitalStart=CIVIC.sites.length
 CIVIC.sites.push(...HOSPITALS.sites)
 const hospitalSigns=HOSPITALS.signs.map(([i,x,z,a])=>[hospitalStart+i,x,z,a])
 CIVIC.signs.push(...hospitalSigns)
 CIVIC.hidePoles.push(1,13,56,62)
 const retailStart=CIVIC.sites.length
 CIVIC.sites.push(...GROCERS.sites)
 const stores=GROCERS.signs.map(([i,x,z,a])=>[retailStart+i,x,z,a])
 CIVIC.signs.push(...stores)
 CIVIC.hidePoles.push(...GROCERS.hidePoles)
 const first=CIVIC.sites.length
 CIVIC.sites.push(...APARTMENTS.sites)
 const apartmentSigns=APARTMENTS.signs.map(([i,x,z,a])=>[first+i,x,z,a])
 CIVIC.signs.push(...apartmentSigns)
 for(const [kind,name,x,z,p,ids,ring] of GROUNDS.sites)if(p<0&&ring.length)land.push(ring)
 const map={bunker:bunkers,pond:ponds,green:greens,tee:[],fairway:[]}
 for(let [i,k,P] of GROUNDS.features)if(map[k]&&P.length>=3)map[k].push(P)
 return {start,first,stores,retailStart,hospitalStart,hospitalSigns,apartmentSigns,entries,land,bunkers,greens,ponds,surfaces:[
   [land,'#729558',-.019],[map.fairway,'#6ba846',-.016],[ScenicAvenue.collars,'#397e39',-.0117],
   [map.tee,'#96c563',-.009],[greens,'#a6d368',-.0057],[bunkers,'#f3ddb2',-.0054],[ponds,'#5799ae',-.008]
 ]}
})()

function SpringfieldGrounds({axes,add,clearRoad,box,post,ball,shape,quad,batch,cone,stats}){
 const {sites,features}=GROUNDS,ink='#282d31',cream='#ede4d0'
 const detail=stats.grounds={sites:sites.length,flags:0,rows:0,cartpaths:0}
 const inside=(x,z,pts)=>{
   let result=false
   for(let i=0,j=pts.length-1;i<pts.length;j=i++){
     const [a,b]=pts[i],[c,d]=pts[j]
     if((b>z)!==(d>z)&&x<a+(c-a)*(z-b)/(d-b))result=!result
   }
   return result
 }
 function pin(x,z,c,h=2.66){
   post(x,h/2,z,.034,h,'#ffedc6')
   const b=batch(x,z),s=h*.256,l=s*1.42
   for(let j of [-1,1]){
     const p=[x,h,z],q=[x,h-s,z],r=[x+l,h-s*.6,z+.164]
     quad(b,[...p,...(j>0?q:r),...(j>0?r:q),...p],[0,0,j],c)
   }
 }
 const walks=sites.map(()=>[])
 for(const [id,kind,P] of features){
   if(kind==='green'){
     let x=0,z=0
     for(let [u,v] of P){x+=u;z+=v}
     x/=P.length;z/=P.length
     if(!inside(x,z,P)||!clearRoad(x,z,1))continue
     const shade=['#d92126','#fffdf6','#ffc529'][detail.flags%3];detail.flags++
     add(x,z,()=>pin(x,z,shade))
   }
   if(kind==='tee'&&P.length>=3){
     const x=P.reduce((sum,p)=>sum+p[0],0)/P.length,z=P.reduce((sum,p)=>sum+p[1],0)/P.length
     if(inside(x,z,P)&&clearRoad(x,z,3)){
       const a=Math.atan2(P[1][1]-P[0][1],P[1][0]-P[0][0])
       add(x,z,()=>{
         const {point,b}=axes(x,z,a)
         for(const s of [-1,1]){
           const [X,Z]=point(s*1.64,0)
           if(!inside(X,Z,P))continue
           b(s*1.64,.062,0,.362,.145,.32,'#3a4941')
           ball(X,.184,Z,.142,id?'#f1ebe0':'#34518b')
         }
       })
     }
   }
   if(kind==='bunker'){
     for(let k=1;k<P.length;k++){
       const [a,b]=P[k-1],[u,v]=P[k],L=Math.hypot(u-a,v-b)
       if(L<.6)continue
       const x=(a+u)/2,z=(v+b)/2
       add(x,z,()=>box(x,.013,z,L+.062,.055,.24,'#ac925d',Math.atan2(v-b,u-a)))
     }
   }
   if(kind!=='cartpath'&&kind!=='path')continue
   const golf=sites[id][0]==='golf'
   for(let j=1;j<P.length;j++){
     const [a,b]=P[j-1],[c,d]=P[j],x=(a+c)*.5,z=(b+d)*.5
     const dx=c-a,dz=d-b,L=Math.hypot(dx,dz)
     if(L<.1)continue
     if(!golf)walks[id].push([x,z,dx/L,dz/L,L*.5])
     const width=kind==='cartpath'?2.16:1.58
     add(x,z,()=>box(x,-.0058,z,L+.35,0,width,golf?'#c2b89e':'#c3c3b2',Math.atan2(dz,dx)))
     if(kind==='cartpath')detail.cartpaths++
   }
 }
 const marble=['#b1aaa0','#b9b8b5','#908782','#9f9f97','#d4cdbf','#847973']
 // Markers are anonymous. The pattern distinguishes the grounds without
 // reproducing plots or names. Respect actual streets, paths and buildings.
 const reserved=[[-26,1374,9],[2481,3900,8],[2510,3908,7],[2423,3860,6],[2506,3851,9]]
 const shaft=new T.CylinderGeometry(.48,1,1,4)
 function markers(x,z,i,ring,national,pet){
   const dx=national?2.55:pet?4.5:5.52,dz=national?5.91:pet?6:10.41
   const A=national?.025:.022,U=cos(A),V=sin(A)
   const paths=walks[i].filter(([a,b,u,v,L])=>Math.abs(x-a)<L+44&&Math.abs(z-b)<L+44)
   const homes=[]
   Streets.nearby(x,z,75,cell=>{
     for(const [u,v,w,d] of cell.buildings)if(Math.hypot(x-u,z-v)<56)homes.push([u,v,w,d])
   })
   for(let j=-2;j<=2;j++){
     let y=z+j*dz
     for(let m=-3;m<=3;m++){
       const a=x+U*m*dx-j*dz*V,b=y+V*m*dx
       let s=Math.imul(Math.round(a*13),17911)^Math.imul(Math.round(b*17),196613)
       s=(Math.imul(s^(s>>>13),6871193)>>>0)
       if(!inside(a,b,ring)||!clearRoad(a,b,3.58)||!national&&s%7<2)continue
       if(national&&a<2445&&b<3892||localGrounds.entries.some(([,X,Z])=>Math.hypot(a-X,b-Z)<6.2))continue
       if(reserved.some(([X,Z,r])=>Math.hypot(a-X,b-Z)<r))continue
       if(paths.some(([u,v,X,Z,L])=>Math.abs((a-u)*Z-(b-v)*X)<1.82&&Math.abs((a-u)*X+(b-v)*Z)<L+1.5))continue
       if(homes.some(([u,v,w,d])=>Math.hypot(a-u,b-v)<Math.max(w,d)*.55+.9))continue
       if(s%17===0){
         box(a,.053,b+.4,.37,.143,.178,'#606753',A)
         for(let j=-1;j<=1;j++)ball(a+j*.119,.165+.073*(1-Math.abs(j)),b+.4,.098,j?'#fff5dc':'#b63b3c')
       }
       if(national){
         box(a,.342,b,.455,.7,.149,'#f7f4e8',A)
         box(a,.705,b,.338,.069,.147,'#f7f4e8',A)
       }else if(pet||s%11===0){
         box(a,.068,b,.83,.155,.48,'#b0a79a',A)
       }else{
         const c=marble[s%6],w=.68+(s%10)*.091
         const h=.42+(s%8)*.127
         box(a,.128,b,w+.243,.27,.53,c,A)
         if(s%19===0){
           box(a,.55,b,.91,.73,.92,c,A)
           shape(a,1.98,b,shaft,.541,2.39,.541,c,0,PI/4+A)
         }else box(a,.26+h*.5,b,w,h,.27,c,A)
       }
     }
   }
 }
 sites.forEach(([kind,name,X,Z,p,ids,points],i)=>{
   if(kind!=='cemetery')return
   const ring=points.length?points:BLOCKS.parks[p]
   const us=name==='Springfield National Cemetery',pet=/Pet /.test(name)
   const W=us?19:pet?32:39,H=us?32:pet?31:55
   const xs=ring.map(t=>t[0]),zs=ring.map(t=>t[1]),u=Math.max(...xs),v=Math.max(...zs)
   for(let x=Math.min(...xs)+W*.5;x<u+W/2;x+=W)for(let z=Math.min(...zs)+H*.5;z<v+H/2;z+=H){
     if(!inside(x,z,ring)&&!inside(x-8,z-9,ring)&&!inside(x+8,z+9,ring))continue
     detail.rows++
     add(x,z,()=>markers(x,z,i,ring,us,pet))
   }
 })
 function pier(b,u,y){
   b(u,y*.5,0,.872,y,.872,'#b9ab92')
   for(let k=1;k<=5;k++)b(u,.598+k*.26,0,.89,.031,.89,'#8a7d69')
   b(u,.29,0,1.03,.582,1.06,'#a2937d')
   b(u,y-.49,0,.938,.145,.938,cream)
   b(u,y+.097,0,1.041,.197,1.04,cream)
 }
 // Open railings and masonry gate piers on Seminole. Keep the actual
 // drives clear at Freeman and Hazelwood Center.
 function entrance(x,z,A,national){
   add(x,z,()=>{
     const {b,point,pole,clear}=axes(x,z,A)
     for(const s of [-1,1]){
       if(clear(s*6.34,0,.84)){
         pier(b,s*6.34,2.65)
         const [u,v]=point(s*6.34,0);ball(u,3.11,v,.287,cream)
         pole(s*6.34,2.94,0,.176,.161,ink)
       }
       for(let k=0;k<6;k++){
         const u=(9.89+k*6)*s
         if(!clear(u,0,3.14))continue
         for(const h of [.31,1.41,1.59])b(u,h,0,6.04,.069,.079,ink)
         for(let j=0;j<16;j++)b(u+(j-7.5)*.375,.882,0,.045,1.788,.045,ink)
         b(u+s*2.96,1,0,.127,2,.139,ink)
       }
       if(!national&&clear(s*8,1,.76)){
         pole(s*8,2.4,1,.057,4.8,ink)
         b(s*8+.413,3.596,1,.821,1.79,.112,'#72213c')
         for(let j of [-1,1])b(s*8+.413+j*.156,3.66,1.01,.066,.71,.143,cream)
         b(s*8+.413,3.655,1,.30,.081,.16,cream)
       }
     }
   })
 }
 entrance(2506.8,3847,PI+.029,true)
 entrance(2435.2,3846,PI+.029,false)
 // A segmented cloth silhouette and stripes at the memorial.
 add(2510,3908,()=>{
   let x=2516,z=3908
   if(!clearRoad(x,z,1.1))return
   for(const [r,y,h,c] of [[.91,.094,.188,'#b1a999'],[.68,.268,.16,cream],[.41,.519,.41,'#c2bbae']])post(x,y,z,r,h,c)
   post(x,8.24,z,.114,16.48,'#b4c0c3');ball(x,16.56,z,.162,'#e5b955')
   for(let j=0;j<6;j++){
     const a=sin(j*1.4)*.45,d=cos(j*1.4)*.24
     for(let y=0;y<13;y++)box(x+j*.564+.31,16.2-y*.144-j*.054,z+d,.67,.151,.042,j<3&&y<7?'#253966':y%2?'#fdfaf4':'#b43337',-a)
   }
 })
 // Maple Park's white octagonal shelter. The location within the lawn is estimated.
 const oct=new T.CylinderGeometry(1,1,1,8),cap=new T.ConeGeometry(1,1,8)
 add(-26,1374,()=>{
   const x=-26,z=1374
   if(!clearRoad(x,z,5))return
   shape(x,.219,z,oct,4.5,.45,4.5,'#b6aa94')
   shape(x,3.76,z,oct,5,.27,5,cream)
   shape(x,4.839,z,cap,5.23,2.09,5.23,'#77817c')
   shape(x,6.13,z,oct,.883,1.31,.883,cream)
   shape(x,7.29,z,cap,1.206,1.12,1.206,'#616b67')
   for(let i=0;i<8;i++){
     const a=i*PI/4,u=x+sin(a)*4.24,v=z+cos(a)*4.24
     box(x+.86*sin(a+PI/8),6.19,z+.86*cos(a+PI/8),.45,.62,.088,'#394b48',-a-PI/8)
     post(u,2.01,v,.145,3.28,cream)
     post(u,3.33,v,.212,.29,cream)
     post(u,.88,v,.237,.93,cream)
     if(i===3)continue
     const f=a+PI/8
     box(x+sin(f)*3.9,1.38,z+cos(f)*3.9,3.31,.104,.133,cream,-f)
     for(let t=1;t<10;t++)box(u+(sin(a+PI/4)-sin(a))*t*.424,.94,v+(cos(a+PI/4)-cos(a))*t*.424,.072,.799,.072,cream,-f)
   }
 })
 // Benches, wood-railed paths and golf furnishings are only built in
 // nearby street cells. Ground contours and pins use the mapped polygons.
 function bench(x,z,A){
   const {b}=axes(x,z,A)
   for(let k=0;k<3;k++)b(0,.508,k*.176,2.18,.076,.154,'#98603c')
   for(let k=0;k<2;k++)b(0,.786+k*.177,-.123,2.18,.152,.093,'#985b39')
   for(let s of [-.81,.81]){
     b(s,.24,.2,.08,.48,.404,ink);b(s,.541,-.18,.076,.88,.081,ink)
   }
 }
 // Close Memorial Park. Illustrative ornamental beds and paths inside
 // the surveyed grounds, to the west of the Darr property boundary.
 add(-2985,4160,()=>{
   const x=-2985,z=4160
   if(!clearRoad(x,z,29))return
   const f=axes(x,z,.021)
   f.b(0,.024,0,3.17,0,56,'#d9c9ae')
   f.b(0,.027,0,55,0,3.19,'#d9c9ae')
   for(let j=0;j<32;j++){
     const a=j*PI/16,X=x+21*sin(a),Z=z+21*cos(a)
     box(X,.031,Z,4.47,0,2.3,'#d9c9ae',-a)
     if(j%8===0)continue
     for(let k=0;k<2;k++){
       const r=13+k*4.5,u=x+r*sin(a),v=z+r*cos(a)
       box(u,.093,v,r*.198,.19,3.89,'#8f7751',-a)
       for(let n=-1;n<=1;n++){
         const p=u+n*.88*cos(a),q=v-n*.88*sin(a)
         shape(p,.374,q,oct,.76,.52,1.63,'#486330',0,a)
         for(let m of [-1,1])shape(p+m*.79*sin(a),.729,q+m*.79*cos(a),oct,.67,.27,.68,['#ffd674','#a56d9c','#c35750','#fff3df'][(Math.floor(j/4)+k)%4])
       }
     }
     if(j%4===2)bench(x+23*sin(a),z+23*cos(a),PI-a)
   }
   shape(x,.117,z,oct,6.5,.23,6.5,'#ae8d63')
   shape(x,.254,z,oct,5.73,.065,5.73,'#529796')
   post(x,.79,z,1.04,1.48,'#ccb28f')
   post(x,1.51,z,1.74,.31,'#e5c799')
   ball(x,1.93,z,.44,'#817056')
 })
 // Gravel walk from the Dollison gateway into the shade.
 add(748,2249,()=>{
   const pts=[[748,2259],[748,2244],[756,2225],[775,2205],[782,2186],[778,2174]]
   for(let j=1;j<pts.length;j++){
     const [x,z]=pts[j-1],[u,v]=pts[j]
     box((x+u)/2,-.007,(z+v)/2,Math.hypot(u-x,v-z)+.61,0,2.64,'#d6cbb7',Math.atan2(v-z,u-x))
   }
   bench(738,2247,0);bench(758,2247,0)
 })
 for(let [x,z,A] of [[802,2203,.24],[769,2205,.15],[785,2176,0],[-40,1360,PI],[-9,1358,PI],[-3558,4218,1.53],[848,7879,PI]]){
   if(clearRoad(x,z,1.52))add(x,z,()=>bench(x,z,A))
 }
 function cart(x,z,A){
   if(!clearRoad(x,z,2.34))return
   const {b,point}=axes(x,z,A)
   b(0,.625,0,2.62,.341,1.34,cream);b(.947,.884,0,.688,.342,1.36,'#174b39')
   for(let s of [-1,1]){
     b(1.296,.935,.411*s,.041,.148,.295,'#fff3bc')
     b(-1.316,.612,.481*s,.044,.129,.182,'#b02922')
     b(-1.12,1.074,s*.31,.331,.914,.366,s===1?'#1c303d':'#782f31')
     for(let k=-1;k<=1;k++){
       b(-1.12,1.611+k*.049,s*.31+k*.107,.038,.494,.038,'#b8babd')
       b(-1.076,1.86+k*.049,s*.31+k*.107,.138,.052,.069,ink)
     }
   }
   b(0,1.98,0,2.25,.12,1.472,cream)
   b(-.34,.847,0,.65,.21,1.23,'#695c48');b(-.65,1.115,0,.143,.56,1.23,'#796a56')
   for(let s of [-1,1])for(let j of [-1,1]){
     b(s*.933,1.345,j*.59,.045,1.217,.049,ink)
     const [X,Z]=point(s*.816,j*.573)
     const [U,V]=point(s*.816,j*.678)
     shape(U,.31,V,wheel,.147,.026,.147,'#acb3ab',PI/2,-A)
     shape(X,.31,Z,wheel,.284,.197,.284,ink,PI/2,-A)
   }
 }
 const wheel=new T.CylinderGeometry(1,1,1,10)
 for(let [x,z,A] of [[-3566,4210,.21],[-3568,4212,.19],[825,7898,3.52],[471,7901,-.33]])add(x,z,()=>cart(x,z,A))
 add(-135,4414,()=>{
   for(let j=0;j<4;j++)for(let k=0;k<3;k++){
     let x=-156+j*14,z=4403+k*15
     if(!clearRoad(x,z,6))continue
     const {b}=axes(x,z,(j+k)*.38)
     b(0,.055,0,4.14,.129,11,'#bda78a')
     b(0,.124,0,3.76,.022,10.56,'#217c5a')
     b(.69,.41,0,2.51,.56,.52,j%2?'#b25f43':'#ece1c0')
     pin(x,z+1.43,'#e04635',1.66)
   }
 })
}
