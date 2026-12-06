// Research Direction cards: highlight Representation, then cycle the
// Verification <-> Self-improvement loop. Hovering a card pauses on it.
(function () {
  document.querySelectorAll('.rd-flow').forEach(function (root) {
    var cards = Array.prototype.slice.call(root.querySelectorAll('.rd-card'));
    var pulses = Array.prototype.slice.call(root.querySelectorAll('.rd-pulse'));
    if (cards.length !== 3 || pulses.length !== 3) return;

    var HOLD = 2000;
    // stages[n] is the highlighted card; moves[n] is the pulse that carries
    // the highlight to stages[n + 1] (null: fade and restart at Representation).
    var stages = [0, 1, 2, 1, 2];
    var moves = [0, 1, 2, 1, null];
    var pos = 0, timer = null, paused = false;

    function show(k) {
      cards.forEach(function (c, j) { c.classList.toggle('on', j === k); });
    }

    function flow(k) {
      var p = pulses[k];
      p.classList.remove('go');
      void p.getBoundingClientRect();
      p.style.setProperty('--dur', k === 2 ? '1.2s' : '.7s');
      p.classList.add('go');
    }

    function step() {
      if (paused) return;
      var k = moves[pos];
      var next = (pos + 1) % stages.length;
      show(-1);
      if (k === null) {
        timer = setTimeout(function () {
          pos = next; show(stages[pos]); timer = setTimeout(step, HOLD);
        }, 500);
        return;
      }
      flow(k);
      timer = setTimeout(function () {
        pulses[k].classList.remove('go');
        pos = next; show(stages[pos]); timer = setTimeout(step, HOLD);
      }, k === 2 ? 1200 : 700);
    }

    cards.forEach(function (c, j) {
      c.addEventListener('mouseenter', function () {
        paused = true;
        clearTimeout(timer);
        pulses.forEach(function (p) { p.classList.remove('go'); });
        pos = stages.indexOf(j);
        show(j);
      });
      c.addEventListener('mouseleave', function () {
        paused = false;
        timer = setTimeout(step, 1200);
      });
    });

    show(0);
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      timer = setTimeout(step, HOLD);
    }
  });
})();
