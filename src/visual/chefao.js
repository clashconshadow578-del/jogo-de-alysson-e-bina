// Desenha a luta com o chefão: o monstro, os pedaços quebráveis, a luz que apaga e o que cada mecânica mostra no corredor.
import { U } from './luz.js';
import { F } from './brilhos.js';
import { Lote, material } from './lote.js';
import { MODELOS_CHEFES, AURA_CHEFE, AURA_FORMA2, TINTA_FORMA2, FLUTUA_CHEFE } from './modelos/chefes.js';
import { MODELOS_ALVOS, COR_ALVO } from './modelos/alvos.js';
import { LUTA } from '../regras/chefe.js';
import { num } from '../telas/formato.js';
import * as THREE from 'three';

const rgb = (h) => new THREE.Color(h).toArray(), RGB = Object.fromEntries(Object.entries(AURA_CHEFE).map(([k, h]) => [k, rgb(h)])), RGB_ALVO = Object.fromEntries(Object.entries(COR_ALVO).map(([k, h]) => [k, rgb(h)]));
const RGB2 = Object.fromEntries(Object.entries(AURA_FORMA2).map(([k, h]) => [k, rgb(h)])), BRAVO = rgb('#ff2a3c');
const { sin, cos, min, max } = Math, PENUMBRA = 0.32; // quanto a luz fica baixa a luta inteira
// de onde sai o fogo, o olhar e a voz de cada um, no tamanho do modelo: altura e quanto fica para a frente
export const BOCA = { caveirao: [2.6, 1.6], siri: [2.05, 1.5], aranha: [2.2, 2.2], trovoada: [2.9, 1.3], dragao: [5.05, 3.2], polvo: [2.35, 1.5], golem: [5.0, 1.3], pudim: [2.0, 1.6], lich: [5.6, 1.0], olhao: [3.9, 1.9] };

export class Chefao {
  constructor(cena, lotes) {
    this.cena = cena; this.lotes = lotes; this.malha = {}; this.alvo = {}; this.escuro = 0; this.fecha = [0, 0];
  }
  // o modelo é grande: só é montado quando precisa (o do mapa atual fica pronto antes da luta: ver preparar)
  chefe(id) { if (!this.malha[id]) { this.malha[id] = new Lote(this.cena, MODELOS_CHEFES[id](), material({ dois: true, chefe: AURA_CHEFE[id] }), 1); this.lotes.push(this.malha[id]); } return this.malha[id]; }
  pedaco(g) { if (!this.alvo[g]) { this.alvo[g] = new Lote(this.cena, MODELOS_ALVOS[g](), material({ dois: true, chefe: COR_ALVO[g] }), 12); this.lotes.push(this.alvo[g]); } return this.alvo[g]; }
  preparar(id) { this.chefe(id); this.pronto?.(); for (const g of { siri: ['pinca'], aranha: ['ovo'], polvo: ['tentaculo'], golem: ['pedregulho'], pudim: ['doce', 'mini'], lich: ['alma'] }[id] || []) this.pedaco(g); }

  luz(dt, b) {
    const uni = b?.uni && b.d.unica.escuro || 0, alvo = !b || b.fingindo ? 0 : b.entrando ? 0.97 : b.cena > 0 && b.etapa === 1 ? 0.6 : max(PENUMBRA, uni * 0.82, b.canto > 0 ? 0.68 : 0);
    this.escuro += (alvo - this.escuro) * min(1, dt * (alvo > this.escuro ? 2.6 : 1.8)); U.uEscuro.value = this.escuro;
  }

  desenhar(L, s, t, dt, fx) {
    const b = s?.chefe; this.luz(dt, b); this.corpo(L, t, dt, fx); if (!b) return;
    const id = b.d.id, dois = b.forma === 2, [r, g, a] = dois ? RGB2[id] || BRAVO : RGB[id]; this.cresce = (this.cresce || 1) + ((dois ? 1.14 : 1) - (this.cresce || 1)) * min(1, dt * 3);
    const tinta = dois ? TINTA_FORMA2[id] || [1.6, 0.7, 0.7] : [1, 1, 1], e = b.d.tam * this.cresce, y = (FLUTUA_CHEFE[id] || 0) * (1 + sin(b.anim * 1.6) * 0.6) + b.y, fala = fx.falando > 0 ? 0.2 + 0.4 * Math.abs(sin(t * 13)) * Math.abs(sin(t * 5.3)) : 0;
    const treme = b.cena > 0 ? 0.07 * sin(t * 61) : b.exposto > 0 ? 0.04 * sin(t * 40) : 0, raiva = b.furia ? 1 : (b.etapa - 1) * 0.3, cai = b.fingindo ? 1 : 0; this.cai = (this.cai || 0) + (cai - (this.cai || 0)) * min(1, dt * 4);
    U.uChefe.value.set(max(b.boca, fala), b.braco, raiva, b.exposto > 0 ? 1 : 0);
    this.chefe(id).poe(b.x + treme, y - this.cai * 1.4, b.z, e, (b.entrando ? 0 : (s.x - b.x) * 0.028) + b.x * -0.02, b.anim * (b.furia ? 3.4 : 2.3) * (b.entrando ? 1.8 : 1), b.flash * 0.14 + (b.forma === 1.5 ? 0.35 + 0.35 * sin(t * 31) : 0), 0, ...tinta, 1 - this.cai * 0.55 + (b.cena > 0 ? 0.03 * sin(t * 23) : 0));
    if (y < 8) { L.sombra.poe(F.risco, b.x, 0.03, b.z + 1, e * 8, 0, 1.2, 0.9, 0, 0, 0); L.chao.poe(F.circulo, b.x, 0.05, b.z + 1, e * (b.furia ? 9.5 : 8), t * 0.25, 1, 0.22 + 0.3 * raiva, r, g, a); }
    if (b.desce > 0.8 && !b.uni) for (let i = 0; i < 5; i++) { const p = (t * 1.6 + i / 5) % 1, z = b.z + 4 + p * (0.5 - b.z - 4); L.chao.poe(F.anel, b.x * (1 - p), 0.06, z, e * (3.4 - p * 1.4), 0, 0.6, (1 - p) * 0.9, 1, 0.16, 0.2); } // vem vindo: o chão avisa até onde ele vai
    // brasa da aura subindo em volta dele
    for (let i = 0; i < 16 + raiva * 14 + (dois ? 14 : 0); i++) { const p = (t * (0.22 + (i % 5) * 0.05) + i * 0.137) % 1, q = i * 2.4; L.brilhos.poe(F.bola, b.x + sin(q) * e * (2.6 + (i % 3)), y + p * e * 6.5, b.z + 1 + cos(q) * e * 2, 0.5 * (1 - p) + 0.1, 0, 1, (1 - p) * 0.8, r, g, a); }
    const topo = y + e * 7.4, frente = b.z + e * 3;
    if (b.exposto > 0) { const k = 1 + 0.1 * sin(t * 15); L.letras.poe('PONTO FRACO! ×2', b.x * 0.5, y + e * 3.1, frente + 1.5, 1.7 * k, 1, 0.9, 0.25); for (let i = 0; i < 3; i++) L.brilhos.poe(F.anel, b.x, y + e * 3.1, frente, (3 + ((t * 1.6 + i / 3) % 1) * 7), 0, 1, 1 - ((t * 1.6 + i / 3) % 1), 1, 0.85, 0.3); }
    else if (b.escudo) { L.letras.poe('INTOCÁVEL', b.x * 0.5, topo * 0.45, frente + 1.5, 1.3, 0.7, 0.95, 1); L.brilhos.poe(F.bolha, b.x, y + e * 3.6, b.z + 2, e * 9, sin(t) * 0.2, 1, 0.8, r, g, a); }
    else if (b.casca) L.letras.poe('ARMADURA', b.x * 0.5, topo * 0.5, frente + 1.5, 1.3, 1, 0.75, 0.45);
    if (b.forma === 1.5) casulo(L, b, t, e, y, RGB2[id] || BRAVO); if (dois) this[`${id}2`]?.(L, s, b, t, e, y);
    this[id]?.(L, s, b, t, e, y);
  }

  // o chefão morto não some: racha, afunda e explode aos poucos
  corpo(L, t, dt, fx) {
    const c = fx.cadaver; if (!c) return; if ((c.t -= dt) <= 0) { fx.cadaver = null; return; }
    const k = c.t / c.T, e = c.e, [r, g, a] = c.dois ? RGB2[c.id] || BRAVO : RGB[c.id], tinta = c.dois ? TINTA_FORMA2[c.id] || [1.6, 0.7, 0.7] : [1, 1, 1]; U.uChefe.value.set(1, 0.4 * k, 1, 1); this.chefe(c.id).poe(c.x + sin(t * 70) * 0.16 * k, c.y - (1 - k) ** 2 * 3.4, c.z, e, sin(t * 3) * 0.06, t * 5, 0.3 + 0.5 * Math.abs(sin(t * 17)), 0, ...tinta, 0.35 + 0.65 * k);
    if ((c.pof = (c.pof || 0) - dt) <= 0) { c.pof = 0.13; const x = c.x + (Math.random() - 0.5) * e * 5, y = 1 + Math.random() * e * 5 * k; fx.solta(F.bola, x, y, c.z + 4, AURA_CHEFE[c.id], 9, { v: 7, s: 1.6, T: 0.5 }); fx.grande(F.anel, x, y, c.z + 4, 0.6, 5, '#ffe8b0', 0.35); fx.tremer(0.45); }
    for (let i = 0; i < 9; i++) { const q = i * 0.698 + 0.3; L.brilhos.poe(F.gota, c.x + sin(q) * e * 4, 3 + cos(q) * e * 4, c.z + 4, e * 7 * (1 - k * 0.6), -q, 0.12, 0.7 * (1 - k), r * 0.5 + 0.5, g * 0.5 + 0.5, a * 0.5 + 0.4); }
  }

  alvos(L, s, t) {
    for (const p of s.objetos) {
      if (p.t !== 'alvo') continue;
      const [r, g, b] = RGB_ALVO[p.g], sobe = min(1, p.idade * (p.g === 'pinca' ? 6 : 3)), fim = p.dura < 1.2 ? 0.5 + 0.5 * sin(t * 26) : 0, vive = p.hp / p.max;
      const rot = p.g === 'tentaculo' ? (p.x > 0 ? Math.PI : 0) : p.g === 'pinca' ? 0 : sin(t * 1.4 + p.id) * 0.3, alt = { pinca: 5.6, ovo: 2.5, tentaculo: 5.4, pedregulho: 3.2, doce: 1.9, mini: 2.1, alma: 3.7 }[p.g];
      const y = p.g === 'pinca' ? (1 - sobe) * 9 : p.g === 'tentaculo' ? (sobe - 1) * 4 : p.g === 'mini' ? Math.abs(sin(t * 7 + p.id)) * 0.9 : p.g === 'alma' ? 0.3 + sin(t * 2 + p.id) * 0.25 : 0;
      this.pedaco(p.g).poe(p.x, y, p.z, (p.g === 'pinca' ? 0.98 : 1) * (p.g === 'ovo' ? 1.05 + 0.05 * sin(t * (5 + (1 - p.dura / p.T) * 14)) : 1) * (0.4 + 0.6 * sobe), rot, p.g === 'pedregulho' ? p.idade * 6 : p.g === 'doce' ? -p.idade * 4 : t * 2.4 + p.id, p.flash * 0.35 + fim * 0.4, 0, 1, 1, 1, 1 - p.flash * 0.06);
      L.sombra.poe(F.risco, p.x, 0.03, p.z, p.w * 3, 0, 1, 0.75, 0, 0, 0); L.chao.poe(F.anel, p.x, 0.07, p.z, p.w * 2.7 + sin(t * 6) * 0.15, 0, 1, 0.9, r, g, b);
      const k = p.w * 1.5, px = p.x, py = y + alt; L.letras.poe(num(max(1, p.hp)), px, py, p.z, (0.95 + p.flash * 0.2) * (1 + max(0, -p.z) * 0.02), 1, 0.4 + vive * 0.6, 0.3 + vive * 0.5); void k;
      if (Number.isFinite(p.T) && p.T < 20) for (let i = 0; i < 12; i++) if (i / 12 < p.dura / p.T) { const q = i * 0.5236 + 0.26; L.chao.poe(F.risco, p.x + sin(q) * p.w * 1.25, 0.09, p.z + cos(q) * p.w * 0.95, 0.42, 0, 1, 1, 1, fim ? 0.2 : 0.85, 0.3); } // relógio no chão: quando apaga, o tempo acabou
      if (p.g === 'alma') { const c = s.chefe; if (c) feixe(L, F.bola, [p.x, y + 1.8, p.z], [c.x, 6, c.z + 2], 9, 0.5, 0.5, 0.5, r, g, b, t); }
    }
  }

  // ---------- o que cada um mostra ----------
  caveirao(L, s, b, t, e, y) { // vento sendo sugado para a garganta
    if (b.uni) { if (b.boca > 0.4) for (let i = 0; i < 22; i++) { const p = (t * 1.3 + i * 0.0455) % 1, q = i * 2.4, R = (1 - p) * 4.5; L.brilhos.poe(F.gota, b.x + sin(q) * R, max(0.3, (y + e * 2.5) * p + (1.5 + cos(q) * 2) * (1 - p)), b.z + e * 1.5 + (1 - p) * 15, 1.1, -q, 0.25, p, 1, 0.45, 0.3); } }
  }
  aranha(L, s, b, t) {
    if (!b.some && b.y < 0.5) return;
    for (const x of [-3, 0, 3]) L.chao.poe(F.teia, x, 0.06, -9 - (x ? 0 : 2.5), 5.5, x, 1, 0.6, 0.85, 0.8, 1);
    for (let i = 0; i < 8; i++) L.brilhos.poe(i % 2 ? F.bola : F.olho, b.x + (i - 3.5) * 0.75, 11.5 + sin(i * 3 + t) * 0.35, -18, i % 2 ? 0.5 : 0.8, 0, 1, 1, 1, 0.1, 0.2); // só os olhos no teto
    for (let i = 0; i < 5; i++) L.brilhos.poe(F.gota, b.x - 3 + i * 1.5, 8, -16, 12, 0, 0.012, 0.5, 0.9, 0.85, 1);
  }
  trovoada(L, s, b, t) {
    if (!s.vento) return; const v = s.vento;
    for (let i = 0; i < 46; i++) { const p = (t * (1.1 + (i % 4) * 0.25) + i * 0.173) % 1, z = -1 - (i * 7.3) % 20; L.brilhos.poe(F.gota, v * (p * 15 - 7.5), 0.5 + (i * 1.7) % 5, z + 2, 2.6, v * 1.571, 0.09, 0.55 * sin(p * 3.14), 0.75, 0.88, 1); }
    for (let i = 0; i < 5; i++) L.chao.poe(F.onda, (i - 2) * 2 + ((t * 5 * v) % 2), 0.08, 1.4, 1.5, v * -1.571, 1, 0.75, 0.6, 0.85, 1); // setas no chão: para onde ele sopra
  }
  dragao(L, s, b, t, e, y) {
    const u = b.uni, m = [b.x, y + e * BOCA.dragao[0], b.z + e * BOCA.dragao[1]]; if (!u) return;
    if (u.t < 1.7 && !u.varre) { for (let i = 0; i < 20; i++) { const p = (t * 1.5 + i * 0.05) % 1, q = i * 2.4; L.brilhos.poe(F.bola, m[0] + sin(q) * (1 - p) * 4, m[1] + cos(q) * (1 - p) * 3, m[2] + (1 - p) * 3, 0.5 + p, 0, 1, p, 1, 0.5 + p * 0.3, 0.15); } L.brilhos.poe(F.bola, m[0], m[1], m[2], 2 + u.t * 2.2, 0, 1, 0.8, 1, 0.5, 0.12); }
    if (u.sopra) { feixe(L, F.chama, m, [u.px, 0.6, 0.2], 26, 1.2, 4.2, 0.95, 1, 0.42, 0.08, t, 0.7); feixe(L, F.bola, m, [u.px, 0.6, 0.2], 14, 0.9, 3.0, 0.75, 1, 0.75, 0.25, t); U.uLuz.value[0].set(u.px, 2, -2, 16); U.uLuzCor.value[0].set('#ff7a1a'); }
  }
  // ---------- a segunda forma ----------
  aranha2(L, s, b, t) { // teias fechando as beiradas, do chão ao alto, com casulos pendurados
    for (const l of [-1, 1]) for (let i = 0; i < 7; i++) {
      const z = 1 - i * 3.6; L.chao.poe(F.teia, l * 4.1, 0.07, z, 3.6, i + l, 1, 0.95, 1, 0.75, 0.95); L.brilhos.poe(F.teia, l * 4.5, 1.6 + (i % 2) * 0.7, z, 3.4, i * 0.7, 0.8, 0.75, 1, 0.8, 0.95);
      L.brilhos.poe(F.gota, l * 4.2, 3.4 + 0.2 * sin(t * 1.3 + i), z - 1.6, 5, 0, 0.02, 0.8, 1, 0.9, 1); L.brilhos.poe(F.bola, l * 4.2, 1.5 + 0.2 * sin(t * 1.3 + i), z - 1.6, 1.0, 0, 1.5, 0.7, 1, 0.55, 0.8);
    }
  }
  dragao2(L, s, b, t, e, y) { // o corpo inteiro pega fogo e as asas soltam labaredas
    for (let i = 0; i < 34; i++) { const p = (t * (0.7 + (i % 5) * 0.12) + i * 0.137) % 1, q = i * 2.4, R = i < 20 ? 2.1 : 4.6; L.brilhos.poe(F.chama, b.x + sin(q) * e * R, y + e * (1.4 + (i % 4) * 0.9 + p * 2.4), b.z + 1.5 + cos(q) * e, (2.8 - p * 2) * 0.8, sin(q) * 0.3, 1, (1 - p) * 0.9, 1, 0.45 + p * 0.35, 0.1); }
    L.brilhos.poe(F.halo, b.x, y + e * 3.4, b.z - 1, e * 11, t * 0.1, 1, 0.5, 1, 0.6, 0.15);
  }
  golem2(L, s, b, t, e, y) { // o coração bate para fora e as pedras do corpo giram em volta
    const bate = 1 + 0.18 * max(0, sin(t * 6)) + (b.casca ? 0 : 0.35), n = 11;
    L.brilhos.poe(F.bola, b.x, y + e * 3.45, b.z + e * 1.2, e * 2.6 * bate, 0, 1, b.casca ? 0.45 : 0.95, 1, 0.4, 0.08);
    for (let i = 0; i < n; i++) { const q = t * (b.casca ? 0.5 : 1.7) + i * 6.283 / n, R = e * (b.casca ? 2.3 : 4.1); L.brilhos.poe(F.chama, b.x + cos(q) * R, y + e * 3.4 + sin(q * 2 + i) * e * 0.8, b.z + e * 1.3 + sin(q) * R * 0.45, e * 0.95, q, 1, 0.8, 1, 0.3, 0.05); }
  }
  lich2(L, s, b, t, e, y) { // almas soltas rodando e o chão verde de onde os mortos sobem
    for (let i = 0; i < 9; i++) { const q = t * 0.9 + i * 0.698, R = e * (2.9 + 0.5 * sin(t + i)); L.brilhos.poe(F.caveira, b.x + cos(q) * R, y + e * (2.4 + 1.9 * sin(q * 0.5 + i)), b.z + e + sin(q) * R * 0.5, 1.5, sin(t * 2 + i) * 0.2, 1, 0.9, 0.5, 1, 0.6); }
    for (let i = 0; i < 6; i++) { const p = (t * 0.45 + i / 6) % 1; L.chao.poe(F.anel, b.x, 0.07, b.z + 5, 3 + p * 15, 0, 0.6, (1 - p) * 0.7, 0.4, 1, 0.55); }
  }
  olhao2(L, s, b, t) { // olhos abertos nas duas paredes, todos virados para ela
    for (const l of [-1, 1]) for (let i = 0; i < 9; i++) { const pisca = max(0.08, min(1, 1.6 + 1.7 * sin(t * 1.3 + i * 2.1 + l))), z = 0.5 - i * 2.6, g = i % 3 ? 1.25 : 2; L.brilhos.poe(F.olho, l * (5.1 + (i % 2) * 0.4), 1.5 + (i * 1.7) % 3.4, z, g, 0, pisca, 1, 1, 0.22, 0.32); }
  }
  olhao(L, s, b, t, e, y) {
    const m = [b.x, y + e * BOCA.olhao[0], b.z + e * BOCA.olhao[1]];
    if (s.olhar === 1) { for (let i = 0; i < 4; i++) L.brilhos.poe(F.anel, m[0], m[1], m[2], 2 + ((t * 1.2 + i / 4) % 1) * 9, 0, 1, 0.9 * (1 - (t * 1.2 + i / 4) % 1), 1, 0.2, 0.35); L.chao.poe(F.circulo, s.x, 0.08, 0, 3.4, t * 2, 1, 0.9, 1, 0.3, 0.4); }
    if (s.olhar === 2) { feixe(L, F.bola, m, [s.x, 0.9, 0], 22, 1.6, 3.6, 0.5, 1, 0.12, 0.22, t); L.chao.poe(F.faixa, 0, 0.06, -10, 26, 0, 0.42, 0.55 + 0.2 * sin(t * 20), 1, 0.08, 0.18); L.brilhos.poe(F.olho, s.x, 3.6, 0.2, 1.7, 0, 1, 1, 1, 0.3, 0.35); }
  }
}
// entre uma forma e outra: rachaduras de luz saindo do corpo, cada vez mais
function casulo(L, b, t, e, y, [r, g, a]) {
  const k = 1 - max(0, b.cena) / 2.8; for (let i = 0; i < 14; i++) { const q = i * 0.449 + sin(i * 9) * 0.3; if (i / 14 > k * 1.3) continue; L.brilhos.poe(F.gota, b.x + sin(q) * e * 2.6, y + e * 3 + cos(q) * e * 2.6, b.z + e * 2.2, e * (3 + k * 5), -q, 0.1, 0.55 + 0.4 * sin(t * 30 + i), r, g, a); }
  L.brilhos.poe(F.halo, b.x, y + e * 3, b.z + e * 2, e * (2 + k * 9), t, 1, k * 0.9, r, g, a);
}
function feixe(L, f, a, b, n, s0, s1, alfa, r, g, az, t, vibra = 0.25) { // figuras enfileiradas de a até b
  for (let i = 0; i < n; i++) { const p = ((i / n) + t * 1.8 / n * 6) % 1, v = vibra * p; L.brilhos.poe(f, a[0] + (b[0] - a[0]) * p + sin(t * 31 + i * 5) * v, a[1] + (b[1] - a[1]) * p + cos(t * 27 + i * 3) * v, a[2] + (b[2] - a[2]) * p, s0 + (s1 - s0) * p, sin(i * 7 + t * 5) * 0.4, 1, alfa, r, g, az); }
}
void LUTA;
