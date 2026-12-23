import { alvo, alvosDe } from '../../regras/alvos.js';
import { expor, falar, LUTA } from '../../regras/chefe.js';

export default {
  id: 'pudim', nome: 'Rei Pudim', titulo: 'O Guloso sem Fundo',
  r: 3.1, tam: 1.86,
  ataques: ['quicar', 'parede', 'garra', 'chamar'],
  furia: 'raios', // ataque extra da última etapa
  // BANQUETE: puxa doces para a boca e cada um que chega cura ele. Estoure todos e ele engasga
  unica: {
    nome: 'Banquete', dica: 'Estoure os doces antes que ele coma!',
    comecar(s, b, u) {
      b.abre = 7; u.comeu = 0; const xs = b.etapa >= 3 ? [-3.6, -1.8, 0, 1.8, 3.6] : [-3.3, -1.1, 1.1, 3.3];
      xs.forEach((x, k) => alvo(s, { g: 'doce', x, z: -2.5, w: 0.85, hp: 0.011, vx: -x * 0.09, vz: -2.3 - (k % 2) * 0.6, ate: b.z + b.r + 0.6, venceu: () => { u.comeu++; const teto = b.max * (b.etapa > 1 ? LUTA.piso[b.etapa - 2] : 1); b.hp = Math.min(teto, b.hp + b.max * 0.03); s.fx.comeu(b); } }));
      if (b.etapa >= 3) for (const x of [-2.6, 2.6]) alvo(s, { g: 'mini', x, z: b.z + b.r, w: 0.9, hp: 0.014, vz: 5.6, dano: s.S.vida * 0.18 });
    },
    mover(s, b, u) {
      if (alvosDe(s).some((p) => p.g === 'doce')) return false;
      b.abre = 0; if (!u.comeu) { expor(s, 3.6); falar(s, 'dor'); } return true;
    },
  },
  falas: {
    entra: 'FINALMENTE. A SOBREMESA.', furia: 'FOME! FOME! FOME!', dor: 'MEUS DOCES!', cai: 'Ainda... tinha... espaço...', mata: 'Hmmm. Crocante.',
    provoca: ['Eu era doce. Aí provei gente.', 'Você faz "crec" quando corre.', 'Tem mais gente aqui dentro. Quer conhecer?', 'Só uma mordidinha. Depois o resto.'],
  },
  canto: ['Mexe a calda, põe pra ferver', 'Tem visita para comer', 'Um pedaço pra mim, um pro rei', 'Do que sobrou eu não direi'],
};
