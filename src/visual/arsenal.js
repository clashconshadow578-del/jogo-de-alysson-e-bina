// O visual da arma: o corpo com as peças das runas encaixadas, os feixes e o desenho de cada tiro.
// Runa com joia única troca de peça, ganha encantamento e o golpe dela muda de cara.
import * as THREE from 'three';
import { F } from './brilhos.js';
import { Lote, material, posar } from './lote.js';
import { B, temJoia } from '../regras/balas.js';
import { totalRunas } from '../regras/runas.js';
import { modeloRuna, modeloCorpo, modeloTiro, TIROS3D } from './modelos/runas.js';
import { modeloArma } from './modelos/armas.js';
import { MAO } from './modelos/prilili.js';
import { CARA, TIRO_ARMA, TIRO_SKILL } from './armas.js';
import { ARMAS } from '../conteudo/armas/index.js';
import { RITMO } from '../conteudo/ritmo.js';
import { nivelArma } from '../conteudo/arma.js';

// runa: [cor 1, cor 2, desenho do encantamento (ver lote.js), figura que ela solta quando tem a joia única]
export const COR_RUNA = {
  porrada: ['#ff3f4a', '#ffc93c', 4, 'estrela'], pressa: ['#38b0ff', '#ffe14d', 3, 'raio'], furar: ['#c0c8d8', '#ff8a2a', 0, 'brilho'], boca: ['#ff4f7c', '#9aff3c', 5, 'gota'], rajada: ['#ffb03c', '#ff3f5c', 4, 'brilho'],
  foco: ['#58b4ff', '#ffb02e', 9, 'olho'], balao: ['#ff5a7c', '#ffe14d', 5, 'bolha'], onda: ['#a07aff', '#ffe14d', 10, 'redemoinho'], soluco: ['#ffc93c', '#4fe06a', 8, 'flor'], trambolho: ['#8a94b0', '#ffc93c', 0, 'rachadura'],
  coquinho: ['#b87a42', '#4fe06a', 7, 'pena'], brasa: ['#ff5a2a', '#ffe14d', 4, 'chama'], catapora: ['#a8e06a', '#ff3f7c', 2, 'bola'], cutucao: ['#ffb888', '#ff3f92', 0, 'olho'], eco: ['#8a7aff', '#dfe0ff', 6, 'anel'],
  chilique: ['#ff3f3a', '#ffe14d', 3, 'raio'], cotovelo: ['#ff4f8c', '#ffd24a', 10, 'coracao'], fermento: ['#ff9ac8', '#fff0c8', 5, 'coracao'], troco: ['#ffd24a', '#4fe06a', 7, 'brilho'], sangue: ['#ff1a2a', '#ff7a5a', 4, 'olho'], casca: ['#4fae5a', '#ffc93c', 0, 'pena'], surto: ['#7a3aff', '#7cf0ff', 6, 'espiral'], testada: ['#c0ccdc', '#ff5a4a', 0, 'estrela'],
  escopeta: ['#ff7a2a', '#ffe14d', 4, 'chama'], bazuca: ['#ff3f5c', '#ffe14d', 7, 'estrela'], drone: ['#c8ff5a', '#ffe14d', 8, 'flor'],
  raio: ['#ffe14d', '#b48aff', 3, 'raio'], serras: ['#ff3f5a', '#efe4c8', 0, 'osso'], gelo: ['#8fe0ff', '#ffffff', 8, 'floco'], laser: ['#ff4fc0', '#ff2f3c', 6, 'caveira'],
  bumerangue: ['#ff9d2e', '#ff2f5c', 0, 'gota'], bolhas: ['#8ff0ff', '#ff9ad0', 5, 'bolha'], galinha: ['#ffffff', '#9aff3c', 2, 'pena'], estrelas: ['#ffe98a', '#ffc227', 9, 'estrela'],
  chinelo: ['#38b0ff', '#ffc93c', 0, 'brilho'], grito: ['#ff5a8a', '#7cf0ff', 10, 'nota'], arcoiris: ['#7cf0ff', '#ff5af0', 10, 'coracao'], buraco: ['#9a5cff', '#ff5a2a', 9, 'redemoinho'],
};
const COR_CORPO = [['#ffc93c', '#ff8a2a'], ['#ffc93c', '#ff3f92'], ['#ffe14d', '#ff5a2a'], ['#ff5ac8', '#7cf0ff'], ['#ff8a2a', '#ffe14d'], ['#ff5ac8', '#7cf0ff']];
// lugar de cada peça na arma: [x, y, z, tamanho]. As primeiras runas ficam nos melhores lugares; passou disso, elas giram em volta do cano, feito tambor
// x negativo = lado de fora, longe do corpo dela
const LUGAR = [[-0.36, 0.04, 0.2, 0.36], [0.3, 0.04, 0.42, 0.34], [-0.4, 0.1, -0.2, 0.34], [0, 0.46, -0.3, 0.34], [-0.3, 0.4, 0, 0.32], [0.28, 0.36, 0.2, 0.32], [-0.64, 0.2, 0.1, 0.32], [-0.62, 0.32, -0.24, 0.3], [0, 0.68, -0.1, 0.3], [-0.3, 0.68, -0.2, 0.3], [0.28, 0.64, 0, 0.3], [-0.55, 0.58, 0.02, 0.3]];
const TEMPERO = { brasa: [F.chama, [1, 0.45, 0.1]], catapora: [F.bola, [0.6, 1, 0.3]], eco: [F.anel, [0.62, 0.55, 1]], cutucao: [F.brilho, [1, 0.45, 0.75]], foco: [F.brilho, [0.4, 0.8, 1]], porrada: [F.estrela, [1, 0.4, 0.35]], cotovelo: [F.coracao, [1, 0.35, 0.6]], furar: [F.cristal, [0.8, 0.9, 1]], sangue: [F.gota, [1, 0.15, 0.2]] };
export const ARCO = ['#ff3040', '#ff8020', '#ffe030', '#40e060', '#30a8ff', '#6a50ff', '#d048ff'].map((c) => new THREE.Color(c).toArray());
const RGB = {}; const rgb = (h) => (RGB[h] ||= new THREE.Color(h).toArray());
const { sin, cos, atan2, min, max, PI } = Math;
const FIM = RITMO.vista + 1; // onde os feixes acabam: junto com o alcance das armas

export class Arsenal {
  constructor(cena, lotes) {
    this.boca = { x: 0, y: 1.2, z: -1.2 }; this.desvio = 0; this.lugar = null;
    this.cena = cena; this.lotes = lotes; this.m = material(); this.pecas = {}; this.tiro = {}; this.visto = {}; this.temperos = [];
    for (const k in TIROS3D) this.novo(this.tiro, k, modeloTiro(k), this.m, 90);
    for (const k of ['bumerangue', 'chinelo', 'galinha']) for (const joia of [0, 1]) this.novo(this.tiro, k + joia, modeloRuna(k, joia), this.m, 90);
    this.novo(this.tiro, 'bombona', modeloRuna('bazuca', 1), this.m, 90); this.novo(this.tiro, 'serra1', modeloRuna('serras', 1), this.m, 24);
  }
  novo(onde, k, geo, mat, max) { const l = new Lote(this.cena, geo, mat, max); onde[k] = l; this.lotes.push(l); return l; }

  // peça só vira malha quando a runa aparece pela primeira vez
  peca(id, joia) {
    const k = id + (joia ? 1 : 0); if (this.pecas[k]) return this.pecas[k];
    const [a, b, forma] = COR_RUNA[id];
    return this.novo(this.pecas, k, modeloRuna(id, joia), joia ? material({ encanto: { forma, forca: 0.8, tam: 2.2, vel: 1.3, a, b } }) : this.m, 8);
  }
  corpo(k) { return this.pecas['corpo' + k] || this.novo(this.pecas, 'corpo' + k, modeloCorpo(k), k > 2 ? material({ encanto: { forma: [4, 7, 9][k - 3], forca: 0.45, tam: 1.8, vel: 1, a: COR_CORPO[k][0], b: COR_CORPO[k][1] } }) : this.m, 1); }

  // A malha da arma escolhida. A Pistolinha troca de corpo conforme cresce; as outras só engordam. Arma de chefão nasce encantada
  arma(id, k) {
    if (id === 'pistolinha') return this.corpo(k); if (this.pecas['arma ' + id]) return this.pecas['arma ' + id];
    const { cores: [a, b], forma } = CARA[id]; return this.novo(this.pecas, 'arma ' + id, modeloArma(id), material({ dois: true, encanto: { forma, forca: ARMAS[id].de ? 0.5 : 0.22, tam: 2, vel: 1, a, b } }), 1);
  }

  // Ela segura a arma pela mão direita. rot, porte e y são os do corpo dela, para a arma ir junto.
  // Depois disto, this.lugar diz onde fica no mundo um ponto da arma, e this.boca é a ponta do cano: é de lá que o tiro sai
  empunhar(L, id, k, e, t, X, y, rot, porte, recuo, giro = 2) {
    const c = cos(rot), n = sin(rot), [mx, my, mz] = posar(MAO), [ca, cb] = (id === 'pistolinha' ? COR_CORPO[k] : CARA[id].cores).map(rgb), trofeu = ARMAS[id].de, sobe = sin(t * 2.2) * 0.012;
    this.lugar = (px, py, pz) => { const hx = mx + px * e, hy = my + (py + 0.15) * e + sobe, hz = mz + (pz + 0.2) * e - recuo * 0.16; return [X + (hx * c + hz * n) * porte, y + hy * porte, (hz * c - hx * n) * porte]; };
    const [x, yy, z] = this.lugar(0, 0, 0), [bx, by, bz] = this.lugar(0, ...CARA[id].boca); this.boca.x = bx; this.boca.y = by; this.boca.z = bz; this.tam = e * porte;
    this.arma(id, k).poe(x, yy, z, this.tam, rot, t * giro, 0, 0, 1, 1, 1, 1 + recuo * 0.06);
    if (trofeu || k > 1) L.brilhos.poe(F.halo, x, yy, z, (1.5 + k * 0.1) * this.tam, 0, 1, trofeu ? 0.32 : 0.16 + k * 0.03, ca[0], ca[1], ca[2]);
    if (trofeu) for (let q = 0; q < 3; q++) { const p = (t * 0.55 + q / 3) % 1, a = q * 2.1 + t; L.brilhos.poe(F.brilho, x + cos(a) * 0.42, yy - 0.2 + p * 0.9, z + sin(a) * 0.42, 0.3 * sin(p * PI), t * 3, 1, 1, cb[0], cb[1], cb[2]); }
    if (k > 1) L.chao.poe(F.circulo, X, 0.05, 0, 2 + k * 0.35, t * 0.6, 1, 0.26 + k * 0.05, cb[0], cb[1], cb[2]);
  }

  // A arma dela na partida: cresce com a quantidade de runas e cada runa encaixa a peça dela
  montada(L, s, t, X, y, rot, porte, recuo, dt) {
    const total = totalRunas(s), k = nivelArma(total), A = s.A, id = s.arma, e = (id === 'pistolinha' ? 1.6 : 1.4) + (k - (k > 4 ? 2 : 0)) * 0.06 + min(0.16, (A.flat - 4) * 0.003); // maior que no menu: aqui ela está longe da câmera
    this.empunhar(L, id, k, e, t, X, y, rot, porte, recuo, 2 + min(20, s.cadAgora) * 1.6); const T = this.tam; this.desvio = this.boca.x - X;
    s.lista.forEach((r, j) => {
      const nova = this.visto[r.id] !== r.n + (r.joia ? 1000 : 0); if (nova) { this.visto[r.id] = r.n + (r.joia ? 1000 : 0); r.pulo = 1; } r.pulo = max(0, (r.pulo || 0) - dt * 1.8);
      let [px, py, pz, q0] = LUGAR[j] || [0, 0, 0, 0.27];
      if (!LUGAR[j]) { const n = s.lista.length - LUGAR.length, a = t * 0.9 + (j - LUGAR.length) / n * 2 * PI; px = cos(a) * 0.62 - 0.1; py = 0.3 + sin(a) * 0.62; pz = 0.42; }
      const e = T * q0 * (1 + min(0.45, (r.n - 1) * 0.07) + r.pulo * 0.9 + (r.joia ? 0.12 : 0)), [x, yy, zz] = this.lugar(px, py, pz), [a, b, , fig] = COR_RUNA[r.id];
      this.peca(r.id, r.joia).poe(x, yy, zz, e, rot, t * 3 + j, r.pulo * 0.6);
      if (r.pulo > 0) { const c = rgb(a); L.brilhos.poe(F.brilho, x, yy, zz, 2.4 * r.pulo, t * 5, 1, 1, c[0], c[1], c[2]); }
      if (r.joia) { const d = rgb(b); L.brilhos.poe(F.halo, x, yy, zz, 0.95, 0, 1, 0.3, d[0], d[1], d[2]); for (let q = 0; q < 2; q++) { const v = t * 2.2 + q * PI + j; L.brilhos.poe(F[fig], x + cos(v) * 0.36, yy + sin(v * 1.3) * 0.14, zz + sin(v) * 0.28, 0.22, q, 1, 0.9, d[0], d[1], d[2]); } }
    });
    this.temperos = Object.keys(TEMPERO).filter((id) => s.runas[id]).map((id) => TEMPERO[id]);
  }
  zerar(s) { this.visto = {}; for (const r of s.lista) this.visto[r.id] = r.n; }

  // runas que não soltam bala: serras, feixes e vaga-lumes de companhia
  feixes(L, s, t, X) {
    for (const w of s.lista) {
      if (w.id === 'serras' && w.qtd) for (let p = 0; p < w.qtd * (w.joia ? 2 : 1); p++) {
        const fora = p >= w.qtd, a = (fora ? -s.girar : s.girar) + p / w.qtd * 2 * PI, R = w.raio * (fora ? 1.9 : 1), x = X + cos(a) * R, z = sin(a) * R;
        (w.joia ? this.tiro.serra1 : L.serra).poe(x, 0.75, z, w.r * 1.9, 0, t * 18); L.sombra.poe(F.risco, x, 0.03, z, w.r * 2.4, 0, 1, 0.4, 0, 0, 0);
        const l = a + (fora ? 0.35 : -0.35); L.brilhos.poe(F.risco, X + cos(l) * R, 0.7, sin(l) * R, w.r * 2.6, -l, 0.35, 0.55, 1, w.joia ? 0.25 : 0.7, w.joia ? 0.25 : 0.85);
      }
      if (w.id === 'laser' && w.ativo > 0) {
        const k = min(1, w.ativo * 6) * (0.9 + sin(t * 60) * 0.1), c = w.joia ? [1, 0.12, 0.16] : [1, 0.25, 0.7]; const D = this.desvio, mx = X + D / 2, inc = atan2(D, FIM); L.brilhos.poe(F.risco, mx, 1.1, -FIM / 2, FIM * 1.1, inc, w.larg * 4 / (FIM * 1.1) * k, 0.8, c[0], c[1], c[2]); L.brilhos.poe(F.risco, mx, 1.15, -FIM / 2, FIM * 1.05, inc, w.larg * 1.2 / (FIM * 1.05) * k, 1.1, 1, 0.8, 0.9); L.brilhos.poe(F.brilho, X + D, 1.3, this.boca.z, 2.4 * k, t * 4, 1, 1, c[0], c[1], c[2]);
        if (w.joia) for (let q = 0; q < 14; q++) { const z = -((t * 26 + q * FIM / 14) % FIM), a = z * 0.6 + t * 6; for (const l of [0, PI]) L.brilhos.poe(q % 7 ? F.bola : F.caveira, X + D * (1 + z / FIM) + sin(a + l) * w.larg * 1.5, 1.2 + cos(a + l) * 0.5, z, q % 7 ? 0.5 : 0.8, 0, 1, 0.9, 1, q % 7 ? 0.3 : 0.75, 0.25); }
      }
      if (w.id === 'arcoiris' && w.ativo > 0) {
        const k = min(1, w.ativo * 5), T = FIM, larg = w.larg * 2.6 * k, D = this.desvio;
        for (const l of w.joia ? [1, -1] : [1]) { const g = Math.tan(w.ang * l), a = -Math.atan(g - D / T), cx = X + (D + T * g) / 2; ARCO.forEach((c, i) => { const o = (i - 3) / 7 * larg; L.brilhos.poe(F.risco, cx + o, 1.05 + i * 0.01, -T / 2, T / cos(a) * 1.25, a, larg * 0.25 / T, 0.5, c[0], c[1], c[2]); }); for (let q = 0; q < 6; q++) { const z = -((t * 30 + q * T / 6) % T), c = ARCO[(q * 3 + Math.floor(t * 4)) % 7]; L.brilhos.poe(w.joia ? F.coracao : F.brilho, X + D * (1 + z / T) - z * g + sin(q * 5 + t) * larg * 0.5, 1.5, z, 0.65, q, 1, 1, c[0] * 0.6 + 0.4, c[1] * 0.6 + 0.4, c[2] * 0.6 + 0.4); } }
        L.brilhos.poe(F.bola, X + D, 1.2, this.boca.z, 2.4 * k, 0, 1, 0.6, 1, 0.9, 1);
      }
      if (w.id === 'drone') for (let p = 0; p < (w.joia ? 4 : 2); p++) { const a = t * 2.5 + p * PI / (w.joia ? 2 : 1); L.brilhos.poe(F.bola, X + cos(a) * 1.5, 2 + sin(t * 4 + p) * 0.25, sin(a) * 0.9, 0.85, 0, 1, 1, w.joia ? 1 : 0.6, 1, w.joia ? 0.35 : 0.3); if (w.joia) L.brilhos.poe(F.flor, X + cos(a) * 1.5, 2 + sin(t * 4 + p) * 0.25, sin(a) * 0.9, 0.42, t * 2, 1, 1, 0.3, 0.95, 0.35); }
    }
    for (const b of s.buracos) { // buraco negro: disco que gira, borda acesa e miolo preto
      const k = min(1, (b.T - b.t) * 5, b.t * 5), R = b.r * k, q = b.fim ? [1, 0.4, 0.12] : [0.62, 0.35, 1];
      L.sombra.poe(F.risco, b.x, 0.05, b.z, R * 2.6, 0, 1, 1, 0, 0, 0); L.chao.poe(F.espiral, b.x, 0.08, b.z, R * 2.3, t * 3, 1, 1, q[0], q[1], q[2]); L.brilhos.poe(F.anel, b.x, 0.8, b.z, R * 1.15, 0, 1, 1, q[0], q[1], q[2]);
      L.brilhos.poe(F.redemoinho, b.x, 1.1, b.z, R * 1.2, -t * 4, 1, 0.9, 1, 0.75, b.fim ? 0.4 : 1); L.escuro.poe(b.x, 1.1, b.z, R * 0.42, 0, 0);
      for (let i = 0; i < 6; i++) { const p = (t * 0.9 + i / 6) % 1, a = i * 1.047 + p * 5; L.brilhos.poe(F.brilho, b.x + cos(a) * R * (1.2 - p), 0.6 + p * 0.5, b.z + sin(a) * R * (1.2 - p), 0.4, p * 6, 1, p, 1, 0.9, 1); }
    }
  }

  // o que as skills das armas e das personagens deixam na tela o tempo todo
  skills(L, s, t, X) {
    const alvo = (id, fn) => { if (id) for (let i = 0; i < s.n; i++) if (s.eid[i] === id && s.ehp[i] > 0) return fn(s.ex[i], s.ey[i], s.ez[i], s.eesc[i]); };
    if (s.coroa) alvo(s.coroa, (x, y, z, e) => { for (let q = 0; q < 5; q++) { const a = t * 2.5 + q * 1.257; L.brilhos.poe(F.estrela, x + cos(a) * 0.6 * e, y + 2.1 * e + sin(t * 5) * 0.06, z + sin(a) * 0.35 * e, 0.55, a, 1, 1.1, 1, 0.85, 0.3); } L.chao.poe(F.circulo, x, 0.08, z, 3.2 * e, t * 2, 1, 1, 1, 0.45, 0.85); });
    for (const p of s.pocas || []) { const k = min(1, p.t * 2, (p.T - p.t) * 6 + 0.2), R = p.r * 2.4 * k; L.sombra.poe(F.poca, p.x, 0.04, p.z, R * 1.05, p.x, 1, 0.75, 0.2, 0.08, 0.02); L.chao.poe(F.poca, p.x, 0.05, p.z, R, p.x, 1, 0.8, 0.85, 0.4, 0.08); for (let q = 0; q < 4; q++) { const a = q * 1.7 + p.x, h = (t * 1.3 + q * 0.25) % 1; L.brilhos.poe(F.bolha, p.x + cos(a) * p.r * 0.6, 0.1 + h * 0.3, p.z + sin(a) * p.r * 0.6, 0.55 * h, 0, 1, 1 - h, 1, 0.7, 0.3); } }
    if (s.rede && s.rede.t > s.t) for (const id of s.rede.ids) alvo(id, (x, y, z, e) => { const m = [s.rede.x, s.rede.z], d = Math.hypot(x - m[0], z - m[1]); if (d > 0.3) L.brilhos.poe(F.risco, (x + m[0]) / 2, 0.8 * e, (z + m[1]) / 2, d * 1.1, atan2(x - m[0], z - m[1]), 0.09 / d, 0.9, 0.95, 0.88, 1); });
    if (s.encara?.n > 4) { const n = s.encara.n; alvo(s.encara.id, (x, y, z, e) => L.brilhos.poe(F.olho, x, y + 1.1 * e, z + 0.4, (0.8 + min(1.2, n * 0.03)) * e, 0, 1, 0.5 + sin(t * 10) * 0.2, 1, n > 25 ? 0.15 : 0.35, n > 25 ? 0.25 : 0.9)); }
    if (s.almas) { const n = min(12, 1 + Math.floor(s.almas / 25)); for (let q = 0; q < n; q++) { const a = t * 0.9 + q / n * 2 * PI, R = 1.15 + (q % 2) * 0.35; L.brilhos.poe(F.chama, X + cos(a) * R, 0.5 + sin(t * 2 + q) * 0.15, sin(a) * R, 0.42, 0, 1, 0.8, 0.4, 0.85, 1); } }
    if (s.magoa) for (let q = 0; q < s.magoa; q++) { const a = t * 1.6 + q / s.magoa * 2 * PI; L.brilhos.poe(F.chama, X + cos(a) * 1.15, 1.5 + sin(t * 4 + q) * 0.1, sin(a) * 0.9, 0.6, 0, 1, 1, 1, 0.25, 0.45); }
    if (s.refrao > 0) { for (let q = 0; q < 7; q++) { const p = (t * 0.9 + q / 7) % 1, a = q * 2.4 + t; L.brilhos.poe(F.nota, X + cos(a) * (0.7 + p), 0.6 + p * 2.4, sin(a) * 0.8, 0.55, sin(t * 6 + q) * 0.3, 1, 1 - p, ...ARCO[q]); } L.chao.poe(F.circulo, X, 0.06, 0, 3.4 + sin(t * 12) * 0.3, t * 2, 1, 0.9, 1, 0.5, 0.95); }
    if (s.arma === 'guardachuva' && (s.guarda ?? 0) <= 0) L.brilhos.poe(F.circulo, X, 1.3, -0.9, 2.1, t, 1, 0.35, 0.5, 0.65, 1); // pronto para barrar um tiro
  }

  // um tiro dela. i = número da bala
  bala(L, s, i, t) {
    const k = s.bk[i], z = s.bz[i], vx = s.bvx[i], vz = s.bvz[i], x = s.bx[i] + (vz < 0 && z > -5.2 ? this.desvio * min(1, 1 + (z + 1.2) / 4) : 0), evo = temJoia(s, s.bw[i]), f = 1 + min(1, s.bp[i] * 0.12), rot = atan2(vx, vz), vira = -atan2(vx, -vz), T = this.tiro, B1 = L.brilhos, r = s.br[i];
    const cauda = (tam, larg, a, c, atras = 0.5) => { const v = Math.hypot(vx, vz) || 1; B1.poe(F.risco, x - vx / v * atras * tam, 0.9, z - vz / v * atras * tam, tam, rot, larg / tam, a, c[0], c[1], c[2]); };
    switch (k) {
      case B.golpe: case B.golpeCaca: { const dono = (s.bw[i] & 127) === 124 ? s.heroina : s.arma; (TIRO_SKILL[dono] || TIRO_ARMA.estilingue)(B1, x, z, r / 0.22, rot, vira, t, i); return; }
      case B.magica: case B.bala: { const g = min(4, r / 0.22), n = this.temperos.length; // o tiro da arma: engorda com o dano e leva na ponta a figura de cada tempero
        if (s.arma !== 'pistolinha') { if (s.bn < 420 || i % 3 === 0) TIRO_ARMA[s.arma](B1, x, z, g, rot, vira, t, i); else { const c = rgb(CARA[s.arma].cores[0]); B1.poe(F.risco, x, 0.95, z, 1.5 * g, rot, 0.35, 1.2, c[0], c[1], c[2]); } } // chuva de tiro: só um em cada três sai caprichado
        else B1.poe(F.risco, x, 0.95, z, 1.5 * g, rot, 0.3, 1.3, 1, 0.62, 0.2); if (g > 1.25 && s.arma === 'pistolinha') B1.poe(F.bola, x, 0.95, z - 0.2, 0.75 * g, 0, 1, 0.55, 1, 0.5, 0.15);
        if (n) { const [fig, c] = this.temperos[i % n]; B1.poe(fig, x, 1, z - 0.3, (fig === F.anel ? 0.8 : 0.6) * min(1.8, g), fig === F.chama ? vira + PI : t * 6 + i, 1, 1, c[0], c[1], c[2]); } return; }
      case B.balao: T.balao.poe(x, 0.95, z, min(2.6, r * 2.2), rot, t * 3); B1.poe(F.bola, x, 0.95, z, r * 2.6, 0, 1, 0.3, 1, 0.4, 0.55); if (this.temperos.length) { const [fig, c] = this.temperos[i % this.temperos.length]; B1.poe(fig, x, 1.1, z - r, 0.7, t * 4 + i, 1, 1, c[0], c[1], c[2]); } return;
      case B.coco: T.coco.poe(x, 0.9, z, min(3, r * 2.4), rot, t * 12); L.sombra.poe(F.risco, x, 0.03, z, r * 3, 0, 1, 0.5, 0, 0, 0); cauda(1.6 + r, r * 1.6, 0.5, [0.9, 0.6, 0.3]); return;
      case B.chumbo: { const g = r / 0.2, c = this.temperos.length ? this.temperos[i % this.temperos.length][1] : [1, 0.42, 0.16]; B1.poe(F.risco, x, 0.95, z, 1.0 * g, rot, 0.4, 1.2, c[0], c[1], c[2]); return; }
      case B.foguete: (evo ? T.bombona : T.foguete).poe(x, 0.9, z, evo ? 1.0 : 1.1, rot, t * 10); cauda(2.2, evo ? 1.1 : 0.8, 1, [1, 0.45, 0.12]); B1.poe(F.chama, x - vx * 0.045, 0.9, z - vz * 0.045, 0.9, vira + PI, 1, 1, 1, 0.7, 0.2); return;
      case B.drone: B1.poe(F.bola, x, 0.95, z, 0.8, 0, 1, 1.1, evo ? 1 : 0.55, 1, 0.25); cauda(1.3, 0.35, 0.8, [evo ? 1 : 0.5, 1, 0.25]); if (evo) B1.poe(F.flor, x, 1, z, 0.5, t * 6 + i, 1, 1, 0.3, 0.95, 0.35); else for (const l of [-1, 1]) B1.poe(F.pena, x + l * 0.16, 1.05, z + 0.05, 0.4, l * (0.9 + sin(t * 50 + i) * 0.5), 1, 0.6, 0.9, 1, 0.8); return;
      case B.bumerangue: T['bumerangue' + (evo ? 1 : 0)].poe(x, 0.8, z, min(2.4, r * 1.9), 0, t * 16); B1.poe(F.bola, x, 0.8, z, r * 2.4, 0, 1, 0.3, 1, evo ? 0.15 : 0.65, evo ? 0.3 : 0.2); B1.poe(F.espiral, x, 0.7, z, r * 3, -t * 10, 1, 0.45, 1, evo ? 0.2 : 0.7, evo ? 0.4 : 0.2); return;
      case B.osso: B1.poe(F.osso, x, 0.95, z, 0.85, t * 14 + i, 0.9, 1, 1, 0.95, 0.8); B1.poe(F.bola, x, 0.95, z, 0.8, 0, 1, 0.3, 1, 0.8, 0.6); return;
      case B.bolha: { const p = r * (evo ? 3.4 : 2.5) * (1 + sin(t * 6 + i) * 0.06), c = ARCO[(i + Math.floor(t * 2)) % 7]; B1.poe(F.bolha, x, 0.95, z, p, 0, 1 + sin(t * 7 + i) * 0.06, 0.95, evo ? 1 : 0.55 + c[0] * 0.3, 0.75 + c[1] * 0.25, 1); if (evo) for (let q = 0; q < 3; q++) B1.poe(F.bolha, x + sin(t * 3 + q * 2.1 + i) * p * 0.5, 1 + cos(t * 3 + q * 2.1) * p * 0.3, z, p * 0.32, 0, 1, 0.9, c[0], c[1], c[2]); return; }
      case B.galinha: T['galinha' + (evo ? 1 : 0)].poe(x, 0.55 + Math.abs(sin(t * 12 + i)) * 0.18, z, 1.35, rot, t * 14 + i); L.sombra.poe(F.risco, x, 0.03, z, 1.1, 0, 1, 0.5, 0, 0, 0); if (evo) B1.poe(F.bola, x, 0.8, z, 1.9, 0, 1, 0.35, 0.55, 1, 0.15); return;
      case B.pintinho: T.pintinho.poe(x, 0.4 + Math.abs(sin(t * 16 + i)) * 0.2, z, 1.05, rot, t * 18 + i); B1.poe(F.bola, x, 0.5, z, 1, 0, 1, 0.3, 0.7, 1, 0.2); return;
      case B.chinelo: T['chinelo' + (evo ? 1 : 0)].poe(x, 0.95, z, 1.15 * min(1.8, r * 2.2), t * 22 + i, t * 8); cauda(1.7, 0.7, 0.7, evo ? [1, 0.75, 0.2] : [0.25, 0.7, 1]); return;
      case B.aranhinha: T.aranhinha.poe(x, 0.05, z, 1.5, rot, t * 20 + i); L.sombra.poe(F.risco, x, 0.03, z, 1.1, 0, 1, 0.5, 0, 0, 0); return;
      case B.alma: B1.poe(F.chama, x, 1, z, 1.0, vira + PI + sin(t * 9 + i) * 0.2, 1, 0.9, 0.75, 1, 0.5); for (const l of [-1, 1]) B1.poe(F.bola, x + l * 0.12, 1.05, z + 0.1, 0.28, 0, 1, 1.2, 1, 1, 0.8); cauda(1.6, 0.6, 0.5, [0.6, 1, 0.3]); return;
      case B.pena: B1.poe(F.pena, x, 0.95, z, 1.05, vira + sin(t * 10 + i) * 0.12, 1.1, 1, 1, 0.97, 0.85); cauda(1.3, 0.25, 0.4, [1, 0.9, 0.6]); return;
      case B.fogo: B1.poe(F.bola, x, 0.95, z, 1.7, 0, 1, 0.9, 1, 0.35, 0.08); B1.poe(F.chama, x, 1, z, 1.5, vira + PI, 1.1, 1, 1, 0.45, 0.1); B1.poe(F.chama, x, 1, z - 0.1, 0.9, vira + PI, 1.1, 1, 1, 0.85, 0.3); return;
      case B.peixinho: L.peixinho.poe(x, 0.35 + sin(t * 8 + i) * 0.15, z, 0.72, rot, t * 14 + i, 0, 0, 1, 1, 1); B1.poe(F.bolha, x + sin(i) * 0.2, 1.1, z + 0.7, 0.24, 0, 1, 0.8, 0.7, 1, 1); return;
      case B.pedregulho: T.pedregulho.poe(x, 0.95, z, 1.05, 0, t * 9); L.sombra.poe(F.risco, x, 0.03, z, 2.6, 0, 1, 0.8, 0, 0, 0); B1.poe(F.rachadura, x, 0.06, z + 1, 1.8, i, 1, 0.5, 0.25, 0.95, 0.8); return;
      case B.lasca: B1.poe(F.cristal, x, 0.95, z, 0.95, vira, 0.8, 1, 0.75, 0.95, 1); cauda(1.4, 0.35, 0.6, [0.45, 0.8, 1]); return;
    }
  }
}
