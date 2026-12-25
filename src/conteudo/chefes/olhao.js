import { aviso } from '../../regras/perigos.js';
import { expor } from '../../regras/chefe.js';
import { apanhar } from '../../regras/dano.js';

const AVISA = 1.7, OLHA = 2.3, TREME = 1.4; // segundos avisando, segundos olhando, e a velocidade que ele já enxerga
export default {
  id: 'olhao', nome: 'Olhão do Vazio', titulo: 'Aquele que Nunca Pisca',
  r: 3.3, tam: 1.82,
  ataques: ['olhar', 'dupla', 'parede', 'chamar'],
  furia: 'raios', // ataque extra da última etapa
  // NÃO SE MEXA: avisa, arregala o olho e, enquanto olha, qualquer passo machuca. Depois cansa e fica exposto
  unica: {
    nome: 'Não se mexa', dica: 'Fique parada enquanto ele olha!', escuro: 1,
    comecar(s, b, u) { s.tn = 0; s.olhar = 1; b.abre = AVISA + OLHA; u.tick = 0; },
    mover(s, b, u, dt, dano) {
      if (u.t < AVISA) return false;
      if (u.t < AVISA + OLHA) {
        if (s.olhar !== 2) { s.olhar = 2; s.fx.olhando(b); } u.tick -= dt;
        if (Math.abs(s.vx) > TREME && u.tick <= 0 && u.t > AVISA + 0.25) { u.tick = 0.45; s.fx.viu(s.x); apanhar(s, dano * 1.5); }
        return false;
      }
      s.olhar = 0; expor(s, 3.2);
      if (b.etapa >= 3 && !u.foi) { u.foi = true; aviso(s, s.x, 1.2, dano * 1.6, 0.9); }
      return true;
    },
  },
  // a pálpebra rasga e aparecem os outros: dois olhos das paredes varrem duas faixas a cada instante
  forma2: {
    nome: 'Mil Olhos', titulo: 'Agora Ele Vê Tudo', dica: 'As paredes também olham. Saia das faixas acesas!', vida: 0.6,
    ataques: ['dupla', 'olhar', 'espiral', 'leque'], furia: 'raios',
    sempre(s, b, dt, dano) {
      if ((b.ronda = (b.ronda ?? 2) - dt) > 0 || b.seq || s.perigos.length) return; b.ronda = 2.6; const k = Math.floor(s.rng() * 5), q = (k + 1 + Math.floor(s.rng() * 4)) % 5;
      for (const i of [k, q]) aviso(s, (i - 2) * 2, 0.75, dano * 1.2, 1.15);
    },
  },
  falas: {
    entra: 'EU VI VOCÊ NASCER. VOU VER O RESTO.', furia: 'OLHE PARA MIM!', dor: 'MEU OLHO!', volta: 'UM OLHO ERA GENTILEZA.', cai: 'Eu... não... vejo... mais...', mata: 'Eu avisei. Eu vi.',
    provoca: ['Não adianta fechar os olhos. Eu não fecho os meus.', 'Já vi este fim mil vezes. Você perde.', 'Tem alguém atrás de você. Sou eu.', 'Cada estrela que apagou me olhou também.'],
  },
  canto: ['Não se mexe, não respira', 'Tem um olho que te mira', 'Fecha a porta, apaga a luz', 'Ele acha o que reluz'],
};
