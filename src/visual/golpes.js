// Efeitos das lutas de chefão e das trombadas dos capangas. Entram na classe Efeitos junto com os outros avisos das regras.
import { F } from './brilhos.js';
import { clarao } from './luz.js';
import { AURA_CHEFE } from './modelos/chefes.js';
import { COR_ALVO } from './modelos/alvos.js';

const LADOS = [-1, 1];
export const GOLPES = {
  trombada(x, z, pegou) { // elite bateu: nela ou no chão
    this.grande(F.rachadura, x, 0.08, Math.min(z, 0.6), 1, 6, '#ffd8a0', 0.9, { rapido: 1 }); this.anel(x, z, 5, pegou ? '#ff4f6c' : '#ffd8a0', 0.4); this.cacos(x, 0.4, z, pegou ? '#ffd0d8' : '#8a7d70', 18, 7, 0.4); this.tremer(pegou ? 0.9 : 0.55); clarao(x, 1.5, z, pegou ? '#ff4f6c' : '#ffd8a0', 10, 0.35);
    this.texto(pegou ? 'POU!' : 'ERROU!', x * 0.8, 3, z, pegou ? 1.4 : 1, pegou ? '#ff6a7c' : '#ffe08a', 0.8);
  },
  falaChefe(d, txt) { this.falando = 0.4 + txt.length * 0.075; },
  versoChefe(d) { this.falando = 2.3; const c = AURA_CHEFE[d.id]; for (let i = 0; i < 12; i++) this.solta(F.nota, (i - 5.5) * 0.9, 5 + (i % 3), -17, c, 1, { v: 1, vz: 4, s: 1.1, g: -1.5, T: 1.8, atraso: i * 0.12 }); },
  passoChefe(b) { const l = (this.pe = -(this.pe || 1)); this.tremer(0.35 + 0.55 * Math.max(0, 1 + b.z / 62)); this.cacos(b.x + l * 2.4, 0.1, b.z + 3, '#8a7d90', 8, 6, 0.4); this.anel(b.x + l * 2.4, b.z + 3, 6, AURA_CHEFE[b.d.id], 0.5); this.solta(F.bola, l * 5, 0.2, -4, '#5a4a62', 3, { v: 1.2, s: 0.9, g: -0.6, T: 0.8 }); },
  chefeChegou(b) { const c = AURA_CHEFE[b.d.id]; this.rugir(b, 1.1); for (let i = -4; i <= 4; i++) this.cacos(i * 1.1, 0.2, b.z + 5, '#8a7d90', 5, 8, 0.45); clarao(0, 6, b.z + 7, c, 30, 1.6); },
  etapaChefe(b) { this.rugir(b, 1); this.parada = 0.22; for (const l of LADOS) for (let i = 0; i < 4; i++) this.cacos(l * 5, 1 + i, -3 - i * 5, '#8a7d90', 7, 6, 0.4); },
  rugir(b, f) { const c = AURA_CHEFE[b.d.id], y = b.d.tam * 3.6; this.tremer(f); for (let k = 0; k < 4; k++) { this.grande(F.anel, b.x, y, b.z + 5, 1, 26, k % 2 ? '#ffffff' : c, 0.9, { atraso: k * 0.16, vz: 9 }); } this.anel(b.x, b.z + 4, 17, c, 0.8); clarao(b.x, 5, b.z + 8, c, 22, 1); },
  chegando(b) { this.rugir(b, 1.1); for (let i = 0; i < 6; i++) this.grande(F.risco, 0, 0.07, -2 - i * 2.4, 4, 9, '#ff2a3c', 0.8, { atraso: i * 0.12, rapido: 1 }); clarao(0, 4, -8, '#ff2a3c', 26, 1.8); },
  furia() { clarao(0, 4, -14, '#ff2a3c', 20, 1.4); },
  exposto(b) { this.solta(F.estrela, b.x, b.d.tam * 3, b.z + 5, '#ffe14d', 22, { v: 7, s: 0.9, gira: 6, T: 0.9 }); clarao(b.x, 5, b.z + 6, '#ffe08a', 14, 0.6); },
  escudoChefe(b) { this.faiscas(b.x + (Math.random() - 0.5) * 5, 3 + Math.random() * 4, b.z + 5, '#cfefff', 3, 4, 0.4, 0.3); },
  unica(d) { const c = AURA_CHEFE[d.id]; this.anel(0, -16, 15, c, 0.7); clarao(0, 4, -14, c, 14, 0.8); this.tremer(0.4); },
  bote(b) { this.tremer(1.1); this.grande(F.rachadura, b.x, 0.08, b.z + 5, 3, 13, '#ffb08a', 1.2, { rapido: 1 }); this.anel(b.x, b.z + 5, 9, '#ffffff', 0.4); this.cacos(b.x, 0.4, b.z + 6, '#8a7d90', 26, 9, 0.5); clarao(b.x, 2, b.z + 6, '#ff6a4a', 14, 0.4); },
  tinta() { for (let i = 0; i < 30; i++) this.solta(F.bola, (Math.random() - 0.5) * 6, 4, -14, '#1a0a24', 1, { v: 4, vz: 12, s: 2.2, T: 1 }); },
  fingiuMorrer(b) { this.parada = 0.5; this.anel(b.x, b.z, 14, '#dff6ff', 0.9); this.cacos(b.x, 3, b.z + 3, '#cfdfe6', 50, 9, 0.5); this.faiscas(b.x, 3, b.z + 3, '#7fe8ff', 60, 9, 0.8, 1.2); },
  voltou(b) { this.rugir(b, 1.1); this.grande(F.caveira, b.x, 7, b.z + 6, 1, 9, '#7fe8ff', 1.2, { rapido: 1 }); },
  chocou(x, z) { this.cacos(x, 0.8, z, '#e8dff0', 16, 6, 0.32); this.texto('CHOCOU!', x, 2.6, z, 0.9, '#ff8aa0', 0.9); },
  comeu(b) { this.solta(F.coracao, b.x, 5, b.z + 5, '#7dff8a', 12, { v: 3, s: 0.8, g: -2, T: 1 }); this.texto('NHAC!', b.x, 6.5, b.z + 6, 1.8, '#7dff8a', 1); this.tremer(0.35); },
  blindou(b) { for (let i = 0; i < 9; i++) this.grande(F.anel, b.x, 1 + i, b.z + 4, 7, 5, '#b5a48a', 0.5, { atraso: i * 0.04 }); this.tremer(0.4); },
  rachou(b) { this.parada = 0.15; this.cacos(b.x, 5, b.z + 5, '#8a8272', 60, 11, 0.7); this.tremer(0.9); clarao(b.x, 5, b.z + 6, '#ff7a1a', 20, 0.8); },
  puxaAr() { this.tremer(0.3); },
  labareda(x) { this.solta(F.chama, x, 0.5, 0, '#ff6a1a', 12, { v: 2.5, s: 1.3, g: -4, T: 0.6 }); this.grande(F.chama, x, 1.4, 0, 2, 4.5, '#ff9a3a', 0.35); clarao(x, 1.5, 0, '#ff6a1a', 10, 0.3); },
  olhando() { this.tremer(0.7); clarao(0, 5, -10, '#ff2a4a', 18, 1); },
  viu(x) { this.grande(F.olho, x, 2.4, 0.4, 3, 1.4, '#ff2a4a', 0.4); this.texto('EU VI!', x, 4, 0, 1.2, '#ff4a5e', 0.7); this.tremer(0.6); },
  chefeMorto(b) {
    const c = AURA_CHEFE[b.d.id]; this.falando = 0; this.cadaver = { id: b.d.id, x: b.x, y: b.y, z: b.z, e: b.d.tam, t: 2.3, T: 2.3 };
    this.parada = 0.9; this.tremer(1.1); clarao(b.x, 5, b.z + 5, '#ffe0a0', 34, 2.2); this.anel(b.x, b.z, 22, '#ffd23c', 1); this.anel(b.x, b.z, 12, '#ffffff', 0.7); this.cacos(b.x, 4, b.z + 3, c, 80, 13, 0.8); this.faiscas(b.x, 4, b.z + 3, '#ffb03c', 120, 13, 1.1, 1.6);
  },
  alvoCaiu(p) { const c = COR_ALVO[p.g]; this.cacos(p.x, 1.2, p.z, c, 26, 8, 0.45); this.solta(F.brilho, p.x, 1.4, p.z, '#fff0c0', 10, { v: 6, s: 0.7, gira: 4 }); this.anel(p.x, p.z, 5, c, 0.45); clarao(p.x, 2, p.z, c, 12, 0.5); this.tremer(0.45); },
};
