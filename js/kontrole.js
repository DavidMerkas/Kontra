// Dodir, tipkovnica, miš i izbornik

/* ---------- kontrole ---------- */
let uiK = '';
const IC = {
    sut: '<circle cx="16" cy="8.5" r="5.5"/><path d="M2 9h5M3 14.5h7M7 20h9"/>',
    pas: '<path d="M4 17c2-7 8-9 15-7"/><path d="M14 5l5.5 5L14 14.5"/>',
    varka: '<path d="M5 21l5-6-6-5 9-7"/><path d="M8 3h5v5"/>',
    kont: '<path d="M12 21c-5-2-8-5-8-10V6l8-3 8 3v5c0 5-3 8-8 10z"/><path d="M8.5 11.5l2.5 2.5 4.5-5"/>',
    drugi: '<path d="M4 9h14l-4-4M20 15H6l4 4"/>',
    kreni: '<path d="M7 4l13 8-13 8z"/>',
    van: '<path d="M12 21V6M5.5 12L12 5l6.5 7"/>',
  },
  lab = (e, i, t, s) => {
    e.innerHTML = '<svg viewBox="0 0 24 24">' + IC[i] + '</svg>' + t + (s ? '<small>' + s + '</small>' : '');
  };
let wasMe = null,
  mePop = 0,
  wasP = -1;
lab($('vk'), 'varka', 'Varka');
document.querySelectorAll('.ab').forEach((b) => b.addEventListener('pointerdown', () => buzz(8)));
function ui(can) {
  const def = on && poss === 1 && view === 'side' && !dead,
    m =
      TU && kd() === 'polje'
        ? !touch || TU.done
          ? ''
          : { run: '', pass: 'p', kont: 'D', pres: 'D', vark: 'V' }[ST[TU.i].f]
        : canOut()
          ? 'e'
          : FT && FT.wait
            ? touch && !FT.t
              ? 'k'
              : ''
            : !touch || dead || S || SO || GRB || (PEN && !PEN.p.t) || mode !== 'igra'
              ? ''
              : can
                ? GX - B.by.x > 10
                  ? 'o'
                  : 'a'
                : def
                  ? 'd'
                  : view === 'side'
                    ? 'w'
                    : '';
  const ch = !!(on && FT && FT.wait && !FT.t && !paused);
  if ($('ak').hidden === ch) {
    $('ak').hidden = !ch;
    document.querySelectorAll('[data-a]').forEach((b) => b.classList.remove('on'));
  }
  if (m === uiK) return;
  uiK = m;
  const a = $('sh'),
    b = $('ps');
  $('vk').hidden = !(m === 'a' || m === 'o' || m === 'V');
  a.hidden = !m || m === 'p' || m === 'V';
  b.hidden = !'aodwp'.includes(m) || !m;
  if (m === 'd' || m === 'D') lab(a, 'kont', 'Kontakt');
  else if (m === 'e') lab(a, 'van', 'Izađi', touch ? 'drži' : 'drži klik');
  else if (m === 'k') lab(a, 'kreni', 'Kreni');
  else lab(a, 'sut', 'Šut', m === 'a' ? 'drži: skok' : '');
  m === 'd' ? lab(b, 'drugi', 'Drugi') : lab(b, 'pas', 'Pas');
  a.classList.toggle('off', m === 'o' || m === 'w');
  drawStick();
}
function act() {
  if (FT && FT.wait) return choose(null);
  if (E || view === 'gk') return;
  if (poss === 1 && !S) contact();
  else shotPress();
}
function quick() {
  if (FT && FT.wait) return choose(null);
  if (poss === 1) {
    const l = field(0).filter((p) => p !== ctrl);
    if (l.length && B.mode === 'held') {
      ctrl = near(l, B.p);
      swapT = 1.2;
    }
    return;
  }
  if (CT) return;
  if (gkHold()) return pass(B.by, ctrl);
  if (S || PEN || stopT > 0 || dead || B.mode !== 'held' || B.by.gk) return;
  if (playOpen()) return pass(FT.v, FT.r);
  const h = B.by,
    sk = Math.hypot(inp.x, inp.z) > 0.3,
    val = (m) =>
      Math.min(lane(h, m, field(1)), 1.6) * (sk ? 0.7 : 1.2) -
      (m.piv && lane(h, m, field(1)) < 0.8 ? 0.6 : 0) +
      (sk ? (((m.x - h.x) * inp.x + (m.z - h.z) * inp.z) / d2(m, h)) * 3 : 0) +
      m.x * 0.06,
    l = field(0)
      .filter((m) => m !== h)
      .sort((a, b) => val(b) - val(a));
  if (l[0]) pass(h, l[0]);
}
let swapT = 0;
const cv = $('c'),
  keys = {},
  ptr = {};
let stick = null,
  shootId = null,
  mx = 0,
  my = 0;
const sens = () => 3.2 / (Math.min(innerWidth, innerHeight) * 0.5);
function project(p, y = 0.9) {
  const v = V(p.x, y, p.z).project(cam);
  return [((v.x + 1) / 2) * innerWidth, ((1 - v.y) / 2) * innerHeight];
}
const gp = new THREE.Plane(V(1, 0, 0), 0),
  ray = new THREE.Raycaster(),
  pl = new THREE.Plane(V(1, 0, 0), GX - 0.6);
let keyZ = 0;
function mouseGlove() {
  want.m = true;
  const k = kp[0];
  gp.normal.set(k.ux, 0, k.uz);
  gp.constant = -(k.ux * k.px + k.uz * k.pz);
  ray.setFromCamera({ x: (mx / innerWidth) * 2 - 1, y: 1 - (my / innerHeight) * 2 }, cam);
  const o = V(0, 0, 0);
  if (ray.ray.intersectPlane(gp, o)) {
    want.z = cl(latP(k, o.x, o.z), -k.W, k.W);
    want.y = cl(o.y, 0.1, topY());
  }
}
function mateAt(x, y, r) {
  if (CT || B.mode !== 'held' || B.by.t !== 0 || (B.by.gk && !gkHold()) || S || PEN || stopT > 0 || dead) return null;
  let b = null,
    bd = r;
  for (const m of field(0))
    if (m !== B.by) {
      const [a, c] = project(m),
        d = Math.hypot(a - x, (c - y) * 0.85);
      if (d < bd) {
        bd = d;
        b = m;
      }
    }
  return b;
}
function drawStick() {
  const e = $('stk'),
    gk = view === 'gk',
    sh = touch && on && (gk || view === 'side');
  e.hidden = !stick && !sh;
  e.classList.toggle('idle', !stick);
  if (S || (!gk && !onField())) e.hidden = true;
  if (!stick) {
    e.style.left = '92px';
    e.style.top = innerHeight - 88 + 'px';
    e.firstChild.style.transform = '';
  } else {
    e.style.left = stick.x + 'px';
    e.style.top = stick.y + 'px';
    e.firstChild.style.transform = `translate(${inp.x * 38}px,${inp.z * 38}px)`;
  }
}
cv.addEventListener('pointerdown', (e) => {
  if (!on || paused || e.button) return;
  audio();
  if (RP) return;
  if (CEL && dead > 0) {
    dead = 0.01; // dodir preskače slavlje
    return;
  }
  if (e.pointerType === 'touch' && !touch) {
    touch = true;
    how();
  }
  try {
    cv.setPointerCapture(e.pointerId);
  } catch (_) {}
  ptr[e.pointerId] = { x: e.clientX, y: e.clientY };
  mx = e.clientX;
  my = e.clientY;
  if (S) {
    S.tid = e.pointerId;
    aimAt(e.clientX, e.clientY);
    return;
  }
  if (view === 'gk') {
    if (touch) {
      if (e.clientX < innerWidth * 0.6 && !stick) {
        stick = { id: e.pointerId, x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY };
        drawStick();
      }
      return;
    }
    mouseGlove();
    if (shootId == null) {
      shootId = e.pointerId;
      inp.shoot = true;
    }
    return;
  }
  if (!onField()) return;
  const m = mateAt(e.clientX, e.clientY, touch ? 62 : 50);
  if (m) {
    pass(B.by, m);
    return;
  }
  if (touch && e.clientX < innerWidth * 0.45 && !stick) {
    stick = { id: e.pointerId, x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY };
    drawStick();
    return;
  }
  if (!touch && shootId == null) {
    shootId = e.pointerId;
    inp.shoot = true;
    act();
  }
});
$('sh').addEventListener('pointerdown', (e) => {
  e.preventDefault();
  if (paused) return;
  audio();
  try {
    cv.setPointerCapture(e.pointerId);
  } catch (_) {}
  ptr[e.pointerId] = { x: e.clientX, y: e.clientY };
  if (shootId == null) {
    shootId = e.pointerId;
    inp.shoot = true;
    $('sh').classList.add('dn');
    buzz(12);
    act();
  }
});
$('vk').addEventListener('pointerdown', (e) => {
  e.preventDefault();
  if (paused) return;
  feint();
});
$('ps').addEventListener('pointerdown', (e) => {
  e.preventDefault();
  if (paused) return;
  buzz(12);
  quick();
});
addEventListener('pointermove', (e) => {
  const p = ptr[e.pointerId];
  mx = e.clientX;
  my = e.clientY;
  if (view === 'gk' && !touch) mouseGlove();
  if (
    on &&
    !paused &&
    view === 'gk' &&
    touch &&
    !stick &&
    e.pointerType === 'touch' &&
    e.pointerId !== shootId &&
    e.clientX < innerWidth * 0.6
  ) {
    stick = { id: e.pointerId, x: mx, y: my, lx: mx, ly: my };
    ptr[e.pointerId] = { x: mx, y: my };
    drawStick();
    return;
  }
  if (S && (e.pointerType === 'mouse' || S.tid === e.pointerId)) aimAt(e.clientX, e.clientY);
  if (!p) return;
  const dx = e.clientX - p.x,
    dy = e.clientY - p.y;
  p.x = e.clientX;
  p.y = e.clientY;
  if (stick && stick.id === e.pointerId) {
    stick.lx = e.clientX;
    stick.ly = e.clientY;
    let x = e.clientX - stick.x,
      y = e.clientY - stick.y;
    const n = Math.hypot(x, y);
    if (n > 58) {
      stick.x += (x / n) * (n - 58);
      stick.y += (y / n) * (n - 58);
    }
    const k = view === 'gk' ? Math.min(1, Math.max(0, n - 3) / 45) : n < 9 ? 0 : Math.min(1, n / 42);
    inp.x = n ? (x / n) * k : 0;
    inp.z = n ? (y / n) * k : 0;
    drawStick();
  }
});
const up = (e) => {
  delete ptr[e.pointerId];
  if (S && S.tid === e.pointerId) {
    if (e.type === 'pointerup') S.go = true;
    else S.tid = null;
  }
  if (stick && stick.id === e.pointerId) {
    stick = null;
    inp.x = inp.z = 0;
    if (view === 'gk') {
      want.z = 0;
      want.y = 1.1;
    }
    drawStick();
  }
  if (shootId === e.pointerId) {
    if (e.type === 'pointerup') shotUp();
    SP = null;
    shootId = null;
    inp.shoot = false;
    $('sh').classList.remove('dn');
  }
};
addEventListener('pointerup', up);
addEventListener('pointercancel', up);
function reset() {
  stick = SP = null;
  shootId = null;
  inp.shoot = false;
  inp.x = inp.z = 0;
  for (const k in keys) delete keys[k];
  for (const k in ptr) delete ptr[k];
  drawStick();
}
addEventListener('blur', reset);
cv.addEventListener('contextmenu', (e) => e.preventDefault());
function kb() {
  const x = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0),
    z = (keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0),
    n = Math.hypot(x, z) || 1;
  if (!stick) {
    inp.x = x / n;
    inp.z = z / n;
  }
}
addEventListener('keydown', (e) => {
  if (!on) return;
  if (e.key === 'Escape') return pause(!paused);
  if (e.code === 'KeyF' && !e.repeat) return full();
  if (paused || (e.repeat && S)) return;
  if (RP) {
    if (/Space|Enter/.test(e.code) && !e.repeat) {
      e.preventDefault();
      replayEnd();
    }
    return;
  }
  keys[e.code] = 1;
  if (/^Arrow|Space/.test(e.code)) e.preventDefault();
  kb();
  if (e.code === 'Space' && !e.repeat) {
    inp.shoot = true;
    act();
  }
  if (FT && FT.wait && /^Digit[123]$/.test(e.code)) return choose(['kriz', 'blok', 'krilo'][e.code[5] - 1]);
  if (e.code === 'KeyR' && !e.repeat) feint();
  if ((e.code === 'KeyE' || e.code === 'KeyQ') && !e.repeat) quick();
});
addEventListener('keyup', (e) => {
  delete keys[e.code];
  kb();
  if (e.code === 'Space') {
    inp.shoot = false;
    shotUp();
  }
});
const PL = '<svg viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z"/></svg>',
  PS = $('pa').innerHTML;
function pause(v) {
  if (!on) return;
  paused = v;
  reset();
  $('pa').innerHTML = v ? PL : PS;
  $('pa').setAttribute('aria-label', v ? 'Nastavi' : 'Pauza');
  $('menu').hidden = !v;
  $('hud').hidden = v;
  if (v) page('pauza');
  if (v && cg) cg.gain.setTargetAtTime(0, AC.currentTime, 0.1);
}
$('pa').onclick = (e) => {
  pause(!paused);
  e.currentTarget.blur();
};
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause(true);
});
const mU = () => {
  $('wv').style.display = mute ? 'none' : '';
  $('mv').textContent = mute ? 'isključen' : 'uključen';
};
mU();
$('mu').onclick = (e) => {
  mute = !mute;
  try {
    localStorage.setItem('kontra-mute', mute ? 1 : 0);
  } catch (_) {}
  mU();
  e.currentTarget.blur();
};
function how() {
  $('how').innerHTML = (
    touch
      ? [
          ['Boje', 'Bijelo si ti, zeleno znači sad, crveno je opasnost'],
          ['Trči i dodaj', 'Lijevi palac trči, Pas dodaje. Zeleni krug oko suigrača znači čist put'],
          ['Varka', 'Kad krug oko braniča pozeleni, prevari ga i prođi'],
          ['Pivot i krilo', 'Tko digne ruku, sam je. Pivot je na crti, a vanjski nekad istrči u kut'],
          ['Šut', 'Kratko stisni za brzi šut s poda, gljivica gore ili dolje bira stranu'],
          [
            'Skok šut',
            'Drži Šut da skoči, pa tapni kut gola kad pozeleni. Iznad gola je lob, ispred gola odbijena od poda',
          ],
          ['Zaustave te', 'Odaberi akciju i suigrač krene sam. Dodaj mu kad digne ruku. Kreni nastavlja bez akcije'],
          ['Obrana', 'Stani između igrača i gola i prati ga: ruke ga same drže i guraju natrag, a pasiv dolazi brže'],
          ['Kontakt', 'Faul koji prekine napad. Radi tek kad ga držiš i krug pozeleni. S leđa je karton'],
          ['Kontra', 'Kad tvoj golman ima loptu, gljivicom biraj kome baca pa stisni Pas, ili tapni igrača'],
          ['Njihova varka', 'Kad se nagne u stranu, krug pocrveni. Pričekaj, pa Kontakt kad opet pozeleni'],
          ['Uzmi loptu', 'Presijeci dodavanje: stani na put i stisni Kontakt dok lopta leti'],
          ['Pasiv', 'Treći faul ili predug napad: šest sekundi za šut, inače lopta ide drugima'],
          [
            'Golman',
            'Gljivica vodi ruke, točno na loptu je hvatanje. Dolje u stranu ili nagli trzaj ispruži nogu. Izađi zatvara kut',
          ],
        ]
      : [
          ['Boje', 'Bijelo si ti, zeleno znači sad, crveno je opasnost'],
          ['Trči i dodaj', 'WASD ili strelice, E dodaje. Zeleni krug oko suigrača znači čist put'],
          ['Varka', 'Stisni R kad krug oko braniča pozeleni'],
          ['Pivot i krilo', 'Tko digne ruku, sam je. Pivot je na crti, a vanjski nekad istrči u kut'],
          ['Šut', 'Kratak klik je brzi šut s poda, W ili S bira stranu'],
          [
            'Skok šut',
            'Drži klik da skoči, pa klikni kut gola kad pozeleni. Iznad gola je lob, ispred gola odbijena od poda',
          ],
          [
            'Zaustave te',
            'Akciju biraš klikom ili tipkama 1, 2 i 3. Dodaj kad suigrač digne ruku, razmaknica kreće odmah',
          ],
          ['Obrana', 'Stani između igrača i gola i prati ga: ruke ga same drže i guraju natrag, a pasiv dolazi brže'],
          ['Kontakt', 'Klik je faul koji prekine napad. Radi tek kad ga držiš. S leđa je karton. Q mijenja igrača'],
          ['Kontra', 'Kad tvoj golman ima loptu, smjerom biraj kome baca pa stisni E, ili klikni igrača'],
          ['Njihova varka', 'Kad se nagne u stranu, krug pocrveni. Pričekaj, pa klikni kad opet pozeleni'],
          ['Uzmi loptu', 'Presijeci dodavanje: stani na put i klikni dok lopta leti'],
          ['Pasiv', 'Treći faul ili predug napad: šest sekundi za šut, inače lopta ide drugima'],
          [
            'Golman',
            'Miš vodi ruke, točno na loptu je hvatanje. Dolje u stranu ili nagli trzaj ispruži nogu. Drži klik da istrčiš van',
          ],
        ]
  )
    .map((a) => `<div><b>${a[0]}</b>${a[1]}</div>`)
    .join('');
  document.querySelectorAll('[data-c]').forEach((b) => b.setAttribute('aria-pressed', (b.dataset.c === '1') === touch));
  uiK = '?';
  drawStick();
}
document.querySelectorAll('[data-c]').forEach(
  (b) =>
    (b.onclick = () => {
      touch = b.dataset.c === '1';
      how();
    }),
);
how();
const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
function full(quiet) {
  const d = document,
    e = d.documentElement,
    no = () => {
      if (quiet) return;
      if (on && !paused) tip(0, 'Ovaj preglednik ovdje ne dopušta cijeli ekran', 3);
      else $('fv').textContent = 'ne radi u ovom pregledniku';
    };
  try {
    if (fsEl()) {
      (d.exitFullscreen || d.webkitExitFullscreen).call(d);
      return;
    }
    const q = e.requestFullscreen || e.webkitRequestFullscreen;
    if (!q) return no();
    const p = q.call(e);
    if (p && p.then)
      p.then(() => {
        if (touch && screen.orientation && screen.orientation.lock)
          screen.orientation.lock('landscape').catch(() => {});
      }).catch(no);
  } catch (_) {
    no();
  }
}
for (const n of ['fullscreenchange', 'webkitfullscreenchange'])
  document.addEventListener(n, () => {
    $('fv').textContent = fsEl() ? 'uključen' : 'isključen';
    size();
    drawStick();
  });
let OS = null;
// ekrani izbornika: main, vjez, post, how, pauza ('root' vraća na pauzu ili na početak)
function page(n) {
  if (n === 'root') n = paused ? 'pauza' : 'main';
  for (const e of document.querySelectorAll('.pg')) e.hidden = e.id !== 'p-' + n;
  if (n === 'stat') statUi();
  if (n === 'tez') lvUi();
  $('menu').classList.toggle('pz', paused);
  $('menu').scrollTop = 0;
}
const noRP = () => {
  RP = RQ = null;
  rN = 0;
  $('hud').classList.remove('rp');
  $('rp').hidden = true;
  $('wp').className = '';
  tr.forEach((m) => (m.visible = false));
};
function quit() {
  on = paused = false;
  noRP();
  if (OS) {
    Object.assign(O, OS);
    OS = null;
  }
  mode = 'igra';
  S = E = PEN = DR = TU = SO = M = null;
  B.f = null;
  stopT = dead = 0;
  after = null;
  hold = 0;
  view = 'side';
  reset();
  all.forEach((p) => {
    p.off = false;
    p.mood = null;
    p.out = 0;
    p.h = p.vx = p.vz = 0;
    p.c.g.visible = p.c.sh.visible = true;
  });
  $('pa').innerHTML = PS;
  $('gl').classList.remove('on');
  $('gb').hidden = true;
  $('ak').hidden = true;
  GRB = FT = CEL = HD = CT = null;
  $('hud').hidden = $('tu').hidden = $('end').hidden = true;
  $('menu').hidden = false;
  page('main');
}
function begin(m) {
  audio();
  $('menu').hidden = true;
  $('hud').hidden = false;
  if (touch && !fsEl()) full(true);
  if (paused && !m) return pause(false);
  paused = false;
  noRP();
  $('pa').innerHTML = PS;
  if (OS) {
    Object.assign(O, OS);
    OS = null;
  }
  TU = null;
  $('tu').hidden = true;
  $('sc').hidden = m === 'tut';
  on = true;
  mode = m || 'igra';
  SO = null;
  M =
    mode === 'igra'
      ? {
          h: 1,
          t: HALF,
          po: [0, 0],
          fo: [0, 0],
          fast: 0,
          ct: 0,
          P: all.map(() => ({ g: 0, s: 0, a: 0, st: 0, sv: 0 })),
        }
      : null;
  $('end').hidden = true;
  clockUi();
  score = [0, 0];
  all.forEach((p) => {
    p.off = false;
    p.out = p.cards = p.nf = 0;
    p.c.g.visible = p.c.sh.visible = true;
  });
  hudUi();
  if (mode === 'igra') kick(0);
  else if (mode === 'tut') {
    $('call').className = '';
    OS = { ...O };
    TU = { i: 0, t: 0, done: 0 };
    tutGo(0);
    camera(1);
  } else {
    $('call').className = '';
    drill();
    tip(0, kd() === 'sut' ? 'Na zeleno ' + (touch ? 'tapni' : 'klikni') + ' kut gola' : 'Ruke na crveni krug', 5);
  }
  drawStick();
}
// prijelaz iz izbornika u igru: traka prekrije ekran, pa se ispod nje sve zamijeni
let starting = 0;
function start(fn) {
  if (starting) return;
  audio();
  if (calm) return fn();
  starting = 1;
  if (touch && !fsEl()) full(true);
  $('wp2').className = '';
  void $('wp2').offsetWidth;
  $('wp2').className = 'on';
  sweep(400, 1500, 0.4);
  setTimeout(() => {
    starting = 0;
    fn();
  }, 330);
}
document.addEventListener('click', (e) => {
  if (e.target.closest('#menu button, #end button, .cor button')) {
    audio();
    thud(420, 0.22, 0.05);
  }
});
const lvUi = () =>
  document.querySelectorAll('[data-l]').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.l === lvl));
document.querySelectorAll('[data-l]').forEach(
  (b) =>
    (b.onclick = () => {
      b.blur();
      lvl = +b.dataset.l;
      keepS('kontra-tez', lvl);
      start(() => begin('igra'));
    }),
);
const snUi = () => ($('snv').textContent = ['isključene', 'moji golovi', 'svi golovi'][snim]);
snUi();
$('sn').onclick = (e) => {
  snim = (snim + 1) % 3;
  keepS('kontra-snim', snim);
  snUi();
  e.currentTarget.blur();
};
$('rk').onclick = (e) => {
  e.currentTarget.blur();
  replayEnd();
};
document.querySelectorAll('[data-m]').forEach(
  (b) =>
    (b.onclick = () => {
      b.blur();
      start(() => begin(b.dataset.m));
    }),
);
document.querySelectorAll('[data-p]').forEach((b) => (b.onclick = () => page(b.dataset.p)));
$('rs').onclick = () => begin();
$('qt').onclick = () => start(quit);
$('ms').onclick = () => $('mu').click();
$('ts').onclick = () => {
  if (TU) {
    $('ts').blur();
    tutNext();
  }
};
$('nw').onclick = () => start(() => begin(mode));
$('ag').onclick = () => start(() => begin('igra'));
$('mn').onclick = () => start(quit);
document.querySelectorAll('.fsb').forEach(
  (b) =>
    (b.onclick = () => {
      b.blur();
      full();
    }),
);
let qual = 2,
  slow = 0,
  fast = 0;
function quality(ms) {
  if (paused || document.hidden) return;
  slow = ms > 27 ? slow + 1 : Math.max(0, slow - 2);
  if (slow > 70 && qual > 0) {
    slow = 0;
    qual--;
    if (qual === 1) R.setPixelRatio(Math.min(devicePixelRatio || 1, 1.15));
    else {
      R.shadowMap.enabled = false;
      sun.castShadow = false;
      all.forEach((p) => (p.c.sh.material.opacity = 1));
      scene.traverse((o) => {
        if (o.material && !Array.isArray(o.material)) o.material.needsUpdate = true;
      });
    }
    size();
  }
}
function size() {
  R.setSize(innerWidth, innerHeight, false);
  cam.aspect = innerWidth / innerHeight;
  camera(1);
}
addEventListener('resize', () => {
  size();
  drawStick();
});
size();
let last = performance.now(),
  loop = true;
function frame(n) {
  if (!loop) return;
  quality(n - last);
  const dt = cl((n - last) / 1000, 0, 0.05);
  last = n;
  const k = Math.max(1, Math.ceil(dt / 0.017));
  for (let i = 0; i < k; i++) step(dt / k);
  R.render(scene, cam);
  requestAnimationFrame(frame);
}
window.kontra = {
  get FT() {
    return FT;
  },
  get GRB() {
    return GRB;
  },
  get CEL() {
    return CEL;
  },
  get slowT() {
    return slowT;
  },
  HLP,
  choose,
  foul,
  topY,
  legE,
  nets,
  throwIn,
  get AUT() {
    return AUT;
  },
  feint,
  vkFor,
  vkOk,
  get vkCd() {
    return vkCd;
  },
  gf,
  get lvl() {
    return lvl;
  },
  set lvl(v) {
    lvl = v;
  },
  get RP() {
    return RP;
  },
  set snim(v) {
    snim = v;
  },
  replayEnd,
  page,
  quit,
  info: () => R.info.render,
  get TU() {
    return TU;
  },
  get M() {
    return M;
  },
  get SO() {
    return SO;
  },
  get on() {
    return on;
  },
  setScore(a, b) {
    score[0] = a;
    score[1] = b;
  },
  step,
  begin,
  O,
  aimAt,
  project,
  drill,
  get mode() {
    return mode;
  },
  get D() {
    return DR;
  },
  B,
  inp,
  want,
  A,
  Bt,
  kp,
  pass,
  tryShot,
  shotPress,
  shotUp,
  lane,
  field,
  get S() {
    return S;
  },
  get E() {
    return E;
  },
  get view() {
    return view;
  },
  get score() {
    return score;
  },
  contact,
  foul,
  clean,
  front,
  PV,
  cutAt,
  penalty,
  quick,
  get CT() {
    return CT;
  },
  gkHold,
  get PEN() {
    return PEN;
  },
  get stopT() {
    return stopT;
  },
  get ctrl() {
    return ctrl;
  },
  get poss() {
    return poss;
  },
  get dead() {
    return dead;
  },
  stop() {
    loop = false;
  },
  render() {
    R.render(scene, cam);
  },
};
requestAnimationFrame(frame);
