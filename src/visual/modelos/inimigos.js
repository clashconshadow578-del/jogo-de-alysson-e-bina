// Monta a malha de cada monstro. O desenho deles mora em monstros/, um arquivo por mapa.
import { Modelo, comDetalhe } from '../construtor.js';
import { MONSTROS } from './monstros/index.js';

// MODELOS_INIMIGOS[id](k): k = quanto detalhe (1 = tudo, 0.35 = versão de quem está longe)
export const MODELOS_INIMIGOS = Object.fromEntries(Object.entries(MONSTROS).map(([id, fn]) => [id, (k = 1) => comDetalhe(k, () => { const m = new Modelo(); fn(m); return m.geo(); })]));
