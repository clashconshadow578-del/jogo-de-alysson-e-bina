// Baú: 1, 3 ou 5 prêmios de uma vez, sempre em coisas que você já tem.
import { montarCarta, aplicar, cartaEvolucao } from './cartas.js';
import { prontaParaEvoluir } from './evolucao.js';
import { moeda } from './dano.js';

const CHANCE = [[5, 0.06], [3, 0.24]]; // o que sobra é 1 prêmio; a sorte ajuda

export function abrirBau(s) {
  s.bausPend--; s.conta.baus++;
  let r = s.rng() / (1 + s.S.sorte * 0.5), qtd = 1;
  for (const [q, p] of CHANCE) { if (r < p) { qtd = q; break; } r -= p; }
  const premios = [], ja = new Set(); // só repete o prêmio quando não sobra outro
  for (let i = 0; i < qtd; i++) {
    const pronta = prontaParaEvoluir(s), todos = [...s.armas.map((w) => ({ tipo: 'arma+', id: w.id })), ...Object.keys(s.livros).map((id) => ({ tipo: 'livro', id }))];
    let tem = todos.filter((c) => !ja.has(c.tipo + c.id)); if (!tem.length) { ja.clear(); tem = todos; }
    const c = pronta ? cartaEvolucao(pronta) : montarCarta(s, tem[Math.floor(s.rng() * tem.length)]);
    aplicar(s, c); premios.push(c); ja.add(c.tipo + c.id);
  }
  const antes = s.moedas; moeda(s, s.x, -1, qtd * (6 + s.fase * 4));
  return { premios, moedas: s.moedas - antes };
}
