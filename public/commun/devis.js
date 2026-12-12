/* =====================================================================
   M&B by Reign — formulaire « Reçois ton devis personnalisé »
   Multi-étapes, une question par écran. Utilisé sur « / » et « /immobilier ».
   Il s'insère dans tout élément <div data-devis></div>.

   Les demandes partent vers /api/lead (fonction serveur), qui les range
   dans Systeme.io (tag « devis-dubai »). La clé reste sur le serveur :
   jamais dans ce fichier. Le même fichier gère aussi le formulaire
   « guide gratuit » de la page immobilier (<form data-guide>, tag « guide-immo »).
   MODE TEST : tant que la clé n'est pas configurée sur le serveur (ou si
   ENDPOINT est vide), rien n'est envoyé ; la demande s'affiche dans la console.
   ===================================================================== */
(function () {
  var CONFIG = {
    ENDPOINT: '/api/lead', // fonction serveur (app/api/lead/route.ts). Vide = mode test dans le navigateur.
    CALENDLY: 'https://calendly.com/imene-fraa/30min',
    WHATSAPP: '33625224790',
    MENTIONS: '/mentions-legales'
  };

  var COUNTRIES = ['France', 'Belgique', 'Suisse', 'Luxembourg', 'Canada', 'Maroc', 'Algérie', 'Tunisie', 'Sénégal', "Côte d'Ivoire", 'Royaume-Uni', 'Espagne', 'Portugal', 'Italie', 'Allemagne', 'Émirats arabes unis', 'Arabie saoudite', 'Qatar', 'États-Unis'];

  var isImmo = function (a) { return a.projet === 'immo'; };
  // Question visas pour tout projet de société (le visa de résident est utile même sans vivre à Dubaï)
  var noVisas = isImmo;

  var STEPS = [
    { id: 'projet', type: 'choice', q: 'Quel est ton projet ?', options: [
      ['societe', 'Créer ma société à Dubaï'],
      ['immo', 'Acheter un bien immobilier'],
      ['les-deux', 'Les deux : ma société et un achat immobilier']] },
    { id: 'residence', type: 'choice', q: 'Tu prévois de vivre à Dubaï ?', hint: "Ce n'est pas obligatoire : ta société peut se créer et fonctionner sans que tu y vives.", options: [
      ['non', 'Non, je reste dans mon pays'],
      ['plus-tard', 'Peut-être plus tard'],
      ['oui', "Oui, je veux m'y installer"]], skip: isImmo },
    { id: 'situation', type: 'choice', q: "Quelle est ta situation aujourd'hui ?", options: [
      ['salarie', 'Salarié·e'],
      ['independant', 'Indépendant·e ou freelance'],
      ['dirigeant', "Chef·fe d'entreprise"],
      ['investisseur', 'Investisseur·se'],
      ['autre', 'Autre']] },
    { id: 'activite', type: 'text', q: 'Quelle sera ton activité à Dubaï ?', hint: 'En quelques mots. Touche une suggestion si elle te correspond.',
      placeholder: 'Ex. conseil en marketing digital', chips: ['Conseil', 'E-commerce', 'Digital', 'Coaching', 'Immobilier', 'Autre'], skip: isImmo },
    { id: 'visas', type: 'visas', q: 'Combien de visas de résident veux-tu ?', hint: function (a) {
      return a.residence === 'oui' ? 'Chaque personne qui vient vivre à Dubaï a besoin de son visa de résident.'
        : "Il n'est pas obligatoire pour ta société, mais il facilite l'ouverture du compte bancaire, même si tu ne vis pas à Dubaï."; }, skip: noVisas },
    { id: 'quand', type: 'choice', q: function (a) { return isImmo(a) ? 'Quand veux-tu acheter ?' : 'Quand veux-tu lancer ta société ?'; }, options: [
      ['moins-1-mois', "Dans moins d'un mois"],
      ['1-3-mois', 'Dans 1 à 3 mois'],
      ['3-6-mois', 'Dans 3 à 6 mois'],
      ['renseigne', 'Je me renseigne']] },
    { id: 'budget', type: 'choice', q: 'Quel budget prévois-tu pour ton projet ?', hint: 'Hors logement et hors immobilier. Une fourchette suffit : elle sert à te proposer le bon niveau.', options: [
      ['moins-15k', 'Moins de 15 000 €'],
      ['15-25k', '15 000 à 25 000 €'],
      ['25-40k', '25 000 à 40 000 €'],
      ['plus-40k', 'Plus de 40 000 €']], skip: isImmo },
    { id: 'niveau', type: 'choice', q: "Quel niveau d'accompagnement veux-tu ?", options: [
      ['bases', 'Société seule : juste ma société'],
      ['essentiel', 'Société + visa : ma société et mon visa de résident'],
      ['a-z', 'Accompagnement complet : tu gères tout, de A à Z']], skip: isImmo },
    { id: 'pays', type: 'text', q: 'Dans quel pays vis-tu actuellement ?', placeholder: 'Ex. France', list: COUNTRIES },
    { id: 'contact', type: 'contact', q: 'Où t\'envoyer ton devis ?', hint: 'Tu le reçois par e-mail sous 24 h. Je peux aussi te répondre sur WhatsApp.' }
  ];

  // ---------- profil et score (mêmes règles que lib/lead/regles.ts, pour l'aperçu en mode test) ----------
  function profil(a) {
    if (a.projet === 'immo') return 'IMMO';
    var famille = (a.conjoint || 0) + (a.enfants || 0);
    if (a.budget === 'plus-40k' || a.niveau === 'a-z' || (famille > 0 && a.nb_visas >= 2)) return 'VIP';
    if (a.quand === 'renseigne' || a.quand === '3-6-mois') return 'À NOURRIR';
    if (a.budget === 'moins-15k' || a.niveau === 'bases') return 'SOCIÉTÉ SEULE';
    return 'SOCIÉTÉ + VISA';
  }
  function score(a, p) {
    var bientot = a.quand === 'moins-1-mois' || a.quand === '1-3-mois';
    if (bientot && (['15-25k', '25-40k', 'plus-40k'].indexOf(a.budget) > -1 || p === 'VIP' || p === 'IMMO')) return 'CHAUD';
    return a.quand === 'renseigne' ? 'FROID' : 'TIÈDE';
  }

  // ---------- UTM et provenance (gardés pendant la visite) ----------
  var UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
  function readUtm() {
    var stored = {};
    try { stored = JSON.parse(sessionStorage.getItem('mb_utm') || '{}'); } catch (e) {}
    var p = new URLSearchParams(location.search), fresh = false;
    UTM_KEYS.forEach(function (k) { if (p.get(k)) { stored[k] = p.get(k).slice(0, 120); fresh = true; } });
    if (!stored.referrer && document.referrer && document.referrer.indexOf(location.host) === -1) stored.referrer = document.referrer.slice(0, 300);
    if (!stored.landing) stored.landing = location.pathname;
    try { if (fresh || !sessionStorage.getItem('mb_utm')) sessionStorage.setItem('mb_utm', JSON.stringify(stored)); } catch (e) {}
    return stored;
  }

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var LETTERS = 'ABCDEFGH';

  function mount(root) {
    var answers = { conjoint: 0, enfants: 0, nb_visas: 1 };
    var labels = {};
    var startedAt = Date.now();
    var idx = 0;
    var utm = readUtm();
    var uid = 'd' + Math.random().toString(36).slice(2, 7);

    root.classList.add('devis');
    root.innerHTML =
      '<div class="dv-top"><span class="dv-count" aria-live="polite"></span><button type="button" class="dv-back">← Retour</button></div>' +
      '<div class="dv-bar" aria-hidden="true"><i></i></div>' +
      '<form class="dv-form" novalidate><div class="dv-step"></div>' +
      '<input type="text" name="website" class="dv-hp" tabindex="-1" autocomplete="off" aria-hidden="true">' +
      '</form>';
    var stepEl = root.querySelector('.dv-step');
    var countEl = root.querySelector('.dv-count');
    var barEl = root.querySelector('.dv-bar i');
    var backEl = root.querySelector('.dv-back');
    var form = root.querySelector('.dv-form');

    function active() { return STEPS.filter(function (s) { return !(s.skip && s.skip(answers)); }); }
    function qText(s) { return typeof s.q === 'function' ? s.q(answers) : s.q; }

    function render(focus) {
      var list = active();
      var s = list[idx];
      countEl.textContent = 'Étape ' + (idx + 1) + ' sur ' + list.length;
      barEl.style.width = Math.round(((idx) / list.length) * 100) + '%';
      backEl.style.visibility = idx === 0 ? 'hidden' : 'visible';
      var h = '<h3 class="dv-q" tabindex="-1" id="' + uid + '-q">' + esc(qText(s)) + '</h3>' + (s.hint ? '<p class="dv-hint">' + esc(typeof s.hint === 'function' ? s.hint(answers) : s.hint) + '</p>' : '');

      if (s.type === 'choice') {
        h += '<div class="dv-opts" role="radiogroup" aria-labelledby="' + uid + '-q">';
        s.options.forEach(function (o, i) {
          var on = answers[s.id] === o[0];
          h += '<button type="button" class="dv-opt' + (on ? ' on' : '') + '" role="radio" aria-checked="' + on + '" data-v="' + o[0] + '"><b>' + LETTERS[i] + '</b><span>' + esc(o[1]) + '</span></button>';
        });
        h += '</div>';
      } else if (s.type === 'text') {
        var v = answers[s.id] || '';
        h += '<div class="dv-field"><input id="' + uid + '-' + s.id + '" type="text" maxlength="120" value="' + esc(v) + '" placeholder="' + esc(s.placeholder || '') + '" aria-labelledby="' + uid + '-q"' + (s.list ? ' list="' + uid + '-list"' : '') + ' autocomplete="' + (s.id === 'pays' ? 'country-name' : 'off') + '">';
        if (s.list) h += '<datalist id="' + uid + '-list">' + s.list.map(function (c) { return '<option value="' + esc(c) + '">'; }).join('') + '</datalist>';
        h += '</div>';
        if (s.chips) h += '<div class="dv-chips">' + s.chips.map(function (c) { return '<button type="button" class="dv-chip" data-chip="' + esc(c) + '">' + esc(c) + '</button>'; }).join('') + '</div>';
        h += '<p class="dv-err" role="alert"></p><button type="submit" class="btn btn-gold dv-next">Continuer <span class="arr" aria-hidden="true">→</span></button>';
      } else if (s.type === 'visas') {
        var opts = [['seul', 'Juste moi', 0, 0], ['conjoint', 'Moi + conjoint·e', 1, 0], ['enfants', 'Moi + enfants', 0, 1], ['famille', 'Moi + conjoint·e + enfants', 1, 1], ['aucun', "Aucun pour l'instant", 0, 0]];
        h += '<div class="dv-opts" role="radiogroup" aria-labelledby="' + uid + '-q">';
        opts.forEach(function (o, i) {
          var on = answers.visas_choix === o[0];
          h += '<button type="button" class="dv-opt' + (on ? ' on' : '') + '" role="radio" aria-checked="' + on + '" data-visa="' + o[0] + '" data-c="' + o[2] + '" data-e="' + o[3] + '"><b>' + LETTERS[i] + '</b><span>' + o[1] + '</span></button>';
        });
        h += '</div><div class="dv-kids"' + (answers.enfants > 0 ? '' : ' hidden') + '><span>Nombre d\'enfants</span><span class="dv-step-ctl"><button type="button" data-k="-1" aria-label="Un enfant de moins">−</button><output>' + (answers.enfants || 1) + '</output><button type="button" data-k="1" aria-label="Un enfant de plus">+</button></span></div>';
        h += '<p class="dv-err" role="alert"></p><button type="submit" class="btn btn-gold dv-next"' + (answers.enfants > 0 ? '' : ' hidden') + '>Continuer <span class="arr" aria-hidden="true">→</span></button>';
      } else if (s.type === 'contact') {
        h += '<div class="dv-grid">' +
          '<label class="dv-field"><span>Prénom</span><input name="prenom" autocomplete="given-name" maxlength="60" value="' + esc(answers.prenom || '') + '"></label>' +
          '<label class="dv-field"><span>E-mail</span><input name="email" type="email" autocomplete="email" maxlength="120" value="' + esc(answers.email || '') + '"></label>' +
          '<label class="dv-field dv-full"><span>WhatsApp, avec l\'indicatif du pays</span><input name="whatsapp" type="tel" autocomplete="tel" maxlength="25" placeholder="+33 6 12 34 56 78" value="' + esc(answers.whatsapp || '') + '"></label>' +
          '</div>' +
          '<label class="dv-consent"><input type="checkbox" name="consent"' + (answers.consent ? ' checked' : '') + '><span>J\'accepte que M&amp;B by Reign utilise ces informations pour me recontacter au sujet de mon projet et m\'envoyer mon devis. Elles ne sont jamais revendues. <a href="' + CONFIG.MENTIONS + '" target="_blank" rel="noopener">Mentions légales et confidentialité</a>.</span></label>' +
          '<p class="dv-err" role="alert"></p><button type="submit" class="btn btn-gold dv-next">Recevoir mon devis <span class="arr" aria-hidden="true">→</span></button>';
      }
      stepEl.innerHTML = h;
      stepEl.classList.remove('dv-in'); void stepEl.offsetWidth; stepEl.classList.add('dv-in');
      if (focus) {
        var first = stepEl.querySelector('input:not([type=checkbox])');
        (first && s.type !== 'choice' ? first : stepEl.querySelector('.dv-q')).focus({ preventScroll: true });
      }
    }

    function next() {
      var list = active();
      if (idx < list.length - 1) { idx++; render(true); keepInView(); } else submit();
    }
    function keepInView() {
      var r = root.getBoundingClientRect();
      if (r.top < 70 || r.top > innerHeight * 0.5) root.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    function err(msg) { var e = stepEl.querySelector('.dv-err'); if (e) e.textContent = msg; }

    stepEl.addEventListener('click', function (ev) {
      var s = active()[idx];
      var opt = ev.target.closest('.dv-opt');
      if (opt && opt.dataset.v) {
        answers[s.id] = opt.dataset.v; labels[s.id] = opt.querySelector('span').textContent;
        stepEl.querySelectorAll('.dv-opt').forEach(function (b) { b.classList.toggle('on', b === opt); b.setAttribute('aria-checked', b === opt); });
        setTimeout(next, 260);
        return;
      }
      if (opt && opt.dataset.visa) {
        var c = +opt.dataset.c, e = +opt.dataset.e;
        answers.visas_choix = opt.dataset.visa; answers.conjoint = c;
        answers.enfants = e ? Math.max(1, answers.enfants || 1) : 0;
        stepEl.querySelectorAll('.dv-opt').forEach(function (b) { b.classList.toggle('on', b === opt); b.setAttribute('aria-checked', b === opt); });
        if (e) { stepEl.querySelector('.dv-kids').hidden = false; stepEl.querySelector('.dv-next').hidden = false; stepEl.querySelector('.dv-kids output').textContent = answers.enfants; }
        else { setVisas(); setTimeout(next, 260); }
        return;
      }
      var k = ev.target.closest('[data-k]');
      if (k) {
        answers.enfants = Math.min(8, Math.max(1, (answers.enfants || 1) + +k.dataset.k));
        stepEl.querySelector('.dv-kids output').textContent = answers.enfants;
        return;
      }
      var chip = ev.target.closest('.dv-chip');
      if (chip) {
        var inp = stepEl.querySelector('input'); inp.value = chip.dataset.chip === 'Autre' ? '' : chip.dataset.chip; inp.focus();
      }
    });

    function setVisas() {
      if (answers.visas_choix === 'aucun') { answers.nb_visas = 0; labels.visas = "Aucun pour l'instant"; return; }
      answers.nb_visas = 1 + (answers.conjoint || 0) + (answers.enfants || 0);
      var parts = ['Moi'];
      if (answers.conjoint) parts.push('conjoint·e');
      if (answers.enfants) parts.push(answers.enfants + ' enfant' + (answers.enfants > 1 ? 's' : ''));
      labels.visas = parts.join(' + ') + ' (' + answers.nb_visas + ' visa' + (answers.nb_visas > 1 ? 's' : '') + ')';
    }

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var s = active()[idx];
      if (s.type === 'text') {
        var v = stepEl.querySelector('input').value.trim();
        if (v.length < 2) return err(s.id === 'pays' ? 'Indique ton pays de résidence.' : 'Écris ton activité en quelques mots.');
        answers[s.id] = v; labels[s.id] = v; next();
      } else if (s.type === 'visas') {
        if (!answers.visas_choix) return err('Choisis une réponse.');
        setVisas(); next();
      } else if (s.type === 'contact') {
        var f = function (n) { return stepEl.querySelector('[name=' + n + ']'); };
        var prenom = f('prenom').value.trim(), email = f('email').value.trim(), wa = f('whatsapp').value.trim();
        answers.prenom = prenom; answers.email = email; answers.whatsapp = wa; answers.consent = f('consent').checked;
        if (prenom.length < 2) return err('Indique ton prénom.');
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return err('Vérifie ton adresse e-mail.');
        if (!/^\+\d[\d\s().-]{6,}$/.test(wa) || wa.replace(/\D/g, '').length < 8) return err('Indique ton numéro WhatsApp avec l\'indicatif, par exemple +33 6 12 34 56 78.');
        if (!answers.consent) return err('Coche la case pour que je puisse te recontacter.');
        next();
      }
    });
    backEl.addEventListener('click', function () { if (idx > 0) { idx--; render(true); } });
    stepEl.addEventListener('input', function () { var e = stepEl.querySelector('.dv-err'); if (e) e.textContent = ''; });
    stepEl.addEventListener('change', function () { var e = stepEl.querySelector('.dv-err'); if (e) e.textContent = ''; });

    // Préremplir le niveau depuis les cartes « 3 niveaux d'accompagnement »
    document.addEventListener('click', function (ev) {
      var a = ev.target.closest('[data-devis-niveau]');
      if (a) { answers.niveau = a.dataset.devisNiveau; labels.niveau = a.dataset.devisLabel || ''; }
    });

    function submit() {
      var list = active();
      var payload = {
        formulaire: 'devis',
        projet: answers.projet, projet_label: labels.projet,
        situation: answers.situation, situation_label: labels.situation,
        activite: isImmo(answers) ? '' : (answers.activite || ''),
        residence: isImmo(answers) ? '' : (answers.residence || ''), residence_label: isImmo(answers) ? '' : (labels.residence || ''),
        visas_label: noVisas(answers) ? '' : (labels.visas || ''), nb_visas: noVisas(answers) ? 0 : answers.nb_visas,
        conjoint: noVisas(answers) ? 0 : answers.conjoint, enfants: noVisas(answers) ? 0 : answers.enfants,
        quand: answers.quand, quand_label: labels.quand,
        budget: isImmo(answers) ? '' : answers.budget, budget_label: isImmo(answers) ? '' : labels.budget,
        niveau: isImmo(answers) ? '' : answers.niveau, niveau_label: isImmo(answers) ? '' : labels.niveau,
        pays: answers.pays,
        prenom: answers.prenom, email: answers.email, whatsapp: answers.whatsapp,
        consentement: 'Oui, ' + new Date().toISOString(),
        page: location.pathname,
        utm_source: utm.utm_source || '', utm_medium: utm.utm_medium || '', utm_campaign: utm.utm_campaign || '',
        utm_content: utm.utm_content || '', utm_term: utm.utm_term || '', referrer: utm.referrer || '', landing: utm.landing || '',
        hp: form.querySelector('.dv-hp').value, duree_s: Math.round((Date.now() - startedAt) / 1000)
      };
      barEl.style.width = '100%';
      var btn = stepEl.querySelector('.dv-next'); if (btn) { btn.disabled = true; btn.textContent = 'Envoi…'; }

      var p = profil(payload);
      if (!CONFIG.ENDPOINT) {
        console.info('[M&B devis] MODE TEST : rien n\'a été envoyé. Demande :', payload, '→ profil :', p, '· score :', score(payload, p));
        return thanks(true);
      }
      fetch(CONFIG.ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
        .then(function (r) { return r.json().catch(function () { return { ok: false }; }); })
        .then(function (rep) {
          if (!rep.ok) throw new Error(rep.message || '');
          if (rep.test) console.info('[M&B devis] MODE TEST (serveur sans clé Systeme.io) : rien n\'a été envoyé. Demande :', payload, '→ profil :', rep.profil, '· score :', rep.score);
          thanks(Boolean(rep.test));
        })
        .catch(function (e) {
          if (btn) { btn.disabled = false; btn.innerHTML = 'Recevoir mon devis <span class="arr" aria-hidden="true">→</span>'; }
          err((e && e.message) || 'L\'envoi n\'a pas fonctionné. Réessaie, ou écris-moi directement sur WhatsApp.');
        });
    }

    function thanks(test) {
      var msg = encodeURIComponent('Bonjour Imène, je suis ' + (answers.prenom || '') + '. Je viens de faire ma demande de devis sur ton site.');
      root.querySelector('.dv-top').hidden = true;
      root.querySelector('.dv-bar').hidden = true;
      stepEl.innerHTML =
        (test ? '<p class="dv-test">Mode test : aucune donnée n\'a été envoyée. La demande est visible dans la console du navigateur.</p>' : '') +
        '<p class="eyebrow">Demande envoyée</p>' +
        '<h3 class="dv-q" tabindex="-1">C\'est reçu, ' + esc(answers.prenom || '') + ' !</h3>' +
        '<p class="dv-thanks">Tu reçois ton devis personnalisé par e-mail sous 24 h. Tu veux en parler maintenant ?</p>' +
        '<div class="cta"><a class="btn btn-gold" href="' + CONFIG.CALENDLY + '" target="_blank" rel="noopener">Réserver mon appel <span class="arr" aria-hidden="true">→</span></a>' +
        '<a class="btn btn-line" href="https://wa.me/' + CONFIG.WHATSAPP + '?text=' + msg + '" target="_blank" rel="noopener">Écrire sur WhatsApp</a></div>';
      stepEl.querySelector('.dv-q').focus({ preventScroll: true });
      try { if (window.gtag) gtag('event', 'generate_lead'); if (window.fbq) fbq('track', 'Lead'); } catch (e) {}
    }

    render(false);
  }

  // ---------- formulaire « guide gratuit » (page immobilier) ----------
  function mountGuide(f) {
    var startedAt = Date.now(), utm = readUtm();
    var errEl = f.querySelector('.dv-err'), btn = f.querySelector('button[type=submit]');
    f.addEventListener('input', function () { errEl.textContent = ''; });
    f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var prenom = f.prenom.value.trim(), email = f.email.value.trim();
      if (prenom.length < 2) return (errEl.textContent = 'Indique ton prénom.');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return (errEl.textContent = 'Vérifie ton adresse e-mail.');
      if (!f.consent.checked) return (errEl.textContent = 'Coche la case pour recevoir le guide.');
      var payload = {
        formulaire: 'guide-immo', prenom: prenom, email: email, consentement: 'Oui, ' + new Date().toISOString(), page: location.pathname,
        utm_source: utm.utm_source || '', utm_medium: utm.utm_medium || '', utm_campaign: utm.utm_campaign || '',
        utm_content: utm.utm_content || '', utm_term: utm.utm_term || '', referrer: utm.referrer || '', landing: utm.landing || '',
        hp: f.website.value, duree_s: Math.round((Date.now() - startedAt) / 1000)
      };
      var label = btn.innerHTML; btn.disabled = true; btn.textContent = 'Envoi…';
      var done = function (test) {
        f.innerHTML = (test ? '<p class="dv-test">Mode test : aucune donnée n\'a été envoyée. La demande est visible dans la console du navigateur.</p>' : '') +
          '<p class="eyebrow">C\'est noté</p><p class="g-ok">Merci ' + esc(prenom) + ' ! Ton guide « Acheter à Dubaï » arrive dans ta boîte mail. Pense à regarder dans les promotions ou les spams.</p>';
      };
      if (!CONFIG.ENDPOINT) { console.info('[M&B guide] MODE TEST : rien n\'a été envoyé.', payload); return done(true); }
      fetch(CONFIG.ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
        .then(function (r) { return r.json().catch(function () { return { ok: false }; }); })
        .then(function (rep) {
          if (!rep.ok) throw new Error(rep.message || '');
          if (rep.test) console.info('[M&B guide] MODE TEST (serveur sans clé Systeme.io) : rien n\'a été envoyé.', payload);
          done(Boolean(rep.test));
        })
        .catch(function (e) { btn.disabled = false; btn.innerHTML = label; errEl.textContent = (e && e.message) || 'L\'envoi n\'a pas fonctionné. Réessaie dans un instant.'; });
    });
  }

  function init() { document.querySelectorAll('[data-devis]').forEach(mount); document.querySelectorAll('form[data-guide]').forEach(mountGuide); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
