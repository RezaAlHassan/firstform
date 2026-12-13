/* Makers Lab process carousel.
 * Plain-JS port of the bencho Carousel engine: spring physics, momentum drag,
 * rubber-band edges, horizontal wheel, keyboard, autoplay with bar indicators.
 * Mounts into the Framer "Week plan" block after Framer hydrates, and remounts
 * if React ever replaces that block. */
(function () {
  'use strict';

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

  var STIFFNESS = 150, DAMPING = 24, AUTOPLAY_MS = 5000, GAP = 16;

  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var band = function (v, max) {
    if (v < 0) return -0.3 * (1 - Math.exp(v / 0.55));
    if (v > max) return max + 0.3 * (1 - Math.exp((max - v) / 0.55));
    return v;
  };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var CHECK = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#ff5b14" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';
  var LEFT = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>';
  var RIGHT = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18l6-6-6-6"/></svg>';
  var PAUSE = '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>';
  var PLAY = '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5v14l12-7z"/></svg>';

  function cardHTML(p, i, count) {
    var head = '<div class="mlp-head"><span class="mlp-pill">' + (p.gate ? 'Checkpoint' : 'Phase ' + p.n) +
      '</span><span class="mlp-count">' + String(i + 1).padStart(2, '0') + ' / ' + String(count).padStart(2, '0') + '</span></div>';
    var text = '<div><h3 class="mlp-title">' + esc(p.title) + '</h3><p class="mlp-sub">' + esc(p.sub) + '</p></div>';
    var body = p.gate
      ? '<div class="mlp-split"><div><strong>Go</strong>We move into design with a clear first version scope.</div>' +
        '<div><strong>Pause</strong>You keep the research, the top problems and the scope.</div></div>'
      : '<ul class="mlp-chips">' + p.items.map(function (it) { return '<li class="mlp-chip">' + CHECK + esc(it) + '</li>'; }).join('') + '</ul>';
    return '<div class="mlp-card' + (p.gate ? ' is-gate' : '') + '">' + head + text + body + '</div>';
  }

  function create() {
    var count = PHASES.length;
    var root = document.createElement('div');
    root.className = 'mlp';
    root.id = 'ml-process';
    root.tabIndex = 0;
    root.setAttribute('role', 'region');
    root.setAttribute('aria-roledescription', 'carousel');
    root.setAttribute('aria-label', 'How we work, phase by phase');

    root.innerHTML =
      '<div class="mlp-steps">' + PHASES.map(function (p, i) {
        return '<button type="button" class="mlp-step' + (p.gate ? ' is-gate' : '') + '" data-i="' + i + '" aria-label="Go to ' + esc(p.title) + '">' +
          '<span class="mlp-track"><span class="mlp-fill"></span></span>' +
          '<span class="mlp-label">' + (p.gate ? '' : '<b>' + p.n + '</b>') + esc(p.gate ? 'Go or pause' : p.title) + '</span></button>';
      }).join('') + '</div>' +
      '<div class="mlp-viewport" aria-live="off">' + PHASES.map(function (p, i) {
        return '<div class="mlp-slide" role="group" aria-roledescription="slide" aria-label="' + (i + 1) + ' of ' + count + '" data-i="' + i + '">' + cardHTML(p, i, count) + '</div>';
      }).join('') + '</div>' +
      '<div class="mlp-foot"><p class="mlp-note">' + esc(NOTE) + '</p><div class="mlp-ctrls">' +
      '<button type="button" class="mlp-arrow mlp-play" aria-label="Pause autoplay">' + PAUSE + '<span>Pause</span></button>' +
      '<button type="button" class="mlp-arrow" data-dir="-1" aria-label="Previous phase">' + LEFT + '</button>' +
      '<button type="button" class="mlp-arrow" data-dir="1" aria-label="Next phase">' + RIGHT + '</button></div></div>';

    var viewport = root.querySelector('.mlp-viewport');
    var slides = [].slice.call(root.querySelectorAll('.mlp-slide'));
    var steps = [].slice.call(root.querySelectorAll('.mlp-step'));
    var fills = steps.map(function (s) { return s.querySelector('.mlp-fill'); });
    var prevBtn = root.querySelector('[data-dir="-1"]');
    var nextBtn = root.querySelector('[data-dir="1"]');
    var playBtn = root.querySelector('.mlp-play');
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    var s = { width: 600, cardWidth: 560, span: 576, inset: 20 };
    var st = { p: 0, v: 0, target: 0, shown: 0, elapsed: 0, hovered: false, focused: false, visible: true,
      drag: null, wheeling: false, wheelTimer: 0, suppress: false, last: 0, playing: !reduce };
    var raf = 0;

    function layout() {
      var w = Math.max(1, Math.round(viewport.getBoundingClientRect().width || root.clientWidth || 600));
      var mobile = w < 640;
      var cardWidth = mobile ? w - 28 : Math.min(620, Math.round(w * 0.62));
      s.width = w; s.cardWidth = cardWidth; s.span = cardWidth + GAP;
      s.inset = mobile ? 0 : Math.round((w - cardWidth) / 2);
      if (mobile) s.inset = 0;
      // height = tallest card at this width
      var h = 0;
      slides.forEach(function (sl) {
        sl.style.width = cardWidth + 'px'; sl.style.left = s.inset + 'px'; sl.style.height = 'auto';
        h = Math.max(h, sl.offsetHeight);
      });
      slides.forEach(function (sl) { sl.style.height = h + 'px'; });
      viewport.style.height = h + 'px';
      apply();
    }

    function pose(i, p) {
      var offset = i - p, d = Math.abs(offset), near = Math.min(d, 1);
      var x = offset * s.span - Math.sign(offset) * near * s.cardWidth * 0.06;
      return {
        transform: 'translate3d(' + x + 'px,0,0) scale(' + (1 - 0.08 * near) + ')',
        opacity: 1 - 0.45 * near,
        visible: x > -(s.inset + s.cardWidth + 40) && x < s.width - s.inset + 40,
        layer: 10 - Math.min(9, Math.round(d * 2)),
        focus: 1 - near * near * (3 - 2 * near)
      };
    }

    function apply() {
      for (var i = 0; i < count; i++) {
        var o = pose(i, st.p), sl = slides[i];
        sl.style.transform = o.transform;
        sl.style.opacity = String(o.opacity);
        sl.style.visibility = o.visible ? 'visible' : 'hidden';
        sl.style.zIndex = String(o.layer);
        sl.style.setProperty('--mlp-focus', String(o.focus));
      }
      var prog = st.playing ? clamp(st.elapsed / AUTOPLAY_MS, 0, 1) : 1;
      for (var k = 0; k < count; k++) {
        fills[k].style.transform = 'scaleX(' + (k < st.shown ? 1 : k === st.shown ? prog : 0) + ')';
      }
    }

    function announce() {
      var idx = clamp(Math.round(st.target), 0, count - 1);
      if (idx === st.shown) return;
      st.shown = idx;
      slides.forEach(function (sl, i) { if (i === idx) sl.setAttribute('data-current', 'true'); else sl.removeAttribute('data-current'); });
      steps.forEach(function (b, i) { b.setAttribute('aria-current', i === idx ? 'true' : 'false'); });
      prevBtn.disabled = idx === 0;
      nextBtn.disabled = idx === count - 1;
    }

    function paused() {
      return !st.playing || st.hovered || st.focused || !!st.drag || st.wheeling || !st.visible || document.hidden;
    }

    function tick(now) {
      raf = 0;
      if (!root.isConnected) { st.last = 0; return; }
      var dt = st.last ? Math.min(0.05, (now - st.last) / 1000) : 1 / 60;
      st.last = now;
      var busy = false;
      if (!(st.drag && st.drag.moved) && !st.wheeling) {
        if (reduce) { st.p = st.target; st.v = 0; }
        else {
          var n = Math.ceil(dt * 240), h = dt / n;
          for (var k = 0; k < n; k++) {
            st.v += (STIFFNESS * (st.target - st.p) - DAMPING * st.v) * h;
            st.p += st.v * h;
          }
          if (Math.abs(st.target - st.p) < 0.0004 && Math.abs(st.v) < 0.004) { st.p = st.target; st.v = 0; }
          else busy = true;
        }
      }
      if (!paused()) {
        st.elapsed += dt * 1000;
        if (st.elapsed >= AUTOPLAY_MS) step(1, true);
        busy = true;
      }
      apply();
      if (busy) raf = requestAnimationFrame(tick); else st.last = 0;
    }
    function wake() { if (!raf) raf = requestAnimationFrame(tick); }

    function moveTo(t) { st.target = t; st.elapsed = 0; announce(); apply(); wake(); }
    function step(dir, auto) {
      var next = Math.round(st.target) + dir;
      if (auto && next > count - 1) next = 0;
      moveTo(clamp(next, 0, count - 1));
    }
    function goTo(i) { moveTo(clamp(Math.round(i), 0, count - 1)); }

    function setPlaying(on) {
      st.playing = on;
      playBtn.innerHTML = (on ? PAUSE : PLAY) + '<span>' + (on ? 'Pause' : 'Play') + '</span>';
      playBtn.setAttribute('aria-label', on ? 'Pause autoplay' : 'Start autoplay');
      st.elapsed = 0; apply(); wake();
    }

    // pointer drag with momentum
    viewport.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      st.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, p: st.p, from: 0, moved: false, samples: [] };
    });
    viewport.addEventListener('pointermove', function (e) {
      var d = st.drag;
      if (!d || e.pointerId !== d.id) return;
      if (!d.moved) {
        var dx = e.clientX - d.x, dy = e.clientY - d.y;
        if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
        if (Math.abs(dy) > Math.abs(dx)) { st.drag = null; return; }
        d.moved = true; d.x = e.clientX; d.p = st.p; d.from = Math.round(st.target);
        if (viewport.setPointerCapture) viewport.setPointerCapture(e.pointerId);
        viewport.setAttribute('data-dragging', 'true');
      }
      st.p = band(d.p - (e.clientX - d.x) / s.span, count - 1);
      st.v = 0;
      st.target = Math.round(clamp(st.p, 0, count - 1));
      d.samples.push([e.timeStamp, e.clientX]);
      if (d.samples.length > 8) d.samples.shift();
      announce(); apply();
    });
    function up(e) {
      var d = st.drag;
      if (!d || e.pointerId !== d.id) return;
      st.drag = null;
      viewport.removeAttribute('data-dragging');
      if (!d.moved) { wake(); return; }
      st.suppress = true;
      setTimeout(function () { st.suppress = false; }, 0);
      var sample = d.samples.find(function (x) { return e.timeStamp - x[0] < 90; }) || [e.timeStamp, e.clientX];
      var el = Math.max(16, e.timeStamp - sample[0]);
      var vel = clamp(((sample[1] - e.clientX) / el) * (1000 / s.span), -12, 12);
      var travelled = st.p - d.from;
      var t = Math.round(st.p + vel * 0.2);
      if (t === d.from) {
        if (Math.abs(vel) > 0.8) t += Math.sign(vel);
        else if (Math.abs(travelled) > 0.18) t += Math.sign(travelled);
      }
      t = clamp(t, 0, count - 1);
      st.v = st.p >= 0 && st.p <= count - 1 ? vel : 0;
      moveTo(t);
    }
    viewport.addEventListener('pointerup', up);
    viewport.addEventListener('pointercancel', up);
    viewport.addEventListener('click', function (e) {
      if (st.suppress) { e.preventDefault(); e.stopPropagation(); st.suppress = false; return; }
      var sl = e.target.closest('.mlp-slide');
      if (sl && +sl.dataset.i !== st.shown) goTo(+sl.dataset.i);
    }, true);

    // horizontal trackpad scroll
    viewport.addEventListener('wheel', function (e) {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      st.p = clamp(st.p + e.deltaX / s.span, -0.15, count - 0.85);
      st.v = 0; st.wheeling = true;
      st.target = Math.round(clamp(st.p, 0, count - 1));
      announce(); apply();
      clearTimeout(st.wheelTimer);
      st.wheelTimer = setTimeout(function () { st.wheeling = false; moveTo(Math.round(clamp(st.p, 0, count - 1))); }, 120);
    }, { passive: false });

    root.addEventListener('keydown', function (e) {
      var map = { ArrowRight: function () { step(1); }, ArrowLeft: function () { step(-1); },
        Home: function () { goTo(0); }, End: function () { goTo(count - 1); } };
      if (!map[e.key]) return;
      e.preventDefault(); map[e.key]();
    });
    root.addEventListener('mouseenter', function () { st.hovered = true; });
    root.addEventListener('mouseleave', function () { st.hovered = false; wake(); });
    root.addEventListener('focusin', function () {
      try { st.focused = root.matches(':focus-visible') || !!root.querySelector(':focus-visible'); } catch (_) { st.focused = false; }
    });
    root.addEventListener('focusout', function (e) { if (!root.contains(e.relatedTarget)) { st.focused = false; wake(); } });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) { st.last = 0; wake(); } });

    steps.forEach(function (b) { b.addEventListener('click', function () { goTo(+b.dataset.i); }); });
    prevBtn.addEventListener('click', function () { step(-1); });
    nextBtn.addEventListener('click', function () { step(1); });
    playBtn.addEventListener('click', function () { setPlaying(!st.playing); });

    if ('ResizeObserver' in window) new ResizeObserver(function () { layout(); }).observe(root);
    else window.addEventListener('resize', layout);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) {
        st.visible = en.some(function (x) { return x.isIntersecting; });
        if (st.visible) wake();
      }).observe(root);
    }

    st.shown = -1; announce();
    if (!st.playing) setPlaying(false);
    return { el: root, layout: layout, wake: function () { st.last = 0; wake(); } };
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
      widget.layout();
      widget.wake();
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
