// Zvukovi, sve se stvara u kodu (nema audio datoteka)

/* ---------- zvuk ---------- */
let AC,
  cg,
  nb,
  mute = false;
try {
  mute = localStorage.getItem('kontra-mute') === '1';
} catch (e) {}
function audio() {
  if (AC) {
    AC.resume && AC.resume();
    return;
  }
  try {
    AC = new (window.AudioContext || window.webkitAudioContext)();
    nb = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate);
    const d = nb.getChannelData(0);
    let l = 0;
    for (let i = 0; i < d.length; i++) {
      l = l * 0.86 + (Math.random() * 2 - 1) * 0.14;
      d[i] = l * 2.4;
    }
    const s = AC.createBufferSource(),
      f = AC.createBiquadFilter();
    s.buffer = nb;
    s.loop = true;
    f.type = 'bandpass';
    f.frequency.value = 800;
    f.Q.value = 0.6;
    cg = AC.createGain();
    cg.gain.value = 0;
    s.connect(f).connect(cg).connect(AC.destination);
    s.start();
  } catch (e) {
    AC = null;
  }
}
function thud(f = 140, v = 0.5, n = 0.25) {
  if (!AC || mute) return;
  const t = AC.currentTime,
    o = AC.createOscillator(),
    g = AC.createGain();
  o.frequency.setValueAtTime(f, t);
  o.frequency.exponentialRampToValueAtTime(f * 0.4, t + 0.13);
  g.gain.setValueAtTime(v, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.17);
  o.connect(g).connect(AC.destination);
  o.start(t);
  o.stop(t + 0.18);
  const s = AC.createBufferSource(),
    h = AC.createGain();
  s.buffer = nb;
  h.gain.setValueAtTime(n, t);
  h.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
  s.connect(h).connect(AC.destination);
  s.start(t, Math.random());
  s.stop(t + 0.1);
}
function sweep(a, b, l = 0.28) {
  if (!AC || mute) return;
  const t = AC.currentTime,
    s = AC.createBufferSource(),
    f = AC.createBiquadFilter(),
    g = AC.createGain();
  s.buffer = nb;
  f.type = 'bandpass';
  f.Q.value = 2;
  f.frequency.setValueAtTime(a, t);
  f.frequency.exponentialRampToValueAtTime(b, t + l);
  g.gain.setValueAtTime(0.5, t);
  g.gain.linearRampToValueAtTime(0, t + l);
  s.connect(f).connect(g).connect(AC.destination);
  s.start(t);
  s.stop(t + l);
}
function blip() {
  if (!AC || mute) return;
  const t = AC.currentTime,
    o = AC.createOscillator(),
    g = AC.createGain();
  o.frequency.value = 1320;
  g.gain.setValueAtTime(0.18, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
  o.connect(g).connect(AC.destination);
  o.start(t);
  o.stop(t + 0.17);
}
let wasV = false,
  wasD = false,
  wasC = false,
  wasG = false,
  wasT = -1;
function whistle(l = 0.3) {
  if (!AC || mute) return;
  const t = AC.currentTime,
    g = AC.createGain();
  g.gain.setValueAtTime(0.045, t);
  g.gain.linearRampToValueAtTime(0, t + l);
  g.connect(AC.destination);
  for (const f of [2350, 2480]) {
    const o = AC.createOscillator();
    o.type = 'triangle';
    o.frequency.value = f;
    o.connect(g);
    o.start(t);
    o.stop(t + l);
  }
}
