// Varka, kontakt i prekršaji

/* ---------- varka ---------- */
// Lažni korak u jednu stranu pa prodor u drugu. Uspije samo na pravoj udaljenosti od braniča; isti branič ne nasjeda dvaput zaredom.
const VK = [0.95, 2.35];
let vkCd = 0;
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
    h.stun > 0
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
  vkCd = ok ? 1.4 : 2;
  sweep(700, 1500, 0.16);
  buzz(15);
  if (ok) {
    o.vt = time + 7;
    o.stun = 0.75;
    o.vx = -h.vd.px * 4.2;
    o.vz = -h.vd.pz * 4.2;
    press = 0;
    blip();
    cheer = Math.max(cheer, 0.5);
    if (TU) tutOk();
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
// S leđa ili u skoku je uvijek karton, a blizu gola i sedmerac. Sprijeda je samo slobodan udarac.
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
function foul(o, v, air) {
  const s = dir(v.t),
    gd = Math.hypot(s * GX - v.x, v.z),
    hard = air || !front(o, v),
    pen = air || (hard && gd < 8.4);
  whistle(0.5);
  thud(110, 0.6, 0.4);
  buzz(60);
  v.stun = 0.5;
  press = 0;
  if (!calm) shake = 0.1;
  let sub = pen ? 'Sedmerac!' : 'Faul!';
  if (hard) {
    o.cards++;
    if (o.cards > 1 && !squad(o.t).some((p) => p.out > 0)) {
      o.cards = 0;
      o.out = 18;
      o.c.g.visible = o.c.sh.visible = false;
      sub = pen ? 'Sedmerac! Van!' : 'Isključenje!';
      if (ctrl === o) ctrl = near(field(0), v);
    } else if (o.cards === 1) sub = pen ? 'Sedmerac! Žuti!' : 'Žuti karton!';
  }
  shout(sub, v.t === 0 ? '#f4f7ff' : '#a9b8e0');
  stopT = 1.1;
  after = pen
    ? () => penalty(v)
    : () => {
        give(v, 1.4);
        possT = 0;
        for (const p of field(1 - v.t)) {
          const d = d2(p, v) || 0.1;
          if (d < 2.4) {
            p.x += ((p.x - v.x) / d) * (2.4 - d);
            p.z += ((p.z - v.z) / d) * (2.4 - d);
            p.stun = 0.35;
          }
        }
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
    tip(0, 'Njihov sedmerac. Pripremi se!', 2);
  } else {
    ctrl = v;
    tip(0, touch ? 'Kad pozeleni, tapni kut gola' : 'Kad pozeleni, klikni kut gola', 6);
  }
}
