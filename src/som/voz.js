// A voz da Prilili, feita por código: um pulso agudo misturado com ar passa por três ressonâncias (as "formantes",
// que são o que a boca faz) e elas mudam de lugar a cada sílaba. A risadinha é uma fila de "hi" com chiado no fim.
// Quer usar gravações suas? Coloque o áudio em src/som/gravacoes/ com o nome do momento. Veja o LEIA.md de lá.
import { audio, soando } from './som.js';

const ARQUIVOS = import.meta.env ? import.meta.glob('./gravacoes/*.{mp3,ogg,wav,m4a,webm}', { eager: true, query: '?url', import: 'default' }) : {};
const VOGAL = { a: [980, 1750, 3500], e: [620, 2450, 3600], i: [430, 3050, 3900], o: [640, 1100, 3300], u: [430, 1050, 3200] };
const NASAL = { 'ñ': [380, 2700, 3600], n: [380, 1900, 3300], m: [340, 1100, 2900] }, ESTALO = { p: 900, b: 700, t: 4200, d: 3200, c: 2300, k: 2300, g: 1800 }, SOPRO = { s: 6800, x: 4200, h: 2600, f: 5200 };
const rnd = (a, b) => a + Math.random() * (b - a), sorteia = (l) => l[Math.floor(Math.random() * l.length)];

// o que ela diz em cada momento: [sílabas, legenda, quantos "hi" de risada depois]
//   tom = altura da voz   ar = quanto é cochicho (0 a 1)   ritmo = pressa   espera = segundos até poder repetir   passa = fala mesmo por cima de outra fala
const MOMENTOS = {
  comeco: { fala: [['ñi-li-li pri-li-li', 'ÑILILI, PRILILI!', 4], ['pri-li-li mi-li-li', 'PRILILI!', 5]], passa: 1 },
  cochicho: { fala: [['ñi-li-li mi-li-li', 'ñilili, milili...', 4], ['pri-li-li ña-ca', 'prilili... ñaca', 5], ['mi-li-li ñi-li ñi-li-li', 'milili, ñili...', 3], ['ña-ca ña-ca li-li', 'ñaca ñaca', 6], ['pri-ki li-li-ka', 'Priki? Lilika?', 3]], ar: 0.72, tom: 500, ritmo: 1.1 },
  dor: { fala: [['ai', 'AI!'], ['ña', 'ÑA!'], ['ui-ui', 'UI UI!'], ['ñi', 'ÑI!']], tom: 700, ritmo: 1.25, espera: 1.4, passa: 1 },
  perigo: { fala: [['ñi-ñi-ñi', 'ñi ñi ñi...'], ['ai-ai-ai', 'ai ai ai...'], ['li-li mi-li', 'lili...']], tom: 640, ar: 0.55, ritmo: 1.4 },
  oba: { fala: [['li-li', '', 2], ['ña-ca', '', 2], ['e-e', '', 0], ['pri-li', '', 3]], tom: 610, espera: 5 },
  item: { fala: [['u-u li-li', '', 4], ['o-o pri-li', '', 3]], tom: 580, passa: 1 },
  uau: { fala: [['u-a-u ña-ca ña-ca', 'UAU! ÑACA!', 8], ['pri-li-li-li', 'PRILILILI!', 9]], tom: 640, passa: 1 },
  vestiu: { fala: [['li-la', '', 3], ['mi-li-li', '', 2], ['u-la-la', '', 4]], tom: 590, espera: 0.8, passa: 1 },
  runa: { fala: [['o-ba', ''], ['ña-ca', '', 2], ['li-li', '', 3], ['u-u', '', 2]], tom: 620, espera: 1.5, passa: 1 },
  nham: { fala: [['ña-mi ña-mi', 'ÑAM ÑAM!', 2]], tom: 560, passa: 1 },
  medo: { fala: [['u-u-u mi-li-li', 'uuu... milili', 0], ['o-o-o ña-ca', 'ooo... ñaca', 0]], tom: 470, ar: 0.6, ritmo: 0.8, passa: 1 },
  vitoria: { fala: [['pri-li-li-li ña-ca', 'PRILILI! ÑACA!', 10], ['ña-ca ña-ca ña-ca', 'ÑACA ÑACA ÑACA!', 9]], tom: 660, passa: 1 },
  psst: { fala: [['psi pri-li-li', 'psst... prilili', 3]], ar: 0.9, tom: 480, passa: 1 },
  segredo: { fala: [['ña-ca mi-li-li pri-li-li', '', 9]], tom: 640, passa: 1 },
  presa: { fala: [['ñi-ñi-ñi-ñi', 'ÑI ÑI ÑI!']], tom: 720, ritmo: 1.6, espera: 2, passa: 1 },
  olha: { fala: [['o-li o-li ña-ca', 'OLHA! ÑACA!', 0]], tom: 650, ritmo: 1.3, passa: 1 },
  triste: { fala: [['a-a-a mi-li', 'aaah...', 0]], tom: 520, cai: 0.3, ritmo: 0.8, passa: 1 },
  grito: { fala: [['ñaa-caa', '']], tom: 760, forca: 1.35, ar: 0.2, ritmo: 0.85, espera: 1.6, passa: 1 },
  fim: { fala: [['ñi li li', 'ñi... li... li...', 0]], tom: 560, cai: 0.42, ar: 0.5, ritmo: 0.55, passa: 1 },
};

let corpo = 1; // tamanho de quem fala: 1 = Prilili, menos = mais grave (ver voz em conteudo/heroinas.js)
export const timbre = (v = 1) => { corpo = v; };
let ligada = true, livre = 0, legenda = null, ocio = 9;
const ultima = {}, prontos = {};
export const voz = (on) => { ligada = on; };
export const vozLigada = () => ligada;
export const aoFalar = (f) => { legenda = f; };

function garganta(a) { // monta os nós: pulso + ar -> três ressonâncias -> volume
  const c = a.ctx, pulso = c.createOscillator(), treme = c.createOscillator(), quanto = c.createGain(), ar = c.createBufferSource(), vz = c.createGain(), vr = c.createGain(), boca = c.createGain();
  pulso.type = 'sawtooth'; treme.frequency.value = rnd(5.5, 7.5); treme.connect(quanto).connect(pulso.frequency); ar.buffer = a.chiado; ar.loop = true; pulso.connect(vz); ar.connect(vr);
  const F = [[5, 1], [9, 0.85], [9, 0.5]].map(([q, g]) => { const f = c.createBiquadFilter(), k = c.createGain(); f.type = 'bandpass'; f.Q.value = q; k.gain.value = g; vz.connect(f); vr.connect(f); f.connect(k).connect(boca); return f; });
  boca.gain.value = 0; boca.connect(a.saida);
  return { pulso, treme, quanto, ar, vz, vr, F, boca };
}
const sopro = (a, t, dur, vol, freq, q = 1.2, ate = freq) => { const s = a.ctx.createBufferSource(), f = a.ctx.createBiquadFilter(), g = a.ctx.createGain(); s.buffer = a.chiado; f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(ate, t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + dur * 0.25); g.gain.exponentialRampToValueAtTime(0.0006, t + dur); s.connect(f).connect(g).connect(a.saida); s.start(t, Math.random() * 0.6); s.stop(t + dur + 0.02); };

// devolve quanto tempo a frase dura. "-" separa sílabas, espaço separa palavras
function balbucia(a, texto, { tom = 560, ar = 0.32, ritmo = 1, forca = 1, cai = 0, quando = 0 }) {
  const g = garganta(a), t0 = a.ctx.currentTime + 0.02 + quando, vol = 0.44 * forca, vai = (p, v, t) => p.linearRampToValueAtTime(v, t), base = 0.118 / ritmo; let t = t0;
  const lista = texto.split(' ').flatMap((p, i) => { const l = p.split('-').map((s) => [s, 0]); l[l.length - 1][1] = 1; if (i) l[0][2] = 1; return l; }), dura = lista.length * base * 1.6;
  g.pulso.frequency.setValueAtTime(tom, t); g.quanto.gain.value = tom * 0.022; g.vz.gain.value = (1 - ar) * 0.8; g.vr.gain.value = 0.03 + ar * 0.95; g.boca.gain.setValueAtTime(0, t); g.F.forEach((f, i) => f.frequency.setValueAtTime(VOGAL.i[i], t));
  for (const [s, fimPalavra, pausa] of lista) {
    if (pausa) { vai(g.boca.gain, 0, t + 0.02); t += 0.07 / ritmo; }
    const [, cons, vogais] = /^([^aeiou]*)([aeiou]*)/.exec(s), alto = tom * (1 - cai * (t - t0) / dura) * rnd(0.94, 1.09) * (fimPalavra ? 1.1 : 1);
    for (const c of cons) {
      if (NASAL[c]) { NASAL[c].forEach((f, i) => vai(g.F[i].frequency, f, t + 0.02)); vai(g.boca.gain, vol * 0.4, t + 0.025); t += 0.055 / ritmo; vai(g.boca.gain, vol * 0.4, t); }
      else if (c === 'l') { [420, 1500, 3300].forEach((f, i) => vai(g.F[i].frequency, f, t + 0.022)); vai(g.boca.gain, vol * 0.32, t + 0.022); t += 0.034 / ritmo; }
      else if (c === 'r') { for (const v of [0.5, 0.08, 0.5]) { t += 0.016; vai(g.boca.gain, vol * v, t); } }
      else if (ESTALO[c]) { vai(g.boca.gain, 0, t + 0.014); t += 0.03 / ritmo; g.boca.gain.setValueAtTime(0, t); sopro(a, t, 0.03, 0.2 * forca, ESTALO[c]); }
      else if (SOPRO[c]) { vai(g.boca.gain, 0, t + 0.012); sopro(a, t, 0.12, 0.13 * forca, SOPRO[c], 1.6); t += 0.1; g.boca.gain.setValueAtTime(0, t); }
    }
    for (const v of vogais || 'i') {
      const d = base * (fimPalavra ? 1.45 : 0.9); VOGAL[v].forEach((f0, i) => { const f = f0 * corpo ** 0.4, q = (i ? f : Math.max(f, alto)) * rnd(0.97, 1.04); vai(g.F[i].frequency, q, t + 0.03); vai(g.F[i].frequency, q, t + d); }); // chega e segura
      vai(g.pulso.frequency, alto, t + 0.03); vai(g.boca.gain, vol, t + 0.026); vai(g.pulso.frequency, alto * (fimPalavra ? 1.16 : 1.02), t + d); vai(g.boca.gain, vol * (fimPalavra ? 0.5 : 0.8), t + d); t += d;
    }
  }
  vai(g.boca.gain, 0, t + 0.05); for (const n of [g.pulso, g.treme, g.ar]) { n.start(t0); n.stop(t + 0.08); }
  return t + 0.05 - a.ctx.currentTime;
}
function ri(a, n, { tom = 560, forca = 1, quando = 0 }) { // hi-hi-hi e, no fim, puxa o ar chiando
  if (!n) return quando; let t = a.ctx.currentTime + quando; const alto = tom * 1.3, passo = rnd(0.082, 0.1);
  for (let i = 0; i < n; i++, t += passo) {
    const f = alto * (1.12 - 0.3 * i / n) * rnd(0.95, 1.06), v = 0.2 * forca * (1 - 0.45 * i / n); sopro(a, t, 0.045, v * 0.8, 3300, 1.4);
    const o = a.ctx.createOscillator(), q = a.ctx.createBiquadFilter(), g = a.ctx.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * 0.92, t + 0.022); o.frequency.linearRampToValueAtTime(f * 1.12, t + 0.07); q.type = 'bandpass'; q.frequency.value = 3000; q.Q.value = 1.6;
    g.gain.setValueAtTime(0.0001, t + 0.02); g.gain.linearRampToValueAtTime(v, t + 0.036); g.gain.exponentialRampToValueAtTime(0.0006, t + 0.082); o.connect(q).connect(g).connect(a.saida); o.start(t + 0.02); o.stop(t + 0.09);
  }
  sopro(a, t + 0.02, 0.3, 0.075 * forca, 1700, 2.2, 3900); return t + 0.3 - a.ctx.currentTime;
}

// gravações: "dor.mp3" e "dor-2.mp3" valem para o momento "dor"
function gravada(a, id) {
  const urls = Object.keys(ARQUIVOS).filter((k) => k.split('/').pop().replace(/(-\d+)?\.\w+$/, '') === id); if (!urls.length) return false;
  const k = sorteia(urls), solta = (b) => { const s = a.ctx.createBufferSource(), g = a.ctx.createGain(); g.gain.value = 0.9; s.buffer = b; s.connect(g).connect(a.saida); s.start(); livre = a.ctx.currentTime + b.duration; };
  if (prontos[k]) solta(prontos[k]); else fetch(ARQUIVOS[k]).then((r) => r.arrayBuffer()).then((b) => a.ctx.decodeAudioData(b)).then((b) => { prontos[k] = b; solta(b); }).catch(() => {});
  return true;
}

export function dizer(id) {
  const m = MOMENTOS[id], a = audio(); if (!m) return;
  const agora = a ? a.ctx.currentTime : performance.now() / 1000; if (agora - (ultima[id] ?? -99) < (m.espera || 0) || (!m.passa && agora < livre)) return;
  ultima[id] = agora; ocio = rnd(13, 24); const [silabas, texto, risos] = sorteia(m.fala); if (texto) legenda?.(texto);
  if (!ligada || !soando() || gravada(a, id)) return;
  let fim = 0;
  for (let k = 0; k < (m.coro || 1); k++) { const o = { ...m, tom: (m.tom || 560) * corpo * rnd(0.96, 1.05) * (1 + k * 0.17), forca: (m.forca || 1) / (m.coro ? 1.9 : 1), quando: k * 0.07 }; const d = balbucia(a, silabas, o); fim = Math.max(fim, ri(a, risos ? risos + Math.floor(rnd(-1, 2)) : 0, { ...o, quando: d })); fim = Math.max(fim, d); }
  livre = agora + fim;
}
// Sozinha ela cochicha de tempos em tempos; quase sem vida, choraminga.
export function distrair(vida, dt) { if ((ocio -= dt * (vida < 0.3 ? 2.6 : 1)) > 0) return; ocio = rnd(13, 24); dizer(vida < 0.3 ? 'perigo' : 'cochicho'); }

export const vozFx = {
  dor: () => dizer('dor'), nivel: () => dizer('oba'), joiaUnica: () => dizer('uau'), fenix: () => dizer('uau'), runa: (id, q) => dizer(q > 1 ? 'uau' : 'runa'), portal: (p) => dizer(p.preco ? 'olha' : 'oba'), tarefaFeita: () => dizer('uau'), trancou: () => dizer('medo'), ovoQuebrou: () => dizer('triste'),
  mimo: (p) => dizer(p.g === 'frango' ? 'nham' : p.g === 'embrulho' ? 'oba' : 'uau'), alerta: () => dizer('medo'), capanga: () => dizer('olha'), perigoSubiu: () => dizer('medo'), atoVencido: () => dizer('vitoria'), chefeMorto: () => dizer('vitoria'), fim: () => dizer('fim'), poder: () => dizer('grito'), grito: () => dizer('grito'),
  prendeu: () => dizer('presa'), ladrao: () => dizer('olha'), ladraoCaiu: () => dizer('uau'), ladraoFugiu: () => dizer('triste'), segredo: () => dizer('psst'), magia: (id) => id === 'segredo_cabeca' && dizer('psst'),
};
export const MOMENTOS_DA_VOZ = Object.keys(MOMENTOS);
