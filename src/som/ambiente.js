// O som de fundo de cada mapa: ondas na praia, bolhas no fundo do mar, grilos na caverna... e o coração quando a vida acaba.
//   fundo = chiados que ficam tocando: [filtro, frequência, aperto, volume, vai e vem por segundo, quanto o volume balança]
//   zumbe = notas paradas: [onda, frequência, volume]      solta = sons soltos: [de quantos em quantos segundos, som]
import { audio, soando } from './som.js';

const rnd = (a, b) => a + Math.random() * (b - a);
let saida = null; // tudo do ambiente passa por aqui, baixinho
const env = (a, g, t, vol, sobe, dur) => { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + sobe); g.gain.exponentialRampToValueAtTime(0.0005, t + dur); };
function tom(a, tipo, f0, f1, dur, vol, { em = 0, sobe = 0.01, lado = rnd(-0.8, 0.8) } = {}) {
  const t = a.ctx.currentTime + em, o = a.ctx.createOscillator(), g = a.ctx.createGain(), p = a.ctx.createStereoPanner(); o.type = tipo; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur); env(a, g, t, vol, sobe, dur); p.pan.value = lado; o.connect(g).connect(p).connect(saida); o.start(t); o.stop(t + dur + 0.02);
}
function sopro(a, f0, f1, dur, vol, { em = 0, q = 1, sobe = 0.01, lado = rnd(-0.8, 0.8) } = {}) {
  const t = a.ctx.currentTime + em, s = a.ctx.createBufferSource(), f = a.ctx.createBiquadFilter(), g = a.ctx.createGain(), p = a.ctx.createStereoPanner(); s.buffer = a.chiado; s.loop = true; f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur); env(a, g, t, vol, sobe, dur); p.pan.value = lado; s.connect(f).connect(g).connect(p).connect(saida); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
}

const SOLTO = {
  grilo: (a) => { const f = rnd(4200, 5000), lado = rnd(-0.9, 0.9); for (let i = 0; i < 3; i++) for (let k = 0; k < 4; k++) tom(a, 'sine', f, f * 1.01, 0.022, 0.05, { em: i * 0.17 + k * 0.028, lado, sobe: 0.006 }); },
  gota: (a) => { const f = rnd(900, 1500), lado = rnd(-0.8, 0.8); tom(a, 'sine', f, f * 1.9, 0.09, 0.2, { lado }); tom(a, 'sine', f, f * 1.9, 0.09, 0.06, { em: 0.19, lado: -lado }); },
  corrente: (a) => { for (let i = 0; i < 5; i++) tom(a, 'square', rnd(1800, 3400), 1200, 0.05, 0.012, { em: i * rnd(0.06, 0.11) }); },
  gaivota: (a) => { const lado = rnd(-0.9, 0.9); for (let i = 0; i < 3 + Math.floor(rnd(0, 3)); i++) tom(a, 'sawtooth', rnd(1700, 1900), 1050, 0.2, 0.022, { em: i * 0.24, lado, sobe: 0.04 }); },
  bolha: (a) => { const n = 2 + Math.floor(rnd(0, 5)), lado = rnd(-0.8, 0.8); for (let i = 0; i < n; i++) { const f = rnd(260, 620); tom(a, 'sine', f, f * 2.3, 0.08, 0.13, { em: i * rnd(0.05, 0.11), lado }); } },
  baleia: (a) => { tom(a, 'sine', rnd(150, 210), rnd(320, 420), 1.7, 0.11, { sobe: 0.5 }); tom(a, 'sine', 330, 170, 2, 0.08, { em: 1.6, sobe: 0.5 }); },
  estalo: (a) => { for (let i = 0; i < 3 + Math.floor(rnd(0, 5)); i++) sopro(a, rnd(1500, 5200), 900, 0.03, rnd(0.08, 0.3), { em: rnd(0, 0.5), q: 2 }); },
  lava: (a) => { const f = rnd(70, 130); tom(a, 'sine', f, f * 1.9, 0.22, 0.32); tom(a, 'sine', f * 1.3, f * 2.4, 0.16, 0.2, { em: 0.2 }); },
  sininho: (a) => { const l = [0, 4, 7, 11, 14], b = 1568 * 2 ** (l[Math.floor(rnd(0, 5))] / 12); tom(a, 'sine', b, b, 1.4, 0.04); tom(a, 'sine', b * 1.5, b * 1.5, 1.1, 0.02, { em: 0.13 }); },
  passaro: (a) => { const lado = rnd(-0.9, 0.9); for (let i = 0; i < 4; i++) tom(a, 'sine', rnd(2600, 3400), rnd(3200, 4300), 0.07, 0.035, { em: i * 0.1, lado }); },
  pedra: (a) => { sopro(a, 260, 90, 0.7, 0.5, { q: 0.8 }); for (let i = 0; i < 4; i++) sopro(a, rnd(500, 1100), 300, 0.05, 0.16, { em: 0.2 + i * rnd(0.08, 0.16), q: 3 }); },
  coruja: (a) => { const lado = rnd(-0.9, 0.9); for (const [e, d] of [[0, 0.16], [0.3, 0.5]]) tom(a, 'sine', 420, 370, d, 0.07, { em: e, sobe: 0.05, lado }); },
  caixinha: (a) => { const l = [0, 4, 7, 12, 16, 12]; for (let i = 0; i < 4; i++) { const f = 1047 * 2 ** (l[Math.floor(rnd(0, 6))] / 12); tom(a, 'triangle', f, f, 0.5, 0.035, { em: i * 0.19, lado: 0.3 }); } },
  estouro: (a) => { const f = rnd(500, 900); tom(a, 'sine', f, f * 2.6, 0.05, 0.12); sopro(a, 2400, 1200, 0.03, 0.12, { em: 0.04 }); },
  uivo: (a) => { const f = rnd(480, 640); tom(a, 'sine', f, f * 1.35, 1.2, 0.045, { sobe: 0.5 }); tom(a, 'sine', f * 1.35, f * 0.8, 1.6, 0.04, { em: 1.1, sobe: 0.3 }); },
  gelinho: (a) => { for (let i = 0; i < 3; i++) { const f = rnd(2600, 4400); tom(a, 'sine', f, f, 0.35, 0.022, { em: i * rnd(0.05, 0.14) }); } },
  radar: (a) => { tom(a, 'sine', 1180, 1180, 0.5, 0.05); tom(a, 'sine', 1180, 1180, 0.5, 0.018, { em: 0.42 }); },
  cometa: (a) => { sopro(a, 5200, 500, 1.3, 0.13, { sobe: 0.3, q: 3 }); tom(a, 'sine', 2300, 280, 1.2, 0.03, { sobe: 0.2 }); },
};
const VENTO = ['bandpass', 420, 0.7, 0.13, 0.09, 0.6];
export const AMBIENTES = {
  menu: { fundo: [['bandpass', 380, 0.8, 0.06, 0.07, 0.5]], solta: [[[0.7, 1.7], 'grilo'], [[9, 20], 'coruja']] },
  catacumba: { fundo: [VENTO], solta: [[[1.6, 4.5], 'gota'], [[9, 19], 'corrente']] },
  praia: { fundo: [['lowpass', 900, 0.4, 0.3, 0.12, 0.9], ['highpass', 3800, 0.4, 0.05, 0.12, 0.9]], solta: [[[4, 10], 'gaivota']] },
  cogumelos: { fundo: [['bandpass', 300, 0.8, 0.09, 0.08, 0.5]], solta: [[[0.8, 1.9], 'grilo'], [[3, 7], 'gota'], [[4, 9], 'bolha']] },
  ceu: { fundo: [['bandpass', 1100, 0.5, 0.07, 0.1, 0.8]], solta: [[[2.4, 6], 'sininho'], [[4, 9], 'passaro']] },
  fornalha: { fundo: [['lowpass', 190, 0.5, 0.5, 0.2, 0.4]], solta: [[[0.3, 1.1], 'estalo'], [[1.6, 4], 'lava']] },
  mar: { fundo: [['lowpass', 330, 0.6, 0.42, 0.11, 0.5]], solta: [[[1, 3], 'bolha'], [[10, 20], 'baleia']] },
  ruinas: { fundo: [['bandpass', 560, 1.2, 0.12, 0.07, 0.8]], solta: [[[5, 12], 'pedra'], [[7, 15], 'coruja'], [[1.8, 4], 'grilo']] },
  doces: { fundo: [['bandpass', 1500, 0.5, 0.02, 0.1, 0.5]], solta: [[[3, 7], 'caixinha'], [[1.2, 3.4], 'estouro']] },
  cripta: { fundo: [['bandpass', 760, 3.5, 0.2, 0.13, 0.85], ['highpass', 5200, 0.5, 0.012, 0.09, 0.7]], solta: [[[7, 15], 'uivo'], [[2, 5], 'gelinho']] },
  espaco: { fundo: [['lowpass', 160, 0.7, 0.3, 0.05, 0.4]], zumbe: [['sine', 55, 0.09], ['sine', 55.6, 0.09], ['triangle', 165, 0.014]], solta: [[[3, 7], 'radar'], [[7, 15], 'cometa'], [[4, 9], 'sininho']] },
};

let atual = null, camada = null, espera = [], relogio = null;
function apagar(a) { if (!camada) return; const t = a.ctx.currentTime, { g, nos } = camada; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, 0.4); for (const n of nos) n.stop(t + 2.2); camada = null; }
function acender(a, id) {
  const d = AMBIENTES[id], t = a.ctx.currentTime, g = a.ctx.createGain(), nos = []; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + 1.6); g.connect(saida);
  for (const [tipo, f, q, vol, vel, quanto] of d.fundo) {
    const s = a.ctx.createBufferSource(), fi = a.ctx.createBiquadFilter(), v = a.ctx.createGain(), l = a.ctx.createOscillator(), lg = a.ctx.createGain(); s.buffer = a.chiado; s.loop = true; fi.type = tipo; fi.frequency.value = f; fi.Q.value = q; v.gain.value = vol * (1 - quanto / 2); l.frequency.value = vel; lg.gain.value = vol * quanto / 2;
    l.connect(lg).connect(v.gain); s.connect(fi).connect(v).connect(g); s.start(); l.start(); nos.push(s, l);
  }
  for (const [tipo, f, vol] of d.zumbe || []) { const o = a.ctx.createOscillator(), v = a.ctx.createGain(); o.type = tipo; o.frequency.value = f; v.gain.value = vol; o.connect(v).connect(g); o.start(); nos.push(o); }
  camada = { id, g, nos }; espera = d.solta.map(([[a0, a1]]) => rnd(a0, a1) * 0.5);
}
function cuidar() {
  const a = audio(); if (!a || a.ctx.state !== 'running') return;
  if (!saida) { saida = a.ctx.createGain(); saida.gain.value = 0.55; saida.connect(a.saida); }
  if (!soando() || (camada && camada.id !== atual)) { apagar(a); if (!soando()) return; }
  if (!camada && atual) acender(a, atual);
  AMBIENTES[atual]?.solta.forEach(([[a0, a1], som], i) => { if ((espera[i] -= 0.2) <= 0) { espera[i] = rnd(a0, a1); SOLTO[som](a); } });
}
export function ambiente(id) { atual = AMBIENTES[id] ? id : 'catacumba'; relogio ||= setInterval(cuidar, 200); }

// tum-tum quando a vida está no fim: quanto menos vida, mais rápido
let bate = 0;
export function coracao(vida, dt) {
  if (vida <= 0 || vida > 0.3 || !soando()) { bate = 0; return; } if ((bate -= dt) > 0) return; bate = 0.5 + vida * 1.4;
  const a = audio(); if (saida) for (const [em, v] of [[0, 0.75], [0.16, 0.5]]) tom(a, 'sine', 74, 38, 0.15, v, { em, lado: 0 });
}
