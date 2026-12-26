// Os portais de dom: a moldura, a figura girando no meio, quanto vale, e quantos tiros faltam para subir. As regras ficam em regras/objetos.js e regras/dons.js
import * as THREE from 'three';
import { F } from './brilhos.js';
import { clarao } from './luz.js';
import { DONS, PRECOS } from '../conteudo/dons.js';
import { tirosDoDom } from '../regras/dons.js';
import { num } from '../telas/formato.js';

const { sin, cos } = Math, rgb = (h) => new THREE.Color(h).toArray();
// a figura de cada dom, na tela e nos efeitos
export const FIGURA_DOM = { ricochete: F.brilho, gemeo: F.gota, pipoca: F.flor, tomada: F.raio, frio: F.floco, grandao: F.caveira, cara: F.olho, teimosia: F.redemoinho, embalo: F.estrela, disparada: F.seta, fome: F.chama, coracao: F.coracao, vampira: F.lua, medalha: F.planeta, empurrao: F.bolha, rasteira: F.pena, cofre: F.cristal };
const RGB = Object.fromEntries(Object.keys(DONS).map((k) => [k, rgb(DONS[k].cor)]));
const valor = (v) => `+${v < 100 ? v.toFixed(v < 10 ? 2 : 1).replace(/\.?0+$/, '').replace('.', ',') : num(v)}%`;

export function desenharPortal(L, s, p, t) {
  const f = p.flash * 0.6, z = p.z, longe = 1 + Math.max(0, -z) * 0.02, [r, g, b] = RGB[p.g], d = DONS[p.g], fig = FIGURA_DOM[p.g], mau = p.preco;
  L.arco.poe(p.x, 0, z, 1, 0, 0, 0, 0, mau ? 1.3 : 0.7 + r * 0.4, mau ? 0.3 : 0.7 + g * 0.4, mau ? 0.35 : 0.7 + b * 0.4); L.painel.poe(p.x, 0, z, 1, 0, 0, f, 0, r * 0.75, g * 0.75, b * 0.75, 1 + sin(t * 5 + p.x) * 0.02);
  L.chao.poe(F.risco, p.x, 0.05, z + 0.8, 5, 0, 1, 0.55, r, g, b);
  // a figura do dom girando atrás do número, com três satélites
  L.brilhos.poe(fig, p.x, 1.75, z - 0.25, 3 + sin(t * 3) * 0.15, sin(t * 1.3) * 0.25, 1, 0.4, r, g, b); for (let i = 0; i < 3; i++) { const a = t * 1.8 + i * 2.094; L.brilhos.poe(fig, p.x + cos(a) * 2, 1.7 + sin(a * 2) * 0.35, z + sin(a) * 0.7, 0.55, a, 1, 0.95, r, g, b); }
  const txt = valor(p.v), nome = d.nome.toUpperCase();
  L.letras.poe(nome, p.x, 2.62, z + 0.1, Math.min(0.54, 7.2 / nome.length) * longe, 1, 1, 1); L.letras.poe(txt, p.x, 1.72, z + 0.1, (1.25 + p.flash * 0.25) * Math.min(1, 5.5 / txt.length) * longe, 1, 1, 1);
  const cheio = 1 - p.falta / tirosDoDom(p.g, p.sobe); // quantos tiros faltam para subir mais um pouco
  L.letras.poe(p.falta === 1 ? '1 TIRO' : `${num(p.falta)} TIROS`, p.x, 0.72, z + 0.1, (0.44 + p.flash * 0.06) * longe, 1, 0.9, 0.35);
  for (let i = 0; i < 10; i++) { const on = cheio * 10 > i + 0.001; L.pino.poe(p.x + (i - 4.5) * 0.37, 0.12, z + 0.3, 1, 0, 0, on ? 0.45 : 0, 0, on ? 1 : 0.16, on ? 0.8 : 0.1, on ? 0.2 : 0.22); }
  if (!mau) return; // pacto: caveira em cima, fogo dos lados e o preço escrito
  L.pacto.poe(p.x, 4.1 + sin(t * 2.4) * 0.1, z, 1.1, sin(t * 1.7) * 0.35); L.letras.poe(PRECOS[p.preco].curto, p.x, 3.42, z + 0.3, Math.min(0.56, 7.4 / PRECOS[p.preco].curto.length) * longe, 1, 0.32, 0.36);
  for (let i = 0; i < 6; i++) { const q = (t * 0.9 + i / 6) % 1, l = i % 2 ? 1 : -1; L.brilhos.poe(F.chama, p.x + l * 2.28, 3.3 + q * 1.4, z, 0.9 * (1 - q), 0, 1, 1 - q, 1, 0.22, 0.12); }
}

// ---------- o que cada dom faz aparecer quando age ----------
const traco = (e, x, z, a, b, c, larg, T, y = 1.05) => { const d = Math.hypot(a - x, b - z); if (d > 0.1) e.grande(F.risco, (x + a) / 2, y, (z + b) / 2, d * 1.15, d * 1.15, c, T, { rot: Math.atan2(a - x, z - b), larg: larg / d }); };
const cor = (id) => DONS[id].cor;
export const DOM_FX = {
  ricochete(e, x, z, a, b) { traco(e, x, z, a, b, cor('ricochete'), 0.35, 0.16); e.grande(F.brilho, x, 1.05, z, 0.5, 1.4, '#fff3b0', 0.18, { gira: 6 }); },
  gemeo(e) { const { x, y, z } = e.boca; if (!e.freio('gemeo', 0.09)) for (const l of [-1, 1]) e.grande(F.anel, x + l * 0.3, y, z, 0.2, 0.8, cor('gemeo'), 0.16); },
  pipoca(e, x, z) { e.solta(F.flor, x, 0.9, z, '#fff3d0', 5, { v: 4.5, s: 0.55, gira: 6 }); e.solta(F.flor, x, 0.9, z, cor('pipoca'), 3, { v: 3, s: 0.4, gira: 6 }); e.anel(x, z, 2.4, cor('pipoca'), 0.25); clarao(x, 1.2, z, '#ff9a4a', 5, 0.2); },
  tomada(e, x, z, a, b) { e.raio(x, z, a, b, cor('tomada')); e.grande(F.raio, a, 1.5, b, 0.6, 1.3, '#e0d4ff', 0.2, { rot: 0.3 }); },
  frio(e, x, z) { e.grande(F.floco, x, 1, z, 0.4, 1.8, cor('frio'), 0.4, { gira: 2 }); e.solta(F.cristal, x, 0.8, z, '#dff8ff', 4, { v: 2.4, s: 0.35, gira: 3 }); },
  teimosia(e, x) { e.grande(F.redemoinho, x, 1.2, 0.2, 1.6, 3.4, cor('teimosia'), 0.45, { gira: 5, preso: 1 }); e.texto('NEM DOEU!', x, 3, 0, 0.62, '#9fd4ff', 0.9); },
  embalo(e, x) { e.grande(F.estrela, x, 1.3, 0, 1, 4, cor('embalo'), 0.4, { gira: 3, preso: 1 }); e.solta(F.estrela, x, 1.3, 0, cor('embalo'), 8, { v: 5, s: 0.45, gira: 5 }); e.texto('EMBALOU!', x, 3.2, 0, 0.7, cor('embalo'), 0.9); },
  disparada(e, x) { e.solta(F.seta, x, 1.2, 0, cor('disparada'), 7, { v: 2.4, vy: 2, g: 1, s: 0.6, rot: 0 }); },
  fome(e, x) { e.solta(F.chama, x, 1, 0, cor('fome'), 14, { v: 2.6, g: -6, s: 0.7 }); e.anel(x, 0, 3.6, cor('fome'), 0.4); e.texto('MAIS DANO!', x, 3.2, 0, 0.66, cor('fome'), 1); },
  coracao(e, x) { e.grande(F.coracao, x, 1.4, 0.2, 0.6, 3.6, cor('coracao'), 0.6, { preso: 1 }); e.solta(F.coracao, x, 1.4, 0, cor('coracao'), 9, { v: 3, g: -4, s: 0.5 }); e.texto('MAIS VIDA!', x, 3.2, 0, 0.66, '#ff8ab0', 1); },
  vampira(e, x, z) { traco(e, x, z, e.hx, 0, cor('vampira'), 0.22, 0.3); e.solta(F.gota, x, 1, z, cor('vampira'), 4, { v: 1.6, vz: Math.min(9, -z * 1.5), g: 0, s: 0.4, T: 0.5 }); e.grande(F.coracao, e.hx, 2, 0.2, 0.3, 1, '#ff9ab4', 0.35, { vy: 1.5, preso: 1 }); },
  medalha(e, x) { e.grande(F.planeta, x, 2.8, 0, 0.6, 2.6, cor('medalha'), 0.8, { preso: 1, vy: 0.8 }); e.solta(F.brilho, x, 2.4, 0, cor('medalha'), 16, { v: 5, s: 0.6 }); e.texto('MAIS UMA!', x, 3.9, 0, 0.7, cor('medalha'), 1.1); },
  empurrao(e, x, z) { e.grande(F.bolha, x, 1, z + 0.6, 0.5, 2.4, cor('empurrao'), 0.25); e.grande(F.onda, x, 0.1, z, 0.8, 2.6, cor('empurrao'), 0.3, { vz: -7, rot: Math.PI }); },
  rasteira(e, x, z) { if (e.freio('rasteira', 0.05)) return; e.grande(F.espiral, x, 0.12, z, 0.8, 2.4, cor('rasteira'), 0.3, { gira: 9 }); e.solta(F.pena, x, 0.6, z, cor('rasteira'), 3, { v: 3, s: 0.45, gira: 5 }); },
  cofre(e, x, z) { e.solta(F.cristal, x, 1, z, '#8ff0ff', 5, { v: 4, s: 0.45, gira: 5 }); e.solta(F.estrela, x, 1.2, z, '#ffd23c', 5, { v: 4, s: 0.4, gira: 5 }); e.grande(F.coracao, x, 1.6, z, 0.4, 1.3, cor('cofre'), 0.4, { vy: 2 }); },
};
export const AVISOS_DOM = {
  dom(id, x, z, ...a) { if (z > -48) DOM_FX[id]?.(this, x, z, ...a); },
  portalSubiu(p) { this.anel(p.x, p.z, 2, DONS[p.g].cor, 0.22, 1.4); this.solta(FIGURA_DOM[p.g], p.x, 1.7, p.z + 0.3, DONS[p.g].cor, 3, { v: 2.4, s: 0.5, gira: 3, g: 2 }); },
  portal(p) {
    const c = DONS[p.g].cor, f = FIGURA_DOM[p.g]; this.anel(p.x, 0, 4, c, 0.5); this.solta(f, p.x, 1.4, 0, c, 20, { v: 5.5, s: 0.7, gira: 4, T: 0.9 }); this.grande(f, p.x, 1.6, 0.2, 0.8, 5, c, 0.6, { preso: 1 }); clarao(p.x, 1.5, 0, c, 11, 0.5);
    if (p.preco) { this.grande(F.caveira, p.x, 2.6, 0, 0.8, 4.5, '#ff2a3c', 0.9, { vy: 1 }); this.solta(F.chama, p.x, 0.8, 0, '#ff3a2a', 16, { v: 4, g: -5, s: 0.8 }); this.tremer(0.5); }
  },
};
