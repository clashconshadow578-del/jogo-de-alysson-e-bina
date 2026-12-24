// Galho da Atiradora: tiro, crítico e cadência. (Como cada galho é montado: ver index.js)
import { bala, B } from '../../regras/balas.js';
import { danoTiro } from '../../regras/arma.js';
import { livre, TAL_W } from '../../regras/armas.js';
import { cada, temAlvo, proximos, lugar } from '../../regras/magias.js';

export const atiradora = {
  nome: 'Atiradora', lema: 'Fala pouco. Atira muito.', cor: ['#ff4f6d', '#ffc27a'], icone: 'crit', tronco: ['dano', 'cad'], marco: { nome: 'Mão Firme', da: { dano: 0.12, crit: 0.02 } }, broto: 'dano',
  galhos: [
    { nome: 'Pontaria', p: ['crit', 'critD', 'tiro'],
      a: { nome: 'Olho Clínico', da: { crit: 0.05, critD: 0.2 } },
      b: { nome: 'Primeira Impressão', icone: 'foco', desc: 'O primeiro golpe em cada monstro bate 60% mais forte',
        acertar(s, i, dano, w) { if (s.ehp[i] < s.emax[i] * 0.999) return dano; if (w < 1) s.fx.talento('primeira', s.ex[i], s.ez[i]); return dano * 1.6; } },
      c: { nome: 'Sangue Frio', da: { critD: 0.5 } },
      chave: { nome: 'Tudo ou Nada', da: { critD: 1.5, tiro: -0.25 } } },
    { nome: 'Dedo', p: ['cad', 'tiro', 'cad'],
      a: { nome: 'Dedo Nervoso', icone: 'pressa', desc: 'Acertar sem parar esquenta o dedo: até 30% mais cadência. Errou, esfria',
        acertar(s, i, dano, w) { if (w < 1) s.pique = Math.min(1, (s.pique || 0) + 0.03); return dano; }, sempre(s, dt) { const era = s.pique || 0; s.pique = Math.max(0, era - dt * 0.12); if (era > 0.95 && cada(s, 'pique', dt, 1.2)) s.fx.talento('pique', s.x, 0); }, ritmo: (s) => 1 + 0.3 * (s.pique || 0) },
      b: { nome: 'Gatilho Mole', da: { cad: 0.18 } },
      c: { nome: 'Carambola', icone: 'eco', desc: 'Quem morre solta 2 balas, que vão no próximo com meio tiro de força',
        matar(s, x, z) { if (z > 0 || !livre(s, 0.05)) return; const l = proximos(s, 2, 12, x, z); for (let k = 0; k < 2; k++) { const i = l[k] ?? l[0]; if (i === undefined) return; const [a, b] = lugar(s, i), d = Math.hypot(a - x, b - z) || 1; bala(s, B.chumbo, x, z, (a - x) / d * 22, (b - z) / d * 22, 0.5 * danoTiro(s), 0.24, 0, 0.7, TAL_W + 128); } s.fx.talento('carambola', x, z); } },
      chave: { nome: 'Metralhadora Humana', da: { cad: 0.6, dano: -0.25 } } },
    { nome: 'Calibre', p: ['dano', 'tam', 'tiro'],
      a: { nome: 'Bala de Estimação', icone: 'balao', desc: 'A cada 12 tiros sai uma dourada, de 8 tiros de força, que atravessa tudo',
        tiro(s, pac) { if ((s.estima = (s.estima || 0) + pac) < 12) return; s.estima = s.estima >= 24 ? 0 : s.estima - 12; bala(s, B.coco, s.x, -0.8, 0, -20, 8 * danoTiro(s), 0.6 * s.S.tam, 12, 2, TAL_W); s.fx.talento('estimacao', s.x, -1); } },
      b: { nome: 'Chumbo Grosso', da: { tiro: 0.22, tam: 0.12 } },
      c: { nome: 'Fura-Bolo', da: { perf: 1, dano: 0.08 } },
      chave: { nome: 'Um Só Basta', da: { tiro: 0.9, cad: -0.3 } } },
  ],
  coroa: { nome: 'Dona do Gatilho', desc: 'A cada 12 segundos, por 4 segundos: dano em dobro e cadência 50% maior',
    sempre(s, dt) { if (s.gatilho > 0) { s.gatilho -= dt; return; } if (temAlvo(s) && cada(s, 'gatilho', dt, 12)) { s.gatilho = 4; s.fx.talento('gatilho', s.x, 0, 1); } }, forca: (s) => (s.gatilho > 0 ? 2 : 1), ritmo: (s) => (s.gatilho > 0 ? 1.5 : 1) },
};
