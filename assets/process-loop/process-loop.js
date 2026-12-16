/* Firstform "How we work", minimal: a pinned one-word stepper beside plain cards.
   The last two steps draw a loop, to show that testing feeds back into design.
   Edit STEPS, GATE and the text below. */
(function () {
  'use strict';
  if (window.__ffProcessLoop) return;
  window.__ffProcessLoop = true;

  var STEPS = [
    { label: 'Research', title: 'Research audit', text: 'We start with what your data already answers, then plan what to ask users.',
      items: ['Gap report', 'Interview plan', 'Competitor teardown', 'Review mining'] },
    { label: 'Scope', title: 'Insight and scope', text: 'What users told us, and what to build first.',
      items: ['Interview summaries', 'Top 5 problems with quotes', 'Rough user flows', 'First version scope'] },
    { label: 'Structure', title: 'Core design', text: 'The structure and the design system every screen is built on.',
      items: ['Sitemap', 'Wireframes', 'Core design system', 'First key screens'] },
    { label: 'Design', title: 'Full design', text: 'Every first version screen, ready to click through.',
      items: ['All first version screens', 'Clickable prototype', 'Test plan'] },
    { label: 'Test', title: 'Test and hand off', text: 'Users try it, we fix what fails, then hand it over ready to build.',
      items: ['Tests with 5 users', 'Revised design', 'Developer handoff', 'Pilot plan and deck slides'] }
  ];
  var GATE = { after: 1, title: 'Go or pause', text: 'We decide together if the idea is worth designing. If you pause, you keep the research and the scope.' };
  var LOOP = { from: 4, to: 3, text: 'Repeat until it works' };
  var NOTE = { title: 'Next release', text: 'When you\u2019re ready for the next workflow, we start again from research, with everything we already know about your users.' };

  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var small = window.matchMedia('(max-width: 809.98px)');

  function create() {
    var root = document.createElement('div');
    root.className = 'prl';
    root.setAttribute('role', 'region');
    root.setAttribute('aria-label', 'How we work, step by step');
    root.innerHTML =
      // the stepper repeats the card headings, so screen readers skip it
      '<div class="prl-rail" aria-hidden="true"><div class="prl-stepper">' +
        '<svg class="prl-svg"><path class="prl-line"/><path class="prl-fill" pathLength="1"/><path class="prl-loop" pathLength="1"/><path class="prl-arrow"/></svg>' +
        STEPS.map(function (s) { return '<span class="prl-step"><i></i><b>' + s.label + '</b></span>'; }).join('') +
        '<span class="prl-gate-dot"></span><span class="prl-runner"></span><span class="prl-loop-text">' + LOOP.text + '</span>' +
      '</div></div>' +
      '<div class="prl-main"><ol class="prl-cards">' + STEPS.map(function (s, i) {
        return '<li class="prl-item"><div class="prl-card"><div><h3>' + s.title + '</h3><p>' + s.text + '</p></div><ul>' +
          s.items.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul></div>' +
          (i === GATE.after ? '<p class="prl-gate"><b>' + GATE.title + '.</b> ' + GATE.text + '</p>' : '') + '</li>';
      }).join('') + '</ol><p class="prl-gate"><b>' + NOTE.title + '.</b> ' + NOTE.text + '</p></div>';

    var q = function (s) { return root.querySelector(s); }, all = function (s) { return [].slice.call(root.querySelectorAll(s)); };
    var stepper = q('.prl-stepper'), fill = q('.prl-fill'), runner = q('.prl-runner');
    var steps = all('.prl-step'), items = all('.prl-item'), cards = all('.prl-card');
    var ticking = false;

    function place(el, p) { el.style.left = p[0] + 'px'; el.style.top = p[1] + 'px'; }

    // Puts the dots and paths in place: a column on desktop, a row on phones.
    function layout() {
      var row = small.matches, n = STEPS.length, w = stepper.clientWidth;
      var pts = STEPS.map(function (s, i) { return row ? [46 + i * (w - 92) / (n - 1), 42] : [40, 8 + i * 84]; });
      var a = pts[0], z = pts[n - 1], f = pts[LOOP.from], t = pts[LOOP.to], g = pts[GATE.after], h = pts[GATE.after + 1];
      var line = 'M' + a + 'L' + z;
      var curve = function (d) { // d: gap left at each dot
        return row ? 'M' + [f[0], f[1] - d] + 'C' + [f[0], f[1] - 36, t[0], t[1] - 36] + ' ' + [t[0], t[1] - d]
          : 'M' + [f[0] - d, f[1]] + 'C' + [f[0] - 50, f[1], t[0] - 50, t[1]] + ' ' + [t[0] - d, t[1]];
      };
      q('.prl-line').setAttribute('d', line);
      fill.setAttribute('d', line);
      q('.prl-loop').setAttribute('d', curve(11));
      q('.prl-arrow').setAttribute('d', row
        ? 'M' + [t[0] - 4, t[1] - 15] + 'L' + [t[0], t[1] - 10] + 'L' + [t[0] + 4, t[1] - 15]
        : 'M' + [t[0] - 15, t[1] - 4] + 'L' + [t[0] - 10, t[1]] + 'L' + [t[0] - 15, t[1] + 4]);
      runner.style.offsetPath = 'path("' + curve(0) + 'L' + f + '")'; // back along the curve, forward along the line
      steps.forEach(function (el, i) { place(el, pts[i]); });
      place(q('.prl-gate-dot'), [(g[0] + h[0]) / 2, (g[1] + h[1]) / 2]);
      place(q('.prl-loop-text'), row ? [t[0] - 14, 20] : [f[0] + 24, f[1] + 18]);
      update();
    }

    function update() {
      ticking = false;
      var focus = window.innerHeight * 0.55, last = STEPS.length - 1;
      var mid = cards.map(function (c) { var r = c.getBoundingClientRect(); return r.top + r.height / 2; });
      var p = focus <= mid[0] ? 0 : last;
      for (var i = 0; i < last; i++) if (focus > mid[i] && focus <= mid[i + 1]) p = i + (focus - mid[i]) / (mid[i + 1] - mid[i]);
      fill.style.strokeDashoffset = 1 - p / last;
      var now = Math.round(p);
      steps.forEach(function (el, i) { el.classList.toggle('is-done', p >= i - 0.02); el.classList.toggle('is-now', i === now); });
      items.forEach(function (el, i) { el.classList.toggle('is-now', i === now); });
      root.classList.toggle('is-past-gate', p >= GATE.after + 0.5);
      root.classList.toggle('is-looping', p >= LOOP.from - 0.15);
    }
    function queue() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }

    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', layout);
    if (window.ResizeObserver) new ResizeObserver(layout).observe(root);

    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -12% 0px' });
    items.forEach(function (el) { io.observe(el); });

    return { el: root, layout: layout };
  }

  var widget = null;
  function mount() {
    var host = document.querySelector('[data-framer-name="Week plan"]');
    if (!host) return;
    if (!widget) widget = create();
    if (widget.el.parentNode !== host) { host.appendChild(widget.el); widget.layout(); }
  }
  function start() {
    mount();
    var pending = false;
    new MutationObserver(function () {
      if (pending) return;
      pending = true;
      requestAnimationFrame(function () { pending = false; mount(); });
    }).observe(document.body, { childList: true, subtree: true });
  }
  // Wait for Framer to hydrate so React does not discard the injected node.
  if (document.readyState === 'complete') setTimeout(start, 300);
  else window.addEventListener('load', function () { setTimeout(start, 300); });
})();
