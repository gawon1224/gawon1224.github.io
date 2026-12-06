/* DPC teaser (scene "dpc"): why the world model must be stochastic.
   The hidden-bar clip from the DPC project page, redrawn in the site's style: a square and a disk move in a box, and
   a gray panel hides whether a reflecting bar stands behind it. Every rollout shares the same 8 observed frames.
   DPC denoises the future from fresh noise, so each sample commits to one future (the square bounces back or passes
   through); a deterministic predictor regresses to their average and the square stalls behind the panel.
   Click to draw another sample. Registered on window.PubAnim from assets/js/pub-anim.js. */
(function (A) {
  'use strict';

  var C = A.C, MONO = A.MONO;
  var clamp = A.clamp, lerp = A.lerp, span = A.span;
  var text = A.text, rrect = A.rrect, dot = A.dot, cycle = A.cycle;

  // Shared with the ACID and CompACT scenes.
  var WALL = '#eef0f4', PANEL = '#9aa1ad', BLUE = '#3f6fb0';

  /* ---------- trajectories in a 128 x 128 box (from the DPC project page); frames 0-7 are observed ---------- */

  var SQ = [[116, 31], [112, 29], [108, 27], [104, 26], [100, 24], [96, 22], [92, 21], [89, 19], [85, 17], [81, 16], [77, 14]];
  var DISK = [[82, 84], [82, 89], [83, 94], [83, 99], [84, 104], [85, 109], [85, 114], [86, 117], [86, 112], [87, 107], [87, 102],
    [88, 97], [88, 92], [89, 87], [90, 82], [90, 77], [91, 72], [91, 67], [92, 62], [92, 57], [93, 52], [93, 47], [94, 42], [95, 37]];
  var PASS = SQ.concat([[73, 12], [69, 11], [65, 11], [61, 13], [57, 14], [54, 16], [50, 18], [46, 19], [42, 21], [38, 23], [34, 24],
    [30, 26], [26, 28]]);
  var BACK = SQ.concat([[77, 12], [81, 11], [85, 11], [89, 13], [93, 14], [96, 16], [100, 18], [104, 19], [108, 21], [112, 23],
    [116, 24], [116, 26], [112, 28]]);
  var MEAN = BACK.map(function (p, i) { return [(p[0] + PASS[i][0]) / 2, (p[1] + PASS[i][1]) / 2]; });
  var N = 24, CTX = 8;

  var BOX = 72, BY = 16, S = BOX / 128;
  var BOXES = [6, 84, 162];                       // observed, DPC sample, deterministic

  // Timing (s): observed frames, a denoising pause at the first future frame, the future, then a hold.
  var FPS = 6, T_OBS = CTX / FPS, T_DEN = 0.9, T_FUT = (N - 1 - CTX) / FPS, HOLD = 1.8;
  var T = T_OBS + T_DEN + T_FUT + HOLD;

  function at(seq, f) {
    var i = Math.min(N - 1, Math.floor(f)), j = Math.min(N - 1, i + 1), u = f - i;
    return [lerp(seq[i][0], seq[j][0], u), lerp(seq[i][1], seq[j][1], u)];
  }

  /* ---------- one box of the clip ---------- */

  function scene(g, x0, seq, f, o) {
    o = o || {};
    g.save();
    rrect(g, x0, BY, BOX, BOX, 3);
    g.fillStyle = WALL; g.fill();
    rrect(g, x0, BY, BOX, BOX, 3); g.clip();
    g.globalAlpha = o.alpha == null ? 1 : o.alpha;

    // Trail of the square over the future frames.
    if (o.trail && f > CTX) {
      g.save();
      g.strokeStyle = o.trailColor || C.accent; g.lineWidth = 0.9; g.setLineDash([1.5, 1.6]);
      g.beginPath();
      var p = at(seq, CTX - 1);
      g.moveTo(x0 + p[0] * S, BY + p[1] * S);
      for (var k = CTX; k <= f; k += 0.5) { p = at(seq, k); g.lineTo(x0 + p[0] * S, BY + p[1] * S); }
      g.stroke();
      g.restore();
    }

    var q = at(seq, f), h = 10 * S;
    if (!o.blur) { g.fillStyle = C.accent; g.fillRect(x0 + q[0] * S - h, BY + q[1] * S - h, 2 * h, 2 * h); }
    var d = at(DISK, f);
    dot(g, x0 + d[0] * S, BY + d[1] * S, 10 * S, BLUE);

    // The panel, and (once a sample has committed to it) the bar it hides.
    g.fillStyle = PANEL; g.fillRect(x0 + 42 * S, BY, 44 * S, BOX);
    if (o.blur) {
      // A regression to the mean: a soft, washed-out square, drawn over the panel so it can be seen stalling there.
      g.save();
      g.globalAlpha *= 0.55;
      g.shadowColor = C.accent; g.shadowBlur = 5 * (o.k || 2);
      g.fillStyle = C.accent; g.fillRect(x0 + q[0] * S - h, BY + q[1] * S - h, 2 * h, 2 * h);
      g.restore();
      g.strokeStyle = C.accent; g.lineWidth = 0.8; g.setLineDash([1.5, 1.5]);
      g.strokeRect(x0 + q[0] * S - h - 1.5, BY + q[1] * S - h - 1.5, 2 * h + 3, 2 * h + 3);
      g.setLineDash([]);
    }
    if (o.bar) {
      g.strokeStyle = '#ffffff'; g.lineWidth = 1.2; g.setLineDash([3, 2.5]);
      g.beginPath(); g.moveTo(x0 + 65 * S, BY); g.lineTo(x0 + 65 * S, BY + BOX); g.stroke();
    }
    g.restore();
    rrect(g, x0, BY, BOX, BOX, 3);
    g.strokeStyle = o.edge || C.line; g.lineWidth = 1; g.stroke();
  }

  // Noise glyphs over the cells that are not yet denoised; 'clean' in [0, 1].
  var CELLS = 8;
  function noise(g, x0, s, clean, flick) {
    var c = BOX / CELLS;
    g.save();
    rrect(g, x0, BY, BOX, BOX, 3); g.clip();
    g.font = '500 7px ' + MONO;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    for (var r = 0; r < CELLS; r++) {
      for (var k = 0; k < CELLS; k++) {
        var n = r * CELLS + k;
        if (s.order[n] < clean) continue;
        g.fillStyle = '#ffffff';
        g.fillRect(x0 + k * c, BY + r * c, c + 0.5, c + 0.5);
        g.fillStyle = (n + flick) % 3 ? C.faint : C.muted;
        g.fillText(s.bits[(n * 7 + flick) % s.bits.length], x0 + (k + 0.5) * c, BY + (r + 0.5) * c + 0.5);
      }
    }
    g.restore();
  }

  function resample(s) {
    s.n = (s.n || 0) + 1;
    s.back = !s.back;
    var r = A.rng(7919 * s.n + 17);
    s.order = []; s.bits = [];
    for (var i = 0; i < CELLS * CELLS; i++) { s.order.push(r()); s.bits.push(r() < 0.5 ? '0' : '1'); }
  }

  A.scenes['dpc'] = {
    label: 'Why the world model must be stochastic. A square and a disk move in a box, and a gray panel hides whether ' +
      'a reflecting bar stands behind it. Every rollout shares the same eight observed frames. DPC denoises the future ' +
      'from fresh noise, so each sample commits to one future: the square bounces back off a hidden bar, or passes ' +
      'through. A deterministic predictor regresses to the average of the two, and its square stalls, blurred, behind ' +
      'the panel. Click to draw another sample.',
    init: function (s) { s.back = false; resample(s); },
    click: function (s, t) { resample(s); s.start = t; },
    draw: function (g, s, t) {
      var u = s.reduce ? T - 0.1 : cycle(s, t, T, function () { resample(s); });
      var f;                                       // clip frame
      if (u < T_OBS) f = u * FPS;
      else if (u < T_OBS + T_DEN) f = CTX - 0.001;
      else f = Math.min(N - 1, CTX + (u - T_OBS - T_DEN) * FPS);
      var future = u >= T_OBS + T_DEN;
      var clean = s.reduce ? 1 : span(u, T_OBS + 0.05, T_OBS + T_DEN - 0.1);
      var flick = s.reduce ? 0 : Math.floor(t * 10);
      var seq = s.back ? BACK : PASS;

      // Headers.
      text(g, 'observed', BOXES[0], 11, { size: 8, weight: 600 });
      text(g, 't ≤ 7', BOXES[0] + BOX, 11, { size: 7, color: C.muted, align: 'right' });
      text(g, 'DPC sample', BOXES[1], 11, { size: 8, weight: 600, color: C.accent });
      text(g, 'ε' + (s.n % 9 + 1), BOXES[1] + BOX, 11, { size: 7, color: C.accent, align: 'right' });
      text(g, 'deterministic', BOXES[2], 11, { size: 8, weight: 600 });

      // Observed: plays frames 0-7, then holds the last one.
      scene(g, BOXES[0], seq, Math.min(f, CTX - 1));

      // DPC: noise until the observation ends, then denoised into one committed future.
      scene(g, BOXES[1], seq, Math.max(f, CTX - 1), { trail: future, bar: s.back && future, edge: future ? C.accent : C.line });
      if (clean < 1) noise(g, BOXES[1], s, u < T_OBS ? 0 : clean, flick);

      // Deterministic: the mean of the futures.
      scene(g, BOXES[2], MEAN, Math.max(f, CTX - 1), {
        trail: future, trailColor: C.muted, blur: future, k: g.getTransform().a,
        alpha: u < T_OBS ? 0.4 : 1
      });

      // Timeline: 8 shared observed frames, then 16 predicted ones.
      var X0 = 6, DX = 228 / N;
      for (var i = 0; i < N; i++) {
        var past = i <= f + 0.001;
        g.fillStyle = !past ? C.line : i < CTX ? C.fg : C.accent;
        g.fillRect(X0 + i * DX + 0.8, 94, DX - 1.6, 4);
      }
      text(g, 'same past', X0, 107, { size: 7, color: C.muted });
      text(g, 'future', X0 + CTX * DX, 107, { size: 7, color: C.muted });

      // What each predictor did.
      if (future) {
        var a = span(u, T_OBS + T_DEN + 1.2, T_OBS + T_DEN + 1.6);
        text(g, s.back ? 'bounces back' : 'passes through', BOXES[1], 119, { size: 7.5, weight: 600, color: C.accent, alpha: a });
        text(g, 'stuck at mean', BOXES[2], 119, { size: 7.5, weight: 600, color: C.fg, alpha: a });
      } else if (u >= T_OBS) {
        text(g, 'denoising…', BOXES[1], 119, { size: 7.5, color: C.accent });
      } else {
        text(g, 'ε ~ N(0, I)', BOXES[1], 119, { size: 7.5, color: C.muted });
      }
      text(g, 'hidden bar?', BOXES[0], 119, { size: 7.5, color: C.muted });
      text(g, 'click: resample', 236, 131, { size: 7.5, color: C.muted, align: 'right' });
    }
  };
})(window.PubAnim);
