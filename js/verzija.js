// Verzija igre. Kod svake izmjene dodaj novi redak na vrh, a izbornik ga sam prikaže.

const VERZIJE = [
  [
    '1.13',
    '25. 12. 2026.',
    'Dva šuta: kratko stisni za brzi šut s poda, drži za skok šut. I protivnici nekad pucaju s poda',
  ],
  [
    '1.12',
    '24. 12. 2026.',
    'Ti biraš kome golman baca, pa možeš u kontru. Nakon gola nema više stvaranja na sredini: golman baci loptu na centar, a tko se ne vrati na vrijeme ostane iza',
  ],
  [
    '1.11',
    '24. 12. 2026.',
    'Obrana rukama: stani ispred napadača i prati ga, a igrač ga drži i gura natrag. Kontakt radi tek kad ga držiš. Botovi brže vide rupu i krilo',
  ],
  [
    '1.10',
    '24. 12. 2026.',
    'Napadači stvarno napadaju: traže rupu, idu jedan na jedan i varaju, a kad privuku dvojicu, dodaju slobodnom. Obrana se više ne brani sama',
  ],
  ['1.9.1', '24. 12. 2026.', 'Vrat i glava prate tijelo, a ruke se u varci više ne križaju'],
  [
    '1.9',
    '24. 12. 2026.',
    'Varka iz pravog videa, i protivnici je sad rade. Novo kretanje: okret ramena i kukova, naginjanje u zavoju, zamah iz trupa',
  ],
  [
    '1.8',
    '24. 12. 2026.',
    'Strijelci uče: pamte gdje te probijaju i gađaju tvoja slaba mjesta, a u Statistici vidiš koja su. Tri prava vanjska umjesto dvojice koji stoje u kutu',
  ],
  [
    '1.7',
    '24. 12. 2026.',
    'Oba golmana imaju iste pokrete: noga, skok i hvatanje. Noga ide čim povučeš dolje u stranu, a zeleni krug uvijek znači obranu',
  ],
  [
    '1.6',
    '23. 12. 2026.',
    'Kontakt je uvijek faul, lopta se uzima samo presijecanjem dodavanja. Nova pasivna igra: nakon trećeg faula ili predugog napada mora se pucati',
  ],
  ['1.5.3', '23. 12. 2026.', 'Akcije bez crte na podu: suigrač krene sam i digne ruku kad je slobodan'],
  ['1.5.2', '23. 12. 2026.', 'Jasnije akcije: na kartici piše što radiš, a Pas pozeleni kad treba dodati'],
  ['1.5.1', '23. 12. 2026.', 'Nakon faula blizu gola uvijek se vraćaš iza isprekidane crte pred složenu obranu'],
  [
    '1.5',
    '23. 12. 2026.',
    'Branič te stvarno zaustavi, ekipe se slože i biraš akciju. Obrana si pomaže, prevareni pada, strijelci slave',
  ],
  ['1.4.1', '23. 12. 2026.', 'Lob se s crte može obraniti: golman skoči, a igra te upozori'],
  [
    '1.4',
    '23. 12. 2026.',
    'Novo sučelje: poruke ne zaklanjaju igru, jedno pravilo za boje, strelice iznad igrača, mirnija kamera na golu, ikone na gumbima',
  ],
  ['1.3', '23. 12. 2026.', 'Sedmerac samo za srušeni zicer, protivnici sad rade faulove, nema bloka na sedmercu'],
  ['1.2', '23. 12. 2026.', 'Verzija u izborniku i popis novosti'],
  ['1.1', '23. 12. 2026.', 'Prava fizika lopte i mreže, aut, golmanova noga, botovi više ne pucaju s gola na gol'],
  ['1.0', '23. 12. 2026.', 'Prva verzija na GitHubu: pivot, varka, težine, usporene snimke, statistika'],
];
$('ver').textContent = 'Verzija ' + VERZIJE[0][0];
$('vl').innerHTML = VERZIJE.map(([v, d, t]) => `<div><b>${v}<span>${d}</span></b>${t}</div>`).join('');
