// Trčanje i sudari igrača

/* ---------- kretanje ---------- */
const zoneD = (x, z, s) => Math.hypot(x - s * GX, z - cl(z, -1.5, 1.5));
function run(p, tx, tz, sp, dt) {
  let dx = tx - p.x,
    dz = tz - p.z;
  const n = Math.hypot(dx, dz),
    k = n < 0.12 ? 0 : Math.min(1, n / 0.6);
  if (n) {
    dx = (dx / n) * k;
    dz = (dz / n) * k;
  }
  go(p, dx, dz, sp, dt);
}
function go(p, dx, dz, sp, dt) {
  if (p.stun > 0) {
    p.stun -= dt;
    dx = dz = 0;
  }
  const a = 1 - Math.exp(-9 * dt);
  p.vx += (dx * sp - p.vx) * a;
  p.vz += (dz * sp - p.vz) * a;
  p.x += p.vx * dt;
  p.z += p.vz * dt;
  p.x = cl(p.x, -GX + 0.3, GX - 0.3);
  p.z = cl(p.z, -HW + 0.3, HW - 0.3);
  for (const s of [1, -1]) {
    const d = zoneD(p.x, p.z, s);
    if (d < ZR + 0.25) {
      const cz = cl(p.z, -1.5, 1.5),
        nx = (p.x - s * GX) / (d || 1),
        nz = (p.z - cz) / (d || 1),
        m = Math.min(ZR + 0.25 - d, 7 * dt);
      p.x += nx * m;
      p.z += nz * m;
    }
  }
}
function look(p, x, z, dt) {
  const y = Math.atan2(x - p.x, z - p.z);
  let d = (y - p.yaw) % (2 * Math.PI);
  if (d > Math.PI) d -= 2 * Math.PI;
  if (d < -Math.PI) d += 2 * Math.PI;
  p.yaw += d * (1 - Math.exp(-12 * dt));
}
function lane(a, b, opp) {
  let m = 9;
  for (const o of opp) {
    const vx = b.x - a.x,
      vz = b.z - a.z,
      t = cl(((o.x - a.x) * vx + (o.z - a.z) * vz) / (vx * vx + vz * vz || 1), 0.12, 1);
    m = Math.min(m, Math.hypot(o.x - a.x - vx * t, o.z - a.z - vz * t));
  }
  return m;
}
let lastP = null,
  shotBy = null;
function pass(a, b) {
  if (a === b) return;
  lastP = { a, b, t: time };
  B.mode = 'pass';
  B.a = B.p.clone();
  B.a.y = Math.max(1, B.a.y);
  a.db = 0;
  B.t = 0;
  B.T = Math.max(0.24, d2(a, b) / 14);
  B.to = b;
  B.seen = new Set();
  B.from = a;
  B.lt = a.t;
  thud(180, 0.25, 0.2);
  if (b.t === 0 && !b.gk) ctrl = b;
}
function steal(p, q) {
  thud(120, 0.5, 0.4);
  if (p.t === 0) {
    thud(300, 0.4, 0.4);
    stopF = calm ? 0 : 0.09;
    buzz([15, 15, 40]);
    burst(q.x, 1, q.z, 10);
    if (!calm) shake = 0.08;
  }
  q.stun = 0.75;
  add(p, 'st');
  give(p, 0.9);
  if (p.t === 0) {
    shout('Ukrao!');
    cheer = 0.7;
  } else shout('Izgubljena!', '#a9b8e0');
}
