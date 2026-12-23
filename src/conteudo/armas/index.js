// Todas as armas com que a Prilili pode começar. Nas três famílias os campos são iguais (ver estrelas.js).
//   grátis: pistolinha   estrelas.js: loja de estrelas, na tela Rebirth   trofeus.js: chance pequena quando o chefão cai
// Para criar outra: coloque aqui, desenhe em visual/modelos/armas.js e dê cara ao tiro e à skill em visual/armas.js.
import { ESTRELAS } from './estrelas.js';
import { TROFEUS } from './trofeus.js';

const pistolinha = { nome: 'Pistolinha', desc: 'A de sempre. Simples e de confiança.', dano: 1, cad: 1, skill: null };
export const ARMAS = { pistolinha, ...ESTRELAS, ...TROFEUS };
for (const id in ARMAS) ARMAS[id].id = id;
export const ARMA_DE = Object.fromEntries(Object.values(TROFEUS).map((a) => [a.de, a.id])); // quem dropa o quê

export const NIVEL = { dano: 0.12, skill: 0.15, max: 5, cresce: 1.7 }; // cada nível: +12% de dano e +15% na skill. max e cresce valem só para as de estrela
export const danoDaArma = (id, nv) => ARMAS[id].dano * (1 + NIVEL.dano * (nv - 1));
export const forcaDaSkill = (nv) => 1 + NIVEL.skill * (nv - 1);
export const precoDaArma = (id, nv) => Math.round(ARMAS[id].preco * NIVEL.cresce ** nv); // nv = o que você já tem

// chance de cair quando o dono morre. Cada vez que não cai, a próxima fica mais fácil
export const QUEDA = { chance: 0.02, azar: 0.005, sorte: 0.4, teto: 0.25 };
export const chanceDaArma = (azar = 0, sorte = 0) => Math.min(QUEDA.teto, (QUEDA.chance + QUEDA.azar * azar) * (1 + QUEDA.sorte * Math.min(1, sorte)));
