// Runas que temperam a bala: o que acontece com quem leva o tiro. As contas de fogo, catapora e eco ficam em regras/estados.js
import { ferir, CHEFE } from '../../regras/dano.js';
import { lugarDe, SEC } from '../../regras/estados.js';
import { golpe } from '../../regras/arma.js';

export const coquinho = {
  id: 'coquinho', nome: 'Bala de Coco', desc: 'Cada 4ª bala é um coco: +11 de dano e atravessa +2.', peso: 14, soma: { coco: 11 },
  joia: { nome: 'Coco da Bahia', desc: 'O coco vira um cocão gigante com o triplo da força.', soma: {} },
};
export const brasa = {
  id: 'brasa', nome: 'Pimenta no Cano', desc: 'O tiro põe fogo. Cada acerto aumenta a fogueira.', soma: {},
  joia: { nome: 'Virou Churrasco', desc: 'Se o fogo que falta já mata, o monstro cai na hora.', soma: {} },
  acertar(s, i, dano, r, f) { s.efogo[lugarDe(i)] += golpe(s, 2.4 * r.n) * f; },
};
export const catapora = {
  id: 'catapora', nome: 'Catapora', desc: 'O tiro passa catapora: coça, dói e pula para os vizinhos quando o monstro cai.', soma: {},
  joia: { nome: 'Epidemia', desc: 'Pula mais longe e cada coceira cura um tiquinho você.', soma: {} },
  acertar(s, i, dano, r, f) { s.epraga[lugarDe(i)] += golpe(s, 1.9 * r.n) * f; },
};
export const cutucao = {
  id: 'cutucao', nome: 'Cutucão', desc: 'O 4º acerto no mesmo monstro dói +16.', peso: 4, soma: {},
  joia: { nome: 'Dedo no Olho', desc: 'Agora é a cada 3 acertos, e dói o dobro.', soma: {} },
  acertar(s, i, dano, r, f) {
    const q = lugarDe(i), alvo = r.joia ? 3 : 4; if ((s.emarca[q] += f) < alvo) return;
    s.emarca[q] -= alvo; const x = i === CHEFE ? s.chefe.x : s.ex[i], z = i === CHEFE ? s.chefe.z + s.chefe.r : s.ez[i];
    s.fx.cutucao(x, z, r.joia); ferir(s, i, golpe(s, 16 * r.n * (r.joia ? 2 : 1)), r.idx + SEC, false);
  },
};
export const eco = {
  id: 'eco', nome: 'Eco', desc: 'Tudo que acerta dói de novo quase 1 segundo depois, com 25% da força.', soma: { eco: 0.25 },
  joia: { nome: 'Eco de Caverna', desc: 'O eco volta duas vezes mais rápido e mais forte.', soma: { eco: 0.2 } },
};
