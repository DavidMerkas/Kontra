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
    (FT && FT.wait) ||
    CT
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
  startVk(h, fx, fz, sd, 0.26, 0.36);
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
// Pokret varke: vf je lažni dio (zamah na krivu stranu), vb pravi prolaz. Slika dolazi iz snimljenog pokreta.
function startVk(h, fx, fz, sd, vf, vb) {
  h.vd = { fx, fz, px: -fz * sd, pz: fx * sd };
  h.vk = vf + vb;
  h.vb = vb;
  h.vf = vf;
  h.vs = h.vd.px * fz - h.vd.pz * fx > 0 ? 1 : -1; // prolazi li na svoju lijevu stranu
  h.vw = 1;
}
const faking = (h) => h.vk > (h.vb || 0);
function vkMove(h, dt, k) {
  h.vk -= dt;
  const v = h.vd,
    a = faking(h);
  go(
    h,
    a ? -v.px * 0.8 + v.fx * 0.2 : v.px * 0.72 + v.fx * 0.7,
    a ? -v.pz * 0.8 + v.fz * 0.2 : v.pz * 0.72 + v.fz * 0.7,
    (a ? 3.4 : 6.6) * k,
    dt,
  );
}
// gdje je u snimci: 0 do 0.44 je zamah, ostatak prolaz
const vkU = (h) =>
  faking(h) ? lerp(0.1, 0.44, 1 - (h.vk - h.vb) / h.vf) : lerp(0.44, 0.93, 1 - Math.max(0, h.vk) / h.vb);
function runBall(h, dt) {
  if (h.vk > 0) {
    vkMove(h, dt, 1);
    if (h.vk <= 0) h.bo = 0.5;
  } else {
    if (h.bo > 0) h.bo -= dt;
    go(h, inp.x, inp.z, h.bo > 0 ? 5.4 : inMatch() && ahead(h) === 0 ? 5.6 : 4.7, dt); // u kontri se trči brže
  }
}
// Varka protivnika: nagne se na krivu stranu, krug pocrveni. Tko tada stisne Kontakt ili potrči za njim, ostane na mjestu.
function botFeint(p, dt) {
  const L = LV();
  if (p.vk > 0) {
    const was = faking(p);
    vkMove(p, dt, 0.92 * L.sp);
    if (was && !faking(p)) {
      const o = p.vo,
        d = p.vd;
      if (o && !(o.stun > 0) && d2(o, p) < 2.4) {
        const me = o === ctrl;
        if (me ? -(o.vx * d.px + o.vz * d.pz) > 1.6 : Math.random() < L.fk) fooled(o, p, me);
      }
      press = 0;
    }
    if (p.vk <= 0) {
      p.think = Math.min(p.think, 0.08);
      p.go = 1.1; // prošao ga je, pa ide do kraja
      p.dt_ = 0;
    }
    return true;
  }
  p.fc = (p.fc || 0) - dt;
  const hs = HD && HD.v === p;
  if ((p.fc > 0 && !(hs && p.fc < 1.2)) || p.piv || (safe > 0 && !hs) || (FT && !FT.wait && FT.k)) return false;
  const o = near(field(0), p),
    d = d2(o, p),
    s = dir(1),
    gd = Math.hypot(p.x - s * GX, p.z);
  if (d < (hs ? 0.6 : 1) || d > 1.95 || gd > 10.5 || gd < 5.4 || o.stun > 0 || o.bt > time || !front(o, p))
    return false;
  if (Math.random() > L.fn * dt) return false;
  const n = gd || 1,
    fx = (s * GX - p.x) / n,
    fz = -p.z / n;
  let sd = Math.random() < 0.5 ? 1 : -1;
  if (Math.abs(p.z) > HW - 2.2) sd = fx * p.z > 0 ? -1 : 1; // uz crtu prolazi prema sredini
  startVk(p, fx, fz, sd, L.ft, 0.36);
  p.vo = o;
  p.fc = rnd(1.8, 3.2);
  o.bt = time + 6; // isti branič ne dobije dvije zaredom
  sweep(600, 1200, 0.12);
  if (o === ctrl) tip('bvk', 'Varka! Čekaj da krug opet pozeleni', 2);
  return true;
}
function fooled(o, h, me) {
  o.stun = 0.7;
  o.cut = 0;
  o.vx = -h.vd.px * 3.4;
  o.vz = -h.vd.pz * 3.4;
  if (!me) return;
  shout('Nasjeo si!', '#a9b8e0', 'Pričekaj zeleni krug');
  thud(80, 0.5, 0.4);
  buzz([20, 30, 20]);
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
    foul(q, p);
    return;
  }
  if (
    safe > 0 ||
    o.stun > 0 ||
    d > 1.5 ||
    (!clean(o, p) && !behind(o, p)) ||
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
// Loptu nitko ne može uzeti iz ruke: kontakt je uvijek faul i samo prekine napad, a s leđa je i karton.
// Lopta se osvaja presijecanjem dodavanja. Isti gumb, kad je napadač predaleko, izbaci braniča na put lopte.
const REACH = 1.7,
  CUTR = 0.95, // doseg ruku dok presijecaš
  HZ = [2.1, 1.6],
  front = (o, h) => {
    const g = -dir(o.t) * GX;
    return Math.abs(o.x - g) < Math.abs(h.x - g) + 0.15;
  },
  drib = (h) => (h.db || 0) > 0.5,
  // kontakt vrijedi tek kad ga već držiš ispred sebe
  clean = (o, h) => !!HD && HD.o === o && HD.v === h && HD.t > 0.3;

/* ---------- držanje ---------- */
// Branič koji stoji između napadača i gola drži ga rukama ispred sebe: napadač ne može naprijed i pomalo ide natrag.
// Izmakne mu se u stranu, varkom ili pasom. Isto vrijedi za obje ekipe.
let HD = null;
function guardStep(dt) {
  const v = B.mode === 'held' && !B.by.gk ? B.by : null;
  if (!v || S || E || v.vk > 0 || PEN || SO || (safe > 0.45 && !TU)) return (HD = null);
  const t = 1 - v.t,
    G = { x: dir(v.t) * GX, z: 0 },
    n = Math.hypot(G.x - v.x, v.z) || 1,
    gx = (G.x - v.x) / n,
    gz = -v.z / n;
  let b = null,
    bd = 1.3;
  for (const o of field(t)) {
    if (o.stun > 0 || o.fall > 0 || o.nh > time || o.cut > 0) continue;
    const dx = o.x - v.x,
      dz = o.z - v.z,
      d = Math.hypot(dx, dz),
      al = dx * gx + dz * gz,
      sd = Math.abs(dx * gz - dz * gx),
      me = o === ctrl && !t;
    if (d < bd && al > 0.3 && sd < (me ? 0.72 : 0.5) + (HD && HD.o === o ? 0.12 : 0)) {
      b = o;
      bd = d;
    }
  }
  if (!b) {
    if (HD && (HD.g += dt) > 0.1) HD = null;
    return;
  }
  if (!HD || HD.o !== b || HD.v !== v) HD = { o: b, v, t: 0, g: 0 };
  HD.t += dt;
  HD.g = 0;
  const me = b === ctrl && !t,
    lim = me ? 99 : t ? LV().hd : 1.1;
  if (HD.t > lim) {
    b.nh = time + 1.3; // predugo ga drži pa popusti
    HD = null;
    return;
  }
  // guraš jače ako gljivicu držiš prema njemu
  const into = me ? -(inp.x * gx + inp.z * gz) : 0.4,
    push = 0.35 + Math.max(0, into) * 1.1,
    vn = v.vx * gx + v.vz * gz,
    cap = v.t ? 0.3 : 0.7;
  if (vn > cap) {
    v.vx -= gx * (vn - cap);
    v.vz -= gz * (vn - cap);
  }
  v.x -= gx * push * dt;
  v.z -= gz * push * dt;
  if (v.t) press = Math.min(0.9, press + dt * 0.5);
  if (!me && !v.t && HD.t > 0.5) tip('drz', 'Drži te! Varaj ili dodaj', 2);
  if (me && HD.t > 0.2) tip('dr2', 'Držiš ga! Prati ga gljivicom', 2.5);
}
const canDef = () =>
    poss === 1 &&
    !CT &&
    !S &&
    !E &&
    !PEN &&
    !SO &&
    !(dead > 0) &&
    !(stopT > 0) &&
    !(FT && (FT.wait || FT.tm < 0.7)) &&
    view === 'side',
  canContact = () => canDef() && B.mode === 'held' && !B.by.gk;
// najbliža točka na preostalom putu dodavanja, ako je branič stigne presjeći
function cutAt(p) {
  if (B.mode !== 'pass' || B.to.t === p.t) return null;
  const x = B.to.x - B.p.x,
    z = B.to.z - B.p.z,
    k = cl(((p.x - B.p.x) * x + (p.z - B.p.z) * z) / (x * x + z * z || 1), 0, 0.92),
    q = { x: B.p.x + x * k, z: B.p.z + z * k };
  return d2(q, p) < 1.6 ? q : null;
}
function contact() {
  const p = ctrl;
  if (duelCd > 0 || !canDef() || p.stun > 0) return;
  duelCd = 0.9;
  sweep(500, 1200, 0.14);
  const h = B.mode === 'held' && !B.by.gk ? B.by : null,
    near_ = h && d2(p, h) <= REACH,
    q = near_ ? h : cutAt(p) || h || B.p,
    d = d2(p, q) || 1;
  p.vx += ((q.x - p.x) / d) * (near_ ? 6 : 9);
  p.vz += ((q.z - p.z) / d) * (near_ ? 6 : 9);
  if (near_ && !TU && h.vk > 0 && faking(h)) return fooled(p, h, true);
  if (!near_) {
    p.cut = 0.42; // promašaj te na trenutak ostavi na mjestu
    return;
  }
  const ok = clean(p, h);
  if (!TU) {
    if (ok || behind(p, h)) return foul(p, h);
    // skočio je na njega, a nije ga držao: napadač se izvuče
    p.stun = 0.5;
    tip('prvo', 'Prvo stani ispred njega, pa Kontakt kad pozeleni', 2.5);
    return;
  }
  if (ST[TU.i].f !== 'kont') return;
  if (behind(p, h)) return tutUi('Bio si iza njega, za to ide karton. Dođi mu sprijeda.');
  if (!ok) return tutUi('Prerano! Stani ispred njega dok ga ruke ne uhvate i krug ne pozeleni.');
  thud(110, 0.6, 0.4);
  p.vx = p.vz = h.vx = h.vz = 0;
  tutOk();
}
function cutStep(rdt) {
  for (const p of field(0))
    if (p.cut > 0) {
      p.cut -= rdt;
      if (p.cut <= 0) p.stun = Math.max(p.stun || 0, 0.35);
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
  // uporno fauliranje istog igrača također se kazni
  const often = mode === 'igra' && !hard && (o.nf = (o.nf || 0) + 1) % 4 === 0;
  if (hard || often) {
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
  o.cut = 0;
  const pas = !pen && pasFoul(v.t);
  shout(
    pen ? 'Sedmerac!' : pas ? 'Pasiv!' : 'Faul!',
    (v.t === 0) !== pas ? '#f4f7ff' : '#a9b8e0',
    pas ? pasSub() : nameOf(o) + (pen ? '' : v.t ? ', lopta gostima' : ', tvoja lopta'),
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
