/* Makers Lab process timeline: vertical, scroll-linked progress line.
   (File name kept from the earlier carousel so page <script> tags still work.) */
(function () {
  'use strict';
  if (window.__mlProcess) return;
  window.__mlProcess = true;

  var PHASES = [
    { n: 1, title: 'Research audit', sub: 'What your data already answers',
      items: ['Gap report', 'Interview plan', 'Competitor teardown', 'Review mining'] },
    { n: 2, title: 'Insight and scope', sub: 'What users told us, and what to build first',
      items: ['Interview summaries', 'Top 5 problems with quotes', 'Rough user flows', 'First version scope'] },
    { gate: true, title: 'Go or pause', sub: 'We decide together if the idea is worth designing before design starts.' },
    { n: 3, title: 'Core design', sub: 'The structure and the system',
      items: ['Sitemap', 'Wireframes', 'Core design system', 'First key screens'] },
    { n: 4, title: 'Full design', sub: 'Every screen, ready to click through',
      items: ['All first version screens', 'Clickable prototype', 'Test plan'] },
    { n: 5, title: 'Test and hand off', sub: 'Proof it works, ready to build',
      items: ['Tests with 5 users', 'Revised design', 'Developer handoff', 'Pilot plan and deck slides'] }
  ];
  var NOTE = 'A review call ends every phase. The timeline depends on the size of your product.';

  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var CHECK = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#ff5b14" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';
  var FLAG = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 21V4M5 4h11l-2 4 2 4H5"/></svg>';

  function itemHTML(p) {
    var node = '<span class="mlp-node" aria-hidden="true">' + (p.gate ? FLAG : p.n) + '</span>';
    var head = '<span class="mlp-kicker">' + (p.gate ? 'Checkpoint' : 'Phase ' + p.n) + '</span>' +
      '<h3 class="mlp-title">' + esc(p.title) + '</h3><p class="mlp-sub">' + esc(p.sub) + '</p>';
    var body = p.gate
      ? '<div class="mlp-split"><div><strong>Go</strong>We move into design with a clear scope.</div>' +
        '<div><strong>Pause</strong>You keep the research and the scope.</div></div>'
      : '<ul class="mlp-list">' + p.items.map(function (it) { return '<li>' + CHECK + esc(it) + '</li>'; }).join('') + '</ul>';
    return '<li class="mlp-item' + (p.gate ? ' is-gate' : '') + '">' + node +
      '<div class="mlp-card">' + head + body + '</div></li>';
  }

  function create() {
    var root = document.createElement('div');
    root.className = 'mlp';
    root.id = 'ml-process';
    root.setAttribute('role', 'region');
    root.setAttribute('aria-label', 'How we work, phase by phase');
    root.innerHTML =
      '<ol class="mlp-steps"><span class="mlp-line" aria-hidden="true"><span class="mlp-line-fill"></span></span>' +
      PHASES.map(itemHTML).join('') + '</ol>' +
      '<p class="mlp-note">' + esc(NOTE) + '</p>';

    var list = root.querySelector('.mlp-steps');
    var fill = root.querySelector('.mlp-line-fill');
    var items = [].slice.call(root.querySelectorAll('.mlp-item'));
    var nodes = items.map(function (it) { return it.querySelector('.mlp-node'); });
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var ticking = false;

    root.classList.add('mlp-js');
    if (reduce) root.classList.add('mlp-static');

    function update() {
      ticking = false;
      var lr = list.getBoundingClientRect();
      var first = nodes[0].getBoundingClientRect();
      var last = nodes[nodes.length - 1].getBoundingClientRect();
      var y0 = first.top + first.height / 2 - lr.top;            // line start, relative to list
      var y1 = last.top + last.height / 2 - lr.top;              // line end
      list.style.setProperty('--mlp-y0', y0 + 'px');
      list.style.setProperty('--mlp-y1', (lr.height - y1) + 'px');
      var reach = window.innerHeight * 0.55 - lr.top;            // how far down the list the reader has scrolled
      var h = clamp(reach - y0, 0, y1 - y0);
      fill.style.height = h + 'px';
      nodes.forEach(function (n, i) {
        var r = n.getBoundingClientRect();
        var c = r.top + r.height / 2 - lr.top;
        items[i].classList.toggle('is-done', reach >= c);
      });
    }
    function queue() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }

    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    if (window.ResizeObserver) new ResizeObserver(queue).observe(list);

    if ('IntersectionObserver' in window && !reduce) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
      }, { rootMargin: '0px 0px -12% 0px', threshold: 0.05 });
      items.forEach(function (it) { io.observe(it); });
    } else {
      items.forEach(function (it) { it.classList.add('is-in'); });
    }

    return { el: root, update: update };
  }

  var widget = null;
  function findHost() { return document.querySelector('[data-framer-name="Week plan"]'); }
  function mount() {
    var host = findHost();
    if (!host) return;
    if (!widget) widget = create();
    if (widget.el.parentNode !== host) {
      host.classList.add('mlp-host');
      host.appendChild(widget.el);
      widget.update();
    } else if (!host.classList.contains('mlp-host')) {
      host.classList.add('mlp-host');
    }
  }

  function start() {
    mount();
    // Framer/React may re-render the block; put the widget back if it gets removed.
    var pending = false;
    new MutationObserver(function () {
      if (pending) return;
      pending = true;
      requestAnimationFrame(function () {
        pending = false;
        var host = findHost();
        if (host && (!widget || widget.el.parentNode !== host || !host.classList.contains('mlp-host'))) mount();
      });
    }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  }

  // Wait for Framer to hydrate so React does not discard the injected node.
  if (document.readyState === 'complete') setTimeout(start, 300);
  else window.addEventListener('load', function () { setTimeout(start, 300); });
})();
