// A voz dos chefões, feita por código: garganta grave e rasgada que lê o próprio texto da fala, e um coro que canta os versos.
// O texto chega pelos avisos das regras. Para mudar o timbre de um chefão, mexa na linha dele em VOZES.
import { audio, soando } from './som.js';
import { vozLigada } from './voz.js';
import { abafar } from './musica.js';

// tom = altura (Hz)   boca = tamanho da garganta (menor = maior e mais escura)   ar = sussurro   rasga = distorção   ronco = tremor do ronco (Hz)
// ritmo = pressa   par = segunda voz junto, em semitons   modo = escala do canto (semitons)
const MENOR = [0, 2, 3, 7, 8], FRIGIO = [0, 1, 3, 7, 8], TRITONO = [0, 1, 4, 6, 7];
export const VOZES = {
  caveirao: { tom: 54, boca: 0.82, ar: 0.3, rasga: 6, ronco: 27, ritmo: 1, par: 12, modo: MENOR },
  siri: { tom: 64, boca: 0.9, ar: 0.22, rasga: 9, ronco: 15, ritmo: 1.1, par: -12, modo: MENOR },
  aranha: { tom: 98, boca: 1.12, ar: 0.62, rasga: 2.5, ronco: 34, ritmo: 0.92, par: 13, modo: FRIGIO },
  trovoada: { tom: 46, boca: 0.72, ar: 0.35, rasga: 8, ronco: 11, ritmo: 0.85, par: 7, modo: MENOR },
  dragao: { tom: 43, boca: 0.7, ar: 0.3, rasga: 11, ronco: 24, ritmo: 0.9, par: -12, modo: FRIGIO },
  polvo: { tom: 50, boca: 0.76, ar: 0.4, rasga: 4, ronco: 8, ritmo: 0.8, par: 6, modo: TRITONO },
  golem: { tom: 38, boca: 0.66, ar: 0.18, rasga: 10, ronco: 19, ritmo: 0.72, par: 12, modo: MENOR },
  pudim: { tom: 70, boca: 0.95, ar: 0.25, rasga: 5, ronco: 21, ritmo: 1.15, par: -12, modo: FRIGIO },
  lich: { tom: 73, boca: 0.98, ar: 0.7, rasga: 3, ronco: 40, ritmo: 0.85, par: 12, modo: MENOR },
  olhao: { tom: 56, boca: 0.8, ar: 0.45, rasga: 5, ronco: 6, ritmo: 0.82, par: 6, modo: TRITONO },
};
const VOGAL = { a: [640, 1050, 2300], e: [440, 1550, 2300], i: [290, 1850, 2500], o: [440, 760, 2200], u: [310, 640, 2100] };
const ESTALO = { p: 500, b: 300, t: 2600, d: 1500, c: 1500, q: 1500, k: 1500, g: 700 }, SOPRO = { s: 4600, z: 3800, x: 2700, j: 2300, f: 3400, v: 2200, h: 1300 };
const DESENHO = [[0, 0, 2, 1, 0, 3, 2, 1, 0], [0, 2, 3, 3, 4, 3, 2, 1, 2], [3, 3, 4, 3, 2, 3, 1, 2, 1], [2, 1, 2, 3, 2, 1, 1, 0, 0]]; // sobe e desce de cada verso, em degraus da escala

// "Você já está na teia." -> sílabas com consoante, vogal, pausa depois e se é gritada
export function silabas(txt) {
  const l = [];
  for (const p of txt.split(/\s+/)) {
    const grita = p.length > 1 && p === p.toUpperCase() && /[A-ZÀ-Ú]/.test(p), nua = p.toLowerCase().normalize('NFD').replace(/c\u0327/g, 's').replace(/[\u0300-\u036f]/g, '').replace(/ch/g, 'x').replace(/([qg])u(?=[ei])/g, '$1').replace(/rr/g, 'h').replace(/[nl]h/g, 'n').replace(/c(?=[ei])/g, 's');
    for (const [, c, v] of nua.matchAll(/([bcdfghjklmnpqrstvwxz]*)([aeiou]+)/g)) l.push({ c: c.slice(-2), v: v.slice(0, 2), pausa: 0, grita });
    const u = l.at(-1); if (u) { u.pausa = /\.\.\./.test(p) ? 0.34 : /[.!?]/.test(p) ? 0.24 : /[,:]/.test(p) ? 0.13 : 0.03; u.sobe = /\?/.test(p); }
  }
  return l;
}

let sala = null; const curvas = {};
function eco(a) { // um salão de pedra enorme
  if (sala) return sala; const c = a.ctx, n = c.sampleRate * 2.6 | 0, b = c.createBuffer(2, n, c.sampleRate);
  for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); let v = 0; for (let i = 0; i < n; i++) { v += (Math.random() * 2 - 1 - v) * 0.32; d[i] = v * (1 - i / n) ** 2.6; } }
  sala = c.createConvolver(); sala.buffer = b; const g = c.createGain(); g.gain.value = 0.9; sala.connect(g).connect(a.saida); return sala;
}
const curva = (q) => (curvas[q] ||= Float32Array.from({ length: 513 }, (_, i) => Math.tanh((i / 256 - 1) * q)));

// fala ou canta as sílabas: nota(k, n) = altura de cada uma, dura(k) = quanto ela dura
function garganta(a, l, V, { t0, nota, dura, vol, limpa = 0, eco: molha = 0.35, boca = V.boca }) {
  const c = a.ctx, g = (v) => { const n = c.createGain(); n.gain.value = v; return n; }, liga = [], vai = (p, v, t) => p.linearRampToValueAtTime(v, t);
  const fonte = g(1), saia = c.createWaveShaper(), corpo = c.createBiquadFilter(), fim = g(0); saia.curve = curva(limpa ? 1.5 : V.rasga); corpo.type = 'lowpass'; corpo.frequency.value = 230;
  const os = (limpa ? [1, 1.006] : [1, 1.011, 0.5]).map((m, i) => { const o = c.createOscillator(); o.type = 'sawtooth'; o.connect(g(i === 2 ? 0.5 : 0.36)).connect(fonte); liga.push(o); return [o, m]; });
  const ronco = c.createOscillator(), fundo = g(limpa ? 0.12 : 0.42), bate = g(limpa ? 0.88 : 0.58); ronco.type = limpa ? 'sine' : 'triangle'; ronco.frequency.value = limpa ? 5.2 : V.ronco; ronco.connect(fundo).connect(bate.gain); liga.push(ronco); fonte.connect(bate).connect(saia);
  const ar = c.createBufferSource(), va = g(0.05 + V.ar * 0.55); ar.buffer = a.chiado; ar.loop = true; ar.connect(va); liga.push(ar);
  const F = [[5, 1], [8, 0.75], [8, 0.4]].map(([q, v]) => { const f = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = q; saia.connect(f); va.connect(f); f.connect(g(v)).connect(fim); return f; }); saia.connect(corpo).connect(g(0.5)).connect(fim);
  fim.connect(a.saida); fim.connect(g(molha)).connect(eco(a));
  let t = t0; const n = l.length, chiado = (q, d, v) => { const s = c.createBufferSource(), f = c.createBiquadFilter(), e = g(0); s.buffer = a.chiado; f.type = 'bandpass'; f.frequency.value = q; f.Q.value = 1.3; e.gain.setValueAtTime(v, t); e.gain.exponentialRampToValueAtTime(0.0008, t + d); s.connect(f).connect(e).connect(fim); s.connect(f).connect(e).connect(a.saida); s.start(t, Math.random() * 0.5); s.stop(t + d + 0.02); };
  for (const [o, m] of os) o.frequency.setValueAtTime(nota(0, n) * m, t0); F.forEach((f, i) => f.frequency.setValueAtTime(VOGAL.a[i] * boca, t0)); fim.gain.setValueAtTime(0, t0);
  l.forEach((s, k) => {
    const d = dura(k, s), alto = nota(k, n), v = vol * (s.grita ? 1.12 : 1), q = s.c.at(-1), ini = t;
    if (ESTALO[q]) { vai(fim.gain, v * 0.06, t + 0.02); t += 0.035; chiado(ESTALO[q], 0.05, v * 0.4); } else if (SOPRO[q]) { vai(fim.gain, v * 0.12, t + 0.02); chiado(SOPRO[q], 0.13, v * 0.34); t += 0.07; } else if (q) { vai(fim.gain, v * 0.35, t + 0.02); [300, 1000, 2000].forEach((f, i) => vai(F[i].frequency, f * boca, t + 0.02)); t += 0.05; }
    const resto = Math.max(0.06, d - (t - ini)); [...s.v].forEach((w, j, z) => { const e = resto / z.length, em = t + (j ? e : Math.min(0.05, resto * 0.3)); F.forEach((f, i) => { vai(f.frequency, VOGAL[w][i] * boca * (0.97 + Math.random() * 0.06), em); }); });
    vai(fim.gain, v, t + Math.min(0.06, resto * 0.4)); for (const [o, m] of os) { vai(o.frequency, alto * m, t + 0.05); vai(o.frequency, alto * m * (s.sobe ? 1.3 : limpa ? 1 : 0.95), t + resto); }
    t += resto; vai(fim.gain, v * 0.72, t); if (s.pausa > 0.05 && !limpa) { vai(fim.gain, 0, t + 0.07); t += s.pausa; }
  });
  vai(fim.gain, 0, t + 0.16); for (const o of liga) { o.start(t0); o.stop(t + 0.2); }
  return t - t0;
}

const pronto = () => (soando() && vozLigada() ? audio() : null);
export function falaChefe(d, txt, tipo) {
  const a = pronto(), V = VOZES[d.id], l = silabas(txt); if (!a || !V || !l.length) return;
  const cai = tipo === 'cai', bravo = tipo === 'entra' || tipo === 'furia' || tipo === 'volta', r = V.ritmo * (cai ? 0.62 : bravo ? 0.9 : 1), sorte = l.map(() => 0.93 + Math.random() * 0.17), o = { t0: a.ctx.currentTime + 0.05, dura: (k, s) => (s.pausa > 0.05 ? 0.27 : 0.165) / r, nota: (k, n) => V.tom * sorte[k] * (bravo ? 1.12 : 1) * (1 - (cai ? 0.4 : 0.14) * k / n) };
  const seg = garganta(a, l, V, { ...o, vol: bravo ? 1 : 0.8, eco: cai ? 0.8 : 0.4 }); garganta(a, l, V, { ...o, t0: o.t0 + 0.03, vol: 0.3, eco: 0.5, nota: (k, n) => o.nota(k, n) * 2 ** (V.par / 12), boca: V.boca * 0.9 });
  abafar(0.35, seg + 0.3);
}
// Canto: quatro vozes no escuro e um sino a cada verso
export function versoChefe(d, i, txt) {
  const a = pronto(), V = VOZES[d.id], l = silabas(txt); if (!a || !V || !l.length) return;
  const t0 = a.ctx.currentTime + 0.04, base = V.tom * (V.tom > 80 ? 1.5 : V.tom > 60 ? 2 : 3), linha = DESENHO[i % DESENHO.length], grau = (k, n) => V.modo[linha[Math.round(k / Math.max(1, n - 1) * (linha.length - 1))]], passo = 2.25 / (l.length + 1), dura = (k) => passo * (k === l.length - 1 ? 2 : 1);
  for (const [m, vol, atraso, boca] of [[0, 0.5, 0, 1.05], [-12, 0.55, 0.02, 0.8], [V.modo[3], 0.26, 0.05, 1.15], [12, 0.2, 0.07, 1.3]]) garganta(a, l, V, { t0: t0 + atraso, nota: (k, n) => base * 2 ** ((grau(k, n) + m) / 12), dura, vol, limpa: 1, eco: 0.9, boca });
  sino(a, t0, base); abafar(0.3, 2.7);
}
function sino(a, t, f) { for (const [m, v, d] of [[0.5, 0.2, 2.6], [1, 0.16, 2.2], [1.19, 0.1, 1.7], [1.5, 0.07, 1.4], [2, 0.08, 1], [2.74, 0.04, 0.7]]) { const o = a.ctx.createOscillator(), g = a.ctx.createGain(); o.frequency.value = f * m; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0006, t + d); o.connect(g); g.connect(a.saida); g.connect(eco(a)); o.start(t); o.stop(t + d + 0.02); } }

// Rugido: a garganta inteira de uma vez
export function rugir(id, forca = 1, seg = 1.7) {
  const a = soando() ? audio() : null, V = VOZES[id]; if (!a || !V) return; const c = a.ctx, t = c.currentTime + 0.02, g = (v) => { const n = c.createGain(); n.gain.value = v; return n; }, saia = c.createWaveShaper(), fim = g(0), am = g(0.6), lfo = c.createOscillator(); saia.curve = curva(V.rasga + 5);
  lfo.type = 'sawtooth'; lfo.frequency.setValueAtTime(V.ronco * 1.4, t); lfo.frequency.linearRampToValueAtTime(V.ronco * 0.7, t + seg); lfo.connect(g(0.4)).connect(am.gain); lfo.start(t); lfo.stop(t + seg);
  for (const m of [1, 1.03, 0.5, 1.51]) { const o = c.createOscillator(), f = V.tom * 1.5 * m; o.type = 'sawtooth'; o.frequency.setValueAtTime(f * 0.7, t); o.frequency.linearRampToValueAtTime(f * 1.5, t + seg * 0.25); o.frequency.exponentialRampToValueAtTime(f * 0.6, t + seg); o.connect(g(0.3)).connect(am); o.start(t); o.stop(t + seg); }
  const n = c.createBufferSource(); n.buffer = a.chiado; n.loop = true; n.connect(g(0.55)).connect(am); n.start(t); n.stop(t + seg); am.connect(saia);
  for (const [q0, q1, q2, v] of [[380, 760, 260, 1], [900, 1500, 600, 0.6], [2100, 2700, 1500, 0.28]]) { const f = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 2.2; f.frequency.setValueAtTime(q0 * V.boca, t); f.frequency.linearRampToValueAtTime(q1 * V.boca, t + seg * 0.3); f.frequency.linearRampToValueAtTime(q2 * V.boca, t + seg); saia.connect(f).connect(g(v)).connect(fim); }
  const sub = c.createOscillator(); sub.frequency.setValueAtTime(62, t); sub.frequency.exponentialRampToValueAtTime(26, t + seg); sub.connect(g(0.5)).connect(fim); sub.start(t); sub.stop(t + seg);
  fim.gain.setValueAtTime(0, t); fim.gain.linearRampToValueAtTime(0.85 * forca, t + 0.12); fim.gain.setValueAtTime(0.85 * forca, t + seg * 0.5); fim.gain.linearRampToValueAtTime(0, t + seg); fim.connect(a.saida); fim.connect(g(0.5)).connect(eco(a)); abafar(0.4, seg);
}

export const vozChefeFx = {
  falaChefe, versoChefe, chefeChegou: (b) => rugir(b.d.id, 1), etapaChefe: (b) => rugir(b.d.id, 0.85, 1.4), chegando: (b) => rugir(b.d.id, 1, 1.9), caiu: (b, f) => { if (!f.finge) rugir(b.d.id, 0.8, 2.4); }, novaForma: (b) => rugir(b.d.id, 1.1, 2.2), chefeMorto: (b) => rugir(b.d.id, 0.9, 2.3),
};
