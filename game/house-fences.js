'use strict'
// Residential panels share the city's alpha-tested atlas. Two faces per panel
// keep the weave, pointed tops and board seams readable from either direction.
function HouseFences({batch,quad,tile,solid}){
 const chain=tile(q=>{
  for(const [shade,width,y] of [['#48545a',3.7,1],['#bdcace',1.9,-.6]]){
   q.strokeStyle=shade;q.lineWidth=width;q.beginPath()
   for(let x=-152;x<420;x+=15){
    q.moveTo(x,y);q.lineTo(x+150,256+y)
    q.moveTo(x,y);q.lineTo(x-150,256+y)
   }
   q.stroke()
  }
  for(const v of [4,246]){
   q.fillStyle='#526067';q.fillRect(0,v,256,7)
   q.fillStyle='#d1dce0';q.fillRect(0,v+1,256,3)
  }
 })
 const picket=tile(q=>{
  for(const v of [67,192]){
   q.fillStyle='#9b9e96';q.fillRect(0,v,256,21)
   q.fillStyle='#d9d9cf';q.fillRect(0,v,256,16)
  }
  for(let x=0;x<256;x+=20){
   q.fillStyle='#faf7e9';q.beginPath()
   q.moveTo(x+2,251);q.lineTo(x+2,29);q.lineTo(x+8,4);q.lineTo(x+15,29);q.lineTo(x+15,251);q.fill()
   q.fillStyle='#b9b8ab';q.fillRect(x+13,29,2,222)
   for(let v of [74,199])q.fillRect(x+7,v,2,3)
  }
 })
 const cedar=tile(q=>{
  q.fillStyle='#69442d';q.fillRect(0,0,256,256)
  for(let i=0;i<16;i++){
   const x=16*i
   q.fillStyle=['#ad7647','#c68d5e','#b98154','#c58b58','#b37950'][i%5]
   q.fillRect(x,0,15,256)
   q.fillStyle='#eec296';q.fillRect(x,0,1,256)
   q.fillStyle='#76492f44'
   for(let j=0;j<8;j++)q.fillRect(x+2+(j*7+i)%12,(j*53+i*19)%251,1,17+j*4)
   q.fillStyle='#68452f'
   for(let v of [29,128,230])q.fillRect(x+7,v,2,2)
  }
 })
 return function({U,Z,L,dx,dz,hash,free,f,points,isParked,stats}){
  if(L<7.6||L>24||hash%7>3)return
  const style=[chain,picket,cedar][hash%3],wood=style===cedar,wire=style===chain
  const h=wood?1.77:wire?1.18:.97,post=wire?.074:.127
  const paint=wire?'#96a6ad':wood?'#895938':'#f4f0e1'
  const front=4.45+(hash%9)*.255,extent=Math.min(6.8,L*.5-.32)
  // Reject recessed sections of concave houses with projecting wings.
  if(points.some(p=>(p.y-Z)*dx-(p.x-U)*dz>1.93))return
  const tally=stats.fences??={chain:0,picket:0,privacy:0}
  for(const side of [-1,1]){
   // Roll-up doors and their full driveway are always on local +u.
   if(side>0&&L>10&&hash%4===0)continue
   // Tall cedar screens run down side yards, never across front windows.
   const length=wood?front-2.22:extent-1.23
   const count=Math.max(1,Math.round(length/2.21))
   const u=i=>side*(wood?extent:1.23+length*i/count)
   const v=i=>wood?front-length*i/count:front
   let clear=true
   for(let j=0;j<=count;j++){
    const a=u(j),b=v(j)
    if(!free(a,b,3.07)||isParked(U+dx*a-dz*b,Z+dz*a+dx*b,1.58)){clear=false;break}
   }
   if(!clear)continue
   tally[wire?'chain':wood?'privacy':'picket']++
   for(let i=0;i<=count;i++){
    const a=u(i),b=v(i)
    f(a,(h+.12)/2,b,post,h+.12,post,paint)
    if(!wire&&(i===0||i===count))f(a,h+.137,b,.17,.055,.17,wood?'#b78053':'#fffbef')
    if(!i)continue
    const x=U+dx*a-dz*b,z=Z+dz*a+dx*b
    const X=U+dx*u(i-1)-dz*v(i-1),W=Z+dz*u(i-1)+dx*v(i-1)
    const A=[x,.055,z],B=[X,.055,W],C=[X,h+.055,W],D=[x,h+.055,z]
    const nx=(z-W)*count/length,nz=(X-x)*count/length
    solid?.(x,z,.05,'Fence',X,W)
    const bin=batch(x,z)
    quad(bin,[...A,...B,...C,...D],[nx,0,nz],'#ffffff',style)
    quad(bin,[...B,...A,...D,...C],[-nx,0,-nz],'#ffffff',style)
    if(wood)f(a,h+.077,(b+v(i-1))/2,.093,.068,length/count,'#c39063')
   }
  }
 }
}
