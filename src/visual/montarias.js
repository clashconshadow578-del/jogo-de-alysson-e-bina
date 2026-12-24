// A cara de cada montaria: cores, pele encantada, a aura que ela carrega, o rastro que ela deixa e o desenho da skill.
// A chave é o id em conteudo/montarias.js. e = Efeitos (ver efeitos.js), L = lotes da cena.
import { F } from './brilhos.js';
import { clarao } from './luz.js';
import { MONTARIAS } from '../conteudo/montarias.js';
import { RITMO } from '../conteudo/ritmo.js';

const { sin, cos, PI, random, min, abs } = Math;
export const CARA_MONTARIA = {
  caramelo: { cores: ['#ffb45a', '#ffe14d'] }, capivara: { cores: ['#6ad8c8', '#ff9a3c'] }, jabuti: { cores: ['#c8d85a', '#ffc83a'] }, javali: { cores: ['#ff5a3a', '#c8a08a'] },
  onca: { cores: ['#ffc83a', '#3affa0'] }, mula: { cores: ['#ff5a10', '#ffd84a'], forma: 4, forca: 0.1 }, boitata: { cores: ['#ff7a14', '#fff03a'], forma: 6, forca: 0.22 }, estrela: { cores: ['#8aa8ff', '#ffb8f4'], forma: 9, forca: 0.2 },
  leao: { cores: ['#fff6e0', '#8adcff'], forma: 8, forca: 0.12 },
};
export const peleMontaria = (id) => { const { forma, forca, cores: [a, b] } = CARA_MONTARIA[id]; return forma === undefined ? null : { forma, forca, tam: 2, vel: 1, a, b }; };
export const COR_RAR = ['#c8c0cc', '#7ad86a', '#5ab8ff', '#c07aff', '#ffb42a', '#f4faff'];

const poeira = (L, X, t, r, g, b, q = 3) => { for (let i = 0; i < q; i++) { const p = (t * 1.7 + i / q) % 1; L.sombra.poe(F.bola, X + sin(i * 2.6 + Math.floor(t * 1.7 + i / q)) * 0.34, 0.12 + p * 0.35, 0.5 + p * 1.5, 0.4 + p * 0.9, 0, 1, 0.24 * (1 - p), r, g, b); } };
// o que cada uma deixa ligado o tempo todo. s = null no menu
export const AURA_MONTARIA = {
  caramelo(L, t, X, y, s) { if (s) poeira(L, X, t, 0.6, 0.48, 0.32); const p = (t * 0.5) % 1; L.brilhos.poe(F.coracao, X + 0.45 + sin(t * 3) * 0.08, 1.5 + p * 0.9, 0.5, 0.3 * sin(p * PI), sin(t * 4) * 0.2, 1, 0.9, 1, 0.45, 0.6); },
  capivara(L, t, X) { L.chao.poe(F.circulo, X, 0.045, 0, 2.6 + sin(t * 1.5) * 0.12, t * 0.25, 1, 0.3, 0.42, 0.85, 0.78); for (let i = 0; i < 4; i++) { const p = (t * 0.35 + i / 4) % 1, a = i * 1.7 + t * 0.4; L.brilhos.poe(F.bolha, X + cos(a) * 0.75, 0.3 + p * 1.7, sin(a) * 0.7, 0.2 + p * 0.16, 0, 1, sin(p * PI) * 0.9, 0.6, 1, 0.95); } },
  jabuti(L, t, X, y, s) { const pronto = !s || !(s.casco > 0); if (pronto) { for (let i = 0; i < 6; i++) { const a = t * 0.8 + i * 1.047; L.brilhos.poe(F.runa, X + cos(a) * 1.05, 0.65 + sin(t * 2 + i) * 0.06, sin(a) * 1.05, 0.34, 0, 1, 0.8, 1, 0.82, 0.3); } L.chao.poe(F.circulo, X, 0.05, 0, 2.9, -t * 0.4, 1, 0.42, 1, 0.8, 0.25); } else { const k = 1 - s.casco / 18; L.chao.poe(F.anel, X, 0.05, 0, 1 + 1.8 * k, 0, 1, 0.35, 0.6, 0.62, 0.35); } },
  javali(L, t, X, y, s) { if (s) poeira(L, X, t, 0.45, 0.32, 0.28, 5); for (const l of [-1, 1]) { const p = (t * 1.4 + (l + 1) * 0.12) % 1; L.brilhos.poe(F.bola, X + l * (0.1 + p * 0.25), 0.95 + p * 0.25, -1.45 - p * 0.35, 0.2 + p * 0.35, 0, 1, 0.45 * (1 - p), 1, 0.75, 0.7); } },
  onca(L, t, X) { L.chao.poe(F.circulo, X, 0.05, 0, 2.7, t * 0.5, 1, 0.45, 0.25, 1, 0.62); for (let i = 0; i < 6; i++) { const a = t * 1.1 + i * 1.047, h = (t * 0.4 + i * 0.17) % 1; L.brilhos.poe(F.brilho, X + cos(a) * 0.95, 0.25 + h * 1.3, sin(a) * 0.95, 0.3 * sin(h * PI), t * 2, 1, 1, 1, 0.8, 0.25); } },
  mula(L, t, X, y, s) {
    for (let i = 0; i < 9; i++) { const p = (t * 1.5 + i / 9) % 1, l = i % 2 ? 1 : -1; L.brilhos.poe(F.chama, X + l * (0.18 + (i % 3) * 0.05), 0.2 + p * 0.25, 0.35 + p * 2.3, 0.62 * (1 - p * 0.7), 0, 1, 0.95 * (1 - p), 1, 0.36 + 0.4 * (1 - p), 0.08); } // pegadas em chamas
    L.chao.poe(F.poca, X, 0.05, 0.1, 2.5 + sin(t * 9) * 0.12, t * 0.7, 1, 0.75, 1, 0.3, 0.05); for (let i = 0; i < 3; i++) L.brilhos.poe(F.bola, X + sin(t * 7 + i * 2) * 0.12, y + 2.1 + i * 0.22, s ? -1.7 : 1.1, 0.9 - i * 0.2, 0, 1, s ? 0.3 : 0.1, 1, 0.4, 0.08);
  },
  boitata(L, t, X) { L.chao.poe(F.poca, X, 0.05, 0, 3 + sin(t * 5) * 0.12, -t * 0.4, 1, 0.8, 1, 0.42, 0.06); for (let i = 0; i < 8; i++) { const a = t * 0.9 + i * 0.785, h = 0.5 + 0.5 * sin(t * 1.7 + i * 1.9), R = 1.1 + 0.25 * sin(i * 3); L.brilhos.poe(F.olho, X + cos(a) * R, 0.35 + h * 1.4, sin(a) * R, 0.36 * (0.35 + 0.65 * abs(sin(t * 0.8 + i * 2.1))), 0, 1, 1, 1, 0.78, 0.2); } },
  estrela(L, t, X, y, s) {
    const c = [[0.55, 0.65, 1], [1, 0.7, 0.95], [0.6, 0.95, 1], [1, 0.9, 0.55]]; L.chao.poe(F.circulo, X, 0.05, 0, 3.1, t * 0.6, 1, 0.7, 0.55, 0.65, 1); L.chao.poe(F.estrela, X, 0.055, 0, 2.2, -t * 0.4, 1, 0.45, 1, 0.75, 0.95);
    for (let i = 0; i < 16; i++) { const p = (t * 0.8 + i / 16) % 1, k = c[i % 4]; L.brilhos.poe(i % 3 ? F.brilho : F.estrela, X + sin(i * 2.4 + t) * (0.2 + p * 0.5), y + 0.3 + sin(i * 1.7) * 0.4 + p * 0.3, (s ? 0.8 : -0.4) + p * (s ? 3 : -1), 0.42 * (1 - p), t * 3 + i, 1, 1.1 * (1 - p), k[0], k[1], k[2]); } // cauda de cometa
  },
  leao(L, t, X, y, s) { // o rei anda num tapete de luz: selo de sol no chão, raios que giram, penas de luz caindo e pegadas que florescem
    const rei = s?.reinado > 0 ? 1 : 0, R = 3.4 + rei * 1.6 + sin(t * 2) * 0.1; L.chao.poe(F.circulo, X, 0.05, 0, R, t * 0.35, 1, 0.75, 1, 0.86, 0.5); L.chao.poe(F.redemoinho, X, 0.045, 0, R * 1.15, -t * 0.5, 1, 0.32 + rei * 0.3, 0.55, 0.85, 1); L.chao.poe(F.estrela, X, 0.055, 0, R * 0.6, -t * 0.7, 1, 0.5, 1, 1, 0.95);
    L.brilhos.poe(F.halo, X, 1.3, 0, 4 + rei, 0, 1, 0.2 + rei * 0.16, 0.8, 0.92, 1); for (let i = 0; i < 10; i++) { const a = t * 0.6 + i * 0.628, h = (t * 0.28 + i * 0.37) % 1; L.brilhos.poe(i % 2 ? F.pena : F.brilho, X + cos(a) * 1.25, 2.9 - h * 2.7, sin(a) * 1.1, i % 2 ? 0.42 : 0.34, sin(t * 2 + i) * 0.6, 1, sin(h * PI), 1, 0.96, i % 2 ? 1 : 0.7); }
    if (s) for (let i = 0; i < 7; i++) { const p = (t * 1.1 + i / 7) % 1, l = i % 2 ? 1 : -1; L.chao.poe(F.flor, X + l * 0.28, 0.06, 0.4 + p * 3.4, 0.75 * sin(p * PI), i + t * 0.4, 1, 1 - p, 0.75, 0.93, 1); }
    if (rei) for (let i = 0; i < 6; i++) { const a = t * 1.8 + i * 1.047; L.brilhos.poe(F.chama, X + cos(a) * 1.35, 0.9 + sin(t * 4 + i) * 0.15, sin(a) * 1.35, 0.7, 0, 1, 1, 1, 0.9, 0.55); }
  },
};
// quanto ela sai do chão agora (só o Cavalo-Estrela voa)
export const alturaMontaria = (s) => (s?.voo > 0 ? 1.5 * min(1, (3 - s.voo) * 3, s.voo * 3) : 0);

// ---------- skills ----------
export const SKILL_MONTARIA = {
  caramelo(e, x, z) { e.texto('AU!', x, 3, z, 1, '#ffe14d', 0.6); for (let k = 0; k < 3; k++) e.grande(F.onda, x, 1, -0.8 - k * 0.4, 1, 6, '#ffc870', 0.5, { atraso: k * 0.08, vz: -7 }); e.cacos(x, 0.2, -1.2, '#7a5230', 12, 5, 0.22); e.solta(F.estrela, x, 0.5, -1.4, '#ffd84a', 9, { v: 3, vy: 4, s: 0.4, gira: 5, T: 0.7 }); },
  capivara(e, x) { for (let k = 0; k < 4; k++) e.grande(k % 2 ? F.anel : F.circulo, x, 0.08 + k * 0.02, 0, 1, 22, k % 2 ? '#8af0e0' : '#ffb46a', 1.1, { atraso: k * 0.14, preso: 1 }); for (let k = 0; k < 16; k++) { const a = k * 0.393; e.grande(F.pena, x + cos(a) * 3, 1 + random(), sin(a) * 3 - 1, 0.5, 0.35, k % 2 ? '#8ae07a' : '#ffd0a0', 1.6, { vx: cos(a) * 2.4, vz: sin(a) * 2.4, vy: 0.4, gira: 2 }); } e.solta(F.coracao, x, 1.8, 0, '#8af0d8', 6, { v: 1.4, s: 0.5, g: -2, T: 1 }); },
  jabuti(e, x) { for (let k = 0; k < 7; k++) { const a = k * 0.898; e.grande(F.runa, x + cos(a) * 0.9, 1.2, sin(a) * 0.9, 0.9, 1.6, '#ffc83a', 0.45, { vx: cos(a) * 5, vz: sin(a) * 5, gira: 3 }); } e.grande(F.bolha, x, 1.2, 0, 2, 4.6, '#ffe08a', 0.4, { preso: 1, rapido: 1 }); e.texto('TÓIN!', x, 3, 0, 1, '#ffe08a', 0.7); e.tremer(0.35); clarao(x, 2, 0, '#ffc83a', 7, 0.25); },
  javali(e, x) { for (let k = 0; k < 10; k++) { const z = -1.5 - k * 1.55; e.grande(F.rachadura, x + (k % 2 ? 0.3 : -0.3), 0.07, z, 1.2, 3.2, '#ff7a4a', 0.8, { rapido: 1, atraso: k * 0.028, rot: k }); e.cacos(x + (random() - 0.5) * 2, 0.3, z, '#6a5048', 3, 6, 0.26); } for (const l of [-1, 1]) e.grande(F.lua, x + l * 0.7, 1, -2, 1.6, 3.4, '#ffe8c8', 0.45, { vz: -32, rot: l > 0 ? 0 : PI }); e.grande(F.onda, x, 1, -2, 3, 5, '#ff8a5a', 0.45, { vz: -32 }); e.texto('RONC!', x, 3, 0, 0.9, '#ffb08a', 0.5); e.tremer(0.5); },
  onca(e, x, z) { for (let k = 0; k < 6; k++) { const p = k / 5; e.grande(F.bola, e.hx + (x - e.hx) * p, 1 + sin(p * PI) * 2.2, z * p, 0.9, 0.3, k % 2 ? '#ffc83a' : '#3affa0', 0.32, { atraso: p * 0.06 }); } for (let k = -1; k < 3; k++) e.grande(F.risco, x + (k - 0.5) * 0.42, 1.3, z + 0.3, 2.6, 3.1, k % 2 ? '#fff0a8' : '#3affa0', 0.34, { rot: 0.55, larg: 0.07 }); e.solta(F.brilho, x, 1.2, z, '#ffe08a', 9, { v: 7, s: 0.5 }); e.grande(F.anel, x, 0.1, z, 0.6, 2.8, '#ffc83a', 0.4, { rapido: 1 }); clarao(x, 2, z, '#3affa0', 6, 0.2); },
  mula(e, x, z, comeco) { if (comeco) { e.texto('IIIHH!', x, 3.6, 0, 1.1, '#ffb42a', 0.8); e.solta(F.chama, x, 2.6, -1, '#ff6a14', 18, { v: 7, s: 0.9, g: -2, T: 0.7 }); e.tremer(0.35); clarao(x, 3, -1, '#ff6a14', 10, 0.5); } for (let k = 0; k < 13; k++) e.grande(F.chama, x + (random() - 0.5) * 2.4, 0.8 + random() * 0.4, -1.5 - k * RITMO.vista / 13.5, 1.1, 2.7, ['#ff3a08', '#ff7a14', '#ffc83a'][k % 3], 0.55, { vy: 1.4, vz: -4, atraso: k * 0.018 }); e.grande(F.risco, x, 0.09, -RITMO.vista / 2, 25, 26, '#ff4a10', 0.6, { larg: 0.13 }); },
  boitata(e, x, z, comeco) { if (comeco) { e.texto('MIL OLHOS!', x, 3.4, 0, 1.1, '#ffd84a', 1); e.grande(F.olho, x, 3, -3, 1, 5, '#c85a0a', 0.6, { rapido: 1 }); for (let k = 0; k < 3; k++) e.grande(F.poca, x, 0.07, -9, 4, 20, '#b8380a', 0.7, { atraso: k * 0.1 }); e.tremer(0.4); clarao(x, 4, -5, '#ff8a1a', 7, 0.5); return; } if (e.freio('boitata', 0.012)) return; e.grande(F.chama, x, 1, z, 0.8, 1.9, random() < 0.5 ? '#ff6a14' : '#ffd84a', 0.4, { vy: 1.6 }); if (random() < 0.35) e.grande(F.olho, x, 2.2, z, 0.3, 0.9, '#ffe04a', 0.45, { vy: 0.8 }); },
  estrela(e, x, z, comeco) { if (comeco) { e.texto('AOS CÉUS!', x, 3.8, 0, 1.1, '#c8d0ff', 0.9); for (let k = 0; k < 4; k++) e.grande(k % 2 ? F.estrela : F.anel, x, 0.2 + k * 0.4, 0, 1, 7, ['#4a68c8', '#b868a8', '#a88a3a', '#3a98b8'][k], 0.7, { gira: 3, atraso: k * 0.07 }); e.solta(F.estrela, x, 1.5, 0, '#ffe8a8', 22, { v: 7, s: 0.6, gira: 5, g: 2, T: 1 }); clarao(x, 3, -2, '#8aa8ff', 6, 0.5); return; } for (let k = 0; k < 7; k++) e.grande(k ? F.bola : F.estrela, x - k * 0.28, 1 + k * 0.75, z - k * 0.5, k ? 1.1 - k * 0.12 : 2.6, k ? 0.5 : 1.2, k % 2 ? '#8aa8ff' : '#ffe8a8', 0.4, { gira: 4 }); e.raioCeu(x, z, '#c8d8ff'); e.grande(F.anel, x, 0.1, z, 0.6, 5, '#ffb8f4', 0.45); e.solta(F.estrela, x, 0.8, z, '#fff0b8', 10, { v: 6, s: 0.5, gira: 6, T: 0.7 }); clarao(x, 2, z, '#a8b8ff', 7, 0.25); e.tremer(0.16); },
  leao(e, x) { // o rugido: anéis de som que varrem a tela, a coroa de luz e tudo tremendo
    e.texto('ROAAAR!', x, 4, 0, 1.3, '#fff0b8', 1.2); for (let k = 0; k < 6; k++) e.grande(F.onda, x, 1.1, -2.4, 2, 11, ['#ffb42a', '#2a9ae8', '#e88a2a'][k % 3], 0.9, { vz: -26, atraso: k * 0.11 }); for (let k = 0; k < 3; k++) e.grande(F.anel, x, 0.1, 0, 2, 24, k % 2 ? '#b8801a' : '#2a6aa8', 0.9, { atraso: k * 0.14 });
    for (let k = 0; k < 5; k++) e.grande(F.estrela, x + (k - 2) * 0.55, 3.6 - abs(k - 2) * 0.28, 0, 0.4, 1.3 - abs(k - 2) * 0.2, '#ffe08a', 1.3, { preso: 1, rapido: 1, atraso: 0.05 * k }); e.solta(F.pena, x, 2, 0, '#ffffff', 22, { v: 6, s: 0.7, gira: 3, g: 1.5, T: 1.4 }); e.solta(F.brilho, x, 1.6, -1, '#ffe9a8', 26, { v: 9, vz: -8, s: 0.6, gira: 6, T: 1 }); clarao(x, 4, -4, '#ffd08a', 7, 0.6); e.tremer(1);
  },
};
// caiu uma no chão: coluna de luz da raridade dela
export function caiuMontaria(e, id, x, z) {
  const c = COR_RAR[MONTARIAS[id].rar], [a, b] = CARA_MONTARIA[id].cores; for (let k = 0; k < 9; k++) e.grande(F.bola, x, 0.6 + k * 1.1, z, 2 - k * 0.12, 2.8 - k * 0.2, k % 2 ? c : a, 1.4, { rapido: 1, atraso: k * 0.02 }); for (let k = 0; k < 3; k++) e.grande(F.circulo, x, 0.09 + k * 0.01, z, 1, 5 + k * 1.5, k % 2 ? b : c, 1.3, { gira: 2 - k * 2, rapido: 1, atraso: k * 0.1 });
  e.solta(F.estrela, x, 1.4, z, b, 20, { v: 6, s: 0.6, gira: 5, g: 3, T: 1.2 }); clarao(x, 3, z, c, 12, 1); e.tremer(0.3);
}
