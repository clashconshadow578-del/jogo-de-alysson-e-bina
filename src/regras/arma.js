// Monta a arma da Prilili (s.A) com o que as runas somam e faz a conta de dano e de cadência.
import { ARMA } from '../conteudo/arma.js';
import { TRECOS, carestia } from '../conteudo/lojinha.js';
import { BENCAOS } from '../conteudo/bencaos/index.js';
import { bala, B } from './balas.js';
import { ARMAS, danoDaArma, forcaDaSkill } from '../conteudo/armas/index.js';
import { HEROINAS } from '../conteudo/heroinas.js';
import { passoDaMontaria } from '../conteudo/montarias.js';

const ZERO = { dano: 0, mdano: 0, cad: 0, mcad: 0, perf: 0, pares: 0, rajada: 0, foco: 0, coco: 0, eco: 0, tam: 0, boca: 0, ruido: 0, lateral: 0, peso: 0, vel: 0, xvida: 1, regen: 0, arm: 0, ult: 0, corpo: 0 };
const PARES = 4, RAJADA = 4; // passou disso, cano e bala a mais viram força nos que já existem

// peso de n cópias da mesma runa: a primeira pesa inteira, as outras pela metade
export const pesoDe = (def, n, joia) => (joia && def.joia.leve ? 0 : (def.peso || 0) * (1 + 0.5 * (n - 1)));

export function somarRunas(s) {
  const R = { ...ZERO };
  for (const { def, n, joia } of s.lista) {
    for (const k in def.soma) if (k === 'mvida') R.xvida *= (1 + def.soma.mvida) ** n; else R[k] += def.soma[k] * n; // vida é a única que multiplica a cada cópia
    if (joia) for (const k in def.joia.soma) if (k === 'mvida') R.xvida *= 1 + def.joia.soma.mvida; else R[k] += def.joia.soma[k];
    R.peso += pesoDe(def, n, joia);
  }
  for (const id in s.trecos) for (const k in TRECOS[id].soma) if (k === 'mvida') R.xvida *= (1 + TRECOS[id].soma.mvida) ** s.trecos[id]; else R[k] += TRECOS[id].soma[k] * s.trecos[id];
  return R;
}

export function montarArma(s, R) {
  const { runas: r, S } = s, p = R.peso / ARMA.peso, pares = R.pares + S.proj;
  const nv = s.arma === 'pistolinha' ? 1 : s.save.armas[s.arma], w = ARMAS[s.arma], flat = ARMA.dano + R.dano + (r.casca ? S.arm * 0.3 * r.casca.n : 0);
  s.A = {
    flat, arma: danoDaArma(s.arma, nv), ritmo: w.cad, vb: ARMA.bala * (w.vel || 1), alcance: w.alcance ? 1.9 * w.alcance / (w.vel || 1) : 1.9, caca: !!w.caca, onda: !!w.onda, skill: w.skill, f: forcaDaSkill(nv), // da arma escolhida (conteudo/armas)
    mult: 1 + R.mdano, cad: R.cad, mcad: 1 + R.mcad, peso: R.peso, freio: p >= 0 ? 1 + p : 1 / (1 - p),
    perf: R.perf + S.perf + (w.perf || 0), pares: Math.min(PARES, pares), rajada: Math.min(RAJADA, R.rajada),
    lateral: (ARMA.lateral + R.lateral) * Math.max(1, pares / PARES), forcaRajada: Math.max(1, (1 + R.rajada) / (1 + RAJADA)),
    abre: ARMA.abre * (r.escopeta?.joia ? 0.7 : 1), foco: R.foco * (r.foco?.joia ? 2 : 1), coco: R.coco * (r.coquinho?.joia ? 3 : 1), cocao: !!r.coquinho?.joia,
    eco: R.eco, ecoT: r.eco?.joia ? 0.45 : 0.9, tam: (1 + 1.1 * Math.log(1 + R.tam) + Math.min(0.6, (flat - ARMA.dano) * 0.012)) * S.tam * (w.tam || 1), balao: !!r.balao, cresce: !!r.balao?.joia,
    boca: Math.min(2.4, R.boca), ruido: R.ruido + (w.ruido || 0), sorte: !!r.soluco?.joia, rolo: !!r.trambolho?.joia, corpo: Math.min(0.6, R.corpo),
  };
  s.A.vel = (HEROINAS[s.heroina].vel || 1) * (s.montaria ? passoDaMontaria(s.montaria, s.save.montarias[s.montaria]) : 1) * (1 + s.T.vel) * (1 + Math.min(1, R.vel)) / Math.max(0.6, 1 + ARMA.andaPeso * (s.A.freio - 1));
}

export function multHeroi(s) {
  const falta = 1 - Math.max(0, Math.min(1, s.vida / s.S.vida));
  return s.S.dano * vezes(s, s.modForca, 'forca') * (1 + s.cresce.dano) * (s.runas.fermento?.joia ? 1.2 ** Math.max(0, Math.log2(s.S.vida / 100)) : 1) * (s.reliquias.pimenta ? 1 + 0.9 * falta : 1) * (s.trecos.balanca ? 1 + Math.min(0.6, s.cristais / (400 * carestia(s.fase)) * s.trecos.balanca) : 1);
}
// cadência que não vem das runas: loja, itens, especial, açúcar
const vezes = (s, l, k) => { let m = 1; for (const x of l) m *= x[k](s); return m; }; // poderes da árvore que mudam a força e o ritmo na hora
export const multCad = (s) => s.S.cad * vezes(s, s.modRitmo, 'ritmo') * (s.refrao > 0 ? 1.3 : 1) * (s.tarefa?.dentro ? 1.25 : 1) * (s.embalo ? 1 + s.embalo * s.embaloF : 1) * (s.ultAtivo > 0 ? BENCAOS[s.bencao].cadencia || 1 : 1) * (1 + (s.acucar || 0) * (s.acucarF || 0));
const cheia = (s) => s.vida >= s.S.vida * 0.98;

// dano de um tiro agora
export const danoTiro = (s) => s.A.flat * s.A.arma * s.A.mult * multHeroi(s) * (s.runas.cotovelo?.joia && cheia(s) ? 1.3 : 1);
// dano de um efeito de runa: base = número escrito nela, tiros = quantos tiros da arma ele vale
export const golpe = (s, base, tiros = 0) => base * s.A.mult * multHeroi(s) + tiros * danoTiro(s);

// tiros por segundo agora
export function cadencia(s) {
  const { runas: r, A } = s; let soma = A.cad;
  if (r.onda) { const v = r.onda.n * (0.7 + 0.6 * Math.sin(s.t * 1.6)); soma += r.onda.joia ? Math.max(0.75, v) : v; }
  if (s.raiva > 0) soma += 0.6 * s.raiva;
  if (r.surto && s.ultAtivo > 0) soma += r.surto.n;
  return ARMA.cad * A.ritmo * (1 + soma) * A.mcad * (r.chilique?.joia && cheia(s) ? 1.35 : 1) * multCad(s) / A.freio;
}

// Um tiro: a bala do meio, as da rajada logo atrás e os canos laterais. pac = quantos tiros este vale
export function disparar(s, pac) {
  const A = s.A, base = danoTiro(s) * pac * A.forcaRajada, vel = A.vb * (A.balao ? 0.62 : 1), tipo = A.balao ? B.balao : A.caca ? B.magica : B.bala;
  for (let j = 0; j <= A.rajada; j++) {
    const z = -0.8 + j * Math.min(0.9, 3 / A.rajada), x = s.x + (A.boca ? (((s.nBala * 0.618) % 1) * 2 - 1) * A.boca : 0), coco = A.coco > 0 && s.nBala % 4 === 3;
    s.nBala++;
    const um = (kk, xx, a, d, r, perf) => {
      if (A.ruido) a += (s.rng() * 2 - 1) * A.ruido;
      if (A.sorte) d *= 0.7 + s.rng() * 1.6;
      bala(s, kk, xx, z, Math.sin(a) * vel, -Math.cos(a) * vel, d, r, perf, A.alcance, 0);
    };
    if (coco) um(B.coco, x, 0, base + golpe(s, A.coco) * pac, (A.cocao ? 0.6 : 0.34) * A.tam, A.perf + 2);
    else um(tipo, x, 0, base, 0.22 * A.tam, A.perf);
    for (let p = 1; p <= A.pares; p++) for (const l of [-1, 1]) um(B.chumbo, x + l * 0.2, l * A.abre * (A.pares === 1 ? 0.7 : p / A.pares), base * A.lateral, 0.2 * A.tam, A.perf);
  }
  s.fx.disparo(0, s.x, s.arma);
}
