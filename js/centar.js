// Golmanovo bacanje i početak nakon gola: nitko se ne stvara na sredini, svi moraju dotrčati.

/* ---------- golman bira ---------- */
const GKW = 3; // koliko sekundi smiješ birati prije nego golman baci sam
let khT = 0,
  CT = null; // početak nakon gola: t ekipa koja izvodi, c igrač na centru, q brzo ili polako
const gkHold = () =>
  !!inMatch() &&
  on &&
  !SO &&
  !CT &&
  !PEN &&
  !(dead > 0) &&
  !(stopT > 0) &&
  view === 'side' &&
  B.mode === 'held' &&
  B.by.gk &&
  B.by.t === 0;
// kome bi bacio: gljivica pokazuje smjer, bez nje bira slobodnog koji je najdalje naprijed
function gkPick() {
  const h = B.by,
    sk = Math.hypot(inp.x, inp.z) > 0.3,
    val = (m) =>
      Math.min(3, d2(near(field(1), m), m)) * (sk ? 0.25 : 0.8) +
      m.x * (sk ? 0.02 : 0.14) +
      (sk ? (((m.x - h.x) * inp.x + (m.z - h.z) * inp.z) / (d2(m, h) || 1)) * 4 : 0) +
      (m === ctrl ? 0.25 : 0);
  return field(0).reduce((a, m) => (val(m) > val(a) ? m : a));
}
function gkStep(rdt) {
  if (!gkHold() || !field(0).length) {
    khT = 0;
    return;
  }
  if (!khT)
    tip(
      'gkb',
      touch ? 'Gljivicom biraj kome, pa Pas. Ili tapni igrača' : 'Smjerom biraj kome, pa E. Ili klikni igrača',
      3,
    );
  khT += rdt;
  ctrl = gkPick();
  if (khT > GKW) pass(B.by, ctrl);
}
// trči li ekipa t upravo u kontru: golman ima loptu ili je upravo bacio
const outlet = (t) =>
  B.mode === 'held' ? B.by.gk && B.by.t === t : B.mode === 'pass' && !!B.from.gk && B.from.t === t;
// koliko protivnika stoji između igrača i gola
const ahead = (p) => (p.t == null ? [] : field(1 - p.t)).filter((o) => dir(p.t) * (o.x - p.x) > -0.3).length;
function caught(p) {
  if (CT || !inMatch() || SO || dir(p.t) * p.x < -5 || ahead(p) > 1) return;
  shout(
    'Kontra!',
    p.t ? '#a9b8e0' : '#3dff7c',
    p.t ? 'Brzo natrag!' : ahead(p) ? 'Samo jedan ispred tebe' : 'Sam prema golu',
  );
  cheer = Math.max(cheer, 0.8);
  sweep(500, 1300, 0.25);
}

/* ---------- centar ---------- */
function ctSpot(p, t) {
  const s = dir(t);
  if (p.t === t) return p === (CT && CT.c) ? [-s * 0.25, 0] : [-s * 0.9, p.piv ? 2.7 : p.lane * 4.9 || -1.9];
  return [s * (GX - (p.piv ? 6 : 6.6)), p.piv ? 0.5 : p.lane * 3.2];
}
function ctMove(t, dt, skip) {
  for (const p of [...field(0), ...field(1)]) {
    if (p === skip) continue;
    if (p === ctrl && t === 1 && !(dead > 0) && (inp.x || inp.z)) {
      go(p, inp.x, inp.z, 5.4, dt);
      continue;
    }
    const [x, z] = ctSpot(p, t);
    if (p.mood && Math.hypot(p.x - x, p.z - z) > 1) p.mood = null;
    run(p, x, z, (p.t === t ? (CT && p === CT.c ? 6.4 : 5.8) : 5.4) * (p.t ? LV().sp : 1), dt);
  }
}
// nakon gola: golman pokupi loptu iz mreže, baci je na centar, a svi trče odakle su se zatekli
function restart(t, ff) {
  if (!M || M.t <= 0.05) return kick(t);
  const late = shotBy && shotBy.p.t !== t && !shotBy.p.gk ? shotBy.p : null;
  rN = 0;
  RQ = null;
  vkCd = 0;
  GRB = FT = CEL = HD = S = E = PEN = AUT = TK = after = null;
  B.f = null;
  stopT = dead = hold = 0;
  view = 'side';
  $('ak').hidden = true;
  all.forEach((p) => {
    p.vk =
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
        0;
    p.mood = p.face = null;
    p.stun = p.h = 0;
  });
  poss = 1 - t;
  const g = gkOf(t),
    c = T[t][1].out > 0 ? near(field(t), { x: 0, z: 0 }) : T[t][1];
  if (c === NIL) return kick(t);
  CT = { t, c, tm: 0, q: t ? Math.random() < LV().bc : true };
  // dok je trajala snimka, ostali su već trčali, strijelac najkasnije
  for (let i = 0; i < (ff || 0) * 60; i++) ctMove(t, 1 / 60, i < ff * 40 ? late : null);
  g.vx = g.vz = 0;
  give(g, 9);
  B.gp = null;
  ctrl = t ? near(field(0), { x: -6, z: 0 }) : c;
  drawStick();
}
function ctStep(dt) {
  const { t, c } = CT,
    g = gkOf(t);
  CT.tm += dt;
  ctMove(t, dt);
  if (CT.tm > 7) {
    CT = null;
    return kick(t);
  }
  if (B.mode === 'held' && B.by === g) {
    const home_ = field(1 - t).every((p) => Math.hypot(p.x - ctSpot(p, t)[0], p.z - ctSpot(p, t)[1]) < 2);
    if (CT.tm > 0.45 && Math.abs(c.x) < 4.5 && (CT.q || home_ || CT.tm > 3.4)) {
      pass(g, c);
      B.seen = new Set(all); // do zvižduka je nitko ne presijeca
    }
  } else if (B.mode === 'held' && B.by === c && Math.abs(c.x) < 0.9 && Math.abs(c.z) < 1.2 && B.t > 0.12) {
    CT = null;
    whistle(0.35);
    give(c, 0.5);
    possT = 1;
    const l = field(1 - t).filter((p) => dir(t) * (p.x - c.x) < 0.5).length;
    if (l)
      shout(
        'Brzi centar!',
        t ? '#a9b8e0' : '#3dff7c',
        l === 1 ? 'Jedan branič je ostao iza' : l + ' braniča su ostala iza',
      );
  }
}
