// Cada mapa se joga em 5 atos. Os quatro primeiros terminam num capanga (um elite enorme); o último, no chefão.
//   bichos = quantos tipos de monstro do mapa já aparecem (na ordem de fases.js)   elite = passa um elite com relíquia no meio   bau = o capanga deixa um baú (senão, uma chuva de moedas)   loja = a lojinha abre quando o ato acaba
//   Os nomes ficam em fases.js, e a luz de cada ato (dia, tarde, noite...) fica em visual/temas.js
export const ATOS = [
  { bichos: 1 },
  { bichos: 2, bau: true },
  { bichos: 3, elite: true, loja: true },
  { bichos: 3, bau: true },
  { bichos: 3, chefe: true, loja: true },
];
// O capanga. O ato só acaba com ele no chão. Como ele luta: regras/capanga.js
export const CAPANGA = {
  hp: (ato) => 10 * (0.8 + ato * 0.5), escala: 1.5, moedas: 12, // vida em cima da vida de elite, tamanho e prêmio
  dano: 0.08, // cada golpe tira pelo menos essa parte da vida máxima dela, em qualquer mapa (a armadura desconta)
  casa: -15, luta: 8, mira: 0.75, trava: 0.5, investe: 20, // onde finca o pé, segundos atacando, segundos seguindo ela com a mira, segundos de mira travada, velocidade da investida
  couro: 16, // segundos (ver regras/couro.js)
  tonto: 1.5, tombo: 0.03, // quanto a mais ele leva de dano enquanto está tonto, e que parte da vida perde quando erra
  golpes: [['ferrao', 'chamar'], ['leque', 'pancada', 'ferrao'], ['chuva', 'parede', 'chamar'], ['raios', 'espiral', 'mare', 'chamar']], // por ato (ver chefes/ataques.js)
  extras: ['tentaculos', 'quicar', 'dupla', 'olhar', 'garra', 'espiral', 'raios'], // do mapa 2 em diante, um a mais
  duas: (f, ato) => ato === 4 || (ato === 2 && f >= 3), // quem se levanta de novo
  paciencia: 60, // segundos até ele cansar de brincar: daí em diante cada golpe dói mais
  segunda: 0.6, furia: 1.35, levanta: 1.6, // vida da segunda barra (parte da primeira), pressa, e segundos se levantando sem levar dano
};
