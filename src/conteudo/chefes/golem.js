import { alvo, alvosDe } from '../../regras/alvos.js';
import { expor, falar, danoPesado } from '../../regras/chefe.js';
import { clamp } from '../../regras/util.js';

export default {
  id: 'golem', nome: 'Golem Soterrado', titulo: 'A Montanha que Levantou',
  r: 3.3, tam: 1.82,
  ataques: ['garra', 'pancada', 'bote', 'chuva'],
  furia: 'parede', // ataque extra da última etapa
  // AVALANCHE: fecha a armadura e rola pedregulhos. Quebre um a tiro: o estouro racha a armadura e mostra o coração
  unica: {
    nome: 'Avalanche', dica: 'Quebre um pedregulho: o estouro racha a armadura!',
    comecar(s, b, u) { b.casca = true; u.n = 2 + b.etapa; u.cd = 0.5; s.fx.blindou(b); },
    mover(s, b, u, dt) {
      if (u.n > 0 && (u.cd -= dt) <= 0) {
        u.cd = b.etapa >= 3 ? 1.15 : 1.4; u.n--; b.ergue = 0.6;
        alvo(s, { g: 'pedregulho', x: clamp(s.x, -3.4, 3.4), z: b.z + b.r, w: 1.3, hp: 0.024, vz: 8.6, dano: danoPesado(s), quebrou: (p) => { s.fx.explosao(p.x, p.z, 2.4); if (!b.casca || s.chefe !== b) return; b.casca = false; u.rachou = true; s.fx.rachou(b); expor(s, 4.2); falar(s, 'dor'); } });
      }
      if (u.n > 0 || alvosDe(s).length) return false;
      b.casca = false; return true;
    },
  },
  falas: {
    entra: 'EU ERA UMA MONTANHA. ME ACORDARAM.', furia: 'TUDO DESABA!', dor: 'MEU CORAÇÃO!', cai: 'Volto... a ser... chão...', mata: 'Poeira.',
    provoca: ['Suas mãos. Pequenas. Quebram fácil.', 'Enterrei uma cidade dormindo.', 'Você vai ser o meu alicerce.', 'Sinta o chão. Ele é meu.'],
  },
  canto: ['Pedra em cima, pedra ao lado', 'Todo reino foi enterrado', 'Bate o punho, racha o chão', 'Pedra fria no coração'],
};
