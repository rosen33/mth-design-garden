// Claude: procedural soundscape for 木间, synthesised with the Web Audio API (no audio files).
// Ambience: birdsong only. Interface sounds are clean tones only (no noise).
// Interface: soft wooden taps, paper page turns, camera whooshes, metal clinks for tools, a small chime.
// Audio can only start after a user gesture, so the engine waits for the first pointer/key press.

const STORE = 'mujian-sound';
let ctx = null, master, ambBus, sfxBus, reverbSend, started = false;
let enabled = localStorage.getItem(STORE) !== 'off';
let area = 'desk';
const layers = {};
const listeners = new Set();

// Relative level of each ambience layer per scene.
const MIX = {
  desk:   { birds: .55 },
  gate:   { birds: .7 },
  garden: { birds: 1 }
};

const rand = (a, b) => a + Math.random() * (b - a);
const now = () => ctx.currentTime;

function makeImpulse(seconds = 2.2, decay = 3) {
  const len = ctx.sampleRate * seconds, buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
  }
  return buf;
}

function chain(...nodes) { for (let i = 0; i < nodes.length - 1; i++) nodes[i].connect(nodes[i + 1]); return nodes[nodes.length - 1]; }

function panner(x) { const p = ctx.createStereoPanner(); p.pan.value = x; return p; }

function setup() {
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 3;
  master = ctx.createGain(); master.gain.value = 0;
  chain(master, comp, ctx.destination);
  ambBus = ctx.createGain(); ambBus.gain.value = 1.6; ambBus.connect(master);
  sfxBus = ctx.createGain(); sfxBus.gain.value = .75; sfxBus.connect(master);
  const verb = ctx.createConvolver(); verb.buffer = makeImpulse();
  reverbSend = ctx.createGain(); reverbSend.gain.value = .35; chain(reverbSend, verb, master);

  { const level = ctx.createGain(); level.gain.value = 0; level.connect(ambBus); layers.birds = { level }; }

  scheduleBirds();
  document.addEventListener('visibilitychange', () => { if (!ctx) return; document.hidden ? ctx.suspend() : enabled && ctx.resume(); });
}

function applyMix(fade = 2.5) {
  if (!ctx) return; const m = MIX[area] || MIX.desk, t = now();
  for (const k of Object.keys(m)) layers[k].level.gain.setTargetAtTime(m[k], t, fade / 3);
}

// ---------- ambience schedulers ----------
// Birds: three simple song types, each placed somewhere in the stereo field with a touch of reverb.
function chirp(t, f0, f1, dur, vol, out, vib = 0) {
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine';
  o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  if (vib) { const l = ctx.createOscillator(), d = ctx.createGain(); l.frequency.value = vib; d.gain.value = f0 * .04; l.connect(d).connect(o.frequency); l.start(t); l.stop(t + dur + .02); }
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(.012, dur * .25)); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g).connect(out); o.start(t); o.stop(t + dur + .02);
}

function birdSong() {
  const t = now() + .05, out = ctx.createGain(), dist = rand(.35, 1); out.gain.value = .12 * dist;
  chain(out, panner(rand(-.9, .9)), layers.birds.level); out.connect(reverbSend);
  const kind = Math.floor(Math.random() * 4);
  if (kind === 0) { // descending twitter
    const n = 3 + Math.floor(rand(0, 5)), base = rand(3000, 4200);
    for (let i = 0; i < n; i++) chirp(t + i * rand(.09, .13), base * (1 - i * .03), base * .7, .07, rand(.5, .9), out);
  } else if (kind === 1) { // two-note whistle, repeated
    const a = rand(2300, 3000), b = a * rand(.72, .82), reps = 2 + Math.floor(rand(0, 2));
    for (let i = 0; i < reps; i++) { chirp(t + i * .5, a, a * 1.02, .18, .8, out, 9); chirp(t + i * .5 + .22, b, b * .97, .22, .7, out, 7); }
  } else if (kind === 2) { // trill
    const f = rand(3600, 4800), n = 10 + Math.floor(rand(0, 10));
    for (let i = 0; i < n; i++) chirp(t + i * .035, f, f * .92, .03, rand(.35, .6), out);
  } else { // rising question call
    chirp(t, rand(1800, 2200), rand(3200, 3800), .28, .7, out, 14);
    if (Math.random() < .6) chirp(t + .45, rand(3000, 3400), rand(2000, 2400), .2, .5, out);
  }
}

function scheduleBirds() {
  const loop = () => {
    if (!ctx) return; birdSong();
    // occasionally a second bird answers
    if (Math.random() < .35) setTimeout(() => ctx && birdSong(), rand(.6, 1.6) * 1000);
    const busy = area === 'garden' ? 1 : .6;
    setTimeout(loop, rand(3.5, 11) / busy * 1000);
  };
  setTimeout(loop, 2000);
}

// ---------- interface sounds ----------
function tone(t, f, dur, vol, type = 'sine', dest = sfxBus, f1 = null) {
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t);
  if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g).connect(dest); o.start(t); o.stop(t + dur + .02); return g;
}

const ready = () => ctx && started && enabled;
let lastTick = 0;

export const sfx = {
  // All interface sounds are short, soft sine/triangle tones with smooth envelopes, so nothing hisses.
  // Soft wooden tap for buttons and navigation.
  tap() { if (!ready()) return; const t = now(); tone(t, 660, .09, .1, 'sine', sfxBus, 520); tone(t, 1320, .04, .025, 'sine'); },
  // Very quiet tick when the pointer finds something interactive.
  tick() { if (!ready()) return; const t = now(); if (t - lastTick < .12) return; lastTick = t; tone(t, 1760, .035, .018, 'sine'); },
  // Camera moves: a low, soft glide instead of an airy whoosh.
  whoosh() { if (!ready()) return; const t = now(); tone(t, 220, .5, .045, 'sine', sfxBus, 330); },
  // Opening a reading: two gentle rising notes, like a page settling.
  page() { if (!ready()) return; const t = now(); tone(t, 523, .22, .07, 'sine'); tone(t + .07, 784, .3, .05, 'sine').connect(reverbSend); },
  pageClose() { if (!ready()) return; const t = now(); tone(t, 659, .16, .05, 'sine'); tone(t + .06, 494, .22, .04, 'sine'); },
  // Hollow wood knock (signs, crates).
  knock() { if (!ready()) return; const t = now(); tone(t, 196, .18, .14, 'triangle', sfxBus, 160); tone(t, 392, .07, .04); },
  // Garden tools: small metallic ping.
  clink() { if (!ready()) return; const t = now(); for (const [f, v, d] of [[1568, .045, .45], [2350, .025, .3]]) tone(t, f, d, v, 'sine').connect(reverbSend); },
  // Plants: a soft low pluck.
  rustle() { if (!ready()) return; const t = now(); tone(t, 392, .2, .06, 'triangle', sfxBus, 349); },
  // Small chime (birds, stream).
  chime() { if (!ready()) return; const t = now(); [1047, 1319, 1568].forEach((f, i) => tone(t + i * .06, f, .6, .03, 'sine').connect(reverbSend)); },
  setArea(next) { area = next; applyMix(); },
  isEnabled: () => enabled,
  onChange(fn) { listeners.add(fn); fn(enabled, started); },
  toggle() { this.setEnabled(!enabled); },
  setEnabled(on) {
    enabled = on; localStorage.setItem(STORE, on ? 'on' : 'off');
    if (on && !ctx) start();
    if (ctx) { const t = now(); master.gain.cancelScheduledValues(t); master.gain.setTargetAtTime(on ? .9 : 0, t, .4); if (on) ctx.resume(); }
    listeners.forEach(fn => fn(enabled, started));
  }
};

function start() {
  if (started) return; setup(); started = true;
  master.gain.setTargetAtTime(enabled ? .9 : 0, now(), 1.2); applyMix(4);
  listeners.forEach(fn => fn(enabled, started));
}

// The first gesture anywhere unlocks audio (browsers block autoplay).
const unlock = () => { if (enabled) start(); else if (!ctx) {/* stay silent until the user turns sound on */} if (ctx && ctx.state !== 'running' && enabled) ctx.resume();
  removeEventListener('pointerdown', unlock, true); removeEventListener('keydown', unlock, true); };
addEventListener('pointerdown', unlock, true); addEventListener('keydown', unlock, true);
