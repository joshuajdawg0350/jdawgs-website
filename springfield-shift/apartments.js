'use strict'

// Six tiles share the civic lettering atlas. Three sash windows, two patio
// sliders, then a glazed lobby door. Keep the frames inside the UV inset.
function ApartmentPane(q,id){
 const rect=(x,y,w,h,col)=>{q.fillStyle=col;q.fillRect(x,y,w,h)}
 const patio=id>2,entry=id===5,warm=id===2||id===4
 const frame=entry?'#2f4049':patio?'#b9b6ab':'#e4dfd1'
 rect(0,0,224,60,'#3f4340')
 rect(6,4,212,52,frame)
 const n=entry?4:2
 for(let k=0;k<n;k++){
   const x=10+204*k/n,w=204/n-3
   rect(x,6,w,48,'#263441')
   const y=entry?15:7,h=entry?34:46
   rect(x+2,y,w-4,h,warm?'#a77758':id===1?'#547182':'#3b5061')
   rect(x+2,y,w-4,h*.53,warm?'#e4bc85':'#7594a2')
   rect(x+2,y,w-4,h*.19,warm?'#edcd97':'#93adb6')
   if(entry){
     rect(x+2,7,w-4,6,'#749197')
     rect(x,35,w,1.45,'#2a3539')
     if(k===1||k===2)rect(x+(k===1?w-9:6),30,3,11,'#d4be8c')
   }else if(id===1||k===0&&id===0){
     const limit=id===1&&k===1?44:26
     for(let j=8;j<limit;j+=3)rect(x+2,j,w-4,2.25,'#bfc4bb')
   }else{
     const start=x+(k?w-.23*w:2)
     for(let j=0;j<4;j++)rect(start+j*w*.052,y,w*.051,h,j%2?(warm?'#d9ae84':'#a3a99e'):(warm?'#e1c099':'#8a918f'))
   }
   if(!patio)rect(x,29,w,2,frame)
 }
 rect(6,53,212,3,frame)
}

function ApartmentScene({axes,quad,batch,stats,first}){
 const {sites,blocks,signs}=APARTMENTS,base=first+sites.length
 const registry=new Map(),entrances=new Map()
 for(const [i,x,z] of signs)if(!entrances.has(i))entrances.set(i,[x,z])
 for(const id of blocks)registry.set(BLOCKS.buildings[id],{i:-1,id})
 for(const [i,site] of sites.entries()){
   const ids=site[5]
   for(const [j,id] of ids.entries())registry.set(BLOCKS.buildings[id],{id,i,main:!j})
 }
 const counts=stats.apartments={blocks:registry.size,sites:sites.length,facades:0,lobbies:0,balconies:0,windows:0}
 const finishes=[
   ['#984f41','#d4c4aa','#66564b','#f1e7d1'],
   ['#b18a68','#e4d8c2','#574c47','#f0e4cb'],
   ['#8d4e3e','#73888c','#464d53','#f8f2e4'],
   ['#784737','#b47352','#514a46','#f3d8b3'],
   ['#aa6748','#dfc89d','#69574b','#f5e9cd'],
   ['#876757','#bbb6a7','#424b50','#e4dfcd'],
   ['#8e493b','#b15f44','#4a4040','#f2d5ad']
 ]
 const rail='#363e41',sill='#ccbeaa',downpipe='#d1c9bd'
 return function apartment(record){
   const info=registry.get(record)
   if(!info)return false
   const {i,id,main}=info,[x,z,w,d,deg,levels,,dm,P]=record
   if(!P||P.length<6||w*d<54)return false
   const hash=Math.abs(x*191+z*337+id)
   const downtown=id===3827 // The 505, completed after the elevation survey.
   const [brick,wall,roof,trim]=downtown?['#ded7ce','#d1d2cf','#55535a','#eeeae2']:finishes[(i<0?hash:i)%finishes.length]
   const target=entrances.get(i)
   const A=target?Math.atan2(target[1]-z,target[0]-x):deg*PI/180+PI*.5
   const pts=[],edges=[],bin=batch(x,z)
   for(let k=0;k<P.length;k+=2)pts.push(new T.Vector2(x+P[k]*.1,z+P[k+1]*.1))
   for(let k=0;k<pts.length;k++){
     const p=pts[k],t=pts[(k+1)%pts.length],dx=p.x-t.x,dz=p.y-t.y,L=Math.hypot(dx,dz)
     if(L<.01)continue
     const a=Math.atan2(dz,dx),X=(p.x+t.x)*.5,Z=(p.y+t.y)*.5
     const toward=cos(a+PI*.5-A)
     const score=toward+Math.min(L,24)*.058+.008*((X-x)*cos(A)+(Z-z)*sin(A))
     edges.push({p,t,L,a,X,Z,score})
   }
   if(!edges.length)return false
   const H=downtown?17.4:Math.max(3.33,dm*.1),long=edges.reduce((u,e)=>e.L>u.L?e:u)
   // Four-sided walk-ups have an inset ridge. Irregular wings and towers
   // use their original concave outline, including every courtyard return.
   const hip=edges.length===4&&H<12&&Math.min(w,d)>6&&edges.every(e=>Math.abs(sin(2*(e.a-long.a)))<.18)
   const pitch=hip?Math.min(2.18,H*.187,Math.min(w,d)*.17):0,h=H-pitch
   const floors=downtown?5:Math.max(1,Math.min(18,levels&&h/levels>=2.57&&h/levels<3.85?levels:Math.round(h/3.13)))
   const row=h/floors
   if(hip){
     const u=cos(long.a),v=sin(long.a),cx=pts.reduce((s,p)=>s+p.x,0)/4,cz=pts.reduce((s,p)=>s+p.y,0)/4
     const span=Math.max(0,long.L*.5-Math.min(w,d)*.41)
     const apex=p=>{const r=Math.sign((p.x-cx)*u+(p.y-cz)*v)*span;return [cx+r*u,H,cz+r*v]}
     for(const {p,t,a} of edges)quad(bin,[t.x,h,t.y,p.x,h,p.y,...apex(p),...apex(t)],[-sin(a)*.34,.94,cos(a)*.34],roof,roofFinish(a,"shingles"))
   }else for(const [j,k,l] of T.ShapeUtils.triangulateShape(pts,[])){
     const p=pts[j],t=pts[k],r=pts[l]
     quad(bin,[p.x,H,p.y,r.x,H,r.y,t.x,H,t.y,t.x,H,t.y],[0,1,0],roof,roofFinish(long.a))
   }
   counts.facades++
   edges.sort((a,b)=>b.score-a.score)
   const front=edges.find(e=>e.L>=3.1)
   let decks=0
   for(const edge of edges){
     const {L,X,Z,a}=edge,facing=edge===front,u=cos(a),v=sin(a)
     const {b,flat,clear}=axes(X,Z,a)
     function panel(s,y,D,W,Y,col){
       const lo=s-W*.5,hi=s+W*.5,x0=X-v*D,z0=Z+u*D
       const l=x0+u*lo,r=x0+u*hi,m=z0+v*lo,n=z0+v*hi
       quad(bin,[l,y,m,r,y,n,r,Y,n,l,Y,m],[-v,0,u],col)
     }
     if(downtown){
       // The 505 turns the corner from E St Louis with two tall glazed
       // curtain walls. Set the first floor back under the white canopy.
       const south=u>.95&&Z>z+47,west=v>.95&&X<x-17
       const corner=south||west,dir=south?-1:1,end=dir*(L*.5-5.3)
       panel(0,-.09,0,L,row,brick)
       panel(0,row,0,L,h,south?'#ac896e':wall)
       if(corner){
         panel(end,row,.023,10.6,h,'#a5856e')
         panel(end,row+.31,.061,8.83,14.71,'#203945')
         for(let j=0;j<3;j++)for(let k=-2;k<=2;k++){
           const y=row+.44+j*3.58
           panel(end+k*1.735,y,.098,1.68,y+3.26,['#294957','#305662','#447481'][j])
           panel(end+k*1.735,y+2.39,.11,1.69,y+2.465,'#162c31')
         }
         flat(first+i,end,16,.091,4.29,1.12)
         b(0,3.407,.267,L,.183,.75,trim)
       }
       const span=L-(corner?10.6:0),count=Math.max(1,Math.round(span/6.62)),bay=span/count
       for(let k=0;k<count;k++){
         const s=(k+.5-count*.5)*bay-(corner?dir*5.3:0)
         if(west&&k%6===4)panel(s,row,.044,bay,h,'#655454')
         for(let j=1;j<5;j++){
           const Y=3.94+j*2.77
           panel(s,Y-.874,.064,bay*.793,Y+.847,'#272f36')
           for(let t of [-1,1])flat(base,s+t*bay*.191,Y,.089,bay*.375,1.55,'#b8c9ce')
           counts.windows+=2
         }
       }
       const units=Math.max(1,Math.round(L/3))
       for(let k=0;k<units;k++)flat(base+5,L*((k+.5)/units-.5),1.66,.073,L/units-.078,3.16)
       if(south)counts.lobbies++
       continue
     }
     const baseH=floors>1?row:h*.31
     panel(0,-.083,0,L,baseH,brick)
     panel(0,baseH,0,L,h,wall)
     if(L<1.66)continue
     panel(0,h-.23,.039,L,h+.026,hip?trim:roof)
     if(L>4){
       panel(0,baseH-.103,.051,L,baseH+.034,sill)
       panel(0,0,.032,L,.24,'#81766e')
       if(L>8)panel(.5*L-.25,.16,.094,.115,h-.018,downpipe)
     }
     if(L<2.33)continue
     // Keep the entrance centered on an actual wall segment, not in the
     // middle of the full bounding rectangle of an L- or U-shaped block.
     let cols=Math.max(1,Math.min(30,Math.floor(L/3.68)))
     if(facing&&!(cols%2))cols+=L/cols>4.3||cols===2?1:-1
     const step=L/cols
     for(let k=0;k<cols;k++){
       const s=(k+.5-cols*.5)*step,lobby=facing&&k===(cols-1)*.5
       const width=Math.min(3.21,step*.83),name=lobby&&main
       const deck=!lobby&&floors>=2&&step>3.34&&L>9.3&&(k+hash)%3===0&&decks<(floors>=5?2:3)&&clear(s,.76,width*.56+.33)
       if(deck)decks++
       if(lobby){
         counts.lobbies++
         const awning=Math.min(L-.25,step*1.09,4.78),glass=Math.min(2.51,awning*.78)
         const doorH=Math.min(2.44,row*.81)
         panel(0,.03,.068,awning-.12,h-.205,brick)
         flat(base+5,0,.16+doorH*.5,.148,glass,doorH)
         if(clear(0,1.21,awning*.5+.36)){
           b(0,.077,1.142,awning,.154,2.39,sill)
           b(0,.208,.918,awning-.24,.141,1.857,'#ddd1bd')
           b(0,.337,.642,awning-.48,.141,1.36,'#dfd7c9')
           b(0,doorH+.306,.965,awning,.182,2.11,roof)
           b(0,doorH+.422,1.994,awning+.06,.126,.126,trim)
           for(let sign of [-1,1]){
             b(sign*(awning*.5-.219),doorH*.5+.188,1.62,.158,doorH+.1,.16,trim)
             b(sign*(awning*.5-.219),.504,1.62,.349,.742,.38,brick)
           }
         }
         if(name){
           const W=Math.min(4.64,step*1.12,L-.26),D=Math.min(.96,W*.232)
           const y=Math.min(h-.1-D*.5,doorH+.58+D*.5)
           b(0,y,.145,W+.105,D+.092,.176,trim)
           flat(first+i,0,y,.27,W,D)
         }
       }
       for(let j=lobby?1:0;j<floors;j++){
         const varied=(hash+j*7+k*11)%17
         const pane=deck?(varied===2?4:3):varied===0?2:varied%3===1?1:0
         const height=Math.min(deck?2.31:1.62,row*(deck?.754:.561))
         const y=row*j+(deck?.156+height*.5:row*.532)
         flat(base+pane,s,y,lobby?.122:.069,Math.min(step*.71,deck?2.38:2.01),height)
         counts.windows++
         if(!deck||j===0)continue
         counts.balconies++
         const f=j*row+.047
         b(s,f,.68,width,.155,1.427,sill)
         // Projecting balconies have warm timber fascia, graphite pickets
         // and return rails. Thin verticals share the wall's surface batch.
         panel(s,f+.08,1.377,width,.38+f,'#9f633f')
         panel(s,f+.98,1.389,width,f+1.063,rail)
         for(let n=0;n<=8;n++)panel(s+width*(n/8-.5)*.974,f+.35,1.39,.051,f+1.05,rail)
         for(let side of [-1,1]){
           const r=s+side*(width-.072)*.5,l=X+u*r,m=Z+v*r
           const X0=l-v*1.399,Z0=m+u*1.399,y=f+.97,Y=f+1.057
           const a=[l,y,m],c=[X0,y,Z0],r0=[l,Y,m],r1=[X0,Y,Z0]
           quad(bin,side>0?[...c,...a,...r0,...r1]:[...a,...c,...r1,...r0],[side*u,0,side*v],rail)
         }
       }
     }
   }
   return true
 }
}
