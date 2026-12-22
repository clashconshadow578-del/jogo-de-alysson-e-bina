// Ataques dos chefões. Regra de ouro: todo ataque deixa um lugar seguro para fugir.
// Cada função devolve quantos segundos esperar até o próximo ataque.
// emSerie(b, vezes, intervalo, fn) repete um golpe várias vezes.
import { PISTA } from '../fases.js';
import { tiro } from '../../regras/tiros.js';
import { inimigo } from '../../regras/hordas.js';
import { T } from '../inimigos/index.js';
import { clamp } from '../../regras/util.js';

const emSerie = (b, n, cada, fn) => { b.seq = { n, cada, t: 0, fn }; };
const aviso = (s, x, w, d, t) => s.perigos.push({ x, w, d, t, T: t });

export const ATAQUES = {
  // fileira de magia com um buraco
  parede(s, b, dano, frente) {
    emSerie(b, b.furia ? 3 : 2, 1.35, () => {
      const buraco = (s.rng() * 2 - 1) * (PISTA - 1.6);
      for (let x = -PISTA + 0.3; x <= PISTA; x += 0.75) if (Math.abs(x - buraco) > 1.45) tiro(s, x, frente, 0, 9, dano, 0.32);
    });
    return 1.8;
  },
  leque(s, b, dano, frente) {
    emSerie(b, b.furia ? 4 : 3, 0.6, (k) => {
      for (let i = -3; i <= 3; i++) { const a = i * 0.2 + (k % 2) * 0.1; tiro(s, b.x, frente, Math.sin(a) * 9.5, Math.cos(a) * 9.5, dano, 0.32); }
    });
    return 1.7;
  },
  espiral(s, b, dano, frente) {
    emSerie(b, 26, 0.09, (k) => { const a = Math.sin(k * 0.42) * 0.75; tiro(s, b.x, frente, Math.sin(a) * 8.5, Math.cos(a) * 8.5, dano, 0.3); });
    return 1.6;
  },
  // golpes seguidos onde você está
  ferrao(s, b, dano) {
    emSerie(b, b.furia ? 5 : 3, 0.55, () => aviso(s, s.x, 1.1, dano * 1.4, 0.85));
    return 1.8;
  },
  // bate no meio, ou fecha tudo menos uma faixa
  pancada(s, b, dano) {
    if (s.rng() < 0.4) aviso(s, 0, 2.2, dano * 1.7, 1.15);
    else { const l = s.rng() < 0.5 ? -1 : 1; aviso(s, l * 3.7, 1.3, dano * 1.7, 1.15); aviso(s, -l * 0.4, 1.8, dano * 1.7, 1.15); }
    return 2.2;
  },
  chuva(s, b, dano) {
    emSerie(b, b.furia ? 9 : 6, 0.32, (k) => aviso(s, k % 2 ? s.x : clamp(s.x + (s.rng() * 2 - 1) * 4, -PISTA + 0.8, PISTA - 0.8), 0.9, dano * 1.2, 0.95));
    return 1.7;
  },
  chamar(s, b) {
    const q = 5 + s.fase * 2;
    for (let i = 0; i < q; i++) inimigo(s, s.rng() < 0.3 ? T.rato : T.esqueleto, (s.rng() * 2 - 1) * PISTA, b.z - 2 - s.rng() * 5);
    return 3;
  },
};
