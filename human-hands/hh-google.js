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
    setStatus('Google sign-in is unavailable right now — please try again in a moment. If it keeps failing, email joshuajdawg0350@gmail.com and we will sign you up by hand.');
    if (signupMode) fireSignupFailed('unavailable');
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
      body: JSON.stringify({ id_token: response.credential })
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
          auto_select: false
        });
        var mounts = document.querySelectorAll('[data-hh-google-btn]');
        for (var j = 0; j < mounts.length; j++) {
          window.google.accounts.id.renderButton(mounts[j], {
            theme: 'filled_blue',
            size: 'large',
            type: 'standard',
            text: 'continue_with',
            shape: 'rectangular',
            logo_alignment: 'left',
            width: 300
          });
        }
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
