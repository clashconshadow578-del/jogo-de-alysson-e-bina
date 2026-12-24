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
export const CAPANGA = { hp: (ato) => 0.8 + ato * 0.5, escala: 1.5, moedas: 12 }; // vida em cima da vida de elite e tamanho. O ato só acaba com ele no chão (ver regras/trombada.js)
