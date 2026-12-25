# Kontra

**[Igraj odmah](https://davidmerkas.github.io/Kontra/)**

Rukometna igra za mobitel i računalo: 4 na 4 s golmanima, protiv botova. Trči, varaj, dodaj pivotu, pucaj i brani.

![Napad u igri Kontra](slike/napad.jpg)

| Golman | Usporena snimka |
| --- | --- |
| ![Pogled iza golmana](slike/golman.jpg) | ![Usporena snimka gola](slike/snimka.jpg) |

## Kontrole

Pravilo za boje: **bijelo** si ti, **zeleno** znači sad, **crveno** je opasnost.

| | Mobitel | Računalo |
| --- | --- | --- |
| Trčanje | lijeva gljivica | WASD ili strelice |
| Dodavanje | Pas ili tap na suigrača | E |
| Varka | Varka kad pozeleni | R |
| Akcija nakon faula | tap na karticu | 1, 2, 3 |
| Šut s poda | kratko Šut | kratak klik |
| Skok šut | drži Šut, pa tap u kut gola | drži klik, pa klik u kut |
| Obrana (faul, presijecanje) | Kontakt | klik |
| Golman | gljivica vodi ruke, dolje u stranu ili trzaj = noga, Izađi | miš |

Tutorial u igri prolazi sve to korak po korak.

## Instalacija na mobitel

Otvori igru u pregledniku, pa u njegovom izborniku odaberi dodavanje na početni zaslon. Igra se tad otvara preko cijelog ekrana i radi bez interneta.

## Pokretanje na računalu

Otvori `index.html` u pregledniku. Nema instalacije ni builda.

## Gdje je što

| Datoteka | Sadržaj |
| --- | --- |
| `js/teren.js` | dvorana, teren, gol, publika |
| `js/likovi.js` | igrači, dresovi, pokreti |
| `js/stanje.js` | **težine** i stanje igre |
| `js/kretanje.js` | trčanje i sudari |
| `js/potezi.js` | varka, kontakt, prekršaji |
| `js/botovi.js` | odluke botova i pivot |
| `js/akcije.js` | zaustavljanje, slaganje ekipa, križanje, blok pivota, krilo |
| `js/pokreti.js` | snimljeni pokreti (točke zglobova) |
| `js/centar.js` | golmanovo bacanje, kontra, početak nakon gola |
| `js/strijelac.js` | protivnički strijelci koji uče gdje te probijaju |
| `js/pasiv.js` | pasivna igra |
| `js/sut.js` | tvoj šut |
| `js/golmani.js` | oba golmana |
| `js/lopta.js` | **fizika lopte**, stative, aut, obrane i golovi |
| `js/mreza.js` | mreža gola koja se njiše |
| `js/utakmica.js` | sat, sedmerci, statistika |
| `js/tutorial.js` | tutorial i vježbanje |
| `js/kamera.js` | kamera i usporena snimka |
| `js/korak.js` | glavna petlja |
| `js/kontrole.js` | dodir, tipkovnica, izbornik |
| `js/verzija.js` | broj verzije i popis novosti |
| `js/zvuk.js` | zvukovi iz koda |
| `js/aplikacija.js`, `sw.js` | početni zaslon i rad bez interneta |

Datoteke se učitavaju redom iz `index.html` i dijele iste varijable, pa im redoslijed ne treba mijenjati.

## Tuđi dijelovi

- [three.js](https://threejs.org) r128, MIT licenca (`vendor/three-LICENSE.txt`)
- Font Sofia Sans Condensed, SIL Open Font License (`fonts/LICENSE.txt`)

Ekipe, igrači i sponzori su izmišljeni.
