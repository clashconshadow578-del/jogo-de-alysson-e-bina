// Todos os monstros, juntos. Para criar um novo: escreva a função no arquivo do mapa dele e ponha a cabeça dele na lista do mesmo arquivo.
import { CATACUMBA, CABECA_CATACUMBA } from './catacumba.js';
import { PRAIA, CABECA_PRAIA } from './praia.js';
import { COGUMELOS, CABECA_COGUMELOS } from './cogumelos.js';
import { CEU, CABECA_CEU } from './ceu.js';
import { FORNALHA, CABECA_FORNALHA } from './fornalha.js';
import { MAR, CABECA_MAR } from './mar.js';
import { RUINAS, CABECA_RUINAS } from './ruinas.js';
import { DOCES, CABECA_DOCES } from './doces.js';
import { CRIPTA, CABECA_CRIPTA } from './cripta.js';
import { ESPACO, CABECA_ESPACO } from './espaco.js';
import { RAROS, CABECA_RAROS } from './raros.js';

export const MONSTROS = { ...CATACUMBA, ...PRAIA, ...COGUMELOS, ...CEU, ...FORNALHA, ...MAR, ...RUINAS, ...DOCES, ...CRIPTA, ...ESPACO, ...RAROS };
// onde fica a cabeça de cada um: altura, distância para a frente, raio. É onde os efeitos raros põem chapéu, chama, coroa...
export const CABECA = { ...CABECA_CATACUMBA, ...CABECA_PRAIA, ...CABECA_COGUMELOS, ...CABECA_CEU, ...CABECA_FORNALHA, ...CABECA_MAR, ...CABECA_RUINAS, ...CABECA_DOCES, ...CABECA_CRIPTA, ...CABECA_ESPACO, ...CABECA_RAROS };
