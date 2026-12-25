// O que o capanga mostra na luta: a mira no chão antes de investir, o rastro, a raiva subindo e a coroa de fogo de quem se levantou.
import { F } from './brilhos.js';
import { CAPANGA } from '../conteudo/atos.js';
import { capangaDe } from '../regras/diretor.js';

const { sin, cos, min, max } = Math;
export function desenharCapanga(L, s, t) {
  const c = s.cap, i = c ? capangaDe(s) : -1; if (i < 0 || c.modo === 'vem') return;
  const x = s.ex[i], y = s.ey[i], z = s.ez[i], e = s.eesc[i], r = s.er[i], bravo = min(1, max(0, (c.t - CAPANGA.paciencia) / 40)), dois = c.fase > 1;
  // mira: segue ela em amarelo; quando trava fica vermelha, e é por ali que ele passa
  if (c.modo === 'mira' || c.modo === 'investe') {
    const presa = c.modo === 'investe' || c.relogio <= CAPANGA.trava, X = c.modo === 'mira' && !presa ? s.x : c.alvoX, comp = 2 - z, larg = (r + 0.7) * 2, pisca = presa ? 0.75 + 0.25 * sin(t * 40) : 0.45;
    L.chao.poe(F.faixa, X, 0.08, z + comp / 2, comp, 0, larg / comp, pisca, 1, presa ? 0.12 : 0.75, 0.1);
    for (let k = 0; k < 5; k++) { const p = (t * (presa ? 2.6 : 1.4) + k / 5) % 1; L.chao.poe(F.onda, X, 0.1, z + p * comp, larg * 0.6, 3.1416, 1, sin(p * 3.14), 1, presa ? 0.3 : 0.85, 0.2); }
    if (presa) L.letras.poe('!', x, y + 2.5 * e, z, 2 + 0.3 * sin(t * 30), 1, 0.2, 0.15);
  }
  if (c.modo === 'investe') for (let k = 0; k < 8; k++) L.brilhos.poe(F.risco, x + (k - 3.5) * 0.35 * r, 0.4 + (k % 4) * 0.5 * e, z - 2.5 - (k % 3), 5, 0, 0.1, 0.8, 1, 0.55, 0.2);
  // aura: cresce com a raiva. Na segunda barra ele vem com uma coroa de fogo
  const n = 5 + Math.round(bravo * 9) + (dois ? 9 : 0);
  for (let k = 0; k < n; k++) { const p = (t * (0.5 + (k % 4) * 0.12) + k * 0.17) % 1, q = k * 2.4; L.brilhos.poe(dois ? F.chama : F.bola, x + sin(q) * r * 1.25, y + p * 2.1 * e, z + cos(q) * r * 0.8, (dois ? 0.9 : 0.6) * (1 - p) + 0.12, 0, 1, (1 - p) * 0.85, 1, dois ? 0.25 : 0.55 - bravo * 0.4, dois ? 0.5 : 0.12); }
  if (dois) for (let k = 0; k < 7; k++) { const q = t * 1.8 + k * 0.8976; L.brilhos.poe(F.chama, x + cos(q) * 0.62 * e, y + 1.95 * e + 0.08 * sin(t * 9 + k), z + sin(q) * 0.42 * e, 0.85, 0, 1, 1, 1, 0.3, 0.55); }
  L.chao.poe(F.circulo, x, 0.05, z, r * (dois ? 6.4 : 5), t * (dois ? 1.4 : 0.6), 1, 0.45 + 0.35 * bravo, 1, dois ? 0.2 : 0.5 - 0.3 * bravo, dois ? 0.5 : 0.12);
}
