// Faíscas, cacos, números de dano, moedas voando, raios e tremores.
// Cada função aqui responde a um aviso que as regras mandam (s.fx.nome).
import { MIMOS } from '../conteudo/mimos.js';
import { RUNAS } from '../conteudo/runas/index.js';
import { JOIAS, valorJoia } from '../conteudo/joias.js';
import { MAGIAS, PAUSA, RELIQUIA } from './magias.js';
import { ARCO, COR_RUNA } from './arsenal.js';
import * as THREE from 'three';
import { F } from './brilhos.js';
import { GOLPES } from './golpes.js';
import { SKILL_MONTARIA, caiuMontaria } from './montarias.js';
import { SKILL_TALENTO } from './talentos.js';
import { CARA, SKILL, SKILL_HEROI, PAUSA_ARMA } from './armas.js';
import { clarao } from './luz.js';
import { num } from '../telas/formato.js';
import { AVISOS_TAREFA } from './tarefas.js';
import { AVISOS_MARCHA } from './marcha.js';
import { AVISOS_DOM } from './portais.js';
import { INIMIGOS } from '../conteudo/inimigos/index.js';

const COR = {}; // guarda as cores já convertidas
const cor = (h) => { if (!COR[h]) { const c = new THREE.Color(h); COR[h] = [c.r, c.g, c.b]; } return COR[h]; };
const rnd = (a, b) => a + Math.random() * (b - a);
const COR_EFEITO = Object.fromEntries(Object.values(RUNAS).map((r) => [r.idx, COR_RUNA[r.id][0]]));

class Fila { // memória fixa, reaproveitada em círculo
  constructor(max, campos) { this.max = max; this.i = 0; for (const c of campos) this[c] = new Float32Array(max); this.t = new Float32Array(max); }
  novo(o) { const i = this.i; this.i = (i + 1) % this.max; for (const k in o) this[k][i] = o[k]; return i; }
}

export class Efeitos {
  constructor() {
    this.fa = new Fila(1700, ['x', 'y', 'z', 'vx', 'vy', 'vz', 'T', 'r', 'g', 'b', 's', 'k', 'a', 'va', 'G', 'at']); // k = figura, a = giro, G = gravidade, at = espera para aparecer
    this.gr = new Fila(420, ['x', 'y', 'z', 'vx', 'vy', 'vz', 'T', 'r', 'g', 'b', 's0', 's1', 'k', 'a', 'va', 'la', 'p', 'at', 'q']); // figuras grandes: crescem de s0 a s1
    this.ca = new Fila(500, ['x', 'y', 'z', 'vx', 'vy', 'vz', 'T', 'r', 'g', 'b', 's', 'a']);
    this.calada = 0; this.nu = new Fila(130, ['x', 'y', 'z', 'T', 's', 'r', 'g', 'b']); this.nuTxt = new Array(130).fill('');
    this.mo = new Fila(260, ['x', 'y', 'z', 'vx', 'vy', 'vz', 'e']);
    this.an = new Fila(40, ['x', 'z', 'R', 'T', 'r', 'g', 'b', 'y']);
    this.ri = new Fila(60, ['x', 'z', 'x2', 'z2', 'T', 'r', 'g', 'b', 'ceu']);
    this.t = 0; this.ultima = {};
    this.fant = new Fila(80, ['x', 'z', 'k', 'e', 'f']);
    this.treme = 0; this.parada = 0; this.recuo = 0; this.vivos = 0; this.aoPegarMoeda = null; this.hx = 0;
    this.boca = { x: 0, y: 1.2, z: -1.2 }; // a ponta do cano (ver Arsenal.empunhar)
    this.falando = 0; this.cadaver = null; // o chefão: quanto falta da fala, e o que sobrou dele depois de morto
  }

  faiscas(x, y, z, h, q, f = 4, s = 0.35, T = 0.45) {
    const c = cor(h);
    for (let i = 0; i < q; i++) this.fa.novo({ x, y, z, vx: rnd(-f, f), vy: rnd(0, f * 1.3), vz: rnd(-f, f), t: T * rnd(0.6, 1), T, r: c[0], g: c[1], b: c[2], s: s * rnd(0.6, 1.2), k: 0, a: 0, va: 0, G: 7, at: 0 });
  }
  // várias figuras voando. v = espalha para todo lado; vx, vy, vz = empurrão fixo; g = gravidade (negativa sobe)
  solta(k, x, y, z, h, q, { v = 4, vx = 0, vy = 0, vz = 0, g = 7, s = 0.5, T = 0.6, gira = 0, rot = null, atraso = 0 } = {}) {
    const c = cor(h);
    for (let i = 0; i < q; i++) this.fa.novo({ x, y, z, vx: vx + rnd(-v, v), vy: vy + rnd(0, v * 1.2), vz: vz + rnd(-v, v), t: T * rnd(0.7, 1), T, r: c[0], g: c[1], b: c[2], s: s * rnd(0.75, 1.2), k, a: rot ?? (gira ? rnd(0, 6) : rnd(-0.3, 0.3)), va: gira * (Math.random() < 0.5 ? -1 : 1), G: g, at: atraso });
  }
  // uma figura só, que muda de tamanho e some. preso = anda com a Prilili; rapido = cresce de uma vez e fica
  grande(k, x, y, z, s0, s1, h, T, { vx = 0, vy = 0, vz = 0, rot = 0, gira = 0, larg = 1, preso = 0, atraso = 0, rapido = 0 } = {}) {
    const c = cor(h); this.gr.novo({ x: preso ? x - this.hx : x, y, z, vx, vy, vz, t: T, T, r: c[0], g: c[1], b: c[2], s0, s1, k, a: rot, va: gira, la: larg, p: preso, at: atraso, q: rapido });
  }
  raioCeu(x, z, h) { const c = cor(h); this.ri.novo({ x: x + rnd(-1.5, 1.5), z, x2: x, z2: z, t: 0.2, T: 0.2, r: c[0], g: c[1], b: c[2], ceu: 1 }); }
  freio(id, T) { if (this.t - (this.ultima[id] || 0) < T) return true; this.ultima[id] = this.t; }
  arma(id, x, z, ...a) { if (z > -48 && !(PAUSA_ARMA[id] && this.freio('arma ' + id, PAUSA_ARMA[id]))) SKILL[id](this, x, z, ...a); }
  heroi(id, x, z, ...a) { if (z > -48 && !(id === 'belladonna' && this.freio(id, 0.1))) SKILL_HEROI[id]?.(this, x, z, ...a); }
  talento(id, x, z, ...a) { if (z > -48) SKILL_TALENTO[id](this, x, z, ...a); }
  montaria(id, x, z, ...a) { SKILL_MONTARIA[id](this, x, z, ...a); }
  montariaCaiu(id, x, z) { caiuMontaria(this, id, x, Math.max(z, -20)); }
  ergueCauda(x, z) { this.grande(F.gota, x, 3.2, z, 0.4, 1.6, '#9aff3c', 0.7, { rot: Math.PI }); this.grande(F.anel, x, 0.1, z, 1, 4, '#9aff3c', 0.6); }
  ferroada(px, ex, ez) { const d = Math.hypot(px - ex, ez); for (const [l, c] of [[0.5, '#5aa81c'], [0.16, '#e8ff9a']]) this.grande(F.risco, (px + ex) / 2, 1.6, ez / 2, d * 1.1, d * 1.1, c, 0.3, { rot: Math.atan2(px - ex, -ez), larg: l / d }); this.solta(F.gota, px, 0.5, 0, '#9aff3c', 12, { v: 5, s: 0.5 }); this.grande(F.poca, px, 0.07, 0, 0.6, 2.6, '#4a9a1a', 0.7, { rapido: 1 }); this.tremer(0.35); }
  escorpiaoCaiu(x, z) { this.cacos(x, 0.8, z, '#a8541c', 22, 8, 0.4); this.solta(F.gota, x, 1, z, '#9aff3c', 18, { v: 7, s: 0.6, T: 0.9 }); this.grande(F.caveira, x, 1.4, z, 1, 3, '#9aff3c', 0.9, { vy: 1.4 }); this.anel(x, z, 6, '#ffc93c', 0.5); clarao(x, 2, z, '#9aff3c', 9, 0.5); this.tremer(0.5); }
  magia(id, ...a) { if (PAUSA[id]) { if (this.t - (this.ultima[id] || 0) < PAUSA[id]) return; this.ultima[id] = this.t; } if (a[1] > -48) MAGIAS[id](this, ...a); }
  reliquia(id, x, z) { const [f, c] = RELIQUIA[id]; this.solta(F[f], x, 1, z, c, 3, { v: 1.6, s: 0.5, g: -2, T: 0.8 }); this.grande(F[f], x, 1.4, z, 0.3, 1, c, 0.6, { vy: 1.4 }); }
  cacos(x, y, z, h, q, f = 4, s = 0.28) {
    const c = cor(h);
    for (let i = 0; i < q; i++) { const l = rnd(0.7, 1.15); this.ca.novo({ x, y, z, vx: rnd(-f, f), vy: rnd(2, f * 1.6), vz: rnd(-f, f * 0.6), t: rnd(0.5, 0.9), T: 0.9, r: c[0] * l, g: c[1] * l, b: c[2] * l, s: s * rnd(0.5, 1.2), a: rnd(0, 6) }); }
  }
  anel(x, z, R, h, T = 0.35, y = 0.12) { const c = cor(h); this.an.novo({ x, z, R, t: T, T, r: c[0], g: c[1], b: c[2], y }); }
  // Palavra solta (POU!, NHAC!...) só uma por vez, com respiro: muita ao mesmo tempo vira poluição. Número não entra nessa conta
  texto(txt, x, y, z, s, h, T = 0.7) { if (/[A-Z]{2}/.test(txt)) { if (this.t < this.calada && s < 1.3) return; this.calada = this.t + 1.6; s = Math.min(s, 1.2) * 0.8; } const c = cor(h), i = this.nu.novo({ x, y, z, s, t: T, T, r: c[0], g: c[1], b: c[2] }); this.nuTxt[i] = txt; }
  tremer(f) { this.treme = Math.min(1.1, Math.max(this.treme, f)); }

  // ---------- avisos das regras ----------
  acerto(x, y, z, dano, crit, w, vale = 1) { // a vida já aparece em cima do monstro: aqui só salta o que é crítico, efeito ou um ou outro
    if (z < -48) return;
    if (vale > 1.05 && !this.freio('forte', 0.05)) { this.grande(F.brilho, x, y, z + 0.4, 0.3, 1.1, '#fff0b0', 0.16); this.solta(F.risco, x, y, z + 0.3, '#ffb040', 3, { v: 7, s: 0.4, T: 0.22 }); } // elemento certo: estala
    else if (vale < 0.95 && !this.freio('fraco', 0.09)) this.grande(F.anel, x, y, z + 0.4, 0.25, 0.8, '#6a7486', 0.2, { rapido: 1 }); // elemento errado: só faz plim
    if (!crit || this.freio('numero', 0.09)) return; const c = w > 127 ? COR_EFEITO[w - 128] : null;
    this.texto(num(Math.max(1, dano)), x + rnd(-0.4, 0.4), y + rnd(0.1, 0.5), z + 0.4, crit ? 1.0 : 0.5, crit ? '#ffd23c' : c || '#ffe8c8', crit ? 0.8 : 0.5);
    if (Math.random() < 0.5) this.faiscas(x, y, z + 0.3, c || '#ffd8a0', 2, 3, 0.25, 0.25);
  }
  // ---------- runas ----------
  portao() { clarao(0, 4, -30, '#ff9ae8', 14, 0.9); }
  sorteou() { this.solta(F.brilho, 0, 2, -12, '#ffe14d', 26, { v: 7, s: 0.7, gira: 4, T: 0.7 }); this.tremer(0.15); }
  runa(id, q) {
    const [a, b, , f] = COR_RUNA[id]; this.solta(F[f], this.hx, 1.4, -0.6, a, 22, { v: 6, s: 0.7, gira: 3, T: 1 }); this.grande(F.circulo, this.hx, 0.1, -0.4, 1, 6, a, 1, { gira: 3, preso: 1, rapido: 1 }); this.anel(this.hx, -0.4, 4.5, b, 0.5); this.faiscas(this.hx, 1.2, -0.6, a, 34, 6, 0.55, 0.8); clarao(this.hx, 2, -1, a, 11, 0.5);
    this.texto(RUNAS[id].nome.toUpperCase() + (q > 1 ? ` ×${q}!` : '!'), this.hx * 0.4, 4.1, 0, q > 1 ? 1.15 : 0.95, a === '#ffffff' ? '#ffd23c' : a, 1.4);
  }
  joiaUnica(id) { const [a, b, , f] = COR_RUNA[id]; for (let k = 0; k < 2; k++) this.grande(F.circulo, this.hx, 0.1, 0.2, 1, 9 - k * 3, k ? b : a, 1.4, { gira: k ? -3 : 2, preso: 1, rapido: 1 }); this.solta(F[f], this.hx, 1.4, 0, b, 34, { v: 8, s: 0.8, gira: 3, T: 1.2 }); this.anel(this.hx, 0.2, 6, '#ff7ae0', 0.7); this.anel(this.hx, 0.2, 3.5, '#ffe27a', 0.6); this.faiscas(this.hx, 1.2, 0, '#ffb0f0', 70, 8, 0.7, 1.1); clarao(this.hx, 2, 0, '#ff9ae8', 14, 0.9); this.tremer(0.5); }
  joia(id, v) { const j = JOIAS[id]; this.anel(this.hx, 0, 3.6, j.cor, 0.45); this.solta(F.cristal, this.hx, 1.6, 0, j.cor, 7, { v: 3.4, s: 0.5, gira: 4, T: 0.8 }); this.texto(`${valorJoia(id, v)} ${j.txt.toUpperCase()}`, this.hx * 0.6, 3.3, 0, 0.62, j.cor, 1.1); }
  cutucao(x, z, joia) { this.grande(joia ? F.olho : F.brilho, x, 1.5, z + 0.3, 0.4, joia ? 1.9 : 1.4, '#ff6ab0', 0.3); this.faiscas(x, 1.2, z + 0.3, '#ff9ad0', 5, 5, 0.4, 0.3); }
  eco(x, z) { if (z < -40 || Math.random() < (this.vivos > 60 ? 0.6 : 0.2)) return; this.grande(F.anel, x, 1.1, z + 0.2, 0.4, 2.2, '#8a7aff', 0.32); }
  catapora(x, z) { this.solta(F.bola, x, 1, z, '#a8f05a', 8, { v: 3, s: 0.5, g: 1, T: 0.7 }); this.grande(F.anel, x, 0.2, z, 0.6, 4, '#a8f05a', 0.4); }
  churrasco(x, z) { this.solta(F.chama, x, 0.9, z, '#ff7a24', 6, { v: 2.4, s: 0.9, g: -3, T: 0.6 }); this.grande(F.caveira, x, 1.6, z, 0.4, 1.2, '#ffb03c', 0.5, { vy: 1.4 }); }
  troco(x, R) { this.grande(F.circulo, x, 0.1, 0, 1, R * 2, '#4fe06a', 0.6, { gira: 3, rapido: 1 }); this.anel(x, 0, R, '#ffd24a', 0.4); this.solta(F.brilho, x, 1.2, 0, '#ffd24a', 18, { v: R, s: 0.6, gira: 5, T: 0.6 }); this.texto('TOMA O TROCO!', x * 0.6, 3.6, 0, 0.8, '#ffd24a', 0.9); }
  raiva(n) { if (n > 1 && Math.random() < 0.8) return; this.grande(F.anel, this.hx, 0.6, 0, 1, 3.4, '#ff2a3a', 0.3, { preso: 1 }); }
  moeda(x, z, q) {
    for (let i = 0; i < Math.min(q, 14); i++) this.mo.novo({ x, y: 0.7, z, vx: rnd(-1.8, 1.8), vy: rnd(4, 7), vz: rnd(-1.5, 1.5), t: 3, e: q > 14 ? 1.5 : 1 });
  }
  casca(x, z, resta) { this.faiscas(x, 1, z + 0.4, '#bfe4ff', resta ? 3 : 8, 4, 0.35, 0.3); if (!resta) this.cacos(x, 1, z, '#8fa3bd', 9, 5, 0.32); }
  morte(tipo, x, z, elite, escala = 1) {
    const d = INIMIGOS[tipo], c = d.cor, y = d.voa ? 1.3 : 0.8, muito = this.vivos > 220;
    this.fant.novo({ x, z, k: tipo, e: escala, f: Math.random() * 6, t: 0.16 });
    this.cacos(x, y, z, c, elite ? 24 : muito ? 2 : 5, elite ? 7 : 4, elite ? 0.5 : 0.28);
    this.faiscas(x, y, z, c, elite ? 20 : muito ? 1 : 3, 3.5, 0.5);
    if (elite) { this.anel(x, z, 6, '#ffc93c', 0.5); this.tremer(0.5); clarao(x, 2, z, '#ffc93c', 9, 0.5); }
  }
  explosao(x, z, r) {
    this.anel(x, z, r * 1.25, '#ffb04a', 0.3); this.faiscas(x, 0.8, z, '#ff7a24', 9, r * 2.6, r * 0.55, 0.45); this.faiscas(x, 0.6, z, '#ffe08a', 5, r * 1.6, r * 0.8, 0.28);
    this.cacos(x, 0.4, z, '#6a5548', 3, 5, 0.22); clarao(x, 1.6, z, '#ff8a3c', 7, 0.28); this.tremer(z > -12 ? 0.32 : 0.14);
  }
  nevasca(x, z, r, evo) { if (evo) { this.grande(F.circulo, x, 0.1, z, r * 0.6, r * 2, '#5cc8ff', 0.9, { gira: 2, rapido: 1 }); for (let k = 0; k < 12; k++) { const a = k * 0.5236; this.grande(F.cristal, x + Math.cos(a) * r * 0.8, 1, z + Math.sin(a) * r * 0.8, 0.6, 2.6, '#c8f4ff', 0.7, { rapido: 1 }); } } this.solta(F.floco, x, 1, z, '#dff8ff', evo ? 34 : 18, { v: r * 1.2, s: evo ? 0.8 : 0.6, gira: 3, T: 0.8, g: 3 }); this.anel(x, z, r, '#5cc8ff', 0.5); this.anel(x, z, r * 0.6, '#7fb8ff', 0.35); this.faiscas(x, 0.8, z, '#bff2ff', 26, r * 1.5, 0.45, 0.6); clarao(x, 1.5, z, '#8fdcff', 5, 0.35); }
  raio(x, z, x2, z2, h = '#9e80ff') { const c = cor(h); this.ri.novo({ x, z, x2, z2, t: 0.16, T: 0.16, r: c[0], g: c[1], b: c[2], ceu: 0 }); this.faiscas(x2, 1.1, z2, '#b9a4ff', 4, 4, 0.5, 0.25); clarao(x2, 1.4, z2, '#9a7cff', 4, 0.15); }
  disparo(tipo, x, arma) { // clarão na ponta do cano, da cor da arma
    if (tipo === 6) return; const m = this.boca, c = cor((CARA[arma] || CARA.pistolinha).cores[tipo ? 1 : 0]); this.recuo = 1; x = m.x;
    this.fa.novo({ x, y: m.y, z: m.z - 0.1, vx: 0, vy: 0, vz: -2, t: 0.07, T: 0.07, r: c[0], g: c[1], b: c[2], s: tipo === 2 ? 2 : 1.3, k: 0, a: 0, va: 0, G: 0, at: 0 }); this.fa.novo({ x, y: m.y, z: m.z - 0.1, vx: 0, vy: 0, vz: -2, t: 0.06, T: 0.06, r: 1, g: 0.95, b: 0.8, s: 0.95, k: F.brilho, a: rnd(0, 3), va: 0, G: 0, at: 0 });
    if (tipo === 7) this.solta(F.bolha, x, m.y, m.z, '#a8f0ff', 3, { v: 1.4, s: 0.3, g: -2, T: 0.7 }); if (tipo === 8) this.solta(F.pena, x, m.y, m.z, '#ffffff', 5, { v: 2.4, s: 0.42, g: 1.5, gira: 2, T: 0.9 });
  }
  contato(x, z) { this.cacos(x, 0.9, z, '#ffd0d8', 4, 4); this.faiscas(x, 1, z, '#ff4f6c', 5, 4, 0.5, 0.3); }
  mimo(p) { const { cor: c, aviso } = MIMOS[p.g]; this.anel(p.x, 0, p.g === 'rosario' ? 18 : 5, c, 0.7); this.faiscas(p.x, 1, 0, c, 44, 7, 0.6, 0.9); clarao(p.x, 2, p.g === 'rosario' ? -6 : 0, c, p.g === 'rosario' ? 26 : 9, 0.7); this.texto(aviso, this.hx * 0.5, 3.6, 0, 0.95, c, 1.3); if (p.g === 'rosario') this.tremer(0.9); }
  dor(d, parte = 0.1) { this.texto('-' + num(d), this.hx, 2.7, 0.3, 1, '#ff4f5e', 0.8); this.tremer(0.28 + Math.min(0.6, parte)); }
  bloqueio() { this.anel(this.hx, 0, 2.4, '#cfe8ff', 0.3, 1); this.texto('BLOQUEOU', this.hx, 2.8, 0, 0.8, '#cfe8ff'); }
  fenix() { this.anel(this.hx, 0, 12, '#ff9a3c', 0.8); this.faiscas(this.hx, 1, 0, '#ff9a3c', 80, 9, 0.9, 1.1); this.tremer(1); clarao(this.hx, 2, 0, '#ff9a3c', 14, 1); }
  fim() { this.cacos(this.hx, 1, 0, '#ff7d98', 26, 6, 0.34); this.faiscas(this.hx, 1.2, 0, '#ff8fc0', 50, 6, 0.6, 1.2); this.tremer(0.9); }
  nivel() { this.anel(this.hx, 0, 4.5, '#ff8fd0', 0.55); this.faiscas(this.hx, 1, 0, '#ffb0e0', 30, 5, 0.5, 0.8); }
  perigo(p) { this.faiscas(p.x, 0.3, -0.6, '#ff5a3c', 12, 6, 0.7, 0.4); this.cacos(p.x, 0.1, -0.8, '#8a7d90', 7, 6, 0.32); this.tremer(0.35); clarao(p.x, 1, -1, '#ff4a2a', 8, 0.25); }
  grito(x, longe, abre, evo) {
    for (let k = 0; k < 6; k++) { const c = cor(['#ff5a8a', '#ffe14d', '#7cf0ff'][k % 3]), T = 0.55, d = longe / T; this.gr.novo({ x, y: 1.1 - k * 0.02, z: -0.5, vx: 0, vy: 0, vz: -d, t: T, T, r: c[0], g: c[1], b: c[2], s0: 2.2, s1: 3 + longe * abre * 1.7, k: F.onda, a: 0, va: 0, la: 1, p: 0, at: k * 0.06, q: 0 }); }
    for (let k = 0; k < (evo ? 22 : 9); k++) { const a = (Math.random() - 0.5) * abre * 2.2, h = evo ? ARCO[k % 7] : cor('#ffd0e0'); this.fa.novo({ x, y: 1.5, z: -0.5, vx: Math.sin(a) * longe * 1.5, vy: 1.5, vz: -Math.cos(a) * longe * 1.5, t: 0.7, T: 0.7, r: h[0], g: h[1], b: h[2], s: 0.8, k: F.nota, a: rnd(-0.4, 0.4), va: 0, G: 0, at: Math.random() * 0.2 }); }
    this.texto(evo ? 'PRILILIIII!' : 'ÑACA!', x, 2.9, 0, evo ? 1.4 : 1.1, '#ff8ab0', 0.6); this.recuo = 1.4; clarao(x, 1.5, -3, '#ff5a8a', 7, 0.3); if (evo) this.tremer(0.3);
  }
  estrela(x, z) { this.grande(F.estrela, x + 1.4, 7.5, z - 1, 1.1, 1.5, '#ffe98a', 0.34, { vx: -4.2, vy: -20, vz: 3, gira: 9 }); this.grande(F.bola, x + 1.7, 8.6, z - 1.2, 1.3, 0.5, '#ffb03c', 0.34, { vx: -4.2, vy: -20, vz: 3 }); this.anel(x, z, 1.4, '#ffd24a', 0.34); }
  buraco(x, z, r) { this.grande(F.anel, x, 0.5, z, r * 3, 0.4, '#b88aff', 0.4); this.tremer(0.15); clarao(x, 1.5, z, '#9a5cff', 8, 0.6); }
  pisca(x, z) { this.grande(F.redemoinho, x, 1, z, 1.3, 0.2, '#7dff6a', 0.3, { gira: 9 }); }
  cheirinho(x, z) { this.grande(F.anel, x, 0.15, z, 1, 4.4, '#ff9ed2', 0.7); this.solta(F.coracao, x, 1.6, z, '#ff9ed2', 4, { v: 1.4, s: 0.5, g: -2, T: 0.9 }); }
  levantou(x, z) { this.grande(F.caveira, x, 1.6, z - 1.2, 0.4, 1.3, '#f4ecd2', 0.7, { vy: 0.6 }); this.solta(F.osso, x, 0.4, z - 1.2, '#e8dcc0', 5, { v: 2, s: 0.4, gira: 8 }); }
  espirro(x, z) { this.solta(F.bola, x, 1, z, '#b8ff6a', 14, { v: 3, vz: 3, s: 0.9, g: 0.5, T: 0.9 }); this.texto('ATCHU!', x, 2.6, z, 0.7, '#b8ff6a', 0.7); }
  arremesso(x, z, x2, z2, T) { const vy = (0 - 1.6) / T + 11 * T / 2; for (let k = 0; k < 5; k++) this.fa.novo({ x, y: 1.6, z, vx: (x2 - x) / T, vy, vz: (z2 - z) / T, t: T, T, r: 1, g: 0.25 + k * 0.12, b: 0.08, s: 1.3 - k * 0.2, k: k ? F.bola : F.chama, a: 0, va: 0, G: 11, at: k * 0.03 }); this.grande(F.circulo, x2, 0.07, z2, 2.4, 1.6, '#ff5a2a', T + 0.1, { gira: 3 }); }
  acendeu(x, z) { this.grande(F.anel, x, 0.2, z, 1, 5, '#ff7a24', 0.45); this.solta(F.chama, x, 1.4, z, '#ff7a24', 12, { v: 4, s: 0.9, g: -2 }); clarao(x, 2, z, '#ff5a14', 9, 0.5); }
  porrada(x, z) { this.grande(F.rachadura, x, 0.08, z, 0.8, 4.5, '#ffd8a0', 0.9, { rapido: 1 }); this.cacos(x, 0.3, z, '#8a7d70', 14, 6, 0.36); this.anel(x, z, 3, '#ffd8a0', 0.35); this.tremer(0.45); }
  acordou(x, z) { this.cacos(x, 1, z, '#8f96a4', 6, 4, 0.28); this.grande(F.olho, x, 2.1, z, 0.3, 0.9, '#3cf0d0', 0.45, { vy: 0.8 }); }
  escudou(x, z) { this.grande(F.bolha, x, 0.9, z, 0.8, 2, '#3cf0d0', 0.5); }
  totem(x, z) { this.grande(F.circulo, x, 0.1, z, 2, 10.5, '#3cf0d0', 0.8, { gira: 1.5, rapido: 1 }); this.grande(F.runa, x, 3.6, z, 0.6, 1.6, '#8afff0', 0.7, { vy: 0.8 }); }
  prendeu(k) { const neve = k !== 1; this.texto(neve ? 'CONGELOU!' : 'ENROLOU!', this.hx, 3.3, 0, 0.8, neve ? '#a8e4ff' : '#e6dcc0', 0.8); this.solta(neve ? F.floco : F.gota, this.hx, 1.2, 0.2, neve ? '#c8f4ff' : '#e6dcc0', 12, { v: 3, s: 0.5, gira: 4 }); }
  perigoSubiu() { clarao(0, 4, -26, '#ff3d4f', 20, 1.2); this.tremer(0.3); }
  capanga() { clarao(0, 3, -30, '#ff5a3c', 16, 1); this.tremer(0.35); }
  atoVencido() { this.anel(0, -3, 11, '#ffc93c', 0.8); this.cacos(0, 2.2, -4, '#ffe28a', 40, 9, 0.6); clarao(0, 3, -4, '#ffe0a0', 14, 0.9); }
  ladrao() { this.texto('LADRÃO DE TESOURO!', 0, 5, -6, 1.1, '#ffc93c', 2); clarao(0, 3, -30, '#ffc93c', 14, 1); }
  ladraoCaiu(x, z) { this.parada = 0.25; this.solta(F.estrela, x, 1.4, z, '#ffd24a', 50, { v: 9, s: 0.8, gira: 5, T: 1.3 }); this.grande(F.circulo, x, 0.1, z, 1, 9, '#ff7ae0', 1.3, { gira: 3, rapido: 1 }); this.texto('ITEM SECRETO!', x * 0.5, 4, z + 2, 1.2, '#ff7ae0', 1.6); clarao(x, 2, z, '#ffd24a', 18, 1); this.tremer(0.6); }
  ladraoFugiu() { this.texto('FUGIU COM O TESOURO...', 0, 4.6, -5, 0.8, '#c8b0e0', 1.6); }
  segredo() { this.texto('???', 0, 5.4, -10, 2, '#ff7ae0', 1.8); clarao(0, 3, -24, '#ff7ae0', 16, 1.4); this.grande(F.circulo, 0, 0.1, -30, 2, 12, '#ff7ae0', 1.6, { gira: 2, rapido: 1 }); }
  quebrou(p) {
    if (p.t === 'alvo') return this.alvoCaiu(p);
    const c = { bau: '#b5713f', barricada: '#8a5c38', barril: '#d8322f', idolo: '#ffc93c' }[p.t];
    this.cacos(p.x, 0.8, p.z, c, 18, 6, 0.42); if (p.t === 'bau') { this.faiscas(p.x, 1, p.z, '#ffd23c', 40, 7, 0.6, 0.8); clarao(p.x, 2, p.z, '#ffd23c', 12, 0.6); this.anel(p.x, p.z, 4, '#ffd23c', 0.5); }
    if (p.t === 'idolo' && p.hp <= 0) this.texto('OURO ×2', p.x, 2.6, p.z, 1.3, '#ffd23c', 1.4);
  }
  bombaCaindo(x, z) { this.fa.novo({ x, y: 7.5, z, vx: 0, vy: -20, vz: 0, t: 0.35, T: 0.35, r: 1, g: 0.5, b: 0.8, s: 1.5, k: 0, a: 0, va: 0, G: 7, at: 0 }); this.anel(x, z, 2.6, '#ff6ab0', 0.35); }
  poder(id) { this.anel(this.hx, 0, 9, id === 'alysson' ? '#ff6a3c' : '#ff6ad0', 0.7); this.faiscas(this.hx, 1.2, 0, '#ffd0f0', 60, 8, 0.7, 0.9); this.tremer(0.6); clarao(this.hx, 2, 0, '#ff6ad0', 13, 0.7); }

  // ---------- desenho ----------
  desenhar(dt, rola, L) { // rola = quanto o chão andou neste quadro; L = lotes da cena
    this.treme = Math.max(0, this.treme - dt * 2.2); this.recuo = Math.max(0, this.recuo - dt * 11);
    const { fa, ca, nu, mo, an, ri, fant, gr } = this; this.t += dt; if (this.falando > 0) this.falando -= dt;
    for (let i = 0; i < fa.max; i++) {
      if (fa.t[i] <= 0) continue;
      if (fa.at[i] > 0) { fa.at[i] -= dt; fa.z[i] += rola; continue; }
      fa.a[i] += fa.va[i] * dt; fa.t[i] -= dt; fa.x[i] += fa.vx[i] * dt; fa.y[i] += fa.vy[i] * dt; fa.z[i] += fa.vz[i] * dt + rola; fa.vy[i] -= fa.G[i] * dt;
      if (fa.y[i] < 0.05) { fa.y[i] = 0.05; fa.vy[i] *= -0.4; }
      const k = Math.max(0, fa.t[i] / fa.T[i]);
      L.brilhos.poe(fa.k[i], fa.x[i], fa.y[i], fa.z[i], fa.s[i] * (0.4 + 0.6 * k), fa.a[i], 1, fa.k[i] ? Math.min(1, k * 2) : k, fa.r[i], fa.g[i], fa.b[i]);
    }
    for (let i = 0; i < gr.max; i++) {
      if (gr.t[i] <= 0) continue;
      if (gr.at[i] > 0) { gr.at[i] -= dt; if (!gr.p[i]) gr.z[i] += rola; continue; }
      gr.t[i] -= dt; gr.x[i] += gr.vx[i] * dt; gr.y[i] += gr.vy[i] * dt; gr.z[i] += gr.vz[i] * dt + (gr.p[i] ? 0 : rola); gr.a[i] += gr.va[i] * dt;
      const k = Math.max(0, gr.t[i] / gr.T[i]), p = gr.q[i] ? 1 - Math.pow(k, 6) : 1 - k, f = gr.k[i], chao = f > 0 && f < 9.5 && gr.y[i] < 0.5;
      (chao ? L.chao : L.brilhos).poe(f, gr.x[i] + (gr.p[i] ? this.hx : 0), gr.y[i], gr.z[i], gr.s0[i] + (gr.s1[i] - gr.s0[i]) * p, gr.a[i], gr.la[i], Math.min(1, k * 2.2), gr.r[i], gr.g[i], gr.b[i]);
    }
    for (let i = 0; i < ca.max; i++) {
      if (ca.t[i] <= 0) continue;
      ca.t[i] -= dt; ca.x[i] += ca.vx[i] * dt; ca.y[i] += ca.vy[i] * dt; ca.z[i] += ca.vz[i] * dt + rola; ca.vy[i] -= 22 * dt; ca.a[i] += dt * 9;
      if (ca.y[i] < 0.08) { ca.y[i] = 0.08; ca.vy[i] *= -0.35; ca.vx[i] *= 0.6; ca.vz[i] *= 0.6; }
      L.caco.poe(ca.x[i], ca.y[i], ca.z[i], ca.s[i] * Math.min(1, ca.t[i] * 5), ca.a[i], 0, 0, 0, ca.r[i], ca.g[i], ca.b[i]);
    }
    for (let i = 0; i < nu.max; i++) {
      if (nu.t[i] <= 0) continue;
      nu.t[i] -= dt; const k = Math.max(0, nu.t[i] / nu.T[i]), p = 1 - k; nu.y[i] += dt * 2.6 * k; nu.z[i] += rola * 0.6;
      L.letras.poe(this.nuTxt[i], nu.x[i], nu.y[i], nu.z[i], nu.s[i] * (p < 0.15 ? 0.6 + p * 4 : 1.2 - p * 0.2) * (1 + Math.max(0, -nu.z[i]) * 0.022), nu.r[i], nu.g[i], nu.b[i], Math.min(1, k * 2.5));
    }
    for (let i = 0; i < mo.max; i++) { // moeda pula, quica e voa para a Prilili
      if (mo.t[i] <= 0) continue;
      mo.t[i] -= dt; const idade = 3 - mo.t[i];
      if (idade < 0.55) {
        mo.x[i] += mo.vx[i] * dt; mo.y[i] += mo.vy[i] * dt; mo.z[i] += mo.vz[i] * dt + rola; mo.vy[i] -= 20 * dt;
        if (mo.y[i] < 0.3) { mo.y[i] = 0.3; mo.vy[i] *= -0.5; }
      } else {
        const dx = this.hx - mo.x[i], dy = 1.1 - mo.y[i], dz = -mo.z[i], d = Math.hypot(dx, dy, dz), v = (16 + (idade - 0.55) * 70) * dt;
        if (d < v + 0.5) { mo.t[i] = 0; this.aoPegarMoeda?.(); continue; }
        mo.x[i] += dx / d * v; mo.y[i] += dy / d * v; mo.z[i] += dz / d * v;
      }
      L.moeda.poe(mo.x[i], mo.y[i], mo.z[i], mo.e[i] * 1.15, 0, idade * 7 + i);
    }
    for (let i = 0; i < an.max; i++) {
      if (an.t[i] <= 0) continue;
      an.t[i] -= dt; an.z[i] += rola; const k = Math.max(0, an.t[i] / an.T[i]);
      L.brilhos.poe(F.anel, an.x[i], an.y[i], an.z[i], an.R[i] * 2 * (1 - k * k * 0.85), 0, 1, k * 1.2, an.r[i], an.g[i], an.b[i]);
    }
    for (let i = 0; i < ri.max; i++) {
      if (ri.t[i] <= 0) continue;
      ri.t[i] -= dt; const [R, G, A] = [ri.r[i], ri.g[i], ri.b[i]];
      if (ri.ceu[i]) { let x = ri.x[i], y = 9; for (let p = 1; p <= 6; p++) { const x2 = ri.x2[i] + (p < 6 ? rnd(-0.55, 0.55) : 0), y2 = 9 - p * 1.5; L.brilhos.poe(F.gota, (x + x2) / 2, (y + y2) / 2, ri.z[i], 2.3, Math.atan2(x - x2, y - y2) * -1, 0.28, 1, R * 0.5 + 0.5, G * 0.5 + 0.5, A * 0.5 + 0.5); L.brilhos.poe(F.bola, (x + x2) / 2, (y + y2) / 2, ri.z[i], 1.7, 0, 1, 0.4, R, G, A); x = x2; y = y2; } continue; }
      const P = 5; let x = ri.x[i], z = ri.z[i];
      for (let p = 1; p <= P; p++) {
        const f = p / P, j = p < P ? 0.7 : 0, x2 = ri.x[i] + (ri.x2[i] - ri.x[i]) * f + rnd(-j, j), z2 = ri.z[i] + (ri.z2[i] - ri.z[i]) * f + rnd(-j, j), d = Math.hypot(x2 - x, z2 - z);
        L.brilhos.poe(F.risco, (x + x2) / 2, 1.1, (z + z2) / 2, d * 1.7, Math.atan2(x2 - x, z2 - z), 0.75 / Math.max(0.6, d), 1.3, R, G, A); x = x2; z = z2;
      }
    }
    for (let i = 0; i < fant.max; i++) { // último suspiro: o monstro amassa e some
      if (fant.t[i] <= 0) continue;
      fant.t[i] -= dt; fant.z[i] += rola - dt * 5; const k = Math.max(0, fant.t[i] / 0.16);
      L.inimigos[fant.k[i]].poe(fant.x[i], 0, fant.z[i], fant.e[i] * (0.8 + 0.3 * (1 - k)), 0, fant.f[i], 1, 0, 1, 1, 1, 0.15 + k * 0.85);
    }
  }
}
Object.assign(Efeitos.prototype, GOLPES);
// os avisos das tarefas e dos portais moram nos arquivos delas
Object.assign(Efeitos.prototype, AVISOS_TAREFA, AVISOS_DOM, AVISOS_MARCHA);
