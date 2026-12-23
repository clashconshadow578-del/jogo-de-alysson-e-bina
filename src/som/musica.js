// Trilha de masmorra gerada na hora: baixo, bateria e sininho.
// Quanto mais monstros vivos na tela, mais frenética: acelera e vai ligando camadas.
import { audio } from './som.js';
import { trilhaDe } from './trilhas.js';

let ligada = false, humor = 'menu', mapa = 'catacumba', passo = 0, proximo = 0, relogio = null, ganho = null;
const f = (n) => 55 * 2 ** (n / 12);
const LOTADO = 70; // com mais ou menos esse tanto de monstros a música já está a 60% do frenesi

// calor vai de 0 (corredor vazio) a 1 (multidão)
let calor = 0, degrau = 0;
export const calorDe = (monstros) => 1 - Math.exp(-monstros / LOTADO);
export function agito(monstros, dt) { const a = calorDe(monstros); calor += (a - calor) * Math.min(1, dt * (a > calor ? 1.8 : 0.5)); } // sobe rápido, desce devagar

// O que toca em cada um dos 16 tempos do compasso
export function levada(h, c, i, compasso, tr = trilhaDe(h)) {
  if (h === 'menu') return { bpm: tr.bpm, corte: 620 };
  if (h === 'silencio') return { bpm: 66, corte: 200, bumbo: i % 8 === 0 || i % 8 === 2 }; // antes do chefão a música some: só um coração batendo
  const chefe = h === 'chefe', virada = c > 0.72 && compasso % 2 === 1 && i >= 12;
  return {
    bpm: tr.bpm + 58 * c, corte: (chefe ? 1100 : 620) + 1500 * c,
    bumbo: tr.bumbo[i] === 'x' || (c > 0.4 && i % 8 === 6) || (c > 0.62 && i % 8 === 3) || (c > 0.85 && i % 2 === 0),
    caixa: virada ? 0.07 + (i - 12) * 0.022 : tr.caixa[i] === 'x' ? 0.13 : c > 0.55 && i % 16 === 15 ? 0.07 : 0,
    chimbal: i % 4 === 2 ? 0.05 : i % 2 === 0 ? 0.026 : c > 0.25 ? 0.012 + 0.024 * c : 0,
    arpejo: c > 0.5 && (c > 0.75 || i % 2 === 0) ? 0.012 + 0.016 * c : 0,
    alarme: c > 0.9 && i % 8 === 0,
  };
}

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
    const i = passo % 16, compasso = Math.floor(passo / 16) % 4, tr = trilhaDe(humor, mapa), l = levada(humor, calor, i, compasso, tr), menu = humor === 'menu', mudo = humor === 'silencio';
    const d = 60 / l.bpm / 4 * (menu ? 2 : 1), t = proximo, b = tr.baixo[i], n = tr.sino[(i + 16 * (compasso >> (tr.sino.length > 16 ? 0 : 5))) % tr.sino.length];
    if (i === 0) degrau = menu ? 0 : calor > 0.8 ? 3 : calor > 0.5 ? 1 : 0; // na multidão o tom inteiro sobe
    const tom = tr.tom + tr.acordes[compasso] + degrau;
    if (b !== undefined && !mudo) som(a, tr.onda[0], f(b + tom), t, d * 1.7, tr.onda[0] === 'sawtooth' ? 0.15 : 0.24, l.corte);
    if (n !== undefined && !mudo && (menu || compasso % 2 === 1 || humor === 'chefe' || mapa !== 'catacumba' || calor > 0.35)) som(a, tr.onda[1], f(n + tom), t, d * 2.4, tr.onda[1] === 'square' ? 0.03 : menu ? 0.075 : 0.065, 2600);
    if (l.bumbo) bumbo(a, t, 0.34);
    if (l.caixa) bate(a, t, 0.13, l.caixa, 'bandpass', 1900);
    if (l.chimbal) bate(a, t, 0.035, l.chimbal, 'highpass', 7500);
    if (l.arpejo) som(a, 'square', f(tr.arpejo[(passo * 3) % 8] + tom), t, d * 1.1, l.arpejo, 3400);
    if (l.alarme) som(a, 'sawtooth', f(48 + tom + (i ? 1 : 0)), t, d * 6, 0.022, 2200);
    passo++; proximo += d;
  }
}
export function musica(on) { ligada = on; if (ganho) { ganho.gain.cancelScheduledValues(0); ganho.gain.value = on ? 0.5 : 0; } if (!relogio) relogio = setInterval(agendar, 60); }
// a música baixa para q (0 a 1) por alguns segundos, para uma voz passar na frente
export function abafar(q, seg) { const a = audio(); if (!a || !ganho || !ligada) return; const g = ganho.gain, t = a.ctx.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(0.5 * q, t, 0.08); g.setTargetAtTime(0.5, t + seg, 0.4); }
export function clima(h, m = mapa) { if (h !== humor || m !== mapa) { humor = h; mapa = m; passo = 0; if (h === 'menu') calor = 0; } }
