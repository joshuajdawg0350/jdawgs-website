// Opt-in, local only. Count completed game render submissions, not unrelated UI callbacks.
(()=>{
 if(!globalThis.location?.search||new URLSearchParams(location.search).get('fps')!=='1')return;
 const badge=document.createElement('div');
 badge.id='jdFrameRate';
 badge.style.cssText='pointer-events:none;position:fixed;z-index:2147483647;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 3px);padding:3px 7px;background:#03121ee8;color:#e4f6ff;border-radius:5px;white-space:nowrap;font:600 11px/14px system-ui;font-variant-numeric:tabular-nums';
 let mode='',start=0,last=0,frames=0,worst=0;
 const reset=()=>{mode='';badge.hidden=true};
 document.addEventListener('visibilitychange',reset);
 globalThis.jdFrameMeter=label=>{
   if(!label||document.hidden){if(mode)reset();return}
   const now=performance.now();
   if(mode!==label){
     mode=label;start=last=now;frames=worst=0;
     if(!badge.isConnected)document.body.appendChild(badge);
     badge.hidden=false;badge.textContent=mode+' · Measuring…';return
   }
   frames++;worst=Math.max(worst,now-last);last=now;
   const span=now-start;
   if(span>=1500){
     const rate=1000*frames/span;
     badge.textContent=mode+' · '+rate.toFixed(1)+' FPS · '+Math.round(worst)+' ms peak'+(typeof world!=='undefined'&&world?.levelName?' · '+world.levelName:'');
     badge.style.color=rate>=29?'#a9ffdd':rate>=23?'#ffdfa0':'#ffb4b4';
     start=now;frames=worst=0
   }
 };
})();
