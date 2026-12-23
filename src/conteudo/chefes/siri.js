import { aviso } from '../../regras/perigos.js';
import { alvo } from '../../regras/alvos.js';
import { expor, falar, danoPesado, LIM } from '../../regras/chefe.js';

export default {
  id: 'siri', nome: 'Siri Brabo', titulo: 'O Carniceiro da Maré',
  r: 3.4, tam: 1.86,
  ataques: ['mare', 'leque', 'garra', 'chamar'],
  furia: 'ferrao', // ataque extra da última etapa
  // PINÇA: finca uma pinça no corredor e toma metade dele. Quebre a tiro para abrir caminho e derrubar o siri
  unica: {
    nome: 'Pinça', dica: 'Quebre a pinça para abrir o caminho!',
    comecar(s, b, u) { u.l = s.x >= 0 ? 1 : -1; b.ergue = 1.1; aviso(s, u.l * 2.75, 2.2, danoPesado(s), 1.25, () => { if (s.chefe !== b || b.uni !== u) return; u.p = fincar(s, b, u); }); },
    mover(s, b, u, dt, dano) {
      if (u.t < 1.3) return false;
      if (!u.p || u.p.fora) { s.limE = -LIM; s.limD = LIM; if (u.p?.hp <= 0) { expor(s, 3.4); falar(s, 'dor'); } return true; }
      if ((u.cd = (u.cd ?? 1) - dt) <= 0) { u.cd = b.etapa >= 3 ? 0.95 : 1.25; aviso(s, s.x, 0.8, dano * 1.4, 1); }
      return false;
    },
  },
  falas: {
    entra: 'A MARÉ TROUXE COMIDA.', furia: 'VOU TE PARTIR!', dor: 'MINHA PINÇA!', cai: 'O mar... cobra... de volta...', mata: 'A maré leva o que sobrou.',
    provoca: ['Já parti navio. Você eu parto em duas.', 'Essa areia toda é osso moído.', 'Sinta a água subindo.', 'Ninguém escuta grito debaixo da água.'],
  },
  canto: ['Vem a onda, leva o pé', 'Vem a noite com a maré', 'Quem na praia adormeceu', 'Foi o mar que recebeu'],
};
function fincar(s, b, u) { if (u.l > 0) s.limD = -0.05; else s.limE = 0.05; return alvo(s, { g: 'pinca', x: u.l * 2.45, z: -4.5, w: 2.75, hp: 0.05, dura: 8.5 }); }
