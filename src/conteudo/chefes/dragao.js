import { aviso, sobra } from '../../regras/perigos.js';
import { zona } from '../../regras/zonas.js';
import { expor } from '../../regras/chefe.js';

const RAIAS = [-4, -2, 0, 2, 4], PUXA = 1.7, CADA = 0.42;
export default {
  id: 'dragao', nome: 'Dragão da Fornalha', titulo: 'A Última Chama',
  r: 3.4, tam: 1.79,
  ataques: ['garra', 'espiral', 'chuva', 'leque'],
  furia: 'parede', // ataque extra da última etapa
  // SOPRO: puxa o ar com a garganta à mostra e varre o corredor com fogo, deixando o chão ardendo
  unica: {
    nome: 'Sopro', dica: 'Atire enquanto ele puxa o ar. Depois, corra!',
    comecar(s, b, u) { b.abre = 9; u.l = s.x >= 0 ? 1 : -1; u.varre = 0; u.total = b.etapa >= 2 ? 2 : 1; expor(s, PUXA); s.fx.puxaAr(b); },
    mover(s, b, u, dt, dano) {
      if (u.t < PUXA) return false;
      const T = u.varre ? 1.35 : 1; // o segundo sopro volta pelo outro lado, com mais aviso
      if (!u.foi) { u.foi = true; for (let k = 0; k < 4; k++) { const x = RAIAS[k] * u.l; aviso(s, x, 0.95, dano * 1.7, T + k * CADA, () => { s.fx.labareda(x); zona(s, { x, z: 0, r: 0.75, dura: 0.9, d: dano * 0.5, tipo: 'fogo', fixa: true }); }); } }
      u.px = u.l * (-4 + Math.max(0, Math.min(3.4, (u.t - PUXA - T) / CADA)) * 2); u.sopra = u.t > PUXA + T - 0.25 && u.t < PUXA + T + 3.4 * CADA;
      if (u.t < PUXA + T + 3 * CADA + 1.1) return false;
      if (++u.varre >= u.total) { b.abre = 0; expor(s, 2.6); return true; }
      u.t = PUXA; u.foi = false; u.l *= -1; return false;
    },
  },
  // a escama cai e só sobra fogo: o corredor pega fogo em faixas o tempo todo
  forma2: {
    nome: 'O Sol que Caiu', titulo: 'Dragão em Carne Viva', dica: 'O chão pega fogo sozinho. Não pare quieta!', vida: 0.5,
    ataques: ['chuva', 'espiral', 'garra', 'dupla'], furia: 'leque',
    sempre(s, b, dt, dano) {
      if ((b.fogo = (b.fogo ?? 1.5) - dt) > 0) return; b.fogo = 2; const x = RAIAS[Math.floor(s.rng() * 5)]; if (!sobra(s, x, 0.95)) return;
      aviso(s, x, 0.95, dano * 1.2, 1.3, () => { s.fx.labareda(x); zona(s, { x, z: 0, r: 0.8, dura: 2.6, d: dano * 0.45, tipo: 'fogo', fixa: true }); });
    },
  },
  falas: {
    entra: 'EU QUEIMEI O SOL DE ONTEM.', furia: 'QUEIMA! QUEIMA TUDO!', dor: 'MEU FOGO!', volta: 'EU NÃO TENHO ESCAMA. EU TENHO CHAMA.', cai: 'A brasa... nunca... apaga...', mata: 'Cinza. Como os outros.',
    provoca: ['Sua sombra já está virando cinza.', 'Corra para onde quiser. Tudo é lenha.', 'Respira fundo. É a última vez que o ar é frio.', 'Reinos inteiros couberam na minha boca.'],
  },
  canto: ['Cinza cai, o dia morreu', 'Quem tinha casa já perdeu', 'Sopra a brasa, queima o chão', 'Cala o último coração'],
};
