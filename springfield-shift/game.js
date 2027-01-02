'use strict';
const $=id=>document.getElementById(id),all=q=>Array.from(document.querySelectorAll(q)),gig=Streets.gigs;
const icons={charger:'M3 10l2-5h14l2 5 1 2v6H2v-6l1-2m0 0h18M5 14h2m10 0h2M5 18v2m14-2v2',pause:'M8 5v14M16 5v14',home:'M2 11 12 2 22 11M5 10v11h5v-7h4v7h5V10',help:'M8 8a4 4 0 1 1 6 3.5q-2 1-2 3M12 19h.01',close:'M6 6l12 12M6 18 18 6',music:'M3 9v6h4l6 5V4L7 9zM17 8q4 4 0 8M20 5q6 7 0 14',mute:'M3 9v6h4l6 5V4L7 9zM17 10l5 5M17 15l5-5',van:'M2 17V6h13v3h4l3 5v3h-2M8 17h7v-8M8 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M20 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',map:'M3 6 9 3l6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15',wheel:'M3 12a9 9 0 1 1 18 0 9 9 0 1 1-18 0M3 11h18m-9 1v9m-3-9 3 3 3-3',left:'M16 4 7 12l9 8',right:'M8 4l9 8-9 8',bolt:'M14 2 4 14h7l-1 8 10-12h-7z',cam:'M3 8h4l2-3h6l2 3h4v12H3zM8.5 13.5a3.5 3.5 0 1 1 7 0 3.5 3.5 0 1 1-7 0',external:'M4 12h16M14 6l6 6-6 6',share:'M12 16V3m-5 5 5-5 5 5M5 13v8h14v-8'};
const icon=n=>'<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="'+(n==='left'||n==='right'||n==='pause'?3.6:2.15)+'" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="'+icons[n]+'"/></svg>';
all('[data-icon]').forEach(e=>e.innerHTML=icon(e.dataset.icon));all('[data-help]').forEach(e=>e.innerHTML=icon('help'))
const offers=[40,35,25,50,30,40,25,45,25,125,20,60,20,25,20,15,20,20,25,15,20,25,15,20,15,20,20,15,25,25,20,25]
const stories=[
 ['The truck leaves at noon. Can you put the last box on my cart while I pack the kitchen?', 'I got the kitchen packed and made the truck. That was close!','Mia makes the move','Home move',1],
 ['Two showings at the same time. Can you mow the front lawn before the next renters get here?', 'The yard was ready when they arrived. I kept both appointments.','Both showings saved','Property manager',1],
 ['I have a line at the counter and a festival print run due. Can you check this poster against my order?', 'You caught that mistake before I printed 200 copies. What a relief!','Print run saved','Print shop',2],
 ['It’s the seventh inning. I’m on the register with a line out the door. Can you serve the next order?', 'I kept taking orders and that fan got back for the last inning.','The line keeps moving','Ballpark vendor',1],
 ['Can you wash the display window while I get the bread out of the oven?', 'We opened on time. Now people can actually see the bread!','Ava opens on time','Bakery owner',1],
 ['I’m out of mailers and the line is out the door. Can you bring one box to my counter?', 'I kept the shop open and got today’s orders out on time.','Sam stays open','Online seller',1],
 ['I’m at a closing. Can you check my vacant listing from outside? I need the sale sign, the closed lockbox and the front of the house.', 'All three photos came through. I can call my seller without driving across town.','Dee stays at closing','Real estate agent',1],
 ['Can you run all three lighting cues before doors open? The whole rig has to stay lit for the final cue.', 'The lights held this time. I can let the audience in.','Ready for the crowd','Event producer',2],
 ['My peach signs are ready across town. If I go get them, I have to close the booth.','Both signs are up! I stayed open and helped every customer in line.','Nia keeps selling','Market exhibitor',1],
 ['I need a licensed electrician for two dead patio lights before the dinner rush.', 'Both lamps are working. I can seat the patio tonight!','A full patio tonight','Café owner',3],
 ['I’m out of town. Can you water the pink flowers on my porch?', 'I saw the photo on my phone. Now I can enjoy the rest of my trip.','A worry-free weekend','Homeowner',1],
 ['My orders are piling up. Can you finish my desk while I finish a client project?', 'Now I have a place to pack orders and the client got the work on time.','Room to get to work','Studio owner',2],
 ['The next tenants are on their way. Can I see the front of the house before I send them over?', 'I sent your photo to the tenants. They found the right house and I stayed at my other showing.', 'The tour is on','Property manager',1],
 ['I’m inside setting up. Is the white box truck at the Expo Center yet?', 'There it is. I sent the crew to the right entrance without leaving the floor.', 'Reed keeps setting up','Event coordinator',1],
 ['My driver is looking for our red pickup on Campbell. Can you show me where it’s parked?', 'That’s our pickup. I sent the driver your photo and saved a trip across town.', 'Truck located','Fleet manager',1],
 ['I’m covering a second shop. Can you check the OPEN sign at my C-Street window?', 'The sign is lit. I can stay here and finish training the new crew.', 'Omar stays on schedule','Shop owner',1],
 ['My sellers moved out this morning. Can you check their garage door from the driveway?', 'The garage is closed. I can go straight to my closing.', 'One less trip for Kit','Real estate agent',1],
 ['We just had a delivery. I need to see the front gate from outside the lot.', 'Both sides of the gate are closed. That saves me a drive back to the west side.', 'Lori gets an answer','Property manager',1],
 ['My stock team is still across town. Has the white truck pulled up to the dock?', 'I sent the crew when the truck actually arrived. Nobody spent the morning waiting.', 'Ana times it right','Store manager',1],
 ['I’m at the second location. Can you check the OPEN sign on Sunshine?', 'I can see it from your picture. Now I can get back to the new store.', 'Both locations covered','Business owner',1],
 ['The crew starts tomorrow. Could you show me the gate from the street?', 'That gate is shut. I can check it off without leaving this site.', 'One less stop for Nell','Site manager',1],
 ['I’m out front helping a customer. Can you confirm our delivery is at the back entrance?', 'I sent someone straight to receiving. I kept helping my customer.', 'Dale stays on the floor','Retail manager',1],
 ['I’ve got lunch orders due. Is the supply shop open yet on Kansas?', 'That saves me a wasted run. I can send my driver now.', 'Lunch goes out on time','Caterer',1],
 ['My clients arrive before I do. Can you show me the front porch on Republic?', 'I sent your picture ahead and my buyers found the right place.', 'A smooth first showing','Real estate agent',1]
,['I’m showing a unit across town. Can you check the padlock on number 17?', 'I can see the lock. I can finish this showing without running back.', 'Jules keeps the appointment','Property manager',1],
 ['My driver just left. Is the flower cart in place for the market?', 'There it is. I can finish the bouquets instead of driving over.', 'Ready for market day','Florist',1],
 ['I’m helping in the kitchen. Can you show me if the patio is set for lunch?', 'Tables and shade are ready. I just opened the patio for reservations.', 'Luz can take more bookings','Restaurant owner',1],
 ['A guest returned a turquoise bike. Is it in the rental rack?', 'That’s our bike. I can check it back in and send the next renter over.', 'One more bike available','Rental manager',1],
 ['I’m checking students in. Can you move the last box to the book drive table?', 'The books are right where the students can find them. I stayed at check-in.', 'Books reach the students','Campus volunteer',1],
 ['I’m working the register alone. Can you carry the ferns to the display?', 'They’re on display and I never had to leave a customer waiting.', 'Nora keeps the line moving','Nursery owner',1],
 ['A customer is on the way. Can you get their order to the pickup counter?', 'They picked it up on time while I finished the next order.', 'Ready when they arrive','Shop owner',1],
 ['I’ve got a car on the lift. Could you bring the red toolbox to the service counter?', 'Right where I need it. This repair can stay on schedule.', 'Cal finishes on time','Mechanic',1]
]
const tiers=['All jobs','Open','Skilled','Licensed'],tier=id=>stories[id][4],tierName=id=>'Tier '+tier(id)+' · '+tiers[tier(id)]
const save={done:{},driver:true,skin:5,sound:true,vanPos:-1,played:false,refund:false}
try{Object.assign(save,JSON.parse(localStorage.getItem('sgf-site-3d-01')||'{}'))}catch(e){}
save.skin=selectedVan(save)
if(!save.localDriveVersion&&save.vanPos===8)save.vanPos=legacyBay.id
save.localDriveVersion=1
// Resolve the public entrances before opening the cover, a saved game or a tour.
// Human Hands also accepts the original embed links under the live globe.
const edition=SHIFT_EDITION
const chargerOnly=edition==='charger',droneOnly=edition==='drone',tourOnly=chargerOnly||droneOnly
const handsEdition=edition==='hands'||(!edition&&/[?&]embed=1(?:&|$)/.test(globalThis.location?.search||''))
const arcadeHub='https://digitaldollarstore.org/arcade/inside.html#g-springfield-shift'
const liveDemo=droneOnly&&globalThis.location?.hash==='#live'
const fullTourOnly=liveDemo&&new URLSearchParams(globalThis.location?.search||'').get('fullTour')==='1'
if(liveDemo)save.sound=false
function persist(){if(liveDemo)return;try{localStorage.setItem('sgf-site-3d-01',JSON.stringify(save))}catch(e){}}
const helped=()=>Object.keys(save.done).length
// Older saves only recorded the first completion of each job or variation.
if(!Number.isFinite(save.earned)){
 save.earned=offers.reduce((sum,price,i)=>sum+(save.done[i]?price:0),0)
 for(const key of Object.keys(save.yards||{}))if(key!=='mow'&&save.yards[key])save.earned+=offers[1]
}
if(save.done[1]&&!save.yards)save.yards={mow:true}
if(Object.values(save.yards||{}).some(Boolean))save.done[1]=true
function balance(){return Math.max(0,save.earned-(save.spent||0))}
function showProgress(){
 const total='$'+save.earned.toLocaleString('en-US')+' earned'+(save.spent?' · $'+balance()+' left':'')
 const count=helped()+' / '+gig.length+' jobs'
 $('homebest').innerHTML='<b>'+total+'</b> · '+count
 $('coverProgress').textContent=save.earned?total+' · '+count:'Springfield, Missouri · '+gig.length+' jobs'
}
showProgress()
// The opening always shows the profile as it is now, even after another tab
// has played or the page has come back from the browser's history.
function rereadProfile(){
 if(liveDemo||state==='drive')return
 let stored=null
 try{stored=JSON.parse(localStorage.getItem('sgf-site-3d-01')||'null')}catch(e){return}
 save.done=stored?.done||{};save.yards=stored?.yards
 save.earned=Number.isFinite(stored?.earned)?stored.earned:offers.reduce((sum,price,i)=>sum+(save.done[i]?price:0),0)
 save.spent=stored?.spent||0
 showProgress()
}
globalThis.addEventListener?.('storage',e=>{if(!e.key||e.key==='sgf-site-3d-01')rereadProfile()})
globalThis.addEventListener?.('pageshow',e=>{if(e.persisted)rereadProfile()})
let state='home',layer='',prevFocus=null,tipTime=0,world=null,van=null,site=null,job=null,here=allStops[save.vanPos]||null,ride=null,target=null,phase='',elapsed=0,busy=null,keys={},elapsedPhase=0,filter=0,proofFrame='',beforeFrame='',snaps=[],returnLayer='',orbit=0,pass=0,enterStart=null,flashed=0,lastFrame=0,serial=0
const bus=Sound(),wake=()=>bus.wake(save.sound),rulesURL='https://humanhands.digital/map/rules.html#poster'
const rulesLink='<a class="textbtn rules" data-new-tab="Job rules" target="_blank" rel="noopener" href="'+rulesURL+'">Read the job rules</a>'
function soundUI(){all('[data-sound]').forEach(el=>{el.innerHTML=icon(save.sound?'music':'mute');el.setAttribute('aria-label',save.sound?'Mute sound':'Enable sound');el.setAttribute('aria-pressed',save.sound)})}
function tourSound(){
 if(!save.sound||layer||state!=='drive'||document.hidden)return
 if(phase==='drone'&&flight&&!flight.score){
  bus.tourMusic(isOrbit(flight.selection)&&flight.s>=flight.path.touchdown+2)
 }else if(phase==='road'&&van?.charger)bus.tourMusic()
}
function stopMotion(){globalThis.helmRelease?.();keys={};bus.stop();drag=null;stick=null;resetPad()}
// Use the latest parked location as the anchor, even after closing the app.
const photoJob=j=>j.type==='check'||j.id===6
const circuit=gig.map(j=>j.id)
function shuffle(){
 for(let i=circuit.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1))
   ;[circuit[i],circuit[j]]=[circuit[j],circuit[i]]
 }
}
shuffle()
// A nearby stop must have a tested, continuous street drive from this bay.
// When a player asks for a gig across town, breadth-first search finds a
// chain of actual nearby jobs. The next one is always a separate choice.
const parked=()=>allStops[save.vanPos]||null
const linksAt=(o=parked())=>shortLegs[(o?.id??-1)+1]
const nearLeg=(id,from=parked())=>linksAt(from).find(([n])=>taskAt(allStops[n])===id)
const locationFor=id=>id===8?stops[8]:allStops[nearLeg(id)?.[0]]||stopFor(id)
function stepsTo(goal,from=parked()){
 if(goal===from)return []
 const queue=[[from,[]]],seen=new Set([from])
 for(const [here,prior] of queue){
   for(const [key] of linksAt(here)){
     const stop=allStops[key]
     if(seen.has(stop))continue
     const chain=prior.concat(stop)
     if(stop===goal)return chain
     seen.add(stop)
     // The print pickup and booth are played together as a single job.
     if(key===8)queue.push([stops[9],chain])
     else queue.push([stop,chain])
   }
 }
 throw Error('No local route to '+goal.title)
}
let planned=null
function chooseGig(id,poster=false,change=false,goal=locationFor(id)){
 const chain=stepsTo(goal)
 planned={chain,goal,poster}
 if(chain.length<=1){offer(id,poster,change,goal);return}
 const next=chain[0],j=gig[taskAt(next)]
 popup('local',eyebrow('Across Springfield')+heading(gig[id].title)+
 '<p>'+goal.road+' is farther away. Work your way there with '+(chain.length-1)+' nearby '+(chain.length===2?'job':'jobs')+' along the way.</p>'+
 '<div class="tripline">'+icon('van')+'First stop · '+next.road+' · '+legTime(next)+'s</div>'+
 '<p><b>'+j.title+'</b><br>'+j.desc+'</p>'+button('Start with '+j.person+'’s job','toward')+button('See nearby jobs','board','textbtn'))
}
const legTime=to=>linksAt().find(([k])=>k===to.id)?.[3]||0
function continueStop(){
 const goal=allStops[job?.goal]
 if(goal&&goal!==parked())return stepsTo(goal)[0]
 return locationFor(nextGig(gig))
}
function nextGig(list=filter===4?gig.filter(photoJob):gig,first=false){
 const from=parked(),seen=save.recentStops||[]
 const pool=circuit.filter(id=>list.includes(gig[id])&&nearLeg(id,from)&&(!first||id!==8||linksAt().length===1))
 // The first block downtown has three real approaches through the Square.
 if(!from&&first){
   const downtown=pool.find(i=>nearLeg(i)[2]&&!save.done[i])
   if(downtown!==undefined)return downtown
 }
 const visits=save.visits||{}
 const rank=id=>{
   const stop=locationFor(id),ago=seen.indexOf(stop.id)
   const exits=linksAt(id===8?stops[9]:stop)
   const newStreet=exits.some(([k])=>!visits[k]&&allStops[k].road!==stop.road)
   const backtrack=exits.every(([k])=>k===from?.id||seen.slice(0,3).includes(k))
   return (ago<0?0:30-ago)+Math.min(7,visits[stop.id]||0)*3+
     (save.done[id]?2:0)+((save.recentSets||[]).includes(stop.variant)?5:0)+
     (backtrack?9:newStreet?0:1)+(nearLeg(id)[1]<1020?1:0)
 }
 return pool.sort((a,b)=>rank(a)-rank(b))[0]??circuit.find(id=>list.includes(gig[id])&&stopFor(id)!==from)??list[0].id
}
const tripText=id=>{
 const from=parked(),to=allStops[job?.stopId]||locationFor(id)
 if(from===to)return 'Already here · '+to.title
 return (from?.title||'Downtown')+' to '+to.road+(legTime(to)?' · '+legTime(to)+'s':'')
}
function showScreen(id){
 stopMotion();closeModal(false);state=id;for(let name of ['intro','home','board','drive'])$(name).hidden=id!==name
 $('toast').classList.remove('show');$('toast').textContent='';tipTime=0
 if(id==='home'||id==='intro')showProgress()
 if(id!=='drive')cleanup()
}
// The public demo offers jobs and flights. Parked fleet models are shared.
const fullEdition=chargerOnly||edition==='full'
if(edition==='full'||handsEdition)$('shiftAction').textContent='Start shift'
if(droneOnly)document.title='Springfield by drone · J-Dawgs Industries'
else if(chargerOnly)document.title='Springfield Shift · Charger tour'
else if(handsEdition)document.title='Springfield Shift · Human Hands'
if(edition==='full'){
 $('tour').hidden=false
 document.querySelectorAll('[data-do="tours"]').forEach(el=>el.hidden=false)
}
const button=(label,action,style='btn primary')=>tourOnly&&['board','tasks','home','airVideo','lightMow','showroom'].includes(action)||!fullEdition&&action==='tours'?'':'<button class="'+style+'" data-do="'+action+'">'+label+'</button>'
const eyebrow=s=>'<div class="eyebrow">'+s+'</div>',heading=s=>'<h3>'+s+'</h3>',small=s=>'<p class="minor">'+s+'</p>'
const fee=(id)=>offers[id]*.2,quote=(j,win=false)=>'<div class="receipt"><div><span>'+j.person+'’s offer</span><b>$'+offers[j.id]+'</b></div><div><span>Service fee (20%)</span><b>$'+fee(j.id).toFixed(0)+'</b></div><div><span>'+j.person+' pays</span><b>$'+(offers[j.id]+fee(j.id))+'</b></div>'+(win?'<div class="total"><span>Worker receives</span><b>$'+offers[j.id]+' + any tip</b></div>':'')+'</div>'
const words=j=>'<p class="comment"><b>'+j.person+' asks</b> '+stories[j.id][0]+'</p>'
// Each illustrated listing uses one photograph from a local sheet. The
// review and customer receipt always use the player's in-game camera.
const checkPhotos={}
const jobArt=[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,13,15,17,13,15,12,18,19,20,21,22,23,24,25]
function tile(j,victory=false){
 const image=jobArt[j.id],local=image>=12,i=local?image-12:image
 const rows=local?[0,251,502,753,1004,1254]:[0,293,563,832,1122]
 const w=local?1254:1402,h=rows.at(-1),row=Math.floor(i/3)
 const bounds=[Math.round(i%3*w/3)+3,rows[row]+3,Math.floor(w/3)-6,rows[row+1]-rows[row]-6].join(' ')
 const url=local?'local-jobs.webp':'service-jobs.webp'
 const saved=victory&&proofFrame&&job?.id===j.id?proofFrame:checkPhotos[j.id]
 const picture=saved?'<img alt="" src="'+saved+'">':'<svg aria-hidden="true" viewBox="'+bounds+'" preserveAspectRatio="xMidYMid slice"><image href="'+url+'" width="'+w+'" height="'+h+'"/></svg>'
 return '<div class="tileart scenePhoto '+(victory?'victory':'')+'">'+picture+'</div>'
}
const status=s=>{tipTime=2.25;$('toast').textContent=s;$('toast').classList.add('show')}
// On the poster's turn the driving renderer is free. Reuse it for a short
// expression in the review card rather than opening another WebGL context.
let postback=null
function releasePoster(){
 if(!postback)return
 const {render,scene,oldSize,oldRatio}=postback
 postback=null
 $('drive').prepend(canvas)
 canvas.removeAttribute('aria-hidden')
 render.setPixelRatio(oldRatio);render.setSize(oldSize.x,oldSize.y,false)
 scene.background.dispose();Shop.release(scene)
 render.shadowMap.needsUpdate=true
}
const posterCast=[0,1,2,3,4,5,6,7,8,11,10,12,6,3,10,2,4,1,6,5,3,11,2,7,7,4,12,0,1,8,6,5]
function meetPoster(failed){
 const slot=$('popup').querySelector('[data-face]'),render=world?.renderer
 if(!slot||!render||!canvas.isConnected)return
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(31,1,.05,6)
 const oldRatio=render.getPixelRatio(),oldSize=render.getSize(new T.Vector2())
 const faceId=job.id===1?({leaves:14,lights:15,tree:16}[job.yard]||13):posterCast[job.id]
 const person=Actor(scene,faceId)
 const key=new T.DirectionalLight(0xffedd4,1.968),rim=new T.DirectionalLight(0xffe5d1,2.073)
 key.position.set(-2,3,2.7);rim.position.set(1,1.69,-2.09)
 scene.add(key,rim,new T.HemisphereLight(0xf3f8ff,0xffd6c3,1.639))
 scene.background=Shop.texture(96,96,q=>{
   let g=q.createRadialGradient(28,32,4,42,53,76)
   g.addColorStop(0,failed?'#e1dad1':'#e6efe3');g.addColorStop(1,failed?'#a3998e':'#83a795')
   q.fillStyle=g;q.fillRect(0,0,96,96)
 })
 const curly=[4,8,10].includes(faceId)
 cam.position.set(-.095,1.669,curly?1.71:1.47);cam.lookAt(0,curly?1.632:1.584,0)
 slot.appendChild(canvas);canvas.setAttribute('aria-hidden','true')
 render.setPixelRatio(1);render.setSize(176,176,false)
 postback={render,person,scene,cam,oldSize,oldRatio,failed,clock:0,last:null}
 drawPoster(performance.now())
}
function drawPoster(now){
 const b=postback
 if(!b||b.clock>=2.52||document.hidden||b.last!==null&&now-b.last<39)return
 if(b.last!==null)b.clock+=Math.min(.17,(now-b.last)/1000)
 if(typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches)b.clock=2.52
 b.last=now
 b.person.react(b.clock,b.failed,true)
 b.render.render(b.scene,b.cam)
}
function popup(kind,html,canClose=true){
 flight?.score?.pause()
 if(tourOnly&&kind==='tour'&&!flight)canClose=false
 releasePoster()
 if(!layer)prevFocus=document.activeElement
 layer=kind;stopMotion();$('modal').hidden=false;$('popup').className='surface '+kind+'panel '+(kind==='map'?'mapview':'');
 const brand='<header class="sheetBrand'+(canClose?' dismissible':'')+'"><img src="mark.jpg" width="43" height="25" alt=""><span>Human Hands</span><small>'+(kind==='info'?'Local help':droneOnly?'Drone tour':chargerOnly?'Charger':fullEdition?'Full edition':handsEdition?'Springfield Shift':'Demo')+'</small></header>'
 $('popup').setAttribute('aria-label',kind==='story'?'Try posting a job':(html.match(/<h3>([^<]+)/)?.[1]||'Human Hands'))
 $('popup').innerHTML=brand+(canClose?'<button class="orb close" data-do="close" aria-label="Close">'+icon('close')+'</button>':'')+html
 $('modal').scrollTop=0;for(let i of ['intro','home','drive','board'])$(i).inert=true;
 let el=$('popup').querySelector('.primary')||$('popup').querySelector('button');if(el)el.focus({preventScroll:true})
}
function closeModal(focus=true){
 releasePoster()
 layer='';$('modal').hidden=true;$('popup').replaceChildren();for(let i of ['intro','home','drive','board'])$(i).inert=false;
 if(focus&&prevFocus?.isConnected)prevFocus.focus({preventScroll:true});prevFocus=null
}
const postLink='https://humanhands.digital/post-job.html#post',signupLink='https://humanhands.digital/signup.html#hh-signup-manual';
function realOptions(){
 return '<section class="real" aria-label="Visit Human Hands"><b>Need a hand in Springfield?</b><div class="realchoices"><a target="_blank" rel="noopener noreferrer" href="'+postLink+'">Post a real job</a><a target="_blank" rel="noopener noreferrer" href="'+signupLink+'">Sign up to work</a></div><small>Opens humanhands.digital in a new tab</small></section>'
}
function promo(){
 popup('info',eyebrow('How it works')+heading('What’s on your list?')+
 '<p>Describe the job and set your price. A local independent worker, called a Hand, can claim it and send you a photo when it’s done. Review the work before you approve payment.</p>'+
 '<div class="receipt"><div><span>Example job offer</span><b>$25</b></div><div><span>Service fee (20%)</span><b>$5</b></div><div><span>Customer total</span><b>$30</b></div><div class="total"><span>Worker receives</span><b>$25 + any tip</b></div></div>'+
 '<a href="'+postLink+'" class="qrlink" target="_blank" rel="noopener"><img src="post.svg" alt="Post a job QR code"><span><b>Post a real job</b><br>Get help with a task in Springfield.</span></a>'+
 '<a href="'+signupLink+'" class="qrlink" target="_blank" rel="noopener"><img src="signup.svg" alt="Worker signup QR code"><span><b>Sign up to be a Hand</b><br>Free signup for adults 18+ with a smartphone.</span></a>'+
 button('If the work isn’t right','policy','textbtn')+small('These links open humanhands.digital. Job availability and earnings vary. Playing the demo never creates a real listing.')+button('Back to game','close','btn'))
}
function help(){
 const fromPause=layer==='pause'
 if(fromPause)returnLayer='pause'
 const roadHelp='<p class="list"><b>Drive yourself</b>Easy Drive handles the gas, the lane, lights and stop signs. The arrows move you over within your side of the road, and Brake slows you down. Wheel &amp; Pedals gives you full control: slide the wheel, or use WASD or arrow keys. Space brakes. Your signals follow your steering. Stay right, obey one-way streets, observe speed limits and stop fully at signs and red lights.</p><p class="list"><b>Leave the road</b>With Wheel &amp; Pedals you can cut through yards, alleys and lots and go behind the houses. There is no speed limit there. Buildings, trees, fences, posts, parked cars and water are solid. A gentle touch just stops you, so back up and go around.</p>'+
 '<p>Follow the map and brake to a stop at your job or back at J-Dawgs. Tickets cost $5 and wrecks cost up to $50 from your in-game balance. After a Charger wreck, explain it to J-Dog to unlock both cars.</p>'
 const airHelp='<p class="list"><b>Fly yourself</b>It flies like a real drone. Left stick, or W, S, A and D: height and turning. Right stick, or the arrow keys: forward, back and sideways. Let go and it hovers. Q and E tilt the camera, Space stops. Open view hides the cockpit. The drone keeps clear of rooftops.</p>'
 const manualHelp=(droneOnly?'':roadHelp)+(chargerOnly?'':airHelp)+small('Resume route returns you to the point where you took control.')
 if(tourOnly){
   const instructions=droneOnly?
     'Use Routes to choose a flight or destination. Tap the map for a larger view. Change speed or skip to the next landmark with the flight controls.':
     'Drag to look around. Tap the camera button to switch between Driver, Outside and Drone. Tap the map to follow your car. End tour returns to the arcade.'
   return popup('help',eyebrow('Springfield Shift')+heading(droneOnly?'Flight controls':'Charger controls')+
     manualHelp+small(instructions)+button('Back to pause','close'))
 }
 popup('help',eyebrow('Springfield Shift')+heading('How to play')+
 '<p class="list"><b>Choose a job</b>Try setting a price as a customer, or pick a job from the board as a local worker.</p>'+
 '<p class="list"><b>Ride along</b>The van follows the route automatically. A typical drive takes 20–40 seconds. Choose Drone tour for a hands-free flight.</p>'+
 manualHelp+'<p class="list"><b>Complete the task</b>Tap the action button to walk over and do the work. Then take a photo and review it from the customer’s point of view.</p>'+
 '<details class="reviewPolicy"><summary>Driving and walking controls</summary><p>Drag to look around. Tap a landmark for a closer view. Cycle through Driver, Outside and Drone with the camera button or C. Tap the map to see the full route.</p><p>Change the driving speed from 1× to 2×, 4× or 8×. On foot, use the stick or arrow keys. Speed up task runs actions at 3× until you turn it off or the job ends. Stage cues always wait for your tap.</p></details>'+
 button(fromPause?'Back to pause':'Back to game','close')+small('No real orders or charges. The camera is part of the game. Progress saves in this browser.'))
}
const notes=['Nearby jobs appear first. Choose a job across town to plan stops along the way.','Open work includes errands, home care, simple yard jobs and extra hands.','Skilled jobs call for experience or specific tools. Check the job before you take it.','Human Hands verifies the required license before a worker can take licensed work.']
let pickForPoster=false
function board(asPoster=false){
 if(tourOnly)return showScreen('tourMenu')
 pickForPoster=asPoster===true
 $('boardTitle').textContent=pickForPoster?'Post a job':'Choose a job'
 showScreen('board');$('board').scrollTop=0;renderBoard()
}
function renderBoard(){
 $('wins').hidden=!helped();$('starCount').textContent=helped()+' / '+gig.length;$('bestSum').textContent='jobs · $'+balance()
 $('filters').innerHTML=tiers.map((n,i)=>'<button data-filter="'+i+'" aria-pressed="'+(i===filter)+'">' +n+'</button>').join('')
 $('city-note').textContent=pickForPoster?'Choose a job to post in the game. You set the price.':notes[filter]||''
 $('checks').setAttribute('aria-pressed',filter===4)
 if(filter===4)$('city-note').textContent='Make a quick stop and send a photo of what you see.'
 let available=gig.filter(j=>filter===4?photoJob(j):!filter||filter===tier(j.id))
 function ticket(j,h=false){
  let id=j.id,stop=locationFor(id),near=nearLeg(id)
  let hint=near?near[3]+' sec · '+stop.road:stop===parked()?'Already here':'Plan route · '+stop.road
  return '<button data-job="'+id+'" class="'+(h?'feature':'ticket')+'">'+tile(j)+'<div class="caption">'+(h?eyebrow(tierName(id)):'')+'<b>'+j.title+'</b><span>'+hint+'</span></div><span class="rate">'+(save.done[id]?'✓ Done':id===7&&save.refund?'Rebook':h?'':tiers[tier(id)])+'</span>'+(h?'<strong>$'+offers[id]+'</strong>':'<span class="price">$'+offers[id]+'</span>')+'</button>'
 }
 let id=nextGig(available)
 $('featureWrap').innerHTML=ticket(gig[id],true)
 $('tickets').innerHTML=circuit.filter(n=>id!==n&&available.includes(gig[n])).sort((a,b)=>Number(!!nearLeg(b))-Number(!!nearLeg(a))).map(j=>ticket(gig[j])).join('')
}
function garage(){
 const onCover=state==='intro'
 const active=onCover?workVanFor(save.skin).skin:save.skin
 const radio=skin=>'<input type="radio" name="workVan" value="'+skin+'"'+(active===skin?' checked':'')+'>'
 const choices=workVans.map(v=>'<label class="vanOption">'+
  '<img src="van-'+v.key+'-mobile.webp" alt=""><span class="vanLabel"><b>'+v.name+'</b>'+
  '<span>'+v.finish+'</span><small>'+v.detail+'</small></span>'+radio(v.skin)+'</label>').join('')
 // Classic paints remain available for jobs. The title always features a
 // fully equipped work van, even when the player picks a classic color.
 const classic=onCover?'':'<details class="classicPaint"'+(active<4?' open':'')+'><summary>Classic job van colors</summary>'+
  '<div>'+['Graphite','Pearl','Evergreen','Burgundy'].map((n,i)=>'<label>'+radio(i)+
  '<i style="background:'+['#24292c','#eeeee8','#135345','#782838'][i]+'"></i>'+n+'</label>').join('')+'</div></details>'
 popup('garage',eyebrow('Garage')+heading('Choose your work van')+
  '<div class="vanOptions" role="radiogroup" aria-label="Work vans">'+choices+'</div>'+classic+
  '<div class="vanConfirm"><span class="editionHint">On the cover and on the job</span><span class="paintHint">Classic colors apply to jobs only</span>'+button('Use this van','useVan')+'</div>')
}
function useVan(){
 const selection=$('popup').querySelector('input[name=workVan]:checked')
 if(!selection||layer!=='garage')return
 save.skin=Number(selection.value)
 save.vanEdition=true
 persist()
 showVanCover(save.skin)
 closeModal()
}
const demoPrices={...Object.fromEntries(offers.map((n,i)=>[i,[n-5,n,n+5]])),5:[30,40,50],8:[20,25,35],6:[25,35,50],9:[100,125,150]}
function bidInfo(){let i=job.id;return '20% service fee  $'+fee(i)+'   ·   Total  $'+(fee(i)+offers[i])}
let storyStart=5
const yardJobs={
 mow:['Mow the lawn','Ben','Cut three stripes and park the mower.','Is the lawn ready?','The grass looks great for the showing.'],
 leaves:['Rake the leaves','Rosa','Gather the loose leaves into a single pile.','Is the lawn clear?','The pile is ready for composting.'],
 lights:['Take down Christmas lights','June','Unclip three unplugged strands and pack them away.','Are the lights packed?','All three strands are off the porch.'],
 tree:['Haul away a Christmas tree','Grant','Pick up the old fir and load it for recycling.','Is the tree gone?','Thanks for taking it to recycling.'],
 storm:['Storm damage check','Ben','Photograph the fallen limb, fence and front yard.','What did the storm damage?','I can see the broken fence and the fallen limb.']
}
// The six-column atlas follows the same IDs as the Blender task recordings.
const seasonalArt={mow:1,leaves:32,lights:33,tree:34,storm:35}
const taskGroups=[
 ['Outdoors',['mow',10]],
 ['On site',[2,3,4,7,9,11]],
 ['Hauling',[0,5,8,28,29,30,31]],
 ['Photos',[6,...gig.filter(g=>g.type==='check').map(g=>g.id)]]
]
let taskGroup=0
function taskLibrary(){
 board()
 const tabs=taskGroups.map(([name,keys],i)=>'<button data-group="'+i+'" aria-pressed="'+(taskGroup===i)+'">'+name+' <span>'+keys.length+'</span></button>').join('')
 const row=(key,i)=>{
  const yard=yardJobs[key],id=yard?1:key,g=gig[id]
  const done=yard?save.yards?.[key]||!save.yards&&key==='mow'&&save.done[1]:save.done[id]
  const title=yard?yard[0]:g.title
  const subtitle=yard?yard[2]:stopFor(id).road+' · '+g.person
  const frame=yard?seasonalArt[key]:id
  const art='<span class="taskStill" aria-hidden="true" style="background-position:'+frame%6*20+'% '+Math.floor(frame/6)*20+'%"></span>'
  return '<button data-task="'+key+'" style="--delay:'+Math.min(i*35,220)+'ms">'+art+'<span><b>'+title+'</b><small>'+subtitle+'</small></span><span class="taskPlay" aria-label="'+(done?'Replay':'Play')+'">'+(done?'✓':'▶')+'</span></button>'
 }
 const rows=taskGroups[taskGroup][1].map(row).join('')
 const variations=taskGroup===0?'<details class="yardVariations" '+(job?.yard&&job.yard!=='mow'?'open':'')+'><summary>Seasonal yard variations</summary><div class="taskRows">'+Object.keys(yardJobs).filter(key=>key!=='mow').map(row).join('')+'</div></details>':''
 popup('taskLibrary',eyebrow('Springfield Shift · '+gig.length+' jobs')+heading('Play a task')+
  '<p>Start parked at the job or take a tour of Springfield.</p>'+
  (handsEdition&&!flight?button('Game home','home','btn'):'')+
  button('Plan a Charger tour','tours','btn taskFlight')+button('Plan a drone flight','flyList','btn')+
  button('Downtown drone tour <small>'+tourTime(cityFlight.length)+'</small>','taskFlight','textbtn')+
  '<div class="taskTabs" role="group" aria-label="Task categories">'+tabs+'</div><div class="taskRows">'+rows+'</div>'+variations+button('Job board','board','textbtn'))
}
function startTask(key){
 if(key==='1')key='mow'
 const index=Object.hasOwn(yardJobs,key)?0:taskGroups.findIndex(([,keys])=>keys.some(k=>String(k)===key))
 if(index<0)return taskLibrary()
 taskGroup=index
 if(Object.hasOwn(yardJobs,key))yardOffer(key,true)
 else offer(+key,false,false,stopFor(+key),null,true)
}
function yardMenu(){
 popup('yards',eyebrow('West Grand Street')+heading('Yard jobs')+Object.entries(yardJobs).map(([key,[title]])=>'<button class="btn yardChoice" data-yard="'+key+'">'+title+' <span>'+(save.yards?.[key]||!save.yards&&key==='mow'&&save.done[1]?'✓':'›')+'</span></button>').join('')+button('Job board','board','textbtn'))
}
function yardOffer(key,onSite=false){
 const [title,person,help,question,reply]=yardJobs[key]
 job={...gig[1],yard:key,stopId:1,title,person,help,question,reply}
 if(onSite){accept(false,true);return}
 popup('offer',eyebrow('Yard jobs · '+person)+heading(title)+'<p>'+help+'</p><div class="tripline">'+icon('van')+tripText(1)+'</div>'+button('Accept the $'+offers[1]+' job','accept')+selfJob()+button('Other yard jobs','yards','textbtn'))
}
function selfJob(){return job.stopId===parked()?.id?'':button('Accept & drive yourself','selfJob','btn')+small('Game balance $'+balance()+' · Tickets $5 · Repairs up to $50')}
function offer(id,first=false,change=false,stop=locationFor(id),goal=null,onSite=false){
 if(first&&!change)storyStart=id
 job={...gig[id],stopId:stop.id,place:stop.task?stop.road:gig[id].place,goal,repaired:id===7&&save.refund,scenic:false}
 if(onSite){accept(false,true);return}
 if(first){
   let pic=tile(job)
   popup('story',eyebrow('Customer view')+heading('Post a job')+pic+
    '<div class="jobpresets" role="group" aria-label="Choose a sample job">'+[storyStart,...new Set(linksAt().map(([k])=>taskAt(allStops[k])).filter(key=>key!==storyStart&&key!==8))].slice(0,3).map(key=>[key,gig[key].title]).map(([n,l])=>'<button data-scenario="'+n+'" aria-pressed="'+(n===id)+'">'+l+'</button>').join('')+'</div>'+
    '<p class="bidfacts"><b>'+job.person+' · '+job.place+'</b><br>'+({5:'I’m out of mailers. Can you bring one box to my counter so I can keep the shop open?',8:'Bring two prepaid peach signs to my booth at Battlefield Mall. I can’t leave this line of customers.',6:'I’m at a closing. Get photos of my listing, sale sign and closed lockbox from outside.',9:'I need a licensed electrician to restore two patio lights before the dinner rush.'}[id]||stories[id][0])+'</p>'+
    '<div class="pricepick" role="group" aria-label="Choose a practice offer"><b>Your offer</b>'+demoPrices[id].map(n=>'<button aria-pressed="'+(offers[id]===n)+'" data-bid="'+n+'">$'+n+'</button>').join('')+'</div>'+
    '<p class="minor" id="breakdown" aria-live="polite">'+bidInfo()+'</p>'+button('Post a $'+offers[id]+' demo job','post')+small('No charge. This job stays in the demo.')+button('Browse all '+gig.length+' jobs','postlist','textbtn'))
   return
 }
 popup('offer',eyebrow(tierName(id)+' · '+stories[id][3])+heading(job.title)+tile(job)+words(job)+
 '<div class="tripline">'+icon('van')+tripText(id)+(id===8?' · Then Battlefield Mall':'')+'</div>'+
 '<p>'+(job.repaired?'The venue restored power. Kai is posting a new rehearsal.':job.help)+'</p>'+
 button(id===9?'Accept as a licensed pro':'Accept the $'+offers[id]+' job','accept')+selfJob()+small('You receive $'+offers[id]+'. The customer pays $'+(offers[id]+fee(id))+' including the 20% service fee.')+button('More jobs','board','textbtn'))
}
function posted(){
 let id=job.id;bus.fx('tick',.192)
 popup('posted',eyebrow('Worker view')+heading('The job is posted')+tile(job)+
 '<p>Now take the job as '+(id===9?'a licensed electrician':'a local Hand')+'. '+job.help+'</p>'+'<div class="tripline">'+icon('van')+tripText(id)+(id===8?' · Then Battlefield Mall':'')+'</div>'+
 quote(job,true)+button('Take the $'+offers[id]+' job','accept')+selfJob()+small('In the demo, payment is held until the customer approves the work.')+button('Edit the request','repost','textbtn'),false)
}
// The front door starts a shift: the player is the worker, every time.
// Posting as the customer has its own door on the same card.
function launch(asCustomer=false){
 wake();filter=0;shuffle()
 const customer=asCustomer===true
 if(parked()===stops[8])offer(8,customer,false,stops[8])
 else chooseGig(nextGig(gig,true),customer)
 if(!customer)$('popup').insertAdjacentHTML('beforeend',button('Post a job as the customer','postside','textbtn'))
}
function pause(refresh=false){
 if(fullTourOnly)return
 if((layer&&!refresh)||state!=='drive'||phase==='loading'||phase==='unavailable')return
 stopMotion()
 returnLayer=''
 popup('pause',eyebrow('Springfield Shift')+heading('On pause')+button('Resume','resume')+(!flight?button('Choose another task','tasks','btn'):'')+(flight?button('Choose a flight','flyList','btn'):'')+button('Job board','board','btn')+button('Tour Springfield','tours','btn')+button('Controls','help','textbtn')+button(save.sound?'Mute sound':'Turn sound on','sound','textbtn')+button('Home','home','textbtn'),false)
}
function resume(){closeModal();wake();tourSound();flight?.score?.start();lastFrame=performance.now()}
function dismiss(){
 if(layer==='incident')return
 if(flight?.score&&layer==='tour')return resume()
 if(tourOnly&&layer==='tour'){if(flight)resume();else if(droneOnly)airChoose();return}
 if(tourOnly&&layer==='error')return
 if(layer==='policy'){if(state==='drive'&&phase==='complete')result();else promo();return}
 if(layer==='help'&&returnLayer==='pause'){pause(true);return}
 if(layer==='pause'||(layer==='help'&&state==='drive')){resume();return}
 if(layer==='info'&&state==='drive'&&phase==='complete'){result();return}
 if(['proof','posted','claim','problem','review','decision','win','refund','preview'].includes(layer))return
 closeModal()
}
function policy(){
 popup('policy',eyebrow('Before you approve')+heading('If the work needs attention')+'<p>After photo proof you have 3 days to approve, send the job back with a note, or tap “Something’s wrong”. You can send it back twice. With no response, approval is automatic after 3 days. Approval is final.</p>'+
 '<p>Reporting a problem pauses payment. J-Dawgs Industries LLC reviews the post, the photos and both sides. The held money can go back to you, go to the worker or be split.</p>'+
 '<p>If nobody takes the job or you remove it before work starts, you get a full refund. Banks usually take 5–10 business days to show it.</p>'+rulesLink+button('Got it','close'))
}
function album(){
 popup('album',eyebrow(helped()+' of '+gig.length+' jobs')+heading('People you helped')+'<div class="portraits">'+gig.filter(j=>save.done[j.id]).map(j=>'<button data-job="'+j.id+'">'+tile(j,true)+'<span>'+j.person+'</span><strong>'+stories[j.id][2]+'</strong></button>').join('')+'</div>'+button('Back to jobs','board'))
}
// Use physical addresses in both the route overview and the hit targets.
// The dashboard follows heading. The expanded map and job board point north.
function marker(j){return j.id===8?stops[9]:locationFor(j.id)}
// All map layers use local metres. Recenter and rotate around the same
// sampled pose as the van. Larger view fits the entire remaining itinerary.
const plazaLand=PLAZAS.centers.map(t=>t[6])
const pinPositions=[],gpsStroke='#17634d',gpsEdge='#0e463a'
let overview=false,driveRate=1
const rateName=()=>driveRate+'×'
const rateHint=()=>rateName()+' playback. Change driving speed'
// Expanded map is north up. When zoomed it tracks the moving van until
// the user drags the map. Coordinates stay in Springfield metres throughout.
let mapGrab=null,ignoreTap=false
const gpsCanvas=$('navigator')
function resetMap(){
 mapGrab=null;ignoreTap=false
 if(ride){ride.mapCenter=null;ride.mapLevel=0}
}
function collapseGPS(){
 resetMap()
 overview=false;$('panel').classList.remove('expanded');$('navigator').setAttribute('aria-expanded','false')
}
function toggleGPS(){
 if(phase!=='road'||!ride?.pose)return
 overview=!overview
 if(overview){$('panel').classList.add('expanded');$('navigator').setAttribute('aria-expanded','true')}
 else collapseGPS()
 mapOn($('navigator'),ride)
}
$('gps').onclick=e=>{
 if(e.target.closest?.('#mapTools'))return
 if(ignoreTap){ignoreTap=false;return}
 toggleGPS()
}
function mapAdjust(action){
 if(!overview||!ride?.pose)return
 if(action==='close'){toggleGPS();return}
 if(action==='fit')resetMap()
 if(action==='follow'){
   ride.mapCenter=null
   ride.mapLevel=Math.min(ride.mapMax,Math.max(ride.mapLevel||0,Math.ceil(Math.log2(.33/ride.mapBase))))
 }
 if(typeof action==='number'){
   ride.mapLevel=sat((ride.mapLevel||0)+action,0,ride.mapMax)
   if(!ride.mapLevel)ride.mapCenter=null
 }
 mapOn(gpsCanvas,ride)
}
for(const [id,action] of [['mapIn',1],['mapOut',-1],['mapFit','fit'],['mapFollow','follow'],['mapClose','close']]){
 $(id).onclick=event=>{event.stopPropagation();mapAdjust(action)}
}
gpsCanvas.onpointerdown=e=>{
 ignoreTap=false
 if(!overview||mapGrab||!ride?.mapView)return
 gpsCanvas.setPointerCapture?.(e.pointerId)
 mapGrab={id:e.pointerId,x:e.clientX,y:e.clientY,view:ride.mapView}
}
gpsCanvas.onpointermove=e=>{
 if(!overview||!mapGrab||mapGrab.id!==e.pointerId)return
 const dx=e.clientX-mapGrab.x,dy=e.clientY-mapGrab.y
 if(!ignoreTap&&Math.hypot(dx,dy)<5)return
 ignoreTap=true
 const [x,z,k]=mapGrab.view
 ride.mapCenter=[sat(x-dx/k,-6900,4090),sat(z-dy/k,-4720,8520)]
 mapOn(gpsCanvas,ride)
}
gpsCanvas.onlostpointercapture=gpsCanvas.onpointerup=gpsCanvas.onpointercancel=e=>{
 if(e.pointerId===mapGrab?.id)mapGrab=null
}
gpsCanvas.onwheel=e=>{
 if(!overview)return
 e.preventDefault();mapAdjust(e.deltaY<0?1:-1)
}
$('navigator').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.stopPropagation();e.preventDefault();toggleGPS()}}
function guidance(v){
 const {path,s}=v
 const p=v.pose||path.at(s),on=streetPrint(path.roadName?.(s)||p.e?.name||p.name)
 // A second instruction to turn onto the same road while merging
 // from a gentle connector would repeat the fork cue.
 const step=v.next=path.steps.find((t,i)=>{
   if(t.s<=s)return false
   const prev=path.steps[i-1]
   return !(prev?.ramp&&!t.ramp&&prev.name===t.name&&t.s-prev.s<120&&Math.abs(t.angle)<.73)
 })
 const d=Math.max(0,(step?.s??path.length)-s)
 v.crossings??=signedCrossings(path)
 v.crossIndex??=0
 while(v.crossings[v.crossIndex]?.s<s-.8)v.crossIndex++
 const crossing=v.crossings[v.crossIndex]
 v.cross=crossing&&crossing.s-s<128?crossing:null
 const showName=v.cross?.name||''
 if(v.shown!==showName||v.inMap!==overview){
   v.shown=showName;v.inMap=overview;$('crossPlate').hidden=!showName||overview
   if(showName)$('crossName').textContent=streetPrint(showName)
 }
 const turn=!step?'finish':step.round?'circle':step.leaving||step.exit?'exit':step.keep?(step.keep==='left'?'keepLeft':'keepRight'):Math.abs(step.angle)<.32?'straight':step.angle>0?'right':'left'
 const label=streetPrint(step?.name||(job?target.title:path.destination?"J-Dawgs Industries":tourEnds[path.chapters?.at(-1).index??tourIndex]))
 const dist=d<17?(step?'Now':'Arriving'):miles(d),key=turn+label+dist
 if(v.on!==on){
   v.on=on;$('currentRoad').textContent=on
   $('currentRoad').className=on.length>19?'long':''
 }
 if(v.guide!==key){
   const dir={keepLeft:'M19 26V18L5 4M5 15V4H16',keepRight:'M9 26V18L23 4M12 4H23V15',left:'M19 26V14Q19 9 14 9H4M10 3L4 9L10 15',right:'M9 26V14Q9 9 14 9H24M18 3L24 9L18 15',exit:'M7 26V20L22 5M12 5H22V15',straight:'M14 25V3M5 12L14 3L23 12',finish:'M6 26V4Q12 1 16 5T25 5V17Q19 19 15 16T6 16',circle:'M14 26V20A8 8 0 1 1 22 12H27M23 8L27 12L23 16'}[turn]
   v.guide=key;$('turnArrow').setAttribute('d',dir)
   const instruction={keepLeft:'Keep left',keepRight:'Keep right',left:'Turn left',right:'Turn right',circle:'Enter roundabout',exit:'Take exit',straight:'Continue',finish:'Destination'}[turn]
   $('verb').textContent=instruction
   $('turn').setAttribute('aria-label',instruction+' · '+dist+' · '+label)
   $('turnStreet').textContent=label
   $('turnStreet').className=label.length>13?'long':''
   $('turnDist').textContent=dist
 }
 $('miles').textContent=v.clip&&driveRate===1?Math.ceil(Math.max(0,v.clip.duration-v.clip.time-v.clip.lag))+'s · '+miles(path.length-s):miles(path.length-s)+' left'
}
function mapOn(canvas,v=null,airRoute=null){
 const c=canvas.getContext('2d',{willReadFrequently:true,alpha:false}),live=!!v,follow=live&&!overview
 const w=live?canvas.clientWidth||218:590,h=live?canvas.clientHeight||144:640
 const dpi=live?Math.min(2.5,Math.max(1.5,globalThis.devicePixelRatio||1)):2
 if(canvas.width!==Math.round(w*dpi))canvas.width=Math.round(w*dpi)
 if(canvas.height!==Math.round(h*dpi))canvas.height=Math.round(h*dpi)
 const p=live?v.pose:allStops[save.vanPos]?.park||Streets.spawn
 let x=p.x,z=p.z,k=.37,rot=0,ox=w*.5,oy=h*.5
 if(follow){
   const theta=Math.atan2(p.dz,p.dx),prev=v.heading??theta
   v.heading=angleTo(prev,theta,.84)
   rot=-Math.PI/2-v.heading
   const next=v.next
   const approach=ease((Math.min(next?.s??Infinity,v.path.length)-v.s-45)/240)
   const loop=next?.entering||p.e?.circle
   const zoom=Math.min(.83,Math.min(w,h*1.36)/(210+310*approach))
   // Ease in on a ring so the route line visibly goes around its island.
   // Let the map come back out gradually after the exit.
   const towards=loop?(p.e?.circle?1:ease(1-(next.s-v.s-12)/58)):0
   const circle=p.e?.circle||(towards?next.circle:null)
   const scale=circle?Math.min(3.15,h*.665/(circle.r*1.8+19)):zoom
   const preferred=mix(zoom,Math.max(scale,zoom),towards)
   k=v.zoom=mix(v.zoom||preferred,preferred,.29);oy=h*mix(.69,.604,towards)
 }else if(live){
   const P=v.path.points
   if(!v.bounds){
    let l=Infinity,r=-Infinity,t=l,b=r
    for(let q of P){l=Math.min(l,q.x);r=Math.max(r,q.x);t=Math.min(t,q.z);b=Math.max(b,q.z)}
    v.bounds=[(l+r)/2,(t+b)/2,Math.max(360,r-l),Math.max(360,b-t)]
   }
   const [cx,cz,W,H]=v.bounds
   v.mapBase=Math.min((w-64)/W,(h-65)/H)
   v.mapMax=Math.max(1,Math.ceil(Math.log2(1.26/v.mapBase)))
   const level=v.mapLevel=Math.min(v.mapMax,v.mapLevel||0)
   ;[x,z]=v.mapCenter||(level?[p.x,p.z]:[cx,cz])
   k=Math.min(2,v.mapBase*2**level)
   v.mapView=[x,z,k]
   $('mapIn').disabled=level>=v.mapMax
   $('mapOut').disabled=!level
   $('mapFollow').setAttribute('aria-pressed',String(!!level&&!v.mapCenter))
   $('mapFit').setAttribute('aria-pressed',String(!level&&!v.mapCenter))
 }else if(airRoute?.pilot){x=-550;z=2340;k=.038}
 else if(airRoute?.downtown){x=500;z=-655;k=.174}
 else if(airRoute){x=990;z=2750;k=.058}
 else{x=-605;z=2280;k=Math.min((w-45)/14400,(h-44)/13200)}
 const detail=follow||live&&k>.17
 const ca=cos(rot),sa=sin(rot),xy=(u,b)=>[ox+((u-x)*ca-(b-z)*sa)*k,oy+((u-x)*sa+(b-z)*ca)*k]
 const R=Math.hypot(w*.52,h*.74)/k+50
 c.setTransform(dpi,0,0,dpi,0,0)
 c.fillStyle='#e9edee';c.fillRect(0,0,w,h);c.lineCap='round';c.lineJoin='round'
 const roads=[[],[],[],[]],labels=[],seen=new Set(),occupied=[]
 const line=(color,width)=>{c.strokeStyle=color;c.lineWidth=width;c.stroke()}
 const dot=(X,Y,r,fill)=>{c.beginPath();c.arc(X,Y,r,0,Math.PI*2);c.fillStyle=fill;c.fill()}
 function text(s,u,b,size=11,angle=0,col='#505c6c',force=false){
   const len=s.length*size*.52,hh=(Math.abs(sin(angle))*len+size)*.5,ww=(Math.abs(cos(angle))*len+size)*.5
   if(!force&&(u<ww||b<hh+4||u>w-ww||b>h-hh-8||occupied.some(([X,Y,W,H])=>Math.abs(X-u)<W+ww+5&&Math.abs(Y-b)<H+hh+5)))return
   occupied.push([u,b,ww,hh])
   c.save();c.translate(u,b);c.rotate(angle);c.textAlign='center';c.textBaseline='middle';c.font='bold '+size+'px DM, sans-serif'
   c.strokeStyle='#fffffff0';c.lineWidth=3;c.strokeText(s,0,0)
   c.fillStyle=col;c.fillText(s,0,0);c.restore();return true
 }
 function area(P,color){
   c.beginPath()
   for(let poly of P){
    const [U,B]=poly[0]
    if(Math.abs(U-x)>R+1600||Math.abs(B-z)>R+1600)continue
    for(let i=0;i<poly.length;i++)c[i?'lineTo':'moveTo'](...xy(...poly[i]))
    c.closePath()
   }
   c.fillStyle=color;c.fill()
 }
 if(typeof BLOCKS!=='undefined'){
   if(detail)area(plazaLand,'#f4e8d5')
   area(BLOCKS.parks,'#b7e1ba');area(localGrounds.land,'#b7e1ba')
   if(detail&&k>.22){
     area(BLOCKS.paving,'#dcdfe2')
     for(let cell of parkingAreasNear(x,z,R))area(cell,'#dcdfe2')
   }
   if(detail&&k>.26){area(localGrounds.greens,'#8fca91');area(localGrounds.bunkers,'#eedab8')}
   if(detail)for(const f of CIVIC.fields){
     if(!f[9]||Math.abs(f[2]-x)>R+130||Math.abs(f[3]-z)>R+130)continue
     const [u,b,D,L]=f[9],a=D*PI/180
     area([f[8].length?f[8]:BLOCKS.parks[f[7]]],'#97d2a0')
     c.save();c.translate(...xy(u,b));c.rotate(rot+a)
     c.fillStyle='#dfb492';c.beginPath();c.moveTo(0,0)
     c.arc(0,0,L*1.57*k,-PI*.25,PI*.25);c.closePath();c.fill()
     c.rotate(-PI*.25);c.fillStyle='#8ec190'
     c.fillRect(.09*L*k,.09*L*k,.82*L*k,.82*L*k)
     c.restore()
   }
   area(BLOCKS.water,'#9ad0f7');area(localGrounds.ponds,'#9ad0f7')
 }
 Streets.nearby(x,z,R,g=>{
   if(k>.18)for(let [X,Z,W,D,A,lv,type,height,ring] of g.buildings){
    const [u,b]=xy(X,Z)
    if(u< -55||b< -55||u>w+55||b>h+55)continue
    c.fillStyle='#d7dedd';c.beginPath()
    for(let j=0;j<ring.length;j+=2){
      const a=ring[j]*k*.1,d=ring[j+1]*k*.1
      c.lineTo(u+a*ca-d*sa,b+a*sa+d*ca)
    }
    c.closePath();c.fill()
   }
   for(let t of g.roads){
    const {x:X,z:Z,dx,dz,len,e}=t
    const [u,b]=xy(X,Z)
    const margin=len*k*.5+14
    if(u< -margin||b< -margin||u>w+margin||b>h+margin)continue
    const tier=e.cls===6?3:e.cls>=4&&e.cls<=5?2:e.major?1:0
    if(!follow&&!tier&&k<.028)continue
    let rx=(dx*ca-dz*sa)*k*len*.5,ry=(dx*sa+dz*ca)*k*len*.5
    roads[tier].push(u-rx,b-ry,u+rx,b+ry)
    if(!e.circle&&!e.ramp&&e.cls!==8&&(tier||k>.27)&&len>18&&live)labels.push({t,u,b,ang:Math.atan2(ry,rx),tier})
   }
 })
 const overlay=(ar,width,col)=>{
   if(!ar.length)return
   c.beginPath()
   for(let i=0;i<ar.length;i+=4){c.moveTo(ar[i],ar[i+1]);c.lineTo(ar[i+2],ar[i+3])}
   line(col,width)
 }
 for(let edge of [true,false])for(let t=0;t<roads.length;t++){
   const size=detail?[3.3,5.7,8.5,10.3][t]:[.71,1.35,2.42,3.55][t]
   if(edge&&!t&&!detail)continue
   overlay(roads[t],size+(edge?(follow?1.45:1):0),edge?'#cdd5dc':t===3?'#fff0b7':airRoute?(t?'#a9bbc3':'#d3dcdf'):'#fff')
 }
 if(airRoute){
   c.beginPath()
   for(const q of airRoute.path.getPoints(512))c.lineTo(...xy(q.x,q.z))
   line('#fff',12);line('#087761',7)
   // Keep the five closely spaced downtown labels off the flight line.
   const anchors=airRoute.downtown?
    [[133,31],[119,211],[392,151],[476,269],[482,329],[491,419],[478,489],[256,578],[106,518],[101,447],[108,389],[88,328],[282,244]]:
    [[117,36],[448,108],[450,155],[446,206],[495,315],[434,542],[435,394],[109,317],[108,162],[107,118],[108,208]]
   const subjects=[['J-Dawgs',airRoute.home.x,airRoute.home.z],...airRoute.shots.filter(([name])=>name!=="Hammons Tower · Glass pass")]
   for(const [i,[name,X,Z]] of subjects.entries()){
     const [u,b]=xy(X,Z),[tx,ty]=anchors[i]
     c.beginPath();c.moveTo(u,b);c.lineTo(tx,ty);line('#fff',4);line('#536c77',1.7)
     text(name,tx,ty,18,0,'#16465e',true)
   }
   for(const [,X,Z] of subjects){
     const [u,b]=xy(X,Z)
     dot(u,b,5,'#fff');dot(u,b,3.6,'#b45623')
   }
   c.font='bold 16px DM,sans-serif';c.fillStyle='#34455b'
   c.fillText('© OpenStreetMap contributors',9,h-10)
   return xy
 }
 if(live){
   if(detail)for(const [i,[X,Z,r]] of SGF.circles.entries()){
     const [U,B]=xy(X,Z)
     if(U<-80||U>w+80||B<-80||B>h+80||r*k<2.3)continue
     if(i===8){
       c.save();c.translate(U,B);c.rotate(rot)
       const a=26*k;c.beginPath();c.roundRect(-a,-a,a*2,a*2,9*k);c.fillStyle='#b3dfbe';c.fill()
       dot(0,0,4*k,'#76bdda');c.restore()
     }else dot(U,B,r*k,'#a1d3b0')
   }
   const {path,s}=v
   // The marker and the route ribbon share the van's smoothed lane.
   // The next turn marker sits at the same station as the instruction.
   const sample=driveLine(path).sample
   const route=(a,b,col,width)=>{
    c.beginPath()
    const q=sample(a);c.moveTo(...xy(q.x,q.z))
    const stride=follow?3:Math.min(path.chapters?55:10,2.25/k)
    for(let i=a+stride;i<b;i+=stride){
      const r=sample(i);c.lineTo(...xy(r.x,r.z))
    }
    const end=sample(b);c.lineTo(...xy(end.x,end.z));line(col,width)
   }
   const start=follow?Math.max(0,s-R*2):0,finish=follow?Math.min(path.length,s+R*2):path.length
   route(start,s,'#95a5b4',4.6)
   route(s,finish,'#fff',follow?10.4:8.3)
   line(gpsEdge,follow?8.66:6.14);line('#2b966e',follow?5.52:3.71)
   const dest=sample(path.length),[X,Y]=xy(dest.x,dest.z),[vx,vy]=xy(p.x,p.z)
   occupied.push([vx,vy,17,18],[X,Y-14,13,16],[w-16,17,16,16]);if(follow)occupied.push([34,24,32,24])
   if(v.next){
     const pt=sample(v.next.s),[U,B]=xy(pt.x,pt.z)
     if(Math.hypot(U-vx,B-vy)>19&&U>8&&B>8&&U<w-8&&B<h-7){
       occupied.push([U,B,12,12]);dot(U,B,8.3,'white');dot(U,B,6.7,'#007861')
       const to=sample(Math.min(path.length,v.next.s+11))
       c.save();c.translate(U,B);c.rotate(rot+Math.atan2(to.dz,to.dx))
       c.beginPath();c.moveTo(-2.2,-3.5);c.lineTo(2.6,0);c.lineTo(-2.2,3.5)
       line('white',2.1);c.restore()
     }
   }
   // Prefer the intersection that the van is actually approaching over
   // any other similarly named road in view. Don't obscure the next turn.
   if(v.cross&&detail){
     const q=v.cross,[U,B]=xy(q.x,q.z)
     if(U>3&&U<w-3&&B>5&&B<h-9){
       for(const [a,b] of [[U,B-11],[U,B+11],[U+41,B-9],[U-41,B-9]]){
         if(text(q.name,a,b,11.2,0,'#16465e')){seen.add(q.name);break}
       }
     }
   }
   if(!follow){
     for(const t of path.steps){
       const q=sample(t.s),[U,B]=xy(q.x,q.z)
       if(t.s<s||!t.name||seen.has(t.name))continue
       if(text(t.name,U,B+17,11.4,0,'#046950')||text(t.name,U,B-17,11.4,0,'#046950'))seen.add(t.name)
     }
   }
   for(let [name,u,b] of [['Kraft Heinz',3209,2172],...landmarks]){
    const [a,y]=xy(u,b)
    if(text(name,a,y,follow?10.1:11,0,'#896341'))dot(a,y-10,3.27,'#bc833f')
   }
   if(detail)for(let [kind,name,cx,cz] of CIVIC.sites){
     if(kind==='hospital'&&(name==='Mercy Hospital Springfield'||name==='Cox Medical Center South'))continue
     if(Math.abs(x-cx)>R||Math.abs(z-cz)>R||landmarks.some(t=>t[0]===name))continue
     const [a,y]=xy(cx,cz),col={fire:'#ab3638',church:'#76548e',park:'#226942',school:'#37639d',college:'#356997',golf:'#216447',cemetery:'#546751',market:'#146554',parts:'#9d4132',apartments:'#595d73',hospital:'#235b90'}[kind]
     if(text(name,a,y,10.6,0,col)){
       dot(a,y-11,4.6,'white');dot(a,y-11,3.3,col)
     }
   }
   if(detail)for(const [name,U,B] of PLAZAS.centers){
     if(Math.abs(x-U)>R||Math.abs(z-B)>R)continue
     const [a,y]=xy(U,B)
     if(text(name,a,y,10.7,0,'#785230'))dot(a,y-10,3.6,'#aa7040')
   }
   labels.sort((a,b)=>b.tier-a.tier||Math.abs(a.u-w/2)-Math.abs(b.u-w/2))
   for(let {t,u,b,ang,tier} of labels){
    const name=t.e.name
    if(seen.has(name)||!detail&&tier<1||!detail&&seen.size>17)continue
    if(Math.abs(ang)>PI/2)ang+=PI
    if(text(name,u+sin(ang)*8,b-cos(ang)*8,tier?10.7:9.7,ang))seen.add(name)
   }
   c.save();c.translate(X,Y)
   c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-22,-23,-3,-30,4,-26);c.bezierCurveTo(15,-21,9,-10,0,0)
   c.fillStyle='#dd3e34';c.fill();line('#fff',1.65);dot(0,-17.6,3.89,'#842522');c.restore()
 }else{
   for(let [txt,u,b] of [['Kearney St',945,-3485],['Division St',-3085,-2015],['Commercial St',745,-2480],['Chestnut Expy',-3581,-475],['Grand St',-1733,1440],['Sunshine St',-1550,2930],['Battlefield Rd',-4144,5420],['Republic Rd',-1597,7848]]){
     text(txt,...xy(u,b),14,0,'#33485c',true)
   }
   for(let [txt,u,b] of [['West Bypass',-5085,825],['Kansas Expy',-2197,3971],['Campbell Ave',-415,6100],['National Ave',1380,4200],['Glenstone Ave',2740,1308],['US 65',6000,3400]]){
    text(txt,...xy(u,b),14,-1.55,'#33485c',true)
   }
   pinPositions.length=0
   for(let j of gig){
     const [a,b]=xy(marker(j).x,marker(j).z)
     let u=a,y=b
     for(let i=1;i<350&&pinPositions.some(([X,Y])=>Math.hypot(u-X,y-Y)<34);i++){
       u=sat(a+9*Math.sqrt(i)*cos(i*2.4),18,w-18);y=sat(b+9*Math.sqrt(i)*sin(i*2.4),18,h-18)
     }
     pinPositions.push([u,y])
     c.beginPath();c.moveTo(u,y);c.lineTo(a,b);line('#536477',1.2)
   }
   pinPositions.forEach(([u,y],i)=>{
     dot(u,y,16.3,'#fff');dot(u,y,14.4,save.done[i]?'#28785e':'#233d34')
     c.fillStyle='white';c.font='bold 15px DM,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(i+1,u,y)
   })
 }
 const [u,y]=xy(p.x,p.z)
 if(live){
   c.save();c.translate(u,y);c.rotate(Math.atan2(p.dz,p.dx)+rot+PI/2)
   dot(0,0,19,'#1f77f422');c.beginPath();c.moveTo(0,-15);c.lineTo(10.8,10);c.lineTo(0,6);c.lineTo(-10.8,10);c.closePath()
   c.shadowColor='#104b3988';c.shadowBlur=5;c.fillStyle=gpsStroke;c.fill();line('#fff',2.3);c.restore()
 }else{dot(u,y,8,'#fff');dot(u,y,6,gpsStroke)}
 c.save();c.translate(w-18,18);dot(0,0,13,'#ffffffed');c.rotate(rot)
 for(let i=0;i<2;i++){
   c.beginPath();c.moveTo(0,-10);c.lineTo(4,0);c.lineTo(-4,0);c.fillStyle=i?'#677588':'#e4433d';c.fill();c.rotate(PI)
 }
 c.restore()
 if(live&&!follow){
   const metres=[10,20,50,100,200,500,1000,2000,5000].filter(m=>m*k<Math.min(87,w*.31)).at(-1)||10
   const a=w-10-metres*k,b=h-8
   c.save();c.fillStyle='#ffffffdc';c.fillRect(a-5,h-27,w-a+5,27)
   c.beginPath();c.moveTo(a,b-4);c.lineTo(a,b);c.lineTo(w-10,b);c.lineTo(w-10,b-4);line('#284661',1.6)
   c.textAlign='center';c.fillStyle='#153353';c.font='bold 10px DM,sans-serif'
   c.fillText(metres<1000?metres+' m':metres/1000+' km',(a+w-10)*.5,b-5)
   c.restore()
 }
 if(follow){
   // Keep the simulated posted limit and nearest signal inside the GPS.
   c.save()
   c.fillStyle='#fff';c.strokeStyle='#202b38';c.lineWidth=1.45
   c.beginPath();c.roundRect(6,5,30,37,3);c.fill();c.stroke()
   c.textAlign='center';c.textBaseline='middle';c.fillStyle='#15202b';c.font='bold 8px sans-serif'
   c.fillText('SPEED',21,11);c.fillText('LIMIT',21,18)
   c.font='18px Anton, sans-serif';c.fillText(String(v.motor?.limit||p.e?.mph||22),21,31.5)
   const sig=v.signal
   const upcoming=!v.motor&&v.plan.controls[v.plan.sign]
   const atStop=upcoming&&upcoming.s-v.s<97
   if(!atStop&&sig&&(v.motor||sig.s-v.s<155&&sig.s>=v.s-4)){
     c.fillStyle='#14202a';c.beginPath();c.roundRect(39,5,14,37,5);c.fill()
     for(const [i,name,col] of [[0,'red','#ff493b'],[1,'amber','#ffbd23'],[2,'green','#36ed97']]){
       dot(46,12.6+10.8*i,sig.color===name?4.58:3.3,sig.color===name?col:'#495767')
     }
   }
   if(atStop){
     c.save();c.translate(51,20);c.beginPath()
     for(let i=0;i<8;i++){let a=(i+.5)*PI/4;c[i?'lineTo':'moveTo'](14*cos(a),14*sin(a))}
     c.closePath();c.fillStyle='#c71d29';c.fill();line('#fff',1.3)
     c.fillStyle='#fff';c.font='bold 8px DM,sans-serif';c.fillText('STOP',0,1)
     c.restore()
   }
   c.restore()
 }
 c.textAlign='left';c.textBaseline='bottom';c.font=(live?'9':'13')+'px sans-serif'
 c.fillStyle='#ffffffeb';c.fillRect(0,h-(live?12:17),live?133:184,22)
 c.fillStyle='#34455b';c.fillText('© OpenStreetMap contributors',3,h-1)
}
function showMap(){
 popup('map',eyebrow('Springfield, Missouri')+heading('Pick a stop')+'<canvas id="fullmap" aria-label="Springfield street map and numbered jobs"></canvas>'+small('Tap a number to try a job. The green dot marks your van. The sign run starts on Chestnut before the mall.')+
 button('Explore all '+tours.length+' drives','tours','chip')+'<div class="listroads">'+gig.map(j=>'<button data-job="'+j.id+'">'+(j.id+1)+' · '+j.title+'</button>').join('')+'</div>'+button('Job board','board','btn'))
 let map=$('fullmap');mapOn(map)
 map.onclick=e=>{
  let b=map.getBoundingClientRect(),x=(e.clientX-b.left)/b.width*590,z=(e.clientY-b.top)/b.height*640
  let closest=null,best=22
  for(let j of gig){const [u,v]=pinPositions[j.id],d=Math.hypot(x-u,z-v);if(d<best){closest=j;best=d}}
  if(closest)chooseGig(closest.id,pickForPoster)
 }
}

let fastTask=false
function taskSpeed(on){
 fastTask=on
 const control=$('taskSpeed')
 control.setAttribute('aria-pressed',String(on))
 $('speedLabel').textContent=on?'Back to 1×':'Speed up task'
 $('speedValue').textContent=on?'3× on':'3×'
}
$('taskSpeed').onclick=()=>{
 if(state!=='drive'||layer||!site||!['walk','exit','enter'].includes(phase))return
 taskSpeed(!fastTask)
 bus.fx('tick',.116)
}
let cabin=null,jobCab=null,srtCab=null,tourSeat=true
// A new scenic drive always starts at the SRT8 wheel. Toggling the camera
// on the tour leaves the player's work van preference intact.
function driverCamera(){return van?.charger?tourSeat:save.driver}
// Tap a local sight on the dashboard for a short glance out of the side window.
// These are lines of sight, separate from the one set of directions on the map.
const roadSights=[
 ['Kraft Heinz factory',3208.6,2173,6,183],
 ["Andy's Frozen Custard",-241,4883,3.3,125],["Steak ’n Shake",1397,-53,3.25,103],
 ["Mexican Villa",-320,4991,3,91],["O’Reilly Auto Parts",-295,3613,3.3,94],
 ['Classic Rock Coffee',-2248,4740,6.5,146],['Jimm’s Steakhouse',2602,3302,3.5,120],
 ['Race Brothers',-2619,-3555,4,130],['Leong’s Asian Diner',-1945,7882,3.5,114],
 ['Relics Antique Mall',-2507,5357,5,132],['Cashew Station',387,5460,3.15,118],
 ['Lindberg’s Tavern',-113,-2271,5,79],['Pizza House',194,-2299,4,76],
 ['Askinosie Chocolate',500,-2324,4,85],['Rockwood Motor Court',-2616,25,3.5,115],
 ['Braum’s',-1602,2908,3.4,130],['Krispy Kreme',-309,7240,4,100],
 ['Rail Haven',2674,-24,5.57,112],
 ['Federal Medical Center',-2740,3480,15,560],['BNSF rail yard',-1852,-2357,5,238],
 ['Glenstone water tower',2715,903,23,267],['Hammons Tower',887,-56,41,426],
 ['Battlefield Mall',2493,5100,6,154],['Bass Pro Shops',-396,3209,8,222],
 ['Wonders of Wildlife',-344,3011,8,135],['Plaza Towers',2574,3131,19,233],
 ['Gillioz Theatre',152,-18,7,93],['Heer’s',-51,-35,15,92],['Square fountain',14.4,-2.5,2.77,62],
 ['Historic Fox',32.91,-51.21,5.84,55],['History Museum',9.3,-52.04,7.86,54],
 ['Holland Building',38.31,-22,7.34,44],['Civil Kitchen',36.92,4.18,4.43,32],
 ['The Coffee Ethic',-27.52,35.2,3.25,35],['Park Central Library',-38.08,35.14,3.32,34],
 ['Sonic Drive-In',-483,-2285,4,91],['C-Street Market',225,-2334,4,119],['Jefferson footbridge',279,-2350,8,138],
 ['Historic City Hall',3,-891,12,107],['Stone Chapel',464,-987,12,138],
 ['Ballpark',1054,-222,12,165],['Route 66 Car Museum',-1907,112,5,136],
 ['Red’s Giant Hamburg',-2855,2877,6,135],['Mercy Hospital',1420,3262,15,249],
 ['Cox South',1195,7073,12.8,226],['Cox North Hospital',205,-1886,8.61,162],['Grizzly Industrial',-2205,5359,7.8,143],
 ['Hy-Vee',-2099,5578,4.7,136],['Sunshine Towne Centre',-5013,3057,6,190]
]
// The in-cab view looks at the actual frontage. Large parks and
// campuses use a roadside marker rather than the centre of the land.
roadSights.push(['Evangel University',2654,-1337,7,170],['Pick-n-Pull',-5034,-2445,4.6,132],
 ['A&B Cycle',1299,6747,5,102],['Incredible Food & Fun',-205,5184,4.6,155],
 ['Reliable Chevrolet',-371,6766,5.7,130],['Wells Tire & Auto',-1783,-1894,4.21,99],
 ['Blue Iguana Car Wash',-4791,-325,4.5,108],['Springfield Police HQ',173,-756,5,133],
 ['Drury · Mercy Science Center',504,-715,6,133],['Ozarks Tech · The U',1031,-733,7,152],
 ['Waffle House',-4951,-496,3.2,112],['The Salvation Army',-1901,-644,4,110],['Breeding Clock Tower',1087,-724,11,103],
 ['Hammons School of Architecture',613,-708,5,98],['Hurts Donut',1442,2959,3.5,117])
roadSights.push(['Human Hands · J-Dawgs Industries LLC',-401.6,-2182.83,3.39,57])
roadSights.push(['Fire Station 2 · tower',-425.86,-2222,8.3,49])
const civicViewStart=roadSights.length
roadSights.push(['Phelps Grove Park',777,2156,3.14,153],
  ['Maple Park Cemetery',-26,1374,3.42,148],['Springfield National Cemetery',2507,3851,2.92,119],
  ['Hazelwood Cemetery',2435,3852,2.82,111],['Horton Smith Golf Course',-3579,4179,1.93,157],
  ['Twin Oaks Country Club',474,7911,2.21,158])
roadSights.push(['Carrington Hall',1224,1144,10.71,221],['Great Southern Bank Arena',809,803,11,146],
 ['Plaster Stadium',1127,1271,10.21,171],['MSU Welcome Center',1399,892,3.8,71],
 ['O’Reilly Family Event Center',661,-1021,7.31,165],['Ozarks Tech',1329,-724,6.6,132])
for(const f of CIVIC.fields)if(f[9]){
 const park=CIVIC.sites[f[0]]?.[1]||''
 const n=/Meador|Fassnight|Cooper|Grant Beach|Phelps|Doling|Killian|Jordan Valley|Evangel|Hammons|Route 66/.test(park)?park:''
 const name=n.replace(/ (Baseball|Softball)( Field| Stadium)?$/, '')||'Ballpark'
 roadSights.push([name+(f[1]==='softball'?' • Softball':' • Baseball'),f[2],f[3],2.74,159,f[9]])
}
for(const [name,x,z,blocks,loc] of PLAZAS.centers)if(loc.length){
 const [a,b]=loc
 roadSights.push([name,mix(a,x,.59),mix(b,z,.59),4.38,Math.min(167,Math.hypot(x-a,z-b)*.74+60)])
}
for(const [i,x,z,deg] of CIVIC.signs){
 const [kind,name,X,Z]=CIVIC.sites[i]
 if(kind==='market'||kind==='parts'){
   const [u,b,h]=retailLook(i-localGrounds.retailStart)
   roadSights.push([name,u,b,h,Math.min(275,Math.hypot(u-x,b-z)+88)]);continue
 }
 if(kind==='hospital'){
   if(name==='Mercy Hospital Springfield'||name==='Cox Medical Center South'||name==='Cox North Hospital')continue
   roadSights.push([name.replace('Orthopedic and Surgical Hospital','Orthopedic'),X,Z,4.57,144])
   continue
 }
 if(kind==='apartments'){
   roadSights.push([name,x+(X-x)*.14,z+(Z-z)*.14,3.49,104]);continue
 }
 if(kind==='golf'||kind==='cemetery'){
   if(name==='Maple Park Cemetery'&&z<1400||name==='Springfield National Cemetery'&&z<3900||name==='Hazelwood Cemetery'&&z<3900)continue
   roadSights.push([name,x+(X-x)*.049,z+(Z-z)*.049,2.18,127]);continue
 }
 if(name==='Saint Agnes Cathedral'){roadSights.push([name,189,531,7.48,71]);continue}
 if(name==='Fire Station 1'){roadSights.push([name,652,1359,3.96,74]);continue}
 if(name==='Fassnight Park'&&x<0){roadSights.push([name,-276,1938,3.96,88]);continue}
 if(name==='Central High School'){roadSights.push([name,331,-969,7.82,109]);continue}
 if(name==='Stone Chapel'||name==='Darr Agricultural Center')continue
 const campus=kind==='college'||kind==='park'||Math.hypot(X-x,Z-z)>73
 const large=kind==='school'||kind==='church'
 const limited=name.length<30?name:name.replace('Elementary School','Elementary').replace('First Baptist Church of Springfield','First Baptist Church')
 roadSights.push([limited,campus?x:X,campus?z:Z,campus?1.92:large?5.15:3.98,campus?54:86])
}
// Only these physical landmarks can prompt a glance. The much larger
// collection of businesses, schools and playing fields is tap-only, even
// on the continuous tour. The memorial uses the flag in the cemetery.
const monuments=[
 ['Kraft Heinz factory',3208.6,2173,6],
 ['Breeding Clock Tower',1087,-724,14],
 ['Jefferson footbridge',279,-2350,8],
 ['Square fountain',14.4,-2.5,2.77],
 ['National Cemetery memorial',2516,3908,13]
]
let sight=null,looking=null,glanceAt=0
const scenicEnabled=()=>save.landmarkViews??!(typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches)
const glanceDuration=1.65
const glanceWeight=()=>ease((glanceDuration-glanceAt)/.53)*ease(glanceAt/.61)
function scenicLook(p,dt){
 const film=ride?.film
 if(!film)return
 if(drag||overview||keys.a||keys.d||keys.arrowleft||keys.arrowright||Math.abs(orbit)>.025||driveRate!==1){
    if(film.auto)looking=null
    film.auto=false;film.wait=Math.max(film.wait,5);return
 }
 film.wait-=dt
 if(looking||film.wait>0||ride.v<5||Math.abs(p.leadYaw)>.035||p.e?.circle)return
 // Stay on the road while approaching a stop, turn or end of a route.
 const clearance=Math.max(42,ride.v*3.6)
 if((ride.next?.s??ride.path.length)-ride.s<clearance)return
 const sig=ride.signal
 if(sig&&sig.s-ride.s<clearance&&sig.s>=ride.s&&(sig.wait||sig.color!=='green'))return
 for(const place of monuments){
   if(film.seen.has(place[0]))continue
   const dx=place[1]-p.x,dz=place[2]-p.z
   const lead=dx*p.dx+dz*p.dz,side=Math.abs(dx*p.dz-dz*p.dx)
   // Look on approach so the driver never has to turn back. On a bend,
   // only the normal road-following view should steer the camera.
   if(side>85||side<4||lead<ride.v*2.1||lead>Math.min(143,ride.v*1.6+side*1.62))continue
   // On a wide eastbound view, wait until the clock passes the
   // windscreen pillar and foreground foliage at Sherman Avenue.
   if(place[0]==='Breeding Clock Tower'&&p.dx>.9&&world.cam.aspect>=1&&lead>96)continue
   const ahead=driverPosition(ride.path,ride.s+clearance*.84,here,job)
   if(ahead.dx*p.dx+ahead.dz*p.dz<.991)continue
   film.seen.add(place[0]);film.wait=45;film.auto=true
   looking=place;glanceAt=glanceDuration
   break
 }
}
function viewSights(p,a,dt){
 if(drag||overview||keys.a||keys.d||keys.arrowleft||keys.arrowright)looking=null
 if(looking&&(glanceAt-=dt)<=0)looking=null
 let best=1; sight=null
 for(let index=0;index<roadSights.length;index++){
   if(index===civicViewStart&&sight)break
   let t=roadSights[index]
   const [name,x,z,h,limit]=t,dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz)
   if(d>limit||d<9)continue
   let ahead=(dx*p.dx+dz*p.dz)/d
   if(ahead<-.24||ahead>.992||d/limit>=best)continue
   if(name==='Classic Rock Coffee'&&(p.z<4670||p.z>4734)||name==='Grizzly Industrial'&&p.z<5290)continue
   if(name==='Askinosie Chocolate'&&p.x<455)continue
   if(name==='Federal Medical Center'&&(p.x< -2440||p.z<3250||p.z>3530))continue
   if(name==='Battlefield Mall'&&p.x>2560&&p.z<5067)continue
   best=d/limit;sight=t
 }
 if(ride?.film&&!looking)ride.film.auto=false
 scenicLook(p,dt)
 let detail=null
 if(looking){
   const [,x,z,h]=looking,dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz)
   const angle=angleDiff(a,Math.atan2(-dx,-dz))
   if((van.charger||!looking[5])&&(Math.abs(angle)>2.32||d<7))looking=null
   else if(van.charger){
    const auto=!!ride?.film?.auto
    detail={angle,pitch:.067+Math.atan2(h-1.22-(p.lift||0),d),auto,weight:auto?glanceWeight():1}
   }else{
    const medical=/^(Mercy Hospital|Cox South|Cox North Hospital|Great Southern Bank Arena|MSU Welcome Center|Plaster Stadium|Carrington Hall|O’Reilly Family Event Center|Ozarks Tech)$/.test(looking[0])
    const shop=medical||roadSights.indexOf(looking)<17||roadSights.indexOf(looking)>=civicViewStart||['Grizzly Industrial','Hy-Vee','Red’s Giant Hamburg','Bass Pro Shops','Battlefield Mall'].includes(looking[0])
    const zoom=looking[0]==='Wells Tire & Auto'?.31:medical?sat((d-58)/374,.015,.29):roadSights.indexOf(looking)>=civicViewStart&&h>2?sat((d-31)/159,.03,.35):shop?sat(1-24/(d+6),.11,world.cam.aspect<1?.52:.64):sat((d-30)/560,.04,world.cam.aspect<1?.53:.66)
    detail={angle,zoom,shop,pitch:.062+Math.atan2(h-1.78-(p.lift||0),d),smooth:1}
   }
 }
 const label=looking?(ride?.film?.auto?looking[0]+' · Back':'Back to road'):!overview&&sight?sight[0]:''
 const el=$('glance')
 el.hidden=!label
 if(label&&$('seePlace').textContent!==label){
   $('seePlace').textContent=label
   el.setAttribute('aria-label',looking?label:'Look at '+label)
 }
 return detail
}
$('glance').onclick=()=>{
 if(phase!=='road'||layer||!driverCamera())return
 if(ride?.film){ride.film.auto=false;ride.film.wait=Math.max(ride.film.wait,8)}
 looking=looking?null:sight;glanceAt=4.2
}
function endCamera(){
 van?.indicate?.(0);cabin?.indicate?.(0)
 if(ride)ride.aircam=null
 $('crossPlate').hidden=true
 sight=looking=null;$('glance').hidden=true;cabin?.reset()
 if(cabin)cabin.root.visible=false
 if(world?.cam){world.cam.near=.16;world.cam.updateProjectionMatrix()}
 if(van)van.root.visible=true
 $('drive').classList.remove('inCab')
 $('view').hidden=true;$('location').hidden=true
}
function cameraUI(){
 world?.resetGraphicsHistory?.()
 const seat=driverCamera(),sky=!!ride?.aircam
 if(ride?.film){ride.film.auto=false;ride.film.wait=Math.max(ride.film.wait,5)}
 sight=looking=null;$('glance').hidden=true;cabin?.reset()
 $('view').hidden=false;$('location').hidden=true
 $('view').setAttribute('aria-label',sky?'Switch to driver’s seat':seat?'Switch to outside view':'Switch to overhead vehicle camera')
 $('view').innerHTML=icon(sky?'wheel':seat?(van?.charger?'charger':'van'):'cam')+'<span>'+(sky?'Driver':seat?'Outside':'Overhead')+'</span>'
 if(seat)$('drive').classList.add('inCab')
 else $('drive').classList.remove('inCab')
}
function toggleCamera(){
 if(ride?.motor)return
 if(state!=='drive'||layer||phase!=='road')return
 if(!ride)return
 let seat=driverCamera()
 if(ride.aircam){ride.aircam=null;seat=true}
 else if(!seat)ride.aircam=makeFlight(ride.path)
 else seat=false
 if(van?.charger)tourSeat=seat
 else save.driver=seat
 orbit=0;drag=null;persist();cameraUI()
 if(ride)ride.view=undefined
}
$('view').onclick=toggleCamera
function cleanup(){
 globalThis.helmReset?.()
 bus.holdMusic(true)
 if(tourLot){Shop.release(tourLot.root);tourLot=null}
 if(phase==='spot')closeSpot()
 airEnd()
 $('shotFinder').hidden=true
 stroll=null;$('squareView').hidden=true
 endCamera()
 taskSpeed(false);collapseGPS()
 $('navigator').hidden=true;serial++;settling=false;site?.dispose();site=null;if(van)Shop.release(van.root);van=null;busy=null;phase='';ride=null;snaps=[];proofFrame='';beforeFrame='';bus.stop()
}
// One continuous camera track over the brick ring. The camera descends
// for the shop windows, rises to include the cornices and has no edits.
// The tour has no effect on the Hand's parked position or active jobs.
const squareViews=[
 ['The fountain',26.35,2.47,4.8,14.4,3.35,-2.5],
 ['Holland Building',26.84,2.85,-5,39.5,9.4,-23.1],
 ['Historic Fox',26.9,2.44,-33.1,32.9,5.94,-52.9],
 ['History Museum',18,3.91,-38.3,9.3,8.97,-53],
 ['Landers State Office',-3.3,9.9,-42.87,-28.4,15.4,-53.8],
 ['Heer’s',-21.3,13.7,-42.83,-52,18,-35],
 ['Park Central Square',-38.1,22.8,-36,-2,1,-5],
 ['The pavilion',-42,3.34,-21,-25,3.28,-30],
 ['The Golden Girl',-40.97,1.82,1.78,-53.4,3.02,2.1],
 ['Woolworth Building',-40.7,2.87,12.4,-53.65,4.9,14.8],
 ['Park Central Library',-32.7,1.82,23.9,-38.05,3.58,35.17],
 ['The Coffee Ethic',-21.48,1.77,25.2,-27.61,3.23,35.2],
 ['Park Central Office',4.71,2.59,25.48,14.48,4.05,35.65],
 ['East storefronts',18.49,2.1,24.49,36.9,4.37,15.29],
 ['Civil Kitchen',24.87,2.09,13.12,37,4.38,5.95]
]
let stroll=null
function beginSquare(studio=false,shot=0){
 const charger=!!van.charger
 const views=charger?chargerViews:studio?studioViews:squareViews
 $('squareView').classList.toggle('studio',studio)
 $('squareView').setAttribute('aria-label',charger?'Charger exterior tour':studio?'Human Hands studio tour':'Park Central Square tour')
 $('viewTitle').textContent=charger?(van.purple?'Cheryl’s purple Charger':'My black Charger'):studio?'Human Hands':'Park Central Square'
 const path=charger?null:new THREE.CatmullRomCurve3(views.map(([,x,y,z])=>new V(x,y,z)),true)
 const still=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches
 stroll={path,views,studio,charger,t:shot,hold:still||shot>0,to:null,tilt:0,label:-1,cut:still,stillFrame:null}
 if(studio&&!charger)tourLot=companyLot(world.scene)
 if(charger)van.place({x:-396.87,z:-2186.91,lift:.07},-PI+.109,0,false)
 van.root.visible=charger;phase='square';orbit=0;lastFrame=performance.now()
 $('panel').hidden=true;$('walkpad').hidden=true;$('padnote').hidden=true
 $('load').hidden=true;$('squareView').hidden=false
 bus.city('square');squareFrame(0)
}
function squareControl(dir){
 const f=stroll
 if(!f)return
 if(!dir){f.hold=!f.hold;f.to=null}
 else{
    f.to=dir>0?Math.floor(f.t+.025)+1:Math.ceil(f.t-.025)-1
    if(f.cut){f.t=f.to;f.to=null}
    f.hold=true
 }
 orbit=0;f.tilt=0
}
function squareFrame(dt){
 const f=stroll,n=f.views.length
 // When the camera is held the canvas keeps its last frame. Repaint on
 // navigation, a drag or a new backing-store size, including orientation changes.
 const resized=world.size(f.studio?2:false)
 if(f.studio&&dt>.28)f.cut=true
 if(!drag&&dt>0){
   if(f.to!=null){
     const gap=f.to-f.t
     f.t+=sat(gap,-dt*.38,dt*.38)
     if(Math.abs(gap)<dt*.38+.0001)f.to=null
   }else if(!f.hold)f.t+=dt/7.6
   if(!f.hold||f.to!=null){
     orbit*=Math.exp(-dt*1.8);f.tilt*=Math.exp(-dt*1.8)
   }
 }
 const settled=f.studio&&f.hold&&f.to==null
 if(settled&&!resized&&f.stillFrame?.t===f.t&&f.stillFrame.orbit===orbit&&f.stillFrame.tilt===f.tilt)return
 f.stillFrame=settled?{t:f.t,orbit,tilt:f.tilt}:null
 const time=(f.t%n+n)%n,i=Math.floor(time),j=(i+1)%n,t=time-i
 const u=.16*t+.84*ease(t),w=ease(sat((t-.1)/.8))
 const a=f.views[i],b=f.views[j],cam=world.cam
 if(f.charger){
  chargerLens(cam,a,b,w,orbit,f.tilt)
  world.render({x:cam.position.x,z:cam.position.z,fieldView:true,studioView:true},elapsed,dt,false,false)
 }else{
  const p=f.path.getPoint((i+u)/n)
  if(f.studio){
   // Keep the two close shots in the walkway. Ease over the vehicle roofs
   // when crossing the lot. Never send the camera through a parked car.
   p.set(mix(a[1],b[1],u),mix(a[2],b[2],u),mix(a[3],b[3],u))
   const over=ease((p.x+400.27)/.92)*ease((-392.86-p.x)/1.45)
   const vanZone=ease((4.54-Math.abs(p.z+2183.32))/1.58)
   p.y=Math.max(p.y,mix(1.72,2.36+vanZone*1.37,over))
  }
  const yaw=v=>Math.atan2(v[1]-v[4],v[3]-v[6])
  const pitch=v=>Math.atan2(v[5]-v[2],Math.hypot(v[1]-v[4],v[3]-v[6]))
  cam.position.copy(p);cam.fov=cam.aspect<.77?74:cam.aspect<1.23?64:53
  cam.near=.12;cam.updateProjectionMatrix()
  cam.rotation.set(sat(mix(pitch(a),pitch(b),w)+f.tilt,-1.31,1.31),angleTo(yaw(a),yaw(b),w)+orbit,0,'YXZ')
  if(f.studio)studioLens(cam,p,a,b,w,orbit,f.tilt)
  world.render({x:p.x,z:p.z,fieldView:true,studioView:f.studio},elapsed,dt,false,true)
 }
 const label=w<.5?i:j
 if(f.label!==label){
   $('sqName').textContent=f.views[label][0]
   $('sqNumber').textContent=(label+1)+' / '+n
   f.label=label
 }
 const word=f.hold?'Play':'Hold'
 if($('sqHold').textContent!==word)$('sqHold').textContent=word
 $('sqLine').style.width=(time/n*100)+'%'
}

let tourIndex=0
const tourEnds=['Republic Rd','Battlefield Rd','Glenstone Ave','Republic Rd','Route FF','Glenstone Ave','Kansas Expy','Republic Rd','Battlefield Mall','West Bypass','W College St','Glenstone Ave','Bass Pro Shops','Battlefield Mall','Battlefield Mall','S Campbell Ave','S Glenstone Ave','S National Ave','E Republic Rd','E Battlefield Rd','E Republic Rd','E Republic Rd','W Atlantic St']
// Generated by qa/planner.cjs: seconds at 1×, air seconds, road and air metres, road seconds at 2×, 4× and 8×.
const tourStats={"visit74":[302,596,16280,16280,160,94,65],"visit75":[471,1136,31145,31145,247,142,94],"0":[422,421,26416,11585,218,124,83],"1":[422,344,28317,9462,218,123,80],"2":[325,280,19010,7694,168,95,63],"3":[532,419,30132,11536,274,158,107],"4":[615,361,38210,9937,315,178,118],"5":[333,285,19058,7849,171,97,64],"6":[278,264,11234,6771,151,94,68],"7":[421,304,21583,8200,220,130,89],"8":[423,291,21892,8010,222,131,91],"9":[425,283,25454,7794,220,127,85],"10":[402,295,19924,7905,212,125,85],"11":[529,327,32540,8998,270,151,99],"12":[334,215,16129,5903,180,110,79],"13":[398,274,19972,7547,207,119,81],"14":[461,289,26552,7950,240,139,95],"15":[415,401,19650,11015,222,134,95],"16":[405,251,21031,6903,212,124,85],"17":[544,382,30485,10516,283,162,108],"18":[462,426,24413,11719,240,140,97],"19":[446,362,22798,9959,235,140,99],"20":[517,415,27376,11413,268,155,106],"21":[403,237,21237,6530,210,122,84],"22":[90,45,2354,932,52,36,28],"visit2":[135,215,5637,5637,72,44,32],"visit10":[166,283,7667,7667,88,53,38],"visit7":[165,263,7032,7032,88,54,39],"visit16":[263,449,12161,12161,140,85,60],"visit17":[276,449,12167,12167,147,90,65],"visit24":[305,553,15016,15016,160,95,66],"visit35":[438,834,22798,22798,227,132,91],"visit56":[48,63,1619,1619,26,16,12],"visit58":[224,371,10032,10032,118,70,49],"visit57":[119,176,4716,4716,65,42,33],"visit12":[56,71,1817,1817,32,21,16],"visit37":[274,473,12839,12839,144,86,60],"visit60":[266,460,12534,12534,138,79,53],"visit18":[90,133,3538,3538,50,32,23],"visit23":[137,218,5871,5871,73,44,31],"visit39":[149,249,6712,6712,79,47,33],"main":[2462,5043,155873,138687,1260,708,466],"all":[5957,12201,341598,334245,3097,1789,1213]}
const tourChoice={car:'black',road:'visit16',air:'loop',roadRate:1,airRate:1}
let tourLot=null,otherCab=null
function tourTime(t){
 t=Math.max(1,Math.round(t))
 return (t>=3600?Math.floor(t/3600)+' hr ':'')+(t>=60?Math.floor(t%3600/60)+' min ':'')+(t%60?t%60+' sec':'')
}
function tripInfo(k,air,rate=1){
 if(isOrbit(k)){const path=k==='loop'?cityFlight:regionalFlight;return tourTime(path.touchdown/rate+path.length-path.touchdown)}
 if(k==='freight')return tourTime(freightFlight.length/(railSpeed*1.125*rate)+44.65)
 if(k==='show')return tourTime((airCircuit.length/1.25+tourStats.all[1])/(.9*rate)+44.65)
 const stats=tourStats[k]
 if(air)return tourTime(stats[1]/(.9*rate)+44.65)
 const roadTime=rate===1?stats[0]:stats[3+Math.log2(rate)]
 return tourTime((roadTime??stats[0]/rate)/.9+3)
}
function tripPanel(air){
 const key=air?'air':'road',selected=tourChoice[key]
 const option=(k,title)=>'<option value="'+k+'" '+(selected===String(k)?'selected':'')+'>'+title+' · '+tripInfo(k,air)+'</option>'
 return '<section class="tripPlan">'+(air?'':'<div class="paintPick" aria-label="Choose a Charger">'+['black','purple'].map((c,i)=>'<button type="button" data-do="paint'+i+'" aria-pressed="'+(tourChoice.car===c)+'"><i></i>'+(i?'Cheryl’s purple Charger<small>Borrow Cheryl’s car · CHERYL</small>':'My black Charger<small>Drive my car · J DAWGS</small>')+'</button>').join('')+'</div>')+
 '<label>Destination or route · times at 1×<select id="tripStop">'+
 (air?option('loop','Downtown skyline loop · '+cityFlight.shots.length+' stops')+option('regional','Greater Springfield loop · '+regionalFlight.shots.length+' stops')+option('freight','Follow the freight train')+option('show','Landmarks and all routes'):'')+
 '<optgroup label="Round trips from J-Dawgs">'+visitIds.map(i=>option('visit'+i,airCircuit.positions.find(p=>p.index===i).title)).join('')+'</optgroup>'+
 '<optgroup label="Continuous tours">'+option('main','10 main roads')+option('all','All 23 routes')+'</optgroup>'+
 '<optgroup label="Scenic routes">'+tours.map(([name],i)=>option(i,name)).join('')+'</optgroup></select></label>'+
 '<p id="tripSummary"></p><label>Choose your time<select id="tripRate"></select></label>'+
 button(air?'Start flight':'Start Charger tour',air?'launchAir':'launchCar')+button(air?'Fly yourself':'Drive yourself',air?'pilotAir':'pilotCar','btn')+(!air?small('Game balance $'+balance()+' · Tickets $5 · Repairs up to $50'):'')+'</section>'
}
function wireTrip(air){
 const key=air?'air':'road',stop=$('tripStop'),rate=$('tripRate')
 function update(){
   const k=tourChoice[key],loop=isOrbit(k),round=!air||loop||k.startsWith('visit')
   const detail=round?'J-Dawgs Industries · round trip':k==='all'?'From North Main':k==='main'?'From Kearney Street':tours[k]?.[1]
   if(k==='show'||k==='freight'){
     $('tripSummary').textContent=k==='show'?'From North Main · '+airCircuit.positions.length+' destinations and '+droneOrder.length+' routes':'From Commercial Street · '+miles(freightFlight.length)
   }else $('tripSummary').textContent=detail+' · '+miles(loop?(k==='loop'?cityFlight:regionalFlight).distance:tourStats[k][2+Number(air)])
   rate.innerHTML=(air?[.5,1,2,4,8]:[1,2,4,8]).map(r=>'<option value="'+r+'" '+(tourChoice[key+'Rate']===r?'selected':'')+'>About '+tripInfo(k,air,r)+' · '+r+'×</option>').join('')
 }
 stop.onchange=()=>{tourChoice[key]=stop.value;update()}
 rate.onchange=()=>{tourChoice[key+'Rate']=+rate.value}
 update()
}
function launchCharger(k,self=false){
 if(!fullEdition)return taskLibrary()
 tourChoice.road=k
 tourIndex=tours[k]?+k:22
 accept(true,true,false,{round:k,self})
}
function cityTours(){
 if(chargerOnly){
   popup('tour',eyebrow('Hustle City Arcade · Free demo')+heading('Charger tour')+
    '<img class="chargerArt" alt="Black Human Hands Charger at Fire Station 2" src="charger-cover.webp" width="1672" height="941">'+
    tripPanel(false)+small('Drag to look around or tap Outside to see your Charger.')+
    '<a class="btn" href="'+arcadeHub+'">Back to the arcade</a>',false)
   wireTrip(false);return
 }
 if(!fullEdition)return taskLibrary()
 popup('tour',eyebrow('J-Dawgs Industries · Springfield')+heading('Charger tour')+
 tripPanel(false)+button('Plan a drone flight','flyList','btn')+
 '<button type="button" class="lookSwitch" aria-pressed="'+scenicEnabled()+'" data-do="cinema">'+icon('wheel')+'Monument glances at 1× <b>'+(scenicEnabled()?'On':'Off')+'</b></button>'+
 small('Drag to look around or tap Outside to see your Charger. Your other car stays at J-Dawgs.')+
 '<h4>Parked car walkaround</h4>'+small('Stay at Fire Station 2 for a close look at the selected Charger. The driving tour above follows your chosen route.')+button('View the car at Station 2','charger','btn')+button('Human Hands studio','studio','btn')+(typeof location==='undefined'||location.protocol==='file:'?'':button('View Blender showroom','showroom','btn'))+button('Park Central Square','square','btn')+button('Home','home','textbtn')+button('Back to jobs','board','textbtn'))
 wireTrip(false)
}
function mountVehicle(tour,squareOnly=false){
 van=tour&&(!squareOnly||squareOnly==='charger')?Charger(world.scene,tourChoice.car==="purple"):Van(world.scene,save.skin)
 tourSeat=true;cabin=van.charger?(van.purple?otherCab:srtCab):jobCab
 $('mapFollow').textContent=van.charger?'Follow Charger':'Follow van'
 van.root.traverse(m=>{if(m.isMesh)m.castShadow=false})
}
function accept(tour=false,direct=false,squareOnly=false,order=null,air=null){
 if(order?.round&&save.pendingReport)return meetBoss()
 if(chargerOnly&&(!tour||air||squareOnly)||droneOnly&&!air)return
 if(!fullEdition&&tour&&!air&&(!squareOnly||squareOnly==='charger'))return taskLibrary()
 if(!tour&&!direct&&job&&!job.yard&&job.stopId!==parked()?.id&&!linksAt().some(([k])=>k===job.stopId)){
    chooseGig(job.id,false,false,allStops[job.stopId]);return
 }
 // Speed-up belongs to this trip. Both legs of a pickup share it.
 driveRate=1
 save.played=true;persist();wake();cleanup();showScreen('drive')
 if(tour)job=null
 $('loadText').textContent=air?.self?'Getting the cockpit ready':air?'Preparing the drone tour':tour?(squareOnly&&squareOnly!=='charger'?'Preparing Springfield':'Getting the Charger ready'):'Getting the van ready'
 let token=serial;settling=false;phase='loading';$('load').hidden=false;$('panel').hidden=true;$('walkpad').hidden=true;$('pins').replaceChildren()
 $('location').hidden=true
 target=allStops[job?.stopId]||stopFor(job?.id??3)
 bus.fx('tick',.172)
 requestAnimationFrame(()=>requestAnimationFrame(async()=>{
  if(air?.score)air.score.loaded=await air.score.ready
  if(token!==serial)return
  if(air?.score&&!air.score.loaded){location.href='grant-avenue.mp4';return}
  if(!world){
   // Canvas labels take a snapshot of the font at creation time.
   const fonts=document.fonts
   await Promise.allSettled([
    emblem&&!emblem.naturalWidth?emblem.decode():null,
    detailImage.decode?.(),setsImage.decode?.(),
    fonts?.load('48px Anton'),fonts?.load('700 24px DM'),fonts?.load('700 67px Manrope'),
    ...studioMedia.map(i=>i.decode?.())
   ])
  }
  if(token!==serial)return
  try{
   if(!world)world=new City($('world'),{defer:true})
   if(world.ready)await world.ready
   if(token!==serial||phase!=='loading')return
   if(air&&world.prepareFlight){
     air=planAerial(air)
     await prepareTour(air,()=>token!==serial||phase!=='loading')
     if(token!==serial||phase!=='loading')return
   }
   if(air){beginAerial(air);return}
   mountVehicle(tour,squareOnly)
   // A direct job link starts in the destination bay and keeps the normal exit and controls.
   here=direct?(tour?null:target):allStops[save.vanPos]||null
   settling=true
   try{
    if(squareOnly)beginSquare(squareOnly!==true,squareOnly==='workstation'?2:squareOnly==='dispatch'?4:0)
    else startRoute(target,order)
    await openScene(()=>token!==serial||!['road','square'].includes(phase))
   }finally{if(token===serial)settling=false}
  }catch(e){if(token===serial){if(air?.score)location.href='grant-avenue.mp4';else trouble(e)}}
 }))
}
// Keep the loading cover up while the first view does its one-time work, so the
// player never sees it as a stutter. Nothing moves until the cover lifts.
let settling=false
async function openScene(cancelled){
 if(cancelled())return
 $('load').hidden=false
 if(phase==='road'&&!ride.motor)drive(0)
 const frame=()=>{
   if(phase==='road')world.size(studioClose(ride.motor||ride.pose)?2:false)
   if(phase==='square')squareFrame(0)
   else if(ride.motor)helmFrame(0)
   else drive(0)
 }
 try{await world.settle?.(frame,ride?.motor||ride?.pose||world.cam.position,cancelled)}
 catch(error){console.warn('Scene preparation skipped',error)}
 if(cancelled())return
 $('load').hidden=true
 pace.reset();globalThis.jdFrameMeter?.(null);lastFrame=performance.now()
}
function trouble(e){
 console.error(e);if(state!=='drive'||phase==='unavailable')return
 phase='unavailable';stopMotion();$('load').hidden=true
 if(fullTourOnly){
   popup('error',eyebrow('Springfield Drone Tour')+heading('The full tour could not start')+'<p>Please try again in a recent browser with WebGL and hardware acceleration enabled.</p>'+button('Retry Full Tour','retry'),false)
   return
 }
 if(liveDemo){
   const video=document.createElement('video')
   video.muted=true;video.playsInline=true;video.controls=true;video.loop=true;video.autoplay=true
   video.poster='downtown.webp';video.src='flight.mp4'
   video.setAttribute('aria-label','Recorded Springfield drone highlights')
   video.style.cssText='position:fixed;inset:0;width:100%;height:100%;object-fit:contain;background:#081c18;z-index:100'
   document.body.append(video)
   video.play().catch(()=>{})
   return
 }
 popup('error',eyebrow('Springfield Shift')+heading('3D could not start')+'<p>Open the game in a recent browser with WebGL and hardware acceleration enabled.</p>'+(typeof location==='undefined'||location.protocol==='file:'?'':button('Watch the drone flight','airVideo')+button('Play mowing without 3D','lightMow','btn')+button('See the J-Dawgs showroom','showroom','btn'))+button('Retry','retry','btn')+button('Back to jobs','board','btn'),false)
}
// Every tick is driven on screen, in order, from the saved parking bay.
// Use a fixed clock to predict arrivals, including braking and signals.
const reelHz=60
function jobDrive(path){
 const probe={path,s:0,v:0,plan:streetPlan(path)},stations=[0]
 let ticks=0
 while(probe.s<path.length){
   advanceDrive(probe,normalDrive/reelHz,1/reelHz)
   stations.push(probe.s);ticks++
   if(ticks>300000)throw Error('Unreachable curb')
 }
 const duration=Math.max(20,ticks/reelHz),shown=ticks
 const angle=new Float32Array(shown),slow=new Float64Array(shown+1)
 const sample=driveLine(path).sample
 const headings=new Float32Array(3*(ticks+1))
 function track(i,p){
   const h=Math.atan2(p.dx,p.dz)
   headings[i*3]=h;headings[i*3+1]=h+p.leadYaw;headings[i*3+2]=p.lookDown
 }
 let at=0,a=sample(0)
 track(0,a)
 for(let i=0;i<shown;i++){
   const b=sample(stations[++at]),heading=angleDiff(Math.atan2(a.dx,a.dz),Math.atan2(b.dx,b.dz))
   angle[i]=Math.max(Math.abs(heading),Math.hypot(heading+b.leadYaw-a.leadYaw,a.lookDown-b.lookDown))
   track(at,b);a=b
 }
 for(let i=shown-1;i>=0;i--)slow[i]=slow[i+1]+Math.max(duration/shown*.26,angle[i]/.44)
 // Reserve extra time for the Square and other tightly curved trips.
 // Spend that time on the actual corners, never a hold or transition.
 const length=Math.max(duration,Math.min(39.55,slow[0]*1.03))
 return {duration:length,ticks,shown,angle,slow,headings,time:0,last:0,elapsed:0,spare:0,lag:0}
}
function playJobDrive(r,dt,rate=1){
 const clip=r.clip,step=clip.duration/clip.shown
 // Slow first renders must count against the trip, even if a shader
 // takes seconds to compile. Pay back a hitch over the remaining road
 // rather than missing the departure or silently losing real seconds.
 const pending=clip.lag+dt,room=Math.max(0,clip.duration-clip.time-pending)
 clip.lag=Math.max(0,Math.min(.26*room,pending-Math.min(1.25,dt*1.28)))
 const visible=pending-clip.lag
 let budget=visible+clip.spare,pos=clip.last,dtSim=0
 // On a slow display reserve a larger share of the *same* remaining
 // seconds for corners, taking it from the straights. Smooth changes
 // between frame rates never skip part of a turn or stretch the trip.
 const low=sat((dt-.063)/.28),remaining=clip.duration-clip.time+clip.spare
 if(pos>=clip.shown)return 0
 const steady=remaining/(clip.shown-pos),curved=remaining/clip.slow[pos]
 let saved=0
 while(pos<clip.shown){
   const one=mix(steady,curved*(clip.slow[pos]-clip.slow[pos+1]),low)
   let cost=one
   if(rate>1){
     const q=r.plan.signals[r.plan.light],sign=r.plan.controls[r.plan.sign]
     cost=Math.max(one/rate,clip.angle[pos]/Math.min(1.94,.141/Math.max(.001,dt)))
     if(q?.wait&&!q.released&&q.stop-r.s<85)cost=Math.max(cost,step/2.65)
     if(sign&&sign.stop-r.s<48||r.path.length-r.s<25)cost=Math.max(cost,step/1.4)
     cost=Math.min(one,cost)
   }
   if(dt>(rate>1?.09:.35)&&pos>clip.last){
     const h=clip.headings,i=clip.last*3,j=(pos+1)*3
     // Bound the angle of a rendered frame at every selected speed.
     // Spread the reserved time across the rest of the trip.
     if(Math.abs(angleDiff(h[i],h[j]))>.204||Math.hypot(angleDiff(h[i+1],h[j+1]),h[i+2]-h[j+2])>.204){
       saved-=budget;budget=0;break
     }
   }
   if(budget+1e-9<cost)break
   budget-=cost;saved+=one-cost
   dtSim+=advanceDrive(r,normalDrive/reelHz,1/reelHz)
   pos++
 }
 clip.spare=Math.max(0,budget)
 clip.elapsed+=dt
 clip.last=pos
 clip.time=Math.min(clip.duration,clip.time+visible+saved)
 return dtSim
}

function startRoute(t,order=null){
 pass=0;needCut=true
 bus.coast();site?.dispose();site=null;busy=null;orbit=0;target=t;beforeFrame=''
 phase='road';elapsedPhase=0;$('panel').hidden=false;$('pins').replaceChildren();$('walkpad').hidden=true
 $('padnote').hidden=true;$('world').style.cursor='grab'
 if(here===target&&job){park();return}
 let path=job?itinerary(here,target):order?.round?companyRoute(order.round,van.purple):order?springfieldTour(order):sightseeing(tourIndex,here)
 collapseGPS()
 van.root.visible=true;van.driver(true);ride=null;cameraUI()
 ride={s:0,path,v:0,plan:streetPlan(path),passes:planTraffic(path,!!here,!!job),clip:job?jobDrive(path):null}
 if(order?.round){
   driveRate=tourChoice.roadRate
   tourLot=companyLot(world.scene,tourChoice.car)
 }
 if(van.charger&&scenicEnabled())ride.film={seen:new Set(),wait:2,auto:false}
 bus.city('cab');lastFrame=performance.now()
 $('brief').textContent=job?(here?.title||target.road):tours[tourIndex][0]
 $('command').innerHTML='<button id="rate" aria-label="'+rateHint()+'" data-do="rate">'+rateName()+'</button>'+(job?'':button('End tour','endDrive','skipbtn'))
 $('navigator').hidden=false;$('panel').className='road';$('phase').textContent=job?'On the way':'Scenic drive';$('progress').style.width='0%'
 globalThis.helmOffer?.(!!(order?.self||job?.self))
}
// Route angles use east and south. Time the relay in real seconds even on fast drives.
function turnFlash(r,now,destination,from){
 const left=r.path.length-r.s
 const turn=r.path.steps.find(q=>q.s>=r.s-9&&!q.round&&(q.keep||q.exit||q.leaving||Math.abs(q.angle)>.32))
 let side=0
 if(turn&&turn.s-r.s<Math.max(31,r.v*3.4)){
   side=turn.keep?turn.keep==='left'?-1:1:turn.leaving||turn.exit?1:Math.sign(turn.angle)
 }
 if(from&&r.s<16)side=-Math.sign(from.side)
 if(destination&&left<36&&(!turn||turn.s-r.s>left-10))side=Math.sign(destination.side)
 if(r.indicator!==side){r.indicator=side;r.blinkStart=now}
 return (now-r.blinkStart)%.68<.36?side:0
}
function drive(dt,workClock=dt,parkNow=false){
 const {path}=ride,len=path.length
 // One clock for the entire street. Give an intentional window look a
 // moment to settle, then return to the selected pace.
 const pace=driveRate*neighborhoodPace(ride,path.destination&&!looking?1:driveRate)
 const speed=looking?(ride.film?.auto?mix(pace,1,glanceWeight()):1):pace
 if(tourLot)tourLot.root.visible=studioClose(ride.pose)||ride.s<120||len-ride.s<120
 if(path.destination&&ride.s>=len){
   ride.hold=(ride.hold||0)+dt
   if(ride.hold>2.8){park();return}
 }
 // The integrator already substeps the physics. Give it the whole display
 // interval so turn, stop-line and parking limits apply to the visible frame.
 const seconds=parkNow?0:ride.clip?playJobDrive(ride,workClock,driveRate):advanceDrive(ride,dt*speed,dt)
 const left=len-ride.s
 if(ride.s>=len&&!path.destination){
   $('takeWheel').hidden=true
   if(job&&van.ledMap&&vanDisplay&&!vanDisplay.failed&&!vanDisplay.paused){
     endCamera();collapseGPS();bus.coast()
     van.place(target.park,target.yaw-PI/2,0,target.id===9)
     phase='spot';elapsedPhase=0;drag=null;orbit=0
     $('drive').classList.add('showSpot')
     $('skipSpot').hidden=false
     spotStarted=false
     spotFrame(0)
   }else park()
   return
 }
 const center=path.smooth(ride.s,0,3.2)
 let p=driverPosition(path,ride.s,here,job),a=Math.atan2(-p.dx,-p.dz)
 if(ride.s>2.5&&!ride.shift){ride.shift=true;bus.fx('shift',.139)}
 if(job&&left<5)a=angleTo(a,target.yaw-PI/2,ease(1-left/5))
 trackEncounter(ride,p,seconds)
 van.place(p,a,0,job&&target.id===9,ride.v,seconds)
 let cam=world.cam,ar=cam.aspect,portrait=sat((1-ar)*2.06)
 let tail=driverPosition(path,ride.s-5.6,here,job)
 let bend=sat(angleDiff(a,Math.atan2(tail.x-p.x,tail.z-p.z))*.39,-.385,.385)
 const arrival=job?ease((16-left)/15.67):0
 const landmark=cityAngle(center,a,job?.scenic)
 if(!job&&Math.abs(p.x+427)<132&&Math.abs(p.z+2278)<155){landmark.offset=0;landmark.weight=0}
 const desired=mix(mix(bend+orbit,landmark.offset,landmark.weight),-.804,arrival)
 ride.view=ride.view===undefined?desired:mix(ride.view,desired,1-Math.exp(-dt*(arrival>.69?10.9:6.8)))
 let yaw=a+ride.view
 const side=Math.abs(sin(yaw-a))
 let dist=7.626-.305*portrait+side*(.525+portrait*2.004)-sat((ar-1.55)*2)*(.673+1.32*side*(1-side)*4)
 if(ar<.46)dist+=Math.min(2.82,(.46/ar-1)*(5.4+4.14*side))
 const wide=1-portrait
 const viewHeight=(van.charger?2.51:3.07)+Math.min(.441,ride.v*.027)-wide*(.32+landmark.weight*.818)
 let centerY=mix(1.7+portrait*.58+landmark.weight*(.22+wide*.146),1.621,arrival)
 if(van.charger){dist*=.84;centerY-=.54}
 cam.near=.16;cam.fov=57+9*portrait+wide*landmark.weight*7.5;cam.updateProjectionMatrix()
 cam.position.set(p.x+dist*sin(yaw),p.lift+mix(viewHeight,2.287,arrival),p.z+dist*cos(yaw))
 const lead=mix(.142,-.503,side*(1-side)*4*portrait)
 cam.lookAt(p.x-sin(a)*lead,p.lift+centerY,p.z-cos(a)*lead)
 if(path.chapters){
   const n=path.chapters.findLastIndex(c=>c.s<=ride.s)
   tourIndex=path.chapters[n].index
   $('phase').textContent='Tour · '+(n+1)+' / '+path.chapters.length
 }
 if(!job)$('brief').textContent=path.destination&&left<140?'J-Dawgs Industries':path.chapters?streetPrint(ride.path.roadName(ride.s)):landmark.weight>.42?landmark.name:path.destination||tours[tourIndex][0]
 if(driverCamera()){
   if(!cabin)cabin=van.charger?(van.purple?(otherCab??=ChargerCab(world.scene,true)):(srtCab??=ChargerCab(world.scene))):(jobCab??=DriverCab(world.scene))
   van.root.visible=false;cabin.root.visible=true
   const keyLook=(keys.arrowleft||keys.a?1:0)-(keys.arrowright||keys.d?1:0)
   if(!drag)orbit=mix(orbit,0,1-Math.exp(-dt*3.3))
   const detail=viewSights(p,a,dt)
   // The outfield wall hides the diamond from a seated driver. A deliberate
   // tap cuts to a short moving shot from behind home plate. The van and
   // GPS continue advancing on the same street during the cutaway.
   if(!van.charger&&looking?.[5]){
     const [x,z,deg,L]=looking[5],A=deg*PI/180,C=cos(A),S=sin(A)
     const t=ease(1-glanceAt/4.2),D=L*(1.63+.44*portrait),side=L*(.65-.98*t)
     cam.position.set(x-C*D-S*side,L*(2.28+portrait*.46+t*.39),z-S*D+C*side)
     cam.near=.42;cam.fov=49+24*portrait;cam.updateProjectionMatrix()
     const aim=L*(1.55-.28*portrait)
     cam.lookAt(x+aim*C,0,z+aim*S)
     p.fieldView=true
     cabin.root.visible=false;van.root.visible=true;cabin.reset()
   }else cabin.render(cam,p,a,path,ride.s,ride.v,dt,detail?.angle??(keyLook?keyLook*1.4:orbit),detail)
 }else{
   if(cabin)cabin.root.visible=false
   van.root.visible=true
 }
 if(path.destination&&(ride.s<7||left<8)){
   if(cabin)cabin.root.visible=false
   van.root.visible=true
   cam.position.set(-381.2,4.6,-2183)
   cam.lookAt(-397,1.35,-2183)
   cam.fov=Math.max(48,Math.atan(7.8/(15*ar))*360/PI);cam.updateProjectionMatrix()
 }else if(ride.aircam){
   ride.aircam.s=ride.s
   flyCamera(ride.aircam,cam,dt)
   p.fieldView=true;p.air=true
 }else northMainView(p,cam,dt)
 const mph=Math.round(ride.v/.44704)
 if(mph!==ride.mph){ride.mph=mph;$('speedometer').textContent=mph+' mph'}
 const previousNext=ride.next,previousRoad=ride.on
 ride.pose=p;guidance(ride)
 const paintGPS=ride.mapAt===undefined||previousNext!==ride.next||previousRoad!==ride.on||elapsed-ride.mapAt>(overview&&!ride.mapLevel?.092:driveRate>=4?.016:.033)
 if(paintGPS)ride.mapAt=elapsed
 if(job){
   const title=left<22?target.title:here&&ride.s<24?'Leaving '+here.title:landmark.weight>.33?landmark.name:target.id===8?'Sign pickup':job.place
   if($('brief').textContent!==title)$('brief').textContent=title
 }
 $('progress').style.width=(ride.s/len*100)+'%'
 if(job)$('phase').textContent=left<17?'Pulling in':ride.s<24?'Rolling out':landmark.weight>.33?'Passing':'On the way'
 bus.city('cab');bus.loop('low',.124,.86+ride.v*.016);bus.loop('ride',ride.v*.0042,.87+ride.v*.011)
 const blink=turnFlash(ride,elapsed,job?target:null,here)
 van.indicate(blink)
 cabin?.indicate?.(blink)
 p.renderSpeed=ride.v
 p.signal=ride.signal
 p.traffic=crossCar(ride.signal)||movingCar(ride.passes,ride.s,p)
 world.render(p,elapsed,dt,false,false,null,driverCamera()?cabin?.reflect:null)
 if(paintGPS)mapOn($('navigator'),ride)
 if(!settling)$('load').hidden=true
}
let spotStarted=false
function closeSpot(){
 $('drive').classList.remove('showSpot')
 $('skipSpot').hidden=true
 world.cam.near=.16
 world.cam.updateProjectionMatrix()
}
function finishSpot(){
 if(phase!=='spot')return
 if(spotStarted&&typeof vanDisplay!=='undefined')vanDisplay?.skipArrival?.()
 spotStarted=false
 closeSpot()
 phase='road'
 park()
}
// Handle a press before a slow render or the last video frame can lose its click.
$('skipSpot').onpointerdown=e=>{
 if(e.isPrimary===false||e.button!==0||phase!=='spot')return
 e.preventDefault();e.stopPropagation();finishSpot()
}
$('skipSpot').onclick=finishSpot
function spotFrame(dt){
 if(phase!=='spot')return
 // Hold the complete driver's side for the full reel. Frame the plane of
 // the nearest mirror, leaving room for roof rails, bumpers and curb shadow.
 const {cam}=world
 world.size(2)
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches
 const t=still?1:ease(sat(elapsedPhase/.76))
 const width=Math.max(mix(6.5,6.25,t),3.74*cam.aspect)
 const distance=Math.max(5.7,width/cam.aspect*.82)
 const aim=new THREE.Vector3(-1.104,1.32-.17*sat((cam.aspect-1.24)*2.2),.025)
 cam.position.copy(van.root.localToWorld(aim.clone().setX(-1.104-distance)))
 cam.lookAt(van.root.localToWorld(aim.clone()))
 const slope=width/(2*distance*cam.aspect)
 // The lower rays on a phone meet the pavement well before the mirror.
 // Keep that pavement in frame and use the city's prop-only clearance
 // around the van center to remove obstructions on the driver's side.
 cam.near=Math.min(distance-.45,(cam.position.y-.25)/slope)
 cam.fov=360/PI*Math.atan(slope)
 cam.updateProjectionMatrix()
 const center=van.root.localToWorld(aim.setX(0))
 world.render({...target.park,commercial:true},elapsed,dt,true,false,center)
 if(!spotStarted&&t>=1){
   spotStarted=vanDisplay.arrival()
   if(!spotStarted){finishSpot();return}
 }
 // Allow a short decode delay, but never strand a job on stalled media.
 if(vanDisplay.failed||(spotStarted&&!vanDisplay.showingSpot)||elapsedPhase>9)finishSpot()
}
function park(){
 $('takeWheel').hidden=true
 if(phase!=='road')return
 endCamera();collapseGPS();$('navigator').hidden=true;$('load').hidden=true
 if(!job){
   const summary=ride.path.destination?'Back at J-Dawgs · '+miles(ride.path.length):ride.path.chapters?ride.path.chapters.length+' routes · '+miles(ride.path.length):''
   if(chargerOnly){board();cityTours()}else showScreen('home')
   if(summary)status('Tour complete · '+summary);return
 }
 const visits=save.visits||={}
 visits[target.id]=(visits[target.id]||0)+1
 save.recentStops=[target.id,...(save.recentStops||[]).filter(i=>i!==target.id)].slice(0,12)
 save.recentSets=[target.variant,...(save.recentSets||[]).filter(i=>i!==target.variant)].slice(0,6)
 van.driver(false);bus.coast();bus.fx('shift',.13,.905);here=target;save.vanPos=here.id;shuffle();persist();phase='exit';elapsedPhase=0;orbit=0;drag=null;world.size();setFov(true)
 site=Worksite(world,target,job,bus,status);site.arrivalRev=site.rev;site.capturePending=compareAtArrival(target,job);site.player.root.position.set(target.parkX+.91,.38,target.parkZ-.54)
 // The worksite label belongs to the on-foot scene. Only the GPS provides directions.
 $('navname').textContent=target.title;$('street').textContent=streetPrint(target.road);$('location').hidden=false;ride=null
 transitionUI('Arrived',job.person+' · '+job.title);foot(.001)
}
function transitionUI(name,desc){
 $('panel').className='transit';$('phase').textContent=name;$('brief').textContent=desc;$('command').replaceChildren();$('pins').replaceChildren();$('walkpad').hidden=true;$('padnote').hidden=true
}
let buttonRev=-1
function updateUI(force=false){
 if(!site||phase!=='walk'||(buttonRev===site.rev&&!force))return
 buttonRev=site.rev
 let interactive=!!site.choices.length&&!busy
 $('panel').className='work'+(interactive?'':' busy')
 $('phase').textContent=busy?busy.caption:site.progress||tierName(job.id)
 $('brief').textContent=site.info
 $('command').innerHTML=site.choices.map((o,i)=>'<button data-step="'+i+'" '+(interactive?'':'disabled')+'>'+(site.choices.length>1?'<i>'+(i+1)+'</i>':o.mode==='snap'?icon('cam'):'')+o.label+'</button>').join('')
 $('walkpad').hidden=!interactive||!!site.tools||site.mode==='inspect';$('padnote').hidden=!interactive||!!site.tools||site.active||site.time>7||site.mode==='inspect'
 $('pins').innerHTML=interactive&&site.choices[0]?.mode!=='snap'?site.choices.map((o,i)=>'<button class="pin" data-step="'+i+'" aria-label="'+o.label+'">'+(site.choices.length>1?i+1:'<svg viewBox="0 0 24 24" width="19" height="19"><path d="M5 9l7 7 7-7" stroke="currentColor" stroke-width="4" fill="none"/></svg>')+'</button>').join(''):''
}
const pinVector=new V()
function pins(){
 let els=$('pins').children,lim=$('panel').offsetTop-21,last=-200
 const rect=els.length?$('taskSpeed').getBoundingClientRect():null
 for(let i=0;i<els.length;i++){
  let q=site.choices[i].focus,o=els[i]
  pinVector.copy(target.world(q.x,q.z,q.y+.09)).project(world.cam)
  let x=(pinVector.x+1)*.5*innerWidth,y=(1-pinVector.y)*.5*innerHeight
  o.hidden=x<12||x>innerWidth-12||y<76||y>lim||(x>rect.left-19&&x<rect.right+19&&y>rect.top-19)||Math.abs(pinVector.z)>1||Math.abs(last-x)<33
  if(!o.hidden){o.style.transform='translate3d('+Math.round(x-16)+'px,'+Math.round(y-19)+'px,0)';last=x}
 }
}
let stepN=0
function stepSound(){
 const grass=[1,6,11].includes(target.id),n=stepN++
 bus.fx((grass?'sole':'tile')+(n%4),grass?.358:.323,.951+n%3*.039)
}
function take(which=0){
 if(layer||phase!=='walk'||busy||!site?.choices[which])return;stick=null;resetPad()
 let o=site.choices[which],p=site.player.root.position,path=[],mode=o.mode;orbit=0
 $('toast').classList.remove('show');$('toast').textContent='';tipTime=0
 if(o.via)path.push(...o.via)
 else if(o.z>target.parkZ-1.72&&p.z<target.parkZ-1.94)path.push([o.x,target.parkZ-2.14])
 else if(p.z>target.parkZ-1.48)path.push([p.x,target.parkZ-2.173])
 // Keep the cross-over behind counters, open stands and waiting customers.
 else if(Math.abs(o.x-p.x)>2.38&&Math.min(o.z,p.z)<1.72&&target.id!==1){
  let z=Math.max(o.z,p.z,2.48);if(p.z<z-.08)path.push([p.x,z]);if(o.z<z-.08)path.push([o.x,z])
 }
 if(!o.via&&target.id===9&&Math.abs(o.x-p.x)>3.6)path.push([p.x,4.31],[o.x,4.31])
 path.push([o.x,o.z])
 let duration=o.duration||({gather:1.07,place:1.026,tray:.918,serve:.865,build:1.36,point:.675,fixture:1.523,wipe:1.98,water:1.898,snap:1.47,cargo:.276,enter:.22,talk:.69,lift:.82,mow:.14,level:1.47,look:.21})[mode]||.59
 site.intent=o;site.fraction=0
 busy={o,path,mode,t:0,duration,acted:false,caption:mode==='snap'?'In-game camera':o.label+'  •  In progress'}
 updateUI(true)
}
// Tap-to-walk and direct controls use the same speed in metres per second.
// A load still slows the Hand down. Tool work keeps its own pace.
// A purposeful working walk, not a jog.
function walkPace(){return site.hold?1.42:1.72}
// People gather a turn and ease out of it. Nobody spins at a fixed rate.
function turnBody(actor,goal,dt,rate=4.3){
 const u=actor.userData,gap=angleDiff(actor.rotation.y,goal),wish=sat(gap*7.5,-rate,rate)
 u.spin=(u.spin||0)+sat(wish-(u.spin||0),-30*dt,30*dt)
 const by=u.spin*dt
 actor.rotation.y+=Math.abs(by)>Math.abs(gap)?gap:by
}
function actionStep(dt){
 let b=busy,o=b.o,actor=site.player.root,p=actor.position
 let v=0,kind='',power=0
 if(b.path.length){
  let [x,z]=b.path[0],dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz)
  if(o.turn&&!b.turned){
   const prevX=p.x,prevZ=p.z
   b.spin=(b.spin||0)+dt
   b.turned=o.turn(b.spin)
   return [Math.hypot(p.x-prevX,p.z-prevZ)/dt,'push',1]
  }
  if(o.mode==='mow'&&b.path.length===1&&!b.cutting){
   if(Math.abs(angleDiff(actor.rotation.y,o.angle))>.012){
    turnBody(actor,o.angle,dt);return [0,'',0]
   }
   actor.rotation.y=o.angle;o.startCut();b.cutting=true
  }
  const pushing=!!site.tools,max=pushing?(b.cutting?1.42:1.34):walkPace()
  const turn=Math.abs(angleDiff(actor.rotation.y,Math.atan2(dx,dz)))
  // Short approaches need a faster first step and a shorter braking interval.
  const want=b.path.length===1?Math.min(max,Math.sqrt(d*(pushing?4.2:4.8))+.1):max
  let speed=b.pace=Math.min(want*(1-.8*ease(turn/1.9)),(b.pace||.05)+dt*(pushing?2.6:3.4))
  let ds=Math.min(d,speed*dt);v=ds/Math.max(dt,.0001)
  if(d>.003){p.x+=dx*ds/d;p.z+=dz*ds/d;turnBody(actor,Math.atan2(dx,dz),dt)}
  // Round a corner the way anyone would, instead of walking to its exact point.
  if(d<=ds+.001){p.x=x;p.z=z;b.path.shift()}
  else if(!pushing&&!o.via&&b.path.length>1&&d<.24)b.path.shift()
 }else{
  const lookTurn=angleDiff(actor.rotation.y,o.angle)
  if(Math.abs(lookTurn)>.025){
    turnBody(actor,o.angle,dt)
    return [0,'',0]
  }
  actor.rotation.y=o.angle
  b.t+=dt;let t=sat(b.t/b.duration);kind=b.mode;power=sin(PI*t)
  if(kind==='wipe')power=.51-.49*cos(4*PI*t)
  if(kind==='talk')kind='wave'
  site.fraction=t
  if(!b.acted&&t>=(o.when??(b.mode==='lift'?.532:b.mode==='level'?.47:b.mode==='snap'?.902:.655))){
    b.acted=true;o.action()
    if(b.mode==='talk')bus.fx('tick',.102)
  }
  if(t>=1){
   busy=null;site.intent=null
   if(site.returnTrip){approachCab();transitionUI('Pickup complete','Deliver to Nia at Battlefield Mall.')}
   else if(!site.proof)updateUI(true)
  }
 }
 return [v,kind,power]
}
let drag=null,stick=null,frameEye=new V(),frameAim=new V(),needCut=true
function resetPad(){$('knob').style.transform='translate(0,0)'}
function manual(dt){
 if(site.tools||!site.choices.length||site.mode==='inspect'||site.mode==='cargo'){site.walkSpeed=0;return [0,'',0]}
 const actor=site.player.root,p=actor.position
 let x=stick?.x||Number(!!(keys.d||keys.arrowright))-Number(!!(keys.a||keys.arrowleft))
 let z=stick?.z||Number(!!(keys.s||keys.arrowdown))-Number(!!(keys.w||keys.arrowup))
 let l=Math.hypot(x,z)
 // Keep the center of the stick precise while reaching full pace at the rim.
 // Lean into the first step and out of the last one, over about a quarter
 // of a second, instead of switching between standing and full pace.
 const strength=l<.086?0:Math.min(l,1),goal=walkPace()*strength*(.65+.35*strength)
 const current=site.walkSpeed||0
 const speed=site.walkSpeed=current+sat(goal-current,-6.5*dt,4.6*dt)
 if(speed<.05&&!strength){site.walkSpeed=0;return [0,'',0]}
 const a=strength?Math.atan2(x,z)+orbit:site.walkHeading??actor.rotation.y,d=dt*speed
 site.walkHeading=a
 function can(u,v){
  let nearRear=u<target.parkX-2.934
  if(Math.abs(u)>((target.id===9||target.id===8||target.id===5)?7.483:6.54)||v<.84||v>target.parkZ-(nearRear?.57:1.516))return false
  for(let b of site.walls)if(Math.abs(u-b.x)<b.w*.5+.242&&Math.abs(v-b.z)<b.d*.5+.23)return false
  return true
 }
 let a1=p.x,b1=p.z
 if(can(a1+sin(a)*d,b1))p.x+=sin(a)*d
 if(can(p.x,b1+cos(a)*d))p.z+=cos(a)*d
 turnBody(actor,a,dt,5)
 return [Math.hypot(p.x-a1,p.z-b1)/dt,'',0]
}
function look(x,y,z,u,h,v,dt,snap=false){
 let t=snap||needCut?1:1-Math.exp(-dt*6.19)
 frameEye.lerp(target.world(x,z,y+.09),t);frameAim.lerp(target.world(u,v,h+.09),t)
 world.cam.position.copy(frameEye);world.cam.lookAt(frameAim);needCut=false
}
// Absolute time, shared by exit and return. Feet move one at a time from
// the footwell, to the textured sill, to the sidewalk. The contact frames
// also trigger the sound, even when the browser skips over a frame.
// Keep the contact keys in pose time. Slower wall time lets the driver
// check the sidewalk, transfer weight, then pull the door closed.
const cabSeconds=4,cabRate=.786,bootEvents=[[.402,'unlatch',.41],[1.168,'tile1',.22],[1.832,'tile3',.31],[2.056,'tile0',.159],[2.59,'tile2',.332],[2.938,'tile1',.273],[3.454,'shut',.414]]
const boardEvents=[[.308,'unlatch',.41],[1.071,'tile1',.23],[1.43,'tile2',.28],[1.976,'tile0',.16],[2.462,'tile3',.28],[2.875,'tile1',.21],[3.49,'shut',.414]]
// Both the sign pickup and a completed job approach the same outside
// handle. Walk around the door sweep before starting the grip animation.
function approachCab(){
 phase='return';elapsedPhase=0;pass=0;needCut=true;orbit=0;drag=stick=null
 const p=site.player.root.position,z=target.parkZ-2.211
 site.walkBack=[[target.parkX+.098,z],[target.parkX+.098,z+.665]]
 if(Math.abs(p.z-z)>.001)site.walkBack.unshift([p.x,z])
 van.root.visible=true
}
function boardCab(){
 const who=site.player
 phase='enter';elapsedPhase=pass=0
 enterStart={yaw:who.root.rotation.y,pos:who.root.position.clone(),eye:world.cam.position.clone(),aim:frameAim.clone()}
}
function filmCab(dt){
 const vz=target.parkZ,ux=target.parkX,out=phase==='exit'
 const t=sat(out?elapsedPhase:cabSeconds-elapsedPhase,0,cabSeconds)
 const handoff=out?null:enterStart,join=ease(elapsedPhase/.47)
 const f=(a,b)=>ease((t-a)/(b-a))
 const open=f(.535,1.226)*(1-f(2.81,3.55)),pivot=f(.712,1.606)
 const step=f(1.212,1.996),rise=f(1.84,2.711),clear=f(2.048,2.877)
 const who=site.player,r=who.root
 const turn=f(1.93,2.731),release=f(3.137,3.875)
 // On entry wait beside the latch, let the door swing past, then
 // stride diagonally into the opening. Turn toward the wheel on the sill.
 const g=(a,b)=>ease((elapsedPhase-a)/(b-a))
 const approach=g(.711,1.589),climb=g(1.483,2.46),sit=g(2.276,2.995)
 const yaw=out?PI/2+PI/2*pivot-1.02*turn+1.02*release:
   .44+.68*g(.33,.93)-.91*g(1.03,1.832)+(PI/2-.21)*g(2.076,2.926)
 const seated=out?1-f(1.23,2.148):sit
 const off=out?.91-.12*pivot+.059*rise-.136*clear:.098+.641*approach+.302*climb-.131*sit
 // Push up against the seat edge before lowering onto the step.
 // The hips stay above the seat cushion until the belt clears the bolster.
 const liftOff=sin(PI*f(1.06,1.79))
 const hips=out?mix(1.004,.721,f(1.45,1.986))+.083*liftOff+.157*rise+.046*f(2.614,3.13):
   .914-.039*sin(PI*approach)-.034*sin(PI*climb)+.285*g(1.906,2.435)-.195*sit
 const depth=out?.527+.183*pivot+.524*step+.977*clear+.123*liftOff:1.546-.099*approach-.329*climb-.591*g(2.188,2.968)
 r.position.set(ux+off,hips-(.925-.273*seated),vz-depth)
 if(handoff&&join<1){
   r.position.lerp(handoff.pos,1-join)
   r.rotation.y=angleTo(handoff.yaw,yaw,join)
 }else r.rotation.y=yaw
 const groundContact=f(1.54,2.29)
 who.shadow.visible=groundContact>.001
 who.shadow.material.opacity=groundContact
 site.step(dt,0,'sit',seated)
 const loading=out?liftOff:sin(PI*g(1.505,2.528))
 who.chest.rotation.x+=.156*sin(PI*step)+.086*sin(PI*clear)+.137*loading
 // Lead with the eyes. Check the tread on the way in, and face the
 // steering wheel only after the back foot has left the pavement.
 if(!out){
  who.head.rotation.x+=.239*g(1.12,1.58)*(1-g(1.8,2.47))
  who.chest.rotation.y+=.152*sin(PI*g(1.925,2.862))
 }
 // Duck under the header and follow the leading foot with the gaze.
 const transfer=sin(PI*step),settle=sin(PI*f(2.48,3.23))
 who.chest.rotation.z+=.054*transfer+.019*settle
 who.head.rotation.z-=.058*transfer
 who.head.rotation.x+=.09*transfer+.047*settle+.233*f(.527,1.26)*(1-f(1.71,2.47))
 who.head.rotation.y+=.513*f(.221,.744)*(1-f(.844,1.62))-.472*f(2.115,2.67)*(1-f(2.981,3.524))
 // Watch the door edge while it passes, then look up toward the job.
 const check=f(2.41,2.974)*(1-f(3.403,3.865))*(out?1:0)
 who.head.rotation.y-=.67*check
 who.chest.rotation.y-=.36*check*f(2.947,3.339)
 who.head.rotation.x+=.134*check
 van.root.visible=true;van.place(target.park,target.yaw-PI/2,open,site.loaded,0,dt)
 for(let j of [-1,1]){
  const left=j===1,sill=left?f(.747,1.225):f(1.321,1.934)
  const down=left?f(1.274,1.871):f(1.959,2.637)
  const trail=left?f(2.172,2.957):f(2.621,3.382)
  const ankle=.715-.091*sill-.523*down+.084*sin(PI*sill)+.128*sin(PI*down)+.078*sin(PI*trail)
  // Sweep the boots around the front corner of the seat.
  const x=mix(mix(1.276,.888-.13*j,sill),.715-j*.137,trail)+.279*sin(PI*sill)
  const z=mix(.527+.112*j,1.073,sill)+(left?.605:1.071)*down+(left?.537:.069)*trail
  // During the approach, finish the last stride before locking the soles.
  if(!handoff||join>.08){
   const leg=who.legs[left?1:0],blend=handoff?ease((join-.08)/.92):1
   const pre=blend<1?[leg.thigh,leg.knee,leg.foot].map(o=>o.quaternion.clone()):null
   if(out)who.plant(j,ux+x,ankle,vz-z,PI/2+PI/2*sill-.41*sin(PI*trail))
   else{
    const stride=left?g(.694,1.071):g(1.026,1.43)
    const up=left?g(1.426,1.976):g(1.867,2.462)
    const inCab=left?g(2.141,2.79):g(2.284,2.879)
    const footX=mix(.098+j*.123,left?.647:.642,stride)
    const footZ=mix(1.546+j*.058,left?1.618:1.381,stride)
    const x=mix(mix(footX,1.018+.04*j,up),1.276,inCab)+.202*sin(PI*inCab)
    const z=mix(mix(footZ,1.124-.056*j,up),.527+.112*j,inCab)
    const y=.101+.523*up+.091*inCab+.089*sin(PI*stride)+.128*sin(PI*up)+.082*sin(PI*inCab)
    who.plant(j,ux+x,y,vz-z,.44+.172*stride+.55*up+(PI/2-1.162)*inCab)
   }
   if(pre)for(const [k,node] of [leg.thigh,leg.knee,leg.foot].entries())node.quaternion.slerp(pre[k],1-blend)
  }
  who.reach(j,van.root,-.535-j*.184,1.296,-1.338,1-(left?f(.117,.466):f(.812,1.248)))
 }
 who.reach(1,van.door,.091,1.112,.734,f(.144,.494)*(1-f(.79,.986)))
 if(out)who.reach(-1,van.door,.008,1.281,1.183,f(2.283,2.727)*(1-f(2.923,3.139)))
 else who.reach(1,van.door,-.088,1.237,1.021,g(.032,.273)*(1-g(.541,.79)))
 const narrow=sat((1-world.cam.aspect)*2.06),arrival=f(.211,1.667),distance=8.232+1.272*narrow
 // Approach the driver's side along the apron, clear of the storefront
 // and customers. The return to the cab follows the same path.
 look(ux+mix(-.48*distance,-1.98,arrival),mix(2.293,1.643,arrival),
      vz-mix(.877*distance,4.56,arrival)-.27*clear,ux+mix(.48,.67,arrival),mix(1.669,1.046,arrival),vz-mix(0,1.05+.663*step,arrival),dt,true)
 if(handoff&&elapsedPhase<.65){
   const fade=1-ease(elapsedPhase/.65)
   frameEye.lerp(handoff.eye,fade);frameAim.lerp(handoff.aim,fade)
   world.cam.position.copy(frameEye);world.cam.lookAt(frameAim)
 }
 const events=out?bootEvents:boardEvents
 while(pass<events.length){
   const [start,k,l]=events[pass]
   if(elapsedPhase<start)break
   // A slow frame can cross several boot contacts at 3×. Keep both door cues.
   if(!fastTask||!k.startsWith('tile')||elapsedPhase-start<.195)bus.fx(k,l)
   pass++
 }
 if(elapsedPhase>=cabSeconds){
   pass=0;needCut=true
   if(!out){
     enterStart=null
     if(site.returnTrip)startRoute(stops[9])
     else{
       phase='complete';$('panel').hidden=true
       proof()
     }
     return false
   }
   // The final planted pose stays continuous with the first interactive
   // stance while the standard stride takes over.
   site.exitStance=who.legs.map(leg=>[leg.thigh,leg.knee,leg.foot].map(joint=>joint.quaternion.clone()))
   phase='walk';elapsedPhase=0;updateUI(true)
 }
 return true
}
// Frame the task from the working side instead of hiding the grip behind the
// worker's shoulders. Ease into the shot during the last step of the approach.
function workDetail(dt,ar,p,id){
 const o=busy?.o
 if(!o||site.mode==='inspect'||site.mode==='cargo')return false
 const mode=o.mode,dist=Math.hypot(o.x-p.x,o.z-p.z)
 if(busy.path.length>1||busy.path.length&&dist>(mode==='snap'?.413:1.083))return false
 const spread=1+.34*sat((.45-ar)*6)
 let side=2.261,back=1.343,height=1.585,z=.308,y=1.122,x=.045
 if(mode==='snap'){
  if(busy.path.length||busy.t<.058)return false
  side=.661;back=.826;height=1.784;z=.48;y=1.45;x=.156
 }else if(mode==='gather'||mode==='place'){
  y=.832;height=1.495
  if(id>=29){y=1.21;height=1.718;z=.48;back=1.593;side=mode==='place'?-2.251:2.251}
 }else if(mode==='point'){
  side=1.914;back=1.402;y=1.316;height=1.952
 }else if(mode==='build'){
  side=o.part===1?-2.37:2.37;back=o.part===2?2.287:1.54
  y=o.part===2?1.149:.958;height=1.887
 }else if(mode==='wipe'||mode==='fixture'){
  x=.161;side=1.429;back=2.098;z=.26;y=mode==='fixture'?1.681:1.353;height=1.735
 }else if(mode==='water'){
  side=1.928;back=1.494;height=1.616;y=1.118;z=.464
 }else if(mode==='tray'){side=2.017;back=1.461;height=1.918}
 else if(mode==='serve'){side=1.162;back=2.462;x=.476;z=.397;height=1.594;y=1.254}
 else if(mode==='lift'&&id===8){side=1.696;back=2.379;y=1.326;height=1.822}
 else return false
 // Begin the push-in from the actual framed view, including any
 // adjustment used to keep the worker above the phone controls.
 if(site.fitted){
   frameEye.copy(world.cam.position)
   frameAim.copy(fittedAim)
   site.fitted=false
 }
 look(p.x+side*spread,height,p.z+back*spread,p.x+x,y,p.z-z,dt)
 van.root.visible=false
 return true
}
const thankYou=[
 'We’ll make the truck!', 'I can keep both showings.', 'You caught it before we printed!',
 'We’re through the rush!', 'Just in time to open.', 'Now I can ship these!', '',
 'The lights held!', 'I never had to close my booth.', 'I can open the patio tonight.', '', 'Time to pack that first order!'
]
function composeTask(dt){
 let p=site.player.root.position,ar=world.cam.aspect,n=site.choices.length,pt=target.variant,px=p.x,pz=p.z,vz=target.parkZ
 const reply=site.response
 if(reply&&!busy&&!stick&&!orbit&&!Object.keys(keys).length&&site.time-reply.when<2.527){
   const person=reply.person.root,at=person.position,age=site.time-reply.when
   const far=ar>.78?1.568:1.402
   const d=far-.085*ease(age/2.309)
   look(at.x+.258,1.636,at.z+d,at.x,1.485,at.z+.067,dt,!reply.shown)
   if(!reply.shown){
    $('phase').textContent=job.person+'  ·  '+(site.failed?'Job incomplete':'Ready for review')
    $('brief').textContent=site.failed?'“We can’t start the show in the dark.”':'“'+(job.reply||thankYou[job.id]||'That’s exactly what I needed!')+'”'
    reply.shown=true
   }
   van.root.visible=false;return
 }
 if(reply&&(reply.shown||!busy||busy.mode==='snap')){
   if(reply.shown){needCut=true;updateUI(true)}
   site.response=null
 }
 if(job.yard&&job.yard!=='mow'&&site.mode!=='proof'){
   const rear=job.yard==='tree'&&px<target.parkX-2.5
   van.root.visible=rear
   const scale=Math.max(1,.74/ar)
   if(rear)look(target.parkX-6.8*scale,2.6,vz-3.7*scale,target.parkX-3.4,1,vz,dt)
   else if(job.yard==='lights')look(px+1.55,2.11,pz+3.12*scale,px*.8,1.36,1.7,dt)
   else look(px+2.8*scale,4.4*scale,pz+3.12*scale,px*.78,.83,pz-1.04,dt)
   return true
 }
 if(pt===1&&(!job.yard||job.yard==='mow')&&site.mode!=='proof'){
   // Follow the midpoint of the operator and deck through the entire U-turn.
   // A stable side of the lawn keeps all three cut lines in the same screen order.
   const deck=site.tools?.position
   const mx=deck?.x??0,mz=deck?.z??9.834
   const aimX=mix(px,mx,.54),aimZ=mix(pz,mz,.54)
   const gap=Math.hypot(mx-px,mz-pz)
   const framing=Math.max(0,gap-1.374)
   const phone=sat((1-ar)*2.1)
   const r=Math.max(4.73+.47*sat((ar-1.75)*4),1.91/(ar*Math.tan(world.cam.fov*PI/360)))+1.07*framing
   const angle=.99+orbit
   const height=2.69+.25*phone+.27*framing
   const eyeZ=Math.max(1.5,aimZ+r*cos(angle))
   look(aimX+r*sin(angle),height,eyeZ,aimX,.73,aimZ,dt)
   van.root.visible=false
   return true
 }
 if(workDetail(dt,ar,p,pt))return true
 // Stay on the driver's side while the Hand walks to the rear doors.
 // An interpolated move from behind the van would cross the cargo bay.
 const ux=target.parkX
 if((pt===5||pt===9)&&site.rev===site.arrivalRev&&site.choices[0]?.mode==='cargo'&&
    !stick&&!orbit&&pz>=vz-2.57&&px<ux+1.12){
   const along=ease((ux+.713-px)/4.75),around=along*ease((pz-vz+2.29)/2.347)
   const rear=ux-6.441-1.24*sat((1-ar)*2.08)
   look(mix(ux-3.51,rear,along),1.84+.235*along,vz-5.04+1.09*along+1.26*around,
        mix(ux+.15,ux-3.125,along),1.14+.132*along,vz-1.72+1.441*around,dt)
   van.root.visible=true;return
 }
 let y=1.29,zoom=Math.max(0,1/ar-1.09),x=px*.836,z=pz-.584,height=2.62+zoom*.54,dist=4.06+zoom*.86,dx=.74
 let meet=site.choices[0]?.mode==='talk',wide=n>1||busy&&[2,8,7].includes(pt)&&site.active&&!site.hold
 if(wide){
   x=px*.151;z=1.3;height=3.26+.75*zoom;dist=5.39+zoom*3.99;dx=.26
   if(pt===7){y=1.78;z=1.614}
   if(pt===2){dist=5.98+zoom*4.69;dx=0}
 }
 if(meet&&!busy&&pt!==1){
  let fx=site.choices[0].focus.x
  x=(fx+px)*.5;z=(pz+1.773)*.5;height=3.354+.78*zoom
  dist=Math.max(4.92,(Math.abs(px-fx)+1.499)*.55/(ar*Math.tan(world.cam.fov*PI/360)));dx=fx>0?-.751:1
 }
 if(pt===8&&site.hold&&busy?.mode==='cargo'&&px>target.parkX-2.62){x=px+.14;z=pz-.06;dx=1.446;dist=3.956+.98*zoom;height=1.937;y=1.113}
 if(pt===8&&!wide&&site.hold&&pz<vz-2.14&&!busy){x=px-1;dx=-2.24;dist=4.13+zoom*.98}
 if(wide&&pt===8){x=px*.192;dist=5.52+zoom*4.926;dx=0}
 if(wide&&ar<.85&&Math.abs(px)>2.73){dist+=.71;x=px*.211}
 if(pt>=29&&pt<=32&&ar<.87&&!orbit&&!stick&&site.mode!=='proof'){
   // Show the two counters together before the lift. Follow a little
   // closer as the Hand walks, keeping the receiving table in sight.
   const reach=1/(ar*Math.tan(world.cam.fov*PI/360))
   const eyeZ=Math.max(pz+4.88,Math.min(19.85,(site.hold?3.21:4.47)*reach+.61))
   look(-1.66,2.43,eyeZ,px*.12,1.59,.51,dt)
   van.root.visible=false;return
 }
 if(site.framing&&!orbit&&!stick){
   const f=site.framing
   if(pt>=25&&pt<=28){
     // Look across the Hand's shoulder from the curb. Avoid the doors
     // of the parked van taking up most of the left side of the shot.
     const eyeZ=Math.max(pz+5.46,Math.min(19.8,4.14/(ar*Math.tan(world.cam.fov*PI/360))))
     const side=(pt===28?-.137:-.206)-.046*sat((.74-ar)*4)
     look(eyeZ*side,2.59,eyeZ,-.46,1.556,.34,dt)
     van.root.visible=false;return
   }
   if(pt===16){
     // Keep the neon free of the Hand's silhouette. A slight angle down
     // the sidewalk lets the viewer see into the display and entrance.
     const eyeZ=Math.max(pz+4.85,Math.min(20.7,4.49/(ar*Math.tan(world.cam.fov*PI/360))))
     look(-eyeZ*(.237+.055*sat((.72-ar)*4)),2.48,eyeZ,-.598,1.77,.12,dt)
     van.root.visible=false;return
   }
   if((pt===14||pt===15)&&Math.abs(px)<3.15&&pz>2.36){
     // Fit the bumper-to-bumper view and the Hand leaving the driver's door.
     const reach=1/(ar*Math.tan(world.cam.fov*PI/360))
     const eyeZ=Math.max(pz+5.24,Math.min(20,3.77*reach+.23))
     const narrow=sat((.82-ar)*2.8),slope=pt===15?-.179:-.237
     look(eyeZ*slope,2.169+1.45*narrow,eyeZ,-.081,(pt===15?.42:.597)+.445*narrow,0,dt)
     van.root.visible=false;return
   }
   x=px*.54;y=f.h;z=(pz+f.z)*.5
   dx=1.6;dist=Math.max(5.4,f.d*.69)+zoom*2.4;height=2.27+.42*zoom
 }
 if(pt===1&&meet&&!busy){
  const phone=sat((1.06-ar)*1.93)
  x=mix(.08,-2.291,phone);z=7.656;height=4.625;dist=9.356+zoom*1.025;dx=.685
 }
 if(pt===9){x=px*.78;dist+=.66;height+=.605;dx=px>1?1.346:-1.58}
 let load=px<target.parkX-2.6&&pz>vz-2.48
 if(load){
   // Rear three-quarter view until both steel doors have latched.
   const wide=sat((1-ar)*2.08),reach=site.gate[1]
   let eye=target.parkX-6.441-1.24*wide+.427*reach
   look(eye,2.075+reach*.219,vz-2.69+.612*reach,target.parkX-3.125,1.272,vz-.279,dt,needCut)
   van.root.visible=true;return
 }
 if(pt===1&&site.active){
   x=px*.73;z=pz-.338;dist=5.79;height=6.54+zoom*.965;dx=1.1
 }
 if((pt===6||pt===13||pt===17)&&pz>6){x=px;z=pz-2.348;height=3.84;dist=7.493}
 if(pt===10&&site.active){z=Math.max(.46,z);height=2.21;dist=4.36}
 if(pt===4&&site.active&&!orbit&&!stick){
   x=px*.07;dx=.18;y=1.4;z=.36;height=2.25
   dist=Math.max(4.45,3.36/(ar*Math.tan(world.cam.fov*PI/360)))
 }
 if(site.mode==='inspect'){
   const fixing=busy?.mode==='level',close=ar<.7?1.44/(2*ar*Math.tan(world.cam.fov*PI/360)):1.44
   const dist=Math.max(close,1.37)
   look(fixing?1.897:2.83,fixing?2.24:1.808,1.55+dist,2.94,1.554,1.563,dt)
   van.root.visible=false;return
 }
 if((site.mode==='proof'||site.failed)&&!busy){
    x=px*.272;z=pt===1?4.74:pt===11?2.3:1.7;dist=pt===1?10.03:6.357+zoom*2.937;height=pt===1?6.33:3.17;dx=1;y=1.39
 }
 if(pt===7&&!orbit&&!stick){
   x=0;dx=.21;z=1.16;y=1.86
   dist=Math.max(dist,3.84/(ar*Math.tan(world.cam.fov*PI/360)))
 }
 let ex=x+dx*cos(orbit)+dist*sin(orbit),ez=z+dist*cos(orbit)-dx*sin(orbit)
 if(pt===9&&site.mode==='proof'&&Math.abs(orbit)<.02){
   const wideDist=Math.max(5.5,4.055/(ar*Math.tan(world.cam.fov*PI/360)))
   ex=.41;ez=1.566+wideDist;x=0;y=1.378;z=1.58;height=Math.min(4.47,wideDist*.257+1.172)
 }
 look(ex,height,Math.max(1.363,ez),x,y,z,dt)
 const u=target.local(frameEye),k=sat((vz-pz)/(u.z-pz||.001))
 let intersects=pz<=vz+.5&&u.z>vz-1.37&&Math.abs(mix(px,u.x,k)-target.parkX)<3.045
 van.root.visible=load||!(intersects||wide||meet&&ar<1)
}
// The task view can be aimed at a counter across the lot when the
// Hand is still beside the van. Fit both subjects before handing over
// control. Keep the intended angle and do not feed this correction back
// into the next frame's smoothing or the proof camera.
const fitPoint=new V(),fitDelta=new V(),fittedAim=new V()
function workCam(dt){
 if(site.rev!==site.arrivalRev)site.fitted=false
 const closeup=composeTask(dt)
 if(closeup||phase!=='walk'||site.rev!==site.arrivalRev||site.response?.shown)return
 const cam=world.cam,p=site.player.root.position,pt=target.variant
 const height=canvas.clientHeight||innerHeight
 const short=cam.aspect<.85&&height<743
 const t=Math.tan(cam.fov*PI/360),wide=t*cam.aspect
 const left=(short?-.50:-.745)*wide,right=.751*wide,bottom=(short?-.228:-.404)*t,top=.53*t
 let minX=-Infinity,maxX=Infinity,minY=-Infinity,maxY=Infinity
 cam.updateMatrixWorld()
 function include(pos,rise=0,width=0){
   const q=fitPoint.copy(pos).applyMatrix4(cam.matrixWorldInverse),z=q.z+width
   minX=Math.max(minX,q.x+width+right*z);maxX=Math.min(maxX,q.x-width+left*z)
   minY=Math.max(minY,q.y+rise+top*z);maxY=Math.min(maxY,q.y-rise+bottom*z)
 }
 include(target.world(p.x,p.z,p.y+1.06),1.065,.467)
 include(frameAim)
 if((pt===7||pt===4)&&!orbit&&!stick){
   for(const side of [-1,1])include(target.world(side*(pt===7?2.15:2.78),.37,pt===7?2.38:1.51),pt===7?.32:1.22)
 }
 if(!busy&&site.choices.length>1&&!orbit&&!stick){
   for(const {focus} of site.choices)include(target.world(focus.x,focus.z,focus.y+.09),.24,.34)
 }
 // Keep the whole truck in the frame during the approach to a photo.
 if((pt===14||pt===15)&&!orbit&&!stick&&Math.abs(p.x)<3.15&&p.z>2.36){
   for(let i=-1;i<=1;i+=2)for(let j=-1;j<=1;j+=2){
     include(target.world(i*3.18,j*1.07,.26))
     include(target.world(i*3.18,j*1.07,pt===14?3.3:2))
   }
 }
 const back=Math.max(0,(minX-maxX)/(right-left),(minY-maxY)/(top-bottom))
 const dx=sat(0,minX-right*back,maxX-left*back),dy=sat(0,minY-top*back,maxY-bottom*back)
 cam.position.add(fitDelta.set(dx,dy,back).applyQuaternion(cam.quaternion))
 fittedAim.copy(frameAim).add(fitDelta.set(dx,dy,0).applyQuaternion(cam.quaternion))
 site.fitted=true
 if(pt===18||((pt===4||pt===7)&&!orbit&&!stick))van.root.visible=false
}
// Compare the very same camera and lighting at the start and end of this job.
function compareAtArrival(t,g){return g.yard!=='storm'&&g.type!=='check'&&![2,6,8].includes(t.id)&&!g.refundDemo}
const photoCamera=new T.PerspectiveCamera(),photoFrames=new Map()
const photoColor=Uint8Array.from({length:256},(_,i)=>{
 const light=i/255
 return Math.round(255*(light<=.0031308?12.92*light:1.055*light**(1/2.4)-.055))
})
const plainColor=Uint8Array.from({length:256},(_,i)=>i)
function photoFrame(preview){
 const width=preview?960:1920,height=preview?540:1080
 if(!photoFrames.has(width)){
   const canvas=document.createElement('canvas')
   canvas.width=width;canvas.height=height
   const context=canvas.getContext('2d')
   photoFrames.set(width,{width,height,canvas,context,
     target:new T.WebGLRenderTarget(width,height),
     pixels:new Uint8Array(width*height*4),image:context.createImageData(width,height)})
 }
 return photoFrames.get(width)
}
function capture(data,before=false,preview=false){
 const shot=data||{x:0,y:1.516,z:1.151,d:7.638}
 const renderer=world.renderer,cam=photoCamera
 const oldVisibility=van.root.visible
 let targetFov=49,h=shot.y,d=shot.d,x=shot.x,z=shot.z,ax=.013
 if(!data){
  if(site.framing){({x,h,z,d,ax}=site.framing)}
  if(target.variant>=29){x=0;h=1.29;z=.67;d=4.83;ax=-.139}
  if(target.id===15)targetFov=32.5
  if(target.id===1){
    z=5.742;d=10.46;h=.38;ax=5.71
    if(job.yard==='lights'){z=1.5;d=5.66;h=1.41;ax=.14}
    if(job.yard==='storm'){z=2.8;d=10;h=1.64;ax=2.32}
  }
  if(target.id===6){z=.644;d=9.71}
  if(target.id===9){h=1.578;z=1.49;d=4.94}
  if(target.id===2){h=1.136;d=3.654;z=.866;ax=-.585}
  if(target.id===3){x=-.596;h=1.257;z=1.25;d=3.61;ax=.462}
  if([0,5,12].includes(target.id)){d=5.48;z=1.14;h=1.848;ax=.799}
  if(target.id===4){x=0;h=1.5;z=.21;d=3.76;ax=-.62}
  if([7,10,11].includes(target.id)){d=5.75;h=target.id===11?1.178:1.897}
 }
 cam.copy(world.cam)
 cam.aspect=16/9;cam.fov=targetFov;cam.updateProjectionMatrix()
 cam.position.copy(target.world(x+(data?shot.side||0:site.framing?.side??.355),z+d,h+ax+(data?shot.rise||0:.696)));cam.lookAt(target.world(x,z,h))
 const filmFrame=photoFrame(preview),surface=renderer.getRenderTarget()
 const {width,height,pixels,image}=filmFrame
 // Developed frames are already in display color. Plain ones are still linear.
 let developed=false
 const restorePeople=site.hidePeople();van.root.visible=false
 // Keep the live viewport and camera intact when the proof is framed.
 try{
   world.clearLens?.(target.world(x,z,h),cam)
   renderer.setRenderTarget(filmFrame.target)
   renderer.shadowMap.needsUpdate=true
   developed=!!world.photograph?.(cam,filmFrame.target)
   if(!developed)renderer.render(world.scene,cam)
   renderer.readRenderTargetPixels(filmFrame.target,0,0,width,height,pixels)
 }finally{
   renderer.setRenderTarget(surface)
   renderer.shadowMap.needsUpdate=true
   world.clearLens?.(frameAim)
   restorePeople();van.root.visible=oldVisibility
 }
 const dataPixels=image.data,row=width*4,tone=developed?plainColor:photoColor
 for(let y=0;y<height;y++){
   const start=(height-1-y)*row,end=start+row
   for(let src=start,dst=y*row;src<end;src+=4,dst+=4){
     dataPixels[dst]=tone[pixels[src]]
     dataPixels[dst+1]=tone[pixels[src+1]]
     dataPixels[dst+2]=tone[pixels[src+2]]
     dataPixels[dst+3]=255
   }
 }
 filmFrame.context.putImageData(image,0,0)
 if(preview){
   const film=$('shotPreview')
   film.getContext('2d').drawImage(filmFrame.canvas,0,0,960,540)
   const screen=site.player.phone.userData.display
   if(screen){
     screen.image.getContext('2d').drawImage(film,0,0,320,180)
     screen.needsUpdate=true
   }
   $('shotFinder').hidden=false
 }
 if(preview)return
 const shotURL=filmFrame.canvas.toDataURL('image/jpeg',.955)
 $('shotFinder').hidden=true
 if(before){beforeFrame=shotURL;site.capturePending=false;site.printReady=false;return}
 needCut=true
 bus.fx('tick',.29,1.18);$('flash').classList.add('on');flashed=.178
 if(data){snaps.push(shotURL);site.snapshot=null;status('Photo saved · '+data.look)}
 else{
   proofFrame=shotURL
   approachCab()
   transitionUI('Back to the van','Returning to the driver’s seat')
 }
}
function foot(dt,realDt=dt){
 let r=site.player.root
 bus.city([1,6,11].includes(target.id)?'residential':target.id===3?'ballpark':target.id===9?'square':'downtown')
 if(phase==='return'){
   const [x,z]=site.walkBack[0],p=r.position
   const d=Math.hypot(x-p.x,z-p.z),last=site.walkBack.length===1
   const dock=last?1-ease(d/1.4):0
   const speed=site.backPace=Math.min(1.72,.12+Math.sqrt(d*(last?3.6:7)),(site.backPace||.05)+dt*3.4)
   const t=Math.min(1,dt*speed/Math.max(.00001,d))
   const heading=angleTo(Math.atan2(x-p.x,z-p.z),.44,dock)
   if(d>.001)turnBody(r,heading,dt)
   p.x=mix(p.x,x,t);p.z=mix(p.z,z,t)
   const footfall=site.player.beat
   site.step(dt,t*d/Math.max(.00001,dt),'',0)
   if(footfall!==site.player.beat)stepSound()
   van.place(target.park,target.yaw-PI/2,0,site.loaded)
   const distance=4.75+1.75*sat(1-world.cam.aspect)
   const approach=1-ease(Math.hypot(p.x-target.parkX-.098,p.z-target.parkZ+2.211)/3.76)
   look(p.x+mix(-distance*.81,-2.693,approach),mix(2.37,1.643,approach),
        p.z-mix(distance*.62,2.619,approach),p.x-.043*approach,1.046,p.z+.498*approach,dt)
   if(t===1)site.walkBack.shift()
   if(!site.walkBack.length)boardCab()
 }else if(phase!=='walk'){
  if(!filmCab(dt))return
 }else{
   const n=Math.max(1,Math.ceil(dt*38)),sub=dt/n,beat=site.player.beat
   for(let i=0;i<n;i++){
    const [speed,k,power]=busy?actionStep(sub):manual(sub)
    site.step(sub,speed,k,power)
    if(phase!=='walk'||dt!==realDt&&!busy&&site.choices.length)break
   }
   if(site.exitStance){
     const settle=ease(elapsedPhase/.23)
     if(settle>=1)site.exitStance=null
     else site.player.legs.forEach((leg,i)=>{
       [leg.thigh,leg.knee,leg.foot].forEach((joint,j)=>joint.quaternion.slerp(site.exitStance[i][j],1-settle))
     })
   }
   // A stalled frame may cross two contacts. Don't stack both clips at once.
   if(site.player.beat!==beat)stepSound()
   van.place(target.park,target.yaw-PI/2,0,site.loaded,0,dt,site.gate)
   if(site.capturePending||site.printReady)capture(null,true)
   if(busy?.mode==='snap'&&busy.t>.46&&!busy.acted&&!busy.framed){
     busy.framed=true
     capture(site.previewShot,false,true)
   }
   if(site.snapshot)capture(site.snapshot)
   if(site.proof&&!site.moving&&!busy){capture();return}
   updateUI();workCam(dt)
   if(site.time>8)$('padnote').hidden=true
 }
 let focus=target.world(r.position.x,r.position.z)
 world.render(focus,elapsed,realDt,true,!!busy||!!stick||phase!=='walk'||site.moving||!!site.response||Object.keys(keys).length>0,frameAim)
 if(phase==='walk')pins()
}
function setFov(force=false){
 let cam=world.cam,aspect=cam.aspect
 const fov=aspect<.76?66:aspect>1.91?49:54
 // Flight and vehicle shots can clip several metres. Restore walk-up detail
 // even on a direct scene change with the same vertical field of view.
 if(force||cam.fov!==fov||cam.near!==.16){cam.near=.16;cam.fov=fov;cam.updateProjectionMatrix()}
}
// Hold a smooth picture. Look at a typical frame rather than single stalls, go
// down a level when it runs slow, and check that doing so really helped. If no
// level is faster, the limit lies elsewhere, so give the quality back.
const pace={
 waits:[],span:0,skip:2,tried:[],hold:0,calm:0,patience:12,futile:0,raised:-Infinity,
 reset(){this.waits=[];this.span=0;this.skip=2;this.tried=[];this.calm=0},
 watch(wait,now){
  if(this.skip>0){this.skip--;return}
  this.waits.push(wait);this.span+=wait
  const heavy=this.waits.length>=4&&this.waits.slice(-4).every(w=>w>.085)
  if(!heavy&&(this.span<1||this.waits.length<8))return
  const typical=this.waits.sort((a,b)=>a-b)[this.waits.length>>1],span=this.span
  this.waits=[];this.span=0
  if(typical>.0235){
    this.calm=0
    if(now<this.hold)return
    // A level that was just given back did not hold. Wait longer next time.
    if(now-this.raised<15000){this.patience=Math.min(600,this.patience*5);this.raised=-Infinity}
    this.tried.push(typical)
    if(world.reduce?.()){
      if(typical>.07&&world.reduce())this.tried.push(typical)
      this.skip=3
    }else{
      // Already at the lightest level. Was any of it worth it?
      if(this.tried.length>1&&typical>this.tried[0]*.88){
        for(let i=this.tried.length-1;i>0;i--)world.recover?.()
        this.futile++
      }
      this.tried=[];this.hold=now+(this.futile>1?1e9:120000);this.skip=3
    }
  }else{
    this.tried=[]
    this.calm=typical<.0185?this.calm+span:0
    if(this.calm>this.patience){this.calm=0;if(world.recover?.()){this.raised=now;this.skip=3}}
  }
 }
}
function tick(now){
 if(phase==='drone'&&world?.flightReady&&!world.flightReady())return
 let wait=(now-lastFrame)/1000,dt=Math.min(.35,Math.max(.0001,wait));lastFrame=now
 if(tipTime>0&&(tipTime-=dt)<=0){$('toast').classList.remove('show');$('toast').textContent=''}
 if(flashed>0&&(flashed-=dt)<=0)$('flash').classList.remove('on')
 if(layer||state!=='drive'||!world||document.hidden||['loading','unavailable','complete'].includes(phase)){globalThis.jdFrameMeter?.(null);return}
 if(settling){globalThis.jdFrameMeter?.(null);return}
 const selfFlown=phase==='drone'&&!!flight?.pilot
 if(selfFlown!==world.held){world.hold(selfFlown);pace.reset()}
 if(wait>1||selfFlown)pace.reset()
 else pace.watch(wait,now)
 // A single scenic clock preserves turn timing, traffic and train sync.
 // Job drives, controls and tasks keep their original clock.
 // Keep the demo on its playback clock, bounding interruptions after a stall.
 if(phase==='drone'&&flight?.preparing)return
 if(phase==='drone')dt=Math.min(isOrbit(flight?.selection)&&flight.s>=flight.path.touchdown?.16:.083,Math.max(0,wait))
 if(phase==='square'||phase==='drone'||(phase==='road'&&!job))dt*=.9
 elapsed+=dt
 tourSound()
 if(globalThis.helmFrame?.(Math.min(.12,Math.max(0,wait))))return
 if(phase==='drone'){world.size(3);aerialFrame(dt);return}
 const auto=phase==='return'||phase==='exit'||phase==='enter'||phase==='walk'&&(busy||!site?.choices.length)
 const workDt=auto?dt*(phase==='walk'?(busy&&!busy.path.length?1.1:1):phase==='exit'||phase==='enter'?cabRate:1)*(fastTask?3:1):dt
 elapsedPhase+=workDt
 if(phase==='spot'){spotFrame(dt);return}
 if(phase==='square'){squareFrame(dt);return}
 world.size(phase==='road'&&ride?.aircam?3:phase==='road'&&studioClose(ride?.pose)?2:['walk','exit','return','enter'].includes(phase))
 if(phase==='road')drive(dt,Math.max(dt,wait))
 else if(site){setFov();foot(workDt,dt)}
}
function animate(now){
 requestAnimationFrame(animate)
 if(typeof vanDisplay!=='undefined'&&vanDisplay&&!vanDisplay.failed){
  const cover=state==='intro'&&!layer&&!$('vanBillboard').hidden&&!$('intro').classList.contains('rolling')
  const finale=phase==='drone'&&flight?.showLot
  const texture=state==='drive'&&!layer?(finale?flight.lot.truck.ledMap:stroll?.studio&&tourLot?tourLot.truck.ledMap:(van?.root.visible||phase==='road')?van?.ledMap:null):null
  try{vanDisplay.update(now,texture,cover,layer==='billboard',finale||!!stroll?.studio||state==='drive'&&phase==='road'&&!!van?.ledMap)}
  catch(e){
   // Media decoding must not stall a drive or the intro.
   if(!vanDisplay.failed)console.warn('Billboard playback unavailable',e)
   vanDisplay.failed=true
  }
 }
 try{if(postback)drawPoster(now);tick(now)}catch(e){trouble(e)}
}
function photoStrip(){
 const label=site.failed?'Stage after the outage':snaps.length===2?'Front of the house':site.subject?'Photo of '+site.subject:'Work at '+target.title
 const compare=!!beforeFrame&&!site.failed,listing=snaps.length===2
 const items=site.storm?['Limb','Fence','Exterior']:listing?['Sale sign','Lockbox','Exterior']:compare?['Before','After']:[]
 const links=items.map((t,i)=>'<button type="button" data-shot="'+i+'" aria-pressed="'+(i===items.length-1)+'">'+t+'</button>').join('')
 const scrub=compare?'<img class="initial" src="'+beforeFrame+'" alt="Before work at '+label+'"><i class="divider" hidden></i><input type="range" aria-label="Compare before and after" aria-valuetext="After work" value="100" min="0" max="100" step="1">':''
 const expand='<button class="expand" data-enlarge aria-label="Enlarge photos"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6"/></svg></button>'
 return '<div class="albumview" style="--reveal:100%"><div class="picframe"><img class="latest" src="'+proofFrame+'" alt="'+label+'">'+scrub+expand+'</div>'+
 (links?'<div class="picchoices">'+links+'</div>':'')+'</div>'
}
function reveal(deck,n){
 let line=deck.querySelector('.divider'),scrub=deck.querySelector('input')
 const buttons=deck.querySelectorAll('[data-shot]')
 if(scrub){
   scrub.value=n;deck.style.setProperty('--reveal',n+'%');line.hidden=n===100||n===0
   scrub.setAttribute('aria-valuetext',n===0?'Before work':n===100?'After work':n+'% after work')
   for(const el of buttons)el.setAttribute('aria-pressed',String(+el.dataset.shot*100===n))
 }else if(snaps.length===2){
   let img=deck.querySelector('.latest')
   img.src=[...snaps,proofFrame][n]
   img.alt=(site.storm?['Fallen limb','Damaged fence','Front exterior']:['For Sale sign','Closed lockbox','Front exterior'])[n]
   for(const el of buttons)el.setAttribute('aria-pressed',String(+el.dataset.shot===n))
 }
}
function enlarge(el){
 const deck=el.closest('.albumview'),dialog=$('detailPhoto')
 const view=deck.cloneNode(true);view.querySelector('[data-enlarge]').remove()
 dialog.replaceChildren(view)
 const done=document.createElement('button');done.className='backshot';done.textContent='Done';done.onclick=()=>dialog.close()
 dialog.appendChild(done)
 const range=deck.querySelector('input')
 if(range)reveal(view,+range.value)
 dialog.showModal();done.focus({preventScroll:true})
 dialog.onclose=()=>{
  const selected=view.querySelector('[data-shot][aria-pressed="true"]')
  if(range)reveal(deck,Number(view.querySelector('input').value))
  else if(selected)reveal(deck,Number(selected.dataset.shot))
  dialog.replaceChildren();el.focus({preventScroll:true})
 }
}
document.addEventListener('input',e=>{
 if(e.target.matches('.albumview input'))reveal(e.target.closest('.albumview'),+e.target.value)
})
function proof(){
 const listing=snaps.length===2
 const note=site.failed?'Show Kai where the lights went out.':listing?'Check all three views of the property before sending them to '+job.person+'.':site.subject?'Make sure '+site.subject+' is easy to see.':beforeFrame?'Drag across the photo to compare the work before and after.':'Check that the photo shows the finished work.'
 popup('proof',eyebrow('Worker view · '+target.road)+heading(site.failed?'Document the outage':listing?'Review the three photos':'Check your photo')+photoStrip()+
 '<p>'+note+'</p>'+button('Send to '+job.person,'review')+small('Photos stay in the game.'),false)
}
// Each customer checks the specific outcome they requested. Keep this
// separate from the follow-up story that plays after approval.
const customerReviews=[
 ['Is the last box on the cart?', 'That’s the box of dishes. It’s ready to go on the truck.'],
 ['Is the lawn ready?', 'The grass is cut all the way to the sidewalk.'],
 ['Is the poster ready to print?', 'That matches my order. We can print all 200 copies.'],
 ['Did the fan get the order?', 'The fan has the right order and the line is moving again.'],
 ['Is the window clean?', 'I can see the bread clearly through that last pane.'],
 ['Did the mailers arrive?', 'There’s the box of mailers, right on my counter.'],
 ['Do all three photos match?', 'I can see the sign, the closed lockbox and the front of the house.'],
 ['Did the lights stay on?', 'All three lights stayed on through the last cue.'],
 ['Are both signs up?', 'Both peach signs are straight and easy to read.'],
 ['Are the patio lights working?', 'Both lamps are on. We can set the tables for dinner.'],
 ['Did the flowers get water?', 'Those are the pink flowers I wanted watered.'],
 ['Is the desk assembled?', 'The desktop is in place on both supports.'],
 ['Is this the right rental?', 'That’s the front of the house. The tenants will recognize it.'],
 ['Has the truck arrived?', 'There’s the white box truck at the entrance.'],
 ['Where’s the pickup?', 'That’s our red pickup in the lot.'],
 ['Is the sign lit?', 'The OPEN sign is easy to see from the sidewalk.'],
 ['Is the garage closed?', 'The door is down all the way.'],
 ['Is the gate closed?', 'Both sides of the gate are shut.'],
 ['Is the delivery at the dock?', 'Our truck is at the loading bay. I’ll send the team over.'],
 ['Is the shop open?', 'The OPEN sign is lit at our west location.'],
 ['Is the site gate closed?', 'The gate is shut. We’re ready for tomorrow.'],
 ['Is the truck at receiving?', 'That’s our delivery at the back entrance.'],
 ['Can the driver head over?', 'The supply shop’s OPEN sign is lit.'],
 ['Is this the right porch?', 'That’s the porch I want my clients to look for.'],
 ['Is unit 17 locked?', 'I can see the number and the closed padlock.'],
 ['Is the flower cart in place?', 'That’s our cart. The flowers are out before the market opens.'],
 ['Is the patio set for lunch?', 'Both umbrellas are up and the tables are set.'],
 ['Is the bike back?', 'The turquoise bike is back in our rental rack.'],
 ['Are the books on the table?', 'There’s the last box on the donation table.'],
 ['Are the ferns on display?', 'The ferns are right where I wanted them.'],
 ['Is the order ready?', 'That’s the order on the pickup counter.'],
 ['Did the toolbox arrive?', 'I see the red toolbox at the service counter.']
]
function customerNote(name,message){
 return '<div class="comment reply"><span data-face aria-hidden="true"></span><p><b>'+name+'</b> '+message+'</p></div>'
}
function review(){
 bus.fx('tick',.171)
 const fail=site.failed
 const [question,message]=fail?['What happened to the lights?', 'The lights went out before the last cue. We couldn’t finish rehearsal.']:job.yard?[job.question,job.reply]:customerReviews[job.id]
 const policy='<details class="reviewPolicy"><summary>How approval works</summary><p>After the photo arrives, you have 3 days to approve the work or report a problem. You can request up to two revisions. If you don’t respond within 3 days, approval is automatic.</p></details>'
 popup('review',eyebrow('Customer review')+heading(question)+photoStrip()+
 customerNote(job.person,message)+
 (fail?button('Report a problem','problem'):button('Approve $'+offers[job.id]+' payment','approve'))+
 small(fail?'Reporting a problem puts payment on hold.':'Approval is final. There’s no charge in the demo.')+policy+
 (fail?rulesLink:''),false)
 meetPoster(fail)
}
function problem(){
 popup('problem',eyebrow('Payment on hold')+heading('Report a problem')+
 '<p class="comment"><b>Kai</b> &nbsp; The venue lost power before the final lighting cue. We couldn’t finish the rehearsal in time.</p>'+
 '<div class="caseproof"><img src="'+proofFrame+'" alt="Stage without lighting"><strong>Job details and photo attached</strong></div>'+
 '<p>J-Dawgs Industries LLC reviews the original request, the photos and both accounts before deciding how to distribute the payment.</p>'+
 button('Submit for review','decision')+button('Back to the photo','review','textbtn'),false)
}
function decision(){
 save.refund=true;persist()
 popup('decision',eyebrow('Review complete')+heading('Kai gets a refund')+
 '<p>The venue confirmed the power outage. In this example, Kai gets the payment back because the rehearsal couldn’t go ahead.</p>'+
 customerNote('Kai','I’m glad I could send the photo with my report. It showed exactly what happened.')+
 small('Other reviews can result in payment to the worker or a split between both parties. This demo skips the wait.')+rulesLink+
 realOptions()+button('Try again with power restored','rebook','btn continue')+button('Choose another task','tasks','btn')+button('Keep playing','board','textbtn'),false)
 meetPoster(false)
}
function approve(){
 if(layer!=='review'||!job||job.paid)return
 if(site.failed)return problem()
 job.paid=true
 save.earned+=offers[job.id]
 if((job.type==='check'||job.id>=28)&&proofFrame)checkPhotos[job.id]=proofFrame
 if(job.yard)(save.yards??={})[job.yard]=true
 save.done[job.id]=true
 showProgress();persist();bus.fx('tick',.192,.959);result()
}
function result(){
 const next=continueStop()
 let id=job.id,hero=tile(job,true)
 popup('win',eyebrow('Approved by '+job.person)+heading(job.yard?job.title+' · Complete':stories[id][2])+hero+
 '<p class="comment">“'+(job.reply||stories[id][1])+'”</p>'+
 '<div class="settled receipt"><div><span>Worker receives</span><b>$'+offers[id]+' + any tip</b></div>'+
 '<div><span>Service fee (20%)</span><b>$'+fee(id)+'</b></div>'+
 '<div class="total"><span>Customer total before tip</span><b>$'+(offers[id]+fee(id))+'</b></div></div>'+
 small('Game balance · $'+balance())+realOptions()+button('Next stop · '+next.road+(legTime(next)?' · '+legTime(next)+'s':''),'nextdrive','btn continue')+button('Choose another task','tasks','btn')+button('Keep playing','board','textbtn')+
 button('How it works','info','textbtn')+
 (save.refund?'':button('See a refund example','setback','textbtn')),false)
}
function dispatch(a){
 if(globalThis.helmAction?.(a))return
 if(a==='paint0'||a==='paint1'){
   tourChoice.car=a==='paint1'?'purple':'black'
   for(const el of document.querySelectorAll('.paintPick button'))el.setAttribute('aria-pressed',String(el.dataset.do===a))
   return
 }
 if(a==='launchCar'){launchCharger(tourChoice.road);return}
 if(a==='launchAir'){const k=tourChoice.air;airStart(tours[k]?+k:k,0,tourChoice.airRate);return}
 if(airAction(a))return
 if(/^main[0-9]+$/.test(a)&&mainDrives.some(([i])=>i===+a.slice(4))){
   launchCharger(a.slice(4));return
 }
 if(/^tour[0-9]+$/.test(a)&&tours[+a.slice(4)]){launchCharger(a.slice(4));return}
 switch(a){
 case 'fullCity':case 'arterials':{
   launchCharger(a==='fullCity'?'all':'main');break
 }
 case 'close':dismiss();break
 case 'useVan':useVan();break
 case 'ledPause':vanDisplay.toggle();break
 case 'ledNext':vanDisplay.next();break
 case 'resume':resume();break
 case 'policy':policy();break
 case 'info':promo();break
 case 'help':help();break
 case 'postlist':filter=0;board(true);break
 case 'board':board();break
 case 'toward':{
    const next=planned.chain[0],id=taskAt(next)
    offer(id,planned.poster,false,next,planned.goal.id);break
 }
 case 'tasks':taskLibrary();break
 case 'taskFlight':airStart('loop');break
 case 'yards':yardMenu();break
 case 'nextdrive':{
    const next=continueStop(),id=taskAt(next),goal=job?.goal
    board();offer(id,false,false,next,goal===parked()?.id||goal===next.id?null:goal);break
 }
 case 'endDrive':
   if(chargerOnly)location.assign(arcadeHub)
   else showScreen('home')
   break
 case 'home':showScreen('home');break
 case 'repost':offer(job.id,true,true,allStops[job.stopId],job.goal);break
 case 'post':posted();break
 case 'postside':launch(true);break
 case 'accept':accept();break
 case 'rate':
   driveRate=driveRate===8?1:driveRate*2
   $('rate').textContent=rateName()
   $('rate').setAttribute('aria-label',rateHint())
   break
 case 'northMain':launchCharger('22');break
 case 'charger':accept(true,true,'charger');break
 case 'showroom':location.href='showroom.html';break
 case 'studio':accept(true,true,'studio');break
 case 'square':accept(true,true,true);break
 case 'sqHold':squareControl(0);break
 case 'sqPrev':squareControl(-1);break
 case 'sqNext':squareControl(1);break
 case 'tours':board();cityTours();break
 case 'cinema':{
   save.landmarkViews=!scenicEnabled();persist()
   const b=$('popup').querySelector('.lookSwitch')
   b.setAttribute('aria-pressed',String(save.landmarkViews))
   b.querySelector('b').textContent=save.landmarkViews?'On':'Off'
   break
 }
 case 'review':review();break
 case 'approve':approve();break
 case 'problem':problem();break
 case 'decision':decision();break
 case 'rebook':board();offer(7);break
 case 'setback':
   board()
   job={...gig[7],stopId:stopFor(7).id,refundDemo:true}
   popup('offer',eyebrow('Refund example')+heading('Showtime')+
    '<p>In this example, the power goes out after the third cue. Practice reporting a problem and getting a refund. Your earnings stay the same.</p>'+
    button('Start refund example','outage')+button('Job board','board','textbtn'))
   break
 case 'outage':if(job?.refundDemo)accept(false,true);break
 case 'lightMow':location.href='play.html';break
 case 'retry':location.reload();break
 case 'sound':
  save.sound=!save.sound;persist();wake();soundUI()
  if(save.sound)tourSound();else bus.holdMusic()
  if(!layer&&state==='drive'&&(phase==='drone'||van?.charger))status(save.sound?'Flight One · Grant Avenue':'Sound muted')
  if(state==='intro'&&$('intro').classList.contains('rolling'))bus.city('downtown')
  if(layer==='pause'){pause(true);$('popup').querySelector('[data-do="sound"]')?.focus({preventScroll:true})}
  break
 }
}
$('checks').onclick=()=>{filter=filter===4?0:4;renderBoard()};
$('startPost').onclick=$('spring').onclick=()=>launch();$('startWork').onclick=()=>{wake();filter=0;board()}
$('startWork').disabled=$('startPost').disabled=false
$('homebtn').onclick=()=>showScreen('home');$('openmap').onclick=showMap;$('coverGarage').onclick=$('garage').onclick=garage;$('wins').onclick=album;$('tour').onclick=cityTours;$('pause').onclick=pause
let showLinkReceipt
document.addEventListener('click',e=>{
 const link=e.target.closest('a[data-new-tab]')
 if(link?.dataset?.newTab){
   const feedback=$('linkStatus')
   feedback.hidden=false
   feedback.textContent=link.dataset.newTab+' opened in a new tab'
   clearTimeout(showLinkReceipt)
   // A foreground tab hides the game. Repeat the receipt on return.
   const hide=()=>{showLinkReceipt=setTimeout(()=>{feedback.hidden=true},6500)}
   hide()
   window.addEventListener('focus',()=>{
     clearTimeout(showLinkReceipt);feedback.hidden=false;hide()
   },{once:true})
   return
 }
 const el=e.target.closest('button');if(!el)return
 let d=el.dataset
 if('enlarge' in d)enlarge(el)
 else if('shot' in d){const deck=el.closest('.albumview');reveal(deck,+d.shot*(deck.querySelector('input')?100:1))}
 else if(d.do)dispatch(d.do)
 else if('sound' in d)dispatch('sound')
 else if('info' in d)promo()
 else if('help' in d)help()
 else if('job' in d){if(state!=='board')board();let id=Number(d.job);chooseGig(id,pickForPoster)}
 else if('filter' in d){filter=Number(d.filter);renderBoard()}
 else if('group' in d){taskGroup=+d.group;taskLibrary();$('popup').querySelector('[data-group="'+taskGroup+'"]')?.focus({preventScroll:true})}
 else if('task' in d)startTask(d.task)
 else if('yard' in d)yardOffer(d.yard)
 else if('scenario' in d)chooseGig(Number(d.scenario),true,true)
 else if('bid' in d){offers[job.id]=Number(d.bid);all('[data-bid]').forEach(b=>b.setAttribute('aria-pressed',el===b));$('breakdown').textContent=bidInfo();all('[data-do="post"]')[0].textContent='Post a $'+offers[job.id]+' demo job'}
 else if('step' in d)take(Number(d.step))
})
document.addEventListener('keydown',e=>{
 if(fullTourOnly)return
 if($('detailPhoto').open)return
 let k=e.key.toLowerCase()
 if(k==='escape'){if(overview&&!layer){collapseGPS();return}if(!layer&&state==='intro'&&!$('skipCard').hidden){$('skipCard').click();return}if(layer)dismiss();else pause();return}
 if(layer||state!=='drive'||e.altKey||e.ctrlKey||e.metaKey)return
 // Enter and Space must still activate focused controls, including Pause,
 // sound and numbered choices. The scene shortcuts apply outside controls.
 if(e.target.closest?.('input,textarea,select,[contenteditable=true]'))return
 if((ride?.motor||flight?.pilot)&&[' ','r','f','q','e'].includes(k)&&!(k===' '&&e.target.closest?.('button:focus-visible'))){e.preventDefault();keys[k]=true;return}
 if((k===' '||k==='enter')&&e.target.closest?.('button,a'))return
 if(phase==='spot'&&(k===' '||k==='enter'||k==='e')){
   e.preventDefault();if(!e.repeat)finishSpot();return
 }
 if(k==='c'&&!e.repeat&&phase==='road'){e.preventDefault();toggleCamera();return}
 if(['a','s','d','w','arrowleft','arrowright','arrowup','arrowdown'].includes(k)){
  e.preventDefault();keys[k]=true;return
 }
 if(k===' '||k==='enter'||k==='e'){
  if(!['walk','road'].includes(phase))return
  e.preventDefault()
  if(!e.repeat&&phase==='walk')take()
 }else if(!e.repeat&&['1','2','3','4'].includes(k))take(Number(k)-1)
})
document.addEventListener('keyup',e=>delete keys[e.key.toLowerCase()])
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){if(!liveDemo||flight?.score)pause();stopMotion();pace.reset();world?.resetGraphicsHistory?.()}
 lastFrame=performance.now()
})
globalThis.addEventListener?.('blur',stopMotion)
let pad=$('walkpad')
function joystick(e){
 let r=pad.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,z=e.clientY-r.top-r.height/2
 let l=Math.max(r.width*.317,Math.hypot(x,z));stick={x:x/l,z:z/l,id:e.pointerId}
 $('knob').style.transform='translate('+stick.x*r.width*.296+'px,'+stick.z*r.width*.296+'px)'
}
pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);joystick(e)}
pad.onpointermove=e=>{if(stick?.id===e.pointerId)joystick(e)}
pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=()=>{stick=null;resetPad()}
let canvas=$('world')
canvas.onpointerdown=e=>{if(!layer&&phase!=='exit'&&phase!=='enter'&&phase!=='drone'&&!ride?.aircam){canvas.setPointerCapture(e.pointerId);drag={ori:orbit,base:e.clientX,top:e.clientY,tilt:stroll?.tilt||0,id:e.pointerId}}}
canvas.onpointermove=e=>{if(drag&&drag.id===e.pointerId){
 if(phase==='square'){
   stroll.hold=true;stroll.to=null;stroll.tilt=sat(drag.tilt+(e.clientY-drag.top)*.004,-1.1,1.1)
   orbit=drag.ori+(e.clientX-drag.base)*.007;return
 }
 const range=phase==='road'&&driverCamera()?1.64:1.05
 orbit=sat(drag.ori-(e.clientX-drag.base)*.0068,-range,range)
}}
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=()=>{drag=null}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();trouble(new Error('Graphics context lost'))})
soundUI()
if(liveDemo){showScreen('drive');$('loadText').textContent='Preparing the drone tour';$('load').hidden=false}
else if(tourOnly)showScreen('tourMenu');else if(typeof ShiftIntro==='function'){
 try{
  showScreen('intro')
  ShiftIntro({showScreen,wake,bus})
 }catch(e){console.warn('Skipping title scene',e);showScreen('home')}
}else showScreen('home')
if(!tourOnly&&typeof Globe==='function'){try{Globe()}catch(e){console.warn('Globe preview unavailable')}}
requestAnimationFrame(animate)
// Optional share links open the selected tour. The plain URL keeps its title sequence.
const featuredView=globalThis.location?.hash
const airLinks={'#kraft':74,'#pond':73,'#mercy':24,'#station':71,'#skyline':68,'#hammons':7,'#ballpark':10,'#cox':69,'#cox-south':70,'#campus':58,'#bridge':1}
if(featuredView==='#home'&&!tourOnly)requestAnimationFrame(()=>showScreen('home'))
else if(chargerOnly)requestAnimationFrame(()=>{
 if(featuredView==='#kraft'||featuredView==='#us65')tourChoice.road=featuredView==='#kraft'?'visit74':'visit75'
 cityTours()
})
else if(featuredView==='#cockpit')requestAnimationFrame(()=>accept(true,true,false,null,{selection:'loop',stop:4,rate:1,self:true}))
else if(featuredView==='#landers')requestAnimationFrame(()=>airStart('loop','landers'))
else if(droneOnly)requestAnimationFrame(()=>{
 // Begin at North Main. Both routes land here so the public player
 // can change routes without interrupting the end sequence.
 if(liveDemo)accept(true,true,false,null,{selection:'loop',stop:0,rate:1,repeat:'both'})
 else if(featuredView==='#grant')popup('tour',eyebrow('Springfield · Music flight')+heading('Grant Avenue')+
   '<div class="skylineHero"></div>'+small('North Main skyline flight · 30 seconds')+button('Play with music','grant')+
   '<a class="btn" href="grant-avenue.mp4">Watch the video version</a>'+button('All flights','flyList','textbtn'),false)
 else if(featuredView==='#landmarks')browseLandmarks()
 else if(featuredView==='#slow')airStart('loop',0,.5)
 else if(featuredView==='#park-central')airStart('loop','park-central',.5)
 else if(['#table-rock','#west-river','#east-river'].includes(featuredView))airStart('loop',featuredView.slice(1),.5)
 else if(featuredView==='#scenic-tour')airStart('show','gardens')
 else if(featuredView==='#scenic')airStart('show','scenic',.5)
 else if(['#gardens','#golf','#creek'].includes(featuredView)){
  const id={'#gardens':41,'#golf':65,'#creek':60}[featuredView]
  airStart('destination',airCircuit.positions.findIndex(p=>p.index===id))
 }
 else if(['#kraft','#us65'].includes(featuredView))airStart('destination',airCircuit.positions.findIndex(p=>p.index===(featuredView==='#kraft'?74:75)))
 else if(featuredView==='#drone')airStart('loop')
 else if(featuredView==='#regional')airStart('regional')
 else if(/^#landmark-\d+$/.test(featuredView)&&airCircuit.positions[Number(featuredView.slice(10))-1])airStart('destination',Number(featuredView.slice(10))-1)
 else airChoose()
})
else if(!fullEdition&&['#charger','#tours','#charger-view','#north-main'].includes(featuredView)){
 requestAnimationFrame(taskLibrary)
}else if(featuredView==='#billboard'&&vanDisplay){
 requestAnimationFrame(vanDisplay.viewer)
}else if(featuredView==='#work-vans'){
 requestAnimationFrame(garage)
}else if(featuredView==='#train'||featuredView==='#freight'||Object.hasOwn(airLinks,featuredView)){
 requestAnimationFrame(()=>airLinks[featuredView]!==undefined
  ?airStart('show',airCircuit.positions.findIndex(v=>v.index===airLinks[featuredView]))
  :airStart('freight',featuredView==='#train'?1:0))
}else if(featuredView==='#tasks'){
 requestAnimationFrame(taskLibrary)
}else if(/^#task-[a-z0-9]+$/.test(featuredView)){
 requestAnimationFrame(()=>startTask(featuredView.slice(6)))
}else if(featuredView==='#mow'){
 requestAnimationFrame(()=>yardOffer('mow',true))
}else if(featuredView==='#yard'){
 requestAnimationFrame(()=>{board();yardMenu()})
}else if(featuredView==='#landmarks'){
 requestAnimationFrame(()=>{board();browseLandmarks()})
}else if(/^#landmark-\d+$/.test(featuredView)&&airCircuit.positions[Number(featuredView.slice(10))-1]){
 requestAnimationFrame(()=>airStart('show',Number(featuredView.slice(10))-1))
}else if(featuredView==='#bass-pro'){
 requestAnimationFrame(()=>airStart('regional',7))
}else if(featuredView==='#regional'){
 requestAnimationFrame(()=>airStart('regional'))
}else if(featuredView==='#glass'){
 requestAnimationFrame(()=>airStart('loop','glass'))
}else if(featuredView==='#landing'){
 requestAnimationFrame(()=>airStart('loop','landing'))
}else if(featuredView==='#drone'||featuredView==='#flights'||featuredView==='#drone-routes'||/^#drone-\d+$/.test(featuredView)&&tours[+featuredView.slice(7)]){
 requestAnimationFrame(()=>{
  if(featuredView==='#flights'){board();airChoose()}
  else airStart(featuredView==='#drone'?'loop':featuredView==='#drone-routes'?'all':+featuredView.slice(7))
 })
}else if(featuredView==='#charger'||featuredView==='#tours'){
 requestAnimationFrame(()=>{board();cityTours()})
}else if(featuredView==='#charger-view'||featuredView==='#workstation'||featuredView==='#dispatch'){
 requestAnimationFrame(()=>accept(true,true,featuredView==='#charger-view'?'charger':featuredView.slice(1)))
}else if(featuredView==='#studio'||featuredView==='#north-main'){
 requestAnimationFrame(()=>dispatch(featuredView==='#studio'?'studio':'northMain'))
}

