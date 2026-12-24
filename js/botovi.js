// Odluke botova: napad, obrana, pivot

/* ---------- mozak botova ---------- */
// Pivot stoji na crti i traži rupu: mjesto na luku do kojeg je put lopte najčišći. Leđima je golu i diže ruku kad je sam.
const arcX = (z) => {
  const q = cl(Math.abs(z) - 1.5, 0, 3.6);
  return Math.sqrt((ZR + 0.42) ** 2 - q * q);
};
function pivot(p, s, t, dt) {
  p.pt = (p.pt || 0) - dt;
  if (p.pt <= 0 || p.pz == null) {
    p.pt = rnd(0.45, 0.75);
    let b = -9;
    for (const z of [-2.8, -1.6, -0.5, 0.5, 1.6, 2.8]) {
      const q =
        Math.min(lane(B.p, { x: s * (GX - arcX(z)), z }, field(1 - t)), 1.3) - Math.abs(z - p.z) * 0.28 + rnd(0, 0.15);
      if (q > b) {
        b = q;
        p.pz = z;
      }
    }
  }
  const far = s * (s * GX - p.x) > 7;
  run(p, s * (GX - arcX(p.pz)), p.pz, far ? 4.4 * (t ? LV().sp : 1) : 2.5, dt);
}
// Tri vanjska: lijevi, srednji i desni drže širinu i ulaze iz zaleta. Bočni povremeno istrče u kut na krilo pa se vrate.
const WING = [2.9, 6]; // krilo: koliko od crte gola i koliko u stranu
const atWing = (p) => Math.abs(p.z) > 5 && GX - Math.abs(p.x) < 5.2;
function back(p, s, t, dt) {
  const v = t ? LV().sp : 1,
    mk = T[1 - t][p.lane + 1],
    o = near(field(1 - t), p),
    set = s * B.p.x > 2.5 && !(FT && FT.wait);
  // golman ima loptu: bočni sprintaju naprijed, srednji se nudi za kratki pas
  if (outlet(t) && s * p.x < 7.5)
    return p.lane
      ? run(p, s * (GX - 6), p.lane * 4.9, 6.2 * v, dt)
      : run(p, cl(B.p.x + s * 7.5, -6, 6), (T[t][3].z > 0 ? -1 : 1) * 1.5, 5 * v, dt);
  // čist put ispred sebe: kontra, trči ravno na gol
  if (s * p.x < 8 && s * mk.x < s * p.x - 0.6 && s * o.x < s * p.x + 0.4)
    return run(p, s * (GX - 5.8), p.lane * 3.4, 5.6 * v, dt);
  if (p.lane) {
    if (p.wr > 0) {
      p.wr -= dt;
      return run(p, s * (GX - WING[0]), p.lane * WING[1], 5.4 * v, dt);
    }
    if (set) p.wt = (p.wt == null ? rnd(2, 5) : p.wt) - dt;
    // branič mu je otišao pomoći drugome: odmah trči u prazan kut
    if (set && p.wt > 0.2 && d2(mk, p) > 2.6 && Math.abs(mk.z) < Math.abs(p.z) - 1.6) p.wt = 0;
    if (p.wt <= 0) {
      p.wt = rnd(4.5, 8);
      if (!field(t).some((q) => q.wr > 0)) p.wr = rnd(1.7, 2.4);
    }
  }
  const w = Math.sin(time * 1.5 + p.lane * 2.1 + t);
  let z = p.lane * 4.2 + w * 0.35;
  if (d2(o, p) < 1.6) z += (Math.sign(p.z - o.z) || 1) * 0.9;
  run(p, s * (GX - (p.lane ? 8.3 : 8.9) - w * 0.75), z, 4.3 * v, dt);
}
function attackers(t, dt) {
  const s = dir(t);
  for (const p of field(t)) {
    if (p === B.by && B.mode === 'held') continue;
    if (p === ctrl && t === 0 && B.mode === 'pass') {
      run(p, p.x + inp.x * 2, p.z + inp.z * 2, 3, dt);
      continue;
    }
    if ((S && S.p === p) || (E && E.p === p)) continue;
    if (playMove(p, t, dt)) continue;
    if (p.piv) {
      pivot(p, s, t, dt);
      continue;
    }
    back(p, s, t, dt);
  }
}
// Pomaganje: kad je branič prevaren, susjed uskoči pred loptu, a prevareni preuzme njegovog igrača.
const HLP = [null, null];
function helper(t, dt) {
  const own = -dir(t),
    h = B.mode === 'held' && B.by.t !== t && !B.by.gk ? B.by : null;
  let q = HLP[t];
  if (!h || (q && q.h !== h) || Math.hypot(h.x - own * GX, h.z) > 9.2) return (HLP[t] = null);
  const G = { x: own * GX, z: 0 },
    gd = d2(h, G),
    l = field(t),
    mk = l.find((p) => marks(p, t) === h),
    past = !mk || mk.stun > 0 || mk.block > 0 || (d2(mk, G) > gd + 0.25 && d2(mk, h) > 0.8);
  if (!q) {
    if (!past) return null;
    q = HLP[t] = { h, mk, w: t ? LV().hp : 0.35, p: null, t: 0 };
  }
  if (q.p) {
    q.t += dt;
    if (q.t > 3 || q.p.stun > 0) return (HLP[t] = null);
    return q;
  }
  if (!past) return (HLP[t] = null);
  q.w -= dt;
  if (q.w <= 0) {
    const k = { x: h.x + ((G.x - h.x) / gd) * 1.3, z: h.z - (h.z / gd) * 1.3 };
    const c = l.filter((p) => p !== mk && !(p.stun > 0) && !(p.block > 0) && !(p === ctrl && t === 0));
    if (c.length) {
      q.p = c.reduce((a, b) =>
        d2(b, k) + (marks(b, t).piv ? 1.2 : 0) < d2(a, k) + (marks(a, t).piv ? 1.2 : 0) ? b : a,
      );
      q.m = marks(q.p, t);
    }
  }
  return q;
}
const marks = (p, t) => {
  const m = T[1 - t][p.piv ? 3 : p.lane + 1];
  return m.out > 0 ? near(field(1 - t), p) : m;
};
function defenders(t, dt) {
  const own = -dir(t),
    q = helper(t, dt);
  for (const p of field(t)) {
    const me = p === ctrl && t === 0;
    if (me && (inp.x || inp.z) && !S && !E) {
      p.idle = 0;
      go(p, inp.x, inp.z, 4.9, dt);
      continue;
    }
    // ako svog igrača ne vodiš, on se samo polako pomiče i protivnik ga lako prođe
    p.idle = me ? (p.idle || 0) + dt : 0;
    const lazy = p.idle > 0.6 ? 0.45 : 1;
    if (p.idle > 2 && B.by.t && d2(B.p, p) < 4) tip('idl', 'Vodi svog braniča, sam se slabo brani', 3);
    if (p.lag > 0) {
      p.lag -= dt;
      go(p, own * 0.6, 0, 2.2, dt);
      continue;
    }
    if (playDef(p, t, dt)) continue;
    let m = marks(p, t);
    if (q && q.p) m = p === q.p ? q.h : p === q.mk ? q.m : m;
    const hb = B.mode === 'held' && B.by === m,
      gd = Math.hypot(m.x - own * GX, m.z);
    // čuva li vanjskog bez lopte, drži se bliže crti i istrči tek kad mu dodaju
    const k = hb ? 0.75 : m.piv ? 1.5 : Math.max(1.5, gd - ZR - 1.9);
    let x = m.x + ((own * GX - m.x) / gd) * k,
      z = m.z - (m.z / gd) * k;
    if (Math.abs(m.x - own * GX) > 9.5) {
      x = own * (GX - (p.piv ? 6.2 : 7.6));
      z = m.z * 0.7;
    } else if (m.piv && !hb) {
      {
        const gx = B.p.x - m.x,
          gz = B.p.z - m.z,
          n = Math.hypot(gx, gz) || 1;
        x = m.x + (gx / n) * 0.8;
        z = m.z + (gz / n) * 0.8;
      }
      run(p, x, z, (t ? 4 : 3.3) * (t ? LV().sp : 1), dt);
      continue;
    }
    if (!t) {
      // suigrači kasne s reakcijom, pa brza promjena smjera otvori rupu
      const e = p.rx == null || Math.hypot(p.rx - x, p.rz - z) > 3 ? 1 : 1 - Math.exp(-dt / 0.2);
      p.rx = p.rx == null ? x : p.rx + (x - p.rx) * e;
      p.rz = p.rz == null ? z : p.rz + (z - p.rz) * e;
      x = p.rx;
      z = p.rz;
    }
    run(
      p,
      x,
      z,
      (own * (x - p.x) > 2.5 ? 5.2 : (hb ? (q && q.p === p ? 4.7 : 3.75) : 3.9) * lazy) * (t ? LV().sp : 1),
      dt,
    );
  }
}
function loose(dt) {
  for (const t of [0, 1]) {
    const n = near(field(t), B.p);
    for (const p of field(t)) {
      if (p === ctrl && t === 0 && (inp.x || inp.z)) go(p, inp.x, inp.z, 4.9, dt);
      else if (p === n) run(p, B.p.x + B.v.x * 0.25, B.p.z + B.v.z * 0.25, t ? 4.4 * LV().sp : 4.4, dt);
      else run(p, (t === poss ? 1 : -1) * dir(t) * (p.piv ? 6.8 : 4), p.lane * 4.2, 3.6, dt);
    }
  }
}
function botPiv(p, dt) {
  const s = dir(1),
    o = near(field(0), p),
    close = Math.hypot(p.x - s * GX, p.z) < 6.6;
  run(
    p,
    s * (GX - arcX(p.z)),
    p.z + (d2(o, p) < 1.3 ? (p.z > o.z ? 1 : -1) * 0.8 : 0),
    (close ? 2.6 : 3.9) * LV().sp,
    dt,
  );
  p.think -= dt;
  if (p.think <= 0) {
    p.think = LV().th;
    if (close && (lane(p, { x: s * GX, z: 0 }, field(0)) > 0.4 || B.t > 1.2 || PV.on)) return botShot(p);
    const ms = field(1).filter((m) => m !== p && lane(p, m, field(0)) > 0.9);
    if (ms.length) pass(p, pick(ms));
  }
}
// Napad jedan na jedan: ako vidi rupu, ide u nju; ako je nema, ide ravno na svog braniča i vara ga.
function drive(p, s, gd, dt) {
  const L = LV();
  p.dt_ = (p.dt_ || 0) - dt;
  if (p.go > 0) p.go -= dt;
  if (p.dt_ <= 0 || p.tz == null) {
    p.dt_ = rnd(0.25, 0.45);
    let b = -9;
    for (const z of [-4.2, -2.8, -1.4, 0, 1.4, 2.8, 4.2]) {
      const T_ = { x: s * (GX - arcX(z) - 0.5), z },
        g = lane(p, T_, field(0)),
        c = lane(T_, { x: s * GX, z: 0 }, field(0)),
        v = Math.min(g, 1.5) + Math.min(c, 1) * 0.5 - Math.abs(z) * 0.07 - d2(p, T_) * 0.05 + rnd(0, 0.12);
      if (v > b) {
        b = v;
        p.tz = z;
        p.gap = g;
      }
    }
  }
  const o = near(field(0), p);
  if (HD && HD.v === p) {
    // drže ga: ide u stranu i traži izlaz
    p.sw = (p.sw || 0) - dt;
    if (p.sw <= 0) {
      p.sw = rnd(0.4, 0.8);
      const f1 = lane(p, { x: s * GX, z: p.z + 2.5 }, field(0)),
        f2 = lane(p, { x: s * GX, z: p.z - 2.5 }, field(0));
      p.sd = f1 + rnd(-0.4, 0.4) - p.z * 0.12 > f2 ? 1 : -1;
    }
    return run(p, p.x + s * 0.6, p.z + p.sd * 2, 4.7 * L.sp, dt);
  }
  if (ahead(p) === 0) return run(p, s * (GX - 5), p.z * 0.6, 5.6 * L.sp, dt); // kontra
  if (p.gap > 1.05 || p.go > 0) return run(p, s * (GX - arcX(p.tz) - 0.5), p.tz, (p.go > 0 ? 5.3 : 4.6) * L.sp, dt);
  // nema rupe: priđi braniču na udaljenost za varku
  const d = d2(o, p) || 1,
    far = 1.45;
  if (d < 6) run(p, o.x + ((p.x - o.x) / d) * far, o.z + ((p.z - o.z) / d) * far, 4.5 * L.sp, dt);
  else run(p, s * (GX - 7.4), p.lane * 3.2, 4.6 * L.sp, dt);
}
function botBall(p, dt) {
  if (botFeint(p, dt)) return;
  if (botPlay(p, dt)) return;
  if (p.piv) return botPiv(p, dt);
  const s = dir(1),
    gd = Math.hypot(p.x - s * GX, p.z),
    o = near(field(0), p),
    od = d2(o, p);
  const wing = p.lane && atWing(p);
  // krilo: čim vidi rupu, zaleti se prema sredini i skoči u kut
  const cutIn = { x: s * (GX - 3.9), z: p.lane * 4.3 },
    gapW = wing && lane(p, cutIn, field(0)) > 0.75;
  if (gapW) {
    p.go = Math.max(p.go || 0, 0.4);
    run(p, cutIn.x, cutIn.z, 5.6 * LV().sp, dt);
  } else if (wing) run(p, s * (GX - 2.7), p.lane * 6.05, 4 * LV().sp, dt);
  else drive(p, s, gd, dt);
  // pasiv: traži šut, a kad vrijeme istječe puca i izvana
  if (PV.on && (PV.left < 1.5 ? gd < 11 : PV.left <= 3 && gd < 8.8)) return botShot(p);
  p.think -= dt;
  if (p.think <= 0) {
    p.think = LV().th;
    const open = lane(p, { x: s * GX, z: 0 }, field(0)) > 0.5,
      q = LV().q;
    if (
      wing ? gd < 6.3 && open && Math.random() < 0.8 : gd < 6.6 && (open ? Math.random() < 0.85 : gd < 6 && B.t > 1.6)
    )
      return botShot(p);
    // izvana puca samo kad ga nitko ne čuva ili kad se napad oduži
    if (!wing && gd < 9.3 && open && (od > 2 ? Math.random() < q : possT > 1.6 && od > 1 && Math.random() < q * 0.6))
      return botShot(p);
    const ms = field(1).filter((m) => m !== p && lane(p, m, field(0)) > 1);
    if (!ms.length || (p.go > 0 && !(press > 0.6))) return;
    // kad privuče dva braniča, netko je sam: dodaje onome tko ima najviše mjesta i najbliži je golu
    const two = field(0).filter((m) => d2(m, p) < 1.9).length > 1,
      free_ = (m) => Math.min(3, d2(near(field(0), m), m)) - Math.hypot(m.x - s * GX, m.z) * 0.16 + (m.piv ? 0.5 : 0);
    // slobodan čovjek blizu gola: dodaje odmah
    const top = ms.reduce((a, c) => (free_(c) > free_(a) ? c : a));
    if (free_(top) > 1.35 && Math.random() < LV().q * 1.2) return pass(p, top);
    if (two ? Math.random() < 0.7 : press > 0.5 || Math.random() < (wing ? 0.12 : 0.2)) {
      const b = ms.slice().sort((a, c) => free_(c) - free_(a));
      pass(p, Math.random() < 0.75 ? b[0] : pick(ms));
    }
  }
}
