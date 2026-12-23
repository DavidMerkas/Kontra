// Varka, kontakt i prekršaji

/* ---------- varka ---------- */
// Lažni korak u jednu stranu pa prodor u drugu. Uspije samo na pravoj udaljenosti od braniča; isti branič ne nasjeda dvaput zaredom.
const VK = [0.95, 2.35];
let vkCd = 0,
  vkM = 1;
const vkFor = () => {
  const h = B.by;
  if (
    !on ||
    poss !== 0 ||
    B.mode !== 'held' ||
    h.t ||
    h.gk ||
    S ||
    E ||
    PEN ||
    SO ||
    dead > 0 ||
    stopT > 0 ||
    view !== 'side' ||
    h.vk > 0 ||
    h.stun > 0 ||
    (FT && FT.wait)
  )
    return null;
  const l = field(1).filter((o) => (o.x - h.x) * (GX - h.x) + (o.z - h.z) * -h.z > -0.5);
  return l.length ? near(l, h) : NIL;
};
const vkOk = (o) => !!o && o !== NIL && !(o.stun > 0) && !(o.vt > time) && d2(o, B.by) > VK[0] && d2(o, B.by) < VK[1];
function feint() {
  const o = vkFor(),
    h = B.by;
  if (!o || vkCd > 0) return;
  const ok = vkOk(o),
    d = d2(o, h);
  let fx = GX - h.x,
    fz = -h.z;
  const n = Math.hypot(inp.x, inp.z);
  if (n > 0.3 && inp.x > -0.3) {
    fx = inp.x / n;
    fz = inp.z / n;
  } else {
    const m = Math.hypot(fx, fz) || 1;
    fx /= m;
    fz /= m;
  }
  let sd = (o.x - h.x) * -fz + (o.z - h.z) * fx > 0 ? -1 : 1;
  if (Math.abs(h.z) > HW - 1.4) sd = fx * sd * h.z > 0 ? -sd : sd;
  h.vk = 0.46;
  h.vd = { fx, fz, px: -fz * sd, pz: fx * sd };
  vkCd = vkM = ok ? 1.4 : 2;
  sweep(700, 1500, 0.16);
  buzz(15);
  if (ok) {
    o.vt = time + 7;
    const top = d > 1.2 && d < 1.8 && Math.hypot(h.vx, h.vz) > 2.6;
    o.stun = top ? 1.25 : 0.6;
    if (top && mode === 'igra') {
      o.fall = 1.25;
      slowT = calm ? 0 : 0.4;
      thud(80, 0.5, 0.5);
    }
    o.vx = -h.vd.px * 4.2;
    o.vz = -h.vd.pz * 4.2;
    press = 0;
    blip();
    cheer = Math.max(cheer, 0.5);
    if (TU) tutOk();
    else if (top) shout('Na podu!', '#3dff7c', 'Savršena varka');
    else shout('Varka!', '#3dff7c');
  } else {
    if (d < VK[0]) press = Math.min(1, press + 0.35);
    const why =
      d < VK[0]
        ? 'Preblizu! Varaj prije nego te dohvati'
        : d > VK[1]
          ? 'Predaleko, branič nije reagirao'
          : 'Isti branič ne nasjeda dvaput zaredom';
    if (TU) tutUi(why + '. Čekaj zeleni krug.');
    else tip(0, why, 1.6);
  }
}
function runBall(h, dt) {
  if (h.vk > 0) {
    h.vk -= dt;
    const v = h.vd,
      a = h.vk > 0.3;
    go(
      h,
      a ? -v.px * 0.9 + v.fx * 0.15 : v.px * 0.7 + v.fx * 0.72,
      a ? -v.pz * 0.9 + v.fz * 0.15 : v.pz * 0.7 + v.fz * 0.72,
      a ? 5.2 : 7,
      dt,
    );
    if (h.vk <= 0) h.bo = 0.5;
  } else {
    if (h.bo > 0) h.bo -= dt;
    go(h, inp.x, inp.z, h.bo > 0 ? 5.4 : 4.7, dt);
  }
}

/* ---------- kontakt botova ---------- */
// Bot se najavi (crveni krug), pa krene na tebe. Ako se makneš ili ga prevariš varkom, promaši i ostane na mjestu.
function tackle(o, p, dt) {
  const d = d2(o, p);
  if (TK) {
    if (TK.o.stun > 0 || time - TK.at > 0.6) {
      TK = null;
      return;
    }
    press = Math.max(press, 0.7);
    TK.t -= dt;
    if (TK.t > 0) return;
    const q = TK.o,
      e = d2(q, p);
    TK = null;
    if (e > 1.45 || p.vk > 0) {
      q.stun = 0.6;
      press = 0;
      return;
    }
    clean(q, p) && Math.random() < 0.4 ? steal(q, p) : foul(q, p);
    return;
  }
  if (
    safe > 0 ||
    o.stun > 0 ||
    d > 1.5 ||
    p.vk > 0 ||
    Math.random() > LV().ta * dt * (Math.hypot(p.vx, p.vz) > 2 ? 1.5 : 1)
  )
    return;
  TK = { o, t: 0.3, at: time };
  o.vx += ((p.x - o.x) / (d || 1)) * 4.5;
  o.vz += ((p.z - o.z) / (d || 1)) * 4.5;
  sweep(420, 900, 0.12);
}

/* ---------- kontakt i prekršaji ---------- */
// Kontakt bez sreće: čisto je samo sprijeda (između igrača i svog gola) i dok je lopta pri podu.
const REACH = 2.1,
  front = (o, h) => {
    const g = -dir(o.t) * GX;
    return Math.abs(o.x - g) < Math.abs(h.x - g) + 0.15;
  },
  lowAt = (t) => Math.abs((((t % 1) + 1) % 1) - 0.5) > 0.268,
  drib = (h) => (h.db || 0) > 0.5,
  HZ = [2.1, 1.6];
const clean = (o, h, g = 0) =>
  front(o, h) && drib(h) && (lowAt(h.dt) || (g > 0 && (lowAt(h.dt - g * HZ[h.t]) || lowAt(h.dt + g * HZ[h.t]))));
const canContact = () =>
  poss === 1 &&
  B.mode === 'held' &&
  !B.by.gk &&
  !S &&
  !E &&
  !PEN &&
  !SO &&
  !(dead > 0) &&
  !(stopT > 0) &&
  !(FT && FT.wait) &&
  view === 'side';
function badContact(p, h) {
  if (TU)
    tutUi(
      front(p, h)
        ? 'Krug je bio crven. Čekaj da lopta krene prema podu i krug pozeleni.'
        : 'Bio si iza njega, to je faul. Dođi mu sprijeda.',
    );
  else foul(p, h);
}
function contact() {
  const h = B.by,
    p = ctrl;
  if (duelCd > 0 || !canContact() || p.stun > 0) return;
  duelCd = 0.7;
  const d = d2(p, h);
  sweep(500, 1200, 0.14);
  p.vx += ((h.x - p.x) / (d || 1)) * 6;
  p.vz += ((h.z - p.z) / (d || 1)) * 6;
  if (d > REACH) {
    p.stun = 0.22;
    return;
  }
  if (clean(p, h, LV().ct)) return steal(p, h);
  if (front(p, h) && drib(h)) {
    duelQ = 0.18;
    return;
  }
  badContact(p, h);
}
function contactQ(rdt) {
  if (duelQ <= 0) return;
  duelQ -= rdt;
  const h = B.by;
  if (!canContact() || h.t === 0 || d2(ctrl, h) > REACH + 0.35) {
    duelQ = 0;
    return;
  }
  if (clean(ctrl, h)) {
    duelQ = 0;
    steal(ctrl, h);
  } else if (duelQ <= 0 || !front(ctrl, h)) {
    duelQ = 0;
    badContact(ctrl, h);
  }
}
// Tko je kriv i koliko: sprijeda i sa strane je slobodno bacanje, s leđa i karton.
// Sedmerac je samo kad prekršaj sruši čist zicer: blizu gola, a ispred nema više nijednog braniča.
const behind = (o, v) => {
    const gx = dir(v.t) * GX - v.x,
      gz = -v.z;
    return ((o.x - v.x) * gx + (o.z - v.z) * gz) / ((Math.hypot(gx, gz) || 1) * (d2(o, v) || 1)) < -0.4;
  },
  clearShot = (o, v) => {
    const g = { x: dir(v.t) * GX, z: 0 };
    return (
      Math.hypot(g.x - v.x, v.z) < 7.4 &&
      lane(
        v,
        g,
        field(1 - v.t).filter((p) => p !== o),
      ) > 0.8
    );
  };
function foul(o, v, air) {
  const hard = air || behind(o, v),
    pen = hard && clearShot(o, v);
  whistle(0.5);
  thud(110, 0.6, 0.4);
  buzz(60);
  press = 0;
  v.h = 0;
  if (!calm) shake = 0.1;
  let card = '';
  if (hard) {
    o.cards++;
    if (o.cards > 1 && !squad(o.t).some((p) => p.out > 0)) {
      o.cards = 0;
      o.out = 18;
      o.c.g.visible = o.c.sh.visible = false;
      card = 'isključenje';
      if (ctrl === o) ctrl = near(field(0), v);
    } else if (o.cards === 1) card = 'žuti karton';
  }
  if (M && !SO) M.fo[o.t]++;
  shout(
    pen ? 'Sedmerac!' : 'Faul!',
    v.t === 0 ? '#f4f7ff' : '#a9b8e0',
    nameOf(o) + (pen ? '' : v.t ? ', lopta gostima' : ', tvoja lopta'),
    card === 'isključenje' ? 2 : card ? 1 : 0,
  );
  stopT = pen ? 1.3 : 0.95;
  v.vx = v.vz = 0;
  if (mode === 'igra') grab(o, v);
  if (pen) {
    after = () => {
      GRB = null;
      penalty(v);
    };
    return;
  }
  // blizu gola se ekipe slože i bira se akcija, daleko od gola samo se brzo nastavi
  const near_ = mode === 'igra' && Math.hypot(dir(v.t) * GX - v.x, v.z) < 10.5 && !o.gk;
  after = () => {
    GRB = null;
    if (near_) return setUp(v);
    // daleko od gola: protivnici se samo odmaknu i igra ide dalje
    stopT = 0.65;
    AUT = { p: v, x: v.x, z: v.z };
    after = () => {
      give(v, 1.4);
      possT = Math.min(possT, 1);
    };
  };
}
function penalty(v) {
  const s = dir(v.t);
  give(v, 9);
  v.x = s * (GX - 5.2);
  v.z = v.h = v.vx = v.vz = 0;
  v.stun = 0;
  v.yaw = (s * Math.PI) / 2;
  [...field(0), ...field(1)].forEach((p, i) => {
    if (p !== v) {
      p.x = s * (GX - 7.6 - (i % 2) * 0.8);
      p.z = (p.piv ? -1.5 : p.lane * 3.2 || 1.5) + (p.t ? 0.9 : -0.9);
      p.vx = p.vz = 0;
    }
  });
  PEN = { p: v, t: 0 };
  view = v.t ? 'gk' : 'shoot';
  hold = 0;
  if (v.t) {
    const k = kp[0];
    k.x = k.b = 0;
    k.y = 1;
    want.z = 0;
    want.y = 1;
    tip(0, 'Njihov sedmerac', 2);
  } else {
    ctrl = v;
    tip(0, touch ? 'Na zeleno tapni kut gola' : 'Na zeleno klikni kut gola', 6);
  }
}
