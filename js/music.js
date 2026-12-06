// Background music: a small chiptune player built on the Web Audio API. No audio files.
// Classic script: exposes window.Music.
//
// A 16-bar loop in A minor / dorian-ish chords, about 96 BPM: soft square arpeggios over a triangle bass,
// with a quiet triangle melody in the second and fourth phrase. Notes are scheduled slightly ahead of time
// on the AudioContext clock (lookahead scheduler), so the timer jitter of setInterval does not matter.
//
//   Music.start('game' | 'home')   begin (call from a key press or click: browsers block audio before that)
//   Music.stop()                   fade out and stop (game over)
//   Music.pause() / resume()       freeze and continue the clock (game pause)
//   Music.duck(true | false)       lower the volume a little (Ship It)
//   Music.setMuted(bool)           silence without stopping the clock
(function () {
  'use strict';

  const MASTER = 0.12;
  const DUCKED = 0.5;                         // volume factor while ducked
  const LOOKAHEAD = 0.25, TICK_MS = 50;       // schedule 250 ms ahead, check every 50 ms
  const BARS = 16, STEPS = 8;                 // eighth notes per bar

  // bass note and four upper chord tones (MIDI numbers)
  const CHORDS = {
    Am: { b: 45, n: [57, 60, 64, 69] },
    F:  { b: 41, n: [57, 60, 65, 69] },
    C:  { b: 48, n: [55, 60, 64, 67] },
    G:  { b: 43, n: [55, 59, 62, 67] },
    Dm: { b: 50, n: [57, 62, 65, 69] },
    Em: { b: 40, n: [55, 59, 64, 67] },
  };
  const PROGRESSION = ['Am', 'F', 'C', 'G',  'Am', 'F', 'Dm', 'Em',  'Dm', 'G', 'C', 'Am',  'F', 'Em', 'Dm', 'Am'];
  const ARP = [[0, 1, 2, 3, 2, 1, 2, 1], [0, 2, 1, 3, 1, 2, 3, 2]];
  const VARIANTS = { game: { bpm: 96, bass: true, melody: true }, home: { bpm: 84, bass: false, melody: false } };

  const hz = m => 440 * Math.pow(2, (m - 69) / 12);

  let ctx = null, master = null, timer = null;
  let running = false, paused = false, ducked = false, muted = false;
  let variant = VARIANTS.game, step = 0, nextTime = 0;
  try { muted = localStorage.getItem('jd-mute') === '1'; } catch (e) { /* ignore */ }

  const level = () => (muted ? 0 : MASTER * (ducked ? DUCKED : 1));
  function applyLevel(fast) {
    if (!ctx) return;
    master.gain.setTargetAtTime(level(), ctx.currentTime, fast ? 0.02 : 0.15);
  }

  function note(freq, type, t, dur, vol) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + dur + 0.05);
  }

  function scheduleStep(s, t) {
    const sd = 60 / variant.bpm / 2;                          // one eighth note
    const bar = Math.floor(s / STEPS), i = s % STEPS;
    const ch = CHORDS[PROGRESSION[bar]];
    const pattern = ARP[bar % 2];
    if (variant.bass) {
      if (i === 0) note(hz(ch.b), 'triangle', t, sd * 4, 0.9);
      if (i === 4) note(hz(ch.b + 7), 'triangle', t, sd * 4, 0.6);
    } else if (i === 0) {
      note(hz(ch.b), 'triangle', t, sd * 8, 0.6);               // one long soft bass note per bar
    }
    if (variant.bass || i % 2 === 0) note(hz(ch.n[pattern[i]]), 'square', t, sd * 1.7, variant.bass ? 0.2 : 0.14);
    if (variant.melody && (bar % 8) >= 4) {
      if (i === 0) note(hz(ch.n[3]), 'triangle', t, sd * 3, 0.5);
      if (i === 4) note(hz(ch.n[1] + 12), 'triangle', t, sd * 3, 0.45);
      if (i === 6 && bar % 4 === 3) note(hz(ch.n[2] + 12), 'triangle', t, sd * 2, 0.4);
    }
  }

  function tick() {
    if (!running || !ctx) return;
    const sd = 60 / variant.bpm / 2;
    while (nextTime < ctx.currentTime + LOOKAHEAD) {
      scheduleStep(step, nextTime);
      step = (step + 1) % (BARS * STEPS);                      // wraps without a gap: the loop is seamless
      nextTime += sd;
    }
  }

  function start(v) {
    if (running) return;
    try {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = 0;
        master.connect(ctx.destination);
      }
      if (ctx.state === 'suspended' && !paused) ctx.resume();
      variant = VARIANTS[v] || VARIANTS.game;
      ducked = false;
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setValueAtTime(level(), ctx.currentTime);
      step = 0;
      nextTime = ctx.currentTime + 0.1;
      running = true;
      timer = setInterval(tick, TICK_MS);
      tick();
    } catch (e) { running = false; }
  }

  function stop() {
    if (!running) return;
    running = false;
    clearInterval(timer); timer = null;
    if (ctx) master.gain.setTargetAtTime(0, ctx.currentTime, 0.12);
  }

  function pause() {
    if (!ctx || !running || paused) return;
    paused = true;
    try { ctx.suspend(); } catch (e) { /* ignore */ }
  }
  function resume() {
    if (!ctx || !paused) return;
    paused = false;
    try { ctx.resume(); } catch (e) { /* ignore */ }
  }
  function duck(on) {
    if (ducked === !!on) return;
    ducked = !!on;
    applyLevel(false);
  }
  function setMuted(m) { muted = !!m; applyLevel(true); }

  window.Music = { start, stop, pause, resume, duck, setMuted, get running() { return running; } };
})();
