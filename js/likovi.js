// Igrači: tijelo, dresovi, poze i animacija

/* ---------- likovi ---------- */
const UP = V(0, 1, 0),
  Q = new THREE.Quaternion(),
  QT = new THREE.Quaternion(),
  QI = new THREE.Quaternion(),
  D = V(0, 0, 0),
  J = ['pel', 'che', 'hed', 'lh', 'rh', 'le', 're', 'lf', 'rf', 'lk', 'rk'];
// Dijelovi tijela se spajaju u gotove komade s bojom u vrhovima: malo poziva crtanja, isti izgled.
const DIM = {
  A: [
    [0, 0.07],
    [0.2, 0.079],
    [0.48, 0.064],
    [0.78, 0.052],
    [1, 0.046],
  ],
  F: [
    [0, 0.047],
    [0.25, 0.06],
    [0.55, 0.05],
    [0.85, 0.034],
    [1, 0.031],
  ],
  H: [
    [0, 0.108],
    [0.3, 0.108],
    [0.7, 0.08],
    [1, 0.062],
  ],
  C: [
    [0, 0.062],
    [0.28, 0.077],
    [0.55, 0.06],
    [0.85, 0.039],
    [1, 0.037],
  ],
  T: [
    [0.232, -0.43],
    [0.226, -0.35],
    [0.196, -0.23],
    [0.177, -0.11],
    [0.183, 0],
    [0.199, 0.11],
    [0.204, 0.18],
    [0.176, 0.25],
    [0.1, 0.3],
    [0.068, 0.325],
  ],
};
const lp = (P, t) => {
  t = cl(t, 0, 1);
  for (let i = 1; i < P.length; i++)
    if (t <= P[i][0]) {
      const a = P[i - 1],
        b = P[i],
        k = (t - a[0]) / (b[0] - a[0]);
      return lerp(a[1], b[1], k * k * (3 - 2 * k));
    }
  return P[P.length - 1][1];
};
function limbG(P, l, seg = 14) {
  const o = [],
    a = P[0][1],
    b = P[P.length - 1][1];
  for (let i = 0; i < 4; i++) {
    const t = -Math.PI / 2 + (i * Math.PI) / 8;
    o.push([Math.cos(t) * b, -l / 2 + Math.sin(t) * b]);
  }
  for (let i = 0; i <= 10; i++) o.push([lp(P, 1 - i / 10), -l / 2 + (l * i) / 10]);
  for (let i = 1; i <= 4; i++) {
    const t = (i * Math.PI) / 8;
    o.push([Math.cos(t) * a, l / 2 + Math.sin(t) * a]);
  }
  return lat(o, seg);
}
function coverG(P, l, t0, t1, pad, fl, top) {
  const o = [[lp(P, t1) * 0.86, l / 2 - l * t1 + 0.012]],
    N = 6;
  for (let i = 0; i <= N; i++) {
    const k = 1 - i / N,
      t = lerp(t0, t1, k);
    o.push([lp(P, t) + pad + fl * k, l / 2 - l * t]);
  }
  if (top) {
    const a = lp(P, 0) + pad;
    for (let i = 1; i <= 4; i++) {
      const t = (i * Math.PI) / 8;
      o.push([Math.cos(t) * a, l / 2 + Math.sin(t) * a]);
    }
  } else o.push([lp(P, t0) * 0.86, l / 2 - l * t0 - 0.006]);
  return lat(o, 16);
}
const capG = (a, b, l, n = 8) =>
    limbG(
      [
        [0, a],
        [1, b],
      ],
      l,
      n,
    ),
  el = (r, x, y, z, n = 16) => {
    const b = new THREE.SphereGeometry(r, n, Math.round(n * 0.7));
    b.scale(x, y, z);
    b.computeVertexNormals();
    return b;
  },
  ss = (a, b, x) => {
    const t = cl((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };
const PMat = new THREE.MeshLambertMaterial({ vertexColors: true });
function part(f) {
  const g = new THREE.Group();
  f((ge, c, par = g) => {
    const o = new THREE.Mesh(ge);
    o.c = new THREE.Color(c);
    par.add(o);
    return o;
  }, g);
  g.updateMatrixWorld(true);
  const P = [],
    N = [],
    C = [],
    I = [],
    v = V(0, 0, 0),
    nm = new THREE.Matrix3();
  g.traverse((o) => {
    if (!o.isMesh) return;
    const p = o.geometry.attributes.position,
      n = o.geometry.attributes.normal,
      b = P.length / 3;
    nm.getNormalMatrix(o.matrixWorld);
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld);
      P.push(v.x, v.y, v.z);
      v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize();
      N.push(v.x, v.y, v.z);
      C.push(o.c.r, o.c.g, o.c.b);
    }
    const x = o.geometry.index.array;
    for (let i = 0; i < x.length; i++) I.push(x[i] + b);
    o.geometry.dispose();
  });
  const q = new THREE.BufferGeometry();
  q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  q.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  q.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  q.setIndex(I);
  return q;
}
// dres: tkanina, grb, sponzor, broj i prezime
const FONT = '"Arial Narrow","Helvetica Neue",Arial,sans-serif';
const jersey = (k, c, S) =>
  tex(S, S, (g) => {
    g.scale(S / 1024, S / 1024);
    const W = 1024,
      H = 1024;
    g.fillStyle = k.b;
    g.fillRect(0, 0, W, H);
    g.fillStyle = k.d;
    let q = 11;
    const rn = () => (q = (q * 16807) % 2147483647) / 2147483647;
    if (k.pat) {
      for (let i = 0; i < 22; i++) {
        g.globalAlpha = 0.06 + 0.036 * i;
        g.fillStyle = k.a;
        const y = H * (0.72 + i * 0.0125);
        for (let x = -60; x < W + 60; x += 32) {
          const w = 2 + i * 0.6;
          g.beginPath();
          g.moveTo(x + i * 9, y);
          g.lineTo(x + i * 9 + w, y);
          g.lineTo(x + i * 9 + w + 10, y + 14);
          g.lineTo(x + i * 9 + 10, y + 14);
          g.fill();
        }
      }
    } else
      for (let y = 0; y < H; y += 64)
        for (let x = 0; x < W; x += 64) {
          g.globalAlpha = 0.04 + 0.1 * rn() + (0.12 * y) / H;
          g.beginPath();
          if (((x + y) / 64) % 2) {
            g.moveTo(x, y);
            g.lineTo(x + 64, y);
            g.lineTo(x, y + 64);
          } else {
            g.moveTo(x + 64, y);
            g.lineTo(x + 64, y + 64);
            g.lineTo(x, y + 64);
          }
          g.fill();
        }
    g.globalAlpha = 1;
    g.fillStyle = k.a;
    for (const x of [W * 0.25, W * 0.75]) g.fillRect(x - 9, H * 0.36, 18, H * 0.64);
    g.fillRect(0, H * 0.965, W, 9);
    g.save();
    g.translate(W / 2 + 84, H * 0.325);
    g.scale(0.56, 0.56);
    g.beginPath();
    g.moveTo(-40, -46);
    g.lineTo(40, -46);
    g.lineTo(40, 6);
    g.quadraticCurveTo(36, 40, 0, 58);
    g.quadraticCurveTo(-36, 40, -40, 6);
    g.closePath();
    g.fillStyle = '#0a1a4d';
    g.fill();
    g.lineWidth = 7;
    g.strokeStyle = '#fff';
    g.stroke();
    g.fillStyle = '#e3222f';
    g.fillRect(-35, -10, 70, 18);
    g.fillStyle = '#fff';
    g.font = '900 38px Arial';
    g.textAlign = 'center';
    g.fillText('K', 0, -15);
    g.restore();
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = k.num;
    const txt = (t, x, y, z, w) => {
      g.save();
      g.translate(x, y);
      g.scale(0.76, 1);
      g.font = `${w} ${z}px ${FONT}`;
      g.fillText(t, 0, 0);
      g.restore();
    };
    txt('Signalko', W / 2, H * 0.46, 74, 800);
    txt(c.n, W / 2, H * 0.62, 170, 900);
    for (const x of [0, W]) {
      txt(c.nm, x, H * 0.32, 66, 800);
      txt(c.n, x, H * 0.51, 300, 900);
    }
  });
// glava: jaje, dvije oči, obrve i osmijeh; igrače razlikuje frizura
function headG(c, k) {
  const r = 0.122,
    DK = '#17120f';
  return part((add, hd) => {
    const egg = (g, f = 1) => {
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i),
          y = p.getY(i),
          z = p.getZ(i),
          lo = Math.max(0, -y);
        p.setXYZ(
          i,
          x * 0.84 * (1 - 0.2 * lo * lo) * r * f,
          y * (y < 0 ? 1.16 : 1.06) * r * f,
          z * (0.96 - 0.06 * lo) * r * f,
        );
      }
      g.computeVertexNormals();
      return g;
    };
    add(egg(new THREE.SphereGeometry(1, 26, 20)), c.skin);
    const at = (o, x, y, z, a = 0, b = 0, q = 0) => {
      o.position.set(x * r, y * r, z * r);
      o.rotation.set(a, b, q);
      return o;
    };
    for (const q of [-1, 1]) {
      at(add(el(r * 0.1, 0.8, 1.25, 0.42, 12), DK), q * 0.31, 0.04, 0.885, 0, q * 0.34);
      at(add(el(r * 0.025, 1, 1, 1, 6), '#ffffff'), q * 0.31 + 0.025, 0.09, 0.928);
      at(
        add(capG(r * 0.038, r * 0.046, r * 0.2), c.hc),
        q * 0.32,
        0.26,
        0.875,
        0,
        q * 0.3,
        Math.PI / 2 + q * (c.beard ? 0.16 : -0.06),
      );
      at(add(el(r * 0.17, 0.5, 1.1, 0.8, 10), c.skin), q * 0.84, -0.02, -0.04);
    }
    at(add(el(r * 0.1, 0.85, 1, 0.9, 10), c.skin), 0, -0.13, 0.93);
    if (c.beard) {
      add(egg(new THREE.SphereGeometry(1, 26, 10, Math.PI / 2 - 1.72, 3.44, 1.9, 1.1), 1.045), c.hc);
      at(add(capG(r * 0.03, r * 0.03, r * 0.26), '#9a5a44'), 0, -0.5, 0.9, 0, 0, Math.PI / 2);
    } else {
      const pts = [];
      for (let i = -5; i <= 5; i++) {
        const x = (i / 5) * 0.27,
          y = -0.44 + 0.085 * (i / 5) ** 2,
          z = Math.sqrt(1 - x * x - y * y),
          lo = -y;
        pts.push(V(x * 0.84 * (1 - 0.2 * lo * lo) * r, y * 1.16 * r, z * (0.96 - 0.06 * lo) * r + r * 0.004));
      }
      add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, r * 0.022, 5), '#6e3427');
    }
    const shell = (k1, qf = 0) => {
      const g = new THREE.SphereGeometry(1, 36, 26),
        p = g.attributes.position,
        K = [];
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i),
          y = p.getY(i),
          z = p.getZ(i),
          ln = z > 0 ? lerp(0.12, 0.56, Math.pow(z, 0.8)) : lerp(0.12, -0.5, -z);
        K.push(lerp(0.93, k1 + qf * ss(0.45, 0.95, y) * ss(-0.5, 0.55, z), ss(ln - 0.06, ln + 0.06, y)));
      }
      egg(g);
      for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) * K[i], p.getY(i) * K[i], p.getZ(i) * K[i]);
      g.computeVertexNormals();
      add(g, c.hc);
    };
    if (c.hair === 'crop') shell(1.08, 0.16);
    if (c.hair === 'fade') shell(1.035);
    if (c.hair === 'tie') {
      shell(1.07);
      at(add(el(r * 0.34, 1, 0.95, 1, 12), c.hc), 0, 0.62, -0.98);
      const b = at(add(new THREE.TorusGeometry(r * 0.87, r * 0.055, 6, 26), k.a), 0, 0.42, 0, Math.PI / 2 - 0.2);
      b.scale.set(1, 1.13, 1.7);
    }
    if (c.hair === 'curl') {
      shell(1.06);
      for (let i = 0; i < 34; i++) {
        const y = 1 - (i / 33) * 0.98,
          q = Math.sqrt(1 - y * y),
          f = i * 2.39996,
          v = V(Math.cos(f) * q, y, Math.sin(f) * q).applyEuler(new THREE.Euler(-0.42, 0, 0));
        at(add(el(r * 0.225, 1, 1, 1, 8), c.hc), v.x * 0.86, v.y * 1.08, v.z * 0.98);
      }
    }
  });
}
// šaka: y su prsti, z je dlan, sd je strana (1 lijeva, -1 desna)
const handG = (c, sd, z) =>
  part((add, h) => {
    const pg = new THREE.SphereGeometry(z, 14, 10),
      p = pg.attributes.position,
      sq = (v) => Math.sign(v) * Math.pow(Math.abs(v), 0.72);
    for (let i = 0; i < p.count; i++) {
      const a = p.getX(i) / z,
        b = p.getY(i) / z,
        e = p.getZ(i) / z;
      p.setXYZ(i, sq(a) * z * (0.74 + 0.1 * b), sq(b) * z * 0.86, sq(e) * z * 0.38);
    }
    pg.computeVertexNormals();
    add(pg, c.skin).position.y = z * 0.72;
    const F = [0.86, 1, 0.95, 0.74];
    for (let i = 0; i < 4; i++) {
      const u = F[sd < 0 ? 3 - i : i],
        ln = z * 1.05 * u,
        rr = z * 0.19 * (u * 0.25 + 0.75),
        f = new THREE.Group();
      f.position.set((i - 1.5) * z * 0.385, z * 1.42, 0);
      f.rotation.set(0.12, 0, -(i - 1.5) * 0.13);
      h.add(f);
      add(capG(rr * 0.94, rr, ln * 0.5, 7), c.skin, f).position.y = ln * 0.25;
      const j = new THREE.Group();
      j.position.y = ln * 0.5;
      j.rotation.x = 0.3;
      f.add(j);
      add(capG(rr * 0.78, rr * 0.92, ln * 0.5, 7), c.skin, j).position.y = ln * 0.25;
    }
    const t = new THREE.Group();
    t.position.set(-sd * z * 0.52, z * 0.32, z * 0.1);
    t.rotation.set(0.25, 0, sd * 0.75);
    h.add(t);
    add(capG(z * 0.17, z * 0.25, z * 0.95, 7), c.skin, t).position.y = z * 0.42;
    add(
      coverG(
        [
          [0, 0.032],
          [1, 0.032],
        ],
        z * 0.62,
        0,
        1,
        0.006,
        0,
        0,
      ),
      '#eef1f6',
    ).position.y = -z * 0.42;
  });
const shoeG = (k) =>
  part((add) => {
    const z = 0.138,
      u = new THREE.SphereGeometry(z, 18, 12),
      p = u.attributes.position;
    for (let i = 0; i < p.count; i++) {
      let X = p.getX(i) / z,
        Y = p.getY(i) / z,
        Z = p.getZ(i) / z;
      const toe = ss(-0.3, 1, Z);
      X *= 0.4 * (1 + 0.1 * Math.sin(Z * 2.2));
      Y = Y > 0 ? Y * lerp(0.62, 0.24, toe) : Math.max(Y, -0.3) * 0.8;
      p.setXYZ(i, X * z, Y * z, Z * z * 0.98);
    }
    u.computeVertexNormals();
    add(u, k.ft).position.set(0, -z * 0.06, z * 0.36);
    const g = new THREE.SphereGeometry(z, 18, 10),
      q = g.attributes.position;
    for (let i = 0; i < q.count; i++) {
      const X = q.getX(i) / z,
        Y = q.getY(i) / z,
        Z = q.getZ(i) / z,
        m = 1 + 0.12 * (1 - Math.abs(Y));
      q.setXYZ(
        i,
        Math.sign(X) * Math.pow(Math.abs(X), 0.85) * 0.43 * m * z,
        cl(Y, -0.35, 0.35) * 0.38 * z,
        Z * z * 1.02,
      );
    }
    g.computeVertexNormals();
    add(g, '#e9edf5').position.set(0, -z * 0.27, z * 0.37);
    for (const w of [-1, 1])
      for (let i = 0; i < 2; i++) {
        const l = add(capG(z * 0.035, z * 0.035, z * 0.34, 5), k.ftA);
        l.position.set(w * z * 0.385, 0, z * (0.16 + i * 0.24));
        l.rotation.set(-0.6, 0, w * 0.42);
      }
  });
function person(k, c, S) {
  const g = new THREE.Group(),
    m = {},
    w = c.w,
    gk = k.gk,
    sc = (a) => a.map((q) => [q[0], q[1] * lerp(1, w, 0.85)]),
    A = sc(DIM.A),
    F = sc(DIM.F),
    Hh = sc(DIM.H),
    C = sc(DIM.C);
  scene.add(g);
  const put = (n, ge, mt = PMat, par = g) => {
      const o = new THREE.Mesh(ge, mt);
      o.castShadow = true;
      par.add(o);
      return (m[n] = o);
    },
    PAD = '#0e1220';
  // majica
  const pr = new THREE.SplineCurve(DIM.T.map((a) => new THREE.Vector2(a[0], a[1])))
      .getSpacedPoints(20)
      .map((v) => [v.x, v.y]),
    tg = lat(pr, 24),
    tp = tg.attributes.position,
    tn = tg.attributes.normal;
  for (let i = 0; i < tp.count; i++) {
    const x = tp.getX(i),
      y = tp.getY(i),
      z = tp.getZ(i),
      a = Math.atan2(x, z),
      f = ss(-0.02, -0.4, y),
      q = 1 + f * 0.022 * Math.sin(a * 5 + 1);
    tp.setXYZ(i, x * q * w, (y + 0.36) * 0.94, z * q * 0.7 * lerp(1, w, 0.85));
  }
  tg.computeVertexNormals();
  for (let j = 0; j < 21; j++) {
    const b = 24 * 21 + j,
      v = V(tn.getX(j) + tn.getX(b), tn.getY(j) + tn.getY(b), tn.getZ(j) + tn.getZ(b)).normalize();
    tn.setXYZ(j, v.x, v.y, v.z);
    tn.setXYZ(b, v.x, v.y, v.z);
  }
  tg.rotateY(Math.PI);
  put('tor', tg, new THREE.MeshLambertMaterial({ map: jersey(k, c, S) }));
  put(
    'col',
    part((add) => {
      const o = add(new THREE.TorusGeometry(0.07 * lerp(1, w, 0.8), 0.009, 8, 24), k.a);
      o.rotation.x = Math.PI / 2 - 0.1;
      o.scale.set(1.04, 0.86, 1);
      o.position.set(0, 0.637, 0.003);
    }),
    PMat,
    m.tor,
  );
  put(
    'nk',
    part((add) =>
      add(
        limbG(
          [
            [0, 0.05],
            [1, 0.066],
          ].map((q) => [q[0], q[1] * lerp(1, w, 0.7)]),
          0.15,
        ),
        c.skin,
      ),
    ),
  );
  put(
    'hip',
    part((add) => add(el(1, 0.152 * w, 0.11, 0.115 * lerp(1, w, 0.8)), k.sh)),
  );
  put('head', headG(c, k));
  for (const [s, sd] of [
    ['l', 1],
    ['r', -1],
  ]) {
    put(
      s + 'ua',
      part((add) => {
        add(limbG(A, 0.29), c.skin);
        add(coverG(A, 0.29, 0, gk ? 1.04 : 0.6, 0.012, gk ? 0.004 : 0.02, 1), k.b);
        if (!gk) add(coverG(A, 0.29, 0.54, 0.61, 0.0145, 0.0185, 0), k.a);
      }),
    );
    put(
      s + 'fa',
      part((add) => {
        add(limbG(F, 0.29), c.skin);
        if (gk) {
          add(coverG(F, 0.29, -0.06, 0.88, 0.013, 0, 1), k.b);
          add(coverG(F, 0.29, 0.86, 0.93, 0.012, 0, 0), k.a);
        } else if (sd > 0 && !c.nopad) add(coverG(F, 0.29, -0.14, 0.24, 0.008, 0, 0), PAD);
      }),
    );
    put(s + 'hd', handG(c, sd, 0.056 * lerp(1, w, 0.4)));
    put(
      s + 'th',
      part((add) => {
        add(limbG(Hh, 0.43), gk ? k.sh : c.skin);
        if (!gk) {
          add(coverG(Hh, 0.43, 0, 0.64, 0.004, 0.046, 1), k.sh);
          add(coverG(Hh, 0.43, 0.6, 0.65, 0.0075, 0.047, 0), k.shA);
          add(coverG(Hh, 0.43, 0.84, 1, 0.008, 0, 0), PAD);
        }
      }),
    );
    put(
      s + 'cf',
      part((add) => {
        if (gk)
          return add(
            limbG(
              C.map((q) => [q[0], q[1] * 1.12]),
              0.43,
            ),
            k.sh,
          );
        add(limbG(C, 0.43), c.skin);
        add(coverG(C, 0.43, 0.26, 1.02, 0.007, 0, 0), k.so);
        for (const t of [0.3, 0.38]) add(coverG(C, 0.43, t, t + 0.04, 0.0095, 0, 0), k.sl);
        add(coverG(C, 0.43, -0.02, 0.17, 0.009, 0, 1), PAD);
      }),
    );
    put(s + 'ft', shoeG(k));
  }
  const sh = new THREE.Mesh(
    new THREE.CircleGeometry(0.62, 20),
    new THREE.MeshBasicMaterial({ map: blobT, transparent: true, depthWrite: false, opacity: 0.55 }),
  );
  sh.rotation.x = -Math.PI / 2;
  sh.renderOrder = 1;
  scene.add(sh);
  // tw i hw su okret ramena i kukova oko uspravne osi
  const o = { g, m, sh, w, gk: !!k.gk, j: { tw: 0, hw: 0 }, t: { tw: 0, hw: 0 } };
  J.forEach((n) => {
    o.j[n] = V(0, 1, 0);
    o.t[n] = V(0, 1, 0);
  });
  pose(o, {});
  snap(o);
  return o;
}
function ik(a, b, l, po, out) {
  const d = b.clone().sub(a),
    n = d.length();
  out.copy(a).addScaledVector(d, 0.5);
  const h = l * l - (n * n) / 4;
  if (h > 0) {
    const p = po.clone().addScaledVector(d, -po.dot(d) / (n * n || 1));
    if (p.lengthSq() > 1e-6) out.addScaledVector(p.normalize(), Math.sqrt(h));
  }
}
const NB = V(0, 0, 0),
  NT = V(0, 0, 0),
  HX = V(0, 0, 0),
  HY = V(0, 0, 0),
  HZ_ = V(0, 0, 0),
  BM = new THREE.Matrix4();
function seg(o, a, b, l) {
  D.copy(a).sub(b);
  const n = D.length() || 0.001;
  o.position.copy(a).addScaledVector(D, -0.5);
  o.quaternion.setFromUnitVectors(UP, D.divideScalar(n));
  o.scale.set(1, cl(n / l, 0.5, 1.9), 1);
}
function draw(c) {
  const j = c.j,
    m = c.m,
    a = j.pel,
    b = j.che;
  D.copy(b).sub(a).normalize();
  // trup je uvijek jednako dug, a glava sjedi na njemu i prati njegov nagib
  b.copy(a).addScaledVector(D, 0.49);
  NB.copy(a).addScaledVector(D, 0.6);
  NT.copy(j.hed).sub(NB).normalize().addScaledVector(D, 0.9).normalize();
  j.hed.copy(NB).addScaledVector(NT, 0.175);
  m.head.quaternion.setFromUnitVectors(UP, NT).slerp(QI, 0.35);
  QT.setFromAxisAngle(UP, j.tw * 0.25);
  m.head.quaternion.multiply(QT);
  Q.setFromUnitVectors(UP, D);
  QT.setFromAxisAngle(UP, j.tw);
  Q.multiply(QT);
  QT.setFromAxisAngle(UP, j.hw);
  m.tor.quaternion.copy(Q);
  m.hip.quaternion.copy(QT);
  m.tor.position.copy(a);
  m.hip.position.copy(a);
  m.head.position.copy(j.hed);
  NB.addScaledVector(D, -0.02);
  NT.multiplyScalar(-0.05).add(j.hed);
  seg(m.nk, NT, NB, 0.15);
  for (const s of ['l', 'r']) {
    const x = s === 'l' ? 1 : -1,
      sh = V(x * 0.2 * lerp(1, c.w, 0.95), 0.025, 0)
        .applyQuaternion(Q)
        .add(b),
      hp = V(x * 0.094 * lerp(1, c.w, 0.9), -0.03, 0)
        .applyQuaternion(QT)
        .add(a),
      h = j[s + 'h'],
      f = j[s + 'f'],
      e = j[s + 'e'],
      k = j[s + 'k'];
    // ruka se ne rasteže preko svoje duljine
    if (!c.gk) {
      D.copy(h).sub(sh);
      const n = D.length();
      if (n > 0.66) h.copy(sh).addScaledVector(D, 0.66 / n);
    }
    ik(sh, h, 0.295, V(x * 0.7, -0.5, -0.6).applyAxisAngle(UP, j.tw), e);
    ik(hp, f, 0.43, V(x * 0.2, 0.1, 1).applyAxisAngle(UP, j.hw * 0.6), k);
    seg(m[s + 'ua'], sh, e, 0.29);
    seg(m[s + 'fa'], e, h, 0.29);
    seg(m[s + 'th'], hp, k, 0.43);
    seg(m[s + 'cf'], k, f, 0.43);
    // dlan: naprijed kad je ruka gore, prema tijelu kad je dolje, prema podu kad vodi loptu
    HY.copy(h).sub(e).normalize();
    const u = ss(-0.1, 0.5, HY.y);
    HZ_.set(c.dr && x < 0 ? 0 : -x * (1 - u), c.dr && x < 0 ? -1 : 0, c.dr && x < 0 ? 0.2 : u + 0.05);
    HZ_.addScaledVector(HY, -HZ_.dot(HY)).normalize();
    HX.crossVectors(HY, HZ_);
    const hd = m[s + 'hd'];
    hd.quaternion.setFromRotationMatrix(BM.makeBasis(HX, HY, HZ_));
    hd.position.copy(h);
    const ft = m[s + 'ft'];
    ft.position.copy(f);
    ft.rotation.x = cl((f.y - 0.1) * 2.4, 0, 0.85) * (f.z < 0 ? 1 : -0.35);
  }
}
const snap = (c) => {
    J.forEach((k) => c.j[k].copy(c.t[k]));
    c.j.tw = c.t.tw;
    c.j.hw = c.t.hw;
    draw(c);
  },
  ease = (c, dt, r = 18) => {
    const k = 1 - Math.exp(-r * dt);
    J.forEach((n) => c.j[n].lerp(c.t[n], k));
    c.j.tw += (c.t.tw - c.j.tw) * k;
    c.j.hw += (c.t.hw - c.j.hw) * k;
    draw(c);
  };
const ARM = [
  [-0.2, 1.18, 0.34],
  [-0.48, 1.93, -0.34],
  [-0.24, 2.14, 0.36],
  [0.16, 1.1, 0.46],
];
const ARMT = [0, -0.75, 0.05, 0.75];
function pose(c, o) {
  c.dr = o.drib != null;
  const t = c.t,
    ph = o.run || 0,
    mv = o.run != null,
    w = o.lean || 0,
    b = mv ? Math.abs(Math.sin(ph)) * 0.05 : Math.sin((o.t || 0) * 2.6) * 0.012,
    cr = o.low ? 0.1 : 0;
  t.tw = t.hw = 0;
  t.pel.set(0, 0.89 + b - cr, 0);
  t.che.set(0, 1.38 + b - cr * 1.2, mv ? 0.09 + w * 0.1 : 0.04 + cr);
  t.hed.set(0, 1.7 + b - cr * 1.2, mv ? 0.15 + w * 0.12 : 0.08 + cr);
  if (mv) {
    const f = 0.3 + w * 0.22;
    // stopalo se iza tijela visoko podigne, a naprijed ide nisko; ramena idu suprotno od kukova
    const si = Math.sin(ph),
      co = Math.cos(ph),
      up = 0.15 + w * 0.26;
    t.lf.set(0.08, 0.08 + Math.max(0, co) * up * (1.25 - si * 0.5), si * f);
    t.rf.set(-0.08, 0.08 + Math.max(0, -co) * up * (1.25 + si * 0.5), -si * f);
    t.lh.set(0.27 - Math.max(0, -si) * 0.08, 1.1 + Math.max(0, -si) * 0.2, -si * 0.34 + 0.1);
    t.rh.set(-0.27 + Math.max(0, si) * 0.08, 1.1 + Math.max(0, si) * 0.2, si * 0.34 + 0.1);
    t.tw = si * (0.14 + w * 0.2);
    t.hw = -si * (0.12 + w * 0.14);
  } else {
    t.lf.set(0.19 + cr, 0.08, 0.05);
    t.rf.set(-0.19 - cr, 0.08, -0.05);
    t.lh.set(0.36, 1.06, 0.26);
    t.rh.set(-0.36, 1.06, 0.26);
  }
  if (o.bs != null) {
    t.pel.x += o.bs * 0.45;
    t.che.x += o.bs;
    t.hed.x += o.bs * 1.25;
    t.che.z += o.bf;
    t.hed.z += o.bf * 1.3;
  }
  if (o.air) {
    t.lf.set(0.08, 0.1, -0.22);
    t.rf.set(-0.18, 0.5, -0.1);
  }
  if (o.stp) {
    // iskorak: suprotna noga naprijed, težina ide u loptu
    const k = o.stp;
    t.lf.lerp(V(0.12, 0.08, 0.5), k);
    t.rf.lerp(V(-0.14, 0.1, -0.36), k);
    t.pel.y -= 0.08 * k;
    t.che.y -= 0.08 * k;
    t.hed.y -= 0.08 * k;
  }
  if (o.arm != null) {
    const i = Math.min(2, o.arm | 0),
      f = o.arm - i;
    t.rh.set(...[0, 1, 2].map((k) => lerp(ARM[i][k], ARM[i + 1][k], f)));
    if (!mv || o.arm > 0.5)
      t.lh.set(...(o.arm < 0.5 ? [0.12, 1.2, 0.36] : o.arm < 1.8 ? [0.32, 1.6, 0.42] : [0.4, 1.15, -0.1]));
    t.che.z += o.arm > 1.8 ? 0.12 : o.arm > 0.6 ? -0.05 : 0;
    // šut dolazi iz trupa: ramena natrag u zamahu, pa kroz loptu
    t.tw = lerp(ARMT[i], ARMT[i + 1], f);
    t.hw = t.tw * 0.35;
  }
  if (o.drib != null) {
    t.rh.set(-0.33, Math.max(0.84, o.drib + 0.12), 0.42);
    t.tw *= 0.5;
    t.lh.set(0.34, 1.14, 0.3);
    t.che.y -= 0.03;
    t.che.z += 0.05;
  }
  if (o.call) {
    t.lh.set(0.26, 2.12, 0.12);
    t.rh.set(-0.4, 1.3, 0.3);
  }
  if (o.up) {
    t.lh.set(0.18, 2.16, 0.18);
    t.rh.set(-0.18, 2.16, 0.18);
  }
  if (o.push) {
    // ruke ispred, dlanovi na prsima napadača, kratki odgurivanja
    const k = o.push,
      w = Math.max(0, Math.sin(o.t * 9)) * 0.07;
    t.pel.y -= 0.09 * k;
    t.che.y -= 0.1 * k;
    t.che.z += 0.12 * k;
    t.hed.y -= 0.1 * k;
    t.hed.z += 0.1 * k;
    t.lh.lerp(V(0.17, 1.27, 0.54 + w), k);
    t.rh.lerp(V(-0.17, 1.3, 0.56 + w), k);
    t.lf.x += 0.12 * k;
    t.rf.x -= 0.12 * k;
    t.tw *= 1 - k;
  }
  if (o.shld) {
    // napadač čuva loptu tijelom: lijevo rame naprijed, lopta otraga
    const k = o.shld;
    t.tw = lerp(t.tw, -0.75, k);
    t.hw = lerp(t.hw, -0.4, k);
    t.che.z += 0.06 * k;
    t.lh.lerp(V(0.2, 1.2, 0.4), k);
    if (o.drib != null) t.rh.lerp(V(-0.47, t.rh.y, -0.02), k);
    else t.rh.lerp(V(-0.42, 1.08, -0.16), k);
  }
  if (o.hug) {
    // branič obuhvati napadača objema rukama
    const w = Math.sin(o.t * 13) * 0.03;
    t.pel.set(0, 0.8, 0.02);
    t.che.set(0, 1.27, 0.2);
    t.hed.set(0.1, 1.58, 0.24);
    t.lh.set(0.2, 1.16 + w, 0.56);
    t.rh.set(-0.2, 1.24 - w, 0.56);
    t.lf.set(0.24, 0.08, -0.12);
    t.rf.set(-0.24, 0.08, 0.12);
  }
  if (o.held) {
    const w = Math.sin(o.t * 13) * 0.05;
    t.pel.set(w * 0.6, 0.84, 0);
    t.che.set(w, 1.33, -0.1);
    t.hed.set(w * 1.3, 1.63, -0.16);
    t.lh.set(0.42, 1.5 + w, 0.12);
    t.lf.set(0.22, 0.08, 0.12);
    t.rf.set(-0.2, 0.08 + Math.abs(w), -0.2);
  }
  if (o.fall > 0) {
    // leži na leđima: ruke i noge u zraku
    const k = o.fall;
    t.lh.lerp(V(0.62, 1.5, 0.2), k);
    t.rh.lerp(V(-0.62, 1.42, 0.25), k);
    t.lf.lerp(V(0.26, 0.2, 0.42), k);
    t.rf.lerp(V(-0.22, 0.12, 0.16), k);
    t.hed.z += 0.1 * k;
  }
  if (o.cel === 'klizi') {
    // klizanje na koljenima
    t.pel.set(0, 0.52, -0.06);
    t.che.set(0, 0.99, -0.13);
    t.hed.set(0, 1.29, -0.19);
    t.lf.set(0.17, 0.08, -0.56);
    t.rf.set(-0.17, 0.08, -0.56);
    t.lh.set(0.5, 1.42 + Math.sin(o.t * 14) * 0.04, 0.02);
    t.rh.set(-0.5, 1.42 - Math.sin(o.t * 14) * 0.04, 0.02);
  } else if (o.cel === 'avion') {
    const w = Math.sin(o.t * 5) * 0.16;
    t.lh.set(0.74, 1.4 + w, 0);
    t.rh.set(-0.74, 1.4 - w, 0);
    t.che.x += w * 0.2;
    t.hed.x += w * 0.25;
  } else if (o.cel === 'saka') {
    const w = Math.abs(Math.sin(o.t * 9));
    t.rh.set(-0.24, 1.62 + w * 0.42, 0.3);
    t.lh.set(0.4, 1, 0.16);
    t.hed.y += 0.02;
  }
  if (o.yay) {
    t.lh.set(0.36, 2.02 + Math.sin(o.t * 12) * 0.06, 0.05);
    t.rh.set(-0.36, 2.02 + Math.sin(o.t * 12) * 0.06, 0.05);
  }
  if (o.sad) {
    t.hed.y -= 0.06;
    t.hed.z += 0.08;
    t.lh.set(0.24, 0.95, 0.12);
    t.rh.set(-0.24, 0.95, 0.12);
  }
}
function keep(c, lx, ly, lb, le = 0, ls = 1, lf = 0.4) {
  c.t.tw = cl((lb - lx) * 0.35, -0.4, 0.4);
  c.t.hw = 0;
  const t = c.t,
    dx = lx - lb,
    s = dx >= 0 ? 1 : -1,
    n = s > 0 ? 'l' : 'r',
    o = s > 0 ? 'r' : 'l',
    far = cl(Math.abs(dx) / 0.5, 0, 1),
    low = cl((0.95 - ly) / 0.7, 0, 1),
    hi = cl((ly - 1.75) / 0.3, 0, 1);
  t.pel.set(0, 0.84 - low * 0.3 + hi * 0.12, 0);
  t.che.set(dx * 0.22, 1.32 - low * 0.34 + hi * 0.14, 0.08 + low * 0.08);
  t.hed.set(dx * 0.27, 1.63 - low * 0.36 + hi * 0.14, 0.14 + low * 0.08);
  t[n + 'h'].set(dx + s * 0.02, Math.max(0.12, ly), 0.2);
  t[o + 'h'].set(lerp(dx - s * 0.2, -s * 0.62, far), lerp(ly + 0.04, 1.4, far), 0.18);
  t[n + 'f'].set(lerp(s * 0.27, dx, far * low), lerp(0.08, Math.max(0.08, ly - 0.08), far * low) + hi * 0.2, 0.02);
  t[o + 'f'].set(-s * (0.27 + low * 0.25), 0.08 + hi * 0.16, 0);
  if (le > 0) {
    // ispružena noga: kukovi se spuste i pomaknu za njom, druga noga ostane oslonac
    const a = ls > 0 ? 'l' : 'r',
      b = ls > 0 ? 'r' : 'l';
    t.pel.x = lerp(t.pel.x, ls * 0.16, le);
    t.pel.y = lerp(t.pel.y, 0.62, le);
    t.che.x = lerp(t.che.x, ls * 0.1, le);
    t.che.y = lerp(t.che.y, 1.12, le);
    t.hed.x = lerp(t.hed.x, ls * 0.12, le);
    t.hed.y = lerp(t.hed.y, 1.44, le);
    t[a + 'f'].lerp(V(ls * 1.08, lf, 0.1), le);
    t[b + 'f'].lerp(V(-ls * 0.34, 0.08, 0), le);
  }
}
const KIT = [
    {
      b: '#e01c2a',
      d: '#9c0d18',
      a: '#ffffff',
      num: '#ffffff',
      sh: '#d01826',
      shA: '#ffffff',
      so: '#e01c2a',
      sl: '#ffffff',
      ft: '#f4f7ff',
      ftA: '#d01826',
    },
    {
      b: '#f6f8fd',
      d: '#d5dbe8',
      a: '#1238a0',
      num: '#0d2a7a',
      pat: 1,
      sh: '#1238a0',
      shA: '#f6f8fd',
      so: '#f6f8fd',
      sl: '#1238a0',
      ft: '#1238a0',
      ftA: '#ffffff',
    },
  ],
  GKK = [
    {
      b: '#d4ec2a',
      d: '#94a80f',
      a: '#10151f',
      num: '#10151f',
      sh: '#171d2b',
      shA: '#d4ec2a',
      ft: '#f4f7ff',
      ftA: '#10151f',
      gk: 1,
    },
    {
      b: '#ff8a22',
      d: '#b85207',
      a: '#10151f',
      num: '#10151f',
      sh: '#171d2b',
      shA: '#ff8a22',
      ft: '#f4f7ff',
      ftA: '#10151f',
      gk: 1,
    },
  ];
const P0 = '#e3a981',
  P1 = '#f3c49e',
  P2 = '#8a5835',
  CAST = [
    [
      { n: '7', nm: 'KRILIĆ', skin: P1, hc: '#b98443', hair: 'tie', w: 0.9, nopad: 1 },
      { n: '10', nm: 'TOPIĆ', skin: P0, hc: '#33211a', hair: 'crop', w: 1 },
      { n: '23', nm: 'STIJENA', skin: P2, hc: '#1a120e', hair: 'fade', w: 1.15, beard: 1 },
      { n: '44', nm: 'BEDEM', skin: P1, hc: '#8c5a2e', hair: 'crop', w: 1.22, beard: 1 },
      { n: '1', nm: 'ZIDARIĆ', skin: P1, hc: '#63351f', hair: 'curl', w: 1 },
    ],
    [
      { n: '9', nm: 'BRZAK', skin: P2, hc: '#1a120e', hair: 'crop', w: 0.92, nopad: 1 },
      { n: '14', nm: 'SKOKIĆ', skin: P1, hc: '#6b4023', hair: 'fade', w: 1 },
      { n: '5', nm: 'TVRDEK', skin: P0, hc: '#2a1a12', hair: 'curl', w: 1.13, beard: 1 },
      { n: '33', nm: 'TENKIĆ', skin: P2, hc: '#1a120e', hair: 'fade', w: 1.22 },
      { n: '16', nm: 'MREŽAR', skin: P0, hc: '#c9954a', hair: 'crop', w: 1 },
    ],
  ];
const mkT = (t) =>
  CAST[t]
    .map((c, i) =>
      Object.assign(
        { t, c: person(i === 4 ? GKK[t] : KIT[t], c, t ? 512 : 1024) },
        i === 4 ? { gk: true } : i === 3 ? { lane: 0, piv: true } : { lane: i - 1 },
      ),
    )
    .map((p) =>
      Object.assign(p, { x: 0, z: 0, vx: 0, vz: 0, h: 0, yaw: 0, ph: 0, stun: 0, face: null, out: 0, cards: 0 }),
    );
const A = mkT(0),
  Bt = mkT(1),
  T = [A, Bt],
  all = [...A, ...Bt],
  squad = (t) => T[t].slice(0, 4),
  field = (t) => squad(t).filter((p) => !(p.out > 0) && !p.off),
  gkOf = (t) => T[t][4],
  dir = (t) => (t ? -1 : 1);
const kp = [0, 1].map(() => ({
  x: 0,
  y: 1,
  b: 0,
  d: 0.6,
  th: 0,
  mem: 0.12,
  cor: [0, 0],
  leg: -1,
  le: 0,
  ls: 1,
  ly: 0.4,
}));
const ring = (r, w, c) => {
  const m = new THREE.Mesh(
    new THREE.RingGeometry(r - w, r, 32),
    flat(c, { transparent: true, depthWrite: false, side: 2 }),
  );
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.02;
  m.renderOrder = 2;
  m.visible = false;
  scene.add(m);
  return m;
};
const rMe = ring(0.6, 0.09, 0xffffff),
  rMt = [0, 1, 2].map(() => ring(0.55, 0.08, 0x3dff7c)),
  rPr = ring(0.8, 0.2, 0xff2a3a),
  rC = ring(0.82, 0.2, 0xffffff);
const aim = new THREE.Group();
{
  const a = new THREE.Mesh(
      new THREE.RingGeometry(0.74, 1.12, 32),
      flat(INK, { depthTest: false, side: 2, transparent: true }),
    ),
    b = new THREE.Mesh(
      new THREE.RingGeometry(0.82, 1.04, 32),
      flat(0xffd21f, { depthTest: false, side: 2, transparent: true }),
    ),
    d = new THREE.Mesh(new THREE.CircleGeometry(0.05, 12), flat(INK, { depthTest: false, side: 2, transparent: true }));
  a.renderOrder = 8;
  b.renderOrder = 9;
  d.renderOrder = 9;
  aim.add(a, b);
  aim.r = b;
  aim.a = a;
  aim.d = d;
  scene.add(aim, d);
  aim.rotation.y = d.rotation.y = Math.PI / 2;
  const g = new THREE.Mesh(
    new THREE.CircleGeometry(1.02, 32),
    flat(0x3dff7c, { depthTest: false, side: 2, transparent: true, opacity: 0.5 }),
  );
  g.renderOrder = 7;
  g.visible = false;
  aim.g = g;
  aim.add(g);
  aim.visible = d.visible = false;
}
// područja za lob i šut od poda stoje točno tamo gdje se dodir i računa
const ZN = [
  ['Lob', 2, 2.3, 0.86],
  ['Od poda', 1, -0.98, 0.86],
].map(([n, ty, y0, h]) => {
  const t = tex(1024, 284, (g, W, H) => {
    g.fillStyle = 'rgba(255,255,255,.3)';
    g.fillRect(0, 0, W, H);
    g.save();
    g.beginPath();
    g.rect(0, 0, W, H);
    g.clip();
    g.strokeStyle = 'rgba(255,255,255,.2)';
    g.lineWidth = 26;
    for (let x = -H; x < W; x += 90) {
      g.beginPath();
      g.moveTo(x, H);
      g.lineTo(x + H, 0);
      g.stroke();
    }
    g.restore();
    g.strokeStyle = '#fff';
    g.lineWidth = 14;
    g.strokeRect(7, 7, W - 14, H - 14);
    g.fillStyle = '#fff';
    g.font = '900 150px "Arial Narrow",Arial,sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    g.strokeStyle = '#050a1c';
    g.lineWidth = 22;
    g.strokeText(n, W / 2 + 80, H / 2 + 8);
    g.fillText(n, W / 2 + 80, H / 2 + 8);
    const x = W / 2 - (ty === 2 ? 190 : 350),
      y = H / 2,
      path = () => {
        g.beginPath();
        if (ty === 2) {
          g.moveTo(x - 80, y + 62);
          g.quadraticCurveTo(x - 10, y - 120, x + 66, y + 42);
          g.moveTo(x + 72, y + 2);
          g.lineTo(x + 68, y + 48);
          g.lineTo(x + 26, y + 30);
        } else {
          g.moveTo(x - 84, y - 66);
          g.lineTo(x - 8, y + 58);
          g.lineTo(x + 66, y - 46);
          g.moveTo(x + 24, y - 42);
          g.lineTo(x + 69, y - 51);
          g.lineTo(x + 72, y - 4);
        }
      };
    g.lineCap = 'round';
    path();
    g.strokeStyle = '#050a1c';
    g.lineWidth = 34;
    g.stroke();
    path();
    g.strokeStyle = '#fff';
    g.lineWidth = 17;
    g.stroke();
  });
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(3.1, h),
    flat(0xffffff, { map: t, transparent: true, depthTest: false, fog: false }),
  );
  m.position.set(GX, y0 + h / 2, 0);
  m.rotation.y = -Math.PI / 2;
  m.renderOrder = 6;
  m.visible = false;
  m.ty = ty;
  scene.add(m);
  return m;
});
const ballT = tex(768, 384, (g, W, H) => {
  const P = [],
    f = (1 + Math.sqrt(5)) / 2,
    A = [];
  for (const a of [-1, 1]) for (const b of [-f, f]) A.push([0, a, b], [a, b, 0], [b, 0, a]);
  const nm = (v) => {
    const l = Math.hypot(...v);
    return v.map((x) => x / l);
  };
  A.forEach((v) => P.push([...nm(v), 1]));
  const dd = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  for (let i = 0; i < 12; i++)
    for (let j = i + 1; j < 12; j++)
      for (let k = j + 1; k < 12; k++)
        if (dd(A[i], A[j]) < 2.1 && dd(A[j], A[k]) < 2.1 && dd(A[i], A[k]) < 2.1)
          P.push([...nm([0, 1, 2].map((q) => A[i][q] + A[j][q] + A[k][q])), 0]);
  const im = g.createImageData(W, H),
    d = im.data;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const th = ((y + 0.5) / H) * Math.PI,
        ph = ((x + 0.5) / W) * 2 * Math.PI,
        v = [-Math.cos(ph) * Math.sin(th), Math.cos(th), Math.sin(ph) * Math.sin(th)];
      let a = 9,
        b = 9,
        pen = 0;
      for (const q of P) {
        const e = Math.acos(Math.min(1, v[0] * q[0] + v[1] * q[1] + v[2] * q[2])) + (q[3] ? 0.055 : 0);
        if (e < a) {
          b = a;
          a = e;
          pen = q[3];
        } else if (e < b) b = e;
      }
      const m = b - a;
      let c = pen ? [206, 24, 38] : [252, 200, 38];
      if (m < 0.026) c = [74, 50, 10];
      else if (pen && m < 0.1) c = [255, 255, 255];
      const o = (y * W + x) * 4;
      d[o] = c[0];
      d[o + 1] = c[1];
      d[o + 2] = c[2];
      d[o + 3] = 255;
    }
  g.putImageData(im, 0, 0);
});
const od = (g, c, o) => {
  const m = new THREE.Mesh(g, flat(c, { depthTest: false, side: 2, transparent: true, opacity: o, fog: false }));
  m.renderOrder = 8;
  m.visible = false;
  scene.add(m);
  return m;
};
const covF = od(new THREE.CircleGeometry(1, 36), 0xffffff, 0.16),
  covR = od(new THREE.RingGeometry(0.9, 1, 40), 0xffffff, 0.85),
  cnt = od(new THREE.RingGeometry(0.84, 1, 40), 0xff2a3a, 1),
  lastR = od(new THREE.RingGeometry(0.12, 0.2, 30), 0xff2a3a, 1);
const catR = od(new THREE.RingGeometry(0.8, 1, 30), 0xffffff, 0.45),
  catF = od(new THREE.CircleGeometry(1, 30), 0x3dff7c, 0.85);
// strelica iznad glave: bijela je tvoj igrač, crvena protivnik s loptom
const arrow = (c) => {
  const g = new THREE.Group(),
    tri = (w, h, y, col, ro) => {
      const s = new THREE.Shape();
      s.moveTo(-w, y + h);
      s.lineTo(w, y + h);
      s.lineTo(0, y);
      s.closePath();
      const m = new THREE.Mesh(
        new THREE.ShapeGeometry(s),
        flat(col, { depthTest: false, transparent: true, fog: false }),
      );
      m.renderOrder = ro;
      g.add(m);
    };
  tri(0.37, 0.46, -0.1, INK, 10);
  tri(0.25, 0.3, 0, c, 11);
  g.visible = false;
  scene.add(g);
  return g;
};
const mMe = arrow(0xffffff),
  mBy = arrow(0xff2a3a);
const legM = od(new THREE.CircleGeometry(1, 30), 0x3dff7c, 0.3);
const rSp = ring(0.42, 0.42, 0x3dff7c);
const ballM = new THREE.Mesh(ballG, new THREE.MeshLambertMaterial({ map: ballT }));
ballM.castShadow = true;
scene.add(ballM);
const ballS = new THREE.Mesh(
  new THREE.CircleGeometry(0.2, 16),
  flat(INK, { transparent: true, opacity: 0.35, depthWrite: false }),
);
ballS.rotation.x = -Math.PI / 2;
ballS.renderOrder = 1;
scene.add(ballS);
const tr = [];
for (let i = 0; i < 9; i++) {
  const m = new THREE.Mesh(sph, flat(0xfffdf5, { transparent: true, opacity: 0.75 - i * 0.07, depthWrite: false }));
  m.scale.setScalar(0.1 - i * 0.009);
  m.visible = false;
  scene.add(m);
  tr.push(m);
}
const conf = [];
for (let i = 0; i < 46; i++) {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(0.15, 0.22),
    flat(pick([0xe3222f, 0xf4f7ff, 0xffc21a, 0x3d8bff]), { side: 2 }),
  );
  m.visible = false;
  m.v = V(0, 0, 0);
  scene.add(m);
  conf.push(m);
}
function burst(x, y, z, n = 46) {
  if (calm) return;
  conf.slice(0, n).forEach((m) => {
    m.visible = true;
    m.position.set(x, y, z);
    m.v.set(rnd(-4, 4), rnd(3, 8), rnd(-4, 4));
    m.l = rnd(0.8, 1.8);
  });
}
