// Kamera i usporena snimka

/* ---------- kamera ---------- */
const cp = V(-3, 10, 14),
  ct = V(0, 0, 0);
let cf = 36,
  cdir = 1;
function camera(k, rdt = 0) {
  let p, t, f;
  const as = innerWidth / innerHeight,
    fv = (v, h) => 2 * Math.atan(Math.max(Math.tan(v / 2 / 57.3), h / as)) * 57.3;
  if (!on) {
    const a = time * 0.15;
    p = V(Math.sin(a) * 1.5 - 1, 3.4, 9.5);
    t = V(as > 1 ? 1.4 : 3, 1.1, 0);
    f = fv(34, 0.34);
  } else if (CEL && CEL.t > CELD) {
    // televizijski kadar strijelca, sprijeda i nisko
    const o = CEL.p,
      a = o.yaw + 0.35,
      u = CEL.t - CELD;
    if (!CEL.cut) {
      CEL.cut = 1;
      k = 1;
    } else k = 1 - Math.exp(-7 * rdt);
    p = V(o.x + Math.sin(a) * (4 + u * 0.5), 1.35, o.z + Math.cos(a) * (4 + u * 0.5));
    t = V(o.x, 1.05 + o.h * 0.5, o.z);
    f = fv(38, 0.36);
  } else if (GRB && view === 'side') {
    // kod zaustavljanja kamera se približi
    const v = GRB.v;
    t = V(v.x + dir(v.t) * 0.6, 0.7, v.z * 0.6);
    p = V(v.x - dir(v.t) * 2.6, 6.4, v.z * 0.6 + 8.6);
    f = fv(31, 0.36);
  } else if (view === 'shoot') {
    const o = S ? S.p : B.f ? B.f.by : ctrl,
      x = o.x - GX,
      z = o.z,
      n = Math.hypot(x, z) || 1,
      dx = x / n,
      dz = z / n,
      wg = Math.abs(z) > Math.abs(x) * 0.87,
      s = wg ? (z > 0 ? -1 : 1) : z > 0.3 ? 1 : -1,
      q = wg ? 2.7 : 3.5;
    p = V(o.x + dx * q + dz * 1.75 * s, 2.9 + o.h * 0.3, cl(o.z + dz * q - dx * 1.75 * s, -8.2, 8.2));
    t = V(GX, 1.15, o.z * 0.05 + 0.35 * s * Math.sign(1));
    f = fv(31, 0.31);
  } else if (view === 'gk') {
    // kamera prati šutera samo napola, pa gol ostane mirna i jasna točka na ekranu
    const g = kp[0],
      a = g.th * 0.5,
      x = Math.cos(a),
      z = Math.sin(a),
      b = -4 + (g.d > 1 ? (g.d - 0.6) * 1.9 : 0);
    p = V(-GX + x * b, 3, z * b);
    t = V(-GX + x * 4, 1.05, z * 4);
    f = fv(50, 0.6);
  } else {
    cdir = lerp(cdir, dir(poss), 1 - Math.exp(-2.2 * rdt));
    const x = cl(B.p.x * 0.8 + cdir * 2.4, -8.6, 8.6);
    t = V(x, 0.2, FT && FT.wait && !FT.t ? 1.7 : 0.3); // dok biraš akciju, teren se digne iznad kartica
    p = V(x - cdir * 4.2, 10.4, 13.6);
    f = fv(36, 0.42);
    // dok golman bira kome baciti, vidi se cijelo igralište
    if (gkHold() || CT || (B.mode === 'pass' && B.from.gk)) {
      const q = cl(B.p.x * 0.4 + cdir * 2.2, -5, 5);
      t.set(q, 0, 0.2);
      p.set(q - cdir * 3.4, 12.6, 16.6);
    }
  }
  cp.lerp(p, k);
  ct.lerp(t, k);
  cf = lerp(cf, f, k);
  cam.position.copy(cp);
  if (shake > 0) {
    cam.position.x += rnd(-1, 1) * shake * 0.5;
    cam.position.y += rnd(-1, 1) * shake * 0.5;
  }
  cam.fov = cf;
  nearS.visible = cp.z < 8.3;
  cam.lookAt(ct);
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
}

/* ---------- usporena snimka ---------- */
// Pamti zadnje ~3 s igre (položaj svakog zgloba i lopte), pa ih nakon gola vrti sporije iz druge kamere.
const RN = 230,
  RC = 42,
  RS = 4 + 10 * RC,
  RB = new Float32Array(RN * RS);
let rN = 0,
  rL = -9,
  RP = null,
  RQ = null,
  goalT = -9,
  snim = cl(mem('kontra-snim', 1) | 0, 0, 2);
function rec() {
  if (!M || SO || (dead > 0 && time > goalT + 0.55) || time - rL < 0.0155) return;
  rL = time;
  let o = (rN++ % RN) * RS;
  RB[o++] = time;
  RB[o++] = B.p.x;
  RB[o++] = B.p.y;
  RB[o++] = B.p.z;
  for (const p of all) {
    const g = p.c.g;
    RB[o++] = g.visible ? 1 : 0;
    RB[o++] = g.position.x;
    RB[o++] = g.position.y;
    RB[o++] = g.position.z;
    RB[o++] = g.rotation.y;
    RB[o++] = p.c.dr ? 1 : 0;
    for (const n of J) {
      const v = p.c.j[n];
      RB[o++] = v.x;
      RB[o++] = v.y;
      RB[o++] = v.z;
    }
    RB[o++] = g.rotation.x;
    RB[o++] = p.c.j.tw;
    RB[o++] = p.c.j.hw;
  }
}
const rF = (i) => (i % RN) * RS,
  rAt = (t) => {
    let i = Math.max(0, rN - RN + 1);
    while (i < rN - 2 && RB[rF(i + 1)] < t) i++;
    const a = rF(i),
      b = rF(Math.min(rN - 1, i + 1));
    return [a, b, cl((t - RB[a]) / (RB[b] - RB[a] || 1), 0, 1)];
  },
  rBall = (t, v) => {
    const [a, b, k] = rAt(t);
    return v.set(lerp(RB[a + 1], RB[b + 1], k), lerp(RB[a + 2], RB[b + 2], k), lerp(RB[a + 3], RB[b + 3], k));
  };
function replay() {
  const q = RQ;
  RQ = null;
  const s = dir(q.p.t),
    sz = Math.sign(RB[rAt(q.t0)[0] + 3]) || 1;
  RP = {
    ...q,
    t: Math.max(RB[rF(Math.max(0, rN - RN + 1))], q.t0 - 0.5),
    end: RB[rF(rN - 1)],
    s,
    sz,
    c: pick(['mreza', 'niz', 'gore']),
    r: 0,
    ct: null,
  };
  $('hud').classList.add('rp');
  $('rp').hidden = false;
  $('call').className = '';
  $('gb').hidden = true;
  postM[-1].opacity = 1;
  $('rn').textContent = nameOf(q.p) + ', ' + q.kmh + ' km/h';
  wipe();
  for (const m of [
    rMe,
    ...rMt,
    rC,
    rPr,
    rSp,
    rT,
    aim,
    aim.d,
    ...ZN,
    covF,
    covR,
    catR,
    catF,
    legM,
    mMe,
    mBy,
    cnt,
    lastR,
    ...conf,
  ])
    m.visible = false;
  last3 = null;
  shake = 0;
  sweep(400, 1500, 0.4);
}
function wipe() {
  if (calm) return;
  const e = $('wp');
  e.className = '';
  void e.offsetWidth;
  e.className = 'on';
}
function replayEnd() {
  if (!RP) return;
  RP = null;
  rN = 0;
  $('hud').classList.remove('rp');
  $('rp').hidden = true;
  tr.forEach((m) => (m.visible = false));
  restart(next, 1.5);
}
function replayStep(dt) {
  const q = RP;
  q.r += dt;
  if (q.r < (calm ? 0 : 0.3)) return;
  const near = q.t > goalT - 0.26 && q.t < goalT + 0.06,
    sp = near ? 0.2 : q.t < q.t0 ? 0.55 : 0.42;
  q.t += dt * sp;
  if (q.t >= q.end) {
    if (!q.o) {
      q.o = q.r;
      wipe();
    }
    if (calm || q.r - q.o > 0.3) replayEnd();
    return;
  }
  const [a, b, k] = rAt(q.t);
  all.forEach((p, i) => {
    const x = a + 4 + i * RC,
      y = b + 4 + i * RC,
      L = (n) => lerp(RB[x + n], RB[y + n], k),
      c = p.c,
      g = c.g;
    g.visible = c.sh.visible = RB[x] > 0;
    g.position.set(L(1), L(2), L(3));
    let d = (RB[y + 4] - RB[x + 4]) % 6.2832;
    if (d > 3.1416) d -= 6.2832;
    if (d < -3.1416) d += 6.2832;
    g.rotation.y = RB[x + 4] + d * k;
    g.rotation.x = L(39);
    c.dr = RB[x + 5] > 0;
    c.sh.position.set(L(1), 0.015, L(3));
    J.forEach((n, m) => c.j[n].set(L(6 + m * 3), L(7 + m * 3), L(8 + m * 3)));
    c.j.tw = L(40);
    c.j.hw = L(41);
    draw(c);
  });
  rBall(q.t, ballM.position);
  const w = ballM.position,
    fl = q.t > q.t0 && q.t < goalT;
  spin(q.s, 0, fl ? -1.9 : 0.3, dt * sp);
  ballS.position.set(w.x, 0.02, w.z);
  ballS.scale.setScalar(1 / (1 + w.y * 0.25));
  tr.forEach((m, i) => {
    m.visible = fl;
    if (fl) rBall(Math.max(q.t0, q.t - 0.012 * (i + 1)), m.position);
  });
  if (!q.n && Math.abs(w.x) > GX + 0.7) {
    q.n = 1;
    thud(90, 0.6, 0.6);
    cheer = q.p.t ? 0.3 : 1;
  }
  netStep(dt * sp, w);
  const s = q.s,
    u = q.r,
    as = innerWidth / innerHeight,
    W = q.p.c.g.position;
  let P,
    F,
    tg = w.clone();
  if (q.t > goalT) tg.y = Math.max(tg.y, 0.9);
  if (q.c === 'mreza') {
    P = V(s * (GX + 2.7), 1.5 + u * 0.06, -q.sz * (1.1 - u * 0.12));
    tg.lerp(V(s * (GX - 2), 1.1, 0), 0.45);
    F = 46;
  } else if (q.c === 'niz') {
    P = V(s * (GX - 3.9 + u * 0.12), 0.75, -q.sz * (4.6 - u * 0.1));
    tg.lerp(V(s * (GX - 1.4), 1.1, W.z * 0.35), 0.5);
    F = 44;
  } else {
    P = V(s * (GX - 1.2), 5.2 - u * 0.15, -q.sz * (5.4 - u * 0.15));
    tg.lerp(V(s * (GX - 2.5), 0.9, W.z * 0.4), 0.55);
    F = 42;
  }
  q.ct = q.ct ? q.ct.lerp(tg, 1 - Math.exp(-7 * dt)) : tg;
  cam.position.copy(P);
  cam.fov = as < 1 ? Math.min(80, F * 1.6) : F;
  nearS.visible = true;
  cam.lookAt(q.ct);
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
  sun.target.position.set(s * 9, 0, 0);
  sun.position.set(s * 9 - 3, 11, 6);
  cheer = Math.max(0.25, cheer - dt * 0.3);
  fans.uniforms.t.value = calm ? 0 : real;
  fans.uniforms.ch.value = cheer;
  if (cg) cg.gain.setTargetAtTime(mute ? 0 : 0.06 + cheer * 0.35, AC.currentTime, 0.08);
}
