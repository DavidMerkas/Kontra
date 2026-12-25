// Tvoj šut: skok, ciljanje, let lopte

/* ---------- šut igrača ---------- */
// Šut = skok. Zatim se dotakne mjesto na golu: iznad prečke je lob, pod ispred gola je šut od poda. Puštanje prsta = izbačaj.
const O = { gol: 0, blok: 0, tip: 0, brz: 1, poz: 0 },
  T_S = 0.36;
// Kratak dodir gumba je šut s poda: odmah, bez skoka. Držanje je skok šut s ciljanjem.
const T_HOLD = 0.17, // koliko dugo treba držati da igrač skoči
  T_GR = 0.22; // zamah kod šuta s poda
let SP = null; // pritisnut gumb, još se ne zna hoće li biti dodir ili držanje
function shotPress() {
  if (mode !== 'igra' || SO || PEN || S || E || CT || dead > 0 || stopT > 0) return tryShot();
  if (B.mode !== 'held' || B.by.t || B.by.gk || GX - B.by.x > 10) return tryShot();
  SP = { p: B.by, t: 0 };
}
function pressStep(rdt) {
  if (!SP) return;
  if (S || E || CT || dead > 0 || stopT > 0 || B.mode !== 'held' || B.by !== SP.p) return (SP = null);
  SP.t += rdt;
  if (SP.t > T_HOLD) {
    SP = null;
    tryShot();
  }
}
function shotUp() {
  if (!SP) return;
  const p = SP.p;
  SP = null;
  if (B.mode === 'held' && B.by === p && !S && !(stopT > 0) && !(dead > 0)) groundShot(p);
}
function groundShot(p) {
  const kz = gkOf(1).z,
    pick_ = Math.abs(inp.z) > 0.25, // gljivica gore ili dolje bira stranu gola, inače ide dalje od golmana
    gd = Math.hypot(GX - p.x, p.z),
    // od mjesta na golu bira ono do kojeg nema braniča na putu i koje je dalje od golmana
    free_ = (z) => {
      let m = 0.9;
      for (const o of field(1)) {
        const k = cl(((o.x - p.x) * (GX - p.x) + (o.z - p.z) * (z - p.z)) / (gd * gd), 0, 1);
        if (k > 0.02) m = Math.min(m, Math.hypot(p.x + (GX - p.x) * k - o.x, p.z + (z - p.z) * k - o.z));
      }
      return Math.min(m, 0.55) * 2.4 + Math.abs(z - kz) * 0.45;
    },
    zz = (pick_ ? [1.22, 0.95, 0.65].map((z) => z * Math.sign(inp.z)) : [-1.15, -0.8, -0.45, 0.45, 0.8, 1.15]).reduce(
      (a, b) => (free_(b) > free_(a) ? b : a),
    ),
    sd = Math.sign(zz);
  S = {
    p,
    gr: 1,
    t: 0,
    z: zz,
    y: pick([0.3, 1, 1.68]),
    type: 0,
    aim: true,
    go: false,
    q: 0,
    q0: cl(0.82 - Math.max(0, gd - 6.8) * 0.09, 0.45, 0.82),
    hist: [[real, 0, 1.1]],
    read: false,
    rs: rnd(0.68, 1.05) * Math.min(LV().rs, 1.15), // golman ima manje vremena da ga pročita
    gy: 1.1,
    tr: 0,
    out: 0,
    sd,
    plan: 'stay',
    sway: cl(Math.hypot(p.vx, p.vz) / 4.7, 0, 1) * 0.06,
  };
  inp.x = inp.z = 0;
  stick = null;
  view = 'shoot';
  drawStick();
  sweep(500, 1500, 0.12);
  tip('gr', 'Šut s poda! Za skok drži ' + (touch ? 'Šut' : 'klik'), 3);
}
function tryShot() {
  if (kd() === 'polje') return;
  const p = B.by;
  if (S || E || CT || dead || stopT > 0 || B.mode !== 'held' || p.t !== 0 || p.gk) return;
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
  tip('sh', S.out ? 'Golman je vani: lob iznad gola' : 'Na zeleno ' + (touch ? 'tapni' : 'klikni') + ' kut gola', 4);
}
const T_AIR = 0.86,
  spread = (q) => 0.04 + 0.46 * Math.pow(1 - q, 1.4),
  zicer = (p, df) => Math.hypot(dir(p.t) * GX - p.x, p.z) < 9 && lane(p, { x: dir(p.t) * GX, z: 0 }, field(df)) > 0.85;
function shotStep(dt) {
  const p = S.p;
  S.t += dt;
  const T = S.pen ? 0.8 : T_AIR,
    u = S.pen ? (S.t / T) % 1 : S.t / T;
  if (S.gr) {
    // korak u šut, noge ostaju na podu
    go(p, GX - p.x, -p.z, 2.6, dt);
    p.stp = 0.45;
    if (S.t >= T_GR) S.go = true;
  } else if (!S.pen) {
    p.h = 0.68 * 4 * u * (1 - u);
    leap(p, 1, dt);
  }
  look(p, GX, 0, dt * 2);
  S.q = S.gr ? S.q0 : cl(1.14 - Math.abs(u - 0.5) / 0.3, 0, 1);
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
  if (!S.pen && !S.gr && mode === 'igra' && S.t > 0.22 && !S.chk) {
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
  if (S.go && S.t > (S.gr ? T_GR - 0.01 : 0.08)) {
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
      (S.gr ? 17 + 6 * q : 17 + 9.5 * q) * [1, 0.84, 0.56][ty],
      0,
      ty,
    );
    B.f.gr = S.gr;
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
