// O visual de cada arma: a miniatura que flutua ao lado da Prilili, os feixes e o desenho de cada tiro.
// Arma evoluída troca de modelo, ganha encantamento e o tiro muda de cara.
import * as THREE from 'three';
import { F } from './brilhos.js';
import { Lote, material } from './lote.js';
import { B } from '../regras/balas.js';
import { modeloArma, modeloTiro, TIROS3D } from './modelos/armas.js';
import { VISUAL } from './modelos/fadas.js';
import { RITMO } from '../conteudo/ritmo.js';
import { FORMAS, formaDe } from '../conteudo/formas.js';

// arma: [cor 1, cor 2, desenho do encantamento (ver lote.js), figura que a evoluída solta]
export const COR_ARMA = {
  pistola: ['#ffc93c', '#ff5a2a', 4, 'brilho'], escopeta: ['#ff7a2a', '#ffe14d', 4, 'chama'], bazuca: ['#ff3f5c', '#ffe14d', 7, 'estrela'], drone: ['#c8ff5a', '#ffe14d', 8, 'flor'],
  raio: ['#ffe14d', '#b48aff', 3, 'raio'], serras: ['#ff3f5a', '#efe4c8', 0, 'osso'], gelo: ['#8fe0ff', '#ffffff', 8, 'floco'], laser: ['#ff4fc0', '#ff2f3c', 6, 'caveira'],
  bumerangue: ['#ff9d2e', '#ff2f5c', 0, 'gota'], bolhas: ['#8ff0ff', '#ff9ad0', 5, 'bolha'], galinha: ['#ffffff', '#9aff3c', 2, 'pena'], estrelas: ['#ffe98a', '#ffc227', 9, 'estrela'],
  chinelo: ['#38b0ff', '#ffc93c', 0, 'brilho'], grito: ['#ff5a8a', '#7cf0ff', 10, 'nota'], arcoiris: ['#7cf0ff', '#ff5af0', 10, 'coracao'], buraco: ['#9a5cff', '#ff5a2a', 9, 'redemoinho'],
};
export const ARCO = ['#ff3040', '#ff8020', '#ffe030', '#40e060', '#30a8ff', '#6a50ff', '#d048ff'].map((c) => new THREE.Color(c).toArray());
const RGB = {}; const rgb = (h) => (RGB[h] ||= new THREE.Color(h).toArray());
const { sin, cos, atan2, min, max, PI } = Math;
const FIM = RITMO.vista + 1; // onde os feixes acabam: junto com o alcance das armas

export class Arsenal {
  constructor(cena, lotes) {
    this.cena = cena; this.lotes = lotes; this.m = material(); this.mini = {}; this.tiro = {};
    for (const k in TIROS3D) this.novo(this.tiro, k, modeloTiro(k), this.m, 90);
    for (const k of ['bumerangue', 'chinelo', 'galinha']) for (const evo of [0, 1]) this.novo(this.tiro, k + evo, modeloArma(k, evo), this.m, 90);
    this.novo(this.tiro, 'bombona', modeloArma('bazuca', 1), this.m, 90); this.novo(this.tiro, 'serra1', modeloArma('serras', 1), this.m, 24);
  }
  novo(onde, k, geo, mat, max) { const l = new Lote(this.cena, geo, mat, max); onde[k] = l; this.lotes.push(l); return l; }

  // miniatura só vira malha quando a arma aparece pela primeira vez
  miniatura(id, evo) {
    const k = id + (evo ? 1 : 0); if (this.mini[k]) return this.mini[k];
    const [a, b, forma] = COR_ARMA[id];
    return this.novo(this.mini, k, modeloArma(id, evo), evo ? material({ encanto: { forma, forca: 0.8, tam: 2.2, vel: 1.3, a, b } }) : this.m, 1);
  }

  // as armas acompanham a Prilili em arco, uma ao lado da outra, e dão tranco quando atiram
  flutuar(L, s, t, X) {
    const n = s.armas.length;
    s.armas.forEach((w, j) => {
      const p = n > 1 ? j / (n - 1) * 2 - 1 : 0.75, x = X + p * (1.55 + n * 0.17), z = 1.5 - Math.abs(p) * 0.85, y = 1.0 + sin(t * 2.2 + j * 1.3) * 0.12;
      const tranco = max(0, (w.cd - 0.75) * 4), [a, b, , fig] = COR_ARMA[w.id], c = rgb(a), d = rgb(b);
      this.miniatura(w.id, w.evo).poe(x, y, z + tranco * 0.22, (w.evo ? 1.3 : 1.05) * (n > 4 ? 0.86 : 1), PI + sin(t * 0.9 + j) * 0.25, t * 3 + j, tranco * 0.25);
      L.sombra.poe(F.risco, x, 0.03, z, 0.8, 0, 1, 0.45, 0, 0, 0);
      L.brilhos.poe(F.halo, x, y, z, w.evo ? 2.3 : 1.7, 0, 1, w.evo ? 0.4 : 0.22, c[0], c[1], c[2]);
      if (!w.evo) return;
      L.chao.poe(F.circulo, x, 0.05, z, 1.7, t * 0.8 + j, 1, 0.5, d[0], d[1], d[2]);
      for (let k = 0; k < 3; k++) { const q = t * 2 + k * 2.094 + j; L.brilhos.poe(F[fig], x + cos(q) * 0.85, y + sin(q * 1.3) * 0.3, z + sin(q) * 0.6, 0.32, k, 1, 0.95, d[0], d[1], d[2]); }
    });
  }

  // armas que não soltam bala: serras, feixes e vaga-lumes de companhia
  feixes(L, s, t, X) {
    for (const w of s.armas) {
      if (w.id === 'serras' && w.qtd) for (let p = 0; p < w.qtd * (w.evo ? 2 : 1); p++) {
        const fora = p >= w.qtd, a = (fora ? -s.girar : s.girar) + p / w.qtd * 2 * PI, R = w.raio * (fora ? 1.9 : 1), x = X + cos(a) * R, z = sin(a) * R;
        (w.evo ? this.tiro.serra1 : L.serra).poe(x, 0.75, z, w.r * 1.9, 0, t * 18); L.sombra.poe(F.risco, x, 0.03, z, w.r * 2.4, 0, 1, 0.4, 0, 0, 0);
        const l = a + (fora ? 0.35 : -0.35); L.brilhos.poe(F.risco, X + cos(l) * R, 0.7, sin(l) * R, w.r * 2.6, -l, 0.35, 0.55, 1, w.evo ? 0.25 : 0.7, w.evo ? 0.25 : 0.85);
      }
      if (w.id === 'laser' && w.ativo > 0) {
        const k = min(1, w.ativo * 6) * (0.9 + sin(t * 60) * 0.1), c = w.evo ? [1, 0.12, 0.16] : [1, 0.25, 0.7]; L.brilhos.poe(F.risco, X, 1.1, -FIM / 2, FIM * 1.1, 0, w.larg * 4 / (FIM * 1.1) * k, 0.8, c[0], c[1], c[2]); L.brilhos.poe(F.risco, X, 1.15, -FIM / 2, FIM * 1.05, 0, w.larg * 1.2 / (FIM * 1.05) * k, 1.1, 1, 0.8, 0.9); L.brilhos.poe(F.brilho, X, 1.3, -1.2, 2.4 * k, t * 4, 1, 1, c[0], c[1], c[2]);
        if (w.evo) for (let q = 0; q < 14; q++) { const z = -((t * 26 + q * FIM / 14) % FIM), a = z * 0.6 + t * 6; for (const l of [0, PI]) L.brilhos.poe(q % 7 ? F.bola : F.caveira, X + sin(a + l) * w.larg * 1.5, 1.2 + cos(a + l) * 0.5, z, q % 7 ? 0.5 : 0.8, 0, 1, 0.9, 1, q % 7 ? 0.3 : 0.75, 0.25); }
      }
      if (w.id === 'arcoiris' && w.ativo > 0) {
        const k = min(1, w.ativo * 5), T = FIM, larg = w.larg * 2.6 * k;
        for (const l of w.evo ? [1, -1] : [1]) { const a = -w.ang * l, g = Math.tan(w.ang * l), cx = X + T / 2 * g; ARCO.forEach((c, i) => { const o = (i - 3) / 7 * larg; L.brilhos.poe(F.risco, cx + o, 1.05 + i * 0.01, -T / 2, T / cos(a) * 1.25, a, larg * 0.25 / T, 0.5, c[0], c[1], c[2]); }); for (let q = 0; q < 6; q++) { const z = -((t * 30 + q * T / 6) % T), c = ARCO[(q * 3 + Math.floor(t * 4)) % 7]; L.brilhos.poe(w.evo ? F.coracao : F.brilho, X - z * g + sin(q * 5 + t) * larg * 0.5, 1.5, z, 0.65, q, 1, 1, c[0] * 0.6 + 0.4, c[1] * 0.6 + 0.4, c[2] * 0.6 + 0.4); } }
        L.brilhos.poe(F.bola, X, 1.2, -1, 2.4 * k, 0, 1, 0.6, 1, 0.9, 1);
      }
      if (w.id === 'drone') for (let p = 0; p < (w.evo ? 4 : 2); p++) { const a = t * 2.5 + p * PI / (w.evo ? 2 : 1); L.brilhos.poe(F.bola, X + cos(a) * 1.5, 2 + sin(t * 4 + p) * 0.25, sin(a) * 0.9, 0.85, 0, 1, 1, w.evo ? 1 : 0.6, 1, w.evo ? 0.35 : 0.3); if (w.evo) L.brilhos.poe(F.flor, X + cos(a) * 1.5, 2 + sin(t * 4 + p) * 0.25, sin(a) * 0.9, 0.42, t * 2, 1, 1, 0.3, 0.95, 0.35); }
    }
    for (const b of s.buracos) { // buraco negro: disco que gira, borda acesa e miolo preto
      const k = min(1, (b.T - b.t) * 5, b.t * 5), R = b.r * k, q = b.fim ? [1, 0.4, 0.12] : [0.62, 0.35, 1];
      L.sombra.poe(F.risco, b.x, 0.05, b.z, R * 2.6, 0, 1, 1, 0, 0, 0); L.chao.poe(F.espiral, b.x, 0.08, b.z, R * 2.3, t * 3, 1, 1, q[0], q[1], q[2]); L.brilhos.poe(F.anel, b.x, 0.8, b.z, R * 1.15, 0, 1, 1, q[0], q[1], q[2]);
      L.brilhos.poe(F.redemoinho, b.x, 1.1, b.z, R * 1.2, -t * 4, 1, 0.9, 1, 0.75, b.fim ? 0.4 : 1); L.escuro.poe(b.x, 1.1, b.z, R * 0.42, 0, 0);
      for (let i = 0; i < 6; i++) { const p = (t * 0.9 + i / 6) % 1, a = i * 1.047 + p * 5; L.brilhos.poe(F.brilho, b.x + cos(a) * R * (1.2 - p), 0.6 + p * 0.5, b.z + sin(a) * R * (1.2 - p), 0.4, p * 6, 1, p, 1, 0.9, 1); }
    }
  }

  // um tiro do grupo. i = número da bala
  bala(L, s, i, t) {
    const k = s.bk[i], x = s.bx[i], z = s.bz[i], vx = s.bvx[i], vz = s.bvz[i], evo = s.armas[s.bw[i]]?.evo && s.bw[i] < 250, f = 1 + min(1, s.bp[i] * 0.12), rot = atan2(vx, vz), vira = -atan2(vx, -vz), T = this.tiro, B1 = L.brilhos, r = s.br[i];
    const cauda = (tam, larg, a, c, atras = 0.5) => { const v = Math.hypot(vx, vz) || 1; B1.poe(F.risco, x - vx / v * atras * tam, 0.9, z - vz / v * atras * tam, tam, rot, larg / tam, a, c[0], c[1], c[2]); };
    switch (k) {
      case B.bala: if (evo) { B1.poe(F.risco, x, 0.95, z, 2.8 * f, rot, 0.16, 1.4, 1, 0.3, 0.12); B1.poe(F.chama, x, 0.95, z - 0.4, 0.55, vira + PI, 1, 1, 1, 0.75, 0.25); } else { B1.poe(F.risco, x, 0.95, z, 1.5 * f, rot, 0.3, 1.35, 1, 0.62, 0.2); } return;
      case B.chumbo: if (evo) { B1.poe(F.chama, x, 0.9, z, 0.95 * f, vira + PI, 1.1, 1, 1, 0.42, 0.1); B1.poe(F.bola, x, 0.9, z, 0.9, 0, 1, 0.5, 1, 0.5, 0.1); } else { B1.poe(F.risco, x, 0.95, z, 1.0 * f, rot, 0.55, 1.35, 1, 0.42, 0.16); B1.poe(F.bola, x, 0.95, z, 0.36, 0, 1, 1, 1, 0.9, 0.6); } return;
      case B.foguete: (evo ? T.bombona : T.foguete).poe(x, 0.9, z, evo ? 1.0 : 1.1, rot, t * 10); cauda(2.2, evo ? 1.1 : 0.8, 1, [1, 0.45, 0.12]); B1.poe(F.chama, x - vx * 0.045, 0.9, z - vz * 0.045, 0.9, vira + PI, 1, 1, 1, 0.7, 0.2); return;
      case B.drone: B1.poe(F.bola, x, 0.95, z, 0.8, 0, 1, 1.1, evo ? 1 : 0.55, 1, 0.25); cauda(1.3, 0.35, 0.8, [evo ? 1 : 0.5, 1, 0.25]); if (evo) B1.poe(F.flor, x, 1, z, 0.5, t * 6 + i, 1, 1, 0.3, 0.95, 0.35); else for (const l of [-1, 1]) B1.poe(F.pena, x + l * 0.16, 1.05, z + 0.05, 0.4, l * (0.9 + sin(t * 50 + i) * 0.5), 1, 0.6, 0.9, 1, 0.8); return;
      case B.bumerangue: T['bumerangue' + (evo ? 1 : 0)].poe(x, 0.8, z, min(2.4, r * 1.9), 0, t * 16); B1.poe(F.bola, x, 0.8, z, r * 2.4, 0, 1, 0.3, 1, evo ? 0.15 : 0.65, evo ? 0.3 : 0.2); B1.poe(F.espiral, x, 0.7, z, r * 3, -t * 10, 1, 0.45, 1, evo ? 0.2 : 0.7, evo ? 0.4 : 0.2); return;
      case B.soldado: { const n = s.fadaNivel, q = VISUAL[FORMAS[formaDe(n)].id], c = rgb(n ? q.cor : '#7cd8ff'), g = 1 + min(0.9, n * 0.06); B1.poe(F.risco, x, 0.95, z, 1.1 * f * g, 0, 0.3, 1.1, c[0] * 0.9, c[1] * 0.9, c[2] * 0.9); if (n) B1.poe(F[q.tiro], x, 0.98, z - 0.35, 0.44 * g, q.tiro === 'pena' || q.tiro === 'raio' || q.tiro === 'chama' ? (q.tiro === 'chama' ? PI : 0) : t * 5 + i, 1, 1, c[0], c[1], c[2]); return; }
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
