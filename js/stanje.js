// Težine i stanje igre

/* ---------- težine ---------- */
// sp brzina botova, th razmak odluka, aim koliko često gađa praznu stranu, du trajanje leta, pre vrijeme za orijentaciju,
// gr/rs doseg i brzina njihovog golmana, pr koliko brzo ti uzmu loptu, ca/as hvatanje i pomoć gljivici, cb koliko precizno njihov golman hvata, um koliko strijelci uče o tebi, co koliko blizu stativi gađaju, er njihova greška, vi kad se pokaže crveni krug, fn koliko često varaju, ft koliko traje lažni korak, fk koliko nasjedaju tvoji suigrači, hd koliko te dugo mogu držati, bc koliko često igraju brzi centar, lg koliko kasne natrag kad izgube loptu, gs koliko često pucaju s poda, ln koliko mu treba da ispruži nogu, rd čitanje varki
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
      ca: 0.18,
      cb: 0.07,
      gs: 0.15,
      lg: 1.6,
      bc: 0.12,
      hd: 0.9,
      fk: 0.4,
      ft: 0.44,
      fn: 0.8,
      vi: 0.13,
      er: 0.16,
      co: 0.95,
      um: 0.25,
      ln: 0.38,
      as: 0.38,
      rd: 0.6,
      q: 0.2,
      pv: 0.2,
      ip: 0.55,
      ta: 2,
      hp: 0.6,
    },
    {
      sp: 1.02,
      th: 0.28,
      aim: 0.7,
      du: 0.95,
      pre: 1,
      gr: 0.045,
      rs: 1.1,
      pr: 0.92,
      ca: 0.15,
      cb: 0.1,
      gs: 0.25,
      lg: 1.4,
      bc: 0.3,
      hd: 1.5,
      fk: 0.42,
      ft: 0.36,
      fn: 1.2,
      vi: 0.16,
      er: 0.125,
      co: 1.1,
      um: 0.48,
      ln: 0.24,
      as: 0.28,
      rd: 1.1,
      q: 0.4,
      pv: 0.28,
      ip: 0.78,
      ta: 3,
      hp: 0.32,
    },
    {
      sp: 1.07,
      th: 0.2,
      aim: 0.82,
      du: 0.83,
      pre: 0.75,
      gr: 0.11,
      rs: 1.45,
      pr: 0.65,
      ca: 0.12,
      cb: 0.13,
      gs: 0.32,
      lg: 1.15,
      bc: 0.45,
      hd: 2.2,
      fk: 0.55,
      ft: 0.3,
      fn: 2.2,
      vi: 0.21,
      er: 0.07,
      co: 1.24,
      um: 0.72,
      ln: 0.18,
      as: 0.1,
      rd: 1.8,
      q: 0.5,
      pv: 0.32,
      ip: 0.9,
      ta: 3,
      hp: 0.2,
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
    ca: 0.15,
    cb: 0.1,
    gs: 0,
    lg: 1,
    bc: 0,
    hd: 1.5,
    fk: 0,
    ft: 0.36,
    fn: 0,
    vi: 0.13,
    er: 0.1,
    co: 1.15,
    um: 0.48,
    ln: 0.24,
    as: 0.28,
    rd: 1,
    q: 0.24,
    pv: 0.2,
    ip: 0.6,
    ta: 0,
    hp: 0.4,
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
  tips = {},
  PEN = null,
  stopT = 0,
  after = null,
  duelCd = 0,
  AUT = null,
  TK = null,
  slowT = 0;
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
  $('gb').hidden = true;
  B.gp = g > 0.15 && g < 2.2 ? B.p.clone() : null; // lopta doklizi u ruku umjesto da preskoči
  B.lt = p.t;
  AUT = null;
  TK = null;
  HD = null;
  B.mode = 'held';
  B.by = p;
  B.t = 0;
  press = 0;
  hold3 = 0;
  safe = s;
  if (poss !== p.t) {
    poss = p.t;
    possT = 0;
    pasReset();
  }
  // golman ima loptu: napadači koji su je izgubili trebaju tren da se okrenu, strijelac najdulje
  if (p.gk && mode === 'igra')
    for (const q of field(1 - p.t))
      q.lag = (q.t ? LV().lg : 0.22) * rnd(0.4, 1.3) + (shotBy && shotBy.p === q ? 0.7 : 0);
  p.think = p.t && mode === 'igra' ? LV().th * 0.5 + rnd(0.05, 0.2) : rnd(0.5, 1);
  if (p.t === 0 && !p.gk) ctrl = p;
  tr.forEach((m) => (m.visible = false));
}
function kick(t) {
  rN = 0;
  RQ = null;
  vkCd = 0;
  all.forEach(
    (p) =>
      (p.vk =
        p.bo =
        p.vt =
        p.fall =
        p.block =
        p.cut =
        p.wr =
        p.bt =
        p.fc =
        p.vw =
        p.go =
        p.dt_ =
        p.idle =
        p.nh =
        p.lag =
        p.stp =
          0),
  );
  GRB = FT = CEL = HD = CT = null;
  $('ak').hidden = true;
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
  pasReset();
  give(near(field(t), { x: -dir(t), z: 0 }), 1.2);
  ctrl = near(field(0), B.by);
  whistle();
  camera(1);
  if (t === 0) tip('go', touch ? 'Zeleni krug: čist pas' : 'WASD trči, E dodaje');
  else tip('def', touch ? 'Stani ispred njega i prati ga gljivicom' : 'Stani ispred njega i prati ga');
}
function tip(k, s, sec = 3) {
  if (mode === 'tut') return;
  if (k) {
    // svaki savjet samo dva puta ukupno, i nakon ponovnog otvaranja igre
    const l = mem('kontra-savjeti', {});
    if (tips[k] || l[k] > 1) return;
    tips[k] = 1;
    l[k] = (l[k] || 0) + 1;
    keepS('kontra-savjeti', l);
  }
  $('tip').textContent = s;
  $('tip').hidden = false;
  tipT = sec;
}
let tipT = 0;
// Velik natpis samo za obrane i prijelaze, sve ostalo je mala poruka ispod rezultata da ne zaklanja igru.
const BIG = /^(Ulovio|Obrana|Nogom|Skinuo|Poluvrijeme|Kraj|Neriješeno)/;
function shout(t, c = '#f4f7ff', sub, card) {
  const e = $('call');
  e.className = '';
  e.textContent = t;
  if (sub) {
    const q = document.createElement('small');
    q.textContent = sub;
    e.append(q);
  }
  if (card) {
    const q = document.createElement('em');
    if (card === 2) {
      q.className = 'out';
      q.textContent = 'van';
    }
    e.append(q);
  }
  const plain = /^(Poluvrijeme|Kraj|Neriješeno)/.test(t);
  void e.offsetWidth;
  e.className =
    (t === 'Brani!' || t === 'Lob!' ? 'warn' : BIG.test(t) ? 'big' : 'pill') +
    (plain ? '' : c === '#a9b8e0' ? ' bad' : ' good') +
    ' on';
}
// traka za gol i skok brojke na semaforu
function goalBar(t, p, why) {
  const e = $('gb'),
    n = $('s' + t);
  e.hidden = true;
  $('gn').textContent = p ? CAST[t][T[t].indexOf(p)].n : '';
  $('gn').hidden = !p;
  $('gt').textContent = t ? 'Gol za njih' : 'Gool!';
  $('gs').textContent = t ? (p ? nameOf(p) + '\n' : '') + (why || '') : (why || '').replace(', ', '\n');
  e.className = t ? 'them' : 'us';
  void e.offsetWidth;
  e.hidden = false;
  n.classList.remove('up');
  void n.offsetWidth;
  n.classList.add('up');
  if (!t && !calm) {
    const f = $('fl');
    f.className = '';
    void f.offsetWidth;
    f.className = 'on';
  }
}
