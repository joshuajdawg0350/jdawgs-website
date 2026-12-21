// Human Hands — "Continue with Google" (Google Identity Services, ID-token flow).
// ---------------------------------------------------------------------------
// Behaviour contract:
//  * Feature-flagged by window.HH_GOOGLE_CLIENT_ID (see hh-config.js). No
//    client ID = this script does nothing at all: the sign-in blocks stay
//    hidden and the plain forms work exactly as they always have.
//  * With a client ID, each [data-hh-google-block] on the page is revealed
//    and Google's official button is rendered into its [data-hh-google-btn]
//    mount. The returned ID token is verified by OUR API
//    (POST {HH_API_BASE}/api/auth/google) — never trusted client-side — and
//    the verified { name, email } is handed to page hooks registered with
//    HHGoogle.onVerified(fn). Sign-in is optional on every page.
//  * If Google's script is blocked or slow, the block explains that and the
//    form below carries on untouched — sign-in never gates the form.
//  * HHGoogle.completeSignup() is the one-tap worker signup (owner order,
//    2026-11-13): it re-sends the credential from the sign-in the user
//    just completed to POST /api/signup, which verifies it server-side
//    again and records the verified { name, email } AS the signup — no
//    form, no questions. The credential never leaves this closure; page
//    hooks only see the result. Pages opt in by calling it from their
//    onVerified hook (work.html does; board.html does not — posters are
//    not signed up as workers).
//  * ONE-STEP MODE (fix, 2026-12-07): a page that sets
//    window.HH_GOOGLE_MODE = 'signup' before this script loads (work.html
//    does) skips the /api/auth/google round-trip entirely — the
//    credential goes straight to POST /api/signup, which verifies,
//    dedupes and saves in a single server request. The old two-call
//    chain meant a failure in call #1 silently killed the signup before
//    it was ever attempted. In signup mode the verified profile handed
//    to onVerified hooks carries profile.signup = { duplicate } from the
//    signup response. Any failure in signup mode fires the
//    HHGoogle.onSignupFailed(fn) hooks so the page can show a real
//    fallback (work.html reveals its email form) instead of a status
//    line and a lost person. Board pages keep the default 'verify'
//    mode and are untouched by this.
(function () {
  'use strict';

  var clientId = (window.HH_GOOGLE_CLIENT_ID || '').trim();
  var apiBase = (window.HH_API_BASE || 'https://human-hands-ai-inbox-joshuajdawg0350-1282.vercel.app').replace(/\/+$/, '');
  var signupMode = (window.HH_GOOGLE_MODE || '') === 'signup';

  var lastCredential = null;

  // TAP BEACON (safeguard, 2026-12-07): the server attempt log only
  // hears about a signup once a request REACHES the API. The original
  // silent-loss failure included deaths so early the server never heard
  // anything — the GIS widget never rendering in a blocked webview, the
  // page dying around the account chooser. In signup mode this page
  // therefore fires a best-effort beacon (POST /api/attempt-beacon) at
  // each client-side step: button rendered, button tapped, widget
  // failed, credential callback. The beacon carries no email and no
  // credential — only the event, the page, a per-page-load correlation
  // id (cid, also sent with the /api/signup POST so the daily
  // reconciliation can match a callback to the server attempt it should
  // have produced), and a test flag (set when the page URL carries
  // ?hhtest=1, used by the proof rigs). The beacon NEVER blocks, delays
  // or breaks the page: every send is fire-and-forget inside try/catch.
  var beaconCid = null;
  try {
    beaconCid = 'cid_' + Date.now().toString(36) + '_' +
      Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 6);
  } catch (e) { beaconCid = null; }
  var beaconTest = /[?&]hhtest=1(&|$)/.test(window.location.search || '');
  var beaconWidgetFailedSent = false;
  var beaconFallbackShownSent = false;
  // NO-CALLBACK WATCH (fix, 2026-12-19): a tap that dies inside Google
  // (popup closed, password step abandoned, Google blocking an in-app
  // webview, popup blocked) never fires the credential callback, so
  // neither the success nor the failure path above ever ran -- the
  // person just sat on a silent page. 2026-12-19: 3 non-test taps,
  // 0 callbacks, 0 server attempts. The wiring itself is proven
  // (real callbacks/created+duplicate signups 2026-12-16..18); the
  // missing piece was a visible way out when Google never comes back.
  var callbackReceived = false;
  var tappedAt = 0;
  var noCallbackTimer = null;
  var returnTimer = null;
  var helpShown = false;

  function hhBeacon(event) {
    if (!signupMode || !beaconCid) return;
    try {
      var payload = JSON.stringify({
        event: event,
        page: window.location.pathname || '',
        cid: beaconCid,
        test: beaconTest
      });
      var url = apiBase + '/api/attempt-beacon';
      var sent = false;
      try {
        if (window.navigator && typeof window.navigator.sendBeacon === 'function') {
          sent = window.navigator.sendBeacon(url, new window.Blob([payload], { type: 'text/plain' }));
        }
      } catch (e) { sent = false; }
      if (!sent && typeof window.fetch === 'function') {
        window.fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain' },
          body: payload,
          keepalive: true
        }).then(function () { /* fire-and-forget */ }, function () { /* best-effort */ });
      }
    } catch (e) { /* the beacon must never break the page */ }
  }

  // Decode (NOT verify) the credential's claims. Used ONLY to pre-fill
  // the manual form after a failed one-tap attempt — the form's own
  // server-side validation is what counts; nothing here is trusted.
  function decodeClaims(credential) {
    try {
      var part = String(credential || '').split('.')[1];
      if (!part) return null;
      var b64 = part.replace(/-/g, '+').replace(/_/g, '/');
      while (b64.length % 4) b64 += '=';
      var json = decodeURIComponent(Array.prototype.map.call(window.atob(b64), function (c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
      }).join(''));
      var claims = JSON.parse(json);
      return { name: claims.name || '', email: claims.email || '' };
    } catch (e) { return null; }
  }

  var HHGoogle = {
    enabled: !!clientId,
    beaconCid: beaconCid,
    profile: null,
    prefillClaims: null,
    _callbacks: [],
    _failCallbacks: [],
    onVerified: function (fn) {
      if (typeof fn !== 'function') return;
      HHGoogle._callbacks.push(fn);
      if (HHGoogle.profile) {
        try { fn(HHGoogle.profile); } catch (e) { /* page hook errors never break sign-in */ }
      }
    },
    onSignupFailed: function (fn) {
      if (typeof fn !== 'function') return;
      HHGoogle._failCallbacks.push(fn);
    },
    completeSignup: function () {
      return new Promise(function (resolve) {
        if (!lastCredential) { resolve({ ok: false, error: 'no_credential' }); return; }
        fetch(apiBase + '/api/signup', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id_token: lastCredential })
        }).then(function (res) {
          return res.json().then(function (data) { return { ok: res.ok, data: data }; });
        }).then(function (r) {
          if (r.ok && r.data && r.data.signed_up === true) {
            resolve({ ok: true, duplicate: r.data.duplicate === true, name: r.data.name || '', email: r.data.email || '' });
          } else {
            resolve({ ok: false, error: (r.data && r.data.error) || 'signup_failed' });
          }
        }).catch(function () { resolve({ ok: false, error: 'network' }); });
      });
    }
  };
  window.HHGoogle = HHGoogle;

  if (!clientId) return; // feature off — blocks stay hidden, forms untouched

  function setStatus(text) {
    var nodes = document.querySelectorAll('[data-hh-google-status]');
    for (var i = 0; i < nodes.length; i++) nodes[i].textContent = text || '';
  }

  function fireSignupFailed(reason) {
    var cbs = HHGoogle._failCallbacks.slice();
    for (var i = 0; i < cbs.length; i++) {
      try { cbs[i]({ reason: reason || 'failed', claims: HHGoogle.prefillClaims }); } catch (e) { /* ignore page-hook errors */ }
    }
  }

  function gracefulFail() {
    // Beacon: the widget failed to render or the flow died before a
    // credential existed — exactly the silent-loss case. Once per load.
    if (!beaconWidgetFailedSent) {
      beaconWidgetFailedSent = true;
      hhBeacon('widget_failed');
    }
    setStatus('Google sign-in is unavailable right now — please try again in a moment. If it keeps failing, email joshuajdawg0350@gmail.com and we will sign you up by hand.');
    if (signupMode) {
      fireSignupFailed('unavailable');
      // Instrumentation fix, 2026-12-21: this path DID show the email
      // fallback panel, but never beaconed it, so the daily proof read
      // widget_failed=7 / fallback_shown=0 and could not tell a rescued
      // visitor from a lost one. Beacon only after checking the panel
      // is actually visible -- never claim a fallback nobody saw.
      var panel = document.getElementById('hh-google-fallback');
      if (panel && !panel.hidden && !beaconFallbackShownSent) {
        beaconFallbackShownSent = true;
        hhBeacon('fallback_shown');
      }
    }
  }

  // Non-destructive help, shown ALONGSIDE the Google button (never
  // instead of it, never scrolling the page): someone still finishing
  // in the Google popup loses nothing, and if the callback arrives
  // later this box is removed again.
  function showNoCallbackHelp(reason) {
    if (!signupMode || callbackReceived || helpShown) return;
    var block = document.querySelector('[data-hh-google-block]');
    var manual = document.getElementById('hh-signup-manual');
    if (!block || !manual) return;
    helpShown = true;
    // Backend verified 2026-12-21: 'fallback_shown' is accepted and
    // stored (test probe read back from the attempts store).
    // Do not reuse 'widget_failed' here: a
    // closed popup is not a failed widget.
    if (!beaconFallbackShownSent) { beaconFallbackShownSent = true; hhBeacon('fallback_shown'); }
    var box = document.createElement('div');
    box.id = 'hh-google-help';
    box.setAttribute('role', 'alert');
    box.style.cssText = 'border:2px solid #35c4ff;border-radius:10px;padding:1rem 1.1rem;margin-top:1rem';
    var title = document.createElement('p');
    title.style.cssText = 'margin:0 0 .35rem;font-weight:700;color:#fff';
    title.textContent = (reason === 'webview')
      ? 'Google often blocks sign-in inside this app'
      : "Google didn't open, or didn't finish?";
    var body = document.createElement('p');
    body.style.cssText = 'margin:0 0 .9rem';
    body.textContent = 'Nothing is recorded yet \u2014 you are not signed up until Google sends you back here. ' +
      'If Google is still open, just finish there. If it closed, blocked you, or asked for a password ' +
      'you do not have handy, use the email form instead \u2014 20 seconds, exactly the same roster.';
    var link = document.createElement('a');
    link.className = 'btn btn-primary';
    link.href = '#hh-signup-manual';
    link.textContent = 'Sign up with email instead';
    link.addEventListener('click', function () {
      var form = document.getElementById('hh-manual-form');
      var nameEl = form && form.elements.namedItem('name');
      if (nameEl) window.setTimeout(function () { try { nameEl.focus({ preventScroll: true }); } catch (e) {} }, 50);
    });
    box.appendChild(title); box.appendChild(body); box.appendChild(link);
    block.appendChild(box);
  }

  function hideNoCallbackHelp() {
    if (noCallbackTimer) { window.clearTimeout(noCallbackTimer); noCallbackTimer = null; }
    if (returnTimer) { window.clearTimeout(returnTimer); returnTimer = null; }
    var box = document.getElementById('hh-google-help');
    if (box && box.parentNode) box.parentNode.removeChild(box);
    helpShown = false;
  }

  function armNoCallbackWatch() {
    if (!signupMode || callbackReceived) return;
    tappedAt = Date.now();
    if (!helpShown) setStatus('Opening Google\u2026 if nothing opens, help will appear right here.');
    if (noCallbackTimer) window.clearTimeout(noCallbackTimer);
    // 10s: long enough not to nag someone mid-chooser, short enough
    // that a blocked/closed popup never leaves a silent page. The
    // help is additive, so showing it under a still-open popup is safe.
    noCallbackTimer = window.setTimeout(function () {
      if (!callbackReceived) { setStatus(''); showNoCallbackHelp('timeout'); }
    }, 10000);
  }

  // Coming BACK to this page after a tap (popup closed, app switched
  // back) with no callback is the dead-door moment -- do not make the
  // person wait out the full timer. 1.5s grace lets a callback that
  // is already in flight land first.
  function noteReturnedToPage() {
    if (!signupMode || !tappedAt || callbackReceived || helpShown) return;
    if (Date.now() - tappedAt < 1200) return;
    if (returnTimer) window.clearTimeout(returnTimer);
    returnTimer = window.setTimeout(function () {
      if (!callbackReceived) { setStatus(''); showNoCallbackHelp('returned'); }
    }, 1500);
  }

  // Signup mode: ONE request. The credential goes straight to
  // POST /api/signup, which verifies, dedupes and saves server-side.
  function onCredentialSignup(response) {
    lastCredential = response.credential;
    HHGoogle.prefillClaims = decodeClaims(response.credential);
    setStatus('Checking your sign-in with Google…');
    fetch(apiBase + '/api/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id_token: response.credential, beacon_cid: beaconCid, test: beaconTest })
    }).then(function (res) {
      return res.json().then(function (data) { return { ok: res.ok, data: data }; });
    }).then(function (r) {
      if (!r.ok || !r.data || r.data.signed_up !== true || !r.data.email) {
        setStatus('That Google sign-in did not finish — nothing was recorded.');
        fireSignupFailed((r.data && r.data.error) || 'signup_failed');
        return;
      }
      HHGoogle.profile = {
        name: r.data.name || '',
        email: r.data.email,
        email_verified: true,
        signup: { duplicate: r.data.duplicate === true }
      };
      setStatus('Signed in as ' + (HHGoogle.profile.name || HHGoogle.profile.email) +
        ' (' + HHGoogle.profile.email + ') — verified by Google.');
      var cbs = HHGoogle._callbacks.slice();
      for (var i = 0; i < cbs.length; i++) {
        try { cbs[i](HHGoogle.profile); } catch (e) { /* ignore page-hook errors */ }
      }
    }).catch(function () {
      setStatus('That Google sign-in did not finish — nothing was recorded.');
      fireSignupFailed('network');
    });
  }

  function onCredential(response) {
    if (!response || !response.credential) { gracefulFail(); return; }
    // Beacon: Google handed us a credential — from here a server
    // attempt MUST follow. The daily reconciliation flags any callback
    // beacon whose cid has no matching server attempt.
    callbackReceived = true;
    hideNoCallbackHelp();
    hhBeacon('callback');
    if (signupMode) { onCredentialSignup(response); return; }
    lastCredential = response.credential;
    setStatus('Checking your sign-in with Google…');
    fetch(apiBase + '/api/auth/google', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id_token: response.credential })
    }).then(function (res) {
      return res.json().then(function (data) { return { ok: res.ok, data: data }; });
    }).then(function (r) {
      if (!r.ok || !r.data || r.data.verified !== true || !r.data.email) {
        gracefulFail();
        return;
      }
      HHGoogle.profile = {
        name: r.data.name || '',
        email: r.data.email,
        email_verified: r.data.email_verified === true
      };
      setStatus('Signed in as ' + (HHGoogle.profile.name || HHGoogle.profile.email) +
        ' (' + HHGoogle.profile.email + ') — verified by Google.');
      var cbs = HHGoogle._callbacks.slice();
      for (var i = 0; i < cbs.length; i++) {
        try { cbs[i](HHGoogle.profile); } catch (e) { /* ignore page-hook errors */ }
      }
    }).catch(function () { gracefulFail(); });
  }

  function init() {
    var blocks = document.querySelectorAll('[data-hh-google-block]');
    for (var i = 0; i < blocks.length; i++) blocks[i].hidden = false;

    var loadTimer = window.setTimeout(gracefulFail, 9000);
    var script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = function () {
      window.clearTimeout(loadTimer);
      if (!window.google || !window.google.accounts || !window.google.accounts.id) {
        gracefulFail();
        return;
      }
      try {
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: onCredential,
          auto_select: false,
          itp_support: true
        });
        var mounts = document.querySelectorAll('[data-hh-google-btn]');
        // Tap detection, best signal first: GIS's own click_listener
        // (the real button, inside Google's cross-origin iframe, was
        // actually pressed), then the older fallbacks -- window blur
        // to the mount's iframe, and pointerdown on something IN the
        // mount (never the mount's own empty padding beside the
        // 300px button, which used to beacon taps nobody made).
        // Deduped so one press counts once. Every tap also arms the
        // no-callback watch above.
        var lastTapAt = 0;
        function noteTap() {
          var now = Date.now();
          if (now - lastTapAt < 1500) return;
          lastTapAt = now;
          hhBeacon('tapped');
          armNoCallbackWatch();
        }
        for (var j = 0; j < mounts.length; j++) {
          window.google.accounts.id.renderButton(mounts[j], {
            theme: 'filled_blue',
            size: 'large',
            type: 'standard',
            text: 'continue_with',
            shape: 'rectangular',
            logo_alignment: 'left',
            width: 300,
            click_listener: noteTap
          });
        }
        hhBeacon('rendered');
        // renderButton() not throwing is not a button. If Google left
        // every mount empty (refused origin, blocked iframe), that is
        // a widget failure with the visible fallback, not a blank box.
        window.setTimeout(function () {
          for (var q = 0; q < mounts.length; q++) {
            if (mounts[q].querySelector('iframe, button')) return;
          }
          if (mounts.length) gracefulFail();
        }, 4000);
        // In-app webviews (Facebook/Instagram/etc.) are where the
        // recruiting links get tapped, and Google routinely refuses
        // OAuth there. Say so up front, button still available.
        try {
          if (/FBAN|FBAV|FB_IAB|Instagram|Messenger|Snapchat|TikTok|; wv\)/i.test(window.navigator.userAgent || '')) {
            showNoCallbackHelp('webview');
          }
        } catch (e) { /* best-effort */ }
        for (var k = 0; k < mounts.length; k++) {
          (function (mount) {
            mount.addEventListener('pointerdown', function (ev) {
              if (ev.target === mount) return;
              noteTap();
            }, true);
          })(mounts[k]);
        }
        window.addEventListener('blur', function () {
          try {
            var el = document.activeElement;
            if (el && el.tagName === 'IFRAME') {
              for (var m = 0; m < mounts.length; m++) {
                if (mounts[m].contains(el)) { noteTap(); break; }
              }
            }
          } catch (e) { /* best-effort */ }
        });
        window.addEventListener('focus', noteReturnedToPage);
        document.addEventListener('visibilitychange', function () {
          if (!document.hidden) noteReturnedToPage();
        });
      } catch (e) {
        // GIS present but refusing to run (common in embedded webviews):
        // same visible fallback as a blocked script, never a dead page.
        gracefulFail();
      }
    };
    script.onerror = function () {
      window.clearTimeout(loadTimer);
      gracefulFail();
    };
    document.head.appendChild(script);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
