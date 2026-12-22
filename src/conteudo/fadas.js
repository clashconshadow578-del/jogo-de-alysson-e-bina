// Fadinhas: cabem 10 em campo. As que chegam a mais viram carga e, quando a carga enche,
// todas se fundem e sobem de nível. n = quantas fusões já aconteceram na partida.
export const MAX_FADAS = 10;
export const PRECO_FUSAO = (n) => 5 + 5 * Math.floor(n / 2);        // 5, 5, 10, 10, 15, 15... nunca para
export const FORCA_FUSAO = (n) => 1 + 0.5 * n + 0.125 * n * n;      // multiplica o dano de cada fadinha
export const ESCUDO_FADA = (n) => 14 * (1 + 0.35 * n);              // quanto de pancada uma fadinha segura por você
