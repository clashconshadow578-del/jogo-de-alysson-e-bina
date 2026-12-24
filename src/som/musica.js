// Toca a orquestra ao vivo. Quanto mais monstros vivos na tela, mais naipes entram e mais rápido fica.
//   orquestra.js calcula os instrumentos   trilhas.js tem as partituras   composicao.js decide quem toca   aqui é só o palco
import { audio } from './som.js';
import { INSTRUMENTOS, NOTAS, TAXA, gravar, hz, salao } from './orquestra.js';
import { peca, passo as reger, andamento } from './composicao.js';

const VOL = 0.54, LOTADO = 70; // com mais ou menos esse tanto de monstros a música já está a 60% do frenesi
let ligada = false, humor = 'menu', mapa = 'catacumba', passo = 0, proximo = 0, relogio = null, ganho = null, mesa = null, sobe = 0, acabou = false;

// calor vai de 0 (corredor vazio) a 1 (multidão)
let calor = 0;
export const calorDe = (monstros) => 1 - Math.exp(-monstros / LOTADO);
export function agito(monstros, dt) { const a = calorDe(monstros); calor += (a - calor) * Math.min(1, dt * (a > calor ? 1.8 : 0.5)); } // sobe rápido, desce devagar

// grava os instrumentos aos poucos, um por vez, enquanto o menu está na tela
const gravados = {}; let fila = 0;
function gravarMais() { if (fila >= NOTAS.length) return; const [id, n] = NOTAS[fila++]; (gravados[id] ||= []).push(gravar(id, n)); setTimeout(gravarMais, 24); }

function montar(a) {
  const { ctx } = a; ganho = ctx.createGain(); ganho.gain.value = ligada ? VOL : 0; ganho.connect(a.saida);
  const eco = ctx.createConvolver(), volta = ctx.createGain(), s = salao(ctx.sampleRate), b = ctx.createBuffer(2, s[0].length, ctx.sampleRate); s.forEach((c, i) => b.copyToChannel(c, i)); eco.buffer = b; volta.gain.value = 0.9; eco.connect(volta).connect(ganho);
  mesa = {}; for (const d of Object.values(INSTRUMENTOS)) {
    const g = ctx.createGain(), manda = ctx.createGain(); g.gain.value = d.vol; manda.gain.value = d.eco; let fim = g;
    if (d.lado && ctx.createStereoPanner) { fim = ctx.createStereoPanner(); fim.pan.value = d.lado; g.connect(fim); }
    fim.connect(ganho); fim.connect(manda).connect(eco); mesa[d.id] = g;
  }
}
let vivas = [];
function nota(a, id, n, t, dur, vol) {
  const l = gravados[id]; if (!l || vol < 0.02) return; let r = l[0]; for (const g of l) if (Math.abs(g.nota - n) < Math.abs(r.nota - n)) r = g;
  if (!r.buffer) { r.buffer = a.ctx.createBuffer(r.dados.length, r.dados[0].length, TAXA); r.dados.forEach((c, i) => r.buffer.copyToChannel(c, i)); r.dados = null; }
  const s = a.ctx.createBufferSource(), g = a.ctx.createGain(), solta = INSTRUMENTOS[id].solta, vel = hz(n) / hz(r.nota) / r.afina, tudo = r.buffer.duration / vel; s.buffer = r.buffer; s.playbackRate.value = vel;
  g.gain.setValueAtTime(vol, t); let fim = t + tudo; if (solta && dur < tudo - 0.02) { g.gain.setValueAtTime(vol, t + dur * 0.94); g.gain.linearRampToValueAtTime(0, t + dur * 0.94 + solta); fim = Math.min(fim, t + dur * 0.94 + solta + 0.02); }
  s.connect(g).connect(mesa[id]); s.start(t); s.stop(fim); const v = { s, g, fim }; vivas.push(v);
}

function agendar() {
  const a = audio(); if (!ligada || !a || a.ctx.state !== 'running') return;
  if (!ganho) montar(a);
  const agora = a.ctx.currentTime; if (proximo < agora) proximo = agora + 0.05; if (vivas.length > 60) vivas = vivas.filter((v) => v.fim > agora);
  while (proximo < agora + 0.2) {
    const t = proximo;
    if (humor === 'silencio') { // antes do chefão a música some: só um coração batendo
      const i = passo++ % 8; if (i === 0 || i === 2) nota(a, 'taiko', i ? -2 : 0, t, 1, i ? 0.5 : 0.8); if (i === 0) nota(a, 'timpano', -5, t, 1, 0.25); proximo += 60 / 66 / 4; continue;
    }
    const p = peca(humor, mapa), total = p.compassos.length, k = Math.floor(passo / p.passos), i = passo % p.passos;
    if (p.uma && k >= total) { acabou = true; proximo += 0.25; continue; }
    const c = p.compassos[k % total], bpm = andamento(p, humor, calor), d = 60 / bpm / (p.passos / 4);
    if (c.i === 0 && i === 0) sobe = humor === 'jogo' && calor > 0.78 ? 2 : 0; // na multidão, a parte nova já entra um tom acima
    reger(p, humor, k % total, i, calor, sobe, (id, n, atraso, dur, vol) => { const solto = (Math.random() - 0.5) * 0.008; nota(a, id, n, Math.max(agora, t + atraso * d + solto), dur * d, vol * (0.93 + Math.random() * 0.14)); });
    passo++; proximo += d;
  }
}
export function musica(on) { ligada = on; if (ganho) { ganho.gain.cancelScheduledValues(0); ganho.gain.value = on ? VOL : 0; } if (!relogio) { relogio = setInterval(agendar, 60); setTimeout(gravarMais, 300); } }
// a música baixa para q (0 a 1) por alguns segundos, para uma voz passar na frente
export function abafar(q, seg) { const a = audio(); if (!a || !ganho || !ligada) return; const g = ganho.gain, t = a.ctx.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(VOL * q, t, 0.08); g.setTargetAtTime(VOL, t + seg, 0.4); }
export function clima(h, m = mapa) {
  if (h === humor && m === mapa) return; humor = h; mapa = m; passo = 0; sobe = 0; acabou = false; if (h === 'menu') calor = 0;
  const a = audio(); if (!a) return; const t = a.ctx.currentTime; proximo = t + (h === 'vitoria' ? 1.3 : 0.12); // quem ainda estava soando sai de cena
  for (const v of vivas) if (v.fim > t) { v.g.gain.cancelScheduledValues(t); v.g.gain.setTargetAtTime(0, t, 0.14); try { v.s.stop(t + 0.9); } catch { /* já parou */ } } vivas = [];
}
export const tocando = () => ({ humor, mapa, passo, calor, vivas: vivas.length, gravados: fila, acabou });
