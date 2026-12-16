/* Eve exists only as a static page, not in the Framer CMS, so Framer's
   client-side router would show a 404. Force a full page load for Eve links.
   Framer listens on window in the capture phase, so this must do the same and
   load before Framer's scripts (keep it as a plain script in <head>).
   Remove this once Eve is in the project data. */
window.addEventListener("click", function (e) {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  var a = e.target.closest && e.target.closest("a[href]");
  if (!a || a.target === "_blank") return;
  // "./eve" resolves to /projects/zevian/eve when the page URL ends in a slash.
  var url = new URL(a.href, location.href);
  if (url.origin !== location.origin || !/^\/projects\/(?:[^/]+\/)?eve\/?$/.test(url.pathname)) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  location.assign("/projects/eve/");
}, true);
