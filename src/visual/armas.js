// A cara de cada arma inicial: cores, encantamento, o desenho do tiro e o da skill. E a skill de cada personagem.
// A chave é o id em conteudo/armas ou conteudo/heroinas. e = Efeitos (ver efeitos.js), b = lote de brilhos.
import { F } from './brilhos.js';
import { clarao } from './luz.js';

const { sin, cos, atan2, hypot, PI, random } = Math;
// cores = [principal, segunda]   forma = desenho do encantamento (ver lote.js)   boca = altura e distância da ponta do cano, a partir do centro da arma
export const CARA = {
  pistolinha: { cores: ['#ffc93c', '#ff8a2a'], boca: [0.12, 0.5] },
  estilingue: { cores: ['#a04ae0', '#4fe06a'], forma: 5, boca: [0.36, 0.2] }, regador: { cores: ['#ff7ac0', '#7cf0ff'], forma: 8, boca: [0.36, 0.62] }, varinha: { cores: ['#ffd84a', '#ff5ac8'], forma: 9, boca: [0.3, 0.6] },
  secador: { cores: ['#ff8a2a', '#ff4f8c'], forma: 4, boca: [0.1, 0.5] }, microfone: { cores: ['#ff7ae0', '#7cf0ff'], forma: 10, boca: [0.2, 0.6] }, guardachuva: { cores: ['#6a8aff', '#ffe14d'], forma: 3, boca: [0.1, 0.8] },
  pipoqueira: { cores: ['#ff3a44', '#fff0c0'], forma: 7, boca: [0.08, 0.55] }, sapo: { cores: ['#6ae04a', '#ff5a8a'], forma: 5, boca: [0.04, 0.42] },
  femur: { cores: ['#f4ecd2', '#ff2f4c'], forma: 0, boca: [0.02, 0.68] }, pinca: { cores: ['#ff5a3a', '#ffd8b0'], forma: 1, boca: [0.05, 0.75] }, teia: { cores: ['#ff4f9a', '#c8a0ff'], forma: 2, boca: [0.05, 0.52] },
  nuvem: { cores: ['#ffe14d', '#8aa0ff'], forma: 3, boca: [0.05, 0.66] }, bafo: { cores: ['#ff6a1a', '#ffe14d'], forma: 4, boca: [0.08, 0.5] }, tentaculo: { cores: ['#c84ab8', '#5ae0ff'], forma: 1, boca: [0.26, 0.6] },
  punho: { cores: ['#3cf0d0', '#8d919e'], forma: 6, boca: [0.06, 0.46] }, colher: { cores: ['#ffb04a', '#7a3410'], forma: 5, boca: [0.3, 0.66] }, cajado: { cores: ['#5cc8ff', '#e8f8ff'], forma: 8, boca: [0.3, 0.64] },
  olho: { cores: ['#ff5af0', '#ff7a1a'], forma: 9, boca: [0.1, 0.36] }, ferrao: { cores: ['#9aff3c', '#d07a2a'], forma: 6, boca: [0.04, 0.82] },
};
const risco = (b, x, z, rot, comp, larg, a, r, g, bb, atras = 0) => b.poe(F.risco, x - sin(rot) * atras, 0.95, z - cos(rot) * atras, comp, rot, larg / comp, a, r, g, bb);

// O tiro. g = tamanho (1 = normal), rot = para onde vai, vira = giro das figuras que apontam para cima
export const TIRO_ARMA = {
  estilingue(b, x, z, g, rot) { risco(b, x, z, rot, 1.3 * g, 0.35 * g, 0.6, 0.55, 0.25, 0.9, 0.5); b.poe(F.bola, x, 0.95, z, 0.95 * g, 0, 1, 1, 0.5, 0.12, 0.8); b.poe(F.bola, x - 0.07, 1.04, z, 0.28 * g, 0, 1, 1, 1, 0.85, 1); },
  regador(b, x, z, g, rot, vira, t, i) { const c = [[1, 0.5, 0.8], [0.5, 0.95, 1], [1, 0.9, 0.4]][i % 3]; b.poe(F.gota, x, 0.95, z, 0.6 * g, vira, 0.8, 1, c[0], c[1], c[2]); b.poe(F.brilho, x + sin(i * 3 + t * 9) * 0.18, 1.05, z + 0.3, 0.42, t * 6 + i, 1, 1, 1, 1, 1); },
  varinha(b, x, z, g, rot, vira, t, i) { b.poe(F.estrela, x, 0.98, z, 0.85 * g, t * 7 + i, 1, 1, 1, 0.85, 0.3); risco(b, x, z, rot, 1.4 * g, 0.3, 0.8, 1, 0.45, 0.85, 0.7); b.poe(F.brilho, x + sin(t * 12 + i) * 0.2, 1, z + 0.8, 0.35, i, 1, 0.9, 1, 0.6, 0.95); },
  secador(b, x, z, g, rot, vira, t, i) { b.poe(F.redemoinho, x, 0.95, z, 1.15 * g, -t * 14 + i, 1, 0.75, 1, 0.55, 0.3); b.poe(F.onda, x, 1, z - 0.2, 1.1 * g, vira, 0.7, 0.5, 1, 0.75, 0.45); },
  microfone(b, x, z, g, rot, vira, t, i) { for (let k = 0; k < 2; k++) b.poe(F.onda, x, 0.95 + k * 0.03, z + k * 0.45, 1.9 * g * (1 - k * 0.22), vira, 0.8, 0.9 - k * 0.3, 1, k ? 0.85 : 0.45, k ? 0.4 : 0.9); if (i % 2) b.poe(F.nota, x, 1.1, z + 0.3, 0.55, sin(t * 8 + i) * 0.3, 1, 1, 0.5, 0.95, 1); },
  guardachuva(b, x, z, g, rot, vira, t, i) { b.poe(F.gota, x, 0.95, z, 0.75 * g, vira, 0.7, 1, 0.45, 0.7, 1); risco(b, x, z, rot, 1.2 * g, 0.26, 0.9, 0.5, 0.75, 1, 0.5); if ((i + (t * 12 | 0)) % 3 === 0) b.poe(F.raio, x, 1.05, z, 0.6 * g, vira, 1, 1, 1, 0.9, 0.35); },
  pipoqueira(b, x, z, g, rot, vira, t, i) { b.poe(F.gota, x, 0.95, z, 0.7 * g, vira, 0.95, 1.1, 1, 0.75, 0.2); b.poe(F.bola, x, 0.95, z, 0.75 * g, 0, 1, 0.45, 1, 0.6, 0.15); void i; },
  sapo(b, x, z, g, rot, vira, t, i) { b.poe(F.bola, x, 0.95, z, 0.85 * g, 0, 1 + sin(t * 20 + i) * 0.15, 0.95, 0.45, 0.95, 0.3); b.poe(F.bolha, x, 0.98, z, 0.7 * g, 0, 1, 0.9, 0.75, 1, 0.6); b.poe(F.bola, x, 0.9, z + 0.6, 0.3 * g, 0, 1, 0.8, 0.5, 1, 0.35); },
  femur(b, x, z, g, rot, vira, t, i) { b.poe(F.osso, x, 0.95, z, 1.1 * g, t * 16 + i, 1, 1.1, 1, 0.95, 0.8); b.poe(F.espiral, x, 0.93, z, 1.2 * g, -t * 14, 1, 0.35, 1, 0.3, 0.35); },
  pinca(b, x, z, g, rot, vira, t, i) { for (const l of [-1, 1]) b.poe(F.lua, x + cos(rot) * l * 0.16 * g, 0.95, z - sin(rot) * l * 0.16 * g, 0.75 * g, vira + (l > 0 ? 0 : PI) + l * (0.35 + sin(t * 26 + i) * 0.3), 1, 1.1, 1, 0.4, 0.22); b.poe(F.bolha, x, 1, z + 0.6, 0.35, 0, 1, 0.8, 0.7, 0.95, 1); },
  teia(b, x, z, g, rot, vira, t, i) { b.poe(F.teia, x, 0.97, z, 1.0 * g, t * 5 + i, 1, 1.1, 0.95, 0.88, 1); risco(b, x, z, rot, 1.8 * g, 0.1, 1, 1, 0.9, 1, 0.9); b.poe(F.bola, x, 0.95, z, 0.5 * g, 0, 1, 0.5, 1, 0.3, 0.65); },
  nuvem(b, x, z, g, rot, vira, t, i) { b.poe(F.raio, x, 0.98, z, 1.05 * g, vira + sin(t * 40 + i) * 0.35, 1, 1.2, 1, 0.92, 0.35); b.poe(F.bola, x, 0.95, z, 0.8 * g, 0, 1, 0.5, 0.45, 0.6, 1); },
  bafo(b, x, z, g, rot, vira, t, i) { b.poe(F.chama, x, 0.95, z, 1.15 * g, vira + PI + sin(t * 20 + i) * 0.2, 1, 1, 1, 0.4, 0.08); b.poe(F.chama, x, 0.98, z + 0.05, 0.65 * g, vira + PI, 1, 1.1, 1, 0.85, 0.3); b.poe(F.bola, x, 0.9, z + 0.4, 0.9 * g, 0, 1, 0.35, 1, 0.3, 0.05); },
  tentaculo(b, x, z, g, rot, vira, t, i) { b.poe(F.poca, x, 0.95, z, 0.95 * g, t * 4 + i, 1, 1, 0.75, 0.2, 0.75); b.poe(F.bola, x, 0.98, z, 0.6 * g, 0, 1, 0.8, 0.45, 0.2, 0.7); for (let k = 1; k < 3; k++) b.poe(F.bola, x + sin(t * 18 + i + k) * 0.12, 0.9, z + k * 0.35, (0.4 - k * 0.1) * g, 0, 1, 0.8, 0.85, 0.35, 0.85); },
  punho(b, x, z, g, rot, vira, t, i) { b.poe(F.runa, x, 0.98, z, 1.15 * g, t * 5 + i, 1, 0.9, 0.24, 0.95, 0.82); b.poe(F.bola, x, 0.95, z, 1.1 * g, 0, 1, 0.9, 0.5, 0.52, 0.6); risco(b, x, z, rot, 1.9 * g, 0.75 * g, 0.6, 0.25, 0.8, 0.7, 0.7); },
  colher(b, x, z, g, rot, vira, t, i) { b.poe(F.bola, x, 0.95, z, 0.95 * g, 0, 1 + sin(t * 24 + i) * 0.16, 1, 1, 0.68, 0.25); b.poe(F.bola, x, 1.05, z - 0.08, 0.5 * g, 0, 1.3, 1, 0.6, 0.24, 0.06); b.poe(F.gota, x, 0.9, z + 0.55, 0.35 * g, vira, 0.8, 0.9, 0.8, 0.4, 0.1); },
  cajado(b, x, z, g, rot, vira, t, i) { b.poe(F.cristal, x, 0.97, z, 1.0 * g, vira, 0.7, 1.1, 0.55, 0.88, 1); b.poe(F.floco, x, 0.95, z + 0.45, 0.6 * g, t * 5 + i, 1, 0.9, 0.85, 0.97, 1); risco(b, x, z, rot, 1.6 * g, 0.28, 0.6, 0.35, 0.75, 1, 0.8); },
  olho(b, x, z, g, rot) { risco(b, x, z, rot, 3.2 * g, 0.2 * g, 1.2, 1, 0.35, 0.95); risco(b, x, z, rot, 2.6 * g, 0.07, 1.3, 1, 0.9, 0.8); b.poe(F.bola, x, 0.95, z, 0.45 * g, 0, 1, 0.8, 1, 0.5, 0.2); },
  ferrao(b, x, z, g, rot, vira, t, i) { b.poe(F.gota, x, 0.97, z, 0.95 * g, vira, 0.62, 1.15, 0.55, 1, 0.2); risco(b, x, z, rot, 1.4 * g, 0.26, 0.7, 0.4, 0.9, 0.15, 0.6); b.poe(F.bolha, x + sin(i * 2) * 0.15, 1, z + 0.6, 0.26, 0, 1, 0.9, 0.7, 1, 0.4); },
};
// bala que sai da skill (B.golpe e B.golpeCaca): só quem solta bala precisa
export const TIRO_SKILL = {
  estilingue(b, x, z, g, rot, vira, t, i) { TIRO_ARMA.estilingue(b, x, z, 0.75, rot, vira, t, i); },
  pipoqueira(b, x, z, g, rot, vira, t, i) { for (let k = 0; k < 3; k++) b.poe(F.bola, x + sin(k * 2.1 + t * 9 + i) * 0.13, 1 + cos(k * 2.1) * 0.08, z + cos(k * 2.1 + t * 9 + i) * 0.13, 0.42, 0, 1, 0.9, 1, 0.95, 0.75); },
  femur(b, x, z, g, rot, vira, t, i) { b.poe(F.caveira, x, 1.05, z, 1.15, sin(t * 10 + i) * 0.25, 1, 1.1, 1, 0.95, 0.8); b.poe(F.chama, x, 1, z + 0.3, 0.9, 0, 1, 0.8, 1, 0.25, 0.3); },
  priki(b, x, z, g, rot, vira, t) { b.poe(F.anel, x, 0.95, z, 1.5, 0, 1, 1, 0.75, 0.7, 1); b.poe(F.espiral, x, 0.95, z, 1.35, t * 20, 1, 0.9, 0.45, 0.4, 0.8); b.poe(F.bola, x, 0.97, z, 0.55, 0, 1, 1.1, 1, 0.5, 0.25); },
};

// ---------- skills ----------
const linha = (e, x1, z1, x2, z2, cor, larg, T, op = {}) => { const dx = x2 - x1, dz = z2 - z1, d = hypot(dx, dz) || 1; e.grande(F.risco, (x1 + x2) / 2, 1.05, (z1 + z2) / 2, d * 1.15, d * 1.15, cor, T, { rot: atan2(dx, dz), larg: larg / d, ...op }); };
const em = (e, fn) => { const b = e.boca; return fn(b.x, b.z); };
export const PAUSA_ARMA = { estilingue: 0.05, pipoqueira: 0.05, cajado: 0.08 }; // para não virar chuva de figura
export const SKILL = {
  estilingue(e, x, z) { e.solta(F.gota, x, 1, z, '#a04ae0', 4, { v: 4, s: 0.35, T: 0.4 }); e.grande(F.anel, x, 1, z, 0.4, 1.7, '#c88aff', 0.22); },
  regador(e, x) { for (let k = 0; k < 4; k++) e.grande(F.onda, x, 0.4 + k * 0.05, -1 - k * 0.9, 4.6, 6.4, ['#ff7ac0', '#7cf0ff', '#ffe14d', '#ffffff'][k], 0.8, { vz: -19 }); for (let k = 0; k < 5; k++) e.solta(F.brilho, x + (k - 2) * 1, 0.8, -2, k % 2 ? '#ff9ad8' : '#8ff0ff', 7, { v: 3, vz: -14, s: 0.6, gira: 6, T: 0.9, g: 2 }); },
  varinha(e, x, z, caiu) { if (caiu) { e.solta(F.estrela, x, 1.2, z, '#ffd84a', 14, { v: 6, s: 0.6, gira: 5, T: 0.8 }); e.texto('10!', x, 2.8, z, 1.2, '#ffd84a', 0.9); return; } for (let k = -1; k < 2; k++) e.grande(F.estrela, x + k * 0.5, 3.4 - Math.abs(k) * 0.2, z, 1.6, 0.6, '#ffd84a', 0.6, { vy: -1.6, gira: 3 }); clarao(x, 2, z, '#ffd84a', 6, 0.4); },
  secador(e, x) { for (let k = 0; k < 3; k++) e.grande(F.redemoinho, x, 0.7 + k * 0.5, 0, 2, 12 - k * 2, k ? '#ffb070' : '#ff6a3a', 0.6, { gira: -9, preso: 1, rapido: 1 }); e.grande(F.anel, x, 0.2, 0, 1, 13, '#ff8a4a', 0.5); e.solta(F.chama, x, 1, 0, '#ff8a3a', 14, { v: 9, s: 0.7, g: 0, T: 0.5 }); e.tremer(0.25); },
  microfone(e, x) { em(e, (bx, bz) => { for (let k = 0; k < 7; k++) e.grande(F.onda, bx + (x - bx) * Math.min(1, k / 3), 1, bz - k * 0.5, 1.4, 5.2, ['#ff7ae0', '#ffe14d', '#7cf0ff'][k % 3], 0.75, { vz: -30, atraso: k * 0.05 }); }); for (let k = 0; k < 9; k++) e.grande(F.nota, x + (random() - 0.5) * 2.6, 1.4, -2 - k * 2.4, 0.5, 1.2, k % 2 ? '#ff7ae0' : '#7cf0ff', 0.7, { vy: 1.6, atraso: k * 0.04 }); e.texto('AAAAAH!', x, 2.4, -7, 1.1, '#ff9af0', 0.8); e.tremer(0.3); },
  guardachuva(e, x, z, raio) { if (!raio) { e.grande(F.circulo, x, 1.2, -0.7, 1, 3.2, '#8aa8ff', 0.4, { rapido: 1 }); e.solta(F.gota, x, 1.4, -0.8, '#8aa8ff', 10, { v: 5, s: 0.4 }); e.texto('PLIM!', x, 2.9, 0, 0.8, '#a8c0ff'); return; } e.raioCeu(x, z, '#ffe98a'); e.raioCeu(x, z, '#8aa8ff'); e.grande(F.rachadura, x, 0.07, z, 1, 2.8, '#ffe14d', 0.5, { rapido: 1 }); for (let k = 0; k < 5; k++) e.grande(F.gota, x + (random() - 0.5) * 2, 4 + random() * 2, z, 0.45, 0.35, '#8ab0ff', 0.4, { vy: -9 }); clarao(x, 2, z, '#c8d8ff', 8, 0.25); },
  pipoqueira(e, x, z) { e.solta(F.bola, x, 1.1, z, '#fff0c0', 5, { v: 4.5, s: 0.38, T: 0.5, g: 9 }); e.grande(F.brilho, x, 1.1, z, 0.5, 1.8, '#ffe08a', 0.2); },
  sapo(e, x, z, comeu) { em(e, (bx, bz) => { linha(e, bx, bz, x, z, '#ff5a8a', 0.5, 0.32); linha(e, bx, bz, x, z, '#ffc0d4', 0.18, 0.32); e.grande(F.bola, x, 1.1, z, 1.1, 0.5, '#ff5a8a', 0.4, comeu ? { vx: (bx - x) * 2.6, vz: (bz - z) * 2.6 } : {}); }); e.solta(F.gota, x, 1, z, '#8af05a', 6, { v: 4, s: 0.4 }); if (comeu) e.texto('NHAC!', e.hx, 3.1, 0, 1, '#8af05a', 0.8); },
  femur(e, x, z) { e.grande(F.poca, x, 0.06, z, 0.5, 1.6, '#5a1a2a', 0.7); e.grande(F.caveira, x, 0.8, z, 0.4, 1.4, '#f4ecd2', 0.4, { vy: 1.6 }); e.solta(F.osso, x, 0.8, z, '#f4ecd2', 3, { v: 4, s: 0.4, gira: 9 }); },
  pinca(e, x, z, corta) { for (const l of [-1, 1]) e.grande(F.lua, x + l * 1.5, 1.2, z, corta ? 3 : 2.3, corta ? 2.6 : 2, corta ? '#ff2f2f' : '#ff6a3a', 0.35, { vx: -l * 5, rot: l > 0 ? 0 : PI }); e.solta(F.brilho, x, 1.2, z, '#ffd8b0', 7, { v: 6, s: 0.5 }); e.texto(corta ? 'CORTOU!' : 'CLAC!', x, 2.8, z, corta ? 1.1 : 0.8, '#ff8a5a', 0.6); if (corta) e.tremer(0.2); },
  teia(e, x, z) { em(e, (bx, bz) => linha(e, bx, bz, x, z, '#efeaff', 0.14, 0.3)); e.grande(F.teia, x, 0.09, z, 1, 7, '#e8dcff', 3, { rapido: 1 }); e.grande(F.teia, x, 1, z, 0.6, 5.6, '#ff9ad0', 0.6, { rapido: 1, gira: 0.6 }); e.solta(F.bola, x, 1, z, '#ffffff', 8, { v: 4, s: 0.25 }); },
  nuvem(e, x, z, x2, z2) { e.raio(x, z, x2, z2, '#ffe98a'); e.grande(F.raio, x2, 1.5, z2, 1.1, 0.5, '#ffe14d', 0.22); },
  bafo(e, x) { for (let k = 0; k < 9; k++) e.grande(F.chama, x + (random() - 0.5) * 1.6, 0.8, -2 - k * 2.1, 1, 2.6, k % 2 ? '#ff5a1a' : '#ffb02e', 0.55, { vy: 1, atraso: 0.05 + k * 0.05 }); e.grande(F.risco, x, 0.09, -10, 18, 19, '#ff4a10', 1.1, { larg: 0.16 }); e.tremer(0.3); },
  tentaculo(e, x) { // o tentáculo cresce e varre a pista da direita para a esquerda
    for (let k = 0; k < 11; k++) { const a = 1.25 - k * 0.25, T = 0.2; for (let q = 1; q < 8; q++) { const R = q * 1.15, y = 0.9 + sin(q * 0.8) * 0.5; e.grande(F.bola, x + sin(a - q * 0.04) * R, y, -cos(a - q * 0.04) * R, 1.7 - q * 0.15, 1.2 - q * 0.12, q % 2 ? '#b0389a' : '#7a2a8a', T, { atraso: k * 0.022, rapido: 1 }); if (q % 2) e.grande(F.anel, x + sin(a - q * 0.04) * R, y + 0.1, -cos(a - q * 0.04) * R, 0.55, 0.45, '#ffb0e8', T, { atraso: k * 0.022, rapido: 1 }); } }
    for (let k = 0; k < 6; k++) e.grande(F.poca, x + sin(1.1 - k * 0.44) * 6, 0.07, -cos(1.1 - k * 0.44) * 6, 1, 2.4, '#4a1a6a', 0.9, { rapido: 1 }); e.texto('SLAP!', x, 2.2, -7, 1.1, '#ff9ade', 0.6); e.tremer(0.35);
  },
  punho(e, x) { for (let k = 0; k < 8; k++) { e.grande(F.rachadura, x + (k % 2 ? 0.4 : -0.4), 0.07, -1.5 - k * 2.6, 1.4, 4, '#3cf0d0', 1, { rapido: 1, atraso: k * 0.035, rot: k * 1.3 }); if (k % 2) e.solta(F.cristal, x, 0.4, -1.5 - k * 2.6, '#9aa0b0', 4, { v: 3, vy: 4, s: 0.5, gira: 5, atraso: k * 0.035 }); } e.cacos(x, 0.3, -5, '#7b7f8c', 14, 7, 0.35); e.texto('TUM!', x, 2.2, -7, 1.3, '#3cf0d0', 0.6); e.tremer(0.6); clarao(x, 1, -6, '#3cf0d0', 10, 0.4); },
  colher(e, x, z) { e.solta(F.gota, x, 1, z, '#d8802a', 14, { v: 6, s: 0.55 }); e.grande(F.bola, x, 1, z, 1.4, 3, '#ffb04a', 0.25); e.texto('SPLOFT!', x, 2.8, z, 0.9, '#ffc070', 0.6); },
  cajado(e, x, z, total) { if (total) { e.texto(`${total} ALMAS!`, x, 2.4, -7, 1.2, '#8fe0ff', 1.3); e.grande(F.circulo, x, 0.1, 0, 1, 7, '#5cc8ff', 0.9, { gira: 3, rapido: 1, preso: 1 }); return; } const b = e.boca; e.grande(F.chama, x, 1.1, z, 0.7, 0.3, '#8ff0ff', 0.6, { vx: (b.x - x) * 1.6, vz: (b.z - z) * 1.6, vy: 0.4 }); },
  olho(e, x, z, n) { e.grande(F.olho, x, 1.6, z, 0.6 + n * 0.03, 1.4 + n * 0.05, n >= 30 ? '#ff2f4c' : '#ff5af0', 0.35); em(e, (bx, bz) => linha(e, bx, bz, x, z, '#ff5af0', 0.1 + n * 0.012, 0.2)); },
  ferrao(e, x, z, solto) { if (solto) { e.solta(F.bolha, x, 0.8, z, '#9aff3c', 9, { v: 4, s: 0.5, g: -1, T: 0.8 }); e.grande(F.poca, x, 0.07, z, 0.6, 3.4, '#4a9a1a', 0.7, { rapido: 1 }); return; } em(e, (bx, bz) => { linha(e, bx, bz, x, z, '#d07a2a', 0.4, 0.26); linha(e, bx, bz, x, z, '#ffe08a', 0.1, 0.26); }); e.grande(F.gota, x, 1.6, z, 1.8, 0.9, '#9aff3c', 0.4, { rot: PI, vy: -1.4 }); e.solta(F.gota, x, 1, z, '#9aff3c', 8, { v: 4, s: 0.45 }); },
};
export const SKILL_HEROI = {
  priki(e, x) { e.grande(F.espiral, x, 1.2, -1, 0.8, 2.6, '#8a7ae0', 0.35, { gira: 12 }); e.solta(F.nota, x, 1.4, -0.8, '#c9bfe8', 4, { v: 2.5, s: 0.6, g: -1, T: 0.9 }); },
  miss(e, x) { for (let k = 0; k < 22; k++) { const a = k * 0.571; e.grande(F.flor, x + cos(a) * (1.5 + (k % 5) * 1.1), 5 + (k % 3), sin(a) * (1.5 + (k % 5) * 1.1) - 1, 0.9, 0.7, ['#ff7ab8', '#ffe14d', '#ffffff', '#ff4f7a'][k % 4], 0.9, { vy: -5.5, gira: 4, atraso: (k % 6) * 0.03 }); } e.grande(F.circulo, x, 0.09, 0, 2, 14, '#ffd84a', 0.9, { gira: 1.5, rapido: 1 }); e.texto('APLAUSOS!', x, 2.4, -7, 1.2, '#ffd84a', 1.1); clarao(x, 4, -1, '#fff0c0', 14, 0.6); },
  lilika(e, x, z, n) { e.grande(F.chama, x, 2.2, 0, 1, 1.6 + n * 0.25, '#ff4f7a', 0.6, { preso: 1, vy: 0.8 }); e.texto(`VINGANÇA ${n}!`, x, 3.4, 0, 0.8 + n * 0.08, '#ffb84a', 0.8); },
  belladonna(e, x, z) { e.solta(F.flor, x, 1.2, z, '#a060e8', 2, { v: 2, s: 0.5, g: -1, gira: 3, T: 0.7 }); e.grande(F.bolha, x, 1.2, z, 0.3, 0.9, '#a8ff6a', 0.6, { vy: 1.2 }); },
  tempestade(e, x, z) { e.raioCeu(x, z, '#a8d8ff'); e.raioCeu(x, z, '#ffffff'); e.grande(F.anel, x, 0.1, z, 0.6, 3, '#8ac8ff', 0.4); for (let k = 0; k < 6; k++) e.grande(F.gota, x + (random() - 0.5) * 3, 4 + random() * 2, z + (random() - 0.5) * 2, 0.4, 0.35, '#8ab8ff', 0.45, { vy: -9 }); clarao(x, 2, z, '#a8d8ff', 7, 0.25); },
  kiki(e, x) { for (const l of [-1, 1]) e.grande(F.risco, x + l * 0.9, 1.2, 0, 2.2, 0.8, '#ffb04a', 0.3, { rot: PI / 2, larg: 0.16, vx: l * 6 }); e.solta(F.brilho, x, 1, 0, '#ffe08a', 7, { v: 5, s: 0.5 }); e.texto('ERROU!', x, 2.9, 0, 0.9, '#ffb04a', 0.6); },
  blili(e, x, z, abre) { for (let k = 0; k < (abre ? 10 : 3); k++) { const a = random() * 6.28; e.grande(F.nota, x + cos(a) * 0.8, 1.4 + random(), sin(a) * 0.6, 0.4, 1.1, ['#ff7ae0', '#7cf0ff', '#ffe14d'][k % 3], 1, { vx: cos(a) * 3.5, vz: -2 - random() * 5, vy: 1 }); } e.grande(F.anel, x, 0.2, 0, 1, abre ? 16 : 9, '#ff9af0', 0.7); if (abre) e.texto('REFRÃO!', x, 2.4, -7, 1.2, '#ff9af0', 1.1); },
  nikki(e, x) { e.grande(F.circulo, x, 0.1, 0, 1, 8, '#9aff5a', 0.5, { rapido: 1, preso: 1 }); e.solta(F.pena, x, 0.8, 0, '#8ab04a', 12, { v: 8, s: 0.6, gira: 5, T: 0.6 }); e.cacos(x, 0.8, -0.3, '#7a4a22', 9, 7, 0.28); e.texto('TOMA!', x, 3, 0, 0.9, '#9aff5a', 0.6); e.tremer(0.25); },
};
