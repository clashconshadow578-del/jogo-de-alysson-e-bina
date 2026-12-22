// Faíscas, cacos, números de dano, moedas voando, raios e tremores.
// Cada função aqui responde a um aviso que as regras mandam (s.fx.nome).
import { MIMOS } from '../conteudo/mimos.js';
import { COR_NIVEL } from './modelos/fadas.js';
import * as THREE from 'three';
import { F } from './brilhos.js';
import { clarao } from './luz.js';
import { num } from '../telas/formato.js';
import { INIMIGOS } from '../conteudo/inimigos/index.js';

const COR = {}; // guarda as cores já convertidas
const cor = (h) => { if (!COR[h]) { const c = new THREE.Color(h); COR[h] = [c.r, c.g, c.b]; } return COR[h]; };
const CORES_MORTE = { esqueleto: '#e8dcc0', rato: '#8d6f7c', ogro: '#7fa84a', cultista: '#8a3fd0', slime: '#8fe64a', morcego: '#8a3f6c' };
const rnd = (a, b) => a + Math.random() * (b - a);

class Fila { // memória fixa, reaproveitada em círculo
  constructor(max, campos) { this.max = max; this.i = 0; for (const c of campos) this[c] = new Float32Array(max); this.t = new Float32Array(max); }
  novo(o) { const i = this.i; this.i = (i + 1) % this.max; for (const k in o) this[k][i] = o[k]; return i; }
}

export class Efeitos {
  constructor() {
    this.fa = new Fila(1400, ['x', 'y', 'z', 'vx', 'vy', 'vz', 'T', 'r', 'g', 'b', 's']);
    this.ca = new Fila(500, ['x', 'y', 'z', 'vx', 'vy', 'vz', 'T', 'r', 'g', 'b', 's', 'a']);
    this.nu = new Fila(130, ['x', 'y', 'z', 'T', 's', 'r', 'g', 'b']); this.nuTxt = new Array(130).fill('');
    this.mo = new Fila(260, ['x', 'y', 'z', 'vx', 'vy', 'vz', 'e']);
    this.an = new Fila(40, ['x', 'z', 'R', 'T', 'r', 'g', 'b', 'y']);
    this.ri = new Fila(60, ['x', 'z', 'x2', 'z2', 'T']);
    this.fant = new Fila(80, ['x', 'z', 'k', 'e', 'f']);
    this.fundiu = 0; this.treme = 0; this.parada = 0; this.recuo = 0; this.vivos = 0; this.aoPegarMoeda = null; this.hx = 0;
  }

  faiscas(x, y, z, h, q, f = 4, s = 0.35, T = 0.45) {
    const c = cor(h);
    for (let i = 0; i < q; i++) this.fa.novo({ x, y, z, vx: rnd(-f, f), vy: rnd(0, f * 1.3), vz: rnd(-f, f), t: T * rnd(0.6, 1), T, r: c[0], g: c[1], b: c[2], s: s * rnd(0.6, 1.2) });
  }
  cacos(x, y, z, h, q, f = 4, s = 0.28) {
    const c = cor(h);
    for (let i = 0; i < q; i++) { const l = rnd(0.7, 1.15); this.ca.novo({ x, y, z, vx: rnd(-f, f), vy: rnd(2, f * 1.6), vz: rnd(-f, f * 0.6), t: rnd(0.5, 0.9), T: 0.9, r: c[0] * l, g: c[1] * l, b: c[2] * l, s: s * rnd(0.5, 1.2), a: rnd(0, 6) }); }
  }
  anel(x, z, R, h, T = 0.35, y = 0.12) { const c = cor(h); this.an.novo({ x, z, R, t: T, T, r: c[0], g: c[1], b: c[2], y }); }
  texto(txt, x, y, z, s, h, T = 0.7) { const c = cor(h), i = this.nu.novo({ x, y, z, s, t: T, T, r: c[0], g: c[1], b: c[2] }); this.nuTxt[i] = txt; }
  tremer(f) { this.treme = Math.min(1.1, Math.max(this.treme, f)); }

  // ---------- avisos das regras ----------
  acerto(x, y, z, dano, crit) {
    if (z < -48) return;
    if (!crit && Math.random() < (this.vivos > 80 ? 0.7 : 0.25)) return; // não precisa mostrar todos
    this.texto(num(Math.max(1, dano)), x + rnd(-0.3, 0.3), y + rnd(0.3, 0.8), z, crit ? 1.1 : 0.56, crit ? '#ffd23c' : '#ffffff', crit ? 0.8 : 0.55);
    if (Math.random() < 0.5) this.faiscas(x, y, z + 0.3, '#ffd8a0', 2, 3, 0.25, 0.25);
  }
  moeda(x, z, q) {
    for (let i = 0; i < Math.min(q, 14); i++) this.mo.novo({ x, y: 0.7, z, vx: rnd(-1.8, 1.8), vy: rnd(4, 7), vz: rnd(-1.5, 1.5), t: 3, e: q > 14 ? 1.5 : 1 });
  }
  casca(x, z, resta) { this.faiscas(x, 1, z + 0.4, '#bfe4ff', resta ? 3 : 8, 4, 0.35, 0.3); if (!resta) this.cacos(x, 1, z, '#8fa3bd', 9, 5, 0.32); }
  morte(tipo, x, z, elite, escala = 1) {
    const d = INIMIGOS[tipo], c = CORES_MORTE[d.id] || '#ffffff', y = d.voa ? 1.3 : 0.8, muito = this.vivos > 220;
    this.fant.novo({ x, z, k: tipo, e: escala, f: Math.random() * 6, t: 0.16 });
    this.cacos(x, y, z, c, elite ? 24 : muito ? 2 : 5, elite ? 7 : 4, elite ? 0.5 : 0.28);
    this.faiscas(x, y, z, c, elite ? 20 : muito ? 1 : 3, 3.5, 0.5);
    if (elite) { this.anel(x, z, 6, '#ffc93c', 0.5); this.tremer(0.5); clarao(x, 2, z, '#ffc93c', 9, 0.5); }
  }
  explosao(x, z, r) {
    this.anel(x, z, r * 1.25, '#ffb04a', 0.3); this.faiscas(x, 0.8, z, '#ff7a24', 9, r * 2.6, r * 0.55, 0.45); this.faiscas(x, 0.6, z, '#ffe08a', 5, r * 1.6, r * 0.8, 0.28);
    this.cacos(x, 0.4, z, '#6a5548', 3, 5, 0.22); clarao(x, 1.6, z, '#ff8a3c', 7, 0.28); this.tremer(z > -12 ? 0.32 : 0.14);
  }
  nevasca(x, z, r) { this.anel(x, z, r, '#5cc8ff', 0.5); this.anel(x, z, r * 0.6, '#7fb8ff', 0.35); this.faiscas(x, 0.8, z, '#bff2ff', 26, r * 1.5, 0.45, 0.6); clarao(x, 1.5, z, '#8fdcff', 5, 0.35); }
  raio(x, z, x2, z2) { this.ri.novo({ x, z, x2, z2, t: 0.16, T: 0.16 }); this.faiscas(x2, 1.1, z2, '#b9a4ff', 4, 4, 0.5, 0.25); clarao(x2, 1.4, z2, '#9a7cff', 4, 0.15); }
  disparo(tipo, x) { if (tipo === 6) return; this.recuo = 1; this.fa.novo({ x: x + 0.1, y: 1.3, z: -1, vx: 0, vy: 0, vz: -2, t: 0.07, T: 0.07, r: 1, g: 0.75, b: 0.4, s: tipo === 2 ? 1.9 : 1.1 }); }
  contato(x, z) { this.cacos(x, 0.9, z, '#ffd0d8', 4, 4); this.faiscas(x, 1, z, '#ff4f6c', 5, 4, 0.5, 0.3); }
  soldado(q) { this.texto((q > 0 ? '+' : '') + q, this.hx, 3.1, 0, 1.15, q > 0 ? '#7cf0ff' : '#ff6a7c', 0.9); if (q > 0) this.faiscas(this.hx, 1, 0.5, '#a8f4ff', 14, 4, 0.5, 0.6); }
  mimo(p) { const { cor: c, aviso } = MIMOS[p.g]; this.anel(p.x, 0, p.g === 'rosario' ? 18 : 5, c, 0.7); this.faiscas(p.x, 1, 0, c, 44, 7, 0.6, 0.9); clarao(p.x, 2, p.g === 'rosario' ? -6 : 0, c, p.g === 'rosario' ? 26 : 9, 0.7); this.texto(aviso, this.hx * 0.5, 3.6, 0, 0.95, c, 1.3); if (p.g === 'rosario') this.tremer(0.9); }
  evoluiu() { this.anel(this.hx, 0.2, 6, '#ff7ae0', 0.7); this.anel(this.hx, 0.2, 3.5, '#ffe27a', 0.6); this.faiscas(this.hx, 1.2, 0, '#ffb0f0', 70, 8, 0.7, 1.1); clarao(this.hx, 2, 0, '#ff9ae8', 14, 0.9); this.tremer(0.5); }
  fusao(nivel) { // as fadinhas viram uma versão mais forte
    const c = COR_NIVEL[nivel % COR_NIVEL.length]; this.fundiu = 1; this.anel(this.hx, 0.3, 5.5, c, 0.6); this.anel(this.hx, 0.3, 3, '#ffffff', 0.35); this.faiscas(this.hx, 1, 0.5, c, 46, 7, 0.6, 0.8);
    clarao(this.hx, 2, 0.5, c, 11, 0.5); this.texto(`FUSÃO! NÍVEL ${nivel}`, this.hx * 0.4, 4.1, 0, 0.8, c === '#ffffff' ? '#ffd23c' : c, 1.5);
  }
  dor(d) { this.texto('-' + num(d), this.hx, 2.7, 0.3, 1, '#ff4f5e', 0.8); this.tremer(0.28 + Math.min(0.5, d / 60)); }
  bloqueio() { this.anel(this.hx, 0, 2.4, '#cfe8ff', 0.3, 1); this.texto('BLOQUEOU', this.hx, 2.8, 0, 0.8, '#cfe8ff'); }
  fenix() { this.anel(this.hx, 0, 12, '#ff9a3c', 0.8); this.faiscas(this.hx, 1, 0, '#ff9a3c', 80, 9, 0.9, 1.1); this.tremer(1); clarao(this.hx, 2, 0, '#ff9a3c', 14, 1); }
  fim() { this.cacos(this.hx, 1, 0, '#ff7d98', 26, 6, 0.34); this.faiscas(this.hx, 1.2, 0, '#ff8fc0', 50, 6, 0.6, 1.2); this.tremer(0.9); }
  nivel() { this.anel(this.hx, 0, 4.5, '#ff8fd0', 0.55); this.faiscas(this.hx, 1, 0, '#ffb0e0', 30, 5, 0.5, 0.8); }
  chefeChegou() { this.tremer(1); this.anel(0, -21, 12, '#ffffff', 0.7); for (let i = -4; i <= 4; i++) this.cacos(i * 1.1, 0.2, -19, '#8a7d90', 4, 6, 0.4); }
  furia() { this.tremer(0.8); clarao(0, 4, -18, '#ff2a3c', 16, 1.2); this.anel(0, -21, 14, '#ff2a3c', 0.8); }
  chefeMorto(b) { this.parada = 0.5; this.tremer(1.1); clarao(b.x, 3, b.z, '#ffe0a0', 26, 1.4); this.anel(b.x, b.z, 16, '#ffd23c', 0.9); this.anel(b.x, b.z, 9, '#ffffff', 0.6); this.cacos(b.x, 2.5, b.z, '#ffd9a0', 70, 11, 0.7); this.faiscas(b.x, 2.5, b.z, '#ffb03c', 110, 11, 1, 1.4); }
  perigo(p) { this.faiscas(p.x, 0.3, -0.6, '#ff5a3c', 12, 6, 0.7, 0.4); this.cacos(p.x, 0.1, -0.8, '#8a7d90', 7, 6, 0.32); this.tremer(0.35); clarao(p.x, 1, -1, '#ff4a2a', 8, 0.25); }
  portalSubiu(p) { this.anel(p.x, p.z, 2, '#ffffff', 0.2, 1.4); }
  portal(p) { const c = p.v > 0 ? '#5cd8ff' : '#ff4a5e'; this.anel(p.x, 0, 4, c, 0.5); this.faiscas(p.x, 1.4, 0, c, 34, 5, 0.6, 0.6); clarao(p.x, 1.5, 0, c, 9, 0.4); }
  quebrou(p) {
    const c = { bau: '#b5713f', barricada: '#8a5c38', barril: '#d8322f', idolo: '#ffc93c' }[p.t];
    this.cacos(p.x, 0.8, p.z, c, 18, 6, 0.42); if (p.t === 'bau') { this.faiscas(p.x, 1, p.z, '#ffd23c', 40, 7, 0.6, 0.8); clarao(p.x, 2, p.z, '#ffd23c', 12, 0.6); this.anel(p.x, p.z, 4, '#ffd23c', 0.5); }
    if (p.t === 'idolo' && p.hp <= 0) this.texto('OURO ×2', p.x, 2.6, p.z, 1.3, '#ffd23c', 1.4);
  }
  bombaCaindo(x, z) { this.fa.novo({ x, y: 7.5, z, vx: 0, vy: -20, vz: 0, t: 0.35, T: 0.35, r: 1, g: 0.5, b: 0.8, s: 1.5 }); this.anel(x, z, 2.6, '#ff6ab0', 0.35); }
  poder(id) { this.anel(this.hx, 0, 9, id === 'alysson' ? '#ff6a3c' : '#ff6ad0', 0.7); this.faiscas(this.hx, 1.2, 0, '#ffd0f0', 60, 8, 0.7, 0.9); this.tremer(0.6); clarao(this.hx, 2, 0, '#ff6ad0', 13, 0.7); }

  // ---------- desenho ----------
  desenhar(dt, rola, L) { // rola = quanto o chão andou neste quadro; L = lotes da cena
    this.treme = Math.max(0, this.treme - dt * 2.2); this.recuo = Math.max(0, this.recuo - dt * 11); this.fundiu = Math.max(0, this.fundiu - dt * 2.5);
    const { fa, ca, nu, mo, an, ri, fant } = this;
    for (let i = 0; i < fa.max; i++) {
      if (fa.t[i] <= 0) continue;
      fa.t[i] -= dt; fa.x[i] += fa.vx[i] * dt; fa.y[i] += fa.vy[i] * dt; fa.z[i] += fa.vz[i] * dt + rola; fa.vy[i] -= 7 * dt;
      if (fa.y[i] < 0.05) { fa.y[i] = 0.05; fa.vy[i] *= -0.4; }
      const k = Math.max(0, fa.t[i] / fa.T[i]);
      L.brilhos.poe(F.bola, fa.x[i], fa.y[i], fa.z[i], fa.s[i] * (0.4 + 0.6 * k), 0, 1, k, fa.r[i], fa.g[i], fa.b[i]);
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
      ri.t[i] -= dt; const P = 5; let x = ri.x[i], z = ri.z[i];
      for (let p = 1; p <= P; p++) {
        const f = p / P, j = p < P ? 0.7 : 0, x2 = ri.x[i] + (ri.x2[i] - ri.x[i]) * f + rnd(-j, j), z2 = ri.z[i] + (ri.z2[i] - ri.z[i]) * f + rnd(-j, j), d = Math.hypot(x2 - x, z2 - z);
        L.brilhos.poe(F.risco, (x + x2) / 2, 1.1, (z + z2) / 2, d * 1.7, Math.atan2(x2 - x, z2 - z), 0.75 / Math.max(0.6, d), 1.3, 0.62, 0.5, 1); x = x2; z = z2;
      }
    }
    for (let i = 0; i < fant.max; i++) { // último suspiro: o monstro amassa e some
      if (fant.t[i] <= 0) continue;
      fant.t[i] -= dt; fant.z[i] += rola - dt * 5; const k = Math.max(0, fant.t[i] / 0.16);
      L.inimigos[fant.k[i]].poe(fant.x[i], 0, fant.z[i], fant.e[i] * (0.8 + 0.3 * (1 - k)), 0, fant.f[i], 1, 0, 1, 1, 1, 0.15 + k * 0.85);
    }
  }
}
