// Ataques dos chefões. Regra de ouro: todo ataque deixa um lugar seguro para fugir.
// Cada função devolve quantos segundos esperar até o próximo ataque.
// emSerie(b, vezes, intervalo, fn) repete um golpe várias vezes.
import { PISTA } from '../fases.js';
import { tiro } from '../../regras/tiros.js';
import { inimigo, tropa } from '../../regras/hordas.js';
import { aviso } from '../../regras/perigos.js';
import { clamp } from '../../regras/util.js';
import { saltar, danoPesado } from '../../regras/chefe.js';

const emSerie = (b, n, cada, fn) => { b.seq = { n, cada, t: 0, fn }; };
const RAIAS = [-4, -2, 0, 2, 4]; // o corredor dividido em cinco faixas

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
  // a onda varre o corredor de um lado ao outro: espere passar e pule para trás dela
  mare(s, b, dano) {
    const l = s.rng() < 0.5 ? 1 : -1;
    emSerie(b, 5, b.furia ? 0.3 : 0.4, (k) => aviso(s, RAIAS[k] * l, 0.95, dano * 1.6, 1));
    return 2.4;
  },
  // raio em todas as faixas, menos uma
  raios(s, b, dano) {
    emSerie(b, b.furia ? 4 : 3, 1.05, () => { const livre = Math.floor(s.rng() * 5); RAIAS.forEach((x, k) => k !== livre && aviso(s, x, 0.72, dano * 1.6, 1.1)); });
    return 2;
  },
  // dois golpes de cada vez: um em você, outro no espelho
  tentaculos(s, b, dano) {
    emSerie(b, b.furia ? 6 : 4, 0.6, () => { aviso(s, s.x, 1, dano * 1.4, 0.9); if (Math.abs(s.x) > 1.4) aviso(s, -s.x, 1, dano * 1.4, 0.9); });
    return 1.8;
  },
  // feixe fino que corre atrás de você: não pare de andar
  olhar(s, b, dano) {
    emSerie(b, b.furia ? 20 : 14, 0.17, () => aviso(s, s.x, 0.5, dano * 1.1, 0.6));
    return 1.8;
  },
  dupla(s, b, dano, frente) {
    emSerie(b, 22, 0.13, (k) => { for (const l of [-1, 1]) { const a = Math.sin(k * 0.36) * 0.72 * l; tiro(s, b.x, frente, Math.sin(a) * 8.5, Math.cos(a) * 8.5, dano, 0.3); } });
    return 1.6;
  },
  // gelatinas pulando: quicam grandes, uma de cada vez
  quicar(s, b, dano) {
    emSerie(b, b.furia ? 7 : 5, 0.55, (k) => aviso(s, k % 3 ? clamp(s.x + (s.rng() * 2 - 1) * 2.5, -3.6, 3.6) : s.x, 1.45, dano * 1.6, 1.05));
    return 1.9;
  },
  // ergue o braço e esmaga metade do corredor
  garra(s, b, dano) {
    emSerie(b, b.furia ? 3 : 2, 1.25, () => { b.ergue = 0.95; aviso(s, (s.x >= 0 ? 1 : -1) * 2.75, 2.1, dano * 1.7, 1.15); });
    return 2;
  },
  // o corpo inteiro vem para cima: saia da frente dele
  bote(s, b) {
    const x = clamp(s.x, -2.6, 2.6); b.alvoX = x; b.abre = 1.1; saltar(b, 1.15, -8.5); aviso(s, x, 1.7, danoPesado(s), 1.15);
    return 2.6;
  },
  chamar(s, b) {
    b.abre = 1.2; const q = 5 + Math.min(9, s.fase), [a, c] = tropa(s);
    for (let i = 0; i < q; i++) inimigo(s, s.rng() < 0.3 ? c : a, (s.rng() * 2 - 1) * PISTA, b.z - 2 - s.rng() * 5);
    return 3;
  },
};
