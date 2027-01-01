/* DJALLON — boutique, panier, livraison, commande WhatsApp */
(function () {
  'use strict';

  // Numéro WhatsApp de la boutique (format international sans "+", ex. "224620000000").
  // Laissé vide volontairement : aucune commande n'invente de numéro.
  var WHATSAPP_NUMBER = '';

  var DELIVERY = { conakry: 10000, region: 20000, freeFromItems: 2 };
  var CURRENCY = 'GNF';

  var PRODUCTS = {
    'miel-500': {
      name: 'Miel DJALLON 500 g', tag: '500 g', price: 75000, img: 'assets/hero.webp',
      desc: 'Miel de forêt du Fouta Djallon, coulant, récolté à la main en saison sèche. Le format du quotidien, en verre, fermé d’un tissu de coton.',
      points: ['Pot en verre 500 g', 'Couvercle en tissu et ficelle', 'À garder à l’abri de la lumière']
    },
    'miel-1kg': {
      name: 'Miel DJALLON 1 kg', tag: '1 kg · le plus demandé', price: 135000, img: 'assets/sizes.webp',
      desc: 'Le grand format pour la maison : même miel, même ruche, même récolte. Le meilleur prix au kilo.',
      points: ['Pot en verre 1 kg', 'Idéal famille et cuisine', 'Meilleur prix au kilo']
    },
    'rayon-400': {
      name: 'Rayon de miel 400 g', tag: '400 g · le brut', price: 95000, img: 'assets/comb.webp',
      desc: 'Le morceau de cire tel quel, avec ses alvéoles. À croquer ou à laisser fondre dans une boisson chaude.',
      points: ['Rayon de cire naturel 400 g', 'À croquer ou à fondre', 'Récolté à la main']
    }
  };
  var ORDER = ['miel-500', 'miel-1kg', 'rayon-400'];
  var CITIES = { conakry: 'Conakry', region: 'Région de Guinée' };

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var fmt = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ' + CURRENCY; };

  /* ---------- PANIER (persistant) ---------- */
  var cart = {};
  try { cart = JSON.parse(localStorage.getItem('djallon_cart_v1') || '{}') || {}; } catch (e) { cart = {}; }
  ORDER.forEach(function (id) { if (!PRODUCTS[id] || !Number.isInteger(cart[id]) || cart[id] < 1) delete cart[id]; });

  function save() { try { localStorage.setItem('djallon_cart_v1', JSON.stringify(cart)); } catch (e) {} }
  function lines() {
    return ORDER.filter(function (id) { return cart[id] > 0; }).map(function (id) {
      var p = PRODUCTS[id];
      return { id: id, name: p.name, qty: cart[id], unit: p.price, total: p.price * cart[id], img: p.img };
    });
  }
  function count() { return ORDER.reduce(function (s, id) { return s + (cart[id] || 0); }, 0); }
  function subtotal() { return lines().reduce(function (s, l) { return s + l.total; }, 0); }
  function shipping(city) {
    var c = count();
    if (!c) return 0;
    if (city === 'conakry') return c >= DELIVERY.freeFromItems ? 0 : DELIVERY.conakry;
    return DELIVERY.region;
  }
  function shipLabel(city) {
    if (!count()) return '—';
    if (city === 'conakry' && count() >= DELIVERY.freeFromItems) return 'Offerte';
    return fmt(shipping(city));
  }

  function add(id, silent) {
    if (!PRODUCTS[id]) return;
    cart[id] = (cart[id] || 0) + 1;
    save(); render();
    if (!silent) toast(PRODUCTS[id].name + ' ajouté au panier');
    bump();
  }
  function setQty(id, q) {
    if (q < 1) delete cart[id]; else cart[id] = Math.min(50, q);
    save(); render();
  }
  function bump() {
    var b = $('#cartCount');
    if (!b) return;
    b.animate ? b.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.45)' }, { transform: 'scale(1)' }], { duration: 300 }) : null;
  }

  function render() {
    var cc = $('#cartCount'); if (cc) cc.textContent = count();
    var list = $('#cartList');
    if (list) {
      list.innerHTML = '';
      var L = lines();
      if (!L.length) {
        var li = document.createElement('li'); li.className = 'cart-empty';
        li.textContent = 'Ton panier est vide. Le miel t’attend dans la boutique.';
        list.appendChild(li);
      } else {
        L.forEach(function (l) {
          var row = document.createElement('li');
          var img = document.createElement('img'); img.className = 'ci-thumb'; img.src = l.img; img.alt = ''; img.width = 52; img.height = 64;
          var main = document.createElement('div'); main.className = 'ci-main';
          var nm = document.createElement('div'); nm.className = 'ci-name'; nm.textContent = l.name;
          var pr = document.createElement('div'); pr.className = 'ci-price'; pr.textContent = fmt(l.unit) + ' × ' + l.qty + ' = ' + fmt(l.total);
          main.appendChild(nm); main.appendChild(pr);
          var qty = document.createElement('div'); qty.className = 'qty';
          var minus = document.createElement('button'); minus.type = 'button'; minus.textContent = '−'; minus.setAttribute('aria-label', 'Retirer un ' + l.name);
          minus.addEventListener('click', function () { setQty(l.id, l.qty - 1); });
          var num = document.createElement('span'); num.textContent = l.qty;
          var plus = document.createElement('button'); plus.type = 'button'; plus.textContent = '+'; plus.setAttribute('aria-label', 'Ajouter un ' + l.name);
          plus.addEventListener('click', function () { setQty(l.id, l.qty + 1); });
          qty.appendChild(minus); qty.appendChild(num); qty.appendChild(plus);
          var rm = document.createElement('button'); rm.type = 'button'; rm.className = 'ci-rm'; rm.textContent = 'Retirer';
          rm.addEventListener('click', function () { setQty(l.id, 0); toast('Retiré du panier'); });
          row.appendChild(img); row.appendChild(main); row.appendChild(qty); row.appendChild(rm);
          list.appendChild(row);
        });
      }
    }
    var sub = subtotal();
    var cs = $('#cartSub'); if (cs) cs.textContent = fmt(sub);
    var csh = $('#cartShip'); if (csh) csh.textContent = shipLabel('conakry');
    var ct = $('#cartTotal'); if (ct) ct.textContent = fmt(sub + (count() ? shipping('conakry') : 0));
    renderOrder();
  }

  /* ---------- RÉCAP COMMANDE ---------- */
  var form = $('#orderForm');
  function city() { var s = $('#fCity'); return s ? s.value : 'conakry'; }
  function renderOrder() {
    var ol = $('#orderList');
    if (!ol) return;
    ol.innerHTML = '';
    var L = lines();
    if (!L.length) {
      var e = document.createElement('li'); e.className = 'empty'; e.textContent = 'Panier vide pour l’instant.';
      ol.appendChild(e);
    } else {
      L.forEach(function (l) {
        var li = document.createElement('li');
        var s1 = document.createElement('span'); s1.textContent = l.qty + ' × ' + l.name;
        var s2 = document.createElement('b'); s2.textContent = fmt(l.total);
        li.appendChild(s1); li.appendChild(s2); ol.appendChild(li);
      });
    }
    var sub = subtotal(), c = count(), cityV = city(), sh = shipping(cityV);
    var os = $('#orderSub'); if (os) os.textContent = fmt(sub);
    var osh = $('#orderShip'); if (osh) osh.textContent = c ? (cityV === 'conakry' && c >= DELIVERY.freeFromItems ? 'Offerte' : fmt(sh)) : '—';
    var ot = $('#orderTotal'); if (ot) ot.textContent = fmt(sub + (c ? sh : 0));
    var note = $('#shipNote');
    if (note) {
      if (!c) note.textContent = 'Ajoute un miel à ton panier pour voir le total.';
      else if (cityV === 'conakry') note.textContent = c >= DELIVERY.freeFromItems ? 'Livraison Conakry offerte (à partir de 2 articles).' : 'Livraison Conakry : ' + fmt(DELIVERY.conakry) + '. Offerte dès 2 articles : il en manque ' + (DELIVERY.freeFromItems - c) + '.';
      else note.textContent = 'Livraison en région : ' + fmt(DELIVERY.region) + ' par transporteur.';
    }
  }

  /* ---------- WHATSAPP ---------- */
  function message() {
    var v = function (id) { var el = $(id); return el ? el.value.trim() : ''; };
    var L = lines(), sub = subtotal(), cityV = city(), sh = shipping(cityV), total = sub + sh;
    var out = ['Bonjour DJALLON, je souhaite passer commande :', ''];
    L.forEach(function (l) { out.push('• ' + l.qty + ' × ' + l.name + ' — ' + fmt(l.total)); });
    out.push('', 'Sous-total : ' + fmt(sub), 'Livraison (' + CITIES[cityV] + ') : ' + (sh ? fmt(sh) : 'offerte'), 'Total : ' + fmt(total), '');
    out.push('Nom : ' + v('#fName'));
    out.push('Téléphone : ' + v('#fPhone'));
    out.push('Ville : ' + CITIES[cityV]);
    out.push('Adresse : ' + v('#fAddr'));
    if (v('#fNote')) out.push('Instructions : ' + v('#fNote'));
    out.push('', 'Paiement : Orange Money ou à la livraison (à confirmer).');
    return out.join('\n');
  }

  var lastMsg = '';
  function submit(e) {
    if (e) e.preventDefault();
    var err = $('#formErr');
    function fail(msg, el) {
      if (err) { err.textContent = msg; err.hidden = false; }
      if (el) { el.classList.add('invalid'); el.focus(); }
    }
    if (err) err.hidden = true;
    $$('.fields input, .fields select').forEach(function (i) { i.classList.remove('invalid'); });
    if (!count()) { fail('Ton panier est vide : ajoute au moins un miel avant de commander.', null); toast('Panier vide'); return; }
    var name = $('#fName'), phone = $('#fPhone'), addr = $('#fAddr');
    if (name.value.trim().length < 2) return fail('Indique ton nom complet.', name);
    if (phone.value.replace(/\D/g, '').length < 8) return fail('Indique un numéro de téléphone valide.', phone);
    if (addr.value.trim().length < 3) return fail('Indique ton adresse ou ton quartier.', addr);

    lastMsg = message();
    var num = String(WHATSAPP_NUMBER || '').replace(/\D/g, '');
    if (!num) {
      // Numéro non configuré : on montre le message prêt et une indication claire, sans inventer de numéro.
      var box = $('#waMissing'), ta = $('#waText');
      if (ta) ta.value = lastMsg;
      if (box) { box.hidden = false; box.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
      if (err) { err.textContent = 'Le numéro WhatsApp de la boutique n’est pas encore configuré. Ton message est prêt ci-dessous : copie-le et envoie-le à la boutique.'; err.hidden = false; }
      toast('Message de commande prêt');
      return;
    }
    window.open('https://wa.me/' + num + '?text=' + encodeURIComponent(lastMsg), '_blank', 'noopener');
    toast('WhatsApp s’ouvre avec ta commande');
  }

  function copyMsg() {
    var ta = $('#waText'); if (!ta || !ta.value) return;
    var done = function () { toast('Message copié'); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(ta.value).then(done, function () { ta.select(); try { document.execCommand('copy'); done(); } catch (e) {} });
    } else { ta.select(); try { document.execCommand('copy'); done(); } catch (e) {} }
  }

  /* ---------- TIROIR / MODALES ---------- */
  var drawer = $('#drawer'), scrim = $('#scrim');
  function openCart() {
    if (!drawer) return;
    drawer.classList.add('open'); drawer.setAttribute('aria-hidden', 'false');
    if (scrim) scrim.classList.add('open');
    document.body.style.overflow = 'hidden';
    var c = $('#cartClose'); if (c) c.focus();
  }
  function closeAll() {
    if (drawer) { drawer.classList.remove('open'); drawer.setAttribute('aria-hidden', 'true'); }
    if (scrim) scrim.classList.remove('open');
    closeProduct(); closeInfo();
    document.body.style.overflow = '';
  }

  var pmodal = $('#pmodal'), currentP = null;
  function openProduct(id) {
    var p = PRODUCTS[id]; if (!p || !pmodal) return;
    currentP = id;
    $('#pmImg').src = p.img; $('#pmImg').alt = p.name + ' — pot de miel DJALLON';
    $('#pmTag').textContent = p.tag; $('#pmTitle').textContent = p.name;
    $('#pmPrice').textContent = fmt(p.price); $('#pmDesc').textContent = p.desc;
    var ul = $('#pmPoints'); ul.innerHTML = '';
    p.points.forEach(function (t) { var li = document.createElement('li'); li.textContent = t; ul.appendChild(li); });
    $('#pmAdd').dataset.add = id;
    pmodal.hidden = false;
    var b = $('#pmClose'); if (b) b.focus();
  }
  function closeProduct() { if (pmodal) pmodal.hidden = true; currentP = null; }

  var INFO = {
    legal: ['Mentions légales', ['DJALLON est une marque de miel naturel du Fouta Djallon, en Guinée.', 'Les commandes se passent par WhatsApp et sont confirmées par la boutique avant la livraison. Les prix sont indiqués en francs guinéens (GNF).', 'Ce site a été conçu par KARBAL AI.']],
    privacy: ['Confidentialité', ['Les informations que tu saisis (nom, téléphone, ville, adresse, instructions) servent uniquement à préparer et livrer ta commande. Elles ne sont ni vendues ni partagées.', 'Ton panier est enregistré dans ton navigateur (stockage local) pour être conservé si tu actualises la page.', 'Aucun paiement en ligne n’est effectué sur ce site : le paiement se règle avec la boutique (Orange Money ou à la livraison).']]
  };
  var lmodal = $('#lmodal');
  function openInfo(k) {
    var d = INFO[k]; if (!d || !lmodal) return;
    $('#lmTitle').textContent = d[0];
    var b = $('#lmBody'); b.innerHTML = '';
    d[1].forEach(function (t) { var p = document.createElement('p'); p.textContent = t; b.appendChild(p); });
    lmodal.hidden = false;
  }
  function closeInfo() { if (lmodal) lmodal.hidden = true; }

  /* ---------- TOAST ---------- */
  var tTimer;
  function toast(msg) {
    var t = $('#toast'); if (!t) return;
    t.textContent = msg; t.classList.add('show');
    clearTimeout(tTimer); tTimer = setTimeout(function () { t.classList.remove('show'); }, 2600);
  }

  /* ---------- ÉVÉNEMENTS ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target;
    var addBtn = t.closest && t.closest('[data-add]');
    if (addBtn) { e.preventDefault(); add(addBtn.dataset.add); return; }
    var det = t.closest && t.closest('[data-detail]');
    if (det) { e.preventDefault(); openProduct(det.dataset.detail); return; }
    var mod = t.closest && t.closest('[data-modal]');
    if (mod) { e.preventDefault(); openInfo(mod.dataset.modal); return; }
  });
  if ($('#cartOpen')) $('#cartOpen').addEventListener('click', openCart);
  if ($('#cartClose')) $('#cartClose').addEventListener('click', closeAll);
  if ($('#goOrder')) $('#goOrder').addEventListener('click', closeAll);
  if (scrim) scrim.addEventListener('click', closeAll);
  if ($('#pmClose')) $('#pmClose').addEventListener('click', closeProduct);
  if ($('#lmClose')) $('#lmClose').addEventListener('click', closeInfo);
  if (pmodal) pmodal.addEventListener('click', function (e) { if (e.target === pmodal) closeProduct(); });
  if (lmodal) lmodal.addEventListener('click', function (e) { if (e.target === lmodal) closeInfo(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeAll(); });

  if (form) {
    form.addEventListener('submit', submit);
    var sel = $('#fCity'); if (sel) sel.addEventListener('change', renderOrder);
  }
  if ($('#waCopy')) $('#waCopy').addEventListener('click', copyMsg);

  /* ---------- NAV, BURGER, PROGRESSION ---------- */
  var nav = $('#nav'), burger = $('#burger'), links = $('#links'), bar = $('#progressBar');
  function onScroll() {
    var y = window.scrollY || 0;
    if (nav) nav.classList.toggle('scrolled', y > 40);
    var doc = document.documentElement.scrollHeight - window.innerHeight;
    if (bar) bar.style.transform = 'scaleX(' + Math.min(1, Math.max(0, y / Math.max(1, doc))) + ')';
    parallax();
  }
  if (burger && links) {
    burger.addEventListener('click', function () {
      var open = links.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    $$('#links a').forEach(function (a) { a.addEventListener('click', function () { links.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); }); });
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- APPARITION + PARALLAXE ---------- */
  var revealEls = $$('[data-reveal]');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else { revealEls.forEach(function (el) { el.classList.add('in'); }); }

  var pxEls = $$('[data-parallax]');
  function parallax() {
    if (!pxEls.length || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var vh = window.innerHeight;
    pxEls.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      var img = el.querySelector('img') || el;
      var speed = parseFloat(el.dataset.parallax) || 0.08;
      var off = (r.top + r.height / 2 - vh / 2) * -speed;
      img.style.transform = 'translate3d(0,' + off.toFixed(1) + 'px,0) scale(1.08)';
    });
  }

  /* ---------- CURSEUR PERSONNALISÉ (souris) ---------- */
  var cur = $('#cursor');
  if (cur && window.matchMedia('(pointer:fine)').matches) {
    document.documentElement.classList.add('has-cursor');
    window.addEventListener('pointermove', function (e) { cur.style.transform = 'translate3d(' + e.clientX + 'px,' + e.clientY + 'px,0)'; }, { passive: true });
    document.addEventListener('pointerover', function (e) {
      cur.classList.toggle('hot', !!(e.target.closest && e.target.closest('a,button,.card-media')));
    });
  }

  /* ---------- INIT ---------- */
  onScroll();
  render();
  requestAnimationFrame(parallax);
  window.addEventListener('resize', parallax);
})();
