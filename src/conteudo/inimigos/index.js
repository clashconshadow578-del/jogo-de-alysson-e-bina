// Para criar um inimigo novo: faça um arquivo nesta pasta, coloque no FIM da lista
// e crie o modelo dele em src/visual/modelos/inimigos.js.
//   vel = velocidade própria (soma com a da corrida)   desde = fase em que começa a aparecer
//   peso = chance de sair na horda                     mover/morrer/horda = comportamento especial
import esqueleto from './esqueleto.js';
import rato from './rato.js';
import ogro from './ogro.js';
import cultista from './cultista.js';
import slime from './slime.js';
import morcego from './morcego.js';

export const INIMIGOS = [esqueleto, rato, ogro, cultista, slime, morcego];
export const T = Object.fromEntries(INIMIGOS.map((d, i) => [d.id, i]));
export const ELITE = { hp: 11, dano: 2, escala: 1.8, moedas: 10, xp: 8 };
