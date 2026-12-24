// Golmani: postavljanje, ruke, izlazak

/* ---------- golmani ---------- */
// Golman stoji na spojnici lopte i sredine gola, okrenut prema šuteru. k.x i k.b mjere se bočno u njegovoj ravnini.
function gf(k, t) {
  const s = (k.s = -dir(t)),
    c = Math.cos(k.th),
    n = Math.sin(k.th);
  k.R = Math.max(k.d, 1.85 * Math.abs(n));
  k.ux = -s * c;
  k.uz = n;
  k.vx = s * n;
  k.vz = c;
  k.px = s * GX + k.ux * k.R;
  k.pz = k.uz * k.R;
  k.W = Math.min(1.55, 1.5 * c + 0.35);
}
const angTo = (src, s) => cl(Math.atan2(src.z, Math.max(0.8, s * (s * GX - src.x))), -1.15, 1.15);
const latP = (k, x, z) => (x - k.px) * k.vx + (z - k.pz) * k.vz;
function latGoal(k, src, tz) {
  const bx = k.s * GX,
    dn = (src.x - bx) * k.ux + (src.z - tz) * k.uz,
    u = cl(((src.x - k.px) * k.ux + (src.z - k.pz) * k.uz) / (dn || 1), 0, 1);
  return latP(k, lerp(src.x, bx, u), lerp(src.z, tz, u));
}
function cross(f, k) {
  const dn = (f.a.x - f.to.x) * k.ux + (f.a.z - f.to.z) * k.uz;
  f.uk = unease(cl(((f.a.x - k.px) * k.ux + (f.a.z - k.pz) * k.uz) / (dn || 1), 0.05, 0.985));
  f.k = at(f, f.uk, V(0, 0, 0));
  f.kz = latP(k, f.k.x, f.k.z);
}
kp.forEach((k, t) => gf(k, t));
function glove(k, z, y, sp, dt) {
  const dz = z - k.x,
    dy = y - k.y,
    n = Math.hypot(dz, dy),
    s = sp * dt;
  if (n <= s) {
    k.x = z;
    k.y = y;
  } else {
    k.x += (dz / n) * s;
    k.y += (dy / n) * s;
  }
}
// Položaj gljivice = položaj ruku u golu (krug rastegnut u pravokutnik da se dosegnu kutovi). Blizu lopte malo pomogne.

// na lob golman može skočiti, pa ruke dosegnu iznad prečke
const topY = (t = 0) => (B.f && B.f.type === 2 && B.f.s === -dir(t) && kp[t].d < 1.3 ? 2.4 : 1.95);
function stickGlove(k, lock) {
  const x = inp.x,
    y = -inp.z,
    q = Math.hypot(x, y) / (Math.max(Math.abs(x), Math.abs(y)) || 1);
  want.m = true;
  want.z = cl(x * q, -1, 1) * k.W;
  const v = cl(y * q, -1, 1);
  want.y = 1.1 + v * (v > 0 ? topY() - 1.1 : 1);
  const f = B.f;
  if (lock && f.u > 0.13 && !B.kd) {
    const d = Math.hypot(f.kz - want.z, f.k.y - want.y);
    // pomoć raste postupno, pa ruka nikad ne preskoči sama
    const a = LV().as * cl((0.62 - d) / 0.3, 0, 1) * cl((f.u - 0.13) / 0.12, 0, 1);
    want.z = lerp(want.z, f.kz, a);
    want.y = lerp(want.y, f.k.y, a);
  }
}
// Noga, isto pravilo za oba golmana: dok je ruka dolje i u stranu, noga je ispružena.
// Trzaj u stranu u visini struka također je izbaci na tren. Iz raskoraka se sporije ide na drugu stranu.
const LEG = 0.5,
  legLow = (z, y) => y < 0.92 && Math.abs(z) > 0.6;
function legStep(k, z, y, dt, me) {
  const h = k.lh || (k.lh = []);
  let on = legLow(z, y);
  if (me) {
    h.push([real, z]);
    while (h.length > 2 && h[1][0] < real - 0.15) h.shift();
    const d = z - h[0][1];
    if (!(k.leg > -0.2) && Math.abs(d) > 0.85 && Math.abs(z) > 0.8 && d * z > 0 && y < 1.4) k.leg = LEG;
    if (k.leg > -1) k.leg -= dt;
    if (k.leg > 0 && z * (k.le > 0 ? k.ls : z) > 0.3 && y < 1.4) on = true;
  }
  const s = Math.sign(z) || 1;
  if (on && k.le > 0 && s !== k.ls) on = false; // prvo povuče jednu nogu, pa tek onda drugu
  if (on && !(k.le > 0)) {
    k.ls = s;
    k.ly = cl(0.42 + (y - 1.1) * 0.45, 0.14, 0.6);
    if (me) {
      sweep(260, 720, 0.13);
      buzz(12);
    }
  }
  k.le = cl((k.le || 0) + (on ? dt / (me ? 0.1 : LV().ln) : -dt / 0.14), 0, 1);
  if (on) k.ly += (cl(0.42 + (y - 1.1) * 0.45, 0.14, 0.6) - k.ly) * Math.min(1, dt * 10);
}
const legE = (k) => k.le || 0;
// Brani li golman u ovom trenutku loptu kroz točku z, y? Isti račun crta zeleni krug i odlučuje o obrani.
const grip = (k, t, f) =>
  t
    ? (f.type === 2 ? 0.32 : 0.25) + (f.pen ? 0.1 : 0) + LV().gr + (k.d - 0.6) * 0.11
    : f.type === 2
      ? 0.45
      : 0.33 + (k.d - 0.6) * 0.2;
function saveBy(k, t, f) {
  const z = f.kz,
    y = f.k.y,
    r = grip(k, t, f),
    d = Math.hypot(z - k.x, y - k.y);
  if (d < (t ? LV().cb : LV().ca + 0.02)) return 'ulov';
  if (d < r) return 'ruka';
  if (legE(k) > 0.55 && legHit(k, z, y)) return 'noga';
  return touches(k, z, y, r) ? 'tijelo' : '';
}
const canOut = () => view === 'gk' && !B.f && !!(E || PEN || (DR && DR.w && kd() === 'gol'));
function keepers(dt, rdt) {
  const dt0 = dt;
  for (const t of [0, 1]) {
    const k = kp[t],
      s = -dir(t),
      p = gkOf(t),
      src = S ? S.p : E ? E.p : B.p,
      lock = B.f && B.f.s === s;
    if (!lock) {
      const a = B.mode === 'held' && B.by === p ? (t === 0 && view === 'gk' ? k.th : 0) : angTo(src, s);
      k.th += (a - k.th) * (1 - Math.exp(-(t === 0 && view === 'gk' ? 9 * rdt : 6 * dt)));
    }
    gf(k, t);
    let lz = 0,
      ly = 1.1; // kamo golman želi, po tome ide noga
    if (!lock) {
      let d = 0.6;
      if (t === 1 && S && S.out) d = S.out === 1 ? 3 : S.t < 0.24 ? 1.9 : 0.6;
      if (t === 0 && canOut() && inp.shoot) d = 3;
      const m = (d > k.d ? 5.6 : d < k.d && S ? 5 : 3) * dt;
      const was = k.d;
      k.d += cl(d - k.d, -m, m);
      if (dt > 0) k.dv = (k.d - was) / dt; // izlazi li ili se već vraća
    }
    if (lock && B.f.type === 2 && !B.kd && B.f.t > 0.12 && k.d > 0.6) {
      const f = B.f;
      k.d = Math.max(0.6, k.d - (t ? 1.75 : inp.shoot ? 1.7 : 3.6) * dt);
      gf(k, t);
      cross(f, k);
    }
    if (t === 0 && view === 'gk' && hold <= 0) {
      if (stick || inp.x || inp.z) stickGlove(k, lock);
      if (!want.m && !lock) {
        want.z = 0;
        want.y = lerp(1.1, 1.35, cl((k.d - 0.6) / 2.4, 0, 1));
      }
      lz = want.z;
      ly = want.y;
      glove(k, cl(want.z, -k.W, k.W), want.y, k.le > 0.3 && Math.sign(want.z) !== k.ls ? 4 : 8, rdt);
    } else if (t === 1 && S) {
      const h = S.hist[0] || [0, 0, 1.1],
        u = S.t / T_AIR,
        seen = Math.abs(h[1]) > 0.05,
        ln = S.plan === 'stay' ? 0 : S.sd * cl((u - 0.24) * 4, 0, 1) * (S.pen ? 1.15 : S.plan === 'lean' ? 0.85 : 0.5),
        z = seen ? (S.read ? -h[1] * 0.8 : h[1] * S.tr) : ln * (S.out === 1 ? 0.5 : 1);
      glove(
        k,
        latGoal(k, src, z),
        cl(
          lerp(
            S.pen && !seen && ln ? lerp(1.1, S.gy, Math.min(1, Math.abs(ln))) : lerp(1.1, h[2], 0.5),
            2.35,
            cl(k.R / Math.hypot(s * GX - src.x, src.z), 0, 1),
          ),
          0.2,
          2.05,
        ),
        3.4 + (k.d - 0.6) * 0.6,
        dt,
      );
    } else if (t === 1 && lock) {
      const f = B.f,
        dt = dt0 * (f.rs || 1),
        go_ = (z, y, sp) => {
          glove(k, z, y, sp, dt);
          if (f.type !== 2) {
            lz = z;
            ly = y;
          }
        },
        y = cl(f.type === 1 && f.u < UB ? 0.35 : f.k.y, 0.15, 2.05);
      if (f.type === 2) {
        if (f.t > 0.24) go_(cl(f.kz, -1.6, 1.6), cl(f.k.y, 0.15, topY(1)), 4.1);
      } else if (f.plan === 'fake' && k.d < 1.5) {
        if (f.t > 0.03) go_(Math.sign(f.to.z) !== f.sd ? cl(f.kz, -1.6, 1.6) : latGoal(k, f.a, -f.sd), y, 6);
      } else if (f.plan === 'stay' && k.d < 1.5) {
        if (f.t > 0.09) go_(cl(f.kz, -1.6, 1.6), y, 5.3);
      } else if (f.t > (k.d > 1.5 ? 0.08 : 0.15)) go_(cl(f.kz, -1.6, 1.6), y, k.d > 1.5 ? 4.8 : 3.5);
    } else if (p.ct > 0.3);
    else glove(k, 0, 1.1 + Math.sin(time * 3 + t) * 0.05, 3, dt);
    legStep(k, lz, ly, t === 0 && view === 'gk' ? rdt : dt, !t && view === 'gk');
    k.b += (k.x * 0.62 - k.b) * (1 - Math.exp(-10 * (t === 0 && view === 'gk' ? Math.max(dt, rdt * 0.8) : dt)));
    p.x = k.px + k.vx * k.b;
    p.z = k.pz + k.vz * k.b;
    p.yaw = Math.atan2(k.ux, k.uz);
    const hop = Math.max(0, k.y - 1.9);
    p.c.g.position.set(p.x, hop, p.z);
    p.c.g.rotation.y = p.yaw;
    if (B.mode === 'held' && B.by === p && !(p.ct > 0.14)) pose(p.c, { arm: B.t < 0.25 ? 0 : 1, t: time });
    else if (p.mood) pose(p.c, { [p.mood]: 1, t: time });
    else keep(p.c, s * k.x, k.y - hop, s * k.b, legE(k), s * k.ls, k.ly);
    ease(p.c, view === 'gk' && t === 0 ? Math.max(dt, rdt) : dt, 30);
    p.c.sh.position.set(p.x, 0.015, p.z);
  }
}
const want = { z: 0, y: 1 };
