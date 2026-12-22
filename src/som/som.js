// Efeitos sonoros feitos na hora com WebAudio: nenhum arquivo para baixar.
let ctx = null, saida = null, ligado = true, chiado = null;
const ultimo = {}; // evita empilhar o mesmo som 50 vezes

export function ligarAudio() { // o navegador só deixa tocar depois do primeiro toque
  if (!ctx) {
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return null;
    ctx = new A(); saida = ctx.createDynamicsCompressor(); saida.threshold.value = -16; saida.ratio.value = 7;
    const g = ctx.createGain(); g.gain.value = 0.75; saida.connect(g).connect(ctx.destination);
    chiado = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = chiado.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}
export const audio = () => ctx && { ctx, saida, chiado };
export const volume = (on) => { ligado = on; };
export const dormir = (sim) => { if (ctx) (sim ? ctx.suspend() : ctx.resume()).catch(() => {}); };

function nota(tipo, f0, f1, dur, vol, atraso = 0) {
  const t = ctx.currentTime + atraso, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = tipo; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
  o.connect(g).connect(saida); o.start(t); o.stop(t + dur + 0.02);
}
function ruido(dur, vol, f0, f1, tipo = 'lowpass', atraso = 0) {
  const t = ctx.currentTime + atraso, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = chiado; f.type = tipo; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
  s.connect(f).connect(g).connect(saida); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
}
function risada(n, vol = 0.07) { // gritinhos agudos da fadinha
  for (let i = 0; i < n; i++) { const f = 1150 + Math.random() * 750, a = i * 0.075; nota('triangle', f, f * (1.25 + Math.random() * 0.3), 0.05, vol, a); nota('sine', f * 2.02, f * 2.5, 0.045, vol * 0.45, a); }
}
const rnd = (v) => v * (0.92 + Math.random() * 0.16);
let escala = 0, quandoMoeda = 0;

const SONS = {
  tiro: [0.05, () => { nota('square', rnd(640), 170, 0.07, 0.045); ruido(0.04, 0.05, 5000, 900); }],
  escopeta: [0.08, () => { ruido(0.16, 0.2, 3600, 240); nota('square', 180, 50, 0.1, 0.08); }],
  bazuca: [0.1, () => { ruido(0.3, 0.13, 700, 2400, 'bandpass'); nota('sawtooth', 150, 60, 0.2, 0.06); }],
  vagalume: [0.08, () => nota('sine', rnd(1300), 2100, 0.07, 0.028)],
  bumerangue: [0.1, () => { nota('triangle', 420, 760, 0.16, 0.05); }],
  laser: [0.3, () => { nota('sawtooth', 1700, 240, 0.75, 0.055); nota('sawtooth', 1712, 236, 0.75, 0.05); }],
  acerto: [0.045, () => ruido(0.035, 0.05, rnd(3200), 900, 'bandpass')],
  casca: [0.07, () => { nota('square', rnd(1900), 1300, 0.05, 0.03); ruido(0.05, 0.05, 4200, 1800, 'bandpass'); }],
  item: [0.3, () => { [392, 494, 587, 784, 988, 1175].forEach((f, i) => { nota('triangle', f, f, 0.4, 0.09, i * 0.085); nota('square', f * 2, f * 2, 0.16, 0.02, i * 0.085); }); risada(6, 0.08); }],
  mimo: [0.2, () => { [659, 880, 1319].forEach((f, i) => { nota('triangle', f, f, 0.22, 0.1, i * 0.07); nota('square', f, f, 0.08, 0.03, i * 0.07); }); risada(3, 0.07); }],
  evoluiu: [0.3, () => { nota('sawtooth', 90, 720, 0.55, 0.12); ruido(0.6, 0.12, 400, 7000, 'bandpass'); [523, 784, 1047, 1319, 1568, 2093].forEach((f, i) => nota('square', f, f, 0.3, 0.05, 0.4 + i * 0.055)); risada(9, 0.09); }],
  fusao: [0.25, () => { nota('sine', 260, 1300, 0.32, 0.12); [784, 988, 1175, 1568].forEach((f, i) => { nota('triangle', f, f * 1.01, 0.3, 0.08, 0.16 + i * 0.05); nota('square', f / 2, f, 0.12, 0.025, 0.16 + i * 0.05); }); risada(7, 0.09); }],
  morte: [0.05, () => { ruido(0.09, 0.09, rnd(1500), 200); nota('triangle', rnd(320), 90, 0.09, 0.06); }],
  moeda: [0.045, () => { const a = ctx.currentTime; escala = a - quandoMoeda < 0.35 ? Math.min(12, escala + 1) : 0; quandoMoeda = a; const f = 880 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28][escala] / 12); nota('square', f, f, 0.045, 0.026); nota('square', f * 1.5, f * 1.5, 0.11, 0.026, 0.04); }],
  explosao: [0.07, () => { ruido(0.42, 0.28, 1300, 60); nota('sine', 130, 34, 0.34, 0.22); }],
  dor: [0.1, () => { nota('sawtooth', 520, 170, 0.16, 0.12); ruido(0.1, 0.16, 1400, 240); }],
  raio: [0.08, () => { ruido(0.13, 0.12, 6000, 1400, 'highpass'); nota('sawtooth', 1900, 170, 0.11, 0.045); }],
  gelo: [0.2, () => { ruido(0.42, 0.09, 2600, 8000, 'bandpass'); [1568, 2093, 2637].forEach((f, i) => nota('sine', f, f, 0.24, 0.035, i * 0.045)); }],
  nivel: [0.2, () => { [523, 659, 784, 1047].forEach((f, i) => nota('square', f, f, 0.13, 0.05, i * 0.065)); risada(5); }],
  carta: [0.05, () => { nota('triangle', 660, 990, 0.09, 0.1); }],
  reliquia: [0.1, () => [392, 523, 659, 784, 1047, 1319].forEach((f, i) => nota('triangle', f, f, 0.28, 0.08, i * 0.07))],
  portal: [0.1, () => { nota('sine', 380, 1100, 0.24, 0.11); ruido(0.24, 0.06, 900, 5200, 'bandpass'); }],
  portalRuim: [0.1, () => { nota('sawtooth', 320, 88, 0.32, 0.1); }],
  sobe: [0.05, () => nota('square', 700, 980, 0.05, 0.035)],
  bau: [0.1, () => { ruido(0.16, 0.16, 2100, 280); [659, 880, 1109, 1319].forEach((f, i) => nota('square', f, f, 0.14, 0.05, 0.05 + i * 0.07)); }],
  alerta: [0.5, () => { for (let i = 0; i < 3; i++) { nota('sawtooth', 220, 208, 0.34, 0.09, i * 0.46); nota('sawtooth', 233, 220, 0.34, 0.09, i * 0.46); } }],
  chefe: [0.5, () => { nota('sawtooth', 92, 32, 1.3, 0.26); ruido(1.2, 0.24, 560, 60); }],
  chefeMorto: [0.5, () => { ruido(1.5, 0.36, 2400, 40); nota('sine', 160, 24, 1.3, 0.3); [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => nota('square', f, f, 0.32, 0.06, 0.35 + i * 0.1)); risada(9, 0.09); }],
  golpe: [0.1, () => { nota('sine', 110, 30, 0.26, 0.24); ruido(0.16, 0.16, 800, 90); }],
  poder: [0.2, () => { nota('sawtooth', 200, 1500, 0.4, 0.1); risada(8, 0.1); }],
  fim: [0.5, () => { [440, 392, 330, 247, 165].forEach((f, i) => nota('triangle', f, f * 0.95, 0.32, 0.13, i * 0.15)); }],
  compra: [0.05, () => { nota('square', 988, 988, 0.06, 0.05); nota('square', 1319, 1319, 0.18, 0.05, 0.06); }],
  rebirth: [0.5, () => { for (let i = 0; i < 14; i++) nota('triangle', 262 * 2 ** (i * 2.5 / 12), 262 * 2 ** (i * 2.5 / 12), 0.5, 0.06, i * 0.06); risada(12, 0.09); }],
  toque: [0.03, () => nota('triangle', 420, 560, 0.05, 0.06)],
};
export function tocar(id) {
  if (!ligado || !ctx || ctx.state !== 'running') return;
  const s = SONS[id]; if (!s || ctx.currentTime - (ultimo[id] ?? -9) < s[0]) return;
  ultimo[id] = ctx.currentTime; s[1]();
}

// Que som cada aviso das regras faz
const DISPARO = ['tiro', 'escopeta', 'bazuca', 'vagalume', 'bumerangue', 'laser'];
export const somFx = {
  acerto: () => tocar('acerto'), casca: () => tocar('casca'), morte: () => tocar('morte'), explosao: () => tocar('explosao'), nevasca: () => tocar('gelo'), raio: () => tocar('raio'),
  disparo: (k) => k < 6 && tocar(DISPARO[k]), contato: () => tocar('golpe'), dor: () => tocar('dor'), bloqueio: () => tocar('carta'), fenix: () => tocar('rebirth'), fim: () => tocar('fim'),
  nivel: () => tocar('nivel'), alerta: () => tocar('alerta'), chefe: () => tocar('chefe'), chefeChegou: () => tocar('golpe'), furia: () => tocar('chefe'), chefeMorto: () => tocar('chefeMorto'),
  perigo: () => tocar('golpe'), portalSubiu: () => tocar('sobe'), portal: (p) => tocar(p.v > 0 ? 'portal' : 'portalRuim'), quebrou: (p) => tocar(p.t === 'bau' ? 'bau' : 'morte'), poder: () => tocar('poder'), fusao: () => tocar('fusao'), mimo: () => tocar('mimo'), evoluiu: () => tocar('evoluiu'),
};
