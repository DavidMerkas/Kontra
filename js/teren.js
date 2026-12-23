// Teren, dvorana, gol, publika i pomoćne funkcije

const $ = (i) => document.getElementById(i),
  V = (x, y, z) => new THREE.Vector3(x, y, z),
  cl = (v, a, b) => Math.max(a, Math.min(b, v)),
  lerp = (a, b, t) => a + (b - a) * t,
  rnd = (a, b) => a + Math.random() * (b - a),
  pick = (a) => a[(Math.random() * a.length) | 0];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
let touch = matchMedia('(pointer:coarse)').matches;
const GX = 13,
  HW = 7.6,
  ZR = 4.3,
  INK = 0x050a1c; // gol na x=±13, pola širine terena, polumjer šesterca

/* ---------- crtež: ravne boje i debeli obrub ---------- */
let R;
try {
  R = new THREE.WebGLRenderer({ canvas: $('c'), antialias: true });
} catch (e) {
  $('how').textContent = 'Preglednik ne može prikazati 3D. Uključi hardversko ubrzanje i osvježi.';
  throw e;
}
R.setPixelRatio(Math.min(devicePixelRatio || 1, 1.6));
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x050a1c);
scene.fog = new THREE.Fog(0x050a1c, 24, 52);
const cam = new THREE.PerspectiveCamera(36, 1, 0.1, 90);
scene.add(new THREE.HemisphereLight(0xf2f5ff, 0x7f9be0, 0.74));
const sun = new THREE.DirectionalLight(0xfff6ea, 0.52);
sun.position.set(-4, 10, 8);
scene.add(sun);
const rim = new THREE.DirectionalLight(0x8fb8ff, 0.34);
rim.position.set(6, 7, -10);
scene.add(rim);
R.shadowMap.enabled = true;
R.shadowMap.type = THREE.PCFSoftShadowMap;
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 9, bottom: -9, near: 1, far: 30 });
scene.add(sun.target);
const flat = (c, o) => new THREE.MeshBasicMaterial({ color: c, ...o });
function tex(w, h, f) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  f(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.anisotropy = 4;
  return t;
}
function lat(p, seg = 12) {
  const g = new THREE.LatheGeometry(
      p.map((a) => new THREE.Vector2(Math.max(0.0001, a[0]), a[1])),
      seg,
    ),
    n = g.attributes.normal,
    q = g.attributes.position;
  let k = 0;
  for (let i = 0; i < q.count; i++) k += n.getX(i) * q.getX(i) + n.getZ(i) * q.getZ(i);
  if (k < 0) {
    const x = g.index.array;
    for (let i = 0; i < x.length; i += 3) {
      const t = x[i];
      x[i] = x[i + 1];
      x[i + 1] = t;
    }
    for (let i = 0; i < n.array.length; i++) n.array[i] *= -1;
  }
  return g;
}
const caps = {};
function cap(a, b, l) {
  const k = [a, b, l].join();
  if (caps[k]) return caps[k];
  const p = [];
  for (let i = 0; i <= 4; i++) {
    const t = -Math.PI / 2 + (i * Math.PI) / 8;
    p.push([Math.cos(t) * b, -l / 2 + Math.sin(t) * b]);
  }
  for (let i = 0; i <= 4; i++) {
    const t = (i * Math.PI) / 8;
    p.push([Math.cos(t) * a, l / 2 + Math.sin(t) * a]);
  }
  return (caps[k] = lat(p, 10));
}
const blobT = tex(64, 64, (g) => {
  const a = g.createRadialGradient(32, 32, 4, 32, 32, 32);
  a.addColorStop(0, 'rgba(2,6,24,.75)');
  a.addColorStop(0.55, 'rgba(2,6,24,.45)');
  a.addColorStop(1, 'rgba(2,6,24,0)');
  g.fillStyle = a;
  g.fillRect(0, 0, 64, 64);
});
const sph = new THREE.SphereGeometry(1, 16, 12),
  ballG = new THREE.SphereGeometry(0.115, 24, 18);

// teren
{
  const S = 60,
    t = tex(1980, 1140, (g, w, h) => {
      const X = (x) => w / 2 + x * S,
        Z = (z) => h / 2 + z * S;
      g.fillStyle = '#081640';
      g.fillRect(0, 0, w, h);
      g.fillStyle = '#1660d6';
      g.fillRect(X(-GX), Z(-HW), 26 * S, 2 * HW * S);
      g.fillStyle = 'rgba(255,255,255,.028)';
      for (let i = 0; i < 30; i += 2) g.fillRect(X(-GX), Z(-HW + (i * HW) / 15), 26 * S, (HW / 15) * S);
      const zone = (s, r) => {
        g.beginPath();
        g.moveTo(X(s * GX), Z(-1.5 - r));
        g.arc(X(s * GX), Z(-1.5), r * S, -Math.PI / 2, s > 0 ? Math.PI : 0, s > 0);
        g.arc(X(s * GX), Z(1.5), r * S, s > 0 ? Math.PI : 0, Math.PI / 2, s > 0);
      };
      for (const s of [1, -1]) {
        zone(s, ZR);
        g.fillStyle = '#0b3490';
        g.fill();
        g.strokeStyle = '#a9b8e0';
        g.lineWidth = 5;
        g.stroke();
        g.save();
        g.beginPath();
        g.rect(X(-GX), Z(-HW), 26 * S, 2 * HW * S);
        g.clip();
        g.setLineDash([26, 20]);
        zone(s, ZR + 2.2);
        g.stroke();
        g.restore();
        g.fillStyle = '#a9b8e0';
        g.fillRect(X(s * (GX - 5.2)) - 4, Z(-0.5), 8, S);
      }
      g.lineWidth = 5;
      g.beginPath();
      g.moveTo(X(0), Z(-HW));
      g.lineTo(X(0), Z(HW));
      g.stroke();
      g.beginPath();
      g.arc(X(0), Z(0), 1.9 * S, 0, 7);
      g.fillStyle = '#0b3490';
      g.fill();
      g.stroke();
      g.fillStyle = '#f4f7ff';
      g.font = '900 82px "Arial Narrow",Arial,sans-serif';
      g.textAlign = 'center';
      g.fillText('KONTRA', X(0), Z(0) + 28, 200);
      g.strokeRect(X(-GX), Z(-HW), 26 * S, 2 * HW * S);
      for (const x of [-9, -3, 3, 9])
        for (const z of [-4, 3.4]) {
          const a = g.createRadialGradient(X(x), Z(z), 5, X(x), Z(z), 190);
          a.addColorStop(0, 'rgba(190,220,255,.22)');
          a.addColorStop(1, 'rgba(190,220,255,0)');
          g.fillStyle = a;
          g.fillRect(X(x) - 190, Z(z) - 190, 380, 380);
        }
    });
  const f = new THREE.Mesh(new THREE.PlaneGeometry(33, 19), flat(0xffffff, { map: t }));
  f.rotation.x = -Math.PI / 2;
  scene.add(f);
  const sp = new THREE.Mesh(new THREE.PlaneGeometry(33, 19), new THREE.ShadowMaterial({ opacity: 0.34 }));
  sp.rotation.x = -Math.PI / 2;
  sp.position.y = 0.008;
  sp.receiveShadow = true;
  scene.add(sp);
  const u = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), flat(0x050d2a));
  u.rotation.x = -Math.PI / 2;
  u.position.y = -0.04;
  scene.add(u);
}
// golovi
const netT = tex(64, 64, (g) => {
  g.strokeStyle = '#a9b8e0';
  g.lineWidth = 9;
  g.strokeRect(0, 0, 64, 64);
});
netT.wrapS = netT.wrapT = THREE.RepeatWrapping;
const nets = {};
for (const s of [1, -1]) {
  const x = s * GX,
    pt = tex(16, 160, (g) => {
      for (let i = 0; i < 5; i++) {
        g.fillStyle = i % 2 ? '#a9b8e0' : '#e8283c';
        g.fillRect(0, i * 32, 16, 32);
      }
    }),
    pm = new THREE.MeshBasicMaterial({ map: pt });
  const post = (l, px, y, z, rx) => {
    const g = new THREE.BoxGeometry(0.11, l, 0.11),
      m = new THREE.Mesh(g, pm);
    m.castShadow = true;
    m.position.set(px, y, z);
    m.rotation.x = rx || 0;
    scene.add(m);
  };
  post(2.05, x, 1.02, -1.55);
  post(2.05, x, 1.02, 1.55);
  post(3.2, x, 2.05, 0, Math.PI / 2);
  const net = (w, h, p, r, a = 1, b = 1) => {
    const t = netT.clone();
    t.needsUpdate = true;
    t.repeat.set(w * 5, h * 5);
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h, a, b),
      new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0.42, side: 2, depthWrite: false }),
    );
    m.position.set(...p);
    m.rotation.set(...r);
    scene.add(m);
    return m;
  };
  nets[s] = net(3.1, 2.05, [x + s, 1.02, 0], [0, (s * Math.PI) / 2, 0], 20, 14);
  net(1, 2.05, [x + s * 0.5, 1.02, -1.55], [0, 0, 0]);
  net(1, 2.05, [x + s * 0.5, 1.02, 1.55], [0, 0, 0]);
  net(1, 3.1, [x + s * 0.5, 2.05, 0], [Math.PI / 2, 0, 0]);
}
let bul = null;
function netStep(dt) {
  if (!bul) return;
  bul.t += dt;
  const p = nets[bul.s].geometry.attributes.position,
    k = bul.t > 1.5 ? 0 : 0.5 * Math.exp(-bul.t * 2.6) * Math.cos(bul.t * 13);
  for (let i = 0; i < p.count; i++) {
    const dx = p.getX(i) + bul.s * bul.z,
      dy = p.getY(i) + 1.02 - bul.y;
    p.setZ(i, k * Math.exp(-(dx * dx + dy * dy) * 2));
  }
  p.needsUpdate = true;
  if (bul.t > 1.5) bul = null;
}
// publika: plošne siluete
let fans;
const nearS = new THREE.Group();
scene.add(nearS); // tribina na strani kamere, skrivena dok je kamera u njoj
{
  const sp = [];
  const st = (cx, cz, len, rot) => {
    const g = new THREE.Group();
    for (let r = 0; r < 6; r++) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(len, 0.7 + r * 0.6, 1.05), flat([0x0d1c4c, 0x0a1740][r % 2]));
      b.position.set(0, 0.35 + r * 0.3, -r * 1.05);
      g.add(b);
      for (let x = -len / 2 + 0.5; x < len / 2 - 0.3; x += 0.82)
        if (Math.random() < 0.9) {
          const a = V(x + rnd(-0.1, 0.1) + (r % 2) * 0.3, 0.7 + r * 0.6, -r * 1.05).applyAxisAngle(V(0, 1, 0), rot);
          sp.push([a.x + cx, a.y, a.z + cz]);
        }
    }
    g.position.set(cx, 0, cz);
    g.rotation.y = rot;
    scene.add(g);
  };
  st(0, -9.4, 36, 0);
  st(17.6, 0, 19, -Math.PI / 2);
  st(-17.6, 0, 19, Math.PI / 2);
  const nF = sp.length;
  st(0, 9.4, 36, Math.PI);
  nearS.add(scene.children[scene.children.length - 1]);
  // navijači: plošne sličice koje se uvijek okreću prema kameri, sve u jednom pozivu crtanja
  const FW = 128,
    FH = 160,
    N = 10,
    at = tex(FW * N, FH * 2, (g) => {
      const sk = ['#f0c49c', '#dca27a', '#a86c48', '#70452d'],
        hr = ['#2b1c14', '#6b4023', '#d2a55a', '#16141a', '#8f2f1c'];
      g.lineJoin = g.lineCap = 'round';
      for (let i = 0; i < N; i++)
        for (const up of [0, 1]) {
          g.save();
          g.translate(i * FW + 64, up * FH);
          const c = [
              '#e3222f',
              '#e3222f',
              '#c01824',
              '#f4f7ff',
              '#e3222f',
              '#f4f7ff',
              '#3d61b8',
              '#f4f7ff',
              '#25386f',
              '#8fa6e8',
            ][i],
            c2 = i < 5 ? '#f4f7ff' : '#1746b8',
            S = sk[(i * 3) % 4],
            H = hr[(i * 2 + 1) % 5];
          g.strokeStyle = 'rgba(0,0,0,0)';
          g.lineWidth = 5;
          const arm = (x, y, x2, y2) => {
            g.strokeStyle = 'rgba(0,0,0,0)';
            g.lineWidth = 21;
            g.beginPath();
            g.moveTo(x, y);
            g.lineTo(x2, y2);
            g.stroke();
            g.strokeStyle = c;
            g.lineWidth = 13;
            g.stroke();
            g.beginPath();
            g.arc(x2, y2, 8, 0, 7);
            g.fillStyle = S;
            g.fill();
            g.strokeStyle = 'rgba(0,0,0,0)';
            g.lineWidth = 4;
            g.stroke();
          };
          if (!up) {
            arm(-24, 104, -32, 138);
            arm(24, 104, 32, 138);
          }
          g.beginPath();
          g.moveTo(-31, 160);
          g.lineTo(-29, 100);
          g.quadraticCurveTo(-26, 87, 0, 87);
          g.quadraticCurveTo(26, 87, 29, 100);
          g.lineTo(31, 160);
          g.closePath();
          g.fillStyle = c;
          g.fill();
          g.strokeStyle = 'rgba(0,0,0,0)';
          g.lineWidth = 5;
          g.stroke();
          if (i % 3 === 0) {
            g.fillStyle = c2;
            g.fillRect(-28, 112, 56, 10);
            g.fillRect(-29, 132, 58, 10);
          }
          if (up)
            if (i % 3 === 1) {
              arm(-24, 100, -44, 44);
              arm(24, 100, 44, 44);
              g.fillStyle = c2;
              g.strokeStyle = 'rgba(0,0,0,0)';
              g.lineWidth = 4;
              g.fillRect(-50, 26, 100, 19);
              g.strokeRect(-50, 26, 100, 19);
              g.fillStyle = c;
              for (let k = -2; k < 3; k += 2) g.fillRect(k * 20 - 8, 28, 16, 15);
            } else {
              arm(-24, 100, -46, 38);
              arm(24, 100, 46, 38);
            }
          if (i % 4 === 2) {
            g.beginPath();
            g.ellipse(0, 64, 25, 31, 0, 0, 7);
            g.fillStyle = H;
            g.fill();
            g.stroke();
          }
          g.beginPath();
          g.ellipse(0, 64, 20, 23, 0, 0, 7);
          g.fillStyle = S;
          g.fill();
          g.strokeStyle = 'rgba(0,0,0,0)';
          g.lineWidth = 5;
          g.stroke();
          g.beginPath();
          g.ellipse(0, 54, 21, 17, 0, Math.PI, 0);
          g.closePath();
          g.fillStyle = i % 5 === 3 ? c : H;
          g.fill();
          g.stroke();
          if (i % 5 === 3) {
            g.fillStyle = c2;
            g.fillRect(-23, 51, 46, 6);
          }
          g.fillStyle = '#050a1c';
          for (const x of [-7, 7]) {
            g.beginPath();
            g.arc(x, 65, 2.7, 0, 7);
            g.fill();
          }
          if (i < 5 && i % 2 === 0) {
            g.fillStyle = '#e3222f';
            g.fillRect(-15, 71, 7, 3);
            g.fillRect(8, 71, 7, 3);
          }
          g.beginPath();
          if (up) {
            g.ellipse(0, 76, 6, 6, 0, 0, 7);
            g.fillStyle = '#5c1c1c';
            g.fill();
          } else {
            g.arc(0, 72, 6, 0.3, 2.84);
            g.lineWidth = 3;
            g.stroke();
          }
          g.restore();
        }
    });
  at.flipY = false;
  at.generateMipmaps = true;
  const pg = new THREE.PlaneGeometry(1.02, 1.28);
  pg.translate(0, 0.5, 0);
  const mkF = (sp) => {
    const ig = new THREE.InstancedBufferGeometry();
    ig.index = pg.index;
    ig.setAttribute('position', pg.attributes.position);
    ig.setAttribute('uv', pg.attributes.uv);
    const of = [],
      da = [];
    for (const p of sp) {
      of.push(p[0], p[1], p[2]);
      da.push(p[0] < 3 ? (Math.random() * 5) | 0 : 5 + ((Math.random() * 5) | 0), Math.random(), rnd(0.62, 0.95));
    }
    ig.setAttribute('off', new THREE.InstancedBufferAttribute(new Float32Array(of), 3));
    ig.setAttribute('da', new THREE.InstancedBufferAttribute(new Float32Array(da), 3));
    ig.instanceCount = sp.length;
    return ig;
  };
  fans = new THREE.ShaderMaterial({
    uniforms: { map: { value: at }, t: { value: 0 }, ch: { value: 0 } },
    vertexShader:
      'attribute vec3 off;attribute vec3 da;uniform float t;uniform float ch;varying vec2 u;varying float l;void main(){vec3 rt=normalize(vec3(viewMatrix[0][0],0.,viewMatrix[2][0]));float on=step(da.y,ch*1.15+.06);float j=abs(sin(t*(5.+da.y*3.)+da.y*40.))*(.03+.3*ch*on);vec3 p=off+rt*position.x+vec3(0.,position.y+j,0.);u=vec2((da.x+uv.x)/10.,(1.-uv.y+on)*.5);vec4 m=viewMatrix*vec4(p,1.);l=da.z*clamp(1.25+m.z*.018,.45,1.);gl_Position=projectionMatrix*m;}',
    fragmentShader:
      'uniform sampler2D map;varying vec2 u;varying float l;void main(){vec4 c=texture2D(map,u);if(c.a<.5)discard;gl_FragColor=vec4(c.rgb*l*.82,1.);}',
  });
  for (const [l, par] of [
    [sp.slice(0, nF), scene],
    [sp.slice(nF), nearS],
  ]) {
    const fm = new THREE.Mesh(mkF(l), fans);
    fm.frustumCulled = false;
    par.add(fm);
  }
  // izmišljeni sponzori: [ime, podloga, slova, znak]
  const SPON = [
    ['TUTANJ', '#101010', '#ffd21a', 0],
    ['Lavina sport', '#f4f7ff', '#0a2f9a', 1],
    ['Signalko', '#0a2f9a', '#ffffff', 2],
    ['Brzopek', '#ffc21a', '#5a1d0c', 3],
    ['ZVRK COLA', '#e3222f', '#ffffff', 4],
    ['Klikomat', '#0f9d6b', '#ffffff', 5],
  ];
  const ad = tex(3072, 96, (g, w, h) => {
    const L = w / 6;
    SPON.forEach(([n, b, f, k], i) => {
      g.save();
      g.translate(i * L, 0);
      g.fillStyle = b;
      g.fillRect(0, 0, L, h);
      g.fillStyle = g.strokeStyle = f;
      g.lineWidth = 9;
      g.lineCap = 'round';
      g.font = (k === 4 || k === 0 ? 'italic ' : '') + '900 58px "Arial Narrow",Arial,sans-serif';
      const tw = g.measureText(n).width,
        x = (L - tw - 70) / 2 + 28,
        c = 48;
      g.beginPath();
      if (k === 0) {
        g.moveTo(x + 8, 14);
        g.lineTo(x - 18, 54);
        g.lineTo(x, 54);
        g.lineTo(x - 8, 84);
        g.lineTo(x + 20, 42);
        g.lineTo(x + 2, 42);
        g.closePath();
        g.fill();
      } else if (k === 1) {
        g.moveTo(x - 28, 76);
        g.lineTo(x - 4, 20);
        g.lineTo(x + 8, 46);
        g.lineTo(x + 14, 36);
        g.lineTo(x + 30, 76);
        g.closePath();
        g.fill();
      } else if (k === 2) {
        for (const q of [10, 21, 32]) {
          g.moveTo(x - 20 + q, 76);
          g.arc(x - 20, 76, q + 4, 0, -Math.PI / 2, true);
          g.stroke();
          g.beginPath();
        }
      } else if (k === 3) {
        g.ellipse(x, c + 4, 28, 19, 0, 0, 7);
        g.fill();
        g.strokeStyle = b;
        g.lineWidth = 5;
        for (const q of [-10, 2, 14]) {
          g.beginPath();
          g.moveTo(x + q - 4, c - 4);
          g.lineTo(x + q + 3, c + 9);
          g.stroke();
        }
      } else if (k === 4) {
        g.arc(x, c, 24, 0.4, 5.4);
        g.stroke();
        g.beginPath();
        g.arc(x, c, 9, 3.4, 8.6);
        g.stroke();
      } else {
        g.moveTo(x - 14, 18);
        g.lineTo(x - 14, 72);
        g.lineTo(x - 1, 58);
        g.lineTo(x + 20, 58);
        g.closePath();
        g.fill();
      }
      g.fillStyle = f;
      g.fillText(n, x + 42, 68);
      g.restore();
    });
  });
  for (const [l, x, z, q] of [
    [31, 0, -8.8, 0],
    [31, 0, 8.8, Math.PI],
    [17, 16.9, 0, -Math.PI / 2],
    [17, -16.9, 0, Math.PI / 2],
  ]) {
    const a = ad.clone();
    a.needsUpdate = true;
    a.wrapS = THREE.RepeatWrapping;
    a.repeat.x = l > 20 ? 1 : 0.5;
    if (x > 0) a.offset.x = 0.5;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(l, 0.9), flat(0xffffff, { map: a, fog: false }));
    m.position.set(x, 0.46, z);
    m.rotation.y = q;
    (z > 0 ? nearS : scene).add(m);
  }
  // reflektori i snopovi svjetla
  const cone = new THREE.ConeGeometry(2.6, 9, 20, 1, true),
    cm = new THREE.MeshBasicMaterial({
      color: 0x9cc4ff,
      transparent: true,
      opacity: 0.045,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: 2,
      fog: false,
    });
  for (const x of [-14, -7, 0, 7, 14]) {
    const c = new THREE.Mesh(cone, cm);
    c.position.set(x, 6.2, -9.5);
    c.rotation.x = 0.28;
    scene.add(c);
    const l = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.18, 0.4), flat(0xffffff, { fog: false }));
    l.position.set(x, 10.6, -10.8);
    scene.add(l);
  }
  const tb = new THREE.Mesh(new THREE.BoxGeometry(36, 0.16, 0.16), flat(0x1a2a5c));
  tb.position.set(0, 10.8, -10.8);
  scene.add(tb);
}
const flashes = [];
for (let i = 0; i < 14; i++) {
  const m = new THREE.Mesh(sph, flat(0xffffff, { fog: false }));
  m.scale.setScalar(0.07);
  m.visible = false;
  m.t = rnd(0, 3);
  scene.add(m);
  flashes.push(m);
}
