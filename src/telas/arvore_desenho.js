// Pinta a árvore de habilidades num canvas: tronco, galhos, seiva correndo, folhas, nós e nomes. Quem cuida de toque e botões é arvore.js
import { NOS, RAMOS, coroaDe } from '../conteudo/arvore/index.js';
import { desenhoDe } from './icones.js';

const { sin, cos, PI, min, max, abs, hypot } = Math, TAU = PI * 2;
export const RAIO = { coracao: 50, folha: 19, poder: 33, chave: 42, coroa: 62, broto: 36 };
const lista = Object.values(NOS), COR0 = ['#ff7ab8', '#ffe0a8'];
const cor = (n) => (n.ramo ? RAMOS[n.ramo].cor : COR0);
const sorte = (i) => { const v = sin(i * 127.1 + 11.7) * 43758.5; return v - Math.floor(v); };

// galhos: saem no rumo do coração para fora e entortam no meio, como galho mesmo. Mais grossos perto do tronco
const GALHOS = [];
for (const a of lista) for (const v of a.viz) {
  const b = NOS[v]; if (a.id > b.id) continue; const [p, q] = a.r <= b.r ? [a, b] : [b, a], ponte = abs(p.r - q.r) < 0.7 || p.id.startsWith('ponte') || q.id.startsWith('ponte'), P = new Path2D(); P.moveTo(p.x, p.y);
  const dp = hypot(p.x, p.y) || 1, dq = hypot(q.x, q.y) || 1, m = (dp + dq) / 2;
  if (ponte) { const k = 1.06; P.quadraticCurveTo((p.x + q.x) / 2 * k, (p.y + q.y) / 2 * k, q.x, q.y); } else if (p.id === 'coracao') P.quadraticCurveTo(q.x * 0.45, q.y * 0.45 - 12, q.x, q.y); else P.bezierCurveTo(p.x / dp * m, p.y / dp * m, q.x / dq * m, q.y / dq * m, q.x, q.y);
  GALHOS.push({ p, q, P, ponte, larg: ponte ? 5 : max(6, 40 * (1 - q.r / 15.5) ** 1.5 + 6), x: (p.x + q.x) / 2, y: (p.y + q.y) / 2, cor: cor(q.ramo ? q : p) });
}
const FAIXAS = [...new Set(GALHOS.map((g) => Math.round(g.larg)))].sort((a, b) => b - a);
const junta = (l) => { const P = new Path2D(); for (const g of l) P.addPath(g.P); return P; };
const TODOS = FAIXAS.map((w) => [w, junta(GALHOS.filter((g) => Math.round(g.larg) === w))]);
const mistura = (a, b, k) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
const DORME = [...Object.values(RAMOS).map((r) => r.cor[0]), COR0[0]].map((c) => { const l = GALHOS.filter((g) => g.cor[0] === c); return { casca: mistura('#5a3a50', c, 0.22), luz: mistura('#8a6278', c, 0.4), faixas: FAIXAS.map((w) => [w, l.filter((g) => Math.round(g.larg) === w)]).filter((x) => x[1].length).map(([w, x]) => [w, junta(x)]) }; }); // casca com um quê da cor do galho

// tronco e raízes, só de enfeite
const TRONCO = new Path2D('M-62 0C-70 260-96 470-150 640C-220 800-420 880-640 930C-440 925-300 905-215 870C-250 960-330 1030-430 1080C-290 1050-180 985-120 905C-112 1000-130 1090-170 1180C-85 1110-40 1010-30 915C-14 1010 14 1080 62 1190C74 1080 72 990 62 905C130 985 240 1050 400 1090C300 1030 226 960 205 875C300 910 440 930 650 935C420 885 226 800 152 640C98 470 72 260 62 0Z');
const VEIOS = [[-30, 40, -70, 620], [-6, 60, -14, 800], [22, 30, 50, 700], [44, 90, 96, 600], [-48, 260, -110, 700]].map(([a, b, c, d]) => { const P = new Path2D(); P.moveTo(a, b); P.bezierCurveTo(a - 8, b + 180, c + 26, d - 220, c, d); return P; });

const cria = (lado) => { const c = document.createElement('canvas'); c.width = c.height = lado; return c; };
const FIG = {}, FOLHA = {}; let velho = 0; // FIG = desenho pronto de cada nó; velho sobe quando um ícone termina de carregar
const ICONE = {}; function icone(id, tinta) { const k = id + tinta, i = (ICONE[k] ||= Object.assign(new Image(), { src: `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="96" height="96" fill="${tinta}" color="${tinta}">${desenhoDe(id)}</svg>`)}`, onload() { this.ok = 1; velho++; } })); return i.ok ? i : null; }

// estado: 0 = longe, 1 = dá para aprender, 2 = é dela
function figura(n, estado) {
  const k = `${n.tipo}|${n.icone}|${n.ramo}|${estado}`, ja = FIG[k]; if (ja && (ja.ok || ja.velho === velho)) return ja;
  const R = RAIO[n.tipo], E = 2, L = (R + 16) * 2 * E, c = ja || cria(L), g = c.getContext('2d'), [a, b] = cor(n), lados = { chave: 8, coroa: 12, broto: 6 }[n.tipo]; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, L, L); g.setTransform(E, 0, 0, E, L / 2, L / 2);
  const forma = (r) => { g.beginPath(); if (!lados) g.arc(0, 0, r, 0, TAU); else for (let i = 0; i < lados * 2; i++) { const q = i / (lados * 2) * TAU - PI / 2, s = i % 2 ? r * (n.tipo === 'coroa' ? 0.86 : 0.9) : r; g.lineTo(cos(q) * s, sin(q) * s); } g.closePath(); };
  if (estado === 2) { const h = g.createRadialGradient(0, 0, R * 0.7, 0, 0, R + 15); h.addColorStop(0, a + 'cc'); h.addColorStop(1, a + '00'); g.fillStyle = h; g.fillRect(-R - 16, -R - 16, 2 * R + 32, 2 * R + 32); }
  forma(R + 3); g.fillStyle = '#150a18'; g.fill(); forma(R); const f = g.createLinearGradient(0, -R, 0, R); if (estado === 2) { f.addColorStop(0, b); f.addColorStop(0.45, a); f.addColorStop(1, '#3a1638'); } else if (estado) { f.addColorStop(0, '#5a3c62'); f.addColorStop(1, '#2c1833'); } else { f.addColorStop(0, mistura('#43304a', a, 0.16)); f.addColorStop(1, '#231529'); } g.fillStyle = f; g.fill();
  g.lineWidth = n.tipo === 'folha' ? 2.500 : 4; g.strokeStyle = estado === 2 ? '#fff3dc' : estado ? a : mistura('#6b5674', a, 0.42); forma(R - g.lineWidth / 2); g.stroke();
  if (n.tipo !== 'folha') { forma(R - 9); g.lineWidth = 1.500; g.strokeStyle = estado === 2 ? '#ffffff88' : estado ? a + '88' : '#5b476388'; g.stroke(); }
  const t = R * (n.tipo === 'folha' ? 1.15 : 1.02), i = icone(n.icone, estado === 2 ? '#2a0d26' : estado ? '#ffe9f2' : '#b9a3c0'); if (i) g.drawImage(i, -t / 2, -t / 2, t, t); c.ok = !!i; c.velho = velho; return (FIG[k] = c);
}
function folha(ramo) { // uma folhinha com nervura, na cor do galho
  if (FOLHA[ramo]) return FOLHA[ramo]; const c = cria(64), g = c.getContext('2d'), [a, b] = ramo === 'null' ? COR0 : RAMOS[ramo].cor; g.translate(32, 60); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-26, -14, -20, -44, 0, -58); g.bezierCurveTo(20, -44, 26, -14, 0, 0); const f = g.createLinearGradient(-16, -50, 16, 0); f.addColorStop(0, b); f.addColorStop(1, a); g.fillStyle = f; g.fill(); g.strokeStyle = '#ffffff66'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -2); g.lineTo(0, -48); for (const y of [-16, -28, -39]) { g.moveTo(0, y); g.lineTo(-9, y - 8); g.moveTo(0, y); g.lineTo(9, y - 8); } g.stroke(); return (FOLHA[ramo] = c);
}
const ESTRELAS = Array.from({ length: 150 }, (_, i) => [sorte(i), sorte(i + 300), 0.4 + sorte(i + 600) * 1.4, 0.15 + sorte(i + 900) * 0.35]);

export class Pintor {
  constructor(tela) { this.c = tela; this.g = tela.getContext('2d'); this.cam = { x: 0, y: -260, z: 0.5 }; this.t = 0; this.brotou = {}; this.fagulhas = []; }
  medir() { const d = min(2, devicePixelRatio || 1), r = this.c.getBoundingClientRect(); if (this.w === r.width && this.h === r.height && this.d === d) return; this.w = r.width; this.h = r.height; this.d = d; this.c.width = Math.round(r.width * d); this.c.height = Math.round(r.height * d); }
  // o que ela já sabe mudou: refaz os caminhos acesos
  atualiza(tem) {
    const seu = (id) => id === 'coracao' || tem[id], por = {}; this.tem = tem; this.coroa = coroaDe(tem); this.estado = {}; for (const n of lista) this.estado[n.id] = seu(n.id) ? 2 : n.viz.some(seu) ? 1 : 0;
    for (const g of GALHOS) if (seu(g.p.id) && seu(g.q.id)) ((por[g.cor[0]] ||= { cor: g.cor, l: [] }).l.push(g)); this.acesos = Object.values(por).map(({ cor: c, l }) => ({ cor: c, tudo: junta(l), faixas: FAIXAS.map((w) => [w, l.filter((g) => Math.round(g.larg) === w)]).filter((x) => x[1].length).map(([w, x]) => [w, junta(x)]) }));
    const v = {}; for (const g of GALHOS) if (seu(g.p.id) && seu(g.q.id)) (v[g.q.id] = g); this.folhas = Object.values(v);
  }
  brota(id) { const n = NOS[id], [a, b] = cor(n); this.brotou[id] = this.t; for (let i = 0; i < (n.tipo === 'folha' ? 14 : 34); i++) { const q = sorte(i + this.t) * TAU, v = 60 + sorte(i * 3 + this.t) * 260; this.fagulhas.push({ x: n.x, y: n.y, vx: cos(q) * v, vy: sin(q) * v - 60, t: 0, T: 0.7 + sorte(i * 7) * 0.7, c: i % 2 ? a : b, r: q }); } }
  tela(x, y) { const { cam } = this; return [(x - cam.x) * cam.z + this.w / 2, (y - cam.y) * cam.z + this.h / 2]; }
  mundo(x, y) { const { cam } = this; return [(x - this.w / 2) / cam.z + cam.x, (y - this.h / 2) / cam.z + cam.y]; }
  perto(x, y) { const [a, b] = this.mundo(x, y), folga = 13 / this.cam.z; let m = null, d0 = 1e9; for (const n of lista) { const d = hypot(n.x - a, n.y - b) - RAIO[n.tipo]; if (d < folga && d < d0) { d0 = d; m = n.id; } } return m; }

  desenhar(dt, { foco, rota }) {
    this.medir(); this.t += dt; const { g, cam, t, w, h, d } = this, z = cam.z, vx = w / 2 / z + 90, vy = h / 2 / z + 90, visto = (n) => abs(n.x - cam.x) < vx && abs(n.y - cam.y) < vy; if (!w || !h) return;
    g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h);
    for (const [x, y, r, k] of ESTRELAS) { const px = ((x * w - cam.x * z * k * 0.3) % w + w) % w, py = ((y * h - cam.y * z * k * 0.3) % h + h) % h; g.globalAlpha = 0.25 + 0.35 * abs(sin(t * k * 3 + x * 40)); g.fillStyle = k > 0.35 ? '#ffd9ec' : '#c8b0ff'; g.fillRect(px, py, r, r); } g.globalAlpha = 1;
    g.setTransform(d * z, 0, 0, d * z, d * (w / 2 - cam.x * z), d * (h / 2 - cam.y * z)); g.lineCap = g.lineJoin = 'round';
    // clarão de cada galho, na cor dele: de longe dá para ver a copa inteira
    for (const id in RAMOS) { const n = NOS[`${id}.coroa`], k = min(1, (this.pontos?.[id] || 0) / 40), x = n.x * 0.72, y = n.y * 0.72, a = g.createRadialGradient(x, y, 0, x, y, 640), c = RAMOS[id].cor[0], f = Math.round(48 + 52 * k).toString(16).padStart(2, '0'); a.addColorStop(0, c + f); a.addColorStop(1, c + '00'); g.fillStyle = a; g.fillRect(x - 640, y - 640, 1280, 1280); }
    // tronco e galhos apagados
    const casca = g.createLinearGradient(-160, 0, 160, 0); casca.addColorStop(0, '#2a1526'); casca.addColorStop(0.35, '#6a4050'); casca.addColorStop(0.6, '#4c2b40'); casca.addColorStop(1, '#1f0f20'); g.fillStyle = casca; g.fill(TRONCO); g.strokeStyle = '#150a18'; g.lineWidth = 8; g.stroke(TRONCO); g.strokeStyle = '#1a0b1a99'; g.lineWidth = 7; for (const v of VEIOS) g.stroke(v);
    g.strokeStyle = '#150a18'; for (const [l, P] of TODOS) { g.lineWidth = l + 7; g.stroke(P); } const engorda = z < 0.2 ? 1.5 : 1; for (const { casca: c, luz, faixas } of DORME) { g.strokeStyle = c; for (const [l, P] of faixas) { g.lineWidth = l * engorda; g.stroke(P); } g.strokeStyle = luz; for (const [l, P] of faixas) { g.lineWidth = l * 0.28; g.stroke(P); } }
    // galhos dela: casca colorida, brilho e a seiva correndo do coração para fora
    for (const { cor: [a, b], tudo, faixas } of this.acesos) { g.strokeStyle = a; for (const [l, P] of faixas) { g.lineWidth = l; g.stroke(P); } g.globalCompositeOperation = 'lighter'; g.strokeStyle = a + '30'; for (const [l, P] of faixas) { g.lineWidth = l + 20 + 5 * sin(t * 2); g.stroke(P); } g.globalCompositeOperation = 'source-over'; g.strokeStyle = b; for (const [l, P] of faixas) { g.lineWidth = l * 0.34; g.stroke(P); } g.setLineDash([16, 92]); g.lineDashOffset = -t * 90; g.lineWidth = 7; g.strokeStyle = '#ffffff'; g.stroke(tudo); g.setLineDash([]); }
    if (rota?.length) { g.setLineDash([10, 12]); g.lineDashOffset = -t * 40; g.lineWidth = 6; g.strokeStyle = '#fff3a8'; const s = new Set(rota); for (const e of GALHOS) if ((s.has(e.p.id) || this.estado[e.p.id] === 2) && (s.has(e.q.id) || this.estado[e.q.id] === 2) && (s.has(e.p.id) || s.has(e.q.id))) g.stroke(e.P); g.setLineDash([]); }
    // folhagem adormecida: a copa já tem corpo antes do primeiro ponto
    g.globalAlpha = 0.34; for (const n of lista) { if (this.estado[n.id] === 2 || !n.ramo || !visto(n)) continue; const f = folha(n.ramo), R = RAIO[n.tipo], i0 = n.x * 0.37 + n.y; for (let i = 0; i < 3; i++) { const q = i * 2.09 + sorte(i0 + i) * 1.8, s = (n.tipo === 'folha' ? 30 : 44) * (0.8 + sorte(i0 + i * 9) * 0.5) * (z < 0.2 ? 1.7 : 1); g.save(); g.translate(n.x + cos(q) * R * 0.8, n.y + sin(q) * R * 0.8); g.rotate(q + PI / 2 + sin(t * 1.1 + i0 + i) * 0.1); g.drawImage(f, -s / 2, -s, s, s); g.restore(); } } g.globalAlpha = 1;
    // folhas: nascem em volta do que ela aprendeu e balançam com o vento
    const quantas = z < 0.2 ? 3 : 5; for (const e of this.folhas) { const n = e.q; if (!visto(n)) continue; const f = folha(String(n.ramo)), R = RAIO[n.tipo], nasce = min(1, (t - (this.brotou[n.id] ?? -9)) * 1.6), i0 = n.x * 0.37 + n.y; for (let i = 0; i < quantas; i++) { const q = i / quantas * TAU + sorte(i0 + i) * 1.3, s = (n.tipo === 'folha' ? 24 : 38) * (0.75 + sorte(i0 + i * 9) * 0.5) * nasce; g.save(); g.translate(n.x + cos(q) * R * 0.8, n.y + sin(q) * R * 0.8); g.rotate(q + PI / 2 + sin(t * 1.4 + i0 + i) * 0.16); g.drawImage(f, -s / 2, -s, s, s); g.restore(); } }
    // nós
    for (const n of lista) {
      if (!visto(n)) continue; const e = this.estado[n.id], f = figura(n, e), k = t - (this.brotou[n.id] ?? -9), pop = k < 0.5 ? 1 + sin(k / 0.5 * PI) * 0.5 : 1, L = (RAIO[n.tipo] + 16) * pop * (n.tipo === 'coracao' ? 1 + 0.05 * sin(t * 4) : 1);
      if (n.tipo === 'coroa' && e === 2) { g.save(); g.translate(n.x, n.y); g.rotate(t * 0.3); g.globalAlpha = 0.5; g.fillStyle = cor(n)[1]; for (let i = 0; i < 12; i++) { g.rotate(TAU / 12); g.beginPath(); g.moveTo(-7, -60); g.lineTo(0, -118 - 10 * sin(t * 2 + i)); g.lineTo(7, -60); g.fill(); } g.restore(); }
      if (e === 1 && this.livres > 0 && !(n.tipo === 'coroa' && this.coroa)) { const p = (t * 0.8) % 1; g.globalAlpha = 0.8 * (1 - p); g.strokeStyle = cor(n)[0]; g.lineWidth = 4; g.beginPath(); g.arc(n.x, n.y, RAIO[n.tipo] + p * 16, 0, TAU); g.stroke(); g.globalAlpha = 1; }
      g.drawImage(f, n.x - L, n.y - L, L * 2, L * 2);
      if (n.id === foco) { g.strokeStyle = '#fff3a8'; g.lineWidth = 5; g.setLineDash([16, 10]); g.lineDashOffset = t * 30; g.beginPath(); g.arc(n.x, n.y, RAIO[n.tipo] + 13, 0, TAU); g.stroke(); g.setLineDash([]); }
      if (n.tipo === 'broto' && this.tem[n.id]) { g.font = "800 30px 'Barlow Condensed'"; g.textAlign = 'center'; g.lineWidth = 7; g.strokeStyle = '#150a18'; g.strokeText(this.tem[n.id], n.x + 30, n.y + 40); g.fillStyle = '#fff'; g.fillText(this.tem[n.id], n.x + 30, n.y + 40); }
    }
    // nomes: os dos poderes aparecem de perto, os dos galhos de longe
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; if (z > 0.42) for (const n of lista) if (n.tipo !== 'folha' && n.tipo !== 'coracao' && !n.id.startsWith('ponte') && visto(n)) { const y = n.y + RAIO[n.tipo] + 17, tam = n.tipo === 'poder' ? 20 : 25; g.globalAlpha = min(1, (z - 0.42) * 6); g.font = `700 ${tam}px 'Barlow Condensed'`; g.lineWidth = 6; g.strokeStyle = '#150a18ee'; g.strokeText(n.nome, n.x, y); g.fillStyle = this.estado[n.id] === 2 ? '#fff3dc' : '#cbb6cf'; g.fillText(n.nome, n.x, y); } g.globalAlpha = 1;
    if (z < 0.24) for (const id in RAMOS) { const n = NOS[`${id}.coroa`], tam = min(210, 23 / z); g.font = `700 ${tam}px 'Grenze Gotisch'`; const meia = g.measureText(RAMOS[id].nome).width / 2 + 12 / z, x = max(cam.x - w / 2 / z + meia, min(cam.x + w / 2 / z - meia, n.x * 1.2)), y = n.y * 1.22 + (n.y > 0 ? 60 : 0); g.globalAlpha = min(1, (0.24 - z) * 20); g.lineWidth = tam * 0.22; g.strokeStyle = '#150a18'; g.strokeText(RAMOS[id].nome, x, y); g.fillStyle = RAMOS[id].cor[1]; g.fillText(RAMOS[id].nome, x, y); } g.globalAlpha = 1;
    // fagulhas de quando aprende
    g.globalCompositeOperation = 'lighter'; this.fagulhas = this.fagulhas.filter((f) => (f.t += dt) < f.T); for (const f of this.fagulhas) { const k = 1 - f.t / f.T; g.globalAlpha = k; g.fillStyle = f.c; g.save(); g.translate(f.x + f.vx * f.t, f.y + f.vy * f.t + 140 * f.t * f.t); g.rotate(f.r + f.t * 5); const s = 10 * k + 3; g.beginPath(); g.moveTo(0, -s); g.lineTo(s * 0.35, 0); g.lineTo(0, s); g.lineTo(-s * 0.35, 0); g.fill(); g.restore(); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
}
