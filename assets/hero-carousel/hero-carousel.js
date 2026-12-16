/* Firstform hero: slow, draggable carousel of client work.
   To change a project, edit PROJECTS. To change the speed, edit SPEED. */
(function () {
  'use strict';
  if (window.__ffHeroCarousel) return;
  window.__ffHeroCarousel = true;

  var CDN = 'https://framerusercontent.com/images/';
  var PROJECTS = [
    { name: 'Purno', what: 'Point of sale for small shops', result: '$10K seed raised', href: '/projects/purno/',
      img: CDN + 'XoPKy0DO8U0zzhqRd3JUbCwgnmM.png?scale-down-to=1024', bg: '#c86be6' },
    { name: 'Orderific', what: 'Restaurant design system', result: '1 system, 6 products', href: '/projects/orderific/',
      img: '/assets/hero-minimal/orderific.jpg', bg: '#c8e6d4' },
    { name: 'Eve', what: 'Investor deck for electric scooters', result: '$100K raised', href: '/projects/eve/',
      img: '/assets/hero-minimal/eve-wide.jpg', bg: '#c9cbce' },
    { name: 'Jayga', what: 'Storage and billing platform', result: 'Shipped 2 months early', href: '/projects/jayga/',
      img: '/assets/hero-minimal/jayga-wide.jpg', bg: '#ebe7e1' },
    { name: 'Zevian', what: 'Customer research for a KPI tool', result: '12+ interviews', href: '/projects/zevian/',
      img: '/assets/hero-minimal/zevian.jpg', bg: '#ffe6da' }
  ];
  var SPEED = 28; // px per second

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  function setHTML(clone) {
    return '<ul class="hwc-set"' + (clone ? ' aria-hidden="true"' : '') + '>' + PROJECTS.map(function (p, i) {
      return '<li class="hwc-item" style="--i:' + (clone ? PROJECTS.length : i) + '">' +
        '<a class="hwc-card" draggable="false" href="' + p.href + '"' + (clone ? ' tabindex="-1"' : '') + '>' +
        '<span class="hwc-media" style="background:' + p.bg + '"><img src="' + p.img + '" alt="" draggable="false" decoding="async"></span>' +
        '<span class="hwc-caption"><span><span class="hwc-name">' + p.name + '</span><span class="hwc-what">' + p.what + '</span></span>' +
        '<span class="hwc-result">' + p.result + '</span></span></a></li>';
    }).join('') + '</ul>';
  }

  function create() {
    var root = document.createElement('div');
    root.className = 'hwc';
    root.setAttribute('role', 'region');
    root.setAttribute('aria-label', 'Client work');
    root.innerHTML = '<div class="hwc-track">' + setHTML(false) + (reduce.matches ? '' : setHTML(true)) + '</div>';
    if (reduce.matches) return root;

    var track = root.firstChild, set = track.firstChild;
    var x = null, speed = 0, last = 0, width = 0, frame = 0;
    var visible = false, hover = false, focused = false, drag = null, moved = false;

    function measure() {
      width = set.offsetWidth;
      // start with the first card inset, so the row reads from its beginning
      if (x === null && width) x = parseFloat(getComputedStyle(set).columnGap) || 0;
    }
    function tick(now) {
      frame = visible ? requestAnimationFrame(tick) : 0;
      var dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!width) { measure(); if (!width) return; }
      if (!drag) {
        var target = hover || focused ? 0 : -SPEED;
        speed += (target - speed) * (1 - Math.exp(-dt * 5)); // ease to a stop and back
        x += speed * dt;
      }
      // keep x in (-width, 0], apart from the small starting inset
      if (x <= -width) x += width;
      else if (x > 0 && (drag || speed > 0)) x -= width;
      track.style.transform = 'translate3d(' + x + 'px,0,0)';
    }

    new IntersectionObserver(function (es) {
      visible = es[es.length - 1].isIntersecting;
      if (visible) {
        root.classList.add('is-in');
        if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); }
      }
    }).observe(root);
    new ResizeObserver(measure).observe(set);

    root.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') hover = true; });
    root.addEventListener('pointerleave', function () { hover = false; });

    // Keyboard: stop, and bring the focused card into view.
    root.addEventListener('focusin', function (e) {
      if (!e.target.matches(':focus-visible')) return;
      focused = true;
      speed = 0;
      x = -e.target.parentNode.offsetLeft + (parseFloat(getComputedStyle(set).columnGap) || 0);
    });
    root.addEventListener('focusout', function () { focused = false; });

    track.addEventListener('pointerdown', function (e) {
      if (e.button) return;
      moved = false;
      drag = { id: e.pointerId, from: e.clientX, x: e.clientX, t: e.timeStamp };
      speed = 0;
    });
    window.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      if (!moved) {
        if (Math.abs(e.clientX - drag.from) < 6) return;
        moved = true;
        track.classList.add('is-dragging');
      }
      var dx = e.clientX - drag.x, dt = Math.max(e.timeStamp - drag.t, 1) / 1000;
      x += dx;
      speed = speed * 0.6 + (dx / dt) * 0.4;
      drag.x = e.clientX; drag.t = e.timeStamp;
    });
    function release(e) {
      if (!drag || e.pointerId !== drag.id) return;
      if (e.timeStamp - drag.t > 80) speed = 0; // held still before letting go
      speed = Math.max(-1500, Math.min(1500, speed));
      drag = null;
      track.classList.remove('is-dragging');
    }
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);
    track.addEventListener('click', function (e) {
      if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; }
    }, true);

    return root;
  }

  var widget = null;
  function mount() {
    var host = document.querySelector('[data-framer-name="Hero showcase"]');
    if (!host) return;
    if (!widget) widget = create();
    if (widget.parentNode !== host) host.appendChild(widget);
  }

  function start() {
    mount();
    // Framer/React may re-render the hero; put the carousel back if it gets removed.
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
