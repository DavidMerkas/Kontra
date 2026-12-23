// Zaustavljanje, slaganje ekipa i akcije iz slobodnog bacanja

/* ---------- zaustavljanje ---------- */
// GRB = branič drži napadača, FT = slobodno bacanje: prvo se svi slože (wait), pa krene akcija (k).
let GRB = null,
  FT = null;
const SETT = 3.8, // koliko najduže čekamo izbor akcije
  PLAYT = 3.4; // koliko traje dogovoreno kretanje
function grab(o, v) {
  FT = null; // novi prekršaj prekida staru akciju
  GRB = { o, v, t: 0 };
  const d = d2(o, v) || 1;
  // branič stane uz napadača, sa strane na kojoj je već bio
  GRB.dx = (o.x - v.x) / d;
  GRB.dz = (o.z - v.z) / d;
  v.fall = o.fall = 0;
}
function grabStep(dt, rdt) {
  const { o, v } = GRB;
  GRB.t += rdt;
  const w = calm ? 0 : Math.sin(GRB.t * 13) * 0.07 * Math.max(0, 1 - GRB.t),
    k = 1 - Math.exp(-14 * rdt);
  v.vx = v.vz = o.vx = o.vz = 0;
  v.x += GRB.dz * w * rdt * 9;
  v.z -= GRB.dx * w * rdt * 9;
  o.x += (v.x + GRB.dx * 0.5 - o.x) * k;
  o.z += (v.z + GRB.dz * 0.5 - o.z) * k;
  look(o, v.x, v.z, rdt);
  for (const p of [...field(0), ...field(1)]) if (p !== o && p !== v) go(p, 0, 0, 0, dt);
}

/* ---------- slaganje ---------- */
const lineX = (z) => Math.sqrt((ZR + 0.55) ** 2 - Math.max(0, Math.abs(z) - 1.5) ** 2);
function setUp(v) {
  const s = dir(v.t),
    dx = v.x - s * GX,
    d = Math.hypot(dx, v.z) || 1;
  // slobodno bacanje se izvodi iza isprekidane crte, koliko god blizu gola bio prekršaj
  let r = Math.min(d, 9);
  while (zoneD(s * GX + (dx / d) * r, cl((v.z / d) * r, -4.2, 4.2), s) < ZR + 2.65 && r < 12) r += 0.1;
  give(v, 9);
  FT = { t: v.t, v, wait: true, tm: 0, k: undefined, x: s * GX + (dx / d) * r, z: cl((v.z / d) * r, -4.2, 4.2) };
  if (v.t) FT.k = pick(['kriz', 'blok', 'krilo', null]);
  // zid: dvojica zatvore put lopte prema golu, ostali pokriju strane. Poredaju se kako već stoje, da se nitko ne križa.
  const def = field(1 - v.t).sort((a, b) => a.z - b.z),
    c = cl(FT.z * 0.62, -2, 2),
    spots = [[0], [-0.5, 0.5], [-1.1, 0, 1.1], [-3, -0.55, 0.55, 3]][Math.max(0, def.length - 1)];
  def.forEach((p, i) => (p.hm = cl(c + spots[i], -5, 5)));
  if (v.t) ctrl = near(def, v);
  press = 0;
  drawStick();
}
function home(p) {
  const s = dir(FT.t),
    v = FT.v;
  if (p === v) return [FT.x, FT.z];
  if (p.t !== FT.t) return [s * (GX - lineX(p.hm)), p.hm];
  if (p.piv) return [s * (GX - arcX(0)), FT.z > 0 ? -0.1 : 0.1];
  if (!p.lane) return [s * (GX - 8.4), FT.z > 0 ? FT.z - 3.4 : FT.z + 3.4];
  return [s * (GX - 3.1), p.lane * 6];
}
function setStep(dt, rdt) {
  const f = FT;
  f.tm += rdt;
  let ok = true;
  for (const p of [...field(0), ...field(1)]) {
    const [x, z] = home(p),
      d = Math.hypot(p.x - x, p.z - z);
    run(p, x, z, p === f.v ? Math.max(4.6, d * 2) : Math.max(6, d * 2), dt);
    if (d > (p === f.v ? 0.35 : p.t === f.t ? 1.2 : 0.55)) ok = false;
  }
  const bar = $('at');
  if (!f.t) bar.style.transform = `scaleX(${cl(1 - f.tm / SETT, 0, 1).toFixed(3)})`;
  // dok obrana nije na mjestu, nitko ne može krenuti
  const ready = ok || f.tm > 3;
  if (!f.t) $('sh').classList.toggle('off', !ready);
  if (f.t ? ready && f.tm > 1.3 : ready && (f.k !== undefined || f.tm > SETT)) play();
}
function choose(k) {
  if (!FT || !FT.wait || FT.t) return;
  FT.k = k;
  buzz(12);
  blip();
  document.querySelectorAll('[data-a]').forEach((b) => b.classList.toggle('on', b.dataset.a === k));
}
// akcija kreće: odredi tko trči, kamo i koga blokira
function play() {
  const f = FT,
    s = dir(f.t),
    v = f.v,
    m = field(f.t).filter((p) => p !== v && !p.piv);
  f.wait = false;
  f.tm = 0;
  $('ak').hidden = true;
  give(v, 0.7);
  possT = 1.4;
  whistle(0.2);
  f.r = null;
  if (f.k === 'kriz' && m.length) {
    // suigrač protrči iza tebe i izađe na drugu stranu
    const r = m.find((p) => !p.lane) || near(m, v),
      g = Math.sign(r.z - v.z) || 1;
    f.r = r;
    f.path = [
      [r.x, r.z],
      [v.x - s * 1.1, v.z + g * 0.4],
      [s * (GX - 6.4), cl(v.z - g * 2.7, -4.6, 4.6)],
    ];
    f.i = 1;
  } else if (f.k === 'blok') {
    const p = field(f.t).find((q) => q.piv && q !== v),
      o = near(field(1 - f.t), v);
    if (p && o !== NIL) {
      const g = Math.abs(v.z) < 0.6 ? pick([-1, 1]) : -Math.sign(v.z);
      f.r = p;
      f.o = o;
      f.g = g;
      f.path = [
        [v.x, v.z],
        [o.x - s * 0.5, cl(o.z + g * 1.5, -5, 5)],
        [s * (GX - 5.2), cl(o.z + g * 1.7, -4.6, 4.6)],
      ];
    }
  } else if (f.k === 'krilo' && m.length) {
    const w = m.filter((p) => p.lane),
      r = w.length ? w.reduce((a, b) => (Math.abs(b.z - v.z) < Math.abs(a.z - v.z) ? b : a)) : m[0];
    f.r = r;
    f.path = [
      [v.x, v.z],
      [(v.x + r.x) / 2 - s * 0.9, (v.z + r.z) / 2],
      [r.x, r.z],
    ];
  }
  if (!f.path) f.k = null;
  if (!f.t && f.k)
    shout(
      { kriz: 'Križanje', blok: 'Blok pivota', krilo: 'Krilo' }[f.k],
      '#f4f7ff',
      f.k === 'blok' ? 'Trči po bijeloj strelici' : 'Dodaj kad Pas pozeleni',
    );
  drawStick();
}
// kome dodati u dogovorenoj akciji, kad je put čist
const playOpen = () =>
  FT &&
  !FT.wait &&
  !FT.t &&
  (FT.k === 'kriz' || FT.k === 'krilo') &&
  B.mode === 'held' &&
  B.by === FT.v &&
  FT.tm > (FT.k === 'kriz' ? 0.45 : 0.2) &&
  lane(FT.v, FT.r, field(1)) > 0.6;
let wasPO = false;
function ftStep(dt) {
  if (!FT || FT.wait) return;
  FT.tm += dt;
  if (FT.tm > PLAYT || poss !== FT.t || S || E || B.mode === 'free') FT = null;
}
// kretanje suigrača u dogovorenoj akciji; false = igra kao inače
function playMove(p, t, dt) {
  const f = FT;
  if (!f || f.wait || !f.k || f.t !== t) return false;
  const s = dir(t);
  if (f.k === 'kriz' && p === f.r) {
    const w = f.path[f.i];
    run(p, w[0], w[1], 6.3, dt);
    if (f.i < 2 && Math.hypot(p.x - w[0], p.z - w[1]) < 0.8) {
      f.i = 2;
      // branič koji ga prati zapne za gužvu
      const o = near(
        field(1 - t).filter((q) => q !== ctrl),
        p,
      );
      if (o !== NIL && d2(o, p) < 3.4) o.stun = Math.max(o.stun || 0, 0.55);
    }
    return true;
  }
  if (f.k === 'blok' && p === f.r) {
    const o = f.o;
    run(p, o.x - s * 0.25, o.z + f.g * 0.66, 5.4, dt);
    if (d2(p, o) < 0.95 && f.tm < 2.7) o.block = 0.12;
    return true;
  }
  if (f.k === 'krilo') {
    if (p === f.r) {
      run(p, s * (GX - 3.1), Math.sign(p.lane || 1) * 6.4, 4, dt);
      return true;
    }
    if (!p.piv) {
      // drugi vanjski odvuče obranu prema sredini
      run(p, s * (GX - 7), 0, 5.2, dt);
      return true;
    }
  }
  return false;
}
// kako obrana reagira na akciju
function playDef(p, t, dt) {
  const f = FT;
  if (p.block > 0) {
    p.block -= dt;
    go(p, 0, 0, 0, dt);
    return true;
  }
  if (!f || f.wait || f.t === t) return false;
  if (f.k === 'krilo' && f.tm < 0.9) {
    const o = near(
      field(t).filter((q) => q !== ctrl || t),
      f.r,
    );
    if (p === o) {
      run(p, p.x, f.r.z * 0.45, 3.4, dt);
      return true;
    }
  }
  // zid se ne raspadne čim zvizne: najbliži izađe na loptu, ostali još malo drže crtu
  if (f.tm < 0.7 && p.hm != null && !(p === ctrl && t === 0) && p !== near(field(t), f.v)) {
    run(p, dir(f.t) * (GX - lineX(p.hm)), p.hm, 4, dt);
    return true;
  }
  return false;
}
// bot s loptom igra akciju do kraja
function botPlay(p, dt) {
  const f = FT;
  if (!f || f.wait || !f.k || f.t !== 1 || p !== f.v || f.tm > 1.9) return false;
  if (f.k === 'blok') {
    const w = f.path[f.tm < 0.5 ? 1 : 2];
    if (f.tm > 0.35) run(p, w[0], w[1], 4.8 * LV().sp, dt);
    else go(p, 0, 0, 0, dt);
    return true;
  }
  go(p, 0, 0, 0, dt);
  if (f.tm > (f.k === 'kriz' ? 0.75 : 0.45) && lane(p, f.r, field(0)) > 0.55) pass(p, f.r);
  return true;
}

/* ---------- strelica na podu ---------- */
// Pokazuje dogovoreno kretanje: zeleno je put suigrača ili dodavanja, bijelo tvoj put.
const RIB = 28;
const rib = (() => {
  const g = new THREE.BufferGeometry(),
    uv = [],
    ix = [];
  for (let i = 0; i <= RIB; i++) {
    uv.push(i / RIB, 0, i / RIB, 1);
    if (i < RIB) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  }
  // vrh strelice
  uv.push(0.05, 0.5, 0.05, 0.5, 0.05, 0.5);
  const n = (RIB + 1) * 2;
  ix.push(n, n + 1, n + 2);
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((n + 3) * 3), 3));
  g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(uv), 2));
  g.setIndex(ix);
  const t = tex(64, 8, (c, w, h) => {
    c.fillStyle = '#fff';
    c.fillRect(0, 0, w * 0.64, h);
  });
  t.wrapS = THREE.RepeatWrapping;
  t.repeat.x = 7;
  const m = new THREE.Mesh(g, flat(0xffffff, { map: t, transparent: true, depthWrite: false, side: 2 }));
  m.frustumCulled = false;
  m.renderOrder = 2;
  m.visible = false;
  m.t = t;
  scene.add(m);
  return m;
})();
function ribDraw(rdt) {
  const f = FT;
  rib.visible = !!(on && f && !f.wait && !f.t && f.path && f.tm < 2.4 && view === 'side' && !dead);
  if (!rib.visible) return;
  const [a, b, c] = f.path,
    P = rib.geometry.attributes.position,
    q = P.array,
    at_ = (u) => {
      const v = 1 - u;
      // krivulja kroz sve tri točke
      const bx = 2 * b[0] - (a[0] + c[0]) / 2,
        bz = 2 * b[1] - (a[1] + c[1]) / 2;
      return [v * v * a[0] + 2 * u * v * bx + u * u * c[0], v * v * a[1] + 2 * u * v * bz + u * u * c[1]];
    };
  let n = 0;
  const put = (x, z) => {
    q[n++] = x;
    q[n++] = 0.032;
    q[n++] = z;
  };
  let nx = 0,
    nz = 1;
  for (let i = 0; i <= RIB; i++) {
    const [x, z] = at_(i / RIB),
      [x2, z2] = at_(Math.min(1, i / RIB + 0.01)),
      [x1, z1] = at_(Math.max(0, i / RIB - 0.01)),
      l = Math.hypot(x2 - x1, z2 - z1) || 1;
    nx = -(z2 - z1) / l;
    nz = (x2 - x1) / l;
    put(x + nx * 0.1, z + nz * 0.1);
    put(x - nx * 0.1, z - nz * 0.1);
  }
  const [ex, ez] = at_(1);
  put(ex + nx * 0.34, ez + nz * 0.34);
  put(ex - nx * 0.34, ez - nz * 0.34);
  put(ex + nz * 0.62, ez - nx * 0.62);
  P.needsUpdate = true;
  rib.material.color.setHex(f.k === 'blok' ? 0xffffff : 0x3dff7c);
  rib.material.opacity = cl((2.4 - f.tm) / 0.5, 0, 0.95);
  // isprekidano je dodavanje, puna crta je trčanje
  const ps = f.k === 'krilo';
  rib.t.repeat.x = ps ? 7 : 0.0001;
  if (!ps) rib.t.offset.x = 0.2;
  else if (!calm) rib.t.offset.x -= rdt * 1.6;
}
document.querySelectorAll('[data-a]').forEach((b) =>
  b.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    choose(b.dataset.a);
  }),
);
