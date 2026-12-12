/* M&B by Reign — comportements communs aux deux pages (aucune dépendance) */
(function () {
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // En-tête : transparent sur le hero, prune flouté dès qu'on défile
  var top = document.querySelector('.top');
  function onScroll() {
    if (top) top.classList.toggle('solid', window.scrollY > 40);
    document.body.classList.toggle('past-hero', window.scrollY > window.innerHeight * 0.7);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Apparition douce des blocs marqués data-reveal
  var items = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  // Légère profondeur sur les grandes images (.vista)
  var vistas = document.querySelectorAll('.vista img');
  if (vistas.length && !reduce) {
    var ticking = false;
    var update = function () {
      vistas.forEach(function (img) {
        var r = img.parentElement.getBoundingClientRect();
        var p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
        img.style.transform = 'translate3d(0,' + (p * -6).toFixed(2) + '%,0)';
      });
      ticking = false;
    };
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }

  // Vidéos : pas de lecture automatique si la personne a demandé moins d'animations
  if (reduce) document.querySelectorAll('video[autoplay]').forEach(function (v) { v.removeAttribute('autoplay'); v.pause(); });

  // Filtre des quartiers (page immobilier)
  var zf = document.querySelector('.zf');
  if (zf) {
    var tiles = document.querySelectorAll('.zones .zone');
    zf.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-f]');
      if (!b) return;
      var f = b.getAttribute('data-f');
      zf.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      tiles.forEach(function (t) { t.hidden = f !== 'all' && t.getAttribute('data-cat') !== f; });
      var z = document.querySelector('.zones'); if (z) z.scrollLeft = 0;
    });
  }

  // Arrivée avec une ancre (ex. /#simulateur depuis /immobilier) : se repositionner après chargement
  window.addEventListener('load', function () {
    var t = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (t && Math.abs(t.getBoundingClientRect().top - 84) > 40) t.scrollIntoView({ behavior: 'instant', block: 'start' });
  });
})();
