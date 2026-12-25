/**
 * Generates every sound and music file from scratch, so the project owns all of its audio.
 * Run with: npm run generate:audio
 */
const fs = require('node:fs');
const path = require('node:path');

const SAMPLE_RATE = 22050;
const OUTPUT = path.join(__dirname, '..', 'assets', 'audio');
const TAU = Math.PI * 2;

/** Repeatable noise, so running the script twice gives identical files. */
function createNoise(seed) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return (state / 2 ** 32) * 2 - 1;
  };
}

const triangle = (phase) => 2 * Math.abs(2 * (phase - Math.floor(phase + 0.5))) - 1;
const decay = (t, rate) => Math.exp(-t * rate);
const midi = (note) => 440 * 2 ** ((note - 69) / 12);

function render(seconds, sample) {
  const data = new Float32Array(Math.round(seconds * SAMPLE_RATE));
  for (let i = 0; i < data.length; i++) data[i] = sample(i / SAMPLE_RATE);
  return data;
}

/** A tone whose pitch slides from one frequency to another. */
function sweep(seconds, from, to, rate, wave = Math.sin) {
  let phase = 0;
  return render(seconds, (t) => {
    phase += (from + (to - from) * (t / seconds)) / SAMPLE_RATE;
    return (wave === Math.sin ? Math.sin(TAU * phase) : wave(phase)) * decay(t, rate);
  });
}

function noiseBurst(seconds, rate, smoothing, seed) {
  const noise = createNoise(seed);
  let value = 0;
  return render(seconds, (t) => {
    value += (noise() - value) * smoothing;
    return value * decay(t, rate);
  });
}

/** Adds a sound at an offset. With `wrap`, tails continue at the start for a seamless loop. */
function mixInto(target, source, atSeconds, gain, wrap = false) {
  const start = Math.round(atSeconds * SAMPLE_RATE);
  for (let i = 0; i < source.length; i++) {
    const index = start + i;
    if (index < target.length) target[index] += source[i] * gain;
    else if (wrap) target[index % target.length] += source[i] * gain;
  }
}

function layer(seconds, parts) {
  const target = new Float32Array(Math.round(seconds * SAMPLE_RATE));
  for (const [source, at, gain] of parts) mixInto(target, source, at, gain);
  return target;
}

const pluck = (note, seconds = 0.6, rate = 6) =>
  render(seconds, (t) => {
    const f = midi(note);
    const tone = Math.sin(TAU * f * t) + 0.35 * Math.sin(TAU * 2 * f * t);
    return tone * decay(t, rate) * Math.min(t * 200, 1);
  });

const pad = (note, seconds) =>
  render(seconds, (t) => {
    const fade = Math.min(t / 0.3, 1, (seconds - t) / 0.3);
    return triangle(midi(note) * t) * Math.max(fade, 0);
  });

const melody = (notes, step, seconds) =>
  layer(
    seconds,
    notes.map((note, index) => [pluck(note, 0.8, 5), index * step, 0.5]),
  );

const sounds = {
  'shot-archer': layer(0.18, [
    [noiseBurst(0.12, 40, 0.6, 1), 0, 0.6],
    [sweep(0.15, 900, 400, 30), 0, 0.3],
  ]),
  'shot-mage': sweep(0.3, 500, 1300, 12),
  'shot-cannon': layer(0.45, [
    [sweep(0.4, 140, 45, 9), 0, 1],
    [noiseBurst(0.3, 16, 0.25, 2), 0, 0.9],
  ]),
  'shot-frost': layer(0.35, [
    [pluck(96, 0.3, 14), 0, 0.4],
    [pluck(103, 0.3, 14), 0.05, 0.3],
  ]),
  'enemy-defeated': layer(0.25, [
    [sweep(0.2, 420, 160, 16, triangle), 0, 0.6],
    [pluck(88, 0.2, 18), 0.04, 0.25],
  ]),
  'life-lost': sweep(0.5, 330, 110, 5, triangle),
  build: layer(0.35, [
    [noiseBurst(0.08, 50, 0.5, 3), 0, 0.8],
    [pluck(60, 0.3, 12), 0.02, 0.5],
    [noiseBurst(0.08, 50, 0.5, 4), 0.14, 0.8],
  ]),
  upgrade: melody([67, 72, 76], 0.08, 0.8),
  sell: melody([76, 71], 0.09, 0.6),
  'wave-start': layer(1.2, [
    [pad(55, 0.5), 0, 0.35],
    [pad(62, 0.7), 0.45, 0.4],
  ]),
  ability: layer(0.7, [
    [sweep(0.6, 220, 880, 4), 0, 0.4],
    [pluck(79, 0.5, 7), 0.15, 0.4],
  ]),
  'boss-warning': layer(1, [
    [pad(41, 0.45), 0, 0.6],
    [pad(42, 0.45), 0.5, 0.6],
  ]),
  'boss-strike': layer(0.8, [
    [sweep(0.7, 110, 35, 5), 0, 1],
    [noiseBurst(0.6, 8, 0.15, 5), 0, 1.2],
  ]),
  'hero-defeated': melody([64, 60, 57], 0.14, 1),
  victory: melody([60, 64, 67, 72, 76, 79], 0.13, 1.6),
  defeat: melody([60, 57, 53, 48], 0.24, 1.8),
};

/** Chords with an arpeggio and bass, one chord per bar. */
function song({ beatsPerMinute, chords, pattern, hasDrums }) {
  const beat = 60 / beatsPerMinute;
  const bar = beat * 4;
  const target = new Float32Array(Math.round(bar * chords.length * SAMPLE_RATE));
  chords.forEach((chord, barIndex) => {
    const start = barIndex * bar;
    mixInto(target, pad(chord[0] - 12, bar), start, 0.16, true);
    for (const note of chord) mixInto(target, pad(note, bar), start, 0.05, true);
    pattern.forEach((step, index) => {
      if (step === null) return;
      const note = chord[step % chord.length] + 12 * Math.floor(step / chord.length) + 12;
      mixInto(target, pluck(note, 0.9, 4), start + (index * bar) / pattern.length, 0.16, true);
    });
    if (!hasDrums) return;
    for (let step = 0; step < 4; step++) {
      mixInto(target, sweep(0.25, 120, 45, 14), start + step * beat, 0.35, true);
      mixInto(target, noiseBurst(0.06, 60, 0.7, 9), start + (step + 0.5) * beat, 0.12, true);
    }
  });
  return target;
}

const music = {
  'music-menu': song({
    beatsPerMinute: 84,
    chords: [
      [60, 64, 67],
      [57, 60, 64],
      [53, 57, 60],
      [55, 59, 62],
      [60, 64, 67],
      [52, 55, 59],
      [53, 57, 60],
      [55, 59, 62],
    ],
    pattern: [0, 1, 2, 3, 2, 1, 2, 1],
    hasDrums: false,
  }),
  'music-battle': song({
    beatsPerMinute: 116,
    chords: [
      [57, 60, 64],
      [57, 60, 64],
      [53, 57, 60],
      [55, 59, 62],
      [57, 60, 64],
      [50, 53, 57],
      [52, 56, 59],
      [52, 56, 59],
      [57, 60, 64],
      [53, 57, 60],
      [48, 52, 55],
      [55, 59, 62],
    ],
    pattern: [0, 2, 1, 2, 3, 2, 1, 2],
    hasDrums: true,
  }),
};

function writeWav(name, data, peak) {
  const loudest = data.reduce((max, value) => Math.max(max, Math.abs(value)), 0);
  const buffer = Buffer.alloc(44 + data.length * 2);
  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + data.length * 2, 4);
  buffer.write('WAVEfmt ', 8);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(SAMPLE_RATE, 24);
  buffer.writeUInt32LE(SAMPLE_RATE * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(data.length * 2, 40);
  data.forEach((value, index) => {
    buffer.writeInt16LE(Math.round((value / loudest) * peak * 32767), 44 + index * 2);
  });
  fs.writeFileSync(path.join(OUTPUT, `${name}.wav`), buffer);
}

/** Fades the last few milliseconds so one-shot sounds end without a click. */
function fadeOut(data) {
  const length = Math.min(Math.round(0.02 * SAMPLE_RATE), data.length);
  for (let i = 0; i < length; i++) data[data.length - 1 - i] *= i / length;
  return data;
}

fs.mkdirSync(OUTPUT, { recursive: true });
for (const [name, data] of Object.entries(sounds)) writeWav(name, fadeOut(data), 0.7);
for (const [name, data] of Object.entries(music)) writeWav(name, data, 0.6);
