// Mreža gola: tkanina od točaka povezanih uzicama. Lopta je gura, a ona loptu usporava.

/* ---------- mreža ---------- */
const NW = 1.55, // pola širine gola
  NH = 2.02,
  SEG = 6, // stupaca po bočnoj strani
  BK = 20, // stupaca straga
  RW = 13, // redova po visini
  NS = 0.005; // trajanje jednog koraka fizike
const netDepth = (y) => lerp(1.05, 0.85, y / NH);
const netT = tex(256, 256, (g) => {
  // dva oka mreže po teksturi, uzica s tamnijim rubom i čvorovima
  const line = (w, c) => {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    for (const q of [64, 192]) {
      g.moveTo(q, 0);
      g.lineTo(q, 256);
      g.moveTo(0, q);
      g.lineTo(256, q);
    }
    g.stroke();
  };
  line(17, 'rgba(120,138,184,.95)');
  line(10, '#f4f7ff');
  g.fillStyle = '#ffffff';
  for (const x of [64, 192])
    for (const y of [64, 192]) {
      g.beginPath();
      g.arc(x, y, 12, 0, 7);
      g.fill();
    }
});
netT.wrapS = netT.wrapT = THREE.RepeatWrapping;
netT.anisotropy = 8;
const nets = {};
for (const s of [1, -1]) {
  const cols = SEG * 2 + BK + 1,
    rest = [],
    pin = [],
    links = [],
    id = (c, r) => r * cols + c;
  const add = (d, y, z, p) => {
    rest.push(s * (GX + d), y, z);
    pin.push(p ? 1 : 0);
    return pin.length - 1;
  };
  // prsten: lijeva strana, straga, desna strana. Red 0 je na podu.
  for (let r = 0; r <= RW; r++)
    for (let c = 0; c < cols; c++) {
      const y = (r / RW) * NH,
        dp = netDepth(y),
        a = c < SEG ? c / SEG : c > SEG + BK ? (cols - 1 - c) / SEG : 1,
        z = c < SEG ? -NW : c > SEG + BK ? NW : lerp(-NW, NW, (c - SEG) / BK);
      add(a * dp, y, z, c === 0 || c === cols - 1 || r === 0 || (r === RW && (c === SEG || c === SEG + BK)));
    }
  // krov: dijeli gornji rub s prstenom, a sprijeda visi s prečke
  const roof = [];
  for (let q = 0; q <= SEG; q++) {
    roof.push([]);
    for (let c = 0; c <= BK; c++)
      roof[q].push(
        q === SEG
          ? id(SEG + c, RW)
          : c === 0
            ? id(q, RW)
            : c === BK
              ? id(cols - 1 - q, RW)
              : add((q / SEG) * netDepth(NH), NH, lerp(-NW, NW, c / BK), q === 0),
      );
  }
  const link = (a, b) => {
    if (pin[a] && pin[b]) return;
    const d = Math.hypot(
      rest[a * 3] - rest[b * 3],
      rest[a * 3 + 1] - rest[b * 3 + 1],
      rest[a * 3 + 2] - rest[b * 3 + 2],
    );
    links.push(a, b, d * 1.035);
  };
  const map = [],
    uv = [],
    idx = [];
  const panel = (w, h, node, u, v) => {
    const o = map.length;
    for (let j = 0; j <= h; j++)
      for (let i = 0; i <= w; i++) {
        map.push(node(i, j));
        uv.push(u(i, j) * 4.6, v(i, j) * 4.6);
        if (i < w) link(node(i, j), node(i + 1, j));
        if (j < h) link(node(i, j), node(i, j + 1));
        if (i < w && j < h) {
          const a = o + j * (w + 1) + i,
            b = a + w + 1;
          idx.push(a, a + 1, b, a + 1, b + 1, b);
        }
      }
  };
  const run = (c) =>
    c < SEG ? c / SEG : c <= SEG + BK ? 1 + ((c - SEG) / BK) * NW * 2 : 1 + NW * 2 + (c - SEG - BK) / SEG;
  panel(cols - 1, RW, id, run, (i, j) => (j / RW) * NH);
  panel(
    BK,
    SEG,
    (i, j) => roof[j][i],
    (i) => (i / BK) * NW * 2,
    (i, j) => (j / SEG) * 0.85,
  );
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(map.length * 3), 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(uv), 2));
  geo.setIndex(idx);
  const m = new THREE.Mesh(
    geo,
    new THREE.MeshBasicMaterial({ map: netT, transparent: true, opacity: 0.8, side: 2, depthWrite: false }),
  );
  m.frustumCulled = false;
  scene.add(m);
  nets[s] = {
    s,
    x: new Float32Array(rest),
    o: new Float32Array(rest),
    r: new Float32Array(rest),
    pin,
    links,
    map,
    geo,
    mat: m.material,
    t: 0,
  };
}
// Jedan mali korak tkanine. b = položaj lopte, v = njezina brzina (null kad je samo snimka).
function netSim(n, h, b, v) {
  const { x, o, r, pin, links } = n,
    fall = 5 * h * h;
  for (let i = 0; i < pin.length; i++) {
    if (pin[i]) continue;
    for (let k = i * 3; k < i * 3 + 3; k++) {
      const q = x[k],
        d = cl((q - o[k]) * (1 - 2.2 * h), -0.12, 0.12);
      o[k] = q;
      x[k] = q + d - (k === i * 3 + 1 ? fall : 0) + (r[k] - q) * 26 * h * h;
    }
  }
  const R = BR + 0.09;
  let hit = 0,
    sx = 0,
    sy = 0,
    sz = 0;
  for (let it = 0; it < 4; it++) {
    for (let l = 0; l < links.length; l += 3) {
      const a = links[l] * 3,
        c = links[l + 1] * 3,
        dx = x[c] - x[a],
        dy = x[c + 1] - x[a + 1],
        dz = x[c + 2] - x[a + 2],
        d = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (d <= links[l + 2]) continue; // uzica samo vuče, ne gura
      const wa = pin[links[l]] ? 0 : 1,
        wc = pin[links[l + 1]] ? 0 : 1,
        q = ((d - links[l + 2]) / d / (wa + wc)) * 0.9;
      x[a] += dx * q * wa;
      x[a + 1] += dy * q * wa;
      x[a + 2] += dz * q * wa;
      x[c] -= dx * q * wc;
      x[c + 1] -= dy * q * wc;
      x[c + 2] -= dz * q * wc;
    }
    if (!b) continue;
    hit = sx = sy = sz = 0;
    for (let i = 0; i < pin.length; i++) {
      const k = i * 3,
        dx = x[k] - b.x,
        dy = x[k + 1] - b.y,
        dz = x[k + 2] - b.z,
        d2 = dx * dx + dy * dy + dz * dz;
      if (d2 > R * R) continue;
      hit++;
      if (!pin[i]) {
        const d = Math.sqrt(d2) || 0.01,
          q = (R - d) / d;
        x[k] += dx * q;
        x[k + 1] += dy * q;
        x[k + 2] += dz * q;
      }
      sx += x[k] - r[k];
      sy += x[k + 1] - r[k + 1];
      sz += x[k + 2] - r[k + 2];
    }
  }
  if (hit) {
    n.t = 2.2;
    if (v) {
      sx /= hit;
      sy /= hit;
      sz /= hit;
      const st = Math.hypot(sx, sy, sz),
        k = Math.min(1, st / 0.28),
        q = Math.exp(-h * 95 * k);
      // naprijed i u stranu mreža koči, a prema dolje lopta klizi niz nju
      v.x = v.x * q - sx * 70 * h;
      v.z = v.z * q - sz * 70 * h;
      v.y *= Math.exp(-h * 9 * k);
    }
  }
  return hit;
}
function netDraw(n) {
  const p = n.geo.attributes.position,
    a = p.array;
  n.map.forEach((q, i) => {
    a[i * 3] = n.x[q * 3];
    a[i * 3 + 1] = n.x[q * 3 + 1];
    a[i * 3 + 2] = n.x[q * 3 + 2];
  });
  p.needsUpdate = true;
}
const inNet = (p) => Math.abs(p.x) > GX - 0.2 && Math.abs(p.x) < GX + 1.7 && Math.abs(p.z) < 2.1 && p.y < 2.6;
// Njihanje nakon udarca. Dok lopta gura mrežu, korake vodi fizika lopte.
let netA = 0;
function netStep(dt, b) {
  nets[-1].mat.opacity = view === 'gk' && !RP ? 0.42 : 0.8; // iza golmana je kamera, pa mreža ne smije smetati
  netA = Math.min(0.05, netA + dt);
  const go = netA >= NS;
  for (const s of [1, -1]) {
    const n = nets[s],
      near = b && Math.sign(b.x) === s && inNet(b);
    if (n.live) {
      // lopta je u igri, pa je mrežu već pomaknula fizika lopte
      n.live = false;
      netDraw(n);
      continue;
    }
    if (near) n.t = Math.max(n.t, 0.2);
    if (n.t <= 0) continue;
    n.t -= dt;
    if (go) for (let a = netA; a >= NS; a -= NS) netSim(n, NS, near ? b : null, null);
    netDraw(n);
  }
  if (go) netA %= NS;
}
// na početku pusti mrežu da se prirodno objesi
for (const s of [1, -1]) {
  for (let i = 0; i < 160; i++) netSim(nets[s], NS, null, null);
  netDraw(nets[s]);
}
