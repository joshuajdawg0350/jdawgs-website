'use strict';
// Start the selected image before the city scripts load. The two layouts have
// distinct framing so a narrow phone never crops a wheel or the company mark.
const workVans = [
 {skin:4,key:'field',name:'Field Service',finish:'Pearl & evergreen',detail:'Ladder rack',scene:'at the fire station'},
 {skin:5,key:'city-rack',name:'City Runner',finish:'Gloss black',detail:'Ladder rack & LED screen',scene:'downtown at dusk'},
 {skin:6,key:'trades',name:'Tradesman',finish:'Burgundy & ivory',detail:'High roof, tube carrier',scene:'beside the railway'}
]
function workVanFor(skin){
 return workVans.find(v=>v.skin===skin) || workVans[skin===3?2:skin===0?1:0]
}
function showVanCover(skin){
 const van=workVanFor(skin),img=document.getElementById('coverVehicle')
 const base='van-'+van.key
 document.getElementById('coverPortrait').srcset=base+'-mobile.webp'
 img.alt='Human Hands '+van.name+' work van '+(van.skin===5?'with a ladder rack and LED billboard ':'')+van.scene+' in Springfield, Missouri'
 img.src=base+'-cover.webp'
 if(typeof vanDisplay!=='undefined')vanDisplay?.align()
}
function selectedVan(saved){
 // Move the original automatic defaults to City Runner, keeping deliberate
 // garage selections and classic custom paints across releases.
 const skin=saved?.skin
 if(!saved?.vanEdition&&(skin===0||skin===4))return 5
 return Number.isInteger(skin)&&skin>=0&&skin<=6?skin:5
}
{
 let saved
 try{saved=JSON.parse(localStorage.getItem('sgf-site-3d-01'))}catch{}
 showVanCover(selectedVan(saved))
}
