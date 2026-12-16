/* 月芽守夜 — original six-second paper-theatre score; no assets or UI dependencies. */
(() => {
  'use strict';
  const LENGTH = 6;
  const RELEASE = 0.032;
  const noop = () => {};
  const hz = n => 440 * 2 ** ((n - 69) / 12);
  const cache = new WeakMap();

  function random(seed) {
    return () => {
      seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5;
      return (seed >>> 0) / 2147483648 - 1;
    };
  }

  function materials(ctx) {
    if (cache.has(ctx)) return cache.get(ctx);
    const rate = ctx.sampleRate;
    const noise = ctx.createBuffer(1, Math.ceil(rate * 8), rate);
    const grain = random(182809);
    const samples = noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = grain();

    // Short asymmetric room: sparse wall reflections, then a dark diffuse field.
    const impulse = ctx.createBuffer(2, Math.ceil(1.18 * rate), rate);
    for (let ch = 0; ch < 2; ch++) {
      const rng = random(2491 + ch * 613);
      const data = impulse.getChannelData(ch);
      let dark = 0;
      for (let i = Math.floor((0.025 + ch * 0.007) * rate); i < data.length; i++) {
        const t = i / rate;
        dark += 0.22 * (rng() - dark);
        data[i] = dark * 0.068 * (1 - t / 1.18) ** 2 * Math.exp(-3.5 * t);
      }
      [0.037, 0.066, 0.109, 0.164].forEach((t, i) => {
        data[Math.floor((t + ch * (i % 2 ? -0.006 : 0.009)) * rate)] +=
          [0.27, -0.19, 0.14, 0.11][i];
      });
    }
    const built = {noise, impulse};
    cache.set(ctx, built);
    return built;
  }

  // D–F/F♯–A–E: the last note reaches beyond the triad, like a hand past a lantern.
  // Ink / indigo foundations (#151932, #464370); teal air (#58d8c8);
  // amber felt and cream-gold glass (#ffb760, #fff0bc).
  const SCORE = {
    opening: [
      {bass: 38, bed: [50, 57, 64, 65], motif: [62, 65, 69, 64], at: [0.24, 1.35, 2.38, 3.79], depth: 0.88},
      {bass: 34, bed: [53, 57, 60, 65], motif: [62, 65, 69, 76], at: [0.34, 0.91, 1.57, 2.78], depth: 0.87},
      {bass: 36, bed: [52, 55, 62, 69], motif: [62, 65, 69, 76], at: [0.19, 0.72, 1.91, 3.55], depth: 0.90}
    ],
    crossing: [
      {bass: 31, bed: [50, 55, 58, 65], motif: [62, 65, 69, 64], at: [0.32, 1.12, 2.62, 3.55], depth: 0.94},
      {bass: 41, bed: [53, 60, 64, 67], motif: [62, 65, 69, 76], at: [0.23, 0.78, 1.37, 3.31], depth: 0.96},
      {bass: 34, bed: [46, 53, 58, 64], motif: [50, 53, 57, 64], at: [0.30, 0.98, 1.66, 4.24], depth: 0.88}
    ],
    ending: [
      {bass: 43, bed: [50, 57, 59, 64], motif: [62, 65, 69, 76], at: [0.32, 0.94, 1.51, 2.85], depth: 0.96},
      {bass: 33, bed: [52, 57, 61, 66], motif: [62, 66, 69, 76], at: [0.13, 0.94, 1.61, 3.23], depth: 1.03},
      {bass: 38, bed: [54, 57, 61, 64], motif: [62, 66, 69, 76], at: [0.16, 0.63, 1.11, 1.84], depth: 1.09}
    ]
  };

  function valueAt(points, t) {
    for (let i = 1; i < points.length; i++) {
      if (t <= points[i][0]) {
        const [a, x] = points[i - 1], [b, y] = points[i];
        return x + (y - x) * Math.max(0, (t - a) / (b - a));
      }
    }
    return points[points.length - 1][1];
  }

  window.filmScore = function filmScore(ctx, key, index, startAt, offset = 0) {
    const shot = Object.hasOwn(SCORE, key) && Number.isInteger(index) && SCORE[key][index];
    if (!shot || !Number.isFinite(startAt) || !Number.isFinite(offset)) return noop;

    // Offset is scene time at startAt, even if the callback arrived late.
    const now = ctx.currentTime;
    const first = Math.max(startAt, now);
    const seek = Math.max(0, offset) + first - startAt;
    if (seek >= LENGTH - 1 / ctx.sampleRate) return noop;
    const time = t => first + (t - seek);
    const end = time(LENGTH);
    const {noise, impulse} = materials(ctx);
    const sources = [];
    const mix = ctx.createGain();
    const room = ctx.createConvolver();
    const wet = ctx.createGain();
    const master = ctx.createGain();
    room.normalize = false;
    room.buffer = impulse;
    wet.gain.value = 0.27;
    mix.connect(master);
    mix.connect(room).connect(wet).connect(master);
    master.connect(ctx.destination);

    const shape = [[0, 0], [0.085, 0.78], [4.92, 0.78], [5.61, 0.29], [LENGTH, 0]];
    function automate(param, points, from, to) {
      param.setValueAtTime(valueAt(points, from), time(from));
      for (const [t, v] of points) {
        if (t > from && t < to) param.linearRampToValueAtTime(v, time(t));
      }
      param.linearRampToValueAtTime(valueAt(points, to), time(to));
    }
    if (seek > 0) {
      // De-click a seek begun in the middle of a sounding note.
      const open = Math.min(LENGTH, seek + 0.018);
      master.gain.setValueAtTime(0, first);
      master.gain.linearRampToValueAtTime(valueAt(shape, open), time(open));
      if (open < LENGTH) automate(master.gain, shape, open, LENGTH);
    } else {
      automate(master.gain, shape, seek, LENGTH);
    }

    function voice(t, d, envelope, pan, makeSource) {
      const from = Math.max(t, seek), to = Math.min(t + d, LENGTH);
      if (to <= from) return;
      const amp = ctx.createGain();
      automate(amp.gain, envelope.map(([p, v]) => [t + p * d, v]), from, to);
      if (typeof ctx.createStereoPanner === 'function') {
        const stereo = ctx.createStereoPanner();
        stereo.pan.value = pan;
        amp.connect(stereo).connect(mix);
      } else {
        amp.connect(mix);
      }
      const start = makeSource(amp, from, to);
      const stopAt = time(to);
      sources.push([start, stopAt]);
      start.stop(stopAt);
    }

    function tone(t, d, f, level, pan, contour, opt = {}) {
      voice(t, d, contour.map(([p, v]) => [p, v * level]), pan, (amp, from, to) => {
        const osc = ctx.createOscillator();
        osc.type = opt.type || 'sine';
        osc.detune.value = opt.detune || 0;
        const glide = (opt.glide || [[0, 1], [1, 1]]).map(([p, ratio]) => [t + d * p, f * ratio]);
        automate(osc.frequency, glide, from, to);
        osc.connect(amp);
        osc.start(time(from));
        return osc;
      });
    }

    function texture(t, d, level, fromHz, toHz, pan, edge, variant = 0) {
      voice(t, d, edge.map(([p, v]) => [p, v * level]), pan, (amp, from, to) => {
        const src = ctx.createBufferSource();
        const filter = ctx.createBiquadFilter();
        const soften = ctx.createBiquadFilter();
        src.buffer = noise;
        filter.type = 'bandpass';
        filter.Q.value = 0.65;
        automate(filter.frequency, [[t, fromHz], [t + d * 0.32, fromHz * 0.68 + toHz * 0.32], [t + d, toHz]], from, to);
        soften.type = 'lowpass';
        soften.frequency.value = 4900;
        src.connect(filter).connect(soften).connect(amp);
        src.start(time(from), 0.09 + (variant * 0.381) % 2.1 + from - t);
        return src;
      });
    }

    const struck = [[0, 0], [0.024, 1], [0.11, 0.54], [0.37, 0.22], [0.73, 0.055], [1, 0]];
    const swell = [[0, 0], [0.14, 0.42], [0.37, 1], [0.67, 0.76], [0.90, 0.35], [1, 0]];
    const hush = [[0, 0], [0.11, 0.68], [0.29, 1], [0.62, 0.33], [1, 0]];

    function felt(t, n, a, p, d = 1.26) {
      const f = hz(n);
      tone(t, d, f, a, p, struck);
      tone(t, d * 0.58, f * 2.001, a * 0.23, p, struck);
      tone(t, d * 0.23, f * 3.01, a * 0.07, p, struck);
      tone(t + 0.009, d * 0.79, f, a * 0.14, p * 0.61, struck, {detune: -5});
    }

    function glass(t, n, a, p, d = 1.32) {
      const f = hz(n);
      tone(t, d, f, a, p, struck);
      tone(t, d * 0.66, f * 2.007, a * 0.27, p * 0.75, struck);
      tone(t, d * 0.31, f * 2.75, a * 0.115, p, struck);
      tone(t, d * 0.16, f * 4.12, a * 0.048, p, struck);
    }

    const sea = key !== 'opening';
    tone(0, 5.95, hz(shot.bass), 0.056 * shot.depth, 0, swell);
    tone(0.08, 5.82, hz(shot.bass + 12), 0.017, -0.12, swell, {type: 'triangle'});
    shot.bed.forEach((n, i) => {
      const t = 0.10 + i * 0.17;
      const a = [0.039, 0.031, 0.024, 0.019][i] * shot.depth;
      const p = [-0.48, 0.39, -0.22, 0.48][i];
      tone(t, 5.89 - t, hz(n), a, p, swell, {type: i === 0 ? 'triangle' : 'sine'});
      tone(t + 0.09, 5.89 - t - 0.09, hz(n), a * 0.39, -p, swell, {detune: i % 2 ? 5 : -6});
    });
    texture(0.03, 5.88, sea ? 0.054 : 0.025, sea ? 275 : 740, sea ? 700 : 410, -0.36, swell, index + (sea ? 3 : 0));
    texture(0.22, 5.63, sea ? 0.039 : 0.017, sea ? 950 : 510, sea ? 340 : 920, 0.42, swell, index + 6);

    shot.at.forEach((t, i) => {
      const strength = [0.073, 0.058, 0.075, 0.085][i] * shot.depth;
      felt(t, shot.motif[i], strength, [-0.25, 0.17, -0.09, 0.23][i], i === 3 ? 1.65 : 1.22);
      if (i === 3 && key !== 'crossing') glass(t + 0.032, shot.motif[i] + 12, strength * 0.22, -0.35, 1.42);
    });

    if (key === 'opening' && index === 0) {
      // Three soft descending wick breaths, exactly on the three extinctions.
      [1, 2, 3].forEach((t, i) => {
        const p = [0.55, 0, -0.58][i];
        texture(t, 0.43, 0.115 - i * 0.012, 1960 - i * 220, 310, p, hush, i + 10);
        tone(t, 0.49, hz([81, 76, 72][i]), 0.041, p, struck, {glide: [[0, 1], [0.35, 0.88], [1, 0.73]]});
      });
      felt(4.63, 57, 0.040, -0.16);
    } else if (key === 'opening' && index === 1) {
      // Two petals open from the same grown stem.
      texture(2, 0.83, 0.082, 420, 1920, 0.22, swell, 20);
      [[0, 77, 0.080], [0.10, 81, 0.057], [0.24, 84, 0.041], [0.42, 89, 0.026]].forEach(([dt, n, a], i) =>
        glass(2 + dt, n, a, [-0.30, 0.16, 0.42, -0.18][i], 1.65 - dt));
      felt(4.14, 60, 0.043, 0.14);
    } else if (key === 'opening') {
      // Parchment open at 1.5; points draw the constellation at 3.
      texture(1.50, 0.52, 0.122, 2450, 920, -0.29, hush, 24);
      texture(1.62, 0.38, 0.063, 2840, 1310, 0.37, hush, 25);
      felt(1.50, 72, 0.039, 0.19, 0.82);
      [74, 79, 81, 84, 88].forEach((n, i) =>
        glass(3 + [0, 0.12, 0.25, 0.43, 0.63][i], n, 0.062 - i * 0.006, -0.54 + i * 0.26));
    } else if (key === 'crossing' && index === 0) {
      // Damp paper changes hands; seal answers in a muted pair.
      texture(2.54, 0.38, 0.081, 1720, 710, 0.22, hush, 30);
      texture(2.90, 0.22, 0.072, 1000, 350, -0.20, hush, 31);
      felt(2.90, 58, 0.057, -0.15, 1.01);
      glass(3.12, 67, 0.032, -0.27, 0.91);
      felt(4.41, 55, 0.045, -0.15, 1.20);
    } else if (key === 'crossing' && index === 1) {
      // Quick folding edges give way to a wider, softer wake.
      [1.78, 2.11, 2.51].forEach((t, i) => texture(t, 0.22, 0.082, 2950 - 280 * i, 1090, -0.35 + i * 0.32, hush, 33 + i));
      texture(3.19, 1.77, 0.102, 850, 435, 0.33, swell, 36);
      texture(3.78, 1.20, 0.091, 1590, 550, 0.47, hush, 37);
      glass(2.41, 72, 0.050, -0.13);
      glass(3.79, 79, 0.038, 0.42);
      felt(4.41, 65, 0.043, -0.24);
    } else if (key === 'crossing') {
      // The tide creature breaks the surface at 3, an organic low call and foam.
      texture(2.65, 2.42, 0.163, 315, 770, -0.31, swell, 39);
      texture(3, 1.45, 0.147, 2010, 490, 0.38, hush, 40);
      const bend = [[0, 0.72], [0.28, 1.02], [0.46, 0.94], [1, 0.68]];
      tone(3, 1.71, 69, 0.117, -0.10, swell, {glide: bend});
      tone(3, 1.55, 138, 0.052, 0.12, swell, {glide: bend, type: 'triangle'});
      tone(3.04, 1.09, 211, 0.024, 0.35, swell, {glide: bend});
    } else if (index === 0) {
      // An ember catches rather than explodes; a bright harmonic slowly emerges.
      texture(1.95, 0.67, 0.095, 1380, 3030, -0.09, hush, 43);
      [2, 2.09, 2.23].forEach((t, i) => texture(t, 0.085, 0.056 - i * 0.008, 3680, 1170, -0.16 + i * 0.17, struck, 44 + i));
      glass(2, 74, 0.081, -0.19, 1.56);
      glass(2.12, 81, 0.047, 0.29, 1.48);
      felt(4.15, 59, 0.049, -0.17);
    } else if (index === 1) {
      // Lanterns travel from the near left across to the far right.
      [0.25, 1.10, 1.95, 2.80, 3.65, 4.50].forEach((t, i) => {
        const p = -0.65 + i * 0.25;
        glass(t, [69, 73, 76, 78, 81, 85][i], 0.092 - i * 0.007, p, 1.38 - i * 0.055);
        texture(t, 0.29, 0.047 - i * 0.003, 1900, 2750, p, hush, 49 + i);
      });
      felt(4.47, 57, 0.049, 0.04);
    } else {
      // Title appears over the settled D-major/add9 chord; leave room for the dark.
      texture(0.76, 1.01, 0.063, 860, 2340, 0.08, swell, 57);
      [[0.81, 74, -0.40], [0.89, 78, -0.12], [1.02, 81, 0.21], [1.18, 86, 0.48]].forEach(([t, n, p], i) =>
        glass(t, n, 0.070 - i * 0.009, p, 1.85));
      felt(2.90, 69, 0.059, -0.21, 1.85);
      felt(3.54, 62, 0.067, 0.08, 2.02);
      tone(3.48, 2.44, hz(62), 0.036, -0.17, swell);
      glass(3.75, 76, 0.042, 0.35, 1.45);
    }

    // A zero-signal sentinel follows the audio clock (including offline rendering).
    // Disconnect only after the gate has reached zero, never on a wall-clock timer.
    const lifetime = ctx.createOscillator();
    const mute = ctx.createGain();
    mute.gain.value = 0;
    lifetime.connect(mute).connect(master);
    lifetime.onended = () => { master.disconnect(); mix.disconnect(); room.disconnect(); wet.disconnect(); };
    lifetime.start(first);
    lifetime.stop(end);
    let stopped = false;
    return function stopFilmShot() {
      if (stopped || ctx.currentTime >= end || ctx.state === 'closed') return;
      stopped = true;
      const t = ctx.currentTime;
      if (t < first) {
        master.gain.cancelScheduledValues(t);
        master.gain.setValueAtTime(0, t);
        for (const [source] of sources) source.stop(t);
        lifetime.stop(t);
        return;
      }
      const finish = Math.min(t + RELEASE, end);
      if (typeof master.gain.cancelAndHoldAtTime === 'function') {
        master.gain.cancelAndHoldAtTime(t);
      } else {
        const inShot = seek + t - first;
        const open = Math.min(LENGTH, seek + 0.018);
        const gain = seek > 0 && inShot < open
          ? valueAt(shape, open) * (inShot - seek) / (open - seek)
          : valueAt(shape, inShot);
        master.gain.cancelScheduledValues(t);
        master.gain.setValueAtTime(gain, t);
      }
      master.gain.linearRampToValueAtTime(0, finish);
      // Never extend a note's scheduled stop; removing the output gate kills the wet tail too.
      for (const [source, stopAt] of sources) if (stopAt > finish) source.stop(finish);
      lifetime.stop(finish);
    };
  };
})();
