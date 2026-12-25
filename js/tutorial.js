// Tutorial i vježbanje

/* ---------- tutorial: korak po korak, svaki moraš izvesti ---------- */
const ST = [
  {
    k: 'polje',
    f: 'run',
    n: 'Trči',
    m: 'Lijevim palcem dovedi igrača u zeleni krug.',
    d: 'Tipkama WASD dovedi igrača u zeleni krug.',
  },
  { k: 'polje', f: 'pass', n: 'Dodaj', m: 'Stisni Pas ili tapni suigrača.', d: 'Klikni suigrača ili stisni E.' },
  {
    k: 'sut',
    y: 0,
    n: 'Jaki šut',
    m: 'Kad ekran pozeleni, tapni kut gola. Ovdje igrač skače sam, a u tekmi držiš Šut.',
    d: 'Kad ekran pozeleni, klikni kut gola. Ovdje igrač skače sam, a u tekmi držiš klik.',
    g: 1,
  },
  {
    k: 'sut',
    y: 2,
    n: 'Lob',
    m: 'Golman je istrčao! Kad pozeleni, tapni polje iznad gola.',
    d: 'Golman je istrčao! Kad pozeleni, klikni polje iznad gola.',
    g: 2,
  },
  {
    k: 'sut',
    y: 1,
    n: 'Šut od poda',
    m: 'Kad pozeleni, tapni polje ispod gola.',
    d: 'Kad pozeleni, klikni polje ispod gola.',
    g: 1,
  },
  {
    k: 'gol',
    n: 'Obrani šut',
    m: 'Ti si golman. Gljivicom dovedi ruke na crveni krug. Točno u sredinu: hvataš!',
    d: 'Ti si golman. Dovedi miš na crveni krug. Točno u sredinu: hvataš!',
  },
  {
    k: 'gol',
    x: 1,
    n: 'Istrči van',
    m: 'Drži Izađi prije šuta da zatvoriš kut.',
    d: 'Drži klik ili razmaknicu prije šuta da zatvoriš kut.',
  },
  {
    k: 'polje',
    f: 'kont',
    n: 'Zaustavi napad',
    m: 'Stani ispred njega i prati ga gljivicom. Ruke ga same drže. Kad krug pozeleni, stisni Kontakt.',
    d: 'Stani ispred njega i prati ga. Ruke ga same drže. Kad krug pozeleni, klikni.',
  },
  {
    k: 'polje',
    f: 'pres',
    n: 'Uzmi loptu',
    m: 'Loptu uzimaš samo u zraku. Stani između njih, a kad lopta poleti i gumb pozeleni, stisni Kontakt.',
    d: 'Loptu uzimaš samo u zraku. Stani između njih i klikni kad lopta poleti.',
  },
  {
    k: 'polje',
    f: 'vark',
    n: 'Varka',
    m: 'Kreni prema braniču. Kad krug oko njega pozeleni, stisni Varka.',
    d: 'Kreni prema braniču. Kad krug oko njega pozeleni, stisni R.',
  },
];
function kd() {
  return mode === 'tut' ? (TU ? ST[TU.i].k : '') : mode;
}
const onField = () => mode === 'igra' || kd() === 'polje',
  rT = ring(0.95, 0.16, 0x3dff7c);
function tutUi(h, ok) {
  const t = ST[TU.i];
  $('tu').hidden = false;
  $('tu').classList.toggle('ok', !!ok);
  $('tn').textContent = TU.i + 1 + ' od ' + ST.length + '  ' + t.n;
  $('tx').textContent = ok ? 'Bravo!' : h || (touch ? t.m : t.d);
}
function tutGo(i, h) {
  const t = ST[i];
  TU.i = i;
  TU.done = 0;
  TU.t = 0;
  O.blok = 0;
  O.gol = t.g || 0;
  O.tip = 1;
  O.brz = 0;
  $('call').className = '';
  reset();
  tutUi(h);
  if (t.k !== 'polje') return drill();
  S = E = PEN = null;
  dead = stopT = 0;
  B.f = null;
  view = 'side';
  hold = 0;
  all.forEach((p) => {
    p.mood = null;
    p.vx = p.vz = p.h = p.stun = p.rel = 0;
  });
  const me = A[1],
    def = t.f === 'kont' || t.f === 'pres',
    o = t.f === 'pass' ? A[2] : def || t.f === 'vark' ? Bt[1] : null,
    o2 = t.f === 'pres' ? Bt[2] : null;
  [...squad(0), ...squad(1)].forEach((p) => {
    p.off = p !== me && p !== o && p !== o2;
    p.c.g.visible = p.c.sh.visible = !p.off;
  });
  me.x = def ? -6 : 0;
  me.z = def ? 1.5 : 0;
  me.cut = 0;
  if (o) {
    o.x = t.f === 'kont' ? -1.5 : t.f === 'vark' ? 5 : 4;
    o.z = t.f === 'kont' ? -0.5 : t.f === 'vark' ? 0 : 2.6;
    o.vt = 0;
  }
  if (o2) {
    o.x = o2.x = -2.4;
    o.z = -3.2;
    o2.z = 3.2;
  }
  vkCd = 0;
  me.vk = me.bo = 0;
  give(def ? o : me, 99);
  poss = def ? 1 : 0;
  ctrl = me;
  cdir = dir(poss);
  drawStick();
}
function tutField(dt) {
  const t = ST[TU.i],
    me = A[1];
  TU.t += dt;
  if (t.f === 'run') {
    go(me, inp.x, inp.z, 4.7, dt);
    if (Math.hypot(me.x - 5, me.z + 2) < 0.9) tutOk();
  } else if (t.f === 'pass') {
    for (const p of field(0))
      if (p === ctrl && B.mode === 'held') go(p, inp.x, inp.z, 4.7, dt);
      else go(p, 0, 0, 0, dt);
    if (B.mode === 'held' && B.by === A[2]) tutOk();
  } else if (t.f === 'vark') {
    runBall(me, dt);
    const o = Bt[1];
    if (TU.done) go(o, 0, 0, 0, dt);
    else run(o, Math.max(me.x + 0.85, 1), me.z, 1.5, dt);
  } else if (t.f === 'pres') {
    go(me, inp.x, inp.z, 4.9, dt);
    const o = Bt[1],
      o2 = Bt[2];
    for (const p of [o, o2]) go(p, 0, 0, 0, dt);
    if (TU.done || B.mode !== 'held') return;
    if (B.by === me) return tutOk();
    if (B.t > 1.3) pass(B.by, B.by === o ? o2 : o);
  } else {
    go(me, inp.x, inp.z, 4.9, dt);
    const o = Bt[1];
    if (B.by === o && !TU.done) run(o, -1.5 + Math.sin(TU.t * 0.6) * 1.5, Math.sin(TU.t * 0.9) * 2.5, 1.9, dt);
    else go(o, 0, 0, 0, dt);
    if (!TU.done) guardStep(dt);
    else HD = null;
  }
}
function tutOk() {
  if (TU.done) return;
  TU.done = 1.2;
  tutUi('', true);
  cheer = 0.8;
  blip();
  buzz(30);
}
function tutNext() {
  if (TU.i + 1 < ST.length) tutGo(TU.i + 1);
  else tutDone();
}
function tutEnd() {
  const t = ST[TU.i];
  if (TU.done) return tutNext();
  if (t.x)
    return DR.d > 1.9
      ? (tutOk(), (DR.e = 0), (dead = 0))
      : tutGo(TU.i, 'Stisni i drži ' + (touch ? 'Izađi' : 'klik') + ' čim igrač krene u skok.');
  if (t.k === 'gol')
    return DR.r === null
      ? (tutOk(), (DR.e = 0))
      : tutGo(TU.i, 'Skoro! ' + (touch ? 'Gljivicom dođi' : 'Dođi') + ' na crveni krug čim se pojavi.');
  if (DR.r === 0 && DR.ty === t.y && DR.q > 0.85) {
    tutOk();
    DR.e = 0;
    dead = 0;
    return;
  }
  tutGo(
    TU.i,
    DR.ty == null
      ? 'Igrač je sletio. ' + (touch ? 'Tapni' : 'Klikni') + ' dok je u zraku.'
      : DR.ty !== t.y
        ? 'To je bio drugi šut. Gađaj ' + (t.y === 0 ? 'u sam gol.' : 'označeno polje.')
        : DR.q <= 0.85
          ? 'Čekaj da rub ekrana pozeleni, pa tek onda ' + (touch ? 'tapni.' : 'klikni.')
          : 'Bilo je blizu, probaj opet.',
  );
}
function tutDone() {
  on = false;
  TU = null;
  mode = 'igra';
  S = E = PEN = DR = null;
  B.f = null;
  view = 'side';
  all.forEach((p) => {
    p.off = false;
    p.mood = null;
    p.h = p.vx = p.vz = 0;
    p.c.g.visible = p.c.sh.visible = true;
  });
  reset();
  $('tu').hidden = $('hud').hidden = true;
  $('gl').classList.remove('on');
  $('et').textContent = 'Spreman si!';
  $('ef').textContent = '';
  $('en').textContent = 'Prošao si sve korake. Vrijeme je za pravu tekmu.';
  $('es').innerHTML = $('mvp').innerHTML = '';
  $('eb').className = 'solo';
  $('ag').textContent = 'Utakmica';
  $('end').hidden = false;
}
/* ---------- vježbanje ---------- */
const OPT = {
  sut: [
    ['Golman', ['miješano', 'ostaje', 'izlazi'], 'gol'],
    ['Blok', ['nema', 'jedan'], 'blok'],
    ['Pozicija', ['sve', 'krilo', 'vanjski'], 'poz'],
  ],
  gol: [
    ['Šutevi', ['svi', 'jaki', 'od poda', 'lob'], 'tip'],
    ['Brzina', ['sporo', 'normalno', 'brzo'], 'brz'],
    ['Pozicija', ['sve', 'krilo', 'vanjski'], 'poz'],
  ],
};
function optUi() {
  const l = OPT[mode];
  $('opt').hidden = !l;
  if (l) l.forEach((o, i) => ($('o' + (i + 1)).innerHTML = o[0] + ': <b>' + o[1][O[o[2]]] + '</b>'));
}
[0, 1, 2].forEach(
  (i) =>
    ($('o' + (i + 1)).onclick = (e) => {
      const o = OPT[mode][i];
      O[o[2]] = (O[o[2]] + 1) % o[1].length;
      optUi();
      e.currentTarget.blur();
    }),
);
function hudUi() {
  $('e0').textContent = mode === 'igra' ? 'Mi' : kd() === 'sut' ? 'Golovi' : 'Obrane';
  $('e1').textContent = mode === 'igra' ? 'Gosti' : 'od';
  $('s0').textContent = score[0];
  $('s1').textContent = score[1];
  optUi();
}
function drill() {
  S = E = PEN = null;
  dead = stopT = 0;
  B.f = null;
  after = null;
  hold = 0;
  all.forEach((p) => {
    p.mood = null;
    p.vx = p.vz = p.h = p.stun = p.rel = 0;
  });
  const sh = kd() === 'sut',
    me = sh ? A[1] : Bt[1],
    s = sh ? 1 : -1,
    wg = !TU && (O.poz === 1 || (O.poz === 0 && Math.random() < 0.36)),
    z = wg ? pick([-5.75, 5.75]) : pick([-3.4, -1.8, 0, 1.8, 3.4]) + rnd(-0.4, 0.4),
    x = s * (GX - (wg ? rnd(2.6, 3.1) : rnd(6.9, 7.8) - Math.abs(z) * 0.15));
  [...squad(0), ...squad(1)].forEach((p) => {
    p.off = p !== me;
    p.out = 0;
  });
  if (sh && O.blok) {
    const b = Bt[1];
    b.off = false;
    b.x = x + 1.5;
    b.z = z * 0.8 + rnd(-0.5, 0.5);
    b.yaw = -Math.PI / 2;
  }
  [...squad(0), ...squad(1)].forEach((p) => (p.c.g.visible = p.c.sh.visible = !p.off));
  me.x = x;
  me.z = z;
  me.yaw = (s * Math.PI) / 2;
  give(me, 9);
  poss = sh ? 0 : 1;
  ctrl = A[1];
  view = sh ? 'shoot' : 'gk';
  const k = kp[sh ? 1 : 0];
  k.x = k.b = 0;
  k.y = 1.1;
  k.d = 0.6;
  k.th = angTo(me, s);
  gf(k, sh ? 1 : 0);
  want.z = 0;
  want.y = 1.1;
  want.m = false;
  DR = { t: 0, w: true, r: null, e: 0 };
  drawStick();
}
function drillStep(dt, rdt) {
  if (TU && TU.done) {
    TU.done -= rdt;
    if (TU.done <= 0) return tutNext();
  }
  if (kd() === 'polje') return tutField(dt);
  if (DR) DR.d = Math.max(DR.d || 0, kp[0].d);
  [...field(0), ...field(1)].forEach((p) => go(p, 0, 0, 0, dt));
  if (S) return shotStep(dt);
  if (E) return botShotStep(dt);
  if (DR.w) {
    DR.t += rdt;
    if (DR.t > 0.75) {
      DR.w = false;
      if (kd() === 'sut') {
        tryShot();
        if (TU && S) {
          S.plan = 'stay';
          S.rs = 0.1;
          S.tr = 0;
          S.read = false;
          S.sway = 0;
          S.out = ST[TU.i].y === 2 ? 1 : 0;
        }
      } else botShot(B.by);
    }
    return;
  }
  if (B.mode === 'shot') return;
  DR.e += rdt;
  if (DR.e > 1.15 && !(TU && TU.done)) drillEnd();
}
function drillEnd() {
  if (TU) return tutEnd();
  score[1]++;
  if (kd() === 'sut' ? DR.r === 0 : DR.r === null) score[0]++;
  hudUi();
  drill();
}
// smjer skoka: s vanjske pozicije prema golu, s krila prema sredini da se otvori kut
function leap(p, s, dt) {
  const wg = Math.abs(Math.atan2(p.z, Math.abs(s * GX - p.x))) > 0.72,
    tx = wg ? s * (GX - 3.9) : s * GX,
    tz = wg ? p.z * 0.25 : 0,
    n = Math.hypot(tx - p.x, tz - p.z) || 1,
    v = wg ? 3 : 1.5;
  p.x += ((tx - p.x) / n) * v * dt;
  p.z += ((tz - p.z) / n) * v * dt;
}
function botShot(p, pen) {
  want.m = false;
  hold = 0;
  E = { p, pen, zi: !pen && zicer(p, 0), t: 0, fake: Math.random() < 0.15 + LV().um * 0.35 };
  // i protivnici nekad opale s poda, bez skoka: manje vremena, ali ide niže i lakše se blokira
  E.gr =
    !pen &&
    mode === 'igra' &&
    !p.piv &&
    !atWing(p) &&
    Math.hypot(p.x + GX, p.z) > 6.2 &&
    d2(near(field(0), p), p) > 1.3 &&
    Math.random() < LV().gs;
  if (E.gr) E.fake = false;
  E.pre = E.pre0 = pen ? 0.35 : mode === 'igra' ? (seenGk++ < 3 ? 1.5 : 1.05) * LV().pre : 0.6;
  view = 'gk';
  sweep(1600, 300);
  blip();
  buzz([25, 40, 25]);
  const k = kp[0];
  if (!pen) {
    k.x = k.b = 0;
    k.y = 1.1;
    want.z = 0;
    want.y = 1.1;
    if (mode === 'igra') {
      shout(
        'Brani!',
        '#f4f7ff',
        p.piv ? 'Pivot s crte' : Math.abs(p.z) > 4 ? 'Šut s krila' : E.zi ? 'Zicer' : 'Šut izvana',
      );
    }
  }
  if (pen) return;
  if (E.gr) {
    E.pre = E.pre0 = E.pre * 0.8;
    if (mode === 'igra') shout('Brani!', '#f4f7ff', 'Šut s poda');
  }
  if (E.zi && Math.abs(p.z) < 4) tip('iz', touch ? 'Drži Izađi i zatvori kut' : 'Drži klik i zatvori kut', 3);
  else if (tips.gk) tip('leg', 'Dolje u stranu ide noga', 3);
  else tip('gk', 'Ruke na crveni krug', 3);
}
let pv = 'side',
  seenGk = 0,
  RD = 0;
function botShotStep(dt) {
  const p = E.p,
    g = -GX;
  if (E.pre > 0) {
    E.pre -= RD;
    look(p, g, 0, RD);
    return;
  }
  const u = (E.t += dt) / T_AIR;
  if (E.gr) {
    go(p, -GX - p.x, -p.z, 2.4, dt);
    p.stp = 0.45;
  } else if (!E.pen) {
    p.h = 0.68 * 4 * u * (1 - u);
    leap(p, -1, dt);
  }
  look(p, g, 0, dt * 2);
  if (E.t >= (E.gr ? 0.26 : E.fake ? 0.52 : 0.4)) {
    const k = kp[0],
      L = LV(),
      q = aimBot(k),
      fix = kd() === 'gol' && O.tip ? [0, 0, 1, 2][O.tip] : -1,
      ty = fix < 0 ? q.ty : fix;
    p.rel = 0.5;
    if (fix >= 0 && q.ty !== fix) {
      q.y = pick([0.32, 1.05, 1.72]);
      q.arm = null;
    }
    // bolji strijelac gađa bliže stativi i manje griješi, branič uz njega mu kvari preciznost
    const pr = E.pen ? 0 : cl((1.7 - d2(near(field(0), p), p)) / 1.2, 0, 1) * 0.08,
      er = L.er + pr,
      z = q.s * (ty === 2 ? rnd(0.3, 0.8) : L.co - Math.abs(bell()) * 0.1) + bell() * er,
      y = ty === 2 ? rnd(1.05, 1.35) : ty === 1 ? rnd(0.5, 1.2) : Math.max(0.16, q.y + bell() * (0.06 + er * 0.7)),
      du =
        (E.pen ? rnd(0.56, 0.65) : rnd(0.6, 0.86) * cl(Math.hypot(g - p.x, p.z) / 7.2, 0.92, 1.08)) *
        (kd() === 'gol' ? [1.5, 1, 0.82][O.brz] : L.du);
    fire(p, V(g, y, z), 0, du * [1, 1.12, 1.55][ty], ty);
    B.f.gr = E.gr;
    B.f.arm = shotBy.arm = q.arm;
    B.f.pen = E.pen;
    if (ty === 2 && mode !== 'tut') shout('Lob!', '#a9b8e0', k.d > 1.2 ? 'Natrag na crtu' : 'Ruke gore');
    E = null;
  }
}
const hand = (p) => {
  p.c.g.updateMatrixWorld();
  const j = p.c.j;
  // u zrcalnoj varki lopta je u lijevoj ruci
  return p.c.g.localToWorld(
    j.rh
      .clone()
      .lerp(j.lh, p.lk || 0)
      .add(V(0, 0.13, 0.07)),
  );
};
function fire(p, to, v, dur, type = 0) {
  p.db = 0;
  const a = hand(p),
    s = Math.sign(to.x),
    k = kp[p.t ? 0 : 1],
    f = {
      a,
      to,
      s,
      type,
      t: 0,
      u: 0,
      by: p,
      dur: dur || (type === 2 ? 0.8 + a.distanceTo(to) * 0.028 : a.distanceTo(to) / v),
      cv: type ? 0 : rnd(-0.3, 0.3),
    };
  cross(f, k);
  f.kmh = Math.round((a.distanceTo(to) / f.dur) * (p.t ? 7.4 : 4.6) * rnd(0.95, 1.05));
  add(p, 's');
  shotBy = {
    p,
    kmh: f.kmh,
    t: time,
    as: lastP && lastP.b === p && lastP.a.t === p.t && time - lastP.t < 7 ? lastP.a : null,
  };
  B.f = f;
  B.mode = 'shot';
  B.kd = false;
  B.lt = p.t;
  thud(170, 0.6, 0.4);
  tr.forEach((m) => {
    m.visible = true;
    m.position.copy(a);
  });
  if (!calm) shake = 0.06;
}
// Putanja šuta: otpor zraka usporava loptu, a gravitacija je spušta. Isti račun vrijedi za sva tri šuta.
const DRAG = 0.22,
  ease_ = (u) => (1 - Math.exp(-DRAG * u)) / (1 - Math.exp(-DRAG)),
  unease = (q) => -Math.log(1 - q * (1 - Math.exp(-DRAG))) / DRAG,
  UB = 0.66; // dio puta do odskoka kod šuta od poda
function at(f, u, o) {
  const w = ease_(u),
    g = 4.9 * f.dur * f.dur;
  let y;
  if (f.type === 1) {
    const q = u < UB ? u / UB : (u - UB) / (1 - UB),
      l = u < UB ? UB : 1 - UB;
    y = (u < UB ? lerp(f.a.y, BR, q) : lerp(BR, f.to.y, q)) + g * l * l * q * (1 - q);
  } else y = lerp(f.a.y, f.to.y, u) + g * u * (1 - u);
  return o.set(lerp(f.a.x, f.to.x, w), y, lerp(f.a.z, f.to.z, w) + (f.cv || 0) * u * (1 - u));
}
const velAt = (f, u) => {
  const e = 0.01,
    a = at(f, u - e, V(0, 0, 0)),
    b = at(f, u, V(0, 0, 0));
  return b.sub(a).multiplyScalar(1 / (e * f.dur));
};
function touches(k, z, y, r) {
  const p = { z, y };
  if (Math.abs(z - k.b) < 0.25 && y < 1.74) return true;
  const ay = cl(k.y, 0.7, 1.35),
    dz = k.x - k.b,
    dy = k.y - ay,
    t = cl(((p.z - k.b) * dz + (p.y - ay) * dy) / (dz * dz + dy * dy || 1), 0, 1);
  return Math.hypot(p.z - k.x, p.y - k.y) < r || Math.hypot(p.z - k.b - dz * t, p.y - ay - dy * t) < 0.18;
}
function free(vx, vy, vz) {
  B.mode = 'free';
  B.t = 0;
  B.v.set(vx, vy, vz);
  B.f = null;
  B.live = null;
  hold = 0.45;
}
