// Cartas de subida de nível e relíquias.
import { ganharFadas } from './fadas.js';
import { RARIDADES } from '../conteudo/raridades.js';
import { ARMAS, GANHO_ARMA, NOME_STAT, nomeArma } from '../conteudo/armas/index.js';
import { LIVROS } from '../conteudo/livros.js';
import { RELIQUIAS } from '../conteudo/reliquias.js';
import { recalcular } from './atributos.js';
import { evoluir, prontaParaEvoluir } from './evolucao.js';

export function addArma(s, id) {
  const b = ARMAS[id].base;
  s.armas.push({ id, nivel: 1, dano: 1, cad: 1, tam: 1, proj: b.proj, perf: b.perf, cd: 0.3, total: 0, ativo: 0, x: 0 });
}

export function sortearRaridade(s, min = 0, extra = 0, propria = s.S.sorte) {
  const sorte = 1 + propria + extra;
  let tot = 0;
  const p = RARIDADES.map((r, i) => { const v = i < min ? 0 : r.peso * Math.pow(sorte, i); tot += v; return v; });
  let k = s.rng() * tot;
  for (let i = 0; i < p.length; i++) if ((k -= p[i]) < 0) return i;
  return min;
}

export function sortearCartas(s) {
  const pool = [], novas = [];
  for (const w of s.armas) pool.push({ tipo: 'arma+', id: w.id, p: 3 });
  if (s.armas.length < s.slotsArma)
    for (const id in ARMAS) {
      if (s.armas.some((w) => w.id === id)) continue;
      if (ARMAS[id].estrela && !s.save.arvore[id]) continue;
      if (ARMAS[id].secreta && !s.save.segredos[id]) continue;
      novas.push({ tipo: 'arma', id });
    }
  // ter mais armas no jogo não pode deixar os livros e os níveis mais raros: a chance total é dividida entre elas
  for (const c of novas) pool.push({ ...c, p: (s.armas.length < 2 ? 2 : 1.1) * Math.min(1, 5 / novas.length) });
  const nl = Object.keys(s.livros).length;
  for (const id in LIVROS) {
    if (s.livros[id]) pool.push({ tipo: 'livro', id, p: 1.7 });
    else if (nl < s.slotsLivro) pool.push({ tipo: 'livro', id, p: 0.8 });
  }
  const qtd = 3 + (s.reliquias.trevo ? 1 : 0), out = [], pronta = prontaParaEvoluir(s);
  if (pronta) out.push(cartaEvolucao(pronta)); // evolução pronta sempre aparece
  while (out.length < qtd && pool.length) {
    let k = s.rng() * pool.reduce((a, c) => a + c.p, 0), i = 0;
    while (i < pool.length - 1 && (k -= pool[i].p) >= 0) i++;
    out.push(montarCarta(s, pool.splice(i, 1)[0]));
  }
  return out;
}

export const cartaEvolucao = (w) => { const e = ARMAS[w.id].evolui; return { tipo: 'evo', id: w.id, nome: e.nome, rar: 4, linhas: [e.desc] }; };

export function montarCarta(s, c) {
  if (c.tipo === 'arma')
    return { ...c, nome: ARMAS[c.id].nome, rar: 2, novo: true, linhas: [ARMAS[c.id].desc] };
  const rar = sortearRaridade(s), m = RARIDADES[rar].m;
  if (c.tipo === 'livro') {
    const L = LIVROS[c.id], v = L.v * m;
    const t = L.pct ? `+${Math.round(v * 100)}%` : `+${(+v.toFixed(1)).toString().replace('.', ',')}`;
    return { ...c, nome: L.nome, rar, novo: !s.livros[c.id], v, linhas: [`${L.txt} ${t}`] };
  }
  const w = s.armas.find((a) => a.id === c.id), ops = ARMAS[c.id].up.slice(), ganhos = [];
  for (let i = 0; i < 2; i++) {
    // projétil e perfuração são fortes demais para sair toda hora em carta comum
    let k = Math.floor(s.rng() * ops.length);
    if ((ops[k] === 'proj' || ops[k] === 'perf') && rar < 2 && s.rng() < 0.6) k = Math.floor(s.rng() * ops.length);
    const st = ops.splice(k, 1)[0];
    const inteiro = st === 'proj' || st === 'perf';
    ganhos.push([st, inteiro ? (m >= 3 ? 2 : 1) : GANHO_ARMA[st] * m, inteiro]);
  }
  return { ...c, nome: nomeArma(w), rar, nivel: w.nivel + 1, ganhos, linhas: ganhos.map(([st, v, int]) => `${NOME_STAT[st]} +${int ? v : Math.round(v * 100) + '%'}`) };
}

export function escolher(s, c) { aplicar(s, c); s.pendentes--; }

export function aplicar(s, c) {
  if (c.tipo === 'evo') evoluir(s, c.id);
  else if (c.tipo === 'arma') addArma(s, c.id);
  else if (c.tipo === 'livro') {
    const l = (s.livros[c.id] ||= { nivel: 0, v: 0 });
    l.nivel++; l.v += c.v;
  } else {
    const w = s.armas.find((a) => a.id === c.id);
    w.nivel++;
    for (const [st, v] of c.ganhos) w[st] += v;
    w.tam = Math.min(w.tam, w.evo ? 4.5 : 3);
  }
  recalcular(s);
}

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
  if (id === 'megafone') ganharFadas(s, 6);
  recalcular(s);
}
