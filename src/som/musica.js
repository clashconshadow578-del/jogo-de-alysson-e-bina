// Trilha de masmorra gerada na hora: baixo, bateria e sininho. Fica mais agitada no chefão.
import { audio } from './som.js';

let ligada = false, humor = 'menu', passo = 0, proximo = 0, relogio = null, ganho = null;
const f = (n) => 55 * 2 ** (n / 12);
const BAIXO = { menu: [0, , , , 0, , , , 8, , , , 7, , , ,], jogo: [0, , 0, 12, , 0, 3, , 8, , 8, 20, , 7, 10, 7], chefe: [0, 0, 12, 0, 1, 0, 12, 0, 6, 6, 18, 6, 5, 5, 3, 1] };
const SINO = { menu: [24, , 27, , 31, , 27, , 32, , 27, , 31, , 26, ,], jogo: [36, , , 39, , , 43, , 44, , , 43, , 38, , ,], chefe: [36, 37, , 36, , 43, , 42, 36, 37, , 36, , 48, , 47] };
const BPM = { menu: 84, jogo: 132, chefe: 156 };

function som(a, tipo, freq, t, dur, vol, corte) {
  const o = a.ctx.createOscillator(), g = a.ctx.createGain(), q = a.ctx.createBiquadFilter();
  o.type = tipo; o.frequency.value = freq; q.type = 'lowpass'; q.frequency.setValueAtTime(corte, t); q.frequency.exponentialRampToValueAtTime(corte * 0.3, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0006, t + dur);
  o.connect(q).connect(g).connect(ganho); o.start(t); o.stop(t + dur + 0.03);
}
function bate(a, t, dur, vol, tipo, corte) {
  const s = a.ctx.createBufferSource(), q = a.ctx.createBiquadFilter(), g = a.ctx.createGain(); s.buffer = a.chiado; q.type = tipo; q.frequency.value = corte;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0006, t + dur); s.connect(q).connect(g).connect(ganho); s.start(t, (t * 7) % 0.7); s.stop(t + dur + 0.02);
}
function bumbo(a, t, vol) { const o = a.ctx.createOscillator(), g = a.ctx.createGain(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.11); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0006, t + 0.2); o.connect(g).connect(ganho); o.start(t); o.stop(t + 0.22); }

function agendar() {
  const a = audio(); if (!ligada || !a || a.ctx.state !== 'running') return;
  if (!ganho) { ganho = a.ctx.createGain(); ganho.gain.value = 0.5; ganho.connect(a.saida); }
  if (proximo < a.ctx.currentTime) proximo = a.ctx.currentTime + 0.05;
  while (proximo < a.ctx.currentTime + 0.2) {
    const i = passo % 16, d = 60 / BPM[humor] / 4 * (humor === 'menu' ? 2 : 1), t = proximo, b = BAIXO[humor][i], n = SINO[humor][i], compasso = Math.floor(passo / 16) % 4;
    const tom = compasso === 3 ? -2 : 0;
    if (b !== undefined) som(a, 'sawtooth', f(b + tom), t, d * 1.7, 0.15, humor === 'chefe' ? 1100 : 620);
    if (n !== undefined && (humor === 'menu' || compasso % 2 === 1 || humor === 'chefe')) som(a, humor === 'menu' ? 'triangle' : 'square', f(n + tom), t, d * 2.4, humor === 'menu' ? 0.075 : 0.03, 2600);
    if (humor !== 'menu') { if (i % 4 === 0 || (humor === 'chefe' && i % 8 === 6)) bumbo(a, t, 0.34); if (i % 8 === 4) bate(a, t, 0.13, 0.13, 'bandpass', 1900); if (i % 2 === 0) bate(a, t, 0.035, i % 4 === 2 ? 0.05 : 0.026, 'highpass', 7500); }
    passo++; proximo += d;
  }
}
export function musica(on) { ligada = on; if (ganho) ganho.gain.value = on ? 0.5 : 0; if (!relogio) relogio = setInterval(agendar, 60); }
export function clima(h) { if (h !== humor) { humor = h; passo = 0; } }
