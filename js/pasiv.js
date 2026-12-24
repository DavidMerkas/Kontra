// Pasivna igra: napad ne može trajati vječno. Treći faul ili predug napad digne pasiv, pa slijedi šut ili izgubljena lopta.

const PAS_F = 3, // koliko faulova digne pasiv
  PAS_T = 22, // koliko sekundi igre smije trajati napad
  PAS_S = 6, // koliko ostaje za šut kad je pasiv dignut
  PAS_M = 3; // faul u pasivu: ostaje točno još jedan pokušaj
const PV = { f: 0, t: 0, on: false, left: 0 };
function pasReset() {
  PV.f = PV.t = PV.left = 0;
  PV.on = false;
}
const pasSub = () => (poss ? 'Moraju pucati, drži zid' : 'Pucaj ili gubiš loptu');
function pasOn() {
  PV.on = true;
  PV.left = PAS_S;
  buzz([30, 40, 30]);
}
// broji faul nad napadom; true = upravo je dignut pasiv
function pasFoul(t) {
  if (!inMatch() || SO || t !== poss) return false;
  PV.f++;
  if (PV.on) {
    PV.left = PAS_M;
    return false;
  }
  if (PV.f < PAS_F) return false;
  pasOn();
  return true;
}
function pasStep(dt) {
  if (!inMatch()) return;
  if (S || E || B.mode === 'shot') return pasReset();
  if (B.mode === 'free' || (B.mode === 'held' && B.by.gk)) return;
  if (!PV.on) {
    PV.t += dt * (HD && HD.t > 0.4 ? 1.8 : 1); // dok ga držiš, pasiv dolazi brže
    if (PV.t > PAS_T) {
      pasOn();
      whistle(0.2);
      shout('Pasiv!', poss ? '#f4f7ff' : '#a9b8e0', pasSub());
    }
    return;
  }
  PV.left -= dt;
  if (PV.left <= 0 && B.mode === 'held') pasLost();
}
function pasLost() {
  const v = B.by,
    t = v.t,
    n = field(1 - t).length ? near(field(1 - t), v) : gkOf(1 - t);
  whistle(0.5);
  shout('Pasivna igra!', t ? '#f4f7ff' : '#a9b8e0', t ? 'Tvoja lopta' : 'Lopta gostima');
  if (t) {
    add(n, 'st');
    cheer = Math.max(cheer, 0.8);
  }
  FT = null;
  give(n, 1.4);
  if (n.gk) return;
  stopT = 0.8;
  AUT = { p: n, x: n.x, z: n.z };
  after = () => give(n, 1.4);
}
let pasK = '';
function pasUi() {
  const e = $('pv'),
    show = !!(on && inMatch() && !SO && !dead && !PEN && view === 'side' && (PV.f || PV.on)),
    k = show ? [poss, PV.on ? 'x' + Math.max(0, Math.ceil(PV.left)) : PV.f].join() : '';
  if (PV.on && show) $('pb').style.transform = `scaleX(${cl(PV.left / PAS_S, 0, 1).toFixed(3)})`;
  if (k === pasK) return;
  pasK = k;
  e.hidden = !show;
  e.className = PV.on ? (poss ? 'on' : 'on me') : '';
  $('pn').textContent = PV.on ? 'Pasiv' : 'Do pasiva';
  $('pt').textContent = PV.on ? Math.max(0, Math.ceil(PV.left)) : '';
  e.querySelectorAll('i').forEach((d, i) => (d.className = i < PV.f ? 'f' : ''));
  if (PV.on && !poss && PV.left <= 3) blip();
}
