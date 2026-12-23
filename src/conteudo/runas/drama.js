// Runas de drama: dão muito e cobram alguma coisa, ou dependem do que está acontecendo com a Prilili.
import { ferir, CHEFE } from '../../regras/dano.js';
import { SEC } from '../../regras/estados.js';
import { golpe } from '../../regras/arma.js';

export const chilique = {
  id: 'chilique', nome: 'Chilique', desc: 'Cadência ×1,35. Perde 20% da vida máxima.', soma: { mcad: 0.35, mvida: -0.2 },
  joia: { nome: 'Birra no Chão', desc: 'Com a vida cheia, a cadência ganha mais ×1,35.', soma: {} },
};
export const cotovelo = {
  id: 'cotovelo', nome: 'Dor de Cotovelo', desc: 'Dano ×1,25 e +1 de dano. Perde 20% da vida máxima.', soma: { mdano: 0.25, dano: 1, mvida: -0.2 },
  joia: { nome: 'Superei!', desc: 'Com a vida cheia, o dano ganha mais ×1,3.', soma: {} },
};
export const fermento = {
  id: 'fermento', nome: 'Fermento', desc: 'Prilili cresce: +30 de vida, +0,5 de vida por segundo e +10% de velocidade.', soma: { vida: 30, regen: 0.5, vel: 0.1, corpo: 0.08 },
  joia: { nome: 'Bolo Solado', desc: '+1 de dano para cada 30 de vida máxima.', soma: {} },
};
export const troco = {
  id: 'troco', nome: 'Troco', desc: 'Levou pancada? Devolve 6 vezes mais forte em todo mundo por perto. +1 de armadura.', soma: { arm: 1 },
  joia: { nome: 'Fica com o Troco', desc: 'Alcança o dobro e devolve o dobro.', soma: {} },
  apanhar(s, d, r) {
    const R = r.joia ? 15 : 8, dano = d * 6 * r.n * (r.joia ? 2 : 1) * s.S.dano; s.fx.troco(s.x, R);
    for (let i = 0, n = s.n; i < n; i++) if (s.ehp[i] > 0 && Math.hypot(s.ex[i] - s.x, s.ez[i]) < R) { s.ekz[i] -= 4; ferir(s, i, dano, r.idx + SEC, false); }
    if (s.chefe) ferir(s, CHEFE, dano, r.idx + SEC, false);
  },
};
export const sangue = {
  id: 'sangue', nome: 'Sangue nos Olhos', desc: 'Matar de perto dá +60% de cadência por 1,5 segundo. Acumula até 2 vezes.', soma: {},
  joia: { nome: 'Olho Vermelho', desc: 'Acumula mais 2 vezes e dura o dobro.', soma: {} },
  matar(s, x, z, r) {
    if (z < -9) return;
    s.raiva = Math.min(1 + r.n + (r.joia ? 2 : 0), s.raiva + 1); s.raivaT = r.joia ? 3 : 1.5; s.fx.raiva(s.raiva);
  },
};
export const casca = {
  id: 'casca', nome: 'Casca Grossa', desc: '+2 de armadura, e cada ponto de armadura vira +0,6 de dano.', peso: 10, soma: { arm: 2 },
  joia: { nome: 'Porco-Espinho', desc: 'Quem encosta em você estoura e leva os vizinhos junto, com a força de 10 tiros.', soma: { arm: 1 } },
};
export const surto = {
  id: 'surto', nome: 'Surto', desc: 'O especial carrega 15% mais rápido e, durante ele, a cadência ganha +100%.', soma: { ult: 0.15 },
  joia: { nome: 'Surto Coletivo', desc: 'O especial dura 60% mais.', soma: {} },
};
