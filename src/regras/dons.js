// Os dons dos portais: sorteio, soma e as ferramentas que eles usam. O que cada um faz fica em conteudo/dons.js
import { DONS, PACTO, PRECOS } from '../conteudo/dons.js';
import { RITMO } from '../conteudo/ritmo.js';
import { recalcular } from './atributos.js';
import { ferir } from './dano.js';

export const DOM_W = 123, DOM_BOMBA = DOM_W + 128; // de quem é o dano, na conta do fim da partida
export const baterDom = (s, i, dano) => ferir(s, i, dano, DOM_BOMBA, false);
export const vezes = (s, f) => Math.floor(f) + (s.rng() < f - Math.floor(f) ? 1 : 0); // 130% = uma vez certa e 30% de chance de mais uma
export const semPreco = () => Object.fromEntries(Object.keys(PRECOS).map((k) => [k, 0]));
export const valorDom = (v) => `${(+v.toFixed(v < 10 ? 2 : 1)).toLocaleString('pt-BR')}%`;
export const tirosDoDom = (id, n) => Math.round(RITMO.portal(n) * (DONS[id].custo || 1));

// dois portais lado a lado, sempre com dons diferentes. Dom que ela já tem sai um pouco mais: dá para montar um jeito de jogar
export function sortearDons(s, q = 2) {
  const pool = Object.values(DONS).filter((d) => (d.desde || 1) <= s.fase && !s.ultDons.includes(d.id)), out = [];
  const peso = (d) => d.peso * (s.dons[d.id] ? 1.5 : 1);
  while (out.length < q) {
    let k = s.rng() * pool.reduce((a, d) => a + peso(d), 0), i = 0; while (i < pool.length - 1 && (k -= peso(pool[i])) >= 0) i++;
    const d = pool.splice(i, 1)[0], preco = s.nPortal >= PACTO.desde && s.rng() < PACTO.chance ? Object.keys(PRECOS)[Math.floor(s.rng() * Object.keys(PRECOS).length)] : null;
    const v = d.v * (1 + Math.floor(s.rng() * 3) * 0.2) * (preco ? PACTO.forca : 1); out.push({ g: d.id, v: Math.round(v * 100) / 100, preco });
  }
  s.nPortal++; s.ultDons = out.map((o) => o.g); return out;
}
export function ganharDom(s, id, v, preco) {
  const d = (s.dons[id] ||= { q: 0, v: 0 }); d.q++; d.v += v * (1 + s.T.portal); s.conta.dons++; if (preco) s.pacto[preco] += PRECOS[preco].v;
  recalcular(s);
}
