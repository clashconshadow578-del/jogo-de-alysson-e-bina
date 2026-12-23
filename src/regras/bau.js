// Baú: 1, 3 ou 5 prêmios de uma vez. Runa repetida, livro, joias e, com sorte, uma joia única.
import { RUNAS } from '../conteudo/runas/index.js';
import { JOIAS, valorJoia } from '../conteudo/joias.js';
import { LIVROS } from '../conteudo/livros.js';
import { ganharRuna, encaixarJoia, semJoia, sortearRunas } from './runas.js';
import { ganharJoia } from './joias.js';
import { montarLivro, lerLivro } from './premios.js';
import { moeda } from './dano.js';
import { cristal } from './lojinha.js';

const CHANCE = [[5, 0.06], [3, 0.24]]; // o que sobra é 1 prêmio; a sorte ajuda
const UNICA = 0.1; // chance de um prêmio ser joia única

function premio(s) {
  const sorteia = (l) => l[Math.floor(s.rng() * l.length)], livres = semJoia(s), k = s.rng();
  if (livres.length && k < UNICA) { const { id } = sorteia(livres), { joia } = RUNAS[id]; encaixarJoia(s, id); return { tipo: 'unica', id, rar: 4, nome: joia.nome, linhas: [joia.desc] }; }
  if (k < 0.45) { const id = s.lista.length ? sorteia(s.lista).id : sortearRunas(s, 1)[0].id; ganharRuna(s, id); return { tipo: 'runa', id, rar: 2, nome: RUNAS[id].nome, linhas: [`Agora são ${s.runas[id].n}`] }; }
  if (k < 0.75) { const c = montarLivro(s, sorteia(Object.keys(LIVROS))); lerLivro(s, c); return c; }
  const id = sorteia(Object.keys(JOIAS)), v = JOIAS[id].v * 3; ganharJoia(s, id, v); return { tipo: 'joia', id, rar: 1, nome: `Punhado de ${JOIAS[id].nome}`, linhas: [`${valorJoia(id, v)} de ${JOIAS[id].txt}`] };
}

export function abrirBau(s) {
  s.bausPend--; s.conta.baus++;
  let r = s.rng() / (1 + s.S.sorte * 0.5), qtd = 1;
  for (const [q, p] of CHANCE) { if (r < p) { qtd = q; break; } r -= p; }
  const premios = Array.from({ length: qtd }, () => premio(s)), antes = s.moedas;
  moeda(s, s.x, -1, qtd * (6 + s.fase * 4)); cristal(s, 'bau');
  return { premios, moedas: s.moedas - antes };
}
