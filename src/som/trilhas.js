// A música de cada mapa. Números são notas (semitons a partir do lá grave), ponto é silêncio, 16 tempos por compasso.
//   tom = sobe ou desce tudo   acordes = quanto cada um dos 4 compassos anda   onda = timbre do baixo e do sino
//   bumbo e caixa = x toca, traço não toca
const n = (txt) => txt.split(' ').map((v) => (v === '.' ? undefined : +v));
const RETO = 'x---x---x---x---', CAIXA = '----x-------x---';
const t = (o) => ({ tom: 0, acordes: [0, 0, 0, -2], onda: ['sawtooth', 'square'], bumbo: RETO, caixa: CAIXA, ...o, baixo: n(o.baixo), sino: n(o.sino), arpejo: n(o.arpejo || '36 39 43 48 51 48 43 39') });

export const TRILHAS = {
  menu: t({ bpm: 84, onda: ['sawtooth', 'triangle'], baixo: '0 . . . 0 . . . 8 . . . 7 . . .', sino: '24 . 27 . 31 . 27 . 32 . 27 . 31 . 26 .' }),
  catacumba: t({ bpm: 126, baixo: '0 . 0 12 . 0 3 . 8 . 8 20 . 7 10 7', sino: '36 . . 39 . . 43 . 44 . . 43 . 38 . .' }),
  praia: t({ bpm: 118, tom: 3, acordes: [0, 0, 5, 7], onda: ['triangle', 'triangle'], bumbo: 'x--x--x-x--x--x-', caixa: '--x---x---x---x-', baixo: '0 . . 7 . . 12 . 0 . . 7 . 7 12 .', sino: '36 . 40 . 43 . 45 43 . 40 . 38 40 . 36 . 38 . 40 . 43 . 40 38 . 36 . 33 36 . . .', arpejo: '36 40 43 48 45 43 40 38' }),
  cogumelos: t({ bpm: 112, tom: -2, acordes: [0, 0, 5, 0], onda: ['sawtooth', 'sine'], bumbo: 'x-----x---x-----', baixo: '0 . 7 . . 10 . 7 0 . 7 . 3 . 5 .', sino: '36 . . 41 . 39 . . 46 . . 43 . . 41 . 45 . . 43 . 41 . . 39 . . 41 . . 34 .', arpejo: '36 41 43 46 48 46 43 41' }),
  ceu: t({ bpm: 120, tom: 5, acordes: [0, 2, 0, -3], onda: ['triangle', 'triangle'], bumbo: 'x-------x-------', caixa: '----x-------x--x', baixo: '0 . . . 7 . . . 12 . . . 7 . . .', sino: '36 . 43 . 48 . 47 . 43 . 42 . 43 . 40 .', arpejo: '36 40 43 47 48 47 43 40' }),
  fornalha: t({ bpm: 136, tom: -2, acordes: [0, 0, 1, 0], bumbo: 'x-x-x---x-x-x---', baixo: '0 0 . 0 1 . 0 . 0 0 . 0 4 . 1 .', sino: '36 . 37 . 40 . . 37 36 . 43 . 41 . 40 .', arpejo: '36 37 40 43 48 43 40 37' }),
  mar: t({ bpm: 104, tom: -4, acordes: [0, -4, 3, -2], onda: ['sine', 'sine'], bumbo: 'x---------x-----', caixa: '--------x-------', baixo: '12 . . . . . 19 . 22 . . . . . 19 .', sino: '38 . 43 . 46 . 50 . 48 . 46 . 43 . 38 .', arpejo: '36 43 46 50 55 50 46 43' }),
  ruinas: t({ bpm: 118, tom: -3, acordes: [0, 0, -2, -2], bumbo: 'x-x-----x-x---x-', baixo: '0 . 0 . . . 3 . 0 . 0 . 6 . 5 .', sino: '36 . . 36 . . 39 . 42 . . 41 . . 39 .', arpejo: '36 39 42 48 51 48 42 39' }),
  doces: t({ bpm: 132, tom: -2, acordes: [0, 0, 5, 7], onda: ['triangle', 'triangle'], baixo: '0 . 7 . 4 . 7 . 5 . 9 . 7 . 11 .', sino: '48 52 . 55 . 52 48 . 50 53 . 57 . 53 50 . 48 52 . 55 60 . 55 . 53 . 50 . 48 . . .', arpejo: '48 52 55 60 57 55 52 50' }),
  cripta: t({ bpm: 124, tom: 2, acordes: [0, 0, 5, -1], onda: ['sawtooth', 'sine'], baixo: '0 . . 0 . . 8 . 7 . . 7 . . 11 .', sino: '48 . . 47 . . 44 . 43 . . 44 . . 47 .', arpejo: '36 39 43 47 48 47 43 39' }),
  espaco: t({ bpm: 132, tom: 1, acordes: [0, -4, 3, -2], baixo: '0 0 12 0 0 12 0 0 12 0 0 12 0 12 10 12', sino: '36 . 43 . 48 . 46 . 43 . 41 . 43 . 39 .', arpejo: '36 43 48 51 55 51 48 43' }),
};
// chefão: o mesmo ataque em todo mapa, no tom e com o sino do mapa
export const CHEFE = t({ bpm: 152, acordes: [0, 0, 0, -2], bumbo: 'x---x-x-x---x-x-', baixo: '0 0 12 0 1 0 12 0 6 6 18 6 5 5 3 1', sino: '36 37 . 36 . 43 . 42 36 37 . 36 . 48 . 47', arpejo: '36 37 42 48 49 48 42 37' });
export const trilhaDe = (humor, mapa) => (humor === 'menu' ? TRILHAS.menu : humor === 'chefe' ? { ...CHEFE, tom: (TRILHAS[mapa] || TRILHAS.catacumba).tom, onda: ['sawtooth', (TRILHAS[mapa] || TRILHAS.catacumba).onda[1]] } : TRILHAS[mapa] || TRILHAS.catacumba);
