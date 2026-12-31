(function () {
  'use strict';

  var WHATSAPP_NUMBER = '';
  var CURRENCY = 'GNF';
  var STORAGE_KEY = 'djallon_cart_v1';

  var PRODUCTS = {
    'pot-500': { name: 'Pot 500 g', price: 75000, img: 'assets/hero.webp', short: '500 g' },
    'pot-1kg': { name: 'Pot 1 kg', price: 135000, img: 'assets/sizes.webp', short: '1 kg' },
    'rayon': { name: 'Rayon de miel 400 g', price: 95000, img: 'assets/comb.webp', short: '400 g' }
  };

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function gnf(n) {
    return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u202F') + '\u00A0' + CURRENCY;
  }
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var cart = {};
  try {
    var saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    Object.keys(saved).forEach(function (id) {
      if (PRODUCTS[id] && saved[id] > 0) cart[id] = Math.min(99, Math.floor(saved[id]));
    });
  } catch (e) { cart = {}; }

  function persist() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cart)); } catch (e) {}
  }
  function count() {
    return Object.keys(cart).reduce(function (n, id) { return n + cart[id]; }, 0);
  }
  function subtotal() {
    return Object.keys(cart).reduce(function (n, id) { return n + cart[id] * PRODUCTS[id].price; }, 0);
  }

  var toastTimer;
  function toast(msg) {
    var el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2600);
  }

  function add(id) {
    if (!PRODUCTS[id]) return;
    cart[id] = Math.min(99, (cart[id] || 0) + 1);
    persist();
    render(id);
    toast(PRODUCTS[id].name + ' ajouté au panier');
  }
  function step(id, delta) {
    if (!cart[id]) return;
    cart[id] += delta;
    if (cart[id] <= 0) delete cart[id];
    persist();
    render();
  }

  function render(justAdded) {
    var c = count();
    var cc = $('#cartCount');
    if (cc) cc.textContent = String(c);

    var list = $('#cartList');
    if (list) {
      list.innerHTML = '';
      if (!c) {
        var empty = document.createElement('li');
        empty.className = 'cart-empty';
        empty.textContent = 'Ton panier est vide. Le miel t’attend plus haut.';
        list.appendChild(empty);
      }
      Object.keys(cart).forEach(function (id) {
        var p = PRODUCTS[id];
        var li = document.createElement('li');
        var info = document.createElement('div');
        var nm = document.createElement('div');
        nm.className = 'ci-name';
        nm.textContent = p.name;
        var pr = document.createElement('div');
        pr.className = 'ci-price';
        pr.textContent = gnf(p.price * cart[id]);
        info.appendChild(nm);
        info.appendChild(pr);
        var qty = document.createElement('div');
        qty.className = 'qty';
        var minus = document.createElement('button');
        minus.type = 'button';
        minus.setAttribute('aria-label', 'Retirer un ' + p.name);
        minus.textContent = '−';
        minus.addEventListener('click', function () { step(id, -1); });
        var num = document.createElement('span');
        num.textContent = String(cart[id]);
        var plus = document.createElement('button');
        plus.type = 'button';
        plus.setAttribute('aria-label', 'Ajouter un ' + p.name);
        plus.textContent = '+';
        plus.addEventListener('click', function () { step(id, 1); });
        qty.appendChild(minus); qty.appendChild(num); qty.appendChild(plus);
        li.appendChild(info); li.appendChild(qty);
        list.appendChild(li);
      });
    }

    var ol = $('#orderList');
    if (ol) {
      ol.innerHTML = '';
      if (!c) {
        var e = document.createElement('li');
        e.className = 'empty';
        e.textContent = 'Panier vide pour l’instant.';
        ol.appendChild(e);
      }
      Object.keys(cart).forEach(function (id) {
        var p = PRODUCTS[id];
        var li = document.createElement('li');
        var a = document.createElement('span');
        a.textContent = cart[id] + ' × ' + p.name;
        var b = document.createElement('span');
        b.textContent = gnf(p.price * cart[id]);
        li.appendChild(a); li.appendChild(b);
        ol.appendChild(li);
      });
    }
    var ct = $('#cartTotal'); if (ct) ct.textContent = gnf(subtotal());
    var ot = $('#orderTotal'); if (ot) ot.textContent = gnf(subtotal());
    if (justAdded) { var btn = $('[data-add="' + justAdded + '"]'); if (btn) btn.blur(); }
  }

  var drawer = $('#drawer');
  var scrim = $('#scrim');
  function openCart(open) {
    if (!drawer) return;
    drawer.classList.toggle('open', open);
    if (scrim) scrim.classList.toggle('open', open);
    drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
    document.body.style.overflow = open ? 'hidden' : '';
  }

  var nav = $('#nav');
  function onScroll() {
    if (nav) nav.classList.toggle('scrolled', window.scrollY > 24);
    if (!reduceMotion) {
      var fig = $('[data-parallax]');
      if (fig && window.scrollY < window.innerHeight * 1.2) {
        var k = parseFloat(fig.getAttribute('data-parallax')) || 0;
        fig.style.transform = 'translate3d(0,' + (window.scrollY * k).toFixed(1) + 'px,0)';
      }
    }
  }

  var panels = $$('.panel');
  var slides = $$('.slide');
  var stageNum = $('#stageNum');
  function setActive(i) {
    panels.forEach(function (p, idx) { p.classList.toggle('is-active', idx === i); });
    slides.forEach(function (s, idx) { s.classList.toggle('is-active', idx === i); });
    if (stageNum) stageNum.textContent = '0' + (i + 1);
  }
  if (panels.length && 'IntersectionObserver' in window) {
    setActive(0);
    var pio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) setActive(panels.indexOf(en.target));
      });
    }, { rootMargin: '-45% 0px -45% 0px', threshold: 0 });
    panels.forEach(function (p) { pio.observe(p); });
  }

  function animateCount(el) {
    var target = parseInt(el.getAttribute('data-count'), 10) || 0;
    if (reduceMotion || target === 0) { el.textContent = String(target); return; }
    var start = null, dur = 1400;
    function tick(t) {
      if (!start) start = t;
      var p = Math.min(1, (t - start) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      var val = Math.round(target * eased);
      el.textContent = String(val).replace(/\B(?=(\d{3})+(?!\d))/g, '\u202F');
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  document.addEventListener('DOMContentLoaded', function () {
    render();
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    $$('[data-add]').forEach(function (b) {
      b.addEventListener('click', function () { add(b.getAttribute('data-add')); });
    });

    var co = $('#cartOpen'); if (co) co.addEventListener('click', function () { openCart(true); });
    var cc = $('#cartClose'); if (cc) cc.addEventListener('click', function () { openCart(false); });
    if (scrim) scrim.addEventListener('click', function () { openCart(false); });
    var go = $('#goOrder'); if (go) go.addEventListener('click', function () { openCart(false); });

    var burger = $('#burger');
    var links = $('#links');
    function closeMenu() {
      if (!links) return;
      links.classList.remove('open');
      if (burger) burger.setAttribute('aria-expanded', 'false');
    }
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') { openCart(false); closeMenu(); }
    });
    if (burger && links) {
      burger.addEventListener('click', function () {
        var isOpen = links.classList.toggle('open');
        burger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      });
      $$('a', links).forEach(function (a) { a.addEventListener('click', closeMenu); });
    }

    var revs = $$('[data-reveal]');
    if ('IntersectionObserver' in window && !reduceMotion) {
      var rio = new IntersectionObserver(function (entries, obs) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.classList.add('in');
            var dt = en.target.querySelector ? en.target.querySelector('[data-count]') : null;
            if (dt) animateCount(dt);
            obs.unobserve(en.target);
          }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
      revs.forEach(function (el) { rio.observe(el); });
    } else {
      revs.forEach(function (el) { el.classList.add('in'); });
      $$('[data-count]').forEach(function (el) {
        var t = parseInt(el.getAttribute('data-count'), 10) || 0;
        el.textContent = String(t).replace(/\B(?=(\d{3})+(?!\d))/g, '\u202F');
      });
    }

    var form = $('#orderForm');
    if (form) {
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        if (!count()) {
          toast('Ajoute d’abord un pot au panier');
          var miel = $('#miel');
          if (miel) miel.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
          return;
        }
        var fields = form.querySelectorAll('input');
        var valid = true;
        Array.prototype.forEach.call(fields, function (f) {
          var bad = f.required && !f.value.trim();
          if (f.name === 'phone' && f.value.trim() && f.value.replace(/[^0-9]/g, '').length < 8) bad = true;
          f.classList.toggle('invalid', bad);
          if (bad) valid = false;
        });
        if (!valid) { toast('Vérifie ton nom, ton numéro et ton quartier'); return; }

        var name = form.elements.name.value.trim();
        var phone = form.elements.phone.value.trim();
        var place = form.elements.place.value.trim();
        var note = form.elements.note.value.trim();

        var lines = ['Bonjour DJALLON, je voudrais commander :'];
        Object.keys(cart).forEach(function (id) {
          var p = PRODUCTS[id];
          lines.push('• ' + cart[id] + ' × ' + p.name + ' — ' + gnf(p.price * cart[id]).replace(/\u202F|\u00A0/g, ' '));
        });
        lines.push('Total : ' + gnf(subtotal()).replace(/\u202F|\u00A0/g, ' '));
        lines.push('');
        lines.push('Nom : ' + name);
        lines.push('Téléphone : ' + phone);
        lines.push('Livraison : ' + place);
        if (note) lines.push('Note : ' + note);

        var url = 'https://wa.me/' + (WHATSAPP_NUMBER ? WHATSAPP_NUMBER + '?text=' : '?text=') + encodeURIComponent(lines.join('\n'));
        window.open(url, '_blank', 'noopener');
        toast('Ta commande est prête dans WhatsApp');
      });
      Array.prototype.forEach.call(form.querySelectorAll('input'), function (f) {
        f.addEventListener('input', function () { f.classList.remove('invalid'); });
      });
    }
  });
})();
