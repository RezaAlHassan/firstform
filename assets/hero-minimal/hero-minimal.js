/* Firstform homepage hero: one image per project around the headline (desktop).
   Edit PROJECTS for the text, ITEMS for the images and where they sit. */
(function () {
  'use strict';
  if (window.__ffHeroMinimal) return;
  window.__ffHeroMinimal = true;

  var CDN = 'https://framerusercontent.com/images/', Q = '?scale-down-to=1024', IMG = '/assets/hero-minimal/';

  var PROJECTS = {
    purno: { name: 'Purno', what: 'Point of sale for small shops', result: '$10K seed raised' },
    orderific: { name: 'Orderific', what: 'Restaurant design system', result: '1 system, 6 products' },
    eve: { name: 'Eve', what: 'Investor deck for electric scooters', result: '$100K raised' },
    jayga: { name: 'Jayga', what: 'Storage and billing platform', result: 'Shipped 2 months early' },
    zevian: { name: 'Zevian', what: 'Customer research for a KPI tool', result: '12+ interviews' }
  };
  // w: width at rest. ratio: image shape. at: which corner is pinned (the card grows away from it).
  // 50% is the middle of the page and --hmn-u is one design pixel, so images keep their distance from the headline.
  // edge: runs off the right screen edge on windows under 1600px, and slides back in when opened (--hmn-edge in the CSS).
  // depth: how far it drifts with the mouse.
  var ITEMS = [
    { p: 'purno', img: CDN + 'XoPKy0DO8U0zzhqRd3JUbCwgnmM.png' + Q, w: 270, ratio: '10/7', at: 'left:calc(50% - 250px - 405 * var(--hmn-u));top:max(17%, 130px)', depth: 1 },
    { p: 'eve', img: IMG + 'eve.jpg', w: 230, ratio: '4/5', at: 'right:var(--hmn-edge);top:max(15%, 124px)', edge: 1, depth: 1.3 },
    { p: 'jayga', img: IMG + 'jayga.jpg', w: 180, ratio: '4/5', at: 'left:calc(50% - 250px - 250 * var(--hmn-u));bottom:9%', depth: 0.7 },
    { p: 'zevian', img: IMG + 'zevian.jpg', w: 150, ratio: '4/3', at: 'left:calc(50% + 250px + 40 * var(--hmn-u));top:max(25%, 170px)', depth: 0.5 },
    { p: 'orderific', img: IMG + 'orderific.jpg', w: 250, ratio: '4/3', at: 'left:calc(50% + 250px + 85 * var(--hmn-u));bottom:8%', depth: 0.9 }
  ];
  var DRIFT = 7; // px at depth 1

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function create() {
    var root = document.createElement('ul');
    root.className = 'hmn is-entering';
    root.setAttribute('aria-label', 'Client work');
    root.innerHTML = ITEMS.map(function (it, i) {
      var p = PROJECTS[it.p];
      return '<li class="hmn-item" style="' + it.at + (it.edge ? ';--peek:var(--hmn-peek)' : '') + '">' +
        '<a class="hmn-card" draggable="false" href="/projects/' + it.p + '/" style="--w:' + it.w + ';--i:' + i + '">' +
        '<span class="hmn-media" style="aspect-ratio:' + it.ratio + '"><img src="' + it.img + '" alt="" draggable="false"></span>' +
        '<span class="hmn-cap">' + p.name + '</span>' +
        '<span class="hmn-more"><span><span class="hmn-result">' + p.result + '</span><span class="hmn-what">' + p.what + '</span></span></span></a></li>';
    }).join('');

    var items = [].slice.call(root.children), open = null;
    function setOpen(el) {
      if (open === el) return;
      if (open) open.classList.remove('is-open');
      open = el;
      if (el) el.classList.add('is-open');
      root.classList.toggle('has-open', !!el);
    }
    items.forEach(function (el) {
      var card = el.firstChild;
      card.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') setOpen(el); });
      card.addEventListener('pointerleave', function () { if (open === el) setOpen(null); });
      card.addEventListener('focus', function () { if (card.matches(':focus-visible')) setOpen(el); });
      card.addEventListener('blur', function () { if (open === el) setOpen(null); });
    });

    if (!reduce) {
      var tx = 0, ty = 0, x = 0, y = 0, frame = 0;
      var tick = function () {
        x += (tx - x) * 0.06; y += (ty - y) * 0.06;
        items.forEach(function (el, i) {
          var d = ITEMS[i].depth * DRIFT;
          el.style.transform = 'translate3d(' + (-x * d).toFixed(2) + 'px,' + (-y * d).toFixed(2) + 'px,0)';
        });
        frame = Math.abs(tx - x) + Math.abs(ty - y) > 0.002 ? requestAnimationFrame(tick) : 0;
      };
      window.addEventListener('pointermove', function (e) {
        if (e.pointerType !== 'mouse' || open || !root.isConnected) return; // hold still while a card is open
        tx = e.clientX / window.innerWidth * 2 - 1;
        ty = e.clientY / window.innerHeight * 2 - 1;
        if (!frame) frame = requestAnimationFrame(tick);
      }, { passive: true });
    }

    requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.add('is-in'); }); });
    setTimeout(function () { root.classList.remove('is-entering'); }, 1500);
    return root;
  }

  var widget = null;
  function mount() {
    var host = document.querySelector('[data-framer-name="Hero section"]');
    var on = !!host && !!host.querySelector('[data-framer-name="Hero showcase"]'); // the homepage hero, not a project page's
    document.documentElement.classList.toggle('hmn-on', on);
    if (!on) { if (widget && widget.parentNode) widget.remove(); return; }
    if (!widget) widget = create();
    if (widget.parentNode !== host) host.appendChild(widget);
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
