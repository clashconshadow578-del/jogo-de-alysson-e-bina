// A aura de cada acessório. Toda peça tem a sua: figura, jeito de se mexer, duas cores e o sinal que o lendário põe no chão.
//   raro: o encantamento corre por cima da peça   épico: as figuras saem voando   lendário: mais figuras, luz e o sinal no chão
import * as THREE from 'three';
import { F } from './brilhos.js';

// peça: [figura, jeito, cor 1, cor 2, sinal no chão]
export const AURAS = {
  osso_cabeca: ['caveira', 'orbita', '#f4ecd2', '#ff5aa0', 'circulo'], osso_corpo: ['osso', 'orbita', '#fff6dc', '#c9b48a', 'anel'], osso_asas: ['chama', 'rastro', '#b9a4ff', '#f4ecd2', 'espiral'], osso_mao: ['osso', 'salta', '#fff6dc', '#ff8ab8', 'rachadura'],
  concha_cabeca: ['bolha', 'sobe', '#ffd0a0', '#ff6a3c', 'onda'], concha_corpo: ['gota', 'salta', '#5cd8ff', '#ffe14d', 'poca'], concha_asas: ['bolha', 'orbita', '#fff0fa', '#ffb0d0', 'circulo'], concha_mao: ['gota', 'espiral', '#38b0ff', '#c8f6ff', 'espiral'],
  teia_cabeca: ['olho', 'coroa', '#ff4f9a', '#b48aff', 'teia'], teia_corpo: ['cristal', 'chove', '#efeaff', '#8a5cff', 'teia'], teia_asas: ['pena', 'enxame', '#5a2f7a', '#ff5aa0', 'circulo'], teia_mao: ['brilho', 'espiral', '#e8dcff', '#a06aff', 'teia'],
  nuvem_cabeca: ['raio', 'chove', '#ffe14d', '#ffffff', 'circulo'], nuvem_corpo: ['raio', 'orbita', '#9ab4ff', '#ffe14d', 'anel'], nuvem_asas: ['pena', 'chove', '#ffffff', '#ffe9a8', 'flor'], nuvem_mao: ['nota', 'sobe', '#ffe14d', '#8ad0ff', 'onda'],
  fogo_cabeca: ['chama', 'coroa', '#ff7a1f', '#ffe14d', 'circulo'], fogo_corpo: ['chama', 'orbita', '#ff4a1f', '#ffb02e', 'anel'], fogo_asas: ['chama', 'rastro', '#ff3a1a', '#ffd23c', 'espiral'], fogo_mao: ['brilho', 'sobe', '#ffb02e', '#ff4a1f', 'rachadura'],
  coral_cabeca: ['gota', 'enxame', '#8a2fc0', '#ff7ad0', 'poca'], coral_corpo: ['bolha', 'enxame', '#9af0ff', '#38c8c0', 'anel'], coral_asas: ['bolha', 'rastro', '#38e0c8', '#2a9ad0', 'onda'], coral_mao: ['gota', 'orbita', '#ff8a6a', '#38e0d0', 'espiral'],
  pedra_cabeca: ['runa', 'coroa', '#3cf0d0', '#c0fff0', 'circulo'], pedra_corpo: ['cristal', 'orbita', '#7cffb0', '#3cf0d0', 'rachadura'], pedra_asas: ['runa', 'rastro', '#ffc93c', '#3cf0d0', 'anel'], pedra_mao: ['cristal', 'pulsa', '#ffb02e', '#ffe9a8', 'rachadura'],
  doce_cabeca: ['coracao', 'sobe', '#ff3f6c', '#ffb0dc', 'flor'], doce_corpo: ['flor', 'orbita', '#ff9ed2', '#fff0f8', 'poca'], doce_asas: ['coracao', 'enxame', '#ff9ede', '#9ae0ff', 'espiral'], doce_mao: ['redemoinho', 'espiral', '#ff5aa8', '#ffffff', 'espiral'],
  gelo_cabeca: ['floco', 'coroa', '#c8f4ff', '#7cc4ff', 'circulo'], gelo_corpo: ['floco', 'chove', '#ffffff', '#a8e4ff', 'poca'], gelo_asas: ['cristal', 'rastro', '#a8f0ff', '#6a9aff', 'flor'], gelo_mao: ['floco', 'espiral', '#dff8ff', '#5cc8ff', 'rachadura'],
  estrela_cabeca: ['planeta', 'orbita', '#ffb02e', '#ff5af0', 'circulo'], estrela_corpo: ['estrela', 'chove', '#ffe98a', '#7cf0ff', 'anel'], estrela_asas: ['estrela', 'rastro', '#7cf0ff', '#ff5af0', 'espiral'], estrela_mao: ['redemoinho', 'pulsa', '#9a5cff', '#7dff6a', 'espiral'],
  segredo_cabeca: ['nota', 'orbita', '#ff7ae0', '#7cf0ff', 'flor'], segredo_corpo: ['lua', 'orbita', '#ffe9a8', '#8a9aff', 'circulo'], segredo_asas: ['brilho', 'enxame', '#d8ff5a', '#8affc8', 'espiral'], segredo_mao: ['estrela', 'espiral', '#ffe14d', '#ff7ae0', 'flor'],
};
const DESENHO = { osso: 0, concha: 1, teia: 2, nuvem: 3, fogo: 4, coral: 5, pedra: 6, doce: 7, gelo: 8, estrela: 9, segredo: 10 };
const TAM = { cabeca: 1.25, corpo: 1.7, asas: 0.95, mao: 2.1 }, VEL = { cabeca: 0.9, corpo: 0.7, asas: 1.15, mao: 1.4 };
const FORCA = [0, 0, 0.45, 0.7, 0.95]; // por raridade

// como pintar a malha da peça; null = comum e incomum, sem encantamento
export function encantoDe(id, rar) {
  if (!FORCA[rar]) return null;
  const [c, e] = id.split('_'), [, , a, b] = AURAS[id];
  return { forma: DESENHO[c], forca: FORCA[rar], tam: TAM[e], vel: VEL[e], a, b };
}

const RGB = {}; const rgb = (h) => (RGB[h] ||= new THREE.Color(h).toArray());
// ponto da peça no corpo (x, y, z), raio da aura e tamanho das figuras
const PONTO = { cabeca: [[[0, 2.15, 0]], 0.62, 0.34], corpo: [[[0, 0.9, 0]], 0.72, 0.32], asas: [[[-0.95, 1.5, -0.35], [0.95, 1.5, -0.35]], 0.5, 0.34], mao: [[[0.3, 1.25, 0.8]], 0.36, 0.28] };
const { sin, cos, abs, PI } = Math, fr = (v) => v - Math.floor(v);

// cada jeito devolve [x, y, z, visível de 0 a 1] para a figura k de n
const JEITOS = {
  orbita: (t, k, n, R) => { const a = t * 1.5 + k / n * 2 * PI; return [cos(a) * R, sin(t * 2 + k * 2.1) * R * 0.25, sin(a) * R, 1]; },
  sobe: (t, k, n, R) => { const p = fr(t * 0.55 + k / n), a = k * 2.4; return [cos(a) * R * 0.7 + sin(t * 2 + k) * 0.06, (p - 0.2) * R * 2.2, sin(a) * R * 0.7, sin(p * PI)]; },
  chove: (t, k, n, R) => { const p = fr(t * 0.6 + k * 0.618), a = k * 2.4; return [cos(a) * R * 0.85, (0.9 - p * 1.9) * R, sin(a) * R * 0.85, sin(p * PI)]; },
  espiral: (t, k, n, R) => { const p = fr(t * 0.5 + k / n), a = p * 9 + k * 2; return [cos(a) * R * (1.2 - p), (p - 0.4) * R * 1.6, sin(a) * R * (1.2 - p), sin(p * PI)]; },
  pulsa: (t, k, n, R) => { const a = k / n * 2 * PI, p = fr(t * 0.8); return [cos(a) * R * (0.3 + p), sin(a) * R * (0.3 + p), 0.1, 1 - p]; },
  rastro: (t, k, n, R) => { const p = fr(t * 0.9 + k / n); return [sin(k * 7.3) * R * 0.5, sin(k * 3.1) * R * 0.5 - p * 0.35, p * 2.4, (1 - p) * Math.min(1, p * 6)]; }, // fica para trás da corrida
  coroa: (t, k, n, R) => { const a = k / n * 2 * PI + t * 0.35; return [cos(a) * R * 0.85, 0.12 + abs(sin(t * 2.5 + k * 1.7)) * 0.12, sin(a) * R * 0.85, 0.55 + 0.45 * sin(t * 4 + k * 2.6)]; },
  salta: (t, k, n, R) => { const p = fr(t * 0.75 + k * 0.618), a = k * 2.4 + Math.floor(t * 0.75 + k * 0.618); return [cos(a) * R * p * 1.6, 4 * p * (1 - p) * R * 1.3 - p * 0.3, sin(a) * R * p * 1.6, 1 - p * p]; },
  enxame: (t, k, n, R) => [sin(t * 1.7 + k * 2.1) * R, sin(t * 2.3 + k * 1.3) * R * 0.8, cos(t * 1.3 + k * 3.7) * R, 0.6 + 0.4 * sin(t * 5 + k * 2)],
};
export const jeitos = JEITOS;
const GIRA = { estrela: 1.5, floco: 0.9, osso: 3, redemoinho: 0, cristal: 0.6, flor: 0.8, pena: 0.7 }; // figuras que rodam

const quantas = (rar, espaco) => (rar < 4 ? 4 : 7) + (espaco === 'corpo' ? 1 : 0);
// L = lotes; X, y = onde ela está; s/c = seno e cosseno de para onde olha; e = tamanho do corpo
export function desenharAura(L, id, rar, t, X, y, Z, sr, cr, e = 1.18) {
  if (rar < 3) return;
  const [fig, jeito, a, b, sinal] = AURAS[id], espaco = id.split('_')[1], [pontos, R, tam] = PONTO[espaco], n = quantas(rar, espaco), A = rgb(a), B = rgb(b), lend = rar > 3, T = t + tam * 9;
  pontos.forEach(([px, py, pz], lado) => {
    const x0 = X + (px * cr + pz * sr) * e, z0 = Z + (pz * cr - px * sr) * e, y0 = y + py * e;
    L.brilhos.poe(F.halo, x0, y0, z0, (lend ? 2.3 : 1.7) * (0.92 + sin(T * 3) * 0.08), 0, 1, lend ? 0.34 : 0.22, A[0], A[1], A[2]);
    for (let k = 0; k < n; k++) {
      const [dx, dy, dz, v] = JEITOS[jeito](T + lado * 1.7, k, n, R * (lend ? 1.15 : 1)), c = k % 2 ? B : A;
      L.brilhos.poe(F[fig], x0 + dx * e, y0 + dy * e, z0 + dz * e, tam * (lend ? 1.2 : 1) * (0.75 + 0.25 * v), GIRA[fig] ? GIRA[fig] * T + k : sin(T * 1.3 + k) * 0.28, 1, v * 0.95, c[0], c[1], c[2]);
    }
    if (lend) { const p = fr(T * 0.7 + lado * 0.5); L.brilhos.poe(F.brilho, x0 + sin(Math.floor(T * 0.7) * 5.1) * R * 0.6, y0 + cos(Math.floor(T * 0.7) * 3.3) * R * 0.5, z0, 0.75 * sin(p * PI), p, 1, 0.9, 1, 1, 1); } // cintilada
  });
  // sinal no chão: um por espaço, cada um com seu tamanho, para os quatro aparecerem juntos
  if (lend) { const D = { cabeca: 2.5, corpo: 3.3, asas: 4.1, mao: 1.7 }[espaco], c = espaco === 'corpo' || espaco === 'mao' ? A : B; L.chao.poe(F[sinal], X, 0.045 + D * 0.004, Z, D, t * (espaco === 'asas' ? -0.6 : 0.6), 1, 0.5, c[0], c[1], c[2]); }
}
// conjunto completo: um círculo mágico grande com as cores do conjunto
export function desenharConjunto(L, conjunto, t, X, Z) {
  const A = rgb(AURAS[`${conjunto}_cabeca`][2]), B = rgb(AURAS[`${conjunto}_corpo`][2]);
  L.chao.poe(F.circulo, X, 0.07, Z, 5.2 + sin(t * 2) * 0.15, t * 0.4, 1, 0.55, A[0], A[1], A[2]);
  for (let k = 0; k < 6; k++) { const a = -t * 0.8 + k * 1.047; L.brilhos.poe(F[AURAS[`${conjunto}_${['cabeca', 'corpo', 'asas', 'mao'][k % 4]}`][0]], X + cos(a) * 2.5, 0.35 + sin(t * 3 + k) * 0.12, Z + sin(a) * 2.5, 0.42, 0, 1, 0.9, B[0], B[1], B[2]); }
}
