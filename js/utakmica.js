// Utakmica: sat, sedmerci, statistika, kraj

/* ---------- utakmica: 2 x 60 s, kod neriješenog sedmerci ---------- */
const HALF = 60;
let M = null,
  SO = null;
const add = (p, k) => {
    if (M && !SO) M.P[all.indexOf(p)][k]++;
  },
  sumP = (t, k) => M.P.slice(t * 5, t * 5 + 5).reduce((a, x) => a + x[k], 0),
  nameOf = (p) => {
    const n = CAST[p.t][T[p.t].indexOf(p)].nm;
    return n[0] + n.slice(1).toLowerCase();
  };
const inMatch = () => mode === 'igra' && M;
function clockUi() {
  const c = $('ck');
  c.hidden = !inMatch();
  if (!M) return;
  const v = Math.max(0, Math.ceil(M.t)),
    q = SO ? '7 m' : Math.floor(v / 60) + ':' + String(v % 60).padStart(2, '0');
  if (c.textContent !== q) {
    c.textContent = q;
    c.classList.toggle('lo', !SO && v <= 10);
    if (!SO && v <= 5 && v > 0 && on) blip();
  }
}
function matchStep(dt) {
  clockUi();
  if (SO || dead > 0 || stopT > 0 || PEN || CT || (FT && FT.wait)) return;
  M.po[poss] += dt;
  if (M.t > 0) {
    M.t -= dt;
    return;
  }
  if (S || E || B.mode === 'shot') return; // zadnji šut se odigra do kraja
  siren();
  if (M.h === 1) {
    M.h = 2;
    shout('Poluvrijeme', '#f4f7ff', score[0] + ' : ' + score[1]);
    stopT = 2.4;
    after = () => {
      M.t = HALF;
      kick(1);
    };
  } else if (score[0] !== score[1]) {
    shout('Kraj!');
    stopT = 2;
    after = finish;
  } else {
    shout('Neriješeno, sedmerci!');
    stopT = 2.4;
    after = () => {
      SO = { n: 0, r: [0, 0], k: [0, 0], e: 0 };
      [...squad(0), ...squad(1)].forEach((p) => {
        p.out = 0;
        p.c.g.visible = p.c.sh.visible = true;
      });
      soNext();
    };
  }
}
function soNext() {
  const t = SO.n % 2;
  all.forEach((p) => {
    p.mood = null;
    p.vx = p.vz = p.h = p.stun = p.rel = 0;
  });
  S = E = PEN = null;
  dead = stopT = 0;
  B.f = null;
  SO.e = 0;
  kp.forEach((k) => {
    k.d = 0.6;
    k.x = k.b = 0;
    k.y = 1.1;
  });
  penalty(T[t][(SO.n >> 1) % 3]);
  camera(1);
  whistle(0.3);
}
function soEnd() {
  const t = SO.n % 2;
  SO.k[t]++;
  SO.n++;
  const [a, b] = SO.r,
    [x, y] = SO.k,
    done = x + y <= 6 ? a > b + Math.max(0, 3 - y) || b > a + Math.max(0, 3 - x) : x === y && a !== b;
  done ? finish() : soNext();
}
function finish() {
  const w = SO ? SO.r[0] > SO.r[1] : score[0] > score[1];
  $('eb').className = '';
  $('ag').textContent = 'Još jedna';
  $('et').textContent = w ? 'Pobjeda!' : 'Poraz';
  $('ef').textContent = score[0] + ' : ' + score[1];
  $('en').textContent = (SO ? 'Sedmerci ' + SO.r[0] + ' : ' + SO.r[1] : 'Kraj utakmice') + ', ' + LN[lvl].toLowerCase();
  const pc = (t) => {
      const n = sumP(t, 's');
      return n ? Math.round((score[t] / n) * 100) : 0;
    },
    pt = M.po[0] + M.po[1] || 1,
    po = Math.round((M.po[0] / pt) * 100);
  $('es').innerHTML =
    '<div class="rw hd"><b>Mi</b><span></span><b>Gosti</b></div>' +
    [
      ['Šutevi', sumP(0, 's'), sumP(1, 's')],
      ['Uspješnost šuta', pc(0), pc(1), '%'],
      ['Obrane golmana', sumP(0, 'sv'), sumP(1, 'sv')],
      ['Osvojene lopte', sumP(0, 'st'), sumP(1, 'st')],
      ['Posjed lopte', po, 100 - po, '%'],
      ['Prekršaji', M.fo[0], M.fo[1]],
    ]
      .map(([n, a, b, u = '']) => {
        const q = a + b ? (a / (a + b)) * 100 : 50;
        return `<div class="rw"><b>${a}${u}</b><span>${n}</span><b>${b}${u}</b><i><u style="width:${q}%"></u><u style="width:${100 - q}%"></u></i></div>`;
      })
      .join('') +
    '<div class="gs">' +
    [0, 1]
      .map(
        (t) =>
          '<p>' +
          (squad(t)
            .filter((p) => M.P[all.indexOf(p)].g)
            .sort((a, b) => M.P[all.indexOf(b)].g - M.P[all.indexOf(a)].g)
            .map((p) => nameOf(p) + ' ' + M.P[all.indexOf(p)].g)
            .join(', ') || 'bez golova') +
          '</p>',
      )
      .join('') +
    '</div>';
  // igrač utakmice: golovi, asistencije, osvojene lopte i obrane, uz malu prednost pobjedniku
  const val = (x, i) => x.g * 2 + x.a + x.st * 0.4 + x.sv * (i % 5 === 4 ? 0.95 : 0) + (i < 5 === w ? 1.5 : 0),
    bi = M.P.reduce((b, x, i) => (val(x, i) > val(M.P[b], b) ? i : b), w ? 0 : 5),
    bp = all[bi],
    x = M.P[bi],
    kt = bi % 5 === 4 ? GKK[bp.t] : KIT[bp.t],
    n2 = (v, a, b, c) =>
      v +
      ' ' +
      (v % 10 === 1 && v % 100 !== 11 ? a : v % 10 > 1 && v % 10 < 5 && (v % 100 < 10 || v % 100 > 20) ? b : c);
  const say = [
    x.sv && n2(x.sv, 'obrana', 'obrane', 'obrana'),
    x.g && n2(x.g, 'gol', 'gola', 'golova'),
    x.a && n2(x.a, 'asistencija', 'asistencije', 'asistencija'),
    x.st && n2(x.st, 'osvojena lopta', 'osvojene lopte', 'osvojenih lopti'),
  ]
    .filter(Boolean)
    .slice(0, 3)
    .join(', ');
  $('mvp').innerHTML =
    `<i style="--k:${kt.b};--n:${kt.num}">${CAST[bp.t][bi % 5].n}</i><span>Igrač utakmice<b>${nameOf(bp)}</b>${say}</span>`;
  const c = career();
  c.n[lvl]++;
  if (w) c.w[lvl]++;
  c.gf += score[0];
  c.ga += score[1];
  c.sv += sumP(0, 'sv');
  c.ct += M.ct;
  c.st += sumP(0, 'st');
  c.fast = Math.max(c.fast, M.fast);
  c.run = w ? c.run + 1 : 0;
  c.top = Math.max(c.top, c.run);
  if (w && score[0] - score[1] > c.best[0] - c.best[1]) c.best = score.slice();
  for (let i = 0; i < 4; i++) c.g[i] += M.P[i].g;
  keepS('kontra-stat', (CR = c));
  on = false;
  RP = RQ = null;
  SO = M = null;
  S = E = PEN = null;
  B.f = null;
  stopT = dead = 0;
  after = null;
  hold = 0;
  view = 'side';
  cheer = w ? 1 : 0.3;
  all.forEach((p) => {
    p.mood = null;
    p.out = 0;
    p.h = p.vx = p.vz = 0;
    p.c.g.visible = p.c.sh.visible = true;
  });
  reset();
  $('hud').hidden = true;
  $('end').hidden = false;
  $('gl').classList.remove('on');
  siren();
}
let CR = null;
const career = () => {
  if (CR) return CR;
  const c = Object.assign(
    {
      n: [0, 0, 0],
      w: [0, 0, 0],
      gf: 0,
      ga: 0,
      sv: 0,
      ct: 0,
      st: 0,
      fast: 0,
      run: 0,
      top: 0,
      best: [0, 0],
      g: [0, 0, 0, 0],
    },
    mem('kontra-stat', {}),
  );
  while (c.g.length < 4) c.g.push(0);
  return c;
};
function statUi() {
  const c = career(),
    n = c.n[0] + c.n[1] + c.n[2],
    w = c.w[0] + c.w[1] + c.w[2],
    mg = Math.max(1, ...c.g);
  if (!n) {
    $('sb').innerHTML =
      '<p style="margin:0;max-width:340px">Odigraj prvu tekmu do kraja i ovdje će se pojaviti tvoji golovi, obrane i pobjede.</p>' +
      goalMap();
    return;
  }
  const bar = (l, v, q, c) =>
    `<div class="br"><span>${l}</span><i><u style="width:${q}%;${c ? '--c:' + c : ''}"></u></i><b>${v}</b></div>`;
  $('sb').innerHTML =
    '<div class="stg">' +
    [
      [w + ' / ' + n, 'pobjede / tekme'],
      [c.gf + ' : ' + c.ga, 'golovi'],
      [c.top, 'najduži niz pobjeda'],
      [c.best[0] ? c.best.join(' : ') : '0', 'najveća pobjeda'],
      [c.sv, 'obrane'],
      [c.ct, 'ulovljene lopte'],
      [c.st, 'osvojene lopte'],
      [c.fast, 'km/h najbrži gol'],
    ]
      .map((a) => `<div><b>${a[0]}</b>${a[1]}</div>`)
      .join('') +
    '</div><div class="st2"><div><h3>Strijelci</h3>' +
    c.g.map((g, i) => bar(nameOf(A[i]), g, (g / mg) * 100)).join('') +
    '</div><div><h3>Pobjede po težini</h3>' +
    LN.map((l, i) =>
      bar(l, c.w[i] + '/' + c.n[i], c.n[i] ? (c.w[i] / c.n[i]) * 100 : 0, ['#3dff7c', '#ffc21a', '#ff3b48'][i]),
    ).join('') +
    '</div></div>' +
    goalMap();
}
function siren() {
  if (!AC || mute) return;
  const t = AC.currentTime,
    g = AC.createGain();
  g.gain.setValueAtTime(0.09, t);
  g.gain.setValueAtTime(0.09, t + 0.8);
  g.gain.linearRampToValueAtTime(0, t + 1);
  g.connect(AC.destination);
  for (const f of [311, 392]) {
    const o = AC.createOscillator();
    o.type = 'sawtooth';
    o.frequency.value = f;
    o.connect(g);
    o.start(t);
    o.stop(t + 1);
  }
}

/* ---------- slavlje ---------- */
const CELD = 0.75; // prvo se vidi lopta u mreži, pa tek onda strijelac
let CEL = null;
function celStep(dt, rdt) {
  const c = CEL,
    p = c.p;
  c.t += rdt;
  const k = c.t - 0.3;
  if (k < 0) go(p, 0, 0, 0, dt);
  else if (c.k === 'klizi') {
    look(p, p.x - 2.2, p.z + 9, dt * 1.4);
    const v = 6.2 * Math.exp(-1.9 * Math.max(0, k - 0.15));
    go(p, Math.sin(p.yaw), Math.cos(p.yaw), v, dt);
  } else if (c.k === 'avion') {
    p.yaw += rdt * 0.9 * (p.z > 0 ? 1 : -1);
    if (k < 0.12) look(p, p.x - 5, p.z + 5, dt * 2);
    go(p, Math.sin(p.yaw), Math.cos(p.yaw), 4.6, dt);
  } else {
    look(p, p.x - 2.5, p.z + 9, dt * 1.4);
    go(p, 0, 0, 0, dt);
    p.h = Math.abs(Math.sin(k * 7)) * 0.2;
  }
  // suigrači dotrče iza strijelca da ga ne zaklone, protivnici se razilaze
  const fx = Math.sin(p.yaw),
    fz = Math.cos(p.yaw);
  const mate = near(
    field(p.t).filter((q) => q !== p),
    p,
  );
  // najbliži slavi s njim, ostali već trče u obranu
  for (const q of field(p.t))
    if (q === mate) run(q, p.x - fx * 1.5 + fz * 0.6, p.z - fz * 1.5 - fx * 0.6, 4.4, dt);
    else if (q !== p) {
      const [x, z] = ctSpot(q, 1 - p.t);
      if (c.t > 0.7) q.mood = null;
      run(q, x, z, c.t > 0.7 ? 4.8 : 0, dt);
    }
  for (const q of field(1 - p.t)) {
    const d = d2(q, p) || 1;
    if (d < 3.6) go(q, (q.x - p.x) / d, (q.z - p.z) / d, 2.6, dt);
    else go(q, 0, 0, 0, dt);
  }
}
