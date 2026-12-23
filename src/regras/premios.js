// Livros e relíquias: sorteio, valor e o que acontece quando você pega.
import { RARIDADES } from '../conteudo/raridades.js';
import { LIVROS } from '../conteudo/livros.js';
import { RELIQUIAS } from '../conteudo/reliquias.js';
import { recalcular } from './atributos.js';

export function sortearRaridade(s, min = 0, extra = 0, propria = s.S.sorte) {
  const sorte = 1 + propria + extra;
  let tot = 0;
  const p = RARIDADES.map((r, i) => { const v = i < min ? 0 : r.peso * Math.pow(sorte, i); tot += v; return v; });
  let k = s.rng() * tot;
  for (let i = 0; i < p.length; i++) if ((k -= p[i]) < 0) return i;
  return min;
}

export function montarLivro(s, id) {
  const rar = sortearRaridade(s), L = LIVROS[id], v = L.v * RARIDADES[rar].m;
  return { tipo: 'livro', id, rar, v, nome: L.nome, linhas: [`${L.txt} +${L.pct ? `${Math.round(v * 100)}%` : (+v.toFixed(1)).toString().replace('.', ',')}`] };
}
export function lerLivro(s, c) { const l = (s.livros[c.id] ||= { nivel: 0, v: 0 }); l.nivel++; l.v += c.v; recalcular(s); }

export function sortearReliquias(s, q) {
  const l = Object.keys(RELIQUIAS).filter((id) => !s.reliquias[id]);
  const out = [];
  while (out.length < q && l.length) out.push(l.splice(Math.floor(s.rng() * l.length), 1)[0]);
  return out;
}

// Próxima relíquia da fila (as de chefão saem primeiro).
export function proximaReliquia(s) {
  const doChefe = s.reliquiasChefe > 0;
  s.reliquiasPend--; if (doChefe) s.reliquiasChefe--;
  return { ids: sortearReliquias(s, 3), doChefe };
}

export function pegarReliquia(s, id, doChefe = false) {
  if (!id) return;
  s.reliquias[id] = 1;
  if (doChefe) s.doChefe.push(id);
  recalcular(s);
}
