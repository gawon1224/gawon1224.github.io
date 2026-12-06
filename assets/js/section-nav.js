// Builds the sidebar's section list from the page's <h2 id> headings and
// highlights the section currently being read.
(function () {
  var nav = document.querySelector('header .toc');
  var heads = Array.prototype.slice.call(document.querySelectorAll('section h2[id]'));
  if (!nav || heads.length < 2) return;

  var links = heads.map(function (h) {
    var a = document.createElement('a');
    a.href = '#' + h.id;
    a.textContent = h.textContent;
    nav.appendChild(a);
    return a;
  });
  nav.hidden = false;

  // Near the end of the page the last sections cannot scroll up to the top,
  // so a clicked section stays highlighted until the reader scrolls again.
  var pinned = null;
  links.forEach(function (a, i) {
    a.addEventListener('click', function () { pinned = i; update(); });
  });
  ['wheel', 'touchstart', 'keydown'].forEach(function (type) {
    window.addEventListener(type, function () { pinned = null; }, { passive: true });
  });

  function update() {
    // The current section is the last heading that has reached the top
    // part of the viewport; at the very bottom of the page it is the last one.
    var line = 120;
    var current = 0;
    heads.forEach(function (h, i) {
      if (h.getBoundingClientRect().top <= line) current = i;
    });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
      current = heads.length - 1;
    }
    if (pinned !== null) current = pinned;
    links.forEach(function (a, i) {
      var on = i === current;
      a.classList.toggle('on', on);
      if (on) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
  }

  var queued = false;
  window.addEventListener('scroll', function () {
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () { queued = false; update(); });
  }, { passive: true });
  window.addEventListener('resize', update);
  update();
})();
