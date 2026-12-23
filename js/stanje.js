// Težine i stanje igre

/* ---------- težine ---------- */
// sp brzina botova, th razmak odluka, aim koliko često gađa praznu stranu, du trajanje leta, pre vrijeme za orijentaciju,
// gr/rs doseg i brzina njihovog golmana, pr koliko brzo ti uzmu loptu, ct tolerancija kontakta, ca/as hvatanje i pomoć gljivici, rd čitanje varki
const DF = [
    {
      sp: 0.92,
      th: 0.46,
      aim: 0.5,
      du: 1.14,
      pre: 1.4,
      gr: -0.04,
      rs: 0.86,
      pr: 1.4,
      ct: 0.11,
      ca: 0.18,
      as: 0.38,
      rd: 0.6,
      q: 0.2,
      pv: 0.2,
      ip: 0.55,
      ta: 0.7,
    },
    {
      sp: 1.04,
      th: 0.28,
      aim: 0.7,
      du: 0.93,
      pre: 1,
      gr: 0.045,
      rs: 1.18,
      pr: 0.92,
      ct: 0.07,
      ca: 0.15,
      as: 0.28,
      rd: 1.1,
      q: 0.4,
      pv: 0.28,
      ip: 0.78,
      ta: 1.1,
    },
    {
      sp: 1.13,
      th: 0.2,
      aim: 0.82,
      du: 0.77,
      pre: 0.75,
      gr: 0.13,
      rs: 1.6,
      pr: 0.65,
      ct: 0.04,
      ca: 0.12,
      as: 0.1,
      rd: 1.8,
      q: 0.5,
      pv: 0.32,
      ip: 0.9,
      ta: 1.4,
    },
  ],
  DV = {
    sp: 1,
    th: 0.35,
    aim: 0.6,
    du: 1,
    pre: 1,
    gr: 0,
    rs: 1,
    pr: 1,
    ct: 0.07,
    ca: 0.15,
    as: 0.28,
    rd: 1,
    q: 0.24,
    pv: 0.2,
    ip: 0.6,
    ta: 0,
  },
  LN = ['Lako', 'Normalno', 'Teško'];
const mem = (k, d) => {
    try {
      const v = localStorage.getItem(k);
      return v == null ? d : JSON.parse(v);
    } catch (e) {
      return d;
    }
  },
  keepS = (k, v) => {
    try {
      localStorage.setItem(k, JSON.stringify(v));
    } catch (e) {}
  };
let lvl = cl(mem('kontra-tez', 1) | 0, 0, 2);
const LV = () => (mode === 'igra' ? DF[lvl] : DV);

/* ---------- stanje ---------- */
let on = false,
  paused = false,
  time = 0,
  real = 0,
  score = [0, 0],
  ctrl = A[1],
  poss = 0,
  possT = 0,
  press = 0,
  safe = 0,
  S = null,
  E = null,
  hold3 = 0,
  dead = 0,
  view = 'side',
  hold = 0,
  shake = 0,
  cheer = 0,
  next = 0,
  lost = 0,
  mode = 'igra',
  DR = null,
  TU = null,
  stopF = 0,
  last3 = null,
  duelQ = 0,
  tips = {},
  PEN = null,
  stopT = 0,
  after = null,
  duelCd = 0,
  AUT = null,
  TK = null;
const buzz = (n) => {
  try {
    navigator.vibrate && navigator.vibrate(n);
  } catch (e) {}
};
const B = { p: V(0, 1, 0), v: V(0, 0, 0), mode: 'held', by: A[1], t: 0, f: null },
  inp = { x: 0, z: 0, shoot: false };
const d2 = (a, b) => Math.hypot(a.x - b.x, a.z - b.z),
  NIL = { x: 99, z: 99, vx: 0, vz: 0, stun: 1 },
  near = (l, o) => (l.length ? l.reduce((a, p) => (d2(p, o) < d2(a, o) ? p : a)) : NIL);
function give(p, s = 0.7) {
  const g = V(p.x, 1.1, p.z).distanceTo(B.p);
  B.gp = g > 0.15 && g < 2.2 ? B.p.clone() : null; // lopta doklizi u ruku umjesto da preskoči
  B.lt = p.t;
  AUT = null;
  TK = null;
  B.mode = 'held';
  B.by = p;
  B.t = 0;
  press = 0;
  hold3 = 0;
  safe = s;
  if (poss !== p.t) {
    poss = p.t;
    possT = 0;
  }
  p.think = rnd(0.5, 1);
  if (p.t === 0 && !p.gk) ctrl = p;
  tr.forEach((m) => (m.visible = false));
}
function kick(t) {
  rN = 0;
  RQ = null;
  vkCd = 0;
  all.forEach((p) => (p.vk = p.bo = p.vt = 0));
  all.forEach((p) => {
    p.vx = p.vz = p.h = p.stun = 0;
    p.mood = null;
    p.face = null;
    if (p.gk) return;
    if (p.t === t) {
      p.x = -dir(t) * (p.piv ? 0.7 : p.lane ? 2.2 : 1);
      p.z = p.piv ? 2 : p.lane * 4.7;
    } else {
      p.x = -dir(p.t) * (p.piv ? 7.6 : 6.6);
      p.z = p.piv ? 0.6 : p.lane * 3.2;
    }
  });
  S = E = PEN = null;
  stopT = 0;
  after = null;
  B.f = null;
  dead = 0;
  view = 'side';
  hold = 0;
  poss = 1 - t;
  give(near(field(t), { x: -dir(t), z: 0 }), 1.2);
  ctrl = near(field(0), B.by);
  whistle();
  camera(1);
  if (t === 0)
    tip('go', touch ? 'Lijevi palac trči. Pas ili tap na suigrača dodaje.' : 'WASD trči. Klikni suigrača za pas.');
  else
    tip(
      'def',
      touch
        ? 'Priđi sprijeda i stisni Kontakt na zeleno. Na šut postaješ golman.'
        : 'Priđi sprijeda i klikni na zeleno. Na šut postaješ golman.',
    );
}
function tip(k, s, sec = 5) {
  if (mode === 'tut') return;
  if (k && tips[k] > 1) return;
  tips[k] = (tips[k] || 0) + 1;
  $('tip').textContent = s;
  $('tip').hidden = false;
  tipT = sec;
}
let tipT = 0;
function shout(t, c = '#f4f7ff', sub) {
  const e = $('call');
  e.className = '';
  e.textContent = t;
  if (sub) {
    const q = document.createElement('small');
    q.textContent = sub;
    e.append(q);
  }
  e.style.color = c === '#f4f7ff' || c === '#3dff7c' ? c : '#ffb3b8';
  void e.offsetWidth;
  e.className = 'on';
}
