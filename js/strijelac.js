// Strijelac koji uči: pamti gdje te je probio i gdje si obranio, pa sve češće gađa tvoja slaba mjesta.
// To je učenje potkrepljenjem u malom (Thompsonovo uzorkovanje): svako polje gola ima svoj omjer golova,
// a slučajni uzorak oko tog omjera ostavlja mu da ponekad isproba i nešto drugo.

// polja gola: strana (-1 lijevo, 1 desno iz tvog pogleda), visina, vrsta šuta
const CILJ = [
    [-1, 0.32, 0],
    [1, 0.32, 0],
    [-1, 1.05, 0],
    [1, 1.05, 0],
    [-1, 1.72, 0],
    [1, 1.72, 0],
    [-1, 0.6, 1],
    [1, 0.6, 1],
    [1, 1.95, 2],
  ],
  MEM_ = 14; // koliko šuteva po polju pamti, stariji polako blijede
let LRN = null;
const learned = () => {
  if (!LRN) {
    const l = mem('kontra-ucenje', null);
    LRN = Array.isArray(l) && l.length === CILJ.length ? l : CILJ.map(() => [0, 0]);
  }
  return LRN;
};
function learn(i, scored) {
  if (i == null || mode === 'tut') return;
  const a = learned()[i];
  if (a[1] >= MEM_) {
    a[0] *= 1 - 1 / MEM_;
    a[1] *= 1 - 1 / MEM_;
  }
  a[0] += scored ? 1 : 0;
  a[1]++;
  keepS(
    'kontra-ucenje',
    LRN.map((x) => x.map((v) => +v.toFixed(2))),
  );
}
const bell = () => rnd(-1, 1) + rnd(-1, 1) + rnd(-1, 1); // oko nule, rijetko preko 2
// odluka u trenutku izbačaja: gdje te obično probije + gdje ti ruke sad nisu
function aimBot(k) {
  const L = LV(),
    out = k.d > 1.7;
  let b = null,
    bv = -9;
  learned().forEach(([g, n], i) => {
    const [s, y, ty] = CILJ[i],
      side = ty === 2 ? (k.x > 0 ? -1 : 1) : s,
      m = (g + 1.4) / (n + 3),
      smp = m + Math.sqrt((m * (1 - m)) / (n + 4)) * bell(),
      far = cl(Math.hypot(side * (ty === 2 ? 0.6 : 1.2) - k.x, (y - k.y) * 0.8) / 2, 0, 1),
      v =
        L.um * smp +
        L.aim * 0.7 * far +
        rnd(0, 0.45) +
        (ty === 2 ? (out && !(k.dv < -0.5) ? 0.12 : -0.35) : ty === 1 ? (out ? -0.2 : -0.12) : 0);
    if (v > bv) {
      bv = v;
      b = { arm: i, s: side, y, ty };
    }
  });
  return b;
}
// slika za statistiku: koliko obraniš u kojem dijelu gola
function goalMap() {
  const l = learned(),
    all_ = l.reduce((a, x) => a + x[1], 0);
  if (all_ < 6) return '';
  const cell = (i) => {
    const q = [l[i], i < 2 ? l[i + 6] : [0, 0]].reduce((a, x) => [a[0] + x[0], a[1] + x[1]], [0, 0]),
      sv = q[1] >= 1.5 ? Math.round((1 - q[0] / q[1]) * 100) : null;
    return `<i class="${sv == null ? '' : sv >= 60 ? 'ok' : sv >= 40 ? 'mid' : 'lo'}">${sv == null ? '?' : sv + '%'}</i>`;
  };
  return `<div class="gm"><h3>Što su strijelci naučili o tebi</h3><div class="gg">${[4, 5, 2, 3, 0, 1].map(cell).join('')}</div><p>Postotak obrana po dijelu gola. Crveno su mjesta koja će gađati sve češće.</p></div>`;
}
