// O portal grande de runas: vem no começo de cada ato, uma runa por faixa. Passou pela faixa, encaixou a runa.
import { RUNAS, CORPO, liberada } from '../conteudo/runas/index.js';
import { PISTA } from '../conteudo/fases.js';
import { recalcular } from './atributos.js';

export const PORTAO = { nasce: -44, para: -11, vem: 30, passeia: 1.5, corre: 17 }; // metros e metros por segundo: chega rápido, passeia para dar tempo de ler
const FACEIS = ['porrada', 'pressa', 'escopeta', 'furar', 'rajada', 'coquinho', 'brasa', 'bolhas']; // primeiro portal de quem está começando
const DUPLA = [[3, 0.012], [2, 0.07]]; // chance de a runa vir tripla ou dupla (a sorte ajuda)

export const faixas = (s) => 3 + (s.save.arvore.slotArma || 0) + (s.reliquias.trevo ? 1 : 0);
export const faixaDe = (e, x) => Math.max(0, Math.min(e.ops.length - 1, Math.floor((x + PISTA) / (2 * PISTA) * e.ops.length)));
export const centroDa = (e, i) => -PISTA + (i + 0.5) * 2 * PISTA / e.ops.length;

export function sortearRunas(s, q) {
  let pool = Object.keys(RUNAS).filter((id) => liberada(s.save, id)); const out = [];
  if (!s.lista.length && s.save.partidas < 3) pool = FACEIS.slice();
  while (out.length < q && pool.length) {
    const peso = (id) => (s.runas[id] ? 1.5 : 1);
    let k = s.rng() * pool.reduce((a, id) => a + peso(id), 0), i = 0;
    while (i < pool.length - 1 && (k -= peso(pool[i])) >= 0) i++;
    let n = 1; const r = s.rng() / (1 + s.S.sorte); for (const [v, p] of DUPLA) if (r < p) { n = v; break; }
    out.push({ id: pool.splice(i, 1)[0], q: n });
  }
  return out;
}

export function ganharRuna(s, id, q = 1) {
  const def = RUNAS[id];
  if (!s.runas[id]) { s.runas[id] = { id, def, idx: def.idx, n: 0, joia: false, conta: 0, total: 0 }; s.lista.push(s.runas[id]); }
  s.runas[id].n += q; s.conta.runas += q;
  recalcular(s);
}
export function encaixarJoia(s, id) {
  s.runas[id].joia = true; s.conta.evolucoes++; recalcular(s); s.fx.joiaUnica(id);
}
export const semJoia = (s) => s.lista.filter((r) => !r.joia);
export const totalRunas = (s) => s.lista.reduce((t, r) => t + r.n, 0);

// a escolha de cada portão: ficar mais forte ou aguentar mais. Quase sempre vem pelo menos uma runa de cada lado
export function opcoes(s) {
  const ops = sortearRunas(s, faixas(s)), eCorpo = (o) => CORPO.includes(o.id);
  if (s.lista.length && !ops.some(eCorpo) && s.rng() < 0.75) ops[Math.floor(s.rng() * ops.length)] = { id: CORPO[Math.floor(s.rng() * CORPO.length)], q: 1 };
  return ops;
}
export function abrirPortao(s) { s.escolha = { ops: opcoes(s), z: PORTAO.nasce, pressa: false, id: s.prox++ }; s.fx.portao(); }
export function trocarRunas(s) {
  if (s.trocas <= 0 || !s.escolha) return false;
  s.trocas--; s.escolha.ops = opcoes(s); s.escolha.z = Math.min(s.escolha.z, PORTAO.para); s.escolha.pressa = false; s.fx.sorteou(); return true;
}
// devolve true enquanto ainda tem portão para passar
export function moverPortao(s, dt) {
  if (!s.escolha) { if (s.portoes <= 0) return false; s.portoes--; abrirPortao(s); }
  const e = s.escolha; e.z += (e.z < PORTAO.para ? PORTAO.vem : e.pressa ? PORTAO.corre : PORTAO.passeia) * dt;
  if (e.z < -0.3) return true;
  const { id, q } = e.ops[faixaDe(e, s.x)]; s.escolha = null; ganharRuna(s, id, q); s.fx.runa(id, q); return true;
}
