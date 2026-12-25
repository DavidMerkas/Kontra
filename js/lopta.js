// Lopta: vođenje, dodavanje, let, obrana, gol

/* ---------- fizika lopte ---------- */
// Slobodna lopta: gravitacija, otpor zraka, odskok, stative, mreža i ograda. Korak je uvijek jednak, pa je i ponašanje isto na svakom mobitelu.
let phA = 0;
const UPV = V(0, 1, 0),
  AX = V(0, 0, 0);
// okretanje oko osi okomite na smjer: k = 1 je kotrljanje, negativno je natrag rotirana lopta
function spin(vx, vz, k, dt) {
  const v = Math.hypot(vx, vz);
  if (v < 0.05) return;
  AX.set(vz / v, 0, -vx / v);
  ballM.rotateOnWorldAxis(AX, cl((v / BR) * k, -26, 26) * dt);
}
function bounce(nx, ny, nz, e) {
  const d = B.v.x * nx + B.v.y * ny + B.v.z * nz;
  if (d >= 0) return 0;
  B.v.x -= (1 + e) * d * nx;
  B.v.y -= (1 + e) * d * ny;
  B.v.z -= (1 + e) * d * nz;
  return -d;
}
function postHit(s) {
  const p = B.p,
    R = BR + 0.06,
    dx = p.x - s * GX;
  let hit = 0;
  if (Math.abs(dx) > R) return 0;
  if (p.y < 2.1)
    for (const q of [-1.55, 1.55]) {
      const dz = p.z - q,
        d = Math.hypot(dx, dz);
      if (d < R && d > 0) {
        p.x += (dx / d) * (R - d);
        p.z += (dz / d) * (R - d);
        hit = Math.max(hit, bounce(dx / d, 0, dz / d, 0.62));
      }
    }
  const dy = p.y - 2.05,
    d = Math.hypot(dx, dy);
  if (Math.abs(p.z) < 1.6 && d < R && d > 0) {
    p.x += (dx / d) * (R - d);
    p.y += (dy / d) * (R - d);
    hit = Math.max(hit, bounce(dx / d, dy / d, 0, 0.62));
  }
  return hit;
}
function physics(dt) {
  phA = Math.min(0.06, phA + dt);
  while (phA >= NS) {
    phA -= NS;
    const p = B.p,
      v = B.v,
      s = Math.sign(p.x) || 1,
      was = Math.abs(p.x);
    v.y -= 9.81 * NS;
    v.multiplyScalar(1 - 0.012 * v.length() * NS);
    p.addScaledVector(v, NS);
    if (p.y < BR) {
      p.y = BR;
      if (v.y < -0.7) {
        if (v.y < -1.2) thud(100, Math.min(0.35, -v.y * 0.05), 0.05);
        v.y *= -0.7;
        v.x *= 0.86;
        v.z *= 0.86;
      } else {
        v.y = 0;
        const q = Math.exp(-0.7 * NS);
        v.x *= q;
        v.z *= q;
      }
    }
    const h = postHit(s);
    if (h > 3) {
      thud(640, Math.min(0.5, h * 0.05), 0.1);
      thud(930, Math.min(0.3, h * 0.03), 0.05);
      if (B.live && !B.post) {
        B.post = 1;
        shout(p.y > 1.8 && Math.abs(p.z) < 1.4 ? 'Prečka!' : 'Stativa!', '#a9b8e0');
      }
    }
    // cijela lopta mora prijeći crtu
    if (B.mode === 'free' && !dead && !(stopT > 0) && was <= GX + BR && Math.abs(p.x) > GX + BR) {
      if (Math.abs(p.z) < 1.5 && p.y < 2) {
        B.mode = 'net';
        const t = s > 0 ? 0 : 1;
        goal(t, B.post && B.live ? 'Od stative u mrežu' : B.why);
        B.live = null;
      } else if (outEnd(s)) return;
    }
    if (B.mode === 'free' && !dead && !(stopT > 0) && Math.abs(p.z) > HW + BR && Math.abs(p.x) <= GX + BR) outSide();
    if (inNet(p)) {
      const n = nets[s];
      n.live = true;
      netSim(n, NS, p, v);
      if (B.mode === 'net') {
        // krajnja granica ako bi lopta ipak prošla kroz oko mreže
        const lim = GX + netDepth(p.y) + 0.32;
        if (Math.abs(p.x) > lim) {
          p.x = s * lim;
          v.x = 0;
        }
        if (Math.abs(p.z) > NW + 0.24) {
          p.z = Math.sign(p.z) * (NW + 0.24);
          v.z = 0;
        }
        if (p.y > NH + 0.22) {
          p.y = NH + 0.22;
          v.y = 0;
        }
        if (Math.abs(p.x) < GX + BR + 0.05 && s * v.x < 0) v.x *= -0.2;
      }
    }
    // reklame oko terena
    if (Math.abs(p.z) > 8.62) {
      p.z = Math.sign(p.z) * 8.62;
      v.z *= -0.45;
    }
    if (Math.abs(p.x) > 16.6) {
      p.x = Math.sign(p.x) * 16.6;
      v.x *= -0.45;
    }
  }
  spin(B.v.x, B.v.z, B.p.y < BR + 0.03 ? 1 : 0.35, dt);
}

/* ---------- aut ---------- */
const inPlay = () => mode === 'igra' && !SO;
// preko uzdužne crte: lopta ide ekipi koja je nije zadnja dirala
function outSide() {
  B.live = null;
  if (!inPlay()) return;
  throwIn(1 - (B.lt || 0), cl(B.p.x, -GX + 1, GX - 1), Math.sign(B.p.z) * (HW - 0.3));
}
// preko gol crte: branič je skrenuo = aut iz kuta, inače lopta golmanu
function outEnd(s) {
  const d = s > 0 ? 1 : 0,
    sh = B.live;
  B.live = null;
  if (sh && !B.post) shout('Promašaj!', '#a9b8e0');
  if (!inPlay()) return false;
  if (B.lt === d && !B.gkt) {
    throwIn(1 - d, s * (GX - 0.6), (Math.sign(B.p.z) || 1) * (HW - 0.3));
    return false;
  }
  whistle(0.25);
  if (!sh) shout('Lopta golmanu', d ? '#a9b8e0' : '#f4f7ff');
  stopT = 0.8;
  after = () => {
    hold = 0;
    give(gkOf(d));
  };
  return false;
}
function throwIn(t, x, z) {
  const l = field(t);
  if (!l.length) return;
  whistle(0.3);
  shout('Aut!', t ? '#a9b8e0' : '#f4f7ff', t ? 'Lopta gostima' : 'Tvoja lopta');
  const p = near(l, { x, z });
  stopT = 1.15;
  AUT = { p, x, z };
  after = () => {
    p.x = x;
    p.z = z;
    p.vx = p.vz = 0;
    hold = 0;
    give(p, 1.6);
  };
}
// dok se čeka: jedan trči po loptu, protivnici se odmaknu tri metra
function autRun(dt) {
  for (const p of [...field(0), ...field(1)]) {
    const d = Math.hypot(p.x - AUT.x, p.z - AUT.z);
    if (p === AUT.p) run(p, AUT.x, AUT.z, Math.max(5, d * 2.2), dt);
    else if (p.t !== AUT.p.t && d < 3) go(p, (p.x - AUT.x) / (d || 1), (p.z - AUT.z) / (d || 1), 3.6, dt);
    else go(p, 0, 0, 0, dt);
  }
}

/* ---------- lopta ---------- */
function goal(t, why) {
  if (SO) SO.r[t]++;
  else if (mode === 'igra') {
    score[t]++;
    $('s' + t).textContent = score[t];
    const q = shotBy && shotBy.p.t === t ? shotBy : null;
    if (M && q) {
      add(q.p, 'g');
      if (q.as) add(q.as, 'a');
      if (!t) {
        M.fast = Math.max(M.fast, q.kmh);
        why = nameOf(q.p) + ', ' + q.kmh + ' km/h';
      }
    }
  } else DR.r = t;
  dead = 1.7;
  if (t && shotBy && shotBy.p.t) learn(shotBy.arm, true);
  const good = t === 0;
  RQ = null;
  goalT = time;
  if (M && !SO && shotBy && shotBy.p.t === t && time - shotBy.t < 2.2 && (good ? snim > 0 : snim > 1)) {
    RQ = { p: shotBy.p, kmh: shotBy.kmh, t0: shotBy.t, z: B.p.z, y: B.p.y, as: shotBy.as };
    dead = 1.3;
  }
  $('call').className = '';
  $('call').textContent = good ? 'Gool!' : 'Gol za njih';
  goalBar(t, shotBy && shotBy.p.t === t ? shotBy.p : null, why);
  stopF = calm ? 0 : 0.1;
  if (good && mode === 'igra' && !SO && shotBy && shotBy.p.t === 0 && !calm) {
    CEL = { p: shotBy.p, k: pick(['klizi', 'avion', 'saka']), t: 0 };
    dead = 2.15;
  }
  cheer = good ? 1 : 0.3;
  field(t).forEach((p) => (p.mood = 'yay'));
  T[1 - t].forEach((p) => (p.mood = 'sad'));
  buzz(good ? [40, 40, 90] : 30);
  if (good) {
    burst(GX - 0.5, 1.6, B.p.z);
    thud(70, 0.9, 0.9);
    sweep(300, 1400, 0.5);
  }
  if (!calm) shake = 0.2;
  next = 1 - t;
  hold = 0.9;
  whistle(0.4);
}
function ball(dt) {
  B.t += dt;
  if (B.mode === 'held') {
    const p = B.by;
    const dr =
      on &&
      !p.gk &&
      !(p.vk > 0) &&
      !S &&
      !E &&
      !PEN &&
      !dead &&
      !(stopT > 0) &&
      !(FT && FT.wait) &&
      Math.hypot(p.vx, p.vz) > 0.9;
    p.db = cl((p.db || 0) + (dr ? 6 : -8) * dt, 0, 1);
    const h0 = hand(p);
    if (p.db > 0) {
      const o = p.dt || 0;
      p.dt = (o + dt * HZ[p.t]) % 1;
      if (p.dt < o && dr) thud(105, 0.16, 0.05);
      p.dy = 0.115 + 0.85 * 4 * p.dt * (1 - p.dt);
      // kad ga drže, loptu vodi dalje od braniča, uz bok
      p.hs = cl((p.hs || 0) + (HD && HD.v === p ? dt : -dt) / 0.2, 0, 1);
      const sb = 0.33 + p.hs * 0.14,
        fb = 0.5 - p.hs * 0.55,
        w = V(Math.cos(p.yaw) * -sb + Math.sin(p.yaw) * fb, p.dy, Math.sin(p.yaw) * sb + Math.cos(p.yaw) * fb);
      w.x += p.x;
      w.z += p.z;
      h0.lerp(w, p.db);
      spin(Math.sin(p.yaw), Math.cos(p.yaw), 0.08, dt * 5);
    } else p.dt = 0.5;
    if (p.gk && p.ct > 0) {
      const k = kp[p.t],
        o = 0.24;
      p.ct -= dt;
      const w = V(k.px + k.vx * k.x + k.ux * o, k.y, k.pz + k.vz * k.x + k.uz * o);
      h0.lerp(w, cl(p.ct / 0.14, 0, 1));
    }
    if (B.gp && B.t < 0.13) h0.lerpVectors(B.gp, h0.clone(), B.t / 0.13);
    B.p.copy(h0);
    if (p.gk) {
      // tvoj golman čeka da izabereš kome, vidi gkStep
      if (B.t > 0.5 && p.t && field(1).length > 1 && !CT && !dead && mode === 'igra' && !SO) {
        const m = field(p.t)
          .slice()
          .sort(
            (a, b) =>
              d2(near(field(1 - p.t), b), b) +
              dir(p.t) * b.x * 0.25 -
              (d2(near(field(1 - p.t), a), a) + dir(p.t) * a.x * 0.25),
          )[0];
        pass(p, m);
      }
    } else if (!S && !E && !dead && !PEN && !(stopT > 0) && !(FT && FT.wait)) {
      safe -= dt;
      const o = near(field(1 - p.t), p);
      const db = drib(p);
      if (p.t === 0 && mode === 'igra') {
        tackle(o, p, dt);
        if (B.mode !== 'held' || B.by !== p || stopT > 0) return;
      }
      if (safe <= 0 && d2(o, p) < 1.02 && !(o.stun > 0)) {
        if (p.t)
          press = Math.min(0.9, press + dt / 1.5); // bot osjeti pritisak pa brže traži pas
        else {
          press += dt / ((p.piv ? 1.3 : db ? 1.5 : 1.7) * LV().pr);
          if (press >= 1) foul(o, p);
        }
      } else press = Math.max(0, press - dt * 1.4);
      // pravilo tri sekunde: stojiš s loptom u ruci
      if (p.t === 0 && mode === 'igra') {
        if (db || safe > 0) hold3 = 0;
        else hold3 += dt;
        if (hold3 > 2 && hold3 - dt <= 2) tip(0, 'Tri sekunde! Dodaj ili kreni', 1.2);
        if (hold3 > 3.2) {
          hold3 = 0;
          shout('Tri sekunde!', '#a9b8e0');
          whistle(0.4);
          give(field(1).length ? near(field(1), p) : gkOf(1), 1);
          p.stun = 0.4;
        }
      }
    }
  } else if (B.mode === 'pass') {
    const k = Math.min(1, B.t / B.T),
      b = B.to;
    B.p.set(
      lerp(B.a.x, b.x, k),
      lerp(B.a.y, B.roll ? 0.6 : 1.15, k) + (B.roll ? 0 : 4.9 * B.T * B.T * k * (1 - k)),
      lerp(B.a.z, b.z, k),
    );
    if (k > 0.15 && k < 0.95)
      for (const o of field(1 - b.t))
        if (
          !B.seen.has(o) &&
          !(o.stun > 0) &&
          Math.hypot(o.x - B.p.x, o.z - B.p.z) < (o.cut > 0 ? CUTR : 0.6) &&
          B.p.y < 2.1
        ) {
          B.seen.add(o);
          if (o === ctrl || Math.random() < (o.t ? (b.piv ? LV().ip : 0.55) : 0.22)) {
            add(o, 'st');
            o.cut = 0;
            give(o);
            if (o.t === 0) {
              shout('Presjekao!', '#3dff7c');
              cheer = 0.8;
              thud(300, 0.4, 0.4);
              stopF = calm ? 0 : 0.07;
              buzz([15, 15, 40]);
              burst(B.p.x, 1.1, B.p.z, 8);
            } else shout('Presječeno!', '#a9b8e0');
            return;
          }
        }
    spin(b.x - B.a.x, b.z - B.a.z, B.roll ? 0.3 : -0.05, dt);
    if (k >= 1) {
      B.roll = false;
      const kon = B.from.gk && !b.gk;
      give(b, b.piv ? 0.2 : 0.7);
      if (kon) caught(b);
      thud(150, 0.15, 0.1);
    }
  } else if (B.mode === 'shot') {
    const f = B.f;
    f.t += dt;
    f.u = f.t / f.dur;
    at(f, Math.min(1, f.u), B.p);
    spin(f.s, 0, f.type === 1 && f.u > UB ? 1.9 : -1.9, dt);
    const df = f.by.t ? 0 : 1;
    if (f.u < f.uk)
      for (const o of field(df))
        // šut s poda je brz, pa branič stigne zatvoriti samo ono što mu je ravno na tijelu
        if (Math.hypot(o.x - B.p.x, o.z - B.p.z) < (f.gr ? 0.25 : 0.36) && B.p.y < 2.26 + o.h) {
          thud(130, 0.6, 0.4);
          {
            // odbije se kao od ruku: sredina natrag, rub u stranu
            const v = velAt(f, Math.max(0.02, f.u)),
              q = cl((B.p.z - o.z) / 0.36, -1, 1);
            free(-v.x * rnd(0.12, 0.3), rnd(1.5, 4), v.z * 0.3 + q * Math.abs(v.x) * 0.38);
          }
          B.lt = o.t;
          B.gkt = 0;
          shout('Blok!', df ? '#a9b8e0' : '#f4f7ff');
          return;
        }
    if (f.type === 1 && f.u >= UB && !f.bn) {
      f.bn = 1;
      thud(120, 0.4, 0.2);
    }
    // ako je krug bio zelen u zadnjem trenu prije lopte, i to je obrana
    if (!df && f.u < f.uk) f.pre = saveBy(kp[0], 0, f) || (f.uk - f.u < 0.05 ? f.pre : '');
    if (!B.kd && f.u >= f.uk) {
      B.kd = true;
      const K = kp[df],
        gr = grip(K, df, f),
        how_ = saveBy(K, df, f) || f.pre,
        lg = how_ === 'noga';
      if (how_) {
        if (!df) learn(f.arm, false);
        B.p.copy(f.k);
        thud(200, 0.8, 0.6);
        if (how_ === 'ulov') {
          const g = gkOf(df);
          add(g, 'sv');
          B.f = null;
          give(g, 1);
          g.ct = 0.55;
          hold = 0.7;
          if (df) {
            thud(90, 0.7, 0.8);
            shout('Ulovio je!', '#a9b8e0');
            return;
          }
          if (M && !SO) M.ct++;
          stopF = calm ? 0 : 0.16;
          last3 = { p: f.k.clone(), t: 0.5, c: 0x3dff7c };
          thud(90, 0.7, 0.8);
          blip();
          buzz([20, 20, 90]);
          shout('Ulovio!', '#3dff7c', f.kmh + ' km/h');
          cheer = 1;
          burst(B.p.x, B.p.y + 0.3, B.p.z, 9);
          return;
        }
        // odbijanje: što je dalje od sredine ruke ili noge, to više skrene u stranu
        const iv = velAt(f, f.uk).length(),
          bod = how_ === 'tijelo',
          cz = lg ? K.b + K.ls * 1.05 : bod ? K.b : K.x,
          cy = lg ? K.ly : bod ? 1 : K.y,
          q = cl((f.kz - cz) / gr, -1, 1) || rnd(-0.5, 0.5),
          w = cl((f.k.y - cy) / gr, -1, 1),
          // pogodak u sredinu ruke ili tijela umrtvi loptu pred golmanom, a rub je skrene u stranu
          e = Math.min(1, Math.hypot(q, w * 0.6)),
          soft = !lg && e < 0.62,
          fw = iv * (soft ? 0.06 : rnd(0.1, 0.18) * (1.15 - Math.abs(q) * 0.6)),
          sd = iv * q * (soft ? 0.05 : rnd(0.32, 0.45));
        free(K.ux * fw + K.vx * sd, soft ? 0.6 : Math.max(0.6, 1.6 + w * iv * 0.2), K.uz * fw + K.vz * sd);
        B.lt = df;
        B.gkt = 1;
        if (df === 0 && !soft && mode === 'igra' && !SO && Math.random() < 0.4) {
          const m = near(field(0), B.p),
            x = m.x - B.p.x,
            z = m.z - B.p.z,
            n = Math.hypot(x, z) || 1,
            v = cl(n * 1.5, 3.5, 8);
          B.v.set((x / n) * v, rnd(1.6, 3), (z / n) * v);
        }
        add(gkOf(df), 'sv');
        if (df === 0) {
          thud(420, 0.5, 0.7);
          stopF = calm ? 0 : 0.13;
          hold = 0.75;
          last3 = { p: f.k.clone(), t: 0.7, c: 0x3dff7c };
          buzz([15, 20, 60]);
          shout(lg || f.k.y < 0.55 ? 'Nogom!' : f.k.y > 1.5 ? 'Skinuo!' : 'Obrana!', '#f4f7ff', f.kmh + ' km/h');
          cheer = 1;
          burst(B.p.x, B.p.y, B.p.z, 22);
          if (!calm) shake = 0.16;
        } else shout(lg ? 'Obranio nogom!' : 'Obranio!', '#a9b8e0');
        return;
      }
      if (df === 0) {
        const dz = f.kz - K.x,
          dy = f.k.y - K.y,
          m = Math.hypot(dz, dy) - gr;
        last3 = { p: f.k.clone(), t: 1.3, c: 0xff2a3a };
        f.why =
          m < 0.2
            ? 'Za dlaku!'
            : Math.hypot(f.kz - want.z, f.k.y - want.y) < gr + 0.1
              ? 'Dobra strana, malo kasno'
              : 'Otišla je ' +
                [
                  Math.abs(dy) > 0.3 ? (dy > 0 ? 'gore' : 'dolje') : '',
                  Math.abs(dz) > 0.3 ? (dz > 0 ? 'desno' : 'lijevo') : '',
                ]
                  .filter(Boolean)
                  .join(' ');
      }
    }
    // zadnjih pola metra vodi prava fizika: stativa, prečka, mreža ili pokraj
    if (f.u >= 1 || (B.kd && Math.abs(B.p.x) > GX - 0.45)) {
      const v = velAt(f, Math.min(1, f.u));
      free(v.x, v.y, v.z);
      B.live = f.by;
      B.post = 0;
      B.gkt = 0;
      B.why = f.why;
    }
  } else {
    physics(dt);
    if (B.mode !== 'free' || !inPlay() || dead > 0 || stopT > 0) return;
    const s = Math.sign(B.p.x) || 1,
      d = s > 0 ? 1 : 0,
      inz = zoneD(B.p.x, B.p.z, s) < ZR;
    // lopta u golmanovom prostoru: pokupi je kad uspori
    if ((inz && B.t > 0.45 && B.p.y < 1.5 && B.v.length() < 6) || (inz && B.t > 1.6) || B.t > 6) {
      const g = gkOf(d);
      B.mode = 'pass';
      B.roll = true;
      B.a = B.p.clone();
      B.t = 0;
      B.T = Math.max(0.2, d2(g, B.p) / 7);
      B.to = g;
      B.from = g;
      B.seen = new Set(all);
      hold = 0;
      return;
    }
    if (B.t > 0.22 && B.p.y < 1.9) {
      const n = near(
        [...field(0), ...field(1)].filter((p) => !(p.stun > 0) && !(p.h > 0)),
        B.p,
      );
      if (d2(n, B.p) < 0.75) {
        give(n);
        thud(150, 0.15, 0.1);
      }
    }
  }
}
// ispružena noga kao odsječak od kuka do stopala
function legHit(k, z, y) {
  const x = (z - k.b) * k.ls,
    t = cl(x / 1.12, 0, 1);
  return x > -0.1 && x < 1.34 && Math.abs(y - lerp(0.62, k.ly, t)) < 0.27;
}
