/* ==========================================================================
   HOUSE SETTINGS. These lines are the only ones you should need to touch.
   ========================================================================== */
window.HH_SETTINGS = {

  /* >>> LIVE SERVER ADDRESS GOES HERE <<<
     This is what makes every phone share one map. Put the address of the running
     Human Hands live server between the quotes, like "https://live.jdawgsindustries.com".
     Write "same" if the live server is what's serving this page.
     Empty = practice mode: everything works, but only on the phone you're holding,
     and the page says so. */
  LIVE_SERVER: "https://human-hands-live.joshuajdawg0350.workers.dev",

  /* >>> GOOGLE MAPS KEY GOES HERE <<<
     Leave this empty to run the Human Hands lit map (that's the flagship one, no key needed).
     Paste a key and the whole map switches to Google Maps instead. The key needs
     "Maps JavaScript API" and "Geocoding API" turned on, billing on, and
     jdawgsindustries.com allowed. */
  GOOGLE_MAPS_API_KEY: "",

  /* Example jobs show up in practice mode only, each one labeled "Example".
     They never appear once LIVE_SERVER is filled in, whatever this says. */
  SHOW_EXAMPLE_JOBS: true,

  /* Where the signup QR code sends people. "auto" = this map's own signup page when it's
     on the web, and the main site's signup page when it isn't. Or put any address here. */
  SIGNUP_QR_URL: "auto",
  MAIN_SIGNUP: "https://humanhands.digital/work.html",

  /* Where Exit goes, and where "Report a problem" goes. */
  SITE_HOME: "https://humanhands.digital/",
  SUPPORT_URL: "https://jdawgsindustries.com/support.html",

  /* Money. The fee is added on top of the job price. The worker always gets 100% plus tips.
     If you change these, change HH_FEE and HH_OFFER on the live server to match. */
  FEE_PERCENT: 20,
  FREE_OFFER_DOLLARS: 100,

  /* Where the map opens when a phone won't say where it is. */
  START_AT: { lat: 37.2089, lng: -93.2923, name: "Springfield, MO" },

  /* Street data for the whole United States. Free, no key. See the notes if you ever
     want to host your own copy. */
  TILES: "https://tiles.openfreemap.org/planet",

  /* false = computers can use the page too, in a phone-size frame (good for testing).
     true  = computers can look, but posting, claiming and signing up need a phone. */
  LOCK_COMPUTERS_OUT: false
};

/* The globe is the app's first screen, with Find jobs, and a finish line for new workers that includes Stripe's page
   (Dec 26, 2026). Take this block out to go back to the map. */
(function () {
  var here = (document.currentScript || {}).src || '', at = function (f) { return new URL(f, here || location.href).href; };
  function add(f) { var s = document.createElement('script'); s.src = at(f); document.body.appendChild(s); }
  function go() { if (/\/map(\/|$)/.test(location.pathname)) add('globe-home-2.js'); add('finish-4.js'); add('signup-help-1.js'); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();

/* Two lines in the app were written before cards worked. With cards on, a poster pays by card
   first and the money is held, so the app says that (Jan 2, 2027). Kept in this file because
   phones always fetch it fresh. Take this block out once app.js itself says it. */
(function () {
  if (!/\/map(\/|$)/.test(location.pathname)) return;
  var on = false, t = 0;
  function fix() {
    var all = document.querySelectorAll('#view p.sub, #over p.sub, #sheet p.sub');
    for (var i = 0; i < all.length; i++) {
      var p = all[i], s = p.textContent;
      if (/^You pay after you.ve seen the photo/.test(s)) {
        var sum = (document.getElementById('math') || {}).textContent || '';
        p.textContent = /You pay\s*\$0(\.00)?(?![\d.])/.test(sum)
          ? 'You pay nothing for this one. You look at the photo and say it’s done right before the worker is paid. You can take the job down any time before somebody pulls it.'
          : 'You pay by card on the next page. The money is held until you’ve seen the photo and said it’s done right. Take the job down any time before somebody pulls it and you get all of it back.';
      } else if (/This marks the job paid\. No card is charged by the map\./.test(s)) p.textContent = s.replace(/This marks the job paid\. No card is charged by the map\./, 'This job is paid and closed.');
    }
  }
  function soon() { if (on) { clearTimeout(t); t = setTimeout(fix, 30); } }
  function go() {
    var server = window.HH_SETTINGS.LIVE_SERVER; if (!/^https?:/.test(server)) return;
    fetch(server + '/live').then(function (r) { return r.json(); }).then(function (v) { on = !!v.cards; soon(); }).catch(function () {});
    new MutationObserver(soon).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
