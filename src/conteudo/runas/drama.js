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
  id: 'fermento', nome: 'Fermento', desc: 'Prilili cresce: vida máxima ×1,6, +0,5% da vida por segundo e +10% de velocidade.', soma: { mvida: 0.6, regen: 0.5, vel: 0.1, corpo: 0.08 },
  joia: { nome: 'Bolo Solado', desc: 'Cada vez que sua vida máxima dobra, seu dano ganha ×1,2.', soma: {} },
};
export const troco = {
  id: 'troco', nome: 'Troco', desc: 'Perdeu vida? Todo mundo por perto perde 4 vezes isso. +2 de armadura.', soma: { arm: 2 },
  joia: { nome: 'Fica com o Troco', desc: 'Alcança o dobro e devolve o dobro.', soma: {} },
  apanhar(s, d, r) {
    const R = r.joia ? 15 : 8, dano = d * 4 * r.n * (r.joia ? 2 : 1); s.fx.troco(s.x, R);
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
  id: 'casca', nome: 'Casca Grossa', desc: '+5 de armadura, e cada ponto de armadura vira +0,3 de dano.', peso: 10, soma: { arm: 5 },
  joia: { nome: 'Porco-Espinho', desc: 'Quem encosta em você estoura e leva os vizinhos junto, com a força de 10 tiros.', soma: { arm: 1 } },
};
export const surto = {
  id: 'surto', nome: 'Surto', desc: 'O especial carrega 15% mais rápido e, durante ele, a cadência ganha +100%.', soma: { ult: 0.15 },
  joia: { nome: 'Surto Coletivo', desc: 'O especial dura 60% mais.', soma: {} },
};
export const testada = {
  id: 'testada', nome: 'Testa de Ferro', desc: 'Vida máxima ×1,3. Quem encosta em você perde a sua vida máxima, e os vizinhos também.', soma: { mvida: 0.3 },
  joia: { nome: 'Cabeça de Touro', desc: 'Vida máxima ×1,5 e a cabeçada alcança o dobro.', soma: { mvida: 0.5 } },
};
export const CORPO = ['fermento', 'casca', 'troco', 'testada']; // as runas de aguentar: todo portão costuma trazer uma
