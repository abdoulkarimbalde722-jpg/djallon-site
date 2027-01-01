/* DJALLON — galeries photo, bande de détails et visionneuse (se construit toute seule) */
(function(){
  var A = 'assets/img/';

  function tile(p){
    return '<a class="g-item' + (p[5] ? ' ' + p[5] : '') + '" href="' + A + p[0] + '" data-cap="' + p[3] + '" data-title="' + p[4] + '">' +
      '<img src="' + A + p[0] + '" alt="' + p[2] + '" loading="lazy" width="' + (p[6] || 400) + '" height="' + (p[7] || 500) + '">' +
      '<span class="g-zoom">⤡</span><span class="g-cap"><b>' + p[1] + '</b>' + p[3] + '</span></a>';
  }

  var FOUTA = [
    ['lumiere.webp', 'L’heure dorée', 'Falaises et vallées verdoyantes du Fouta Djallon à l’heure dorée', 'Quand le soleil passe sous les nuages, les falaises deviennent ambre.', 'Le Fouta Djallon', 'wide'],
    ['fleurs.webp', 'Fleurs sauvages', 'Prairie de fleurs jaunes sauvages sur les hauteurs du Fouta Djallon', 'La prairie de fleurs jaunes où les abeilles butinent au petit matin.', 'Le butin', '', 340, 254],
    ['ruches.webp', 'Les arbres à ruches', 'Ruches traditionnelles suspendues dans un grand arbre, apiculteur en silhouette', 'Ruches suspendues dans les grands arbres, apiculteur au pied de l’arbre.', 'Le savoir-faire', '', 300, 402],
    ['pot-paysage.webp', 'Le pot en altitude', 'Pot de miel DJALLON posé sur une pierre moussue devant les montagnes', 'Un pot posé sur la pierre moussue, face aux montagnes.', 'Produit', '', 320, 429],
    ['farm.webp', 'Au plus près des ruches', 'Apiculteur auprès de ses ruches sur les hauteurs du Fouta Djallon', 'L’apiculteur et ses ruches sur les hauteurs, à près de 1 200 mètres.', 'La récolte', 'wide', 1200, 896],
    ['montagnes.webp', 'Le matin', 'Plateaux et brume du Fouta Djallon à l’aube', 'Les plateaux et la brume du Fouta au réveil.', 'Le Fouta Djallon', '', 1376, 768]
  ];

  var DETAILS = [
    ['cuillere.webp', 'La cuillère', 'Cuillère en bois qui ressort d’un pot de miel avec un long filet de miel doré', 'Un long filet de miel ambré qui coule lentement dans le pot.', 'Texture', '', 400, 536],
    ['alveoles.webp', 'Les alvéoles', 'Gros plan macro d’alvéoles de cire remplies de miel ambré', 'Le miel vu au plus près, cellule par cellule, la lumière passe à travers.', 'Texture', 'sq', 400, 400],
    ['couvercle.webp', 'Le couvercle', 'Gros plan sur le haut d’un pot de miel fermé par un tissu de lin et une ficelle', 'Tissu de lin écru et ficelle de jute, noués à la main.', 'Le geste', '', 360, 482],
    ['rayon-main.webp', 'Le rayon qui dégoutte', 'Mains d’apiculteur tenant un rayon de miel doré qui dégoutte', 'Un morceau de rayon tenu à la main, encore gorgé.', 'La récolte', 'wide', 460, 343],
    ['coule.webp', 'Le filet', 'Filet de miel doré s’écoulant du diable dans un pot ouvert', 'Le miel descend du diable et remplit le pot, sans une goutte perdue.', 'La récolte', '', 896, 1200],
    ['abeille.webp', 'L’abeille', 'Abeille couverte de pollen sur une fleur jaune sauvage', 'Macro sur une abeille couverte de pollen, posée sur une fleur jaune.', 'Le butin', '', 896, 1200],
    ['comb.webp', 'Le rayon entier', 'Rayon de miel doré prêt à être croqué', 'Le morceau de cire tel quel, alvéoles ouvertes.', 'Le produit', '', 860, 1152]
  ];

  var STRIP = [
    ['couvercle.webp', 'Le couvercle', 'Tissu de lin écru noué sur un pot de miel', 'Tissu de lin et ficelle, noués à la main.', 'Le geste', '', 360, 482],
    ['cuillere.webp', 'La cuillère', 'Cuillère en bois couverte de miel', 'Le miel nappe, épais et clair.', 'Texture', '', 400, 536],
    ['alveoles.webp', 'Les alvéoles', 'Alvéoles remplies de miel', 'La cire qui laisse passer la lumière.', 'Texture', 'sq', 400, 400],
    ['rayon-main.webp', 'Le rayon', 'Rayon de miel dégouttant tenu à la main', 'Découpé à la main, encore plein.', 'La récolte', '', 460, 343],
    ['pot-paysage.webp', 'Le pot en altitude', 'Pot de miel sur une pierre moussue en altitude', 'Posé sur la pierre du plateau.', 'Produit', '', 320, 429]
  ];

  function block(id, cream, kicker, title, lead, list, hint){
    var s = document.createElement('section');
    s.className = 'gal' + (cream ? ' cream' : '');
    if (id) s.id = id;
    s.innerHTML = '<header class="sec-head"><p class="kicker">' + kicker + '</p><h2>' + title + '</h2><p>' + lead + '</p></header>' +
      '<div class="g-grid">' + list.map(tile).join('') + '</div>' +
      (hint ? '<p class="g-hint">' + hint + '</p>' : '');
    return s;
  }

  var origine = document.getElementById('origine');
  if (origine && origine.parentNode) {
    origine.parentNode.insertBefore(block('galerie', false, 'Le Fouta en images', 'Une terre qui <em>se regarde</em>',
      'À l’aube, à midi, à l’heure dorée : les plateaux, les fleurs sauvages, les arbres à ruches. Touche une photo pour l’agrandir.',
      FOUTA, 'Glisse ou touche une photo'), origine.nextSibling);
  }

  var histoire = document.getElementById('histoire');
  if (histoire && histoire.parentNode) {
    histoire.parentNode.insertBefore(block('details', true, 'Gros plans', 'Le miel, <em>dans les détails</em>',
      'La cuillère qui s’en ressort chargée, les alvéoles gorgées d’or, le linge du couvercle, le rayon qui dégoutte.',
      DETAILS, ''), histoire.nextSibling);
  }

  var boutique = document.getElementById('boutique');
  if (boutique) {
    var w = document.createElement('div');
    w.className = 'g-stripwrap';
    w.innerHTML = '<header class="sec-head" style="margin-top:clamp(40px,5vw,70px)"><p class="kicker">Encore plus près</p>' +
      '<h2 style="font-size:clamp(1.7rem,3.4vw,2.6rem)">Le pot, <em>sous toutes les coutures</em></h2></header>' +
      '<div class="g-strip">' + STRIP.map(tile).join('') + '</div>' +
      '<p class="g-hint">Fais glisser la bande</p>';
    boutique.appendChild(w);
  }

  var items = [].slice.call(document.querySelectorAll('a.g-item'));
  if (!items.length) return;

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function(el, i){
      el.classList.add('g-reveal');
      el.style.transitionDelay = ((i % 4) * 70) + 'ms';
      io.observe(el);
    });
  }

  var lb = document.createElement('div');
  lb.className = 'lb';
  lb.setAttribute('role', 'dialog');
  lb.setAttribute('aria-modal', 'true');
  lb.setAttribute('aria-label', 'Galerie photo DJALLON');
  lb.innerHTML = '<figure><img alt="" id="lbImg"><figcaption id="lbCap"></figcaption></figure>' +
    '<button class="lb-x" type="button" aria-label="Fermer">✕</button>' +
    '<button class="lb-prev" type="button" aria-label="Photo précédente">‹</button>' +
    '<button class="lb-next" type="button" aria-label="Photo suivante">›</button>';
  document.body.appendChild(lb);
  var img = lb.querySelector('#lbImg'), cap = lb.querySelector('#lbCap'), cur = -1;

  function show(i) {
    cur = (i + items.length) % items.length;
    var a = items[cur], t = a.querySelector('img');
    img.src = a.getAttribute('href');
    img.alt = t ? (t.getAttribute('alt') || '') : '';
    cap.innerHTML = '<span>' + (a.getAttribute('data-title') || 'DJALLON') + '</span>' + (a.getAttribute('data-cap') || '');
  }
  function open(i) { show(i); lb.classList.add('open'); document.documentElement.style.overflow = 'hidden'; }
  function close() { lb.classList.remove('open'); document.documentElement.style.overflow = ''; }

  items.forEach(function(a, i){
    a.addEventListener('click', function(ev){ ev.preventDefault(); open(i); });
  });
  lb.querySelector('.lb-x').addEventListener('click', close);
  lb.querySelector('.lb-prev').addEventListener('click', function(){ show(cur - 1); });
  lb.querySelector('.lb-next').addEventListener('click', function(){ show(cur + 1); });
  lb.addEventListener('click', function(ev){ if (ev.target === lb) close(); });
  document.addEventListener('keydown', function(ev){
    if (!lb.classList.contains('open')) return;
    if (ev.key === 'Escape') close();
    else if (ev.key === 'ArrowLeft') show(cur - 1);
    else if (ev.key === 'ArrowRight') show(cur + 1);
  });
  var x0 = null;
  lb.addEventListener('touchstart', function(ev){ x0 = ev.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function(ev){
    if (x0 === null) return;
    var dx = ev.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 45) show(cur + (dx < 0 ? 1 : -1));
    x0 = null;
  }, { passive: true });
})();
