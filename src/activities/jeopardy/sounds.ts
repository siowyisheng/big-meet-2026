// Sounds for the TV: the 5-second thinking jingle, a buzz-in blip and a time's-up tone.
// The jingle is an original tune generated here; the Host can replace it with an uploaded file.

let ctx: AudioContext | null = null;
const audio = () => (ctx ??= new AudioContext());

function tone(freq: number, start: number, duration: number, type: OscillatorType, volume: number) {
  const a = audio();
  const osc = a.createOscillator();
  const gain = a.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(volume, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain).connect(a.destination);
  osc.start(start);
  osc.stop(start + duration + 0.05);
  return osc;
}

const NOTE = (semitonesFromA4: number) => 440 * 2 ** (semitonesFromA4 / 12);

/** Plays the jingle; returns a function that stops it. */
export function playJingle(customUrl: string): () => void {
  if (customUrl) {
    const el = new Audio(customUrl);
    el.play().catch(() => {});
    return () => el.pause();
  }
  const a = audio();
  a.resume();
  const t0 = a.currentTime + 0.05;
  // A light, bouncy tune in G major pentatonic: 5 bars of 1 second.
  const melody = [
    [-2, 0], [2, 0.25], [5, 0.5], [2, 0.75],
    [7, 1], [5, 1.25], [2, 1.5], [0, 1.75],
    [-2, 2], [2, 2.25], [5, 2.5], [9, 2.75],
    [7, 3], [5, 3.25], [7, 3.5], [10, 3.75],
    [9, 4.1], [7, 4.4],
  ] as const;
  const oscs = melody.map(([n, at]) => tone(NOTE(n), t0 + at, 0.35, 'triangle', 0.22));
  const bass = [[-14, 0], [-9, 1], [-14, 2], [-9, 3], [-7, 4]] as const;
  oscs.push(...bass.map(([n, at]) => tone(NOTE(n), t0 + at, 0.8, 'sine', 0.18)));
  return () => oscs.forEach((o) => { try { o.stop(); } catch { /* already stopped */ } });
}

export function playBuzz() {
  const a = audio();
  a.resume();
  const t = a.currentTime;
  tone(NOTE(3), t, 0.12, 'square', 0.12);
  tone(NOTE(15), t + 0.08, 0.25, 'square', 0.1);
}

export function playTimeUp() {
  const a = audio();
  a.resume();
  const t = a.currentTime;
  tone(NOTE(-5), t, 0.35, 'sawtooth', 0.12);
  tone(NOTE(-10), t + 0.3, 0.6, 'sawtooth', 0.12);
}
