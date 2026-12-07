(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* Header, progress bar, back-to-top */
  var header = $('#header'), progress = $('#progress'), toTop = $('#toTop');
  function onScroll() {
    var y = window.scrollY, h = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';
    header.classList.toggle('scrolled', y > 40);
    toTop.classList.toggle('show', y > 600);
    highlightNav();
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });

  /* Active nav link */
  var sections = $$('section[id]'), links = $$('#menu a');
  function highlightNav() {
    var pos = window.scrollY + 140, current = '';
    sections.forEach(function (s) { if (s.offsetTop <= pos) current = s.id; });
    links.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + current); });
  }

  /* Mobile menu */
  var burger = $('#burger'), menu = $('#menu');
  burger.addEventListener('click', function () {
    burger.classList.toggle('open'); menu.classList.toggle('open');
  });
  links.forEach(function (a) {
    a.addEventListener('click', function () { burger.classList.remove('open'); menu.classList.remove('open'); });
  });

  /* Scroll reveal */
  var revealEls = $$('.reveal, .reveal-left, .reveal-right');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          var idx = revealEls.indexOf(e.target) % 3;
          e.target.style.transitionDelay = (idx * 0.08) + 's';
          e.target.classList.add('visible');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('visible'); });
  }

  /* Animated counters */
  function animateCount(el) {
    var target = +el.dataset.count, suffix = el.dataset.suffix || '', dur = 1800, start = null;
    function step(t) {
      if (!start) start = t;
      var p = Math.min((t - start) / dur, 1), eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.floor(eased * target).toLocaleString() + (p === 1 ? suffix : '');
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { animateCount(e.target); co.unobserve(e.target); }
      });
    }, { threshold: 0.6 });
    $$('[data-count]').forEach(function (el) { co.observe(el); });
  } else {
    $$('[data-count]').forEach(function (el) { el.textContent = (+el.dataset.count).toLocaleString() + (el.dataset.suffix || ''); });
  }

  /* Typing headline rotator */
  var words = ['transform', 'accelerate', 'reimagine', 'strengthen'], wi = 0, ci = 0, del = false, rot = $('#rotator');
  function type() {
    var w = words[wi];
    rot.textContent = w.substring(0, ci);
    if (!del && ci < w.length) { ci++; setTimeout(type, 110); }
    else if (!del) { del = true; setTimeout(type, 1600); }
    else if (ci > 0) { ci--; setTimeout(type, 55); }
    else { del = false; wi = (wi + 1) % words.length; setTimeout(type, 300); }
  }
  setTimeout(type, 2000);

  /* Insight filter tabs */
  var tabs = $$('.tab'), cards = $$('#cards .card');
  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      tabs.forEach(function (t) { t.classList.remove('active'); });
      tab.classList.add('active');
      var f = tab.dataset.filter;
      cards.forEach(function (c) {
        var show = f === 'all' || c.dataset.cat === f;
        if (show) {
          c.classList.remove('hide');
          c.style.opacity = 0;
          requestAnimationFrame(function () { c.style.opacity = 1; });
        } else { c.classList.add('hide'); }
      });
    });
  });
  $$('a[href="#"]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); }); });

  /* Testimonial slider */
  var slides = $$('.slide'), dotsBox = $('#dots'), si = 0, timer;
  slides.forEach(function (_, i) {
    var b = document.createElement('button');
    b.setAttribute('aria-label', 'Show testimonial ' + (i + 1));
    b.addEventListener('click', function () { show(i); restart(); });
    dotsBox.appendChild(b);
  });
  var dots = $$('button', dotsBox);
  function show(i) {
    si = i;
    slides.forEach(function (s, k) { s.classList.toggle('active', k === i); });
    dots.forEach(function (d, k) { d.classList.toggle('active', k === i); });
  }
  function restart() { clearInterval(timer); timer = setInterval(function () { show((si + 1) % slides.length); }, 5000); }
  show(0); restart();

  /* Contact form validation (demo only, nothing is sent) */
  var form = $('#contactForm'), msg = $('#formMsg');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var ok = true;
    $$('input[required], textarea[required]', form).forEach(function (f) {
      var bad = !f.value.trim() || (f.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.value));
      f.classList.toggle('error', bad);
      if (bad) ok = false;
    });
    msg.className = 'form-msg ' + (ok ? 'ok' : 'bad');
    msg.textContent = ok ? 'Thank you! This is a demo form, so nothing was sent.' : 'Please fill in all required fields with valid details.';
    if (ok) form.reset();
  });

  /* Hero particle network */
  var canvas = $('#particles'), ctx = canvas.getContext('2d'), pts = [], W, H;
  function resize() {
    W = canvas.width = canvas.offsetWidth; H = canvas.height = canvas.offsetHeight;
    var n = Math.min(70, Math.floor(W / 18));
    pts = [];
    for (var i = 0; i < n; i++) pts.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .5, vy: (Math.random() - .5) * .5 });
  }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < pts.length; i++) {
      var p = pts[i];
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;
      ctx.beginPath(); ctx.arc(p.x, p.y, 2, 0, 6.283); ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.fill();
      for (var j = i + 1; j < pts.length; j++) {
        var q = pts[j], dx = p.x - q.x, dy = p.y - q.y, d = Math.sqrt(dx * dx + dy * dy);
        if (d < 120) {
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y);
          ctx.strokeStyle = 'rgba(122,208,255,' + (1 - d / 120) * .5 + ')'; ctx.stroke();
        }
      }
    }
    requestAnimationFrame(draw);
  }
  window.addEventListener('resize', resize);
  resize();
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) draw();

  onScroll();
})();
