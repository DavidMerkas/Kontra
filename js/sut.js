// Tvoj šut: skok, ciljanje, let lopte

/* ---------- šut igrača ---------- */
// Šut = skok. Zatim se dotakne mjesto na golu: iznad prečke je lob, pod ispred gola je šut od poda. Puštanje prsta = izbačaj.
const O = { gol: 0, blok: 0, tip: 0, brz: 1, poz: 0 },
  T_S = 0.36;
function tryShot() {
  if (kd() === 'polje') return;
  const p = B.by;
  if (S || E || dead || stopT > 0 || B.mode !== 'held' || p.t !== 0 || p.gk) return;
  if (GX - p.x > 10) {
    tip(0, 'Priđi bliže golu!', 1.6);
    return;
  }
  const pen = !!PEN,
    k = kp[1],
    a = Math.random();
  PEN = null;
  S = {
    p,
    pen,
    t: 0,
    z: 0,
    y: 1.1,
    type: 0,
    aim: false,
    go: false,
    q: 0,
    hist: [],
    read: Math.random() < k.mem * LV().rd,
    rs: rnd(0.72, 1.22) * LV().rs,
    gy: pick([0.4, 1.5]),
    tr: rnd(0.36, 0.8),
    out: 0,
    sway: pen ? 0 : cl(Math.hypot(p.vx, p.vz) / 4.7, 0, 1) * 0.05 + cl((GX - p.x - 6.5) * 0.045, 0, 0.14),
  };
  const c = k.cor.reduce((x, y) => x + y, 0),
    sd = Math.random() < 0.5 + c * 0.1 ? 1 : -1;
  S.plan = a < 0.42 ? 'lean' : a < 0.42 + k.mem ? 'fake' : 'stay';
  S.sd = sd;
  if (!pen && zicer(p, 1)) {
    const b = Math.random();
    S.out = b < 0.45 ? 1 : b < 0.65 ? 2 : 0;
  }
  if (kd() === 'sut') {
    if (O.gol === 1) S.out = 0;
    if (O.gol === 2) S.out = 1;
  }
  inp.x = inp.z = 0;
  stick = null;
  for (const c of ['KeyW', 'KeyS', 'KeyA', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']) delete keys[c];
  view = 'shoot';
  drawStick();
  sweep(300, 1600);
  thud(80, 0.3, 0.1);
  tip(
    'sh',
    S.out ? 'Golman izlazi? Pogodi iznad gola za lob' : (touch ? 'Tapni' : 'Klikni') + ' kut gola kad ekran pozeleni',
    4,
  );
}
const T_AIR = 0.86,
  spread = (q) => 0.04 + 0.46 * Math.pow(1 - q, 1.4),
  zicer = (p, df) => Math.hypot(dir(p.t) * GX - p.x, p.z) < 9 && lane(p, { x: dir(p.t) * GX, z: 0 }, field(df)) > 0.85;
function shotStep(dt) {
  const p = S.p;
  S.t += dt;
  const T = S.pen ? 0.8 : T_AIR,
    u = S.pen ? (S.t / T) % 1 : S.t / T;
  if (!S.pen) {
    p.h = 0.68 * 4 * u * (1 - u);
    leap(p, 1, dt);
  }
  look(p, GX, 0, dt * 2);
  S.q = cl(1.14 - Math.abs(u - 0.5) / 0.3, 0, 1);
  S.pr = S.pen ? 0 : cl((2.3 - d2(near([...field(1), { x: 99, z: 0 }], p), p)) / 1.3, 0, 1) * 0.13;
  if (S.aim && Math.abs(S.z) > 0.35) {
    const g = Math.sign(S.z);
    if (S.sg && g !== S.sg) S.fe = 1;
    S.sg = g;
  }
  S.hist.push([real, S.aim ? S.z : 0, S.aim ? Math.min(S.y, 1.9) : 1.1]);
  while (S.hist.length > 2 && S.hist[1][0] < real - 0.3) S.hist.shift();
  if (S.pen ? S.t / T > 5 : u >= 1) {
    shout(S.pen ? 'Predugo!' : 'Koraci!', '#a9b8e0');
    S = null;
    p.h = 0;
    whistle(0.5);
    give(gkOf(1));
    if (mode === 'igra' && !SO) {
      view = 'side';
      drawStick();
    }
    return;
  }
  if (!S.pen && mode === 'igra' && S.t > 0.22 && !S.chk) {
    S.chk = 1;
    const o = near(field(1), p);
    // sudac pusti prednost, osim kad te branič s leđa sruši u čistom ziceru
    if (d2(o, p) < 0.85 && behind(o, p) && clearShot(o, p) && Math.random() < 0.5) {
      S = null;
      p.h = 0;
      hold = 0;
      view = 'side';
      drawStick();
      return foul(o, p, true);
    }
  }
  if (S.go && S.t > 0.08) {
    const r =
        (TU ? 0.4 : 1) *
        Math.sqrt(Math.random()) *
        (spread(S.q) + (S.sway + S.pr) * 0.5 + (S.type === 2 ? 0.06 + 0.09 * Math.abs(S.z) : 0)),
      a = rnd(0, 6.3),
      q = S.q,
      ty = S.type,
      k = kp[1];
    if (DR) {
      DR.ty = ty;
      DR.q = q;
    }
    const y = ty === 2 ? 1.5 : ty === 1 ? 0.75 : S.y;
    p.rel = 0.5;
    fire(
      p,
      V(GX, Math.max(0.14, y + Math.sin(a) * r), S.z + Math.cos(a) * r),
      (17 + 8 * q) * [1, 0.84, 0.56][ty],
      0,
      ty,
    );
    B.f.plan = S.plan;
    B.f.rs = S.rs;
    B.f.pen = S.pen;
    B.f.sd = S.sd;
    k.mem = cl(k.mem + (S.fe || (S.plan === 'lean' && Math.sign(S.z) !== S.sd) ? 0.16 : -0.08), 0.12, 0.5);
    if (Math.abs(S.z) > 0.35) k.cor.push(Math.sign(S.z));
    k.cor = k.cor.slice(-4);
    S = null;
  }
}
function aimAt(x, y) {
  ray.setFromCamera({ x: (x / innerWidth) * 2 - 1, y: 1 - (y / innerHeight) * 2 }, cam);
  pl.constant = -GX;
  const o = V(0, 0, 0);
  if (!ray.ray.intersectPlane(pl, o)) o.set(GX, 3, 0);
  S.aim = true;
  S.type = o.y > 2.3 ? 2 : o.y < -0.1 ? 1 : 0;
  S.z = cl(o.z, -1.36, 1.36);
  S.y = S.type === 2 ? 2.62 : S.type === 1 ? -0.3 : cl(o.y, 0.2, 1.84);
}
