/* DJALLON — galeries photo animées, bande de détails et visionneuse (se construit toute seule) */
(function(){
  var A = 'assets/img/';

  /* [fichier, titre, alt, légende, kicker, classe, largeur, hauteur] */
  var FOUTA = [
    ['lumiere.webp', 'L’heure dorée', 'Falaises et vallées verdoyantes du Fouta Djallon à l’heure dorée', 'Quand le soleil passe sous les nuages, les falaises deviennent ambre.', 'Le Fouta Djallon', 'wide', 420, 314],
    ['fleurs.webp', 'Fleurs sauvages', 'Prairie de fleurs jaunes sauvages sur les hauteurs du Fouta Djallon', 'La prairie de fleurs jaunes où les abeilles butinent au petit matin.', 'Le butin', '', 340, 254],
    ['ruches.webp', 'Les arbres à ruches', 'Ruches traditionnelles suspendues dans un grand arbre, apiculteur en silhouette', 'Ruches suspendues dans les grands arbres, apiculteur au pied de l’arbre.', 'Le savoir-faire', '', 300, 402],
    ['pot-paysage.webp', 'Le pot en altitude', 'Pot de miel DJALLON posé sur une pierre moussue devant les montagnes', 'Un pot posé sur la pierre moussue, face aux montagnes.', 'Produit', '', 260, 348],
    ['farm.webp', 'Au plus près des ruches', 'Apiculteur auprès de ses ruches sur les hauteurs du Fouta Djallon', 'L’apiculteur et ses ruches sur les hauteurs, à près de 1 200 mètres.', 'La récolte', 'wide', 1200, 896],
    ['montagnes.webp', 'Le matin', 'Plateaux et brume du Fouta Djallon à l’aube', 'Les plateaux et la brume du Fouta au réveil.', 'Le Fouta Djallon', '', 1376, 768],
    ['savane.webp', 'La savane d’altitude', 'Baobabs et collines brumeuses sur les hauteurs du Fouta Djallon', 'Les baobabs au milieu des collines, dans la lumière du matin.', 'Le Fouta Djallon', 'wide', 360, 269],
    ['cascade.webp', 'La cascade', 'Cascade d’eau vive dans une forêt du Fouta Djallon', 'L’eau tombe entre les fougères, loin de tout bruit de ville.', 'Le Fouta Djallon', '', 250, 335],
    ['sentier.webp', 'Le sentier', 'Petit sentier de terre traversant les hautes herbes dorées au lever du jour', 'Le chemin que l’on prend à la fraîche, avant que le soleil monte.', 'Le Fouta Djallon', '', 250, 335],
    ['village.webp', 'Le village', 'Village aux toits de tôle posé sur une colline du Fouta Djallon', 'Un village sur la pente, entre deux rangées de collines.', 'Les gens', '', 250, 335],
    ['nuit.webp', 'La nuit tombée', 'Collines du Fouta Djallon sous un ciel étoilé bleu nuit', 'Quand la montagne s’éteint, le ciel prend le relais.', 'Le Fouta Djallon', 'wide', 300, 224],
    ['ruche-tronc.webp', 'La ruche dans l’arbre', 'Ruche traditionnelle taillée dans un tronc suspendu à un arbre', 'La ruche taillée dans le bois, accrochée en hauteur.', 'Le savoir-faire', '', 200, 268]
  ];

  var ABEILLES = [
    ['abeille-vol.webp', 'En plein vol', 'Abeille en vol chargée de pollen devant des fleurs jaunes floues', 'On la voit à peine passer, et le travail est déjà fait.', 'Le butin', 'wide', 300, 224],
    ['abeille-rouge.webp', 'Sur une fleur rouge', 'Macro d’une abeille posée sur une fleur rouge sauvage', 'Chaque fleur a son heure, chaque abeille sa tournée.', 'Le butin', 'sq', 220, 220],
    ['fleurs.webp', 'La prairie', 'Prairie de fleurs jaunes sauvages sur les hauteurs du Fouta Djallon', 'Des centaines de fleurs, toutes à quelques battements d’ailes.', 'Le butin', '', 340, 254],
    ['abeille.webp', 'Chargée de pollen', 'Abeille couverte de pollen sur une fleur jaune sauvage', 'Le pollen collé aux pattes, c’est la récolte qui commence.', 'Le butin', '', 320, 400]
  ];

  var DETAILS = [
    ['cuillere.webp', 'La cuillère', 'Cuillère en bois qui ressort d’un pot de miel avec un long filet de miel doré', 'Un long filet de miel ambré qui coule lentement dans le pot.', 'Texture', '', 300, 400],
    ['alveoles.webp', 'Les alvéoles', 'Gros plan macro d’alvéoles de cire remplies de miel ambré', 'Le miel vu au plus près, cellule par cellule, la lumière passe à travers.', 'Texture', 'sq', 320, 320],
    ['couvercle.webp', 'Le couvercle', 'Gros plan sur le haut d’un pot de miel fermé par un tissu de lin et une ficelle', 'Tissu de lin écru et ficelle de jute, noués à la main.', 'Le geste', '', 270, 360],
    ['rayon-main.webp', 'Le rayon qui dégoutte', 'Mains d’apiculteur tenant un rayon de miel doré qui dégoutte', 'Un morceau de rayon tenu à la main, encore gorgé.', 'La récolte', 'wide', 380, 284],
    ['coule.webp', 'Le filet', 'Filet de miel doré s’écoulant du diable dans un pot ouvert', 'Le miel descend du diable et remplit le pot, sans une goutte perdue.', 'La récolte', '', 280, 375],
    ['rayon-tranche.webp', 'La tranche de rayon', 'Tranche de rayon de miel coupée posée sur une planche de bois', 'La coupe est nette, le miel tient encore dans la cire.', 'Texture', 'sq', 220, 220],
    ['miel-lumiere.webp', 'Le pot en transparence', 'Pot de miel tenu à contre-jour, le miel devient lumineux', 'À contre-jour, le pot devient une lampe ambrée.', 'Le produit', '', 200, 268],
    ['pot-main.webp', 'Le pot à la main', 'Main tenant un pot de miel DJALLON devant les collines au coucher du soleil', 'Un pot dans la main, la montagne derrière.', 'Le produit', '', 200, 268],
    ['cuillere-toast.webp', 'Sur la tartine', 'Miel coulant sur une tranche de pain grillé', 'Épais, il nappe sans couler partout.', 'À table', '', 200, 268],
    ['the-miel.webp', 'Le thé au miel', 'Tasse de thé fumant avec du miel et une rondelle de citron', 'Le thé brûlant, la cuillère de miel, et la journée change.', 'À table', '', 200, 268],
    ['petitdej.webp', 'Le petit-déjeuner', 'Table du petit-déjeuner avec pot de miel, pain, thé et linge écru', 'Le pot au centre de la table, comme il se doit.', 'À table', 'wide', 300, 224],
    ['cire.webp', 'La cire', 'Cire d’abeille dorée en train de fondre dans un récipient en inox', 'La cire fond doucement, l’odeur reste dans la pièce.', 'Le savoir-faire', '', 200, 268],
    ['enfumoir.webp', 'L’enfumoir', 'Enfumoir d’apiculteur et outils de récolte posés sur une table en bois', 'L’enfumoir, la cire, le lin : les outils du matin.', 'Le savoir-faire', 'sq', 220, 220],
    ['apiculteur.webp', 'L’apiculteur', 'Portrait d’un apiculteur guinéen tenant un morceau de rayon de miel', 'Le morceau de rayon dans les mains, les ruches derrière.', 'Les gens', '', 200, 268],
    ['panier.webp', 'Le panier', 'Panier en osier rempli de morceaux de rayons de miel dorés', 'La récolte part au panier, encore chaude du soleil.', 'La récolte', 'sq', 220, 220],
    ['cadeau.webp', 'Le coffret', 'Coffret cadeau avec pot de miel DJALLON, ruban de jute et linge de lin', 'Un pot, un ruban, un mot : ça fait un cadeau.', 'Le produit', '', 200, 268],
    ['potees.webp', 'Les pots du marché', 'Rangée de pots de miel DJALLON alignés sur une table de marché', 'Les pots alignés le matin, avant que la file commence.', 'La boutique', '', 200, 268]
  ];

  var STRIP = [
    ['couvercle.webp', 'Le couvercle', 'Tissu de lin écru noué sur un pot de miel', 'Tissu de lin et ficelle, noués à la main.', 'Le geste', '', 270, 360],
    ['cuillere.webp', 'La cuillère', 'Cuillère en bois couverte de miel', 'Le miel nappe, épais et clair.', 'Texture', '', 300, 400],
    ['alveoles.webp', 'Les alvéoles', 'Alvéoles remplies de miel', 'La cire qui laisse passer la lumière.', 'Texture', 'sq', 320, 320],
    ['rayon-main.webp', 'Le rayon', 'Rayon de miel dégouttant tenu à la main', 'Découpé à la main, encore plein.', 'La récolte', '', 380, 284],
    ['pot-paysage.webp', 'Le pot en altitude', 'Pot de miel sur une pierre moussue en altitude', 'Posé sur la pierre du plateau.', 'Produit', '', 260, 348],
    ['miel-lumiere.webp', 'La transparence', 'Pot de miel à contre-jour', 'Le soleil traverse le verre.', 'Produit', '', 200, 268],
    ['pot-main.webp', 'À la main', 'Pot de miel tenu à la main au coucher du soleil', 'Le coucher de soleil par-dessus.', 'Produit', '', 200, 268]
  ];

  var KB = [['-2.4%', '-2%', '1.04', 18], ['2.2%', '-1.4%', '1.05', 16], ['-1.6%', '2.2%', '1.06', 21], ['2.6%', '1.8%', '1.04', 19], ['0%', '-2.6%', '1.05', 17], ['-2.8%', '0.5%', '1.06', 20]];
  var ORG = ['50% 45%', '35% 55%', '65% 40%', '50% 60%', '40% 50%', '60% 50%'];
  var n = 0;

  function tile(p){
    var k = KB[n % KB.length], o = ORG[n % ORG.length], d = (n % 7) * -2.7;
    n++;
    return '<a class="g-item' + (p[5] ? ' ' + p[5] : '') + '" href="' + A + p[0] + '" data-cap="' + p[3] + '" data-title="' + p[4] + '" data-kb="' + k[0] + ',' + k[1] + ',' + k[2] + ',' + k[3] + '|' + o + '|' + d + '">' +
      '<img src="' + A + p[0] + '" alt="' + p[2] + '" loading="lazy" decoding="async" width="' + (p[6] || 400) + '" height="' + (p[7] || 500) + '">' +
      '<span class="g-zoom" aria-hidden="true">⤢</span><span class="g-cap"><b>' + p[1] + '</b>' + p[3] + '</span></a>';
  }

  function block(id, cream, kicker, title, lead, list, hint){
    var s = document.createElement('section');
    s.className = 'gal' + (cream ? ' cream' : '');
    if (id) s.id = id;
    s.innerHTML = '<div class="dust" aria-hidden="true"><i></i><i></i><i></i></div>' +
      '<header class="sec-head"><p class="kicker">' + kicker + '</p><h2>' + title + '</h2><p>' + lead + '</p></header>' +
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
    histoire.parentNode.insertBefore(block('gal-abeilles', false, 'Le monde des abeilles', 'À hauteur <em>d’aile</em>',
      'Fleur après fleur, saison après saison : le travail que personne ne voit, et que l’on retrouve dans le pot.',
      ABEILLES, ''), histoire);
    histoire.parentNode.insertBefore(block('details', true, 'Gros plans', 'Le miel, <em>dans les détails</em>',
      'La cuillère qui s’en ressort chargée, les alvéoles gorgées d’or, le linge du couvercle, le rayon qui dégoutte, la table du matin.',
      DETAILS, ''), histoire.nextSibling);
  }

  /* poussière d'or dans le héro quand WebGL n'est pas là */
  var hero = document.querySelector('.hero');
  if (hero && !hero.querySelector('.hero-dust')) {
    var hd = document.createElement('div');
    hd.className = 'hero-dust';
    hd.setAttribute('aria-hidden', 'true');
    hd.innerHTML = '<i></i><i></i>';
    hero.appendChild(hd);
  }

  var boutique = document.getElementById('boutique');
  if (boutique) {
    var w = document.createElement('div');
    w.className = 'g-stripwrap';
    w.innerHTML = '<div class="g-strip">' + STRIP.map(tile).join('') + '</div>';
    w.insertAdjacentHTML('afterbegin', '<header class="sec-head" style="margin:clamp(40px,5vw,70px) auto 0"><p class="kicker">Encore plus près</p>' +
      '<h2 style="font-size:clamp(1.7rem,3.4vw,2.6rem)">Le pot, <em>sous toutes les coutures</em></h2></header>');
    w.insertAdjacentHTML('beforeend', '<p class="g-hint">Fais glisser la bande</p>');
    boutique.appendChild(w);
  }

  var items = [].slice.call(document.querySelectorAll('a.g-item'));
  if (!items.length) return;

  items.forEach(function(a){
    var kb = (a.getAttribute('data-kb') || '').split('|'), m = (kb[0] || '').split(',');
    if (m.length === 4) {
      a.style.setProperty('--kbx', m[0]); a.style.setProperty('--kby', m[1]);
      a.style.setProperty('--kbs', m[2]); a.style.setProperty('--kbd', m[3] + 's');
    }
    if (kb[1]) a.style.setProperty('--kbo', kb[1]);
    a.style.setProperty('--kdl', (kb[2] || 0) + 's');
    var img = a.querySelector('img');
    if (img) img.addEventListener('error', function(){ a.setAttribute('data-dead', '1'); a.style.display = 'none'; });
  });

  function live(){ return items.filter(function(a){ return a.getAttribute('data-dead') !== '1' && a.style.display !== 'none'; }); }

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    items.forEach(function(el, i){
      el.classList.add('g-reveal');
      el.style.transitionDelay = ((i % 4) * 70) + 'ms';
      io.observe(el);
    });
  } else {
    items.forEach(function(el){ el.classList.add('in'); });
  }

  /* parallaxe très douce de la poussière d'or au scroll */
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduce && window.requestAnimationFrame) {
    var secs = [].slice.call(document.querySelectorAll('.gal'));
    var ticking = false;
    var move = function(){
      ticking = false;
      var h = window.innerHeight;
      secs.forEach(function(s){
        var r = s.getBoundingClientRect();
        if (r.bottom < -200 || r.top > h + 200) return;
        var p = ((r.top + r.height / 2) - h / 2) / h;
        var d = s.querySelector('.dust');
        if (d) d.style.transform = 'translate3d(0,' + (p * 46).toFixed(1) + 'px,0)';
      });
    };
    window.addEventListener('scroll', function(){ if (!ticking) { ticking = true; window.requestAnimationFrame(move); } }, { passive: true });
    move();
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
  var img = lb.querySelector('#lbImg'), cap = lb.querySelector('#lbCap'), cur = -1, list = [];

  function show(i) {
    list = live(); if (!list.length) return;
    cur = ((i % list.length) + list.length) % list.length;
    var a = list[cur], t = a.querySelector('img');
    img.src = a.getAttribute('href');
    img.alt = t ? (t.getAttribute('alt') || '') : '';
    cap.innerHTML = '<span>' + (a.getAttribute('data-title') || 'DJALLON') + ' · ' + (cur + 1) + '/' + list.length + '</span>' + (a.getAttribute('data-cap') || '');
  }
  function open(a) { list = live(); show(list.indexOf(a)); lb.classList.add('open'); document.documentElement.style.overflow = 'hidden'; }
  function close() { lb.classList.remove('open'); document.documentElement.style.overflow = ''; }

  items.forEach(function(a){
    a.addEventListener('click', function(ev){ ev.preventDefault(); open(a); });
  });
  lb.querySelector('.lb-x').addEventListener('click', close);
  lb.querySelector('.lb-prev').addEventListener('click', function(){ show(cur - 1); });
  lb.querySelector('.lb-next').addEventListener('click', function(){ show(cur + 1); });
  lb.addEventListener('click', function(ev){ if (ev.target === lb) close(); });
  document.addEventListener('keydown', function(ev){
    if (!lb.classList.contains('open')) return;
    if (ev.key === 'Escape' || ev.key === 'Esc') close();
    else if (ev.key === 'ArrowLeft') show(cur - 1);
    else if (ev.key === 'ArrowRight') show(cur + 1);
  });
  var x0 = null, y0 = null;
  lb.addEventListener('touchstart', function(ev){ x0 = ev.touches[0].clientX; y0 = ev.touches[0].clientY; }, { passive: true });
  lb.addEventListener('touchend', function(ev){
    if (x0 === null) return;
    var dx = ev.changedTouches[0].clientX - x0, dy = ev.changedTouches[0].clientY - y0;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) show(cur + (dx < 0 ? 1 : -1));
    else if (dy > 90 && Math.abs(dy) > Math.abs(dx)) close();
    x0 = null; y0 = null;
  }, { passive: true });
})();
