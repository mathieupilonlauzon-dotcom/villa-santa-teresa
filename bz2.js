/* Blue Zone v2 — réservation, calendrier, quartier. Aucune dépendance. */
(function () {
  'use strict';
  // À brancher : numéro WhatsApp (format international, chiffres seulement) et courriel des propriétaires.
  var CONTACT = { whatsapp: '', email: '' }; // à remplir : vrai numéro WhatsApp (chiffres seulement) et courriel des propriétaires
  // Paiement. Rien n’est inventé : on remplit ces champs quand le compte de paiement et la banque sont prêts.
  // cardLink : lien de paiement hébergé (ex. Stripe Payment Link). bank : coordonnées affichées au virement.
  var PAY = { demo: true, depositPct: 30, cardLink: '#paiement', bank: { holder: 'Blue Zone Playa Hermosa', bank: 'Banco de Costa Rica', iban: 'CR00 0000 0000 0000 0000 00', swift: 'BCRICRSJ' } }; // valeurs fictives de maquette

  var UNITS = {
    '45': { name: 'Le 4½', rate: 150, min: 2, pack3: 400 },
    'st': { name: 'Studio', rate: 100, min: 2, approx: true }
  };
  var EXTRAS = [
    { k: 'surf', n: 'Planche de surf', d: '15 $ par jour', p: 15, per: 'day', max: 6, ic: 'waves' },
    { k: 'body', n: 'Bodyboard', d: '10 $ par jour', p: 10, per: 'day', max: 4, ic: 'person-simple-swim' },
    { k: 'velo', n: 'Vélo', d: '20 $ par jour, 2 disponibles', p: 20, per: 'day', max: 2, ic: 'bicycle' },
    { k: 'parasol', n: 'Parasol', d: '50 $ par semaine', p: 50, per: 'week', max: 3, ic: 'umbrella' },
    { k: 'chaise', n: 'Chaise de plage', d: '20 $ par semaine, par chaise', p: 20, per: 'week', max: 6, ic: 'armchair' }
  ];
  var S = { unit: '45', a: null, b: null, x: {}, pay: 'card', amt: 'dep' };
  EXTRAS.forEach(function (e) { S.x[e.k] = 0; });

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var ico = function (n) { return '<svg class="i" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; };
  var DAY = 864e5;
  var today = new Date(); today.setHours(0, 0, 0, 0);
  var view = new Date(today.getFullYear(), today.getMonth(), 1);
  var fmtD = new Intl.DateTimeFormat('fr-CA', { day: 'numeric', month: 'long' });
  var fmtM = new Intl.DateTimeFormat('fr-CA', { month: 'long', year: 'numeric' });
  var money = function (n) { return n.toLocaleString('fr-CA') + ' $'; };
  var iso = function (d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); };
  var fromIso = function (v) { if (!v) return null; var p = v.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); };
  var nights = function () { if (!S.a || !S.b) return 0; var n = Math.round((S.b - S.a) / DAY); return n >= UNITS[S.unit].min ? n : 0; };

  /* ---------- calendrier ---------- */
  function monthHtml(first) {
    var y = first.getFullYear(), m = first.getMonth();
    var lead = (new Date(y, m, 1).getDay() + 6) % 7, n = new Date(y, m + 1, 0).getDate();
    var h = '<div class="month"><h4>' + fmtM.format(first) + '</h4><div class="dow"><span>lun</span><span>mar</span><span>mer</span><span>jeu</span><span>ven</span><span>sam</span><span>dim</span></div><div class="days">';
    for (var i = 0; i < lead; i++) h += '<span></span>';
    for (var d = 1; d <= n; d++) {
      var dt = new Date(y, m, d), t = +dt, c = [];
      if (t === +today) c.push('today');
      if (S.a && t === +S.a) c.push('a', S.b ? 'r' : '');
      if (S.b && t === +S.b) c.push('b');
      if (S.a && S.b && t > +S.a && t < +S.b) c.push('in');
      h += '<button type="button" data-d="' + iso(dt) + '" class="' + c.join(' ') + '"' + (t < +today ? ' disabled' : '') +
        ' aria-label="' + fmtD.format(dt) + '"' + (c.indexOf('a') > -1 || c.indexOf('b') > -1 ? ' aria-pressed="true"' : '') + '>' + d + '</button>';
    }
    return h + '</div></div>';
  }
  function drawCal() {
    var box = $('#months'); if (!box) return;
    box.innerHTML = monthHtml(view) + monthHtml(new Date(view.getFullYear(), view.getMonth() + 1, 1));
    $('#cal-prev').disabled = view <= new Date(today.getFullYear(), today.getMonth(), 1);
  }
  function pick(d) {
    var U = UNITS[S.unit], msg = '';
    if (!S.a || S.b || d <= S.a) { S.a = d; S.b = null; msg = 'Arrivée le ' + fmtD.format(d) + '. Choisis maintenant ton départ.'; }
    else if (Math.round((d - S.a) / DAY) < U.min) { msg = 'Le séjour minimum est de ' + U.min + ' nuits. Choisis un départ plus tard.'; }
    else { S.b = d; }
    render(msg);
  }

  /* ---------- prix ---------- */
  function quote() {
    var U = UNITS[S.unit], n = nights(), lines = [], total = 0;
    if (n) {
      var stay = (U.pack3 && n === 3) ? U.pack3 : U.rate * n;
      lines.push([(U.pack3 && n === 3) ? 'Forfait 3 nuits' : n + ' nuits × ' + (U.approx ? 'environ ' : '') + money(U.rate), stay]);
      total += stay;
      var weeks = Math.max(1, Math.ceil(n / 7));
      EXTRAS.forEach(function (e) {
        var q = S.x[e.k]; if (!q) return;
        var c = e.per === 'day' ? e.p * q * n : e.p * q * weeks;
        lines.push([q + ' × ' + e.n.toLowerCase() + (e.per === 'day' ? ', ' + n + ' jours' : ', ' + weeks + ' sem.'), c]);
        total += c;
      });
    }
    return { n: n, lines: lines, total: total, extras: EXTRAS.some(function (e) { return S.x[e.k] > 0; }) };
  }
  function dueNow(q) { return S.amt === 'full' ? q.total : Math.round(q.total * PAY.depositPct / 100); }
  function payBoxHtml(q) {
    var ref = 'BZ-' + (S.a ? iso(S.a).replace(/-/g, '') : '') + '-' + (($('#r-nom').value || '').trim().split(/\s+/).pop() || 'NOM').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z]/g, '');
    if (S.pay === 'card') {
      var h = '<p>' + ico('credit-card') + '<span>Visa, Mastercard ou American Express, par un lien sécurisé.</span> <span>Tu reçois le lien quand les propriétaires confirment tes dates. Rien n’est payé avant.</span></p>';
      if (PAY.demo) h += '<p class="note">Exemple fictif pour la maquette.</p>';
      return h;
    }
    var b = PAY.bank, rows = [['Titulaire', b.holder], ['Banque', b.bank], ['IBAN', b.iban], ['SWIFT', b.swift]].filter(function (r) { return r[1]; });
    var h2 = '<p>' + ico('bank') + '<span>Paie seulement après la confirmation de tes dates.</span> <span>Écris cette référence dans ton virement :</span></p><dl><div><dt>Référence</dt><dd>' + ref + '</dd></div>';
    if (rows.length) h2 += rows.map(function (r) { return '<div><dt>' + r[0] + '</dt><dd>' + r[1] + '</dd></div>'; }).join('');
    return h2 + '</dl>' + (PAY.demo ? '<p class="note">Exemple fictif pour la maquette.</p>' : '') + (rows.length ? '' : '<p class="note">Les coordonnées bancaires t’arrivent avec la confirmation.</p>');
  }
  function renderPay(q) {
    var due = $('#s-due'); if (!due) return;
    var U = UNITS[S.unit], ap = (U.approx ? '~' : '');
    due.hidden = !q.n;
    $('#s-due span').textContent = S.amt === 'full' ? 'Total à payer' : 'Acompte pour bloquer';
    $('#s-due-amt').textContent = ap + money(dueNow(q));
    var d = $('#amt-dep'), f = $('#amt-full');
    if (d) { d.textContent = ap + money(Math.round(q.total * PAY.depositPct / 100)); f.textContent = ap + money(q.total); }
    $$('[data-dep-t]').forEach(function (e) { e.textContent = 'Acompte ' + PAY.depositPct + ' %'; });
    var box = $('#pay-box'); if (box && q.n) box.innerHTML = payBoxHtml(q);
    $$('input[name=pay]').forEach(function (r) { r.checked = r.value === S.pay; });
    $$('input[name=amt]').forEach(function (r) { r.checked = r.value === S.amt; });
  }
  function render(msg) {
    drawCal();
    var U = UNITS[S.unit], q = quote();
    $('#s-unit').textContent = U.name;
    $('#s-when').textContent = q.n ? 'Du ' + fmtD.format(S.a) + ' au ' + fmtD.format(S.b) + ' · ' + q.n + ' nuits'
      : (S.a ? 'Arrivée le ' + fmtD.format(S.a) : 'Choisis tes dates dans le calendrier.');
    $('#s-lines').innerHTML = q.lines.map(function (l) { return '<li><span>' + l[0] + '</span><b>' + money(l[1]) + '</b></li>'; }).join('');
    $('#s-total').textContent = (U.approx && q.n ? '~' : '') + money(q.total);
    $('#s-go').disabled = !q.n;
    var fine = 'Prix en dollars US. Frais de ménage à confirmer. Rien n’est payé maintenant : tu paies l’acompte quand les propriétaires confirment tes dates.';
    if (q.extras) fine += ' Matériel : dépôt de 500 $ par carte, rendu au retour.';
    if (q.n >= 7) fine += ' Long séjour : demande le tarif à la semaine ou au mois, plus avantageux.';
    $('#s-fine').innerHTML = fine.replace(/\. /g, '.\u0001').split('\u0001').map(function (x) { return '<span>' + x + '</span>'; }).join(' ');
    $('#cal-msg').textContent = msg || (q.n ? q.n + ' nuits, du ' + fmtD.format(S.a) + ' au ' + fmtD.format(S.b) + '.' : (S.a ? 'Choisis maintenant ton départ.' : 'Choisis ta date d’arrivée.'));
    // synchronise la barre du haut et les boutons radio
    var qa = $('#q-a'), qb = $('#q-b'), qu = $('#q-unit');
    if (qa) { qa.value = S.a ? iso(S.a) : ''; qb.value = S.b ? iso(S.b) : ''; qb.min = iso(new Date(+(S.a || today) + UNITS[S.unit].min * DAY)); qu.value = S.unit; }
    $$('input[name=unit]').forEach(function (r) { r.checked = r.value === S.unit; });
    $$('#extras .qty').forEach(function (el) {
      var e = EXTRAS.filter(function (x) { return x.k === el.dataset.k; })[0], v = S.x[e.k];
      $('output', el).textContent = v; $('[data-s="-1"]', el).disabled = v <= 0; $('[data-s="1"]', el).disabled = v >= e.max;
    });
    var mb = $('#mbar b'); if (mb) mb.textContent = q.n ? (U.approx ? '~' : '') + money(q.total) + ' US' : 'Dès ~100 $ US';
    renderPay(q);
    var ms = $('#mbar span'); if (ms) ms.textContent = q.n ? U.name + ' · ' + q.n + ' nuits' : 'par nuit, minimum 2 nuits';
  }
  function setUnit(u) { S.unit = u; if (nights() && nights() < UNITS[u].min) S.b = null; render(); }

  function initBooking() {
    if (!$('#months')) return;
    $('#extras').innerHTML = EXTRAS.map(function (e) {
      return '<div class="extra"><span class="ic">' + ico(e.ic) + '</span><p><b>' + e.n + '</b><span>' + e.d + '</span></p>' +
        '<span class="qty" data-k="' + e.k + '"><button type="button" data-s="-1" aria-label="Enlever : ' + e.n + '">' + ico('minus') + '</button><output aria-live="polite">0</output>' +
        '<button type="button" data-s="1" aria-label="Ajouter : ' + e.n + '">' + ico('plus') + '</button></span></div>';
    }).join('');
    $('#extras').addEventListener('click', function (ev) {
      var b = ev.target.closest('button[data-s]'); if (!b) return;
      var k = b.parentNode.dataset.k, e = EXTRAS.filter(function (x) { return x.k === k; })[0];
      S.x[k] = Math.max(0, Math.min(e.max, S.x[k] + (+b.dataset.s))); render();
    });
    $('#months').addEventListener('click', function (ev) { var b = ev.target.closest('button[data-d]'); if (b) pick(fromIso(b.dataset.d)); });
    $('#cal-prev').addEventListener('click', function () { view = new Date(view.getFullYear(), view.getMonth() - 1, 1); drawCal(); });
    $('#cal-next').addEventListener('click', function () { view = new Date(view.getFullYear(), view.getMonth() + 1, 1); drawCal(); });
    $$('input[name=unit]').forEach(function (r) { r.addEventListener('change', function () { setUnit(r.value); }); });
    $$('[data-pick]').forEach(function (b) { b.addEventListener('click', function () { setUnit(b.dataset.pick); $('#reserver').scrollIntoView(); }); });
    var qa = $('#q-a'), qb = $('#q-b');
    qa.min = iso(today);
    $('#q-unit').addEventListener('change', function () { setUnit(this.value); });
    qa.addEventListener('change', function () { var d = fromIso(qa.value); if (d && d >= today) { S.a = d; var m = ''; if (S.b && Math.round((S.b - d) / DAY) < UNITS[S.unit].min) { S.b = null; m = 'Le séjour minimum est de ' + UNITS[S.unit].min + ' nuits. Choisis un départ plus tard.'; } view = new Date(d.getFullYear(), d.getMonth(), 1); render(m); } });
    qb.addEventListener('change', function () { var d = fromIso(qb.value); if (d && S.a && Math.round((d - S.a) / DAY) >= UNITS[S.unit].min) { S.b = d; render(); } else { S.b = null; render(S.a ? 'Le séjour minimum est de ' + UNITS[S.unit].min + ' nuits. Choisis un départ plus tard.' : 'Choisis ta date d’arrivée.'); } });
    $('#qbar').addEventListener('submit', function (ev) { ev.preventDefault(); $('#reserver').scrollIntoView(); });
    $('#s-go').addEventListener('click', openReq);
    render();
  }

  /* ---------- demande ---------- */
  function message() {
    var U = UNITS[S.unit], q = quote(), nom = $('#r-nom').value.trim(), mail = $('#r-mail').value.trim();
    var L = (window.bzLang && bzLang.get()) || 'fr';
    var W = {
      fr: { hi: 'Bonjour! J’aimerais réserver à Blue Zone.', unit: 'Logement', arr: 'Arrivée', dep: 'Départ', n: 'Nuits', gear: 'Matériel', est: 'Estimation', pay: 'Paiement', card: 'carte de crédit', wire: 'virement bancaire', full: 'total du séjour', dep2: 'acompte de ', approx: 'environ ', name: 'Nom', mail: 'Courriel', loc: 'fr-CA' },
      es: { hi: '¡Hola! Me gustaría reservar en Blue Zone.', unit: 'Alojamiento', arr: 'Llegada', dep: 'Salida', n: 'Noches', gear: 'Equipo', est: 'Estimación', pay: 'Pago', card: 'tarjeta de crédito', wire: 'transferencia bancaria', full: 'total de la estadía', dep2: 'adelanto del ', approx: 'unos ', name: 'Nombre', mail: 'Correo', loc: 'es' },
      en: { hi: 'Hi! I’d like to book at Blue Zone.', unit: 'Unit', arr: 'Arrival', dep: 'Departure', n: 'Nights', gear: 'Gear', est: 'Estimate', pay: 'Payment', card: 'credit card', wire: 'bank transfer', full: 'full stay', dep2: 'deposit of ', approx: 'about ', name: 'Name', mail: 'Email', loc: 'en-CA' }
    }[L] || null;
    W = W || {};
    var T = function (x) { return window.bzLang ? bzLang.tr(x) : x; };
    var fd = new Intl.DateTimeFormat(W.loc, { day: 'numeric', month: 'long', year: 'numeric' });
    var sep = L === 'fr' ? ' : ' : ': ';
    var usd = function (n) { return L === 'en' ? 'US$' + n.toLocaleString('en-US') : L === 'es' ? 'US$ ' + n.toLocaleString('es') : money(n) + ' US'; };
    var t = [W.hi, '', W.unit + sep + T(U.name), W.arr + sep + fd.format(S.a), W.dep + sep + fd.format(S.b), W.n + sep + q.n];
    var ex = EXTRAS.filter(function (e) { return S.x[e.k] > 0; }).map(function (e) { return S.x[e.k] + ' × ' + T(e.n).toLowerCase(); });
    if (ex.length) t.push(W.gear + sep + ex.join(', '));
    t.push(W.est + sep + (U.approx ? W.approx : '') + usd(q.total));
    t.push(W.pay + sep + (S.pay === 'card' ? W.card : W.wire) + ', ' + (S.amt === 'full' ? W.full : W.dep2 + PAY.depositPct + ' %') + ' (' + (U.approx ? W.approx : '') + usd(dueNow(q)) + ')');
    if (nom) t.push('', W.name + sep + nom); if (mail) t.push(W.mail + sep + mail);
    return t.join('\n');
  }
  function openReq() {
    var dlg = $('#req'); if (!nights()) return;
    $('#r-msg').value = message(); $('#req-done').textContent = '';
    var a = '';
    if (CONTACT.whatsapp) a += '<button class="btn" type="button" data-send="wa">' + ico('whatsapp-logo') + 'Envoyer par WhatsApp</button>';
    if (CONTACT.email) a += '<button class="btn' + (CONTACT.whatsapp ? ' ghost' : '') + '" type="button" data-send="mail">' + ico('envelope-simple') + 'Envoyer par courriel</button>';
    if (!a) { a = '<button class="btn" type="button" data-send="copy">' + ico('copy') + 'Copier ma demande</button>'; $('#req-how').textContent = 'Maquette : l’envoi sera branché sur le WhatsApp ou le courriel des propriétaires. Pour l’instant, tu peux copier le message.'; }
    $('#req-actions').innerHTML = a;
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
  }
  function initReq() {
    var dlg = $('#req'); if (!dlg) return;
    $('#req-x').addEventListener('click', function () { dlg.close(); });
    ['pay', 'amt'].forEach(function (n) { $$('input[name=' + n + ']').forEach(function (r) { r.addEventListener('change', function () { S[n] = r.value; render(); $('#r-msg').value = message(); }); }); });
    dlg.addEventListener('click', function (ev) { if (ev.target === dlg) dlg.close(); });
    ['#r-nom', '#r-mail'].forEach(function (s) { $(s).addEventListener('input', function () { $('#r-msg').value = message(); renderPay(quote()); $(s === '#r-nom' ? '#e-nom' : '#e-mail').textContent = ''; }); });
    $('#req-actions').addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-send]'); if (!b) return;
      var nom = $('#r-nom').value.trim(), mail = $('#r-mail').value.trim(), ok = true;
      $('#e-nom').textContent = nom ? '' : 'Écris ton nom pour qu’on sache à qui répondre.'; if (!nom) ok = false;
      var good = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail);
      $('#e-mail').textContent = good ? '' : 'Écris un courriel valide, par exemple nom@exemple.com.'; if (!good) ok = false;
      if (!ok) { (nom ? $('#r-mail') : $('#r-nom')).focus(); return; }
      var txt = $('#r-msg').value, enc = encodeURIComponent(txt);
      if (b.dataset.send === 'wa') window.open('https://wa.me/' + CONTACT.whatsapp + '?text=' + enc, '_blank', 'noopener');
      else if (b.dataset.send === 'mail') location.href = 'mailto:' + CONTACT.email + '?subject=' + encodeURIComponent((window.bzLang ? bzLang.tr('Demande de réservation') : 'Demande de réservation') + ', ' + (window.bzLang ? bzLang.tr(UNITS[S.unit].name) : UNITS[S.unit].name)) + '&body=' + enc;
      else {
        var done = function (m) { $('#req-done').textContent = m; };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function () { done('Message copié. Colle-le dans WhatsApp ou dans un courriel.'); }, function () { $('#r-msg').select(); done('Sélectionne le message et copie-le.'); });
        else { $('#r-msg').select(); done('Sélectionne le message et copie-le.'); }
      }
    });
  }

  /* ---------- quartier ---------- */
  function initHood() {
    var tabs = $$('.tabs [data-tab]'); if (!tabs.length) return;
    var lists = $$('.places'), pts = $$('.radar .pt');
    function show(t) {
      tabs.forEach(function (b) { b.setAttribute('aria-selected', b.dataset.tab === t ? 'true' : 'false'); });
      lists.forEach(function (l) { l.hidden = l.dataset.cat !== t; });
      pts.forEach(function (p) { p.classList.toggle('dim', p.dataset.cat !== t && p.dataset.cat !== 'x'); });
    }
    function mark(id, on) {
      $$('.places li[data-pt="' + id + '"]').forEach(function (li) { li.classList.toggle('on', on); });
      pts.forEach(function (p) { if (p.dataset.pt === id) p.classList.toggle('on', on); });
    }
    tabs.forEach(function (b) { b.addEventListener('click', function () { show(b.dataset.tab); }); });
    $$('.places li[data-pt]').forEach(function (li) {
      var id = li.dataset.pt;
      li.addEventListener('mouseenter', function () { mark(id, true); }); li.addEventListener('mouseleave', function () { mark(id, false); });
      li.addEventListener('click', function () { $$('.places li.on,.radar .pt.on').forEach(function (e) { e.classList.remove('on'); }); mark(id, true); });
    });
    pts.forEach(function (p) {
      var id = p.dataset.pt; if (!id) return;
      p.addEventListener('mouseenter', function () { mark(id, true); }); p.addEventListener('mouseleave', function () { mark(id, false); });
      p.addEventListener('click', function () { if (p.dataset.cat !== 'x') show(p.dataset.cat); $$('.places li.on,.radar .pt.on').forEach(function (e) { e.classList.remove('on'); }); mark(id, true); });
    });
    show('m');
  }

  /* ---------- menu, apparitions, barre mobile ---------- */
  function initChrome() {
    var nav = $('.nav'), mb = $('.nav .menu');
    if (mb) {
      mb.addEventListener('click', function () { var o = nav.classList.toggle('open'); mb.setAttribute('aria-expanded', o ? 'true' : 'false'); });
      $$('.nav ul a').forEach(function (a) { a.addEventListener('click', function () { nav.classList.remove('open'); mb.setAttribute('aria-expanded', 'false'); }); });
    }
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px', threshold: .08 });
      $$('.rv').forEach(function (el) { io.observe(el); });
      var bar = $('#mbar'), hero = $('.hero'), res = $('#reserver'), st = { hero: true, res: false };
      if (bar && hero && res) {
        var io2 = new IntersectionObserver(function (es) {
          es.forEach(function (e) { st[e.target === hero ? 'hero' : 'res'] = e.isIntersecting; });
          bar.classList.toggle('show', !st.hero && !st.res);
        });
        io2.observe(hero); io2.observe(res);
      }
    } else { $$('.rv').forEach(function (el) { el.classList.add('in'); }); }
  }

  $$('[data-dep]').forEach(function (e) { e.textContent = PAY.depositPct; });
  (function () { var w = $('#wa'); if (w && CONTACT.whatsapp) w.href = 'https://wa.me/' + CONTACT.whatsapp + '?text=' + encodeURIComponent('Bonjour! J’aimerais des informations sur Blue Zone.'); })();
  initChrome(); initBooking(); initReq(); initHood();
})();
