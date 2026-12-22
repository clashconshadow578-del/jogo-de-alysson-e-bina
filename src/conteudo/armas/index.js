// Para criar uma arma nova: faça um arquivo nesta pasta e coloque na lista. Só isso.
import pistola from './pistola.js';
import escopeta from './escopeta.js';
import bazuca from './bazuca.js';
import serras from './serras.js';
import drone from './drone.js';
import gelo from './gelo.js';
import raio from './raio.js';
import laser from './laser.js';
import bumerangue from './bumerangue.js';

export const ARMAS = Object.fromEntries(
  [pistola, escopeta, bazuca, serras, drone, gelo, raio, laser, bumerangue].map((a) => [a.id, a]),
);
// Cada arma tem uma evolução (campo evolui): pede este nível e o livro indicado em "com".
export const NIVEL_EVOLUIR = 7;
export const nomeArma = (w) => (w.evo ? ARMAS[w.id].evolui.nome : ARMAS[w.id].nome);
// quanto cada carta comum melhora a arma (a raridade multiplica)
export const GANHO_ARMA = { dano: 0.2, cad: 0.1, tam: 0.12, proj: 1, perf: 1 };
export const NOME_STAT = { dano: 'Dano', cad: 'Cadência', tam: 'Tamanho', proj: 'Projéteis', perf: 'Perfuração' };
