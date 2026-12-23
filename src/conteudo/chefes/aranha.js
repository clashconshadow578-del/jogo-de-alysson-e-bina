import { aviso } from '../../regras/perigos.js';
import { alvo, alvosDe } from '../../regras/alvos.js';
import { inimigo, tropa } from '../../regras/hordas.js';
import { expor, falar } from '../../regras/chefe.js';

export default {
  id: 'aranha', nome: 'Dona Aranha', titulo: 'A Viúva que Tece Gente',
  r: 3.2, tam: 1.92,
  ataques: ['ferrao', 'bote', 'leque', 'chamar'],
  furia: 'espiral', // ataque extra da última etapa
  // NINHADA: sobe para o teto e deixa ovos. Estoure todos e ela despenca; o que sobrar, choca
  unica: {
    nome: 'Ninhada', dica: 'Estoure os ovos antes que choquem!', escuro: 0.7,
    comecar(s, b, u) {
      b.some = true; u.choco = 0; const xs = b.etapa >= 3 ? [-3.4, -1.15, 1.15, 3.4] : [-3, 0, 3];
      xs.forEach((x, k) => alvo(s, { g: 'ovo', x, z: -9 - (k % 2) * 2.5, w: 0.95, hp: 0.02, dura: 7.5, venceu: (p) => { u.choco++; s.fx.chocou(p.x, p.z); for (let i = 0; i < 4; i++) inimigo(s, tropa(s)[i % 2], p.x + (i - 1.5) * 0.7, p.z - 1 - i * 0.5, 0, 0); } }));
    },
    mover(s, b, u, dt, dano) {
      if (alvosDe(s).length) { if ((u.cd = (u.cd ?? 1.4) - dt) <= 0) { u.cd = 1.35; aviso(s, s.x, 0.7, dano * 1.2, 1); } return false; }
      b.some = false; if (b.y > 0.1) return false;
      s.fx.bote(b); if (!u.choco) { expor(s, 3.6); falar(s, 'dor'); } return true;
    },
  },
  falas: {
    entra: 'VOCÊ JÁ ESTÁ NA MINHA TEIA.', furia: 'CHEGA DE ESPERAR!', dor: 'MEUS FILHOS!', cai: 'Eles... vão... te achar...', mata: 'Bem quietinha. Assim.',
    provoca: ['Sinto cada passo seu no fio.', 'Meus filhos acordaram com fome.', 'Quanto mais se mexe, mais se enrola.', 'Vou guardar você para o inverno.'],
  },
  canto: ['Dorme, dorme, no meu fio', 'Já não sente medo ou frio', 'Oito patas vêm ninar', 'Quem não pode mais gritar'],
};
