// O visual do efeito de cada peça de roupa. A chave é o id da peça: s.fx.magia('osso_mao', x, z) chama MAGIAS.osso_mao.
// e = Efeitos (ver efeitos.js). Ferramentas: e.solta (várias figuras voando), e.grande (uma figura que cresce e some),
// e.anel, e.faiscas, e.texto, e.raioCeu, e.tremer e clarao (luz).
import { F } from './brilhos.js';
import { clarao } from './luz.js';
import { AURAS } from './auras.js';

const { sin, cos, PI, random } = Math;
const cores = (id) => [AURAS[id][2], AURAS[id][3]];
// figuras em roda saindo do centro
const roda = (e, fig, x, y, z, n, v, cor, op = {}) => { for (let k = 0; k < n; k++) { const a = k / n * 2 * PI; e.solta(fig, x, y, z, cor, 1, { v: 0, vx: cos(a) * v, vz: sin(a) * v, vy: 1.5, g: 3, rot: PI / 2 - a, ...op }); } };

export const PAUSA = { teia_cabeca: 0.05, estrela_cabeca: 0.14, gelo_mao: 0.03, teia_mao: 0.04, nuvem_mao: 0.04, fogo_mao: 0.05 }; // efeitos que podem vir às dezenas: no máximo um a cada tanto

export const MAGIAS = {
  // ---------- osso ----------
  osso_cabeca(e, x, z) { const [a, b] = cores('osso_cabeca'); e.grande(F.caveira, x, 3.2, z, 3.4, 2.6, a, 0.55, { vy: -3.4 }); e.grande(F.anel, x, 0.1, z, 1, 4.5, b, 0.5); e.solta(F.osso, x, 1, z, a, 7, { v: 5, s: 0.5, gira: 9 }); clarao(x, 2, z, b, 7, 0.4); },
  osso_corpo(e, x, z) { const [a] = cores('osso_corpo'); e.grande(F.anel, x, 0.9, z, 1, 6, a, 0.4); roda(e, F.osso, x, 1, z, 10, 8, a, { s: 0.6, gira: 12, T: 0.5 }); },
  osso_asas(e, x, z) { const [a, b] = cores('osso_asas'); e.grande(F.poca, x, 0.06, z, 0.6, 1.5, '#3a2a50', 1.0); for (const l of [-0.28, 0.28]) { e.grande(F.osso, x + l, 0.5, z, 0.9, 1.0, b, 1, { rot: PI / 2 + l, vy: 0.5 }); e.grande(F.chama, x + l, 1.1, z, 0.4, 0.8, a, 0.9, { vy: 0.4 }); } },
  osso_mao(e, x, z) { const [a, b] = cores('osso_mao'); e.solta(F.osso, x, 1, z, a, 5, { v: 6, s: 0.45, gira: 14 }); e.grande(F.brilho, x, 1, z, 0.6, 2, b, 0.25); },
  // ---------- concha ----------
  concha_cabeca(e, x, z) { const [a, b] = cores('concha_cabeca'); for (const l of [-1, 1]) e.grande(F.lua, x + l * 0.9, 1.3, z, 2.2, 2.0, b, 0.4, { vx: -l * 2, rot: l > 0 ? 0 : PI }); e.solta(F.brilho, x, 1.3, z, a, 6, { v: 4, s: 0.6 }); e.texto('CRÉC!', x, 2.8, z, 0.75, b, 0.6); },
  concha_corpo(e, x, z) { const [a, b] = cores('concha_corpo'); e.grande(F.anel, x, 0.9, z, 1.2, 5, a, 0.45); e.solta(F.gota, x, 1, z, a, 18, { v: 6, s: 0.45 }); e.solta(F.pena, x, 1.5, z, b, 5, { v: 3, s: 0.5, g: 2 }); e.texto('QUÁ!', x, 2.9, z, 1.3, b, 0.9); },
  concha_asas(e, x, z) { const [a, b] = cores('concha_asas'); e.grande(F.bolha, x, 0.9, z, 0.4, 1.4, a, 0.9, { vy: 1.6 }); e.grande(F.brilho, x, 1.2, z, 0.3, 2.2, '#ffffff', 0.5, { gira: 2 }); e.solta(F.brilho, x, 1, z, b, 5, { v: 2, s: 0.4, g: -1 }); },
  concha_mao(e) { const [a, b] = cores('concha_mao'); for (let k = 0; k < 3; k++) e.grande(F.onda, 0, 0.12 + k * 0.05, -1 - k * 1.3, 11.5, 12.5, k ? a : b, 1.1, { vz: -20, larg: 1, }); for (let k = -5; k <= 5; k++) e.solta(F.gota, k, 0.6, -2, b, 3, { v: 2, vz: -14, vy: 4, s: 0.45, T: 0.8 }); clarao(0, 2, -6, a, 8, 0.6); e.tremer(0.25); },
  // ---------- teia ----------
  teia_cabeca(e, x, z) { const [a, b] = cores('teia_cabeca'); e.grande(F.olho, x, 2, z, 0.5, 1.3, a, 0.35, { vy: 1 }); e.grande(F.brilho, x, 1.1, z, 0.4, 1.6, b, 0.2); },
  teia_corpo(e, x, z) { const [a, b] = cores('teia_corpo'); e.grande(F.teia, x, 0.09, z, 3, 17, a, 1.4, { gira: 0.4, rapido: 1 }); e.grande(F.teia, x, 0.12, z, 1, 10, b, 1.1, { gira: -0.6, rapido: 1 }); clarao(x, 2, z, b, 6, 0.5); },
  teia_asas(e, x, z) { const [a, b] = cores('teia_asas'); e.grande(F.poca, x, 0.06, z, 0.4, 1.7, a, 0.7); e.solta(F.bola, x, 0.6, z, b, 6, { v: 3, s: 0.4 }); e.grande(F.redemoinho, x, 0.8, z, 0.3, 1.4, b, 0.35, { gira: 8 }); },
  teia_mao(e, x, z) { const [a] = cores('teia_mao'); e.grande(F.teia, x, 0.1, z, 0.6, 2.6, a, 1.6, { rapido: 1 }); e.grande(F.teia, x, 1.1, z, 0.4, 1.7, '#ffffff', 0.5, { rapido: 1 }); },
  // ---------- nuvem ----------
  nuvem_cabeca(e, x, z) { const [a, b] = cores('nuvem_cabeca'); e.raioCeu(x, z, a); for (let k = -1; k < 2; k++) e.grande(F.bola, x + k * 0.7, 6.4, z, 2.2, 2.6, '#8c96c8', 0.5); e.grande(F.rachadura, x, 0.08, z, 1, 3.4, b, 0.7, { rapido: 1 }); clarao(x, 2, z, a, 8, 0.25); },
  nuvem_corpo(e, x, z, x2, z2) { const [a, b] = cores('nuvem_corpo'); if (x === x2 && z === z2) { e.grande(F.anel, x, 0.9, z, 1, 5, a, 0.35); roda(e, F.raio, x, 1.2, z, 7, 6, b, { s: 0.7, T: 0.4 }); } else { e.raio(x, z, x2, z2); e.grande(F.raio, x2, 1.6, z2, 1.6, 1.1, b, 0.3); } },
  nuvem_asas(e, x, z) { const [a, b] = cores('nuvem_asas'); for (const l of [-1, 1]) { e.solta(F.pena, x + l * 0.9, 1.6, z, a, 3, { v: 1.6, vz: 1.5, s: 0.55, g: 1.2, T: 0.9, gira: 1.5 }); e.grande(F.brilho, x + l * 0.8, 1.5, z, 0.4, 1.4, b, 0.25); } },
  nuvem_mao(e, x, z) { const [a, b] = cores('nuvem_mao'); for (let k = 0; k < 3; k++) e.grande(F.nota, x + (k - 1) * 0.5, 1.6 + k * 0.2, z, 0.4, 0.95, k % 2 ? b : a, 0.7, { vy: 2, vx: (k - 1) * 0.8 }); e.raioCeu(x, z, b); e.grande(F.anel, x, 1, z, 0.5, 2.6, a, 0.3); },
  // ---------- fogo ----------
  fogo_cabeca(e, x, z) { const [a, b] = cores('fogo_cabeca'); for (const l of [-1, 1]) for (let k = 0; k < 5; k++) { const t = k / 4 * 1.5; e.grande(F.chama, x + l * (0.6 + sin(t) * 2.6), 0.9, z - 0.4 - (1 - cos(t)) * 2.2, 1.9 - k * 0.15, 0.5, k % 2 ? b : a, 0.35 + k * 0.06, { vz: -7, rot: -l * (0.5 - t * 0.5) }); } e.grande(F.anel, x, 0.15, z - 1, 2, 10, a, 0.4); e.tremer(0.4); clarao(x, 2, z - 2, a, 11, 0.4); },
  fogo_corpo(e, x) { const [a, b] = cores('fogo_corpo'), T = random() * 6; for (let k = 0; k < 10; k++) { const q = T + k * 0.628; e.grande(F.chama, x + cos(q) * 3, 0.55, sin(q) * 3, 1.2, 0.5, k % 2 ? a : b, 0.5, { vy: 1.4, preso: 1 }); } e.grande(F.anel, x, 0.08, 0, 6, 6.8, a, 0.45, { preso: 1 }); },
  fogo_asas(e, x, z) { const [a, b] = cores('fogo_asas'); for (const l of [-1, 1]) for (let k = 0; k < 4; k++) e.grande(F.chama, x + l * (0.5 + k * 0.3), 1.5 + k * 0.12, z - 0.2, 0.7, 1.3, k % 2 ? a : b, 0.3 + k * 0.05, { rot: -l * 0.7, vz: -3 }); clarao(x, 2, -1, a, 6, 0.3); },
  fogo_mao(e, x, z) { const [a, b] = cores('fogo_mao'); e.solta(F.chama, x, 0.9, z, a, 4, { v: 3.4, s: 0.6, g: -2, T: 0.45 }); e.grande(F.brilho, x, 1, z, 0.5, 2.4, b, 0.25); },
  // ---------- coral ----------
  coral_cabeca(e, x, z) { const [a, b] = cores('coral_cabeca'); for (let k = 0; k < 7; k++) { const q = k * 2.4, d = k ? 1.6 + (k % 3) * 1.6 : 0; e.grande(F.poca, x + cos(q) * d, 0.07 + k * 0.004, z + sin(q) * d, 0.5, 3 + (k % 3), k % 2 ? '#4a1a7a' : a, 1.6, { rot: q, rapido: 1 }); } for (let k = 0; k < 10; k++) e.solta(F.gota, x * 0.5 + e.hx * 0.5, 1.6, -1, k % 2 ? a : b, 1, { v: 3, vz: -12, vy: 4, s: 0.7, T: 0.7 }); },
  coral_corpo(e, x, z) { const [a, b] = cores('coral_corpo'); e.grande(F.bolha, x, 1.2, z, 3.4, 5, a, 0.3, { preso: 1 }); e.solta(F.bolha, x, 1.2, z, a, 14, { v: 5, s: 0.45, g: -2.5, T: 0.9 }); e.solta(F.gota, x, 1.2, z, b, 12, { v: 6, s: 0.35 }); e.texto('PLOC!', x, 2.9, z, 1, a, 0.8); },
  coral_asas(e, x, z) { const [a, b] = cores('coral_asas'); for (const l of [-1, 1]) e.solta(F.bolha, x + l, 1.2, z, l > 0 ? a : b, 6, { v: 1.8, s: 0.35, g: -2, T: 0.9 }); e.grande(F.onda, x, 0.1, z - 1.5, 4, 5, a, 0.5, { vz: -10 }); },
  coral_mao(e, x, z) { const [a, b] = cores('coral_mao'); e.grande(F.poca, x, 0.06, z, 0.8, 2.2, '#1f6a78', 0.8); for (let k = 0; k < 4; k++) { const q = k * 1.571 + 0.5; for (let j = 0; j < 4; j++) e.grande(F.bola, x + cos(q) * (0.9 - j * 0.16), 0.3 + j * 0.42, z + sin(q) * (0.9 - j * 0.16), 0.95 - j * 0.12, 0.6, j % 2 ? b : a, 0.55 + j * 0.05); e.grande(F.gota, x + cos(q) * 0.35, 2, z + sin(q) * 0.35, 0.6, 0.4, a, 0.7); } },
  // ---------- pedra ----------
  pedra_cabeca(e, x, z) { const [a, b] = cores('pedra_cabeca'); e.grande(F.runa, x, 2.7, z, 0.8, 2.4, a, 0.6, { preso: 1 }); e.cacos(x, 2, z, '#8f959c', 9, 5, 0.3); e.grande(F.anel, x, 1.4, z, 0.8, 3.4, b, 0.35); e.texto('CABEÇA DURA', x, 3.6, z, 0.65, b, 0.8); },
  pedra_corpo(e, x, z) { const [a, b] = cores('pedra_corpo'); for (let k = 0; k < 9; k++) { const q = (k / 8 - 0.5) * 2.2, d = 2.2 + (k % 3) * 1.3; e.grande(F.cristal, x + sin(q) * d, 0.7, z + 3.4 - cos(q) * d, 0.5, 2.6 - (k % 3) * 0.4, k % 2 ? '#aeb6bd' : a, 0.75, { rot: -q * 0.4, larg: 0.8, rapido: 1 }); } e.grande(F.rachadura, x, 0.08, z, 2, 10, b, 0.9, { rapido: 1 }); e.cacos(x, 0.3, z, '#7b7f8c', 10, 7, 0.35); e.tremer(0.35); },
  pedra_asas(e, x, z) { const [a, b] = cores('pedra_asas'); e.grande(F.rachadura, x, 0.07, z, 1, 3.2, b, 0.6); e.grande(F.runa, x, 2.4, z, 0.6, 1.8, a, 0.5); e.cacos(x, 1.4, z, '#676e77', 6, 4, 0.25); e.tremer(0.2); },
  pedra_mao(e, x, z) { const [a, b] = cores('pedra_mao'); e.grande(F.rachadura, x, 0.09, z, 3, 14, a, 1.1, { rapido: 1 }); for (let k = 0; k < 3; k++) e.grande(F.anel, x, 0.12 + k * 0.05, z, 1, 9 + k * 3, k ? b : a, 0.4 + k * 0.14); roda(e, F.cristal, x, 0.4, z, 9, 5, b, { s: 0.7, vy: 6, g: 14 }); e.tremer(0.55); },
  // ---------- doce ----------
  doce_cabeca(e, x, z) { const [a, b] = cores('doce_cabeca'); e.grande(F.bola, x, 6.5, z, 2.6, 2.6, a, 0.45, { vy: -13 }); e.grande(F.pena, x + 0.2, 7.8, z, 1.1, 1.1, '#6fae3a', 0.45, { vy: -13, rot: -0.5 }); e.grande(F.poca, x, 0.07, z, 0.5, 4.6, b, 1.3, { atraso: 0.4, rapido: 1 }); e.solta(F.coracao, x, 0.8, z, a, 9, { v: 6, s: 0.6, atraso: 0.42 }); },
  doce_corpo(e, x, z) { const [a, b] = cores('doce_corpo'), q = random() * 6; e.grande(F.flor, x + cos(q) * 2.8, 0.5, sin(q) * 2.8, 0.3, 0.8, a, 0.6, { gira: 2, vy: 0.8 }); e.grande(F.coracao, x - cos(q) * 2.4, 0.5, -sin(q) * 2.4, 0.25, 0.6, b, 0.6, { vy: 0.8 }); },
  doce_asas(e, x, z) { const [a, b] = cores('doce_asas'); e.solta(F.coracao, x, 1, z, a, 4, { v: 2, s: 0.5, g: -2, T: 0.9 }); e.grande(F.redemoinho, x, 1, z, 0.4, 1.5, b, 0.5, { gira: 5 }); e.grande(F.coracao, e.hx, 2.4, 0.2, 0.4, 1.1, '#ff5a8a', 0.7, { vy: 1.3, preso: 1 }); },
  doce_mao(e, x, z, forca = 1) { const [a, b] = cores('doce_mao'); e.grande(F.espiral, x, 0.08, z, 1.5, 3 + forca * 2.4, a, 0.7, { gira: 9, preso: 1 }); e.grande(F.redemoinho, x + 0.6, 1.8, z, 0.5, 1.1, b, 0.45, { gira: 12, preso: 1 }); },
  // ---------- gelo ----------
  gelo_cabeca(e, x, z) { const [a, b] = cores('gelo_cabeca'); e.grande(F.floco, x, 2.6, z, 0.6, 2.2, a, 0.45, { gira: 3, preso: 1 }); e.solta(F.cristal, x, 2.2, z, b, 6, { v: 3.5, s: 0.4 }); },
  gelo_corpo(e, x, z) { const [a, b] = cores('gelo_corpo'); for (let k = 0; k < 34; k++) { const q = (random() - 0.5) * 0.9; e.solta(k % 3 ? F.floco : F.bola, x, 1.5, z - 0.4, k % 2 ? a : b, 1, { v: 0.6, vx: sin(q) * 15 * (0.4 + random()), vz: -cos(q) * 15 * (0.4 + random() * 0.9), vy: 0.8, g: 0.6, s: 0.75, gira: 4, T: 0.95 }); } e.texto('ATCHIM!', x, 3.1, z, 1.35, a, 1); e.recuo = 1.6; clarao(x, 2, -4, b, 8, 0.5); },
  gelo_asas(e, x, z) { const [a, b] = cores('gelo_asas'); e.grande(F.circulo, x, 0.08, z, 0.6, 3, b, 0.8, { gira: 3 }); e.grande(F.chama, x, 1.2, z, 0.6, 1.8, a, 0.8, { vy: 1.8 }); e.solta(F.cristal, x, 0.8, z, a, 6, { v: 2, s: 0.45, g: -2, T: 0.8 }); },
  gelo_mao(e, x, z) { const [a, b] = cores('gelo_mao'); e.solta(F.cristal, x, 1, z, a, 9, { v: 6, s: 0.6, gira: 5, g: 16 }); e.grande(F.floco, x, 1.2, z, 1, 2.4, b, 0.3, { gira: 2 }); },
  // ---------- estrela ----------
  estrela_cabeca(e, x, z) { const [a, b] = cores('estrela_cabeca'); e.grande(F.circulo, x, 0.1, z, 2.6, 1.6, a, 0.32, { gira: 5 }); e.grande(F.anel, x, 1.2, z, 2.2, 0.9, b, 0.3); },
  estrela_corpo(e, x, z) { const [a, b] = cores('estrela_corpo'); e.raio(e.hx, 0, x, z, b); e.solta(F.estrela, x, 0.9, z, a, 7, { v: 4, s: 0.5, gira: 5 }); e.grande(F.bolha, e.hx, 1.1, 0, 3.4, 5.2, b, 0.4, { preso: 1 }); },
  estrela_asas(e, x, z) { const [a, b] = cores('estrela_asas'); e.grande(F.estrela, x + 5, 9, z - 4, 1.8, 1.4, b, 0.5, { vx: -10, vy: -17, vz: 8, gira: 8 }); for (let k = 1; k < 7; k++) e.grande(k % 2 ? F.bola : F.estrela, x + 5 + k * 0.45, 9 + k * 0.75, z - 4 - k * 0.35, 1.5 - k * 0.16, 0.4, k % 2 ? a : b, 0.5, { vx: -10, vy: -17, vz: 8 }); e.grande(F.anel, x, 0.1, z, 0.5, 4.5, a, 0.9); },
  estrela_mao(e, x, z) { const [a, b] = cores('estrela_mao'); e.grande(F.planeta, x, 2.4, z, 0.5, 1.6, a, 0.7, { gira: 0.5 }); e.solta(F.brilho, x, 1.2, z, b, 6, { v: 4, s: 0.5, g: 0 }); },
  // ---------- segredo ----------
  segredo_cabeca(e, x, z) { const [a, b] = cores('segredo_cabeca'); for (let k = 0; k < 4; k++) e.grande(F.anel, x, 1.7, z, 1, 14 + k * 8, k % 2 ? b : a, 0.7 + k * 0.2); for (let k = 0; k < 16; k++) { const q = (k / 15 - 0.5) * 2.4; e.solta(F.nota, x, 1.8, z, k % 2 ? a : b, 1, { v: 0, vx: sin(q) * 13, vz: -cos(q) * 13, vy: 1.4, g: 0, s: 0.7, T: 1.3 }); } e.texto('PSST... PRILILI...', x * 0.6, 3.5, z, 0.8, a, 1.5); },
  segredo_corpo(e, x, z) { const [a, b] = cores('segredo_corpo'); for (let k = 0; k < 2; k++) e.grande(F.letraZ, x + 0.5 + k * 0.5, 2.3 + k * 0.5, z, 0.3, 0.75 + k * 0.2, k ? b : a, 1, { vy: 1, vx: 0.6, preso: 1 }); e.grande(F.lua, x - 0.8, 2.5, z, 0.3, 0.8, a, 0.9, { vy: 0.6, preso: 1 }); },
  segredo_asas(e, x, z) { const [a, b] = cores('segredo_asas'); e.grande(F.chama, x, 1, z, 0.4, 1.7, a, 0.7, { vy: 2 }); e.solta(F.brilho, x, 1, z, b, 6, { v: 2, s: 0.45, g: -2, T: 0.9 }); },
  segredo_mao(e, x, z) { const [a, b] = cores('segredo_mao'); for (let k = 0; k < 5; k++) { const q = k * 1.257; e.grande(F.bola, x + cos(q) * 0.4, 1 + sin(q) * 0.3, z, 1.4, 2.4, k % 2 ? '#c8b0e0' : '#f0e0ff', 0.45, { vx: cos(q) * 1.5, vy: 0.8 }); } e.solta(F.estrela, x, 1.2, z, a, 7, { v: 5, s: 0.5, gira: 6 }); e.texto('PUF!', x, 2.6, z, 0.9, b, 0.7); },
};

// Relíquias: a figura e a cor de cada uma. As que agem num instante mostram na hora; as outras acenam de vez em quando.
export const RELIQUIA = {
  polvora: ['chama', '#ff8a2a'], vampiro: ['gota', '#ff2f4a'], fenix: ['pena', '#ff8a2a'], porquinho: ['coracao', '#ff9ab8'], dado: ['cristal', '#ffffff'], cafe: ['redemoinho', '#c89060'], halter: ['osso', '#b8c4d8'], espelho: ['cristal', '#b8f0ff'],
  escudo: ['anel', '#a8d0ff'], geladeira: ['floco', '#8fe0ff'], megafone: ['nota', '#ffe14d'], colete: ['cristal', '#c0c8d8'], pimenta: ['chama', '#ff3a1a'], trevo: ['flor', '#4fe06a'], furadeira: ['raio', '#ffc93c'], algoz: ['caveira', '#ff5a5a'],
};
