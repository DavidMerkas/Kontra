// Lopta: vođenje, dodavanje, let, obrana, gol

/* ---------- lopta ---------- */
function goal(t, why) {
  if (SO) SO.r[t]++;
  else if (mode === 'igra') {
    score[t]++;
    $('s' + t).textContent = score[t];
    const q = shotBy;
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
  const good = t === 0;
  RQ = null;
  goalT = time;
  if (M && !SO && shotBy && (good ? snim > 0 : snim > 1)) {
    RQ = { p: shotBy.p, kmh: shotBy.kmh, t0: shotBy.t, z: B.p.z, y: B.p.y, as: shotBy.as };
    dead = 1.3;
  }
  shout(good ? 'Gool!' : 'Gol za njih', good ? '#f4f7ff' : '#a9b8e0', why);
  cheer = good ? 1 : 0.3;
  field(t).forEach((p) => (p.mood = 'yay'));
  T[1 - t].forEach((p) => (p.mood = 'sad'));
  buzz(good ? [40, 40, 90] : 30);
  if (good) burst(GX - 0.5, 1.6, B.p.z);
  if (!calm) shake = 0.2;
  next = 1 - t;
  hold = 0.9;
  whistle(0.4);
}
function ball(dt) {
  B.t += dt;
  if (B.mode === 'held') {
    const p = B.by;
    const dr = on && !p.gk && !S && !E && !PEN && !dead && !(stopT > 0) && Math.hypot(p.vx, p.vz) > 0.9;
    p.db = cl((p.db || 0) + (dr ? 6 : -8) * dt, 0, 1);
    const h0 = hand(p);
    if (p.db > 0) {
      const o = p.dt || 0;
      p.dt = (o + dt * HZ[p.t]) % 1;
      if (p.dt < o && dr) thud(105, 0.16, 0.05);
      p.dy = 0.115 + 0.85 * 4 * p.dt * (1 - p.dt);
      const w = V(
        Math.cos(p.yaw) * -0.33 + Math.sin(p.yaw) * 0.5,
        p.dy,
        Math.sin(p.yaw) * 0.33 + Math.cos(p.yaw) * 0.5,
      );
      w.x += p.x;
      w.z += p.z;
      h0.lerp(w, p.db);
      ballM.rotation.x += dt * 7;
    } else p.dt = 0.5;
    if (p.gk && p.ct > 0) {
      const k = kp[p.t],
        o = 0.24;
      p.ct -= dt;
      const w = V(k.px + k.vx * k.x + k.ux * o, k.y, k.pz + k.vz * k.x + k.uz * o);
      h0.lerp(w, cl(p.ct / 0.14, 0, 1));
    }
    B.p.copy(h0);
    if (p.gk) {
      if (B.t > 0.75 && !dead && mode === 'igra' && !SO) {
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
    } else if (!S && !E && !dead && !PEN && !(stopT > 0)) {
      safe -= dt;
      const o = near(field(1 - p.t), p);
      const fr = front(o, p),
        db = drib(p);
      if (safe <= 0 && d2(o, p) < 1.02 && !(o.stun > 0)) {
        if (p.t) {
          if (fr) press += dt / 1.5;
          if (press >= 1) steal(o, p);
        } else if (!db && p.piv) {
          press += dt / (1.15 * LV().pr);
          if (press >= 1) steal(o, p);
        } else if (!db) press = Math.max(0, Math.min(press, 0.7) - dt * 0.3);
        else {
          press += dt / ((fr ? 1.05 : 2.6) * LV().pr);
          if (press >= 1) {
            if (!fr) foul(o, p);
            else {
              press = 1;
              if (lowAt(p.dt)) steal(o, p);
            }
          }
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
    B.p.set(lerp(B.a.x, b.x, k), lerp(B.a.y, 1.15, k) + Math.sin(k * Math.PI) * (0.2 + B.T * 0.8), lerp(B.a.z, b.z, k));
    if (k > 0.15 && k < 0.95)
      for (const o of field(1 - b.t))
        if (!B.seen.has(o) && !(o.stun > 0) && Math.hypot(o.x - B.p.x, o.z - B.p.z) < 0.6 && B.p.y < 2) {
          B.seen.add(o);
          if (o === ctrl || Math.random() < (b.piv && o.t ? LV().ip : 0.55)) {
            add(o, 'st');
            give(o);
            if (o.t === 0) {
              shout('Presjekao!');
              cheer = 0.8;
            } else shout('Presječeno!', '#a9b8e0');
            return;
          }
        }
    if (k >= 1) {
      give(b, b.piv ? 0.2 : 0.7);
      thud(150, 0.15, 0.1);
    }
  } else if (B.mode === 'shot') {
    const f = B.f;
    f.t += dt;
    f.u = f.t / f.dur;
    at(f, Math.min(1, f.u), B.p);
    ballM.rotation.z -= dt * 22;
    const df = f.by.t ? 0 : 1;
    if (f.u < f.uk)
      for (const o of field(df))
        if (Math.hypot(o.x - B.p.x, o.z - B.p.z) < 0.36 && B.p.y < 2.26 + o.h) {
          thud(130, 0.6, 0.4);
          free(-f.s * rnd(3, 5), 3, rnd(-3, 3));
          shout('Blok!', df ? '#a9b8e0' : '#f4f7ff');
          return;
        }
    if (f.type === 1 && f.u >= 0.68 && !f.bn) {
      f.bn = 1;
      thud(120, 0.4, 0.2);
    }
    if (!B.kd && f.u >= f.uk) {
      B.kd = true;
      const gr =
          (df ? (f.type === 2 ? 0.32 : 0.25) : f.type === 2 ? 0.45 : 0.33) +
          (df && f.pen ? 0.1 : 0) +
          (df ? LV().gr : 0) +
          (kp[df].d - 0.6) * (df ? 0.11 : 0.2),
        K = kp[df];
      if (touches(K, f.kz, f.k.y, gr)) {
        B.p.copy(f.k);
        thud(200, 0.8, 0.6);
        if (df === 0 && Math.hypot(f.kz - K.x, f.k.y - K.y) < LV().ca + 0.02) {
          add(gkOf(0), 'sv');
          if (M && !SO) M.ct++;
          const g = gkOf(0);
          B.f = null;
          give(g, 1);
          g.ct = 0.55;
          hold = 0.7;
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
        const fw = rnd(4, 8.5),
          sd = (f.kz - K.b) * 4 + rnd(-2, 2);
        free(K.ux * fw + K.vx * sd, rnd(2, 4.5), K.uz * fw + K.vz * sd);
        if (df === 0 && mode === 'igra' && !SO && Math.random() < 0.6) {
          const m = near(field(0), B.p),
            x = m.x - B.p.x,
            z = m.z - B.p.z,
            n = Math.hypot(x, z) || 1,
            v = cl(n * 1.7, 4, 9);
          B.v.set((x / n) * v, rnd(2.4, 3.4), (z / n) * v);
        }
        add(gkOf(df), 'sv');
        if (df === 0) {
          thud(420, 0.5, 0.7);
          stopF = calm ? 0 : 0.13;
          hold = 0.75;
          last3 = { p: f.k.clone(), t: 0.7, c: 0x3dff7c };
          buzz([15, 20, 60]);
          shout(f.k.y < 0.55 ? 'Nogom!' : f.k.y > 1.5 ? 'Skinuo!' : 'Obrana!', '#f4f7ff', f.kmh + ' km/h');
          cheer = 1;
          burst(B.p.x, B.p.y, B.p.z, 22);
          if (!calm) shake = 0.16;
        } else shout('Obranio!', '#a9b8e0');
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
    if (f.u >= 1) {
      const z = Math.abs(f.to.z),
        y = f.to.y,
        fr = (z > 1.46 && z < 1.68 && y < 2.15) || (y > 1.93 && y < 2.18 && z < 1.62);
      if (fr) {
        thud(640, 0.5, 0.1);
        thud(930, 0.3, 0.05);
        free(-f.s * rnd(5, 8), rnd(1, 3), rnd(-3, 3));
        shout('Stativa!', '#a9b8e0');
        return;
      }
      if (z < 1.5 && y < 2) {
        B.mode = 'net';
        B.v.set(f.s * 7, -0.5, 0);
        B.f = null;
        goal(f.by.t, f.why);
        return;
      }
      B.mode = 'free';
      B.t = 0;
      B.f = null;
      B.v.set(f.s * 9, 1, 0);
      hold = 0.4;
      shout('Promašaj!', '#a9b8e0');
    }
  } else {
    B.v.y -= 9.8 * dt;
    B.p.addScaledVector(B.v, dt);
    if (B.p.y < 0.14) {
      B.p.y = 0.14;
      if (B.v.y < -1.2) thud(100, 0.2, 0.05);
      B.v.y *= -0.58;
      B.v.x *= 0.82;
      B.v.z *= 0.82;
    }
    ballM.rotation.z -= B.v.x * dt * 4;
    if (B.mode === 'net') {
      const s = Math.sign(B.p.x);
      if (Math.abs(B.p.x) > GX + 0.85) {
        if (Math.abs(B.v.x) > 3) bul = { s, z: B.p.z, y: B.p.y, t: 0 };
        B.p.x = s * (GX + 0.85);
        B.v.x = -s * 0.3;
      }
      B.p.z = cl(B.p.z, -1.4, 1.4);
    } else {
      if (Math.abs(B.p.z) > HW + 0.6) {
        B.p.z = Math.sign(B.p.z) * (HW + 0.6);
        B.v.z *= -0.6;
      }
      if (Math.abs(B.p.x) > 16) {
        B.p.x = Math.sign(B.p.x) * 16;
        B.v.x *= -0.4;
      }
      const s = Math.sign(B.p.x),
        out = Math.abs(B.p.x) > GX,
        inz = zoneD(B.p.x, B.p.z, s) < ZR;
      if (mode !== 'igra' || SO) return;
      if ((out && B.t > 0.7) || (inz && B.t > 0.9) || B.t > 4) {
        give(gkOf(s > 0 ? 1 : 0));
        hold = 0;
        return;
      }
      if (B.t > 0.22 && B.p.y < 1.7) {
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
}
