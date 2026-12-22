// Escolha de carta (subiu de nível ou abriu baú) e de relíquia.
import { h, mostrar } from './dom.js';
import { ic, foto } from './icones.js';
import { RARIDADES } from '../conteudo/raridades.js';
import { ARMAS, evoluida } from '../conteudo/armas/index.js';
import { LIVROS } from '../conteudo/livros.js';
import { dicaEvolucao } from '../regras/evolucao.js';
import { RELIQUIAS, CHANCE_GUARDAR } from '../conteudo/reliquias.js';

function tela({ titulo, sub, cartas, aoEscolher, extra }) {
  const nasc = performance.now(); let feito = false;
  const pegar = (i) => { if (feito || !cartas[i] || performance.now() - nasc < 280) return; feito = true; removeEventListener('keydown', tecla); aoEscolher(i); };
  const tecla = (e) => { const i = '1234'.indexOf(e.key); if (i >= 0) pegar(i); };
  addEventListener('keydown', tecla);
  const t = h('section', { class: 'tela escolha', 'aria-label': titulo },
    h('header', {}, h('h2', {}, titulo), h('p', {}, sub)),
    h('div', { class: `cartas n${cartas.length}`, style: `--n:${cartas.length}` }, cartas.map((c, i) => h('button', { class: `carta ${c.classe}`, style: `--i:${i}`, onclick: () => pegar(i) },
      h('span', { class: 'selo' }, c.selo), c.foto || h('span', { class: 'medalha' }, ic(c.icone)),
      h('span', { class: 'txt' }, h('strong', {}, c.nome), h('small', {}, c.rotulo), ...c.linhas.map((l) => h('span', { class: 'linha' }, l)), c.dica ? h('span', { class: 'combo' }, c.dica) : '')))),
    extra ? h('footer', {}, extra(() => { feito = true; removeEventListener('keydown', tecla); })) : null);
  mostrar(t);
}

export function telaCartas({ s, cartas, nivel, trocas, aoEscolher, aoTrocar }) {
  tela({
    titulo: 'Escolha uma carta', sub: `Nível ${nivel}`, aoEscolher,
    cartas: cartas.map((c) => ({
      nome: c.nome, icone: c.id, linhas: c.linhas, classe: c.tipo === 'evo' ? 'evo' : RARIDADES[c.rar].id, dica: dicaEvolucao(s, c),
      foto: c.tipo === 'livro' ? null : foto('arma', c.id, evoluida(c) ? 1 : 0, c.tipo === 'evo' ? 4 : c.rar),
      selo: c.tipo === 'evo' ? 'Evolução' : c.tipo === 'arma' ? 'Arma nova' : RARIDADES[c.rar].nome,
      rotulo: c.tipo === 'evo' ? `${ARMAS[c.id].nome} + ${LIVROS[ARMAS[c.id].evolui.com].nome}` : c.tipo === 'arma' ? (ARMAS[c.id].secreta ? 'Secreta, você descobriu' : 'Entra no seu arsenal') : c.tipo === 'livro' ? (c.novo ? 'Livro novo' : 'Livro') : `Arma nível ${c.nivel}`,
    })),
    extra: (fechar) => h('button', { class: 'botao fraco', disabled: trocas <= 0, onclick: () => { fechar(); aoTrocar(); } }, ic('troca'), `Trocar cartas (${trocas})`),
  });
}

export function telaReliquias({ ids, doChefe, aoEscolher }) {
  tela({
    titulo: 'Escolha uma relíquia', sub: doChefe ? `${CHANCE_GUARDAR * 100}% de chance de ir com você para a próxima partida` : 'Vale até o fim da partida', aoEscolher,
    cartas: ids.map((id) => ({ nome: RELIQUIAS[id].nome, icone: id, linhas: [RELIQUIAS[id].desc], classe: 'reliquia', selo: doChefe ? 'Relíquia do chefão' : 'Relíquia', rotulo: 'Efeito único' })),
  });
}
