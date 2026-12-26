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
export const soando = () => ligado && !!ctx && ctx.state === 'running';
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
function risada(n, vol = 0.07) { // brilhinho agudo de festa (a voz da Prilili mora em voz.js)
  for (let i = 0; i < n; i++) { const f = 1150 + Math.random() * 750, a = i * 0.075; nota('triangle', f, f * (1.25 + Math.random() * 0.3), 0.05, vol, a); nota('sine', f * 2.02, f * 2.5, 0.045, vol * 0.45, a); }
}
const rnd = (v) => v * (0.92 + Math.random() * 0.16);
let escala = 0, quandoMoeda = 0;

const SONS = {
  // árvore de habilidades
  borbulha: [0.4, () => { for (let i = 0; i < 9; i++) nota('sine', 180 + Math.random() * 260, 420 + Math.random() * 500, 0.12, 0.09, i * 0.07); ruido(0.7, 0.12, 500, 160); }],
  luaSangue: [1, () => { [110, 131, 165, 208].forEach((f, i) => { nota('sawtooth', f, f * 1.01, 1.8, 0.05, i * 0.08); nota('sine', f * 2, f * 1.98, 2, 0.05, i * 0.08); }); nota('sine', 55, 40, 1.8, 0.25); }],
  raioLua: [0.09, () => { nota('sine', rnd(1500), 330, 0.2, 0.05); nota('triangle', rnd(740), 160, 0.22, 0.05); }],
  golinho: [0.4, () => { for (let i = 0; i < 3; i++) nota('sine', 260 + i * 70, 480 + i * 80, 0.09, 0.09, i * 0.1); }],
  estouro: [1, () => { for (let i = 0; i < 22; i++) { nota('sine', rnd(125), 52, 0.09, 0.19, i * 0.075 + Math.random() * 0.03); ruido(0.05, 0.09, 1200, 300, 'bandpass', i * 0.075); } ruido(1.7, 0.22, 260, 520, 'lowpass'); }],
  plim: [0.08, () => { nota('triangle', 1568, 1568, 0.12, 0.07); nota('triangle', 2093, 2093, 0.3, 0.07, 0.07); }],
  chuvaMoeda: [0.5, () => { for (let i = 0; i < 16; i++) nota('triangle', 1300 + Math.random() * 1500, 1300 + Math.random() * 900, 0.09, 0.045, i * 0.045); }],
  jackpot: [0.8, () => { for (let i = 0; i < 12; i++) { nota('square', [1047, 1319, 1568][i % 3], [1047, 1319, 1568][i % 3], 0.08, 0.045, i * 0.07); nota('triangle', 2093, 2093, 0.07, 0.05, i * 0.07 + 0.035); } }],
  choro: [0.8, () => { nota('triangle', 880, 440, 0.45, 0.08); nota('sine', 890, 420, 0.5, 0.06, 0.04); ruido(0.4, 0.06, 2400, 900, 'bandpass'); }],
  fogos: [0.12, () => { ruido(0.3, 0.16, 2600, 220); nota('sine', rnd(150), 48, 0.22, 0.16); for (let i = 0; i < 4; i++) ruido(0.03, 0.05, 6000, 3000, 'highpass', 0.12 + i * 0.05); }],
  // montarias
  latido: [0.3, () => { for (const a of [0, 0.17]) { nota('sawtooth', 420, 210, 0.09, 0.11, a); nota('square', 640, 260, 0.07, 0.05, a); ruido(0.06, 0.1, 1800, 600, 'bandpass', a); } }],
  calma: [0.5, () => { [392, 494, 587, 784].forEach((f, i) => { nota('sine', f, f * 1.003, 1.5, 0.07, i * 0.14); nota('triangle', f * 2, f * 2, 0.9, 0.02, i * 0.14); }); }],
  toin: [0.2, () => { nota('triangle', 240, 620, 0.12, 0.16); nota('sine', 620, 180, 0.4, 0.13, 0.1); nota('square', 1240, 400, 0.12, 0.04, 0.03); }],
  ronco: [0.4, () => { for (let i = 0; i < 5; i++) nota('sawtooth', rnd(110), 62, 0.07, 0.16, i * 0.055); ruido(0.5, 0.2, 500, 90, 'lowpass', 0.1); nota('sine', 90, 34, 0.5, 0.25, 0.12); }],
  bote_onca: [0.15, () => { ruido(0.22, 0.2, 700, 3400, 'bandpass'); nota('sawtooth', 190, 74, 0.28, 0.13); ruido(0.09, 0.18, 6000, 2200, 'highpass', 0.12); }],
  relincho: [0.6, () => { for (let i = 0; i < 9; i++) nota('sawtooth', 1150 - i * 72 + (i % 2) * 150, 1000 - i * 78, 0.085, 0.06, i * 0.07); ruido(0.9, 0.2, 400, 2600, 'bandpass', 0.15); }],
  'fogareu': [0.3, () => { ruido(0.4, 0.13, 900, 220); ruido(0.25, 0.05, 2600, 800, 'bandpass'); }],
  milOlhos: [0.6, () => { [146, 155, 220, 311].forEach((f, i) => nota('sawtooth', f, f * 1.5, 1.1, 0.055, i * 0.05)); ruido(1, 0.2, 300, 2800, 'bandpass'); nota('sine', 60, 38, 1, 0.24); }],
  aosCeus: [0.6, () => { [523, 659, 784, 988, 1175, 1568].forEach((f, i) => { nota('triangle', f, f * 1.01, 0.7, 0.07, i * 0.07); nota('sine', f * 2, f * 2, 0.5, 0.03, i * 0.07); }); ruido(0.8, 0.07, 1200, 7000, 'bandpass'); }],
  cadente: [0.09, () => { nota('sine', rnd(1900), 420, 0.22, 0.06); ruido(0.18, 0.1, 1600, 200, 'lowpass', 0.14); }],
  rugido: [1, () => { for (const [f, v] of [[92, 0.2], [97, 0.18], [139, 0.12], [184, 0.07]]) { nota('sawtooth', f, f * 1.45, 0.35, v); nota('sawtooth', f * 1.45, f * 0.55, 1.3, v, 0.33); } ruido(1.5, 0.34, 420, 130); ruido(1.2, 0.16, 1300, 380, 'bandpass', 0.1); nota('sine', 52, 30, 1.6, 0.34); }],
  caiuBicho: [0.5, () => { [392, 523, 659, 784, 1046].forEach((f, i) => { nota('triangle', f, f, 0.5, 0.09, i * 0.09); nota('sine', f * 3, f * 3, 0.3, 0.02, i * 0.09); }); nota('sine', 98, 98, 0.9, 0.14); }],
  montariaNova: [0.5, () => { [[262, 0], [330, 0.1], [392, 0.2], [523, 0.32], [659, 0.44], [784, 0.6], [1046, 0.6]].forEach(([f, a]) => { nota('sawtooth', f, f * 1.004, 0.7, 0.05, a); nota('triangle', f, f, 0.9, 0.08, a); }); ruido(1.1, 0.06, 3000, 9000, 'highpass', 0.5); }],
  monta: [0.2, () => { for (let i = 0; i < 4; i++) { nota('sine', 190, 85, 0.07, 0.2, [0, 0.1, 0.24, 0.34][i]); ruido(0.04, 0.12, 1500, 500, 'bandpass', [0, 0.1, 0.24, 0.34][i]); } }],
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
  unica: [0.3, () => { nota('sawtooth', 90, 720, 0.55, 0.12); ruido(0.6, 0.12, 400, 7000, 'bandpass'); [523, 784, 1047, 1319, 1568, 2093].forEach((f, i) => nota('square', f, f, 0.3, 0.05, 0.4 + i * 0.055)); risada(9, 0.09); }],
  runa: [0.15, () => { nota('square', 150, 70, 0.09, 0.14); ruido(0.07, 0.2, 2600, 500, 'bandpass'); [392, 587, 784, 1175].forEach((f, i) => { nota('triangle', f, f, 0.26, 0.1, 0.07 + i * 0.055); nota('square', f, f, 0.09, 0.03, 0.07 + i * 0.055); }); }],
  portao: [0.3, () => { nota('sine', 98, 196, 0.6, 0.18); [294, 440, 587].forEach((f, i) => nota('triangle', f, f, 0.5, 0.06, 0.1 + i * 0.1)); ruido(0.6, 0.07, 400, 2600, 'bandpass'); }],
  dado: [0.1, () => { for (let i = 0; i < 6; i++) nota('square', rnd(500) + i * 60, 260, 0.035, 0.06, i * 0.06); nota('triangle', 880, 1320, 0.14, 0.09, 0.38); }],
  joia: [0.12, () => { nota('sine', 1568, 1568, 0.2, 0.06); nota('sine', 2349, 2349, 0.26, 0.05, 0.06); nota('triangle', 784, 1175, 0.12, 0.05); }],
  lojinha: [0.3, () => { [1319, 1047, 1319, 1568].forEach((f, i) => nota('triangle', f, f, 0.24, 0.08, i * 0.1)); nota('square', 2637, 2637, 0.3, 0.015, 0.42); }],
  cutucao: [0.09, () => { nota('triangle', rnd(300), 900, 0.05, 0.1); nota('square', 1400, 700, 0.05, 0.03, 0.03); }],
  catapora: [0.16, () => { for (let i = 0; i < 3; i++) nota('sine', rnd(700) - i * 120, 320, 0.05, 0.06, i * 0.045); }],
  churrasco: [0.2, () => { ruido(0.4, 0.1, 5200, 2600, 'highpass'); nota('sawtooth', 220, 70, 0.2, 0.05); }],
  troco: [0.2, () => { nota('sine', 140, 40, 0.3, 0.28); for (let i = 0; i < 5; i++) nota('square', 1319 + i * 220, 1319 + i * 220, 0.06, 0.035, 0.05 + i * 0.04); }],
  raiva: [0.5, () => nota('sawtooth', 130, 260, 0.2, 0.06)],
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
  // tarefas
  tarefa: [0.4, () => { [523, 659, 988].forEach((f, i) => nota('triangle', f, f, 0.22, 0.09, i * 0.09)); }],
  feito: [0.4, () => { [659, 784, 988, 1319, 1568].forEach((f, i) => { nota('triangle', f, f, i === 4 ? 0.55 : 0.16, 0.1, i * 0.07); nota('sine', f / 2, f / 2, 0.2, 0.05, i * 0.07); }); }],
  trancou: [0.5, () => { ruido(0.12, 0.3, 2600, 400, 'bandpass'); nota('square', 190, 90, 0.2, 0.1); nota('sine', 70, 40, 0.8, 0.26); nota('square', 1400, 900, 0.05, 0.05, 0.14); }],
  alma: [0.08, () => { nota('sine', rnd(700), 1500, 0.3, 0.06); nota('sine', rnd(1050), 2100, 0.26, 0.04, 0.05); }],
  chave: [0.2, () => { [1760, 2093, 2637].forEach((f, i) => nota('triangle', f, f, 0.2, 0.07, i * 0.06)); }],
  trinca: [0.08, () => { ruido(0.05, 0.16, 5200, 1800, 'highpass'); nota('square', rnd(900), 400, 0.04, 0.04); }],
  ovoQuebrou: [0.4, () => { ruido(0.25, 0.24, 3800, 500, 'bandpass'); nota('triangle', 520, 130, 0.5, 0.1, 0.05); }],
  escapuliu: [0.35, () => nota('sine', rnd(260), 120, 0.16, 0.04)],
  pacto: [0.4, () => { nota('sawtooth', 110, 55, 0.9, 0.09); nota('sawtooth', 155, 78, 0.9, 0.07); ruido(0.7, 0.12, 300, 1500, 'bandpass'); }],
  // cada dom de portal, um timbre
  d_ricochete: [0.07, () => nota('square', rnd(1800), 2600, 0.05, 0.03)],
  d_gemeo: [0.1, () => { nota('square', rnd(820), 500, 0.04, 0.03); nota('square', rnd(980), 600, 0.04, 0.03, 0.03); }],
  d_pipoca: [0.08, () => { ruido(0.07, 0.2, 1500, 300, 'bandpass'); nota('sine', rnd(240), 90, 0.08, 0.12); }],
  d_tomada: [0.09, () => { nota('sawtooth', rnd(1500), 200, 0.1, 0.05); ruido(0.08, 0.08, 6000, 2500, 'highpass'); }],
  d_frio: [0.1, () => { nota('sine', rnd(2300), 1700, 0.14, 0.04); ruido(0.08, 0.05, 7000, 4000, 'highpass'); }],
  d_teimosia: [0.5, () => { nota('triangle', 330, 660, 0.2, 0.1); ruido(0.15, 0.1, 500, 1400, 'bandpass'); }],
  d_disparada: [0.4, () => { [523, 659, 784, 1047].forEach((f, i) => nota('square', f, f * 1.03, 0.06, 0.04, i * 0.045)); }],
  disparada: [0.6, () => { ruido(0.45, 0.2, 500, 5200, 'bandpass'); nota('triangle', 330, 990, 0.28, 0.08); [523, 784].forEach((f, i) => nota('square', f, f * 1.02, 0.07, 0.035, 0.05 + i * 0.07)); }],
  d_embalo: [0.4, () => { [659, 880, 1175].forEach((f, i) => nota('square', f, f, 0.08, 0.04, i * 0.05)); }],
  d_fome: [0.4, () => { nota('sawtooth', 120, 240, 0.35, 0.09); ruido(0.3, 0.12, 400, 1600, 'bandpass'); }],
  d_coracao: [0.4, () => { nota('sine', 90, 55, 0.14, 0.24); nota('sine', 90, 55, 0.16, 0.24, 0.18); nota('triangle', 784, 1047, 0.3, 0.07, 0.2); }],
  d_vampira: [0.2, () => { nota('sine', rnd(900), 380, 0.14, 0.06); ruido(0.08, 0.05, 1800, 800, 'bandpass'); }],
  d_medalha: [0.4, () => { [1047, 1319, 1568].forEach((f, i) => nota('triangle', f, f, 0.24, 0.08, 0.3 + i * 0.08)); }],
  d_empurrao: [0.1, () => { nota('sine', rnd(180), 420, 0.1, 0.12); ruido(0.08, 0.1, 700, 200); }],
  d_rasteira: [0.1, () => { ruido(0.1, 0.12, 900, 2600, 'bandpass'); nota('triangle', rnd(500), 300, 0.06, 0.05); }],
  d_cofre: [0.12, () => { nota('square', 1319, 1319, 0.05, 0.05); nota('square', 1760, 1760, 0.14, 0.05, 0.06); }],
  sobe: [0.05, () => nota('square', 700, 980, 0.05, 0.035)],
  bau: [0.1, () => { ruido(0.16, 0.16, 2100, 280); [659, 880, 1109, 1319].forEach((f, i) => nota('square', f, f, 0.14, 0.05, 0.05 + i * 0.07)); }],
  alerta: [0.5, () => { for (let i = 0; i < 3; i++) { nota('sawtooth', 220, 208, 0.34, 0.09, i * 0.46); nota('sawtooth', 233, 220, 0.34, 0.09, i * 0.46); } }],
  chefe: [0.5, () => { nota('sawtooth', 92, 32, 1.3, 0.26); ruido(1.2, 0.24, 560, 60); }],
  capanga: [0.5, () => { [147, 139, 147, 110].forEach((f, i) => nota('sawtooth', f, f * 0.98, i === 3 ? 0.5 : 0.14, 0.1, i * 0.15)); ruido(0.4, 0.2, 300, 60); }],
  perigoso: [0.5, () => { [98, 104, 98, 117].forEach((f, i) => nota('sawtooth', f, f * 1.06, 0.2, 0.09, i * 0.12)); ruido(0.5, 0.14, 900, 120); }],
  ato: [0.5, () => { [392, 523, 659, 784].forEach((f, i) => nota('square', f, f, i === 3 ? 0.4 : 0.12, 0.06, i * 0.1)); nota('sine', 196, 98, 0.5, 0.2); }],
  chefeMorto: [0.5, () => { ruido(1.5, 0.36, 2400, 40); nota('sine', 160, 24, 1.3, 0.3); [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => nota('square', f, f, 0.32, 0.06, 0.35 + i * 0.1)); risada(9, 0.09); }],
  // lutas de chefão e trombada dos capangas
  passo: [0.2, () => { nota('sine', 74, 24, 0.55, 0.5); ruido(0.4, 0.3, 420, 50); ruido(0.25, 0.08, 2600, 600, 'bandpass', 0.08); }],
  trombou: [0.15, () => { nota('sine', 120, 28, 0.42, 0.42); ruido(0.3, 0.32, 1700, 90); nota('square', 210, 70, 0.13, 0.12); }],
  errou: [0.15, () => { ruido(0.3, 0.16, 500, 2600, 'bandpass'); nota('sine', 95, 34, 0.35, 0.3, 0.12); ruido(0.3, 0.18, 700, 80, 'lowpass', 0.12); }],
  agouro: [0.5, () => { for (const f of [92, 98, 139]) nota('sawtooth', f, f * 0.94, 1.1, 0.08); ruido(1, 0.16, 300, 2400, 'bandpass'); nota('sine', 55, 40, 1.1, 0.3); }],
  fraco: [0.4, () => { ruido(0.3, 0.2, 7000, 2200, 'highpass'); [523, 784, 1047, 1568].forEach((f, i) => nota('triangle', f, f, 0.3, 0.1, i * 0.05)); }],
  ferro: [0.16, () => { nota('square', rnd(1500), 1480, 0.12, 0.035); nota('sine', rnd(2250), 2250, 0.22, 0.04); }],
  bote: [0.3, () => { nota('sine', 100, 20, 0.8, 0.6); ruido(0.7, 0.45, 1300, 50); ruido(0.4, 0.14, 3000, 500, 'bandpass', 0.05); }],
  rachou: [0.3, () => { for (let i = 0; i < 5; i++) ruido(0.16, 0.26, rnd(2200) - i * 260, 160, 'bandpass', i * 0.06); nota('sine', 88, 26, 0.7, 0.45, 0.1); }],
  comeu: [0.2, () => { ruido(0.08, 0.3, 2600, 700, 'bandpass'); ruido(0.09, 0.28, 2100, 500, 'bandpass', 0.12); nota('sine', 180, 70, 0.22, 0.26, 0.26); }],
  chocou: [0.12, () => { ruido(0.09, 0.2, 3600, 1200, 'bandpass'); [1700, 1900, 1600].forEach((f, i) => nota('sawtooth', rnd(f), f * 0.7, 0.09, 0.03, 0.08 + i * 0.07)); }],
  labareda: [0.12, () => { ruido(0.45, 0.24, 600, 2600, 'bandpass'); ruido(0.4, 0.14, 300, 90); }],
  tinta: [0.5, () => { ruido(0.35, 0.3, 900, 160); for (let i = 0; i < 5; i++) nota('sine', rnd(260), 90, 0.12, 0.12, 0.1 + i * 0.07); }],
  olhando: [0.5, () => { for (const f of [1480, 1568, 1661, 2093]) nota('sawtooth', f, f * 1.03, 1.6, 0.03); nota('sine', 49, 46, 2.2, 0.4); }],
  viu: [0.2, () => { nota('sawtooth', 880, 220, 0.25, 0.12); nota('square', 932, 233, 0.25, 0.05); }],
  puxaAr: [0.6, () => { ruido(1.3, 0.3, 260, 2600, 'bandpass'); nota('sine', 60, 130, 1.3, 0.2); }],
  sinoMorto: [0.6, () => { for (const [m, v] of [[1, 0.2], [2.4, 0.09], [3.1, 0.05], [4.6, 0.03]]) nota('sine', 98 * m, 98 * m, 2.6 / m ** 0.4, v); }],
  golpe: [0.1, () => { nota('sine', 110, 30, 0.26, 0.24); ruido(0.16, 0.16, 800, 90); }],
  poder: [0.2, () => { nota('sawtooth', 200, 1500, 0.4, 0.1); risada(8, 0.1); }],
  fim: [0.5, () => { [440, 392, 330, 247, 165].forEach((f, i) => nota('triangle', f, f * 0.95, 0.32, 0.13, i * 0.15)); }],
  compra: [0.05, () => { nota('square', 988, 988, 0.06, 0.05); nota('square', 1319, 1319, 0.18, 0.05, 0.06); }],
  rebirth: [0.5, () => { for (let i = 0; i < 14; i++) nota('triangle', 262 * 2 ** (i * 2.5 / 12), 262 * 2 ** (i * 2.5 / 12), 0.5, 0.06, i * 0.06); risada(12, 0.09); }],
  toque: [0.03, () => nota('triangle', 420, 560, 0.05, 0.06)],
  // runas
  bolhas: [0.1, () => { for (let i = 0; i < 3; i++) nota('sine', rnd(420) + i * 90, 1100, 0.07, 0.07, i * 0.05); }],
  galinha: [0.2, () => { [0, 0.09, 0.18].forEach((a) => nota('sawtooth', 620, 430, 0.05, 0.05, a)); nota('sawtooth', 560, 1150, 0.13, 0.07, 0.28); nota('sawtooth', 1150, 640, 0.12, 0.06, 0.41); }],
  arco: [0.3, () => [262, 330, 392, 494, 587, 698, 880].forEach((f, i) => nota('triangle', f, f * 2, 0.9 - i * 0.06, 0.05, i * 0.04))],
  estrela: [0.09, () => { nota('sine', rnd(2600), 700, 0.24, 0.045); ruido(0.09, 0.08, 3000, 300, 'lowpass', 0.24); }],
  grito: [0.2, () => { nota('sawtooth', 700, 1250, 0.16, 0.1); nota('sawtooth', 1250, 520, 0.3, 0.1, 0.15); ruido(0.45, 0.12, 1200, 3200, 'bandpass'); }],
  buraco: [0.3, () => { nota('sine', 240, 32, 1.1, 0.24); ruido(1, 0.14, 3800, 90, 'bandpass'); }],
  segredo: [0.3, () => { [784, 831, 988, 1175, 1319, 1568, 1976, 2349].forEach((f, i) => { nota('triangle', f, f, 0.5, 0.08, i * 0.09); nota('sine', f * 2, f * 2, 0.3, 0.02, i * 0.09 + 0.03); }); }],
  // o tiro de cada arma inicial (a Pistolinha usa 'tiro')
  t_estilingue: [0.08, () => { nota('triangle', rnd(240), 720, 0.05, 0.11); nota('sine', 900, 300, 0.09, 0.05, 0.04); }],
  t_regador: [0.07, () => { ruido(0.06, 0.05, rnd(5200), 2600, 'bandpass'); nota('sine', rnd(1900), 2500, 0.05, 0.016); }],
  t_varinha: [0.07, () => { nota('triangle', rnd(1320), 1980, 0.1, 0.04); nota('sine', rnd(2640), 3300, 0.12, 0.016, 0.03); }],
  t_secador: [0.09, () => { ruido(0.12, 0.09, 900, 2200, 'bandpass'); nota('sawtooth', 180, 210, 0.09, 0.016); }],
  t_microfone: [0.1, () => { nota('sawtooth', rnd(700), 980, 0.14, 0.035); nota('sawtooth', rnd(705), 990, 0.14, 0.03); }],
  t_guardachuva: [0.07, () => { ruido(0.05, 0.09, 1800, 500, 'bandpass'); nota('sine', rnd(900), 1700, 0.07, 0.04); }],
  t_pipoqueira: [0.07, () => { nota('sine', rnd(420), 130, 0.09, 0.12); ruido(0.04, 0.1, 3800, 900); }],
  t_sapo: [0.09, () => { for (let i = 0; i < 3; i++) nota('sawtooth', rnd(150) + i * 26, 110, 0.03, 0.07, i * 0.028); }],
  t_femur: [0.08, () => { ruido(0.12, 0.09, 700, 2100, 'bandpass'); nota('square', rnd(980), 760, 0.03, 0.04); }],
  t_pinca: [0.09, () => { nota('square', rnd(1250), 640, 0.03, 0.06); nota('square', 1700, 800, 0.03, 0.05, 0.05); }],
  t_teia: [0.07, () => { ruido(0.09, 0.07, 6800, 2600, 'highpass'); nota('sawtooth', rnd(1300), 2300, 0.06, 0.014); }],
  t_nuvem: [0.07, () => { nota('sawtooth', rnd(2100), 380, 0.07, 0.032); ruido(0.05, 0.06, 7000, 3000, 'highpass'); }],
  t_bafo: [0.07, () => { ruido(0.16, 0.13, 420, 1700, 'bandpass'); nota('sine', 120, 70, 0.1, 0.05); }],
  t_tentaculo: [0.09, () => { nota('sine', rnd(300), 110, 0.13, 0.11); ruido(0.1, 0.08, 900, 260); }],
  t_punho: [0.12, () => { nota('sine', 130, 34, 0.3, 0.28); ruido(0.2, 0.17, 600, 90); }],
  t_colher: [0.09, () => { nota('sine', rnd(200), 480, 0.09, 0.1); nota('sine', 480, 190, 0.09, 0.06, 0.08); }],
  t_cajado: [0.08, () => { nota('sine', rnd(1760), 1320, 0.18, 0.034); nota('triangle', rnd(880), 660, 0.14, 0.035); }],
  t_olho: [0.06, () => { nota('sawtooth', rnd(1500), 1180, 0.06, 0.018); nota('sine', 760, 700, 0.06, 0.03); }],
  t_ferrao: [0.08, () => { nota('square', rnd(520), 1500, 0.045, 0.035); ruido(0.09, 0.06, 5200, 1700, 'bandpass', 0.03); }],
  // skills
  agudo: [0.3, () => { nota('sawtooth', 880, 1760, 0.18, 0.07); nota('sawtooth', 1760, 1740, 0.45, 0.07, 0.17); nota('sawtooth', 1772, 1748, 0.45, 0.05, 0.17); }],
  chicote: [0.2, () => { ruido(0.16, 0.16, 500, 5200, 'bandpass'); nota('sine', 190, 46, 0.3, 0.3, 0.14); ruido(0.16, 0.24, 1500, 200, 'lowpass', 0.14); }],
  terremoto: [0.2, () => { nota('sine', 90, 22, 0.6, 0.45); ruido(0.5, 0.28, 520, 50); for (let i = 0; i < 4; i++) ruido(0.08, 0.14, rnd(1500), 260, 'bandpass', 0.05 + i * 0.06); }],
  linguada: [0.2, () => { nota('sine', 240, 1300, 0.08, 0.1); nota('sine', 1300, 200, 0.1, 0.1, 0.09); ruido(0.06, 0.18, 2200, 700, 'bandpass', 0.2); }],
  estourou: [0.06, () => { for (let i = 0; i < 3; i++) { ruido(0.025, 0.14, rnd(3000), 1200, 'bandpass', i * 0.035); nota('sine', rnd(700), 300, 0.03, 0.05, i * 0.035); } }],
  aplausos: [0.5, () => { for (let i = 0; i < 26; i++) ruido(0.03, 0.05 + Math.random() * 0.06, rnd(2200), 1400, 'bandpass', Math.random() * 0.9); [523, 659, 784, 1047].forEach((f, i) => nota('square', f, f, 0.14, 0.04, i * 0.09)); }],
  refrao: [0.4, () => { [659, 784, 988, 1175, 988, 1319].forEach((f, i) => { nota('sawtooth', f, f, 0.17, 0.03, i * 0.12); nota('triangle', f / 2, f / 2, 0.17, 0.06, i * 0.12); }); }],
  vinil: [0.2, () => { ruido(0.3, 0.09, 700, 3400, 'bandpass'); [330, 262, 349].forEach((f, i) => nota('square', f, f * 0.97, 0.08, 0.035, i * 0.07)); }],
  peconha: [0.2, () => { nota('square', 420, 1900, 0.06, 0.06); for (let i = 0; i < 4; i++) nota('sine', rnd(340), 200, 0.07, 0.07, 0.07 + i * 0.05); }],
  // monstros
  ladrao: [0.5, () => { [330, 311, 330, 262].forEach((f, i) => nota('square', f, f, 0.1, 0.06, i * 0.13)); }],
  fugiu: [0.5, () => nota('square', 900, 150, 0.6, 0.07)],
  ossos: [0.25, () => { for (let i = 0; i < 5; i++) nota('square', rnd(900) + i * 90, 600, 0.03, 0.04, i * 0.05); }],
  espirro: [0.2, () => { ruido(0.1, 0.05, 1500, 3500, 'bandpass'); ruido(0.18, 0.15, 4200, 700, 'bandpass', 0.12); }],
  arremesso: [0.12, () => ruido(0.2, 0.22, 700, 2600, 'bandpass')],
  pavio: [0.25, () => { ruido(0.5, 0.1, 5200, 8800, 'highpass'); nota('square', 500, 1500, 0.5, 0.025); }],
  pancada: [0.15, () => { nota('sine', 120, 26, 0.36, 0.3); ruido(0.28, 0.2, 700, 70); }],
  pedra: [0.2, () => { ruido(0.3, 0.2, 420, 120); ruido(0.1, 0.1, 1500, 500, 'bandpass', 0.1); }],
  totem: [0.4, () => { nota('sine', 196, 196, 0.6, 0.12); nota('sine', 294, 294, 0.6, 0.07); }],
  enrola: [0.2, () => { ruido(0.3, 0.12, 900, 3600, 'bandpass'); nota('triangle', 300, 120, 0.25, 0.08, 0.1); }],
  // efeitos das peças, um timbre para cada conjunto
  m_osso: [0.12, () => { nota('square', rnd(1100), 800, 0.03, 0.045); nota('square', rnd(1400), 900, 0.03, 0.04, 0.05); }],
  m_concha: [0.14, () => ruido(0.35, 0.22, 700, 3200, 'bandpass')],
  m_teia: [0.14, () => { nota('sawtooth', rnd(1500), 2600, 0.06, 0.02); ruido(0.12, 0.05, 6000, 3000, 'highpass'); }],
  m_nuvem: [0.14, () => { ruido(0.16, 0.1, 5500, 900, 'highpass'); nota('sawtooth', 1500, 140, 0.12, 0.04); }],
  m_fogo: [0.14, () => ruido(0.3, 0.24, 500, 2200, 'bandpass')],
  m_coral: [0.14, () => { nota('sine', rnd(300), 900, 0.09, 0.08); nota('sine', rnd(420), 1200, 0.08, 0.06, 0.07); }],
  m_pedra: [0.16, () => { ruido(0.16, 0.18, 600, 110); nota('sine', 150, 60, 0.14, 0.12); }],
  m_doce: [0.14, () => { nota('triangle', rnd(1050), 1050, 0.08, 0.05); nota('triangle', 1320, 1320, 0.1, 0.05, 0.06); }],
  m_gelo: [0.16, () => { nota('sine', rnd(2100), 2100, 0.22, 0.035); nota('sine', 3140, 3140, 0.18, 0.02, 0.04); }],
  m_estrela: [0.16, () => { nota('sine', rnd(1600), 3200, 0.2, 0.03); nota('triangle', 2400, 1200, 0.16, 0.025, 0.08); }],
  m_segredo: [0.2, () => { [1319, 1661, 1976].forEach((f, i) => nota('sine', f, f, 0.25, 0.04, i * 0.06)); }],
};
export function tocar(id) {
  if (!soando()) return;
  const s = SONS[id]; if (!s || ctx.currentTime - (ultimo[id] ?? -9) < s[0]) return;
  ultimo[id] = ctx.currentTime; s[1]();
}

// Que som cada aviso das regras faz
const DISPARO = ['tiro', 'escopeta', 'bazuca', 'vagalume', 'bumerangue', 'laser', , 'bolhas', 'galinha', 'arco']; // na ordem do número que a regra manda em fx.disparo
// árvore de habilidades: a = o aviso extra (1 = começou)
const SOM_TALENTO = {
  estimacao: () => 'm_estrela', gatilho: () => 'unica', contagio: () => 'catapora', caldeirada: () => 'borbulha', gelado: () => 'gelo', estilhaco: () => 'rachou', fofoca: () => 'raio', pedrada: () => 'terremoto', lua: (a) => (a ? 'luaSangue' : 'raioLua'), bolha: () => 'estourou', naometoque: () => 'trombou', rancor: () => 'raiva', gole: () => 'golinho', fortaleza: () => 'sinoMorto', coice: () => 'pancada',
  alvo: (a) => (a ? 'segredo' : null), chicotada: () => 'chicote', poeira: () => 'errou', manada: () => 'estouro', niquel: () => 'plim', chuva: () => 'chuvaMoeda', dado: () => 'dado', roleta: (a) => (a === 1 ? 'dado' : a === 2 ? 'jackpot' : a === 3 ? 'plim' : 'gelo'), cena: () => 'choro', holofote: () => 'agudo', rosas: () => 'aplausos', finale: (a) => (a ? 'aplausos' : 'fogos'),
};
const SOM_MONTARIA = { caramelo: () => 'latido', capivara: () => 'calma', jabuti: () => 'toin', javali: () => 'ronco', onca: () => 'bote_onca', mula: (comeco) => (comeco ? 'relincho' : 'fogareu'), boitata: (comeco) => (comeco ? 'milOlhos' : null), estrela: (comeco) => (comeco ? 'aosCeus' : 'cadente'), leao: () => 'rugido' };
// a = o aviso extra que a skill manda (ver conteudo/armas/)
const SOM_SKILL = {
  estilingue: () => 'cutucao', regador: () => 'm_estrela', varinha: () => 'm_segredo', secador: () => 'm_concha', microfone: () => 'agudo', guardachuva: (raio) => (raio ? 'raio' : 'casca'), pipoqueira: () => 'estourou', sapo: () => 'linguada',
  femur: () => 'ossos', pinca: (corta) => (corta ? 'trombou' : 'golpe'), teia: () => 'm_teia', nuvem: () => 'raio', bafo: () => 'labareda', tentaculo: () => 'chicote', punho: () => 'terremoto', colher: () => 'tinta', cajado: (total) => (total ? 'sinoMorto' : null), olho: (n) => (n >= 25 ? 'viu' : null), ferrao: (solto) => (solto ? 'catapora' : 'peconha'),
};
const SOM_HEROI = { priki: () => 'vinil', miss: () => 'aplausos', lilika: () => 'raiva', belladonna: () => 'catapora', tempestade: () => 'raio', kiki: () => 'errou', blili: (abre) => (abre ? 'refrao' : null), nikki: () => 'trombou' };
export const somFx = {
  acerto: () => tocar('acerto'), casca: () => tocar('casca'), morte: () => tocar('morte'), explosao: () => tocar('explosao'), nevasca: () => tocar('gelo'), raio: () => tocar('raio'),
  disparo: (k, x, arma) => tocar(!k && SONS['t_' + arma] ? 't_' + arma : DISPARO[k]), arma: (id, x, z, a) => tocar(SOM_SKILL[id]?.(a)), heroi: (id, x, z, a) => tocar(SOM_HEROI[id]?.(a)), montaria: (id, x, z, a) => tocar(SOM_MONTARIA[id](a)), montariaCaiu: () => tocar('caiuBicho'), talento: (id, x, z, a) => tocar(SOM_TALENTO[id]?.(a)),
  escorpiao: () => tocar('perigoso'), ergueCauda: () => tocar('pavio'), ferroada: () => tocar('peconha'), escorpiaoCaiu: () => tocar('segredo'), estrela: () => tocar('estrela'), grito: () => tocar('grito'), buraco: () => tocar('buraco'), magia: (id) => tocar(`m_${id.split('_')[0]}`),
  ladrao: () => tocar('ladrao'), ladraoFugiu: () => tocar('fugiu'), ladraoCaiu: () => tocar('segredo'), segredo: () => tocar('segredo'), levantou: () => tocar('ossos'), espirro: () => tocar('espirro'), arremesso: () => tocar('arremesso'), acendeu: () => tocar('pavio'),
  porrada: () => tocar('pancada'), acordou: () => tocar('pedra'), escudou: () => tocar('casca'), totem: () => tocar('totem'), prendeu: () => tocar('enrola'), contato: () => tocar('golpe'), dor: () => tocar('dor'), bloqueio: () => tocar('carta'), fenix: () => tocar('rebirth'), fim: () => tocar('fim'),
  nivel: () => tocar('nivel'), alerta: () => tocar('alerta'), chefe: () => tocar('chefe'), chefeChegou: () => tocar('bote'), etapaChefe: () => tocar('rachou'), passoChefe: () => tocar('passo'), unica: () => tocar('agouro'), exposto: () => tocar('fraco'), escudoChefe: () => tocar('ferro'), bote: () => tocar('bote'), chegando: () => tocar('agouro'),
  trombada: (x, z, pegou) => tocar(pegou ? 'trombou' : 'errou'), chocou: () => tocar('chocou'), puxaAr: () => tocar('puxaAr'), labareda: () => tocar('labareda'), tinta: () => tocar('tinta'), blindou: () => tocar('pedra'), rachou: () => tocar('rachou'), comeu: () => tocar('comeu'), caiu: () => tocar('sinoMorto'), novaForma: () => tocar('chefe'), miraCapanga: () => tocar('agouro'), investida: () => tocar('bote'), capangaBravo: () => tocar('perigoso'), capangaLevanta: () => tocar('chefe'), olhando: () => tocar('olhando'), viu: () => tocar('viu'), chefeMorto: () => tocar('chefeMorto'),
  capanga: () => tocar('capanga'), perigoSubiu: () => tocar('perigoso'), atoVencido: () => tocar('ato'),
  perigo: () => tocar('golpe'), portalSubiu: () => tocar('sobe'), portal: (p) => { tocar('portal'); if (p.preco) tocar('pacto'); }, dom: (id) => tocar('d_' + id), disparada: () => tocar('disparada'),
  trancou: () => tocar('trancou'), tarefaFeita: () => tocar('feito'), almaPega: () => tocar('alma'), selo: () => tocar('rachou'), chave: () => tocar('chave'), chaveFugiu: () => tocar('fugiu'), ovoTrinca: () => tocar('trinca'), ovoQuebrou: () => tocar('ovoQuebrou'), fugiu: () => tocar('escapuliu'), quebrou: (p) => tocar(p.t === 'bau' ? 'bau' : p.t === 'alvo' ? 'rachou' : 'morte'), poder: () => tocar('poder'), mimo: () => tocar('mimo'),
  portao: () => tocar('portao'), sorteou: () => tocar('dado'), runa: () => tocar('runa'), joiaUnica: () => tocar('unica'), joia: () => tocar('joia'), cutucao: () => tocar('cutucao'), catapora: () => tocar('catapora'), churrasco: () => tocar('churrasco'), troco: () => tocar('troco'), raiva: (n) => n === 1 && tocar('raiva'),
};
