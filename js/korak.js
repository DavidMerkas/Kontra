// Glavna petlja: jedan korak igre

/* ---------- korak igre ---------- */
function step(rdt) {
  if (paused) return;
  real += rdt;
  if (RP) return replayStep(rdt);
  RD = rdt;
  if (view !== pv) {
    pv = view;
    if (stick) {
      stick.x = stick.lx;
      stick.y = stick.ly;
      inp.x = inp.z = 0;
    }
    drawStick();
  }
  let dt =
    rdt *
    (S
      ? S.gr
        ? 0.8
        : T_S
      : E
        ? E.pre > 0
          ? 0.05
          : 0.36
        : (hold > 0.25 && !dead) || (B.mode === 'shot' && !B.f.by.t)
          ? 0.6
          : 1);
  if (stopF > 0) {
    stopF -= rdt;
    dt = rdt * 0.03;
  }
  if (slowT > 0) {
    slowT -= rdt;
    dt *= 0.35;
  }
  time += dt;
  if (on) {
    if (inMatch()) {
      matchStep(dt);
      if (!on) return;
    }
    possT += dt;
    duelCd -= rdt;
    vkCd -= rdt;
    cutStep(rdt);
    pressStep(rdt);
    for (const p of [...squad(0), ...squad(1)])
      if (p.out > 0) {
        p.out -= dt;
        if (p.out <= 0) {
          p.out = 0;
          p.x = 0;
          p.z = HW - 0.4;
          p.vx = p.vz = p.h = 0;
          p.c.g.visible = p.c.sh.visible = true;
        }
      }
    const q = [...squad(0), ...squad(1)].find((p) => p.out > 0);
    $('pw').hidden = !q && !SO;
    if (SO) $('pw').textContent = 'Sedmerci ' + SO.r[0] + ' : ' + SO.r[1];
    else if (q) $('pw').textContent = (q.t ? 'Gosti igrač manje ' : 'Mi igrač manje ') + Math.ceil(q.out) + ' s';
    if (tipT > 0) {
      tipT -= rdt;
      if (tipT <= 0) $('tip').hidden = true;
    }
    if (dead > 0) {
      dead -= rdt;
      if (CEL) celStep(dt, rdt);
      else if (mode === 'igra' && !SO && dead < 1.15) ctMove(next, dt, shotBy && shotBy.p);
      else for (const p of [...field(0), ...field(1)]) go(p, 0, 0, 0, dt);
      if (dead <= 0) {
        CEL = null;
        SO ? soEnd() : mode === 'igra' ? (RQ && rN > 20 ? replay() : restart(next)) : drillEnd();
        return;
      }
    } else if (stopT > 0) {
      stopT -= rdt;
      if (GRB) grabStep(dt, rdt);
      else if (AUT) autRun(dt);
      else for (const p of [...field(0), ...field(1)]) go(p, 0, 0, 0, dt);
      if (stopT <= 0) {
        const f = after;
        after = null;
        f && f();
        if (!on) return;
      }
    } else if (mode !== 'igra') drillStep(dt, rdt);
    else if (CT) ctStep(dt);
    else if (FT && FT.wait) setStep(dt, rdt);
    else if (PEN) {
      PEN.t += rdt;
      if (!PEN.p.t && PEN.t > 0.9) tryShot();
      else if (PEN.p.t && PEN.t > 1.2) {
        const p = PEN.p;
        PEN = null;
        botShot(p, true);
      }
    } else if (SO) {
      [...field(0), ...field(1)].forEach((p) => go(p, 0, 0, 0, dt));
      if (S) shotStep(dt);
      else if (E) botShotStep(dt);
      else if (B.mode !== 'shot') {
        SO.e += rdt;
        if (SO.e > 1.2) soEnd();
        if (!on) return;
      }
    } else {
      const h = B.mode === 'held' ? B.by : null;
      gkStep(rdt);
      ftStep(dt);
      pasStep(dt);
      if (S) shotStep(dt);
      else if (E) botShotStep(dt);
      if (B.mode === 'free') {
        loose(dt);
      } else if ((S && S.pen) || (E && E.pen) || (B.mode === 'shot' && B.f.pen)) {
        // sedmerac: svi osim šutera i golmana miruju
        for (const p of [...field(0), ...field(1)]) go(p, 0, 0, 0, dt);
      } else {
        attackers(poss, dt);
        defenders(1 - poss, dt);
        if (h && !h.gk && B.by === h && !S && !E) {
          if (h.t === 0) runBall(h, dt);
          else botBall(h, dt);
        }
      }
      guardStep(dt);
      swapT -= rdt;
      if (poss === 1 && B.mode !== 'free' && !E && !S) {
        const n = near(field(0), B.p);
        if (swapT <= 0 && n !== ctrl && d2(n, B.p) < d2(ctrl, B.p) - 1.2) ctrl = n;
      } else if (B.mode === 'free') {
        const n = near(field(0), B.p);
        if (n !== ctrl && d2(n, B.p) < d2(ctrl, B.p) - 0.8) ctrl = n;
      }
      if (B.mode === 'held' && inp.want && B.by.t === 0 && !S) {
        inp.want = false;
        tryShot();
      }
    }
    const fl = [...field(0), ...field(1)];
    for (let i = 0; i < fl.length; i++)
      for (let j = i + 1; j < fl.length; j++) {
        const a = fl[i],
          b = fl[j],
          d = d2(a, b) || 0.01,
          // držanje je na duljini ruke
          md = HD && (a === HD.o || a === HD.v) && (b === HD.o || b === HD.v) ? 0.92 : 0.66;
        if (d < md && !(a.h > 0) && !(b.h > 0) && !GRB && !(a.fall > 0) && !(b.fall > 0)) {
          const m = md - d,
            x = ((a.x - b.x) / d) * m,
            z = ((a.z - b.z) / d) * m,
            w = a.piv && a.t === poss ? 0.12 : b.piv && b.t === poss ? 0.88 : 0.5;
          a.x += x * w;
          a.z += z * w;
          b.x -= x * (1 - w);
          b.z -= z * (1 - w);
        }
      }
  } else {
    for (const p of [...field(0), ...field(1)]) {
      const q = p.piv ? 3 : p.lane + 1;
      p.x = [2.2, 3.4, 1.4, 6.1][q] + (p.t ? 3.4 : 0);
      p.z = [-3, 0.6, 3, -0.9][q] * (p.t ? 0.8 : 1);
      p.yaw = p.t ? -1.6 : 1.6;
    }
    B.mode = 'held';
    B.by = A[1];
  }
  const sh = S || E;
  for (const p of [...field(0), ...field(1)]) {
    const v = Math.hypot(p.vx, p.vz),
      has = B.mode === 'held' && B.by === p,
      o = { t: time + p.lane * 1.3 + p.t };
    if (p.rel > 0) p.rel -= dt;
    const shooting = (S && S.p === p) || (E && E.p === p);
    if (!shooting && p.h > 0) {
      p.h = Math.max(0, p.h - dt * 2.6);
    }
    // blok skače uz šutera
    if (sh && !sh.pen && p.t !== sh.p.t) {
      const g = dir(sh.p.t) * GX;
      if (d2(p, sh.p) < 3.2 && Math.abs(p.x - g) < Math.abs(sh.p.x - g)) {
        o.up = 1;
        p.h = sh.p.h * 0.55;
        look(p, sh.p.x, sh.p.z, dt);
      }
    } else if (!shooting && on) {
      if (GRB && (p === GRB.o || p === GRB.v));
      else if (HD && p === HD.o) look(p, HD.v.x, HD.v.z, dt * 1.5);
      else if (HD && p === HD.v) look(p, HD.o.x, HD.o.z, dt);
      else if (CEL && p === CEL.p);
      else if (p.fall > 0);
      else if (p.vk > 0) look(p, p.x + p.vd.fx, p.z + p.vd.fz, dt * 1.6);
      else if (p.mood) look(p, p.x * 0.5, 9, dt);
      else if (poss !== p.t || B.mode === 'free' || (p.piv && !has && d2(p, B.p) < 12)) look(p, B.p.x, B.p.z, dt);
      else if (v > 0.6) look(p, p.x + p.vx, p.z + p.vz, dt);
      else look(p, dir(p.t) * GX, 0, dt);
      if (poss !== p.t && d2(p, B.p) < 1.9 && !p.mood && !PEN && !(sh && sh.pen)) o.up = 1;
    }
    if (v > 0.5 && !p.h) {
      p.ph += v * dt * 3.4;
      o.run = p.ph;
      o.lean = v / 5;
    }
    if (has) {
      if (p.db > 0.3) o.drib = p.dy;
      else o.arm = 0;
    }
    if (poss !== p.t && !p.mood && d2(p, B.p) < 4) o.low = 1;
    if (shooting) {
      const w = S || E;
      o.air = w.pen || w.gr ? 0 : 1;
      o.arm = Math.min(1, w.t / 0.16);
      if (w.fake) o.arm = w.t < 0.3 ? Math.min(1.5, w.t / 0.17) : 1;
      o.run = null;
    }
    if (p.stp > 0) {
      p.stp -= dt;
      o.stp = Math.min(1, p.stp / 0.15);
      delete o.run;
    }
    if (p.cut > 0) o.up = 1;
    if (p.rel > 0) {
      o.arm = Math.min(3, 1.9 + (0.5 - p.rel) * 7);
      o.air = p.h > 0.05 ? 1 : 0;
    }
    if (p.mood && !(CEL && CEL.p === p)) o[p.mood] = 1;
    if (HD && p === HD.o) {
      o.push = Math.min(1, HD.t / 0.15);
      delete o.up;
      delete o.low;
    }
    if (HD && p === HD.v) o.shld = Math.min(1, HD.t / 0.2);
    if (GRB && p === GRB.o) o.hug = 1;
    if (GRB && p === GRB.v) o.held = 1;
    if (FT && FT.wait && p.t !== FT.t && v < 1.2) o.up = 1;
    if (CEL && CEL.p === p && CEL.t > 0.3) o.cel = CEL.k;
    let lay = 0;
    if (p.fall > 0) {
      p.fall -= dt;
      lay = cl((1.25 - p.fall) / 0.22, 0, 1) * cl(p.fall / 0.34, 0, 1);
      o.fall = lay;
      delete o.run;
      delete o.up;
      delete o.low;
    }
    if (
      (p.piv || (p.wr > 0 && atWing(p))) &&
      on &&
      !has &&
      !sh &&
      poss === p.t &&
      B.mode === 'held' &&
      !B.by.gk &&
      dir(p.t) * p.x > 6 &&
      lane(B.by, p, field(1 - p.t)) > 0.75
    )
      o.call = 1;
    // u akciji ruku diže samo onaj kome treba dodati, i to kad je put čist
    if (FT && !FT.wait && !FT.t && FT.k && FT.k !== 'blok' && !p.t) {
      if (p === FT.r && playOpen()) o.call = 1;
      else delete o.call;
    }
    if (p.mood === 'yay' && !calm && !(CEL && CEL.p === p)) p.h = Math.abs(Math.sin(time * 8 + p.lane)) * 0.3;
    if (o.run === null) delete o.run;
    // naginjanje: tijelo ide u zavoj, unatrag kad koči i naprijed kad kreće
    {
      const q = dt > 0 ? 1 - Math.exp(-9 * dt) : 0,
        lx = Math.cos(p.yaw),
        lz = -Math.sin(p.yaw),
        ax = dt > 0 ? (p.vx - (p.ox || 0)) / dt : 0,
        az = dt > 0 ? (p.vz - (p.oz || 0)) / dt : 0;
      p.bs = (p.bs || 0) + (cl((ax * lx + az * lz) * 0.011, -0.2, 0.2) - (p.bs || 0)) * q;
      p.bf = (p.bf || 0) + (cl((ax * -lz + az * lx) * 0.007, -0.12, 0.12) - (p.bf || 0)) * q;
      p.ox = p.vx;
      p.oz = p.vz;
      o.bs = p.bs;
      o.bf = p.bf;
    }
    pose(p.c, o);
    // varka iz snimke, na kraju se stopi u trčanje
    p.vw = p.vk > 0 ? 1 : Math.max(0, (p.vw || 0) - dt / 0.18);
    if (p.vw > 0 && !shooting && p.vd && !(p.fall > 0) && !p.mood) klip(p.c, 'varka', vkU(p), p.vs, p.vw);
    p.lk = cl((p.lk || 0) + (p.vk > 0 && p.vs < 0 ? dt : -dt) / 0.12, 0, 1);
    ease(p.c, dt, p.rel > 0 ? 34 : p.vk > 0 ? 30 : shooting ? 26 : 20);
    p.c.g.position.set(p.x, p.h + lay * 0.13, p.z);
    p.c.g.rotation.order = 'YXZ';
    p.c.g.rotation.y = p.yaw;
    p.c.g.rotation.x = -lay * 1.42;
    p.c.sh.position.set(p.x, 0.015, p.z);
    p.c.sh.scale.setScalar(1 - cl(p.h * 0.45, 0, 0.5));
  }
  keepers(dt, rdt);
  if (on || true) ball(dt);
  netStep(dt, null);
  if (B.mode !== 'shot' && !S && !E && !PEN && mode === 'igra' && !SO && view !== 'side') {
    hold -= rdt;
    if (hold <= 0 && !dead) {
      view = 'side';
      drawStick();
      sweep(900, 350, 0.2);
    }
  }
  sun.target.position.set(cl(ct.x, -9, 9), 0, 0);
  sun.position.set(sun.target.position.x - 3, 11, 6);
  if (on) rec();
  // oznake
  ballM.position.copy(B.p);
  ballS.position.set(B.p.x, 0.02, B.p.z);
  ballS.scale.setScalar(1 / (1 + B.p.y * 0.25));
  $('tip').classList.toggle('up', view === 'gk');
  const side = on && view === 'side' && !dead && !AUT && !GRB;
  rT.visible = !!TU && on && ST[TU.i].f === 'run' && !TU.done;
  if (rT.visible) {
    rT.position.set(5, 0.03, -2);
    rT.scale.setScalar(1 + Math.sin(real * 6) * 0.08);
  }
  rMe.visible = side;
  rMe.position.set(ctrl.x, 0.025, ctrl.z);
  const mine = side && B.mode === 'held' && B.by.t === 0 && (!B.by.gk || gkHold());
  if (ctrl !== wasMe) {
    wasMe = ctrl;
    mePop = 1;
  }
  mePop = Math.max(0, mePop - rdt * 4);
  const bobY = calm ? 0 : Math.sin(real * 6) * 0.06,
    opp = (B.mode === 'held' && B.by.t === 1 && !B.by.gk && side) || !!E ? (E ? E.p : B.by) : null;
  mMe.visible = side;
  mMe.position.set(ctrl.x, 2.2 + ctrl.h + bobY, ctrl.z);
  mMe.scale.setScalar(1 + mePop * 0.9);
  mBy.visible = !!opp && !(E && E.pen) && (!!E || d2(opp, ctrl) > 1.3);
  if (opp) mBy.position.set(opp.x, (E ? 2.75 : 2.2) + opp.h + bobY, opp.z);
  mMe.quaternion.copy(cam.quaternion);
  mBy.quaternion.copy(cam.quaternion);
  rMe.scale.setScalar(1 + mePop * 0.8);
  // okvir gola ispred kamere postane proziran dok braniš
  {
    const m = postM[-1],
      see = view === 'gk' && on;
    if (m.transparent !== see) {
      m.transparent = see;
      m.needsUpdate = true;
    }
    m.opacity = see ? 0.34 : 1;
  }
  const has = inMatch() && !SO && B.mode === 'held' ? poss : inMatch() ? wasP : -1;
  if (has !== wasP) {
    wasP = has;
    $('sc').classList.toggle('b0', has === 0);
    $('sc').classList.toggle('b1', has === 1);
  }
  let i = 0;
  rMt.forEach((m) => (m.visible = false));
  for (const m of field(0))
    if (m !== ctrl && i < 3) {
      rMt[i].visible = mine && (B.by.gk ? d2(near(field(1), m), m) > 1.8 : lane(B.by, m, field(1)) > 0.7);
      rMt[i].position.set(m.x, 0.022, m.z);
      rMt[i++].scale.setScalar(1 + Math.sin(real * 6) * 0.08);
    }
  {
    const h = B.by,
      cn = canContact(),
      d = cn ? d2(ctrl, h) : 9,
      ok = cn && d < REACH && clean(ctrl, h) && !(h.vk > 0 && faking(h)),
      cut = !cn && canDef() && !!cutAt(ctrl);
    rC.visible = cn && d < REACH;
    if (rC.visible) {
      rC.position.set(h.x, 0.028, h.z);
      rC.material.color.setHex(ok ? 0x3dff7c : 0xff2a3a);
      const hold_ = HD && HD.o === ctrl && !ok;
      if (hold_) rC.material.color.setHex(0xffffff);
      rC.material.opacity = ok ? 1 : 0.7;
      rC.scale.setScalar(ok ? 1.15 : 1);
    }
    if ((ok || cut) !== wasC) {
      wasC = ok || cut;
      $('sh').classList.toggle('go', wasC);
    }
  }
  rPr.visible = side && press > 0.05 && B.mode === 'held' && !B.by.t;
  rPr.position.set(B.p.x, 0.03, B.p.z);
  if (rPr.visible) {
    rPr.position.set(B.by.x, 0.03, B.by.z);
    rPr.scale.setScalar(1.9 - press + Math.sin(real * 22) * 0.06 * press);
    rPr.material.opacity = 0.45 + press * 0.55;
  }
  {
    const o = vkFor(),
      g = vkCd <= 0 && vkOk(o);
    if (g) {
      rC.visible = true;
      rC.position.set(o.x, 0.028, o.z);
      rC.material.color.setHex(0x3dff7c);
      rC.material.opacity = 1;
      rC.scale.setScalar(1.1);
    }
    if (g !== wasV) {
      wasV = g;
      $('vk').classList.toggle('go', g);
    }
    const c = vkCd > 0;
    if (c !== wasD) {
      wasD = c;
      $('vk').classList.toggle('off', c);
    }
    if (c) $('vk').style.setProperty('--q', cl(vkCd / vkM, 0, 1).toFixed(2));
  }
  pasUi();
  const po = !!playOpen();
  if (po !== wasPO) {
    wasPO = po;
    $('ps').classList.toggle('go', po);
    if (po) blip();
  }
  const f = B.f,
    mk = f && f.s < 0 && f.u > LV().vi && f.u < f.uk;
  aim.visible = !!S || !!mk;
  aim.d.visible = !!S;
  aim.g.material.color.setHex(0x3dff7c);
  if (S) {
    const r = Math.max(0.15, spread(S.q) + (S.sway + S.pr) * 0.5 + 0.1);
    aim.position.set(GX - 0.05, S.aim ? S.y : 1.05, S.aim ? S.z : 0);
    aim.d.position.copy(aim.position);
    aim.scale.setScalar(S.type === 1 && S.aim ? r * 0.8 : r);
    const g = S.q > 0.85;
    aim.r.material.color.setHex(g ? 0x3dff7c : 0xffffff);
    aim.g.visible = g;
    if (g && !S.g) {
      blip();
      buzz(35);
    }
    S.g = g;
  }
  const gr = !!S && !S.gr && S.q > 0.85;
  if (gr !== wasG) {
    wasG = gr;
    $('gl').classList.toggle('on', gr);
    $('sh').classList.toggle('go', gr);
  }
  if (!S) aim.g.visible = false;
  for (const z of ZN) {
    z.visible = !!S && !S.gr && (!TU || ST[TU.i].y === z.ty);
    if (S) {
      const on = S.aim && S.type === z.ty,
        hot = z.ty === 2 && kp[1].d > 1.4;
      z.material.color.setHex(on ? 0x3dff7c : hot ? 0xffd21a : 0x8fd0ff);
      z.material.opacity = on ? 1 : hot ? 0.8 + Math.sin(real * 14) * 0.2 : 0.72;
    }
  }
  if (!calm)
    for (const m of flashes) {
      m.t -= rdt;
      if (m.t < 0) {
        m.visible = !m.visible;
        m.t = m.visible ? 0.06 : rnd(0.4, 3);
        if (m.visible) m.position.set(rnd(-15, 15), rnd(1.6, 5), -9.2 - rnd(0, 4));
      }
    }
  aim.rotation.y = mk ? Math.atan2(kp[0].ux, kp[0].uz) : Math.PI / 2;
  {
    const k = kp[0],
      g = view === 'gk' && !dead && (E || PEN || B.f || (DR && DR.w)),
      rr = f && f.s < 0 ? grip(k, 0, f) : 0.33 + (k.d - 0.6) * 0.2,
      hit = mk && !!saveBy(k, 0, f);
    for (const m of [covF, covR]) {
      m.visible = !!g;
      if (g) {
        m.position.set(k.px + k.vx * k.x, k.y, k.pz + k.vz * k.x);
        m.rotation.y = Math.atan2(k.ux, k.uz);
        m.scale.setScalar(rr);
        m.material.color.setHex(hit ? 0x3dff7c : 0xffffff);
      }
    }
    covF.material.opacity = hit ? 0.34 : 0.16;
    const ct = !!mk && Math.hypot(f.kz - k.x, f.k.y - k.y) < LV().ca + 0.02;
    catR.visible = !!g;
    catF.visible = !!g && ct;
    for (const m of [catR, catF]) {
      m.position.copy(covR.position);
      m.rotation.y = covR.rotation.y;
      m.scale.setScalar(LV().ca);
    }
    const le = legE(k);
    legM.visible = !!g && le > 0.3;
    if (legM.visible) {
      const z = k.b + k.ls * 1.05;
      legM.position.set(k.px + k.vx * z + k.ux * 0.1, k.ly, k.pz + k.vz * z + k.uz * 0.1);
      legM.rotation.y = covR.rotation.y;
      legM.scale.setScalar(0.27 * le);
    }
    cnt.visible = !!E;
    if (E) {
      const T0 = (E.fake ? 0.52 : 0.4) / 0.36,
        q = cl((Math.max(0, E.pre) + (T0 - E.t / 0.36)) / (E.pre0 + T0), 0, 1);
      cnt.position.copy(B.p);
      cnt.quaternion.copy(cam.quaternion);
      cnt.scale.setScalar(0.2 + q * 1.1);
    }
    if (last3) {
      last3.t -= rdt;
      lastR.visible = last3.t > 0;
      lastR.position.copy(last3.p);
      lastR.quaternion.copy(cam.quaternion);
      lastR.material.color.setHex(last3.c);
      lastR.scale.setScalar(1.5 + Math.sin(real * 16) * 0.15);
      if (last3.t <= 0) last3 = null;
    }
    // gdje stati u obrani: točka između igrača s loptom i gola
    const h = B.by,
      cn = canContact() && !h.gk;
    rSp.visible = cn && d2(ctrl, h) < 6;
    if (cn) {
      const gx = -GX - h.x,
        gz = -h.z,
        n = Math.hypot(gx, gz) || 1,
        x = h.x + (gx / n) * 0.95,
        z = h.z + (gz / n) * 0.95,
        ok = Math.hypot(ctrl.x - x, ctrl.z - z) < 0.7;
      rSp.position.set(x, 0.024, z);
      rSp.material.color.setHex(0xffffff);
      rSp.material.opacity = ok ? 0.12 : 0.34 + Math.sin(real * 7) * 0.12;
    }
  }
  if (mk) {
    aim.position.copy(f.k);
    aim.scale.setScalar(0.2 + (f.uk - f.u) * 0.5);
    const k = kp[0],
      hit = !!saveBy(k, 0, f);
    aim.r.material.color.setHex(hit ? 0x3dff7c : 0xff2a3a);
    aim.g.material.color.setHex(hit ? 0x3dff7c : 0xff2a3a);
    aim.g.visible = true;
  }
  if (B.mode === 'shot') {
    for (let i = tr.length - 1; i > 0; i--) tr[i].position.copy(tr[i - 1].position);
    tr[0].position.copy(B.p);
  } else if (tr[0].visible) tr.forEach((m) => (m.visible = false));
  for (const m of conf)
    if (m.visible) {
      m.l -= dt;
      m.v.y -= 9 * dt;
      m.v.multiplyScalar(1 - dt * 0.8);
      m.position.addScaledVector(m.v, dt);
      m.rotation.x += dt * 9;
      m.rotation.y += dt * 6;
      if (m.l < 0 || m.position.y < 0) m.visible = false;
    }
  cheer = Math.max(0, cheer - rdt * 0.45);
  shake = Math.max(0, shake - rdt * 0.5);
  fans.uniforms.t.value = calm ? 0 : real;
  fans.uniforms.ch.value = cheer;
  if (cg) cg.gain.setTargetAtTime(mute || !on ? 0 : 0.06 + cheer * 0.4, AC.currentTime, 0.08);
  const can = on && B.mode === 'held' && B.by.t === 0 && !B.by.gk;
  ui(can);
  camera(1 - Math.exp(-(view === 'side' ? 6.5 : 11) * rdt), rdt);
}
