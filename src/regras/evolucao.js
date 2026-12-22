// Arma no nível certo + o livro que combina com ela = evolução.
import { ARMAS, NIVEL_EVOLUIR, nomeArma } from '../conteudo/armas/index.js';
import { LIVROS } from '../conteudo/livros.js';

export const podeEvoluir = (s, w) => !w.evo && w.nivel >= NIVEL_EVOLUIR && !!s.livros[ARMAS[w.id].evolui.com];
export const prontaParaEvoluir = (s) => s.armas.find((w) => podeEvoluir(s, w));

// Dica que vai escrita na carta: com o que ela combina.
export function dicaEvolucao(s, c) {
  if (c.tipo === 'livro') { const w = s.armas.find((a) => !a.evo && ARMAS[a.id].evolui.com === c.id); return w && !s.livros[c.id] ? `Combina com ${nomeArma(w)}` : null; }
  if (c.tipo === 'evo' || s.armas.find((a) => a.id === c.id)?.evo) return null;
  const { com } = ARMAS[c.id].evolui;
  return s.livros[com] ? `Evolui no nível ${NIVEL_EVOLUIR}` : `Evolui com ${LIVROS[com].nome}`;
}

export function evoluir(s, id) {
  const w = s.armas.find((a) => a.id === id), m = ARMAS[id].evolui.muda;
  w.evo = true;
  for (const k of ['dano', 'cad', 'tam']) w[k] *= m[k] || 1;
  for (const k of ['proj', 'perf']) w[k] += m[k] || 0;
  s.conta.evolucoes++;
  s.fx.evoluiu(w);
}
