/* J-Dawgs Industries LLC — Software Shop cart.
   One cart for the whole jdawgsindustries.com shop: "Add to Cart"
   buttons on the Software Shop floor (and a shared cart pill on the
   storefront and the AI Tool Store), a drawer with the item list and
   the running total, and ONE checkout at the end. Checkout hands the
   whole cart to Gumroad's own multi-product checkout
   (gumroad.com/checkout?product=<slug>&product=<slug>...), so every
   item still settles through its own existing Gumroad product — no
   new payment plumbing, no price changes. Prices below mirror the
   prices printed on the shop floor and in shop-catalog.json.
   Items that do not sell through Gumroad (Stripe services, email-order
   New Lanes tools, the AI Tool Store's Stripe items) are NOT in this
   catalog: they keep their own buttons and check out on their own. */
(function () {
  'use strict';

  var LS_KEY = 'jdawgs-cart-v1';
  var CHECKOUT_BASE = 'https://gumroad.com/checkout';

  // slug = the product's Gumroad permalink. cents = the listed price.
  var PRODUCTS = {
    'q-day-ledger': { name: 'Q-Day Ledger', cents: 149900, co: 'layniq' },
    'kzrtgn': { name: '10-Question Prompt Builder', cents: 1999 },
    'fwlvil': { name: 'Cross-Platform AI Prompt Generator', cents: 2999 },
    'wzysco': { name: '2FA Sweeper', cents: 1499 },
    'qfrocs': { name: 'Key Janitor', cents: 1999 },
    'epcnft': { name: 'Repo Scanner', cents: 2999 },
    'dejku': { name: 'Login Tripwire', cents: 1999 },
    'econtn': { name: 'Defacement Watch', cents: 2499 },
    'snoug': { name: 'Backup Proof', cents: 1999 },
    'rsrxkh': { name: 'Gatekeeper Filter', cents: 1499 },
    'ktyzvq': { name: 'Device Heartbeat', cents: 1499 },
    'fuuajt': { name: 'Family Guard', cents: 2499 },
    'chlado': { name: 'The Canary', cents: 1999 },
    'etliqc': { name: 'J-Dawgs Age-Signal Readiness Kit', cents: 2999 },
    'python-code-generator': { name: 'J-Dawgs Python Code Generator', cents: 999, co: 'nhdhot' },
    'j-dawgs-universal-music-maker': { name: 'J-Dawgs Universal Music Maker', cents: 999, co: 'aitqcp' },
    'kpwdnl': { name: 'J-Dawgs Pocket Player', cents: 999 },
    'buqbe': { name: 'J-Dawgs Caption & Hook Studio', cents: 999 },
    'pictvb': { name: 'J-Dawgs Graphics Pack Studio', cents: 799 },
    'spvguy': { name: 'J-Dawgs Pocket Mix Studio', cents: 799 },
    'qxtybs': { name: 'J-Dawgs Seller Photo Studio', cents: 799 },
    'cegva': { name: 'J-Dawgs Audio Fixer', cents: 799 },
    'ksgfixj': { name: 'J-Dawgs Trades Test-Prep Flashcard Studio', cents: 699 },
    'degdfi': { name: 'J-Dawgs Thumbnail & Title Studio', cents: 499 },
    'xdhmgx': { name: 'J-Dawgs Sleep Sound Studio', cents: 499 },
    'peyprf': { name: 'J-Dawgs Party Cards', cents: 499 },
    'hewwke': { name: 'J-Dawgs Moving Box & Belongings Finder', cents: 499 },
    'auto-tune-data': { name: 'J-Dawgs Auto Tune Data', cents: 499, co: 'yamzh' },
    'ulfagw': { name: 'J-Dawgs Daily Break', cents: 399 },
    'ouzndw': { name: 'J-Dawgs Ringtone & Alert Maker', cents: 399 },
    'dgrqdo': { name: 'J-Dawgs Speaker Rescue', cents: 299 }
  };

  function money(cents) {
    return '$' + (cents / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function loadCart() {
    try {
      var raw = JSON.parse(localStorage.getItem(LS_KEY) || '[]');
      if (!Array.isArray(raw)) return [];
      return raw.filter(function (slug) { return PRODUCTS[slug]; });
    } catch (e) { return []; }
  }
  function saveCart() {
    try { localStorage.setItem(LS_KEY, JSON.stringify(cart)); } catch (e) {}
  }

  var cart = loadCart();
  var pill, pillLabel, pillTotal, panel, scrim, itemsEl, totalEl, checkoutBtn, clearBtn;

  function totalCents() {
    return cart.reduce(function (sum, slug) { return sum + PRODUCTS[slug].cents; }, 0);
  }
  function checkoutUrl() {
    // Four products carry a custom /l/ alias (q-day-ledger and three
    // studio tools): Gumroad's checkout only accepts their canonical
    // permalinks, recorded per product as "co" and verified live
    // against gumroad.com/checkout on 2026-12-09.
    return CHECKOUT_BASE + '?' + cart.map(function (slug) {
      return 'product=' + encodeURIComponent(PRODUCTS[slug].co || slug);
    }).join('&');
  }

  function render() {
    var n = cart.length;
    pillLabel.textContent = 'Cart · ' + n + (n === 1 ? ' item' : ' items');
    pillTotal.textContent = money(totalCents());
    pill.classList.toggle('empty', n === 0);
    itemsEl.innerHTML = '';
    if (!n) {
      var empty = document.createElement('p');
      empty.className = 'jd-cart-empty';
      empty.textContent = 'Your cart is empty. Add anything you like as you browse the shop — check out once when you are done.';
      itemsEl.appendChild(empty);
    }
    cart.forEach(function (slug) {
      var line = document.createElement('div');
      line.className = 'jd-cart-line';
      var name = document.createElement('a');
      name.className = 'jd-line-name';
      name.href = 'https://jdawgs.gumroad.com/l/' + slug;
      name.target = '_blank';
      name.rel = 'noopener';
      name.textContent = PRODUCTS[slug].name;
      var price = document.createElement('span');
      price.className = 'jd-line-price';
      price.textContent = money(PRODUCTS[slug].cents);
      var rm = document.createElement('button');
      rm.className = 'jd-line-remove';
      rm.type = 'button';
      rm.textContent = 'Remove';
      rm.setAttribute('aria-label', 'Remove ' + PRODUCTS[slug].name + ' from cart');
      rm.addEventListener('click', function () { removeFromCart(slug); });
      line.appendChild(name); line.appendChild(price); line.appendChild(rm);
      itemsEl.appendChild(line);
    });
    totalEl.textContent = money(totalCents());
    checkoutBtn.disabled = n === 0;
    checkoutBtn.textContent = n === 0 ? 'Checkout' : 'Checkout — ' + money(totalCents());
    document.querySelectorAll('.jd-add').forEach(function (btn) {
      var slug = btn.getAttribute('data-slug');
      if (!slug || !PRODUCTS[slug]) return;
      var inCart = cart.indexOf(slug) !== -1;
      btn.classList.toggle('in-cart', inCart);
      var label = btn.getAttribute('data-label') || 'Add to Cart';
      btn.textContent = inCart ? 'In Cart — View' : label;
    });
  }

  function addToCart(slug) {
    if (cart.indexOf(slug) === -1) { cart.push(slug); saveCart(); render(); }
  }
  function removeFromCart(slug) {
    cart = cart.filter(function (x) { return x !== slug; });
    saveCart(); render();
  }

  function openPanel() { panel.classList.add('open'); scrim.classList.add('open'); }
  function closePanel() { panel.classList.remove('open'); scrim.classList.remove('open'); }

  function checkout() {
    if (!cart.length) return;
    window.location.href = checkoutUrl();
  }

  function init() {
    // Add-to-cart buttons (server-rendered with class "jd-add").
    document.querySelectorAll('.jd-add').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var slug = btn.getAttribute('data-slug');
        if (!slug || !PRODUCTS[slug]) return;
        if (cart.indexOf(slug) !== -1) { openPanel(); return; }
        addToCart(slug);
      });
    });

    // Cart pill: into the page's slot when it provides one, else fixed.
    pill = document.createElement('div');
    pill.id = 'jd-cart-pill';
    pill.innerHTML = '<span class="jd-pill-label"></span><span class="jd-pill-total"></span>';
    var viewBtn = document.createElement('button');
    viewBtn.type = 'button';
    viewBtn.textContent = 'View Cart';
    viewBtn.addEventListener('click', openPanel);
    pill.appendChild(viewBtn);
    pillLabel = pill.querySelector('.jd-pill-label');
    pillTotal = pill.querySelector('.jd-pill-total');
    var slot = document.getElementById('jd-cart-slot');
    if (slot) { pill.classList.add('in-slot'); slot.appendChild(pill); }
    else document.body.appendChild(pill);

    // Scrim + panel.
    scrim = document.createElement('div');
    scrim.id = 'jd-cart-scrim';
    scrim.addEventListener('click', closePanel);
    document.body.appendChild(scrim);

    panel = document.createElement('aside');
    panel.id = 'jd-cart-panel';
    panel.setAttribute('aria-label', 'Shopping cart');
    panel.innerHTML =
      '<div class="jd-cart-head"><h2>Your Cart</h2><button id="jd-cart-close" type="button" aria-label="Close cart">✕</button></div>' +
      '<div id="jd-cart-items"></div>' +
      '<div id="jd-cart-foot">' +
      '<div class="jd-cart-totalrow"><span class="t">Total</span><span class="v" id="jd-cart-total"></span></div>' +
      '<p class="jd-cart-note">One checkout for the whole cart, on Gumroad — every item settles through its own Gumroad product page, at the price shown here. Q-Day Ledger enters the cart at its $1,499 Ledger tier; pick a bigger tier on its Gumroad page before you pay. Done-for-you services, email-order tools, and the AI Tool Store&#8217;s Stripe items (Unlimited Pass, Safety Score report, Credential Compass) are not in this cart — they keep their own buttons and check out on their own.</p>' +
      '<button id="jd-checkout-btn" type="button">Checkout</button>' +
      '<button id="jd-clear-btn" type="button">Clear cart</button>' +
      '<p class="jd-cart-guar">Our guarantee: If we can&#8217;t fix it, we will refund you.</p>' +
      '</div>';
    document.body.appendChild(panel);
    itemsEl = panel.querySelector('#jd-cart-items');
    totalEl = panel.querySelector('#jd-cart-total');
    checkoutBtn = panel.querySelector('#jd-checkout-btn');
    clearBtn = panel.querySelector('#jd-clear-btn');
    panel.querySelector('#jd-cart-close').addEventListener('click', closePanel);
    checkoutBtn.addEventListener('click', checkout);
    clearBtn.addEventListener('click', function () { cart = []; saveCart(); render(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closePanel(); });

    render();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
