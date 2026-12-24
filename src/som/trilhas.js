// As partituras. Cada mapa tem a música dele, e no meio de todas volta o mesmo refrão: o tema da Prilili, vestido com a escala e os instrumentos do lugar.
//
// COMO LER   | separa os compassos. Notas são graus da escala: 1 é a casa, 5 é a quinta...
//   ' sobe uma oitava   , desce uma oitava   # é a sensível (6# 7#)   b é meio tom abaixo   - segura a nota   . é silêncio
//   cada compasso pode ter 4, 8, 12 ou 16 pedaços: o tempo se divide igualmente
// acordes = um por compasso, também em graus. 5M é o quinto maior, que pede para voltar; N é o segundo abaixado, sombrio
// arco = o motor das cordas: r raiz, 3 terça, 5 quinta, 8 oitava, +1 (semitons acima da raiz)   harpa = que notas do acorde ela dedilha
// taiko, taikinho, caixa = X forte, x normal, . nada   voz = quem canta o tema: [calmo, na briga]   cor = quem enche o fundo na multidão
export const ESCALAS = {
  eolio: [0, 2, 3, 5, 7, 8, 10], dorico: [0, 2, 3, 5, 7, 9, 10], frigio: [0, 1, 3, 5, 7, 8, 10], areia: [0, 1, 4, 5, 7, 8, 10],
  jonio: [0, 2, 4, 5, 7, 9, 11], lidio: [0, 2, 4, 6, 7, 9, 11],
};
export const TEMA = { // o tema da Prilili
  notas: "1 - - 2 3 - 5 - | 6 - - 5 3 - 1 - | 5 - - 6 7 - 5 - | 4 - 3 - 2 - - - | 4 - - 5 6 - 1' - | 1' - - 7 1' - 3' - | 2' - - 1' 7# - 5 - | 5 - - - . 5 6# 7#",
  acordes: { eolio: '1 6 3 7 4 6 5M 5M', dorico: '1 4 3 7 4 1 5M 5M', jonio: '1 6 3 5 4 6 5M 5M', lidio: '1 6 3 7 2 6 5M 5M' },
};
export const PONTE = '1 1 6 6 4 4 5M 5M'; // a ponte: só tambor, motor e coro, para o refrão voltar maior

const t = (o) => ({ passos: 16, tom: 0, escala: 'eolio', refrao: o.escala || 'eolio', forma: ['A', 'R', 'P', 'R'], voz: ['flauta', 'trompa'], cor: 'coro', harpa: '0 2 4 5 7 5 4 2', caixa: '....x.......x...', taikinho: '..x...xx..x.x.xx', ...o });
export const TRILHAS = {
  menu: t({ bpm: 88, tom: 3, forma: ['A', 'R'], voz: ['flauta', 'flauta'], acordes: '6 7 1 1 6 7 3 5M', notas: "3 - - - 5 - - - | 4 - - - - - 2 - | 5 - - 3 1 - - - | - - - - . . . . | 3 - - - 6 - - - | 7 - - 6 4 - - - | 5 - - - - - 3 - | 2 - - - 7#, - - -", arco: '................', taiko: '................' }),
  // marcha de masmorra: trompas graves e o tambor em 3-3-2
  catacumba: t({ bpm: 116, tom: 5, acordes: '1 7 6 6 4 1 5M 5M', notas: "1 - - - 5, - 1 - | 2 - 3 - 2 - 1 - | 3 - - - 1 - 3 - | 4 - 3 - 1 - - - | 4 - - - 6 - 5 4 | 5 - 4 - 3 - 1 - | 2 - - 3 2 - 7#, - | 5, - - - - - . .", arco: 'r . r r 5 . r . r . r r 8 . 5 .', taiko: 'X..x..x.X..x..x.' }),
  // cantiga de pirata em 12 por 8, com a rabeca na frente
  praia: t({ bpm: 108, passos: 12, tom: -2, escala: 'dorico', acordes: '1 1 7 7 1 3 7 1', voz: ['flauta', 'arco'], notas: "5 - 4 3 - 1 3 - 4 5 - - | 5 - 6 5 - 3 1 - - . . . | 4 - 3 2 - 7, 2 - 3 4 - - | 4 - 5 4 - 2 7, - - . . . | 5 - 4 3 - 1 3 - 4 5 - 6 | 7 - 6 5 - 3 5 - 6 7 - - | 7 - 5 4 - 2 4 - 3 2 - - | 1 - - - - - . . . . . .", arco: 'r . 5 8 . 5 r . 5 8 . 5', taiko: 'X....xx..x..', taikinho: '..x..x.xx..x', caixa: '...x.....x..', harpa: '0 2 4 5 4 2' }),
  // floresta encantada: sininhos, flauta e segredo
  cogumelos: t({ bpm: 106, tom: 0, escala: 'dorico', acordes: '1 4 1 4 3 7 4 5M', voz: ['celesta', 'flauta'], notas: "1 . 3 . 5 . 3 . | 6 - 5 - 4 - - - | 1 . 3 . 5 . 7 . | 6 - - - 4 - 6 - | 5 - 7 - 5 - 3 - | 4 - 2 - 4 - - - | 6 - 5 4 6 - 1' - | 7# - - - 5 - . .", arco: 'r . . 5 . . 8 . . 5 . . r . 5 .', taiko: 'X.....x...X.x...', harpa: '0 4 2 5 4 7 5 9' }),
  // voo: cordas largas e trompas ao vento
  ceu: t({ bpm: 114, tom: 3, escala: 'lidio', acordes: '1 2 1 2 6 3 2 5M', voz: ['flauta', 'trompa'], notas: "1 - - - 5 - - - | 4 - - 3 2 - - - | 3 - - - 5 - 1' - | 7 - 6 - 4 - - - | 6 - - - 1' - 3' - | 2' - - 7 5 - - - | 6 - - 7 1' - 2' - | 2' - - - 7# - 5 -", arco: 'r . 5 . 8 . 5 . r . 5 . 8 . 5 8', taiko: 'X.....x.X..x....', harpa: '0 1 2 3 4 5 6 7' }),
  // bigorna e fogo: metais curtos e pesados
  fornalha: t({ bpm: 128, tom: -3, escala: 'frigio', refrao: 'eolio', acordes: '1 1 2 1 4 4 2 5M', voz: ['trompa', 'metais'], notas: "1 - 1 2 1 - 5, - | 1 - 1 3 2 - 1 - | 2 - 2 4 2 - 6, - | 1 - - - - - . . | 4 - 4 5 4 - 1 - | 6 - 5 - 4 - 3 - | 2 - 4 - 6 - 4 - | 5 - - - 7#, - 5, -", arco: 'r r . r +1 . r . r r . r 3 . +1 .', taiko: 'X.x.X..xX.x.X.xx', taikinho: '.x.x..x..x.x..x.', caixa: '....X.......X..x' }),
  // o fundo do mar: ondas de harpa e um coro que canta de longe
  mar: t({ bpm: 96, passos: 12, tom: -4, acordes: '1 6 3 7 4 1 6 5M', voz: ['coro', 'trompa'], notas: "5 - - 3 | 1 - - - | 5 - 7 5 | 4 - - 2 | 6 - - 4 | 5 - 3 1 | 3 - - 1 | 2 - - 7#,", arco: 'r . . 5 . . 8 . . 5 . .', taiko: 'X.....x..x..', taikinho: '....xx....xx', caixa: '.........x..', harpa: '0 2 4 5 7 9 7 5 4 2 1 2' }),
  // ruínas no deserto: escala de areia e tambor de mão
  ruinas: t({ bpm: 112, tom: -1, escala: 'areia', refrao: 'eolio', acordes: '1 1 2 2 1 7 2 1', voz: ['flauta', 'trompa'], notas: "1 - 2 3 2 - 1 - | 5 - 4 3 - - - - | 4 - 3 2 - - 4 - | 6 - 5 4 2 - - - | 3 - 4 5 - - 6 5 | 4 - 2 - 7, - 2 - | 4 - 2 - 6, - 2 - | 1 - - - - - . .", arco: 'r . r 5 . r +1 . r . r 5 . 8 5 .', taiko: 'X.x...X.x.X...x.', taikinho: 'x.xxx.x.x.xxx.xx' }),
  // guerra de doces: caixinha de música que resolveu brigar
  doces: t({ bpm: 124, tom: 3, escala: 'jonio', acordes: '1 4 1 5 6 4 2 5', voz: ['celesta', 'metais'], notas: "5 . 3 . 5 . 1' . | 6 . 4 . 6 - - . | 5 . 3 . 1 . 3 . | 2 . 3 . 2 - - . | 1' . 7 . 6 . 3 . | 4 . 5 . 6 - 1' - | 6 . 5 . 4 . 2 . | 5 - 6 7 5 - . .", arco: 'r . 5 . 3 . 5 . 8 . 5 . 3 . 5 .', taiko: 'X...x...X...x.x.', harpa: '0 4 5 4 2 5 4 7' }),
  // missa de meia-noite: órgão e coro
  cripta: t({ bpm: 118, tom: 2, acordes: '1 5M 1 5M 6 4 5M 1', voz: ['orgao', 'metais'], cor: 'orgao', notas: "1 - - - 7#, - 1 - | 2 - - - 5, - - - | 3 - - - 2 - 3 - | 5 - 4 - 2 - - - | 6 - - 5 3 - 1 - | 4 - - 3 1 - 6, - | 7#, - 1 - 2 - 7#, - | 1 - - - - - . .", arco: 'r . 3 . 5 . 3 . r . 3 . 5 8 5 3', taiko: 'X.......X..x..x.', harpa: '7 5 4 2 0 2 4 5' }),
  // o espaço: tudo grande, tudo longe
  espaco: t({ bpm: 126, tom: -2, acordes: '6 7 1 1 6 7 4 5M', voz: ['coro', 'metais'], notas: "3 - - - 1 - - - | 4 - - - 2 - 4 - | 5 - - - - - 3 - | 1 - - - . . 1 2 | 3 - - - 6 - - - | 7 - - - 4 - 7 - | 6 - 1' - 6 - 4 - | 5 - - - 7# - - -", arco: 'r 8 r 5 r 8 r 5 r 8 r 5 r 8 5 3', taiko: 'X..x..x.....X.x.', harpa: '0 5 2 7 4 9 5 7' }),
};
// chefão: o mesmo ataque em todo mapa, no tom, no compasso e com a cor do lugar. O riff dá um passo em falso de propósito
export const CHEFE = t({
  bpm: 142, forma: ['A', 'P', 'R', 'A', 'R'], voz: ['metais', 'metais'], acordes: '1 1 1 1 6 6 N 5M',
  notas: "1 - - 2b 1 - . . | 1 - - 2b 4 - 3 - | 1 - - 2b 1 - . . | 5 - 5b - 4 - 3 - | 6 - - - 5 - 3 - | 1' - - - 6 - - - | 2b' - - - 1' - 6 - | 7# - - - 5 - - -",
  arco: 'r r 8 r +1 r 8 r r r 8 r +6 +5 3 +1', taiko: 'X..x..X.X..x.xXx', taikinho: 'x.xx.xx.x.xx.xxx', caixa: '....X.......X.xx',
});
// venceu o chefão: três acordes para cima, o último de sol aberto
export const VITORIA = t({ bpm: 104, forma: ['A'], uma: true, voz: ['metais', 'metais'], refrao: 'eolio', acordes: '6 7 1M 1M', notas: "3 - - 3 3 - 1 - | 4 - - 4 4 - 5 - | 5 - - - 1' - - - | - - - - - - . .", arco: 'r . 5 . 8 . 5 . r . 5 . 8 . 5 .', taiko: 'X..x..x.X..x..x.', harpa: '0 1 2 3 4 5 6 7' });

export const trilhaDe = (humor, mapa) => {
  const m = TRILHAS[mapa] || TRILHAS.catacumba;
  if (humor === 'menu') return TRILHAS.menu;
  if (humor === 'vitoria') return { ...VITORIA, tom: m.tom };
  if (humor === 'chefe') return { ...CHEFE, tom: m.tom, cor: m.cor, voz: [m.voz[1] === 'arco' ? 'trompa' : m.voz[1], 'metais'], harpa: m.passos === 16 ? m.harpa : CHEFE.harpa };
  return m;
};
