import { aviso } from '../../regras/perigos.js';
import { expor, falar } from '../../regras/chefe.js';

const RAIAS = [-4, -2, 0, 2, 4], AVISO = 1.6;
export default {
  id: 'trovoada', nome: 'Mãe Trovoada', titulo: 'A Fome do Céu',
  r: 3.2, tam: 1.77,
  ataques: ['raios', 'leque', 'garra', 'espiral'],
  furia: 'dupla', // ataque extra da última etapa
  // VENTANIA: o vento empurra para um lado e os raios caem em tudo, menos numa faixa que fica do outro
  unica: {
    nome: 'Ventania', dica: 'Corra contra o vento até a faixa livre!',
    comecar(s, b, u) { s.vento = s.x >= 0 ? 1 : -1; u.n = b.etapa >= 3 ? 4 : 3; u.cd = 0.7; b.abre = 1.5; },
    mover(s, b, u, dt, dano) {
      if ((u.cd -= dt) > 0) return false;
      if (u.n-- <= 0) { s.vento = 0; expor(s, 3.4); falar(s, 'dor'); return true; }
      // a faixa livre fica contra o vento, mas sempre dá tempo de chegar
      const passo = 15 * 0.42 * s.A.vel, da = (x) => Math.abs(x - s.x) / passo + 0.4 < AVISO, contra = RAIAS.filter((x) => (x - s.x) * s.vento < -1 && da(x)), l = contra.length ? contra : RAIAS.filter(da), livre = l[Math.floor(s.rng() * l.length)] ?? RAIAS.reduce((a, x) => (Math.abs(x - s.x) < Math.abs(a - s.x) ? x : a));
      for (const x of RAIAS) if (x !== livre) aviso(s, x, 0.72, dano * 1.7, AVISO);
      b.ergue = AVISO - 0.2; if (s.rng() < 0.4) s.vento *= -1; u.cd = AVISO + 0.25; return false;
    },
  },
  falas: {
    entra: 'O CÉU ESTÁ COM FOME.', furia: 'QUE CAIA TUDO!', dor: 'MEU FÔLEGO!', cai: 'Depois de mim... só silêncio...', mata: 'Um clarão. E mais nada.',
    provoca: ['Conte até três. Três não chega.', 'Eu ouvi você respirar lá de baixo.', 'Cada raio tem um nome. Achei o seu.', 'Não existe teto contra mim.'],
  },
  canto: ['Um trovão para chamar', 'Dois clarões para te achar', 'Três batidas no portão', 'Quatro palmos pelo chão'],
};
