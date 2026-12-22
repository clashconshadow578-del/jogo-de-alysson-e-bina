// Pausa e fim de partida.
import { h, mostrar } from './dom.js';
import { ic } from './icones.js';
import { num, tempo } from './formato.js';
import { ARMAS, NIVEL_EVOLUIR, nomeArma } from '../conteudo/armas/index.js';
import { METAS } from '../conteudo/metas.js';
import { pctMeta } from './metas.js';
import { LIVROS } from '../conteudo/livros.js';
import { RELIQUIAS } from '../conteudo/reliquias.js';
import { ITENS } from '../conteudo/itens/index.js';
import { RARIDADES } from '../conteudo/raridades.js';
import { dadosFase } from '../regras/diretor.js';

function danoPorArma(s) {
  const l = s.armas.map((w) => [nomeArma(w), w.id, w.total]);
  if (s.danoSold > 0) l.push([s.fadaNivel ? `Fadinhas nível ${s.fadaNivel}` : 'Fadinhas', 'sold', s.danoSold]);
  l.sort((a, b) => b[2] - a[2]);
  const m = Math.max(1, l[0][2]);
  return h('div', { class: 'danos' }, l.map(([n, i, v]) => h('div', {}, ic(i), h('span', {}, n), h('div', { class: 'tira' }, h('b', { style: `width:${Math.max(2, v / m * 100)}%` })), h('em', {}, num(v)))));
}
const dado = (n, v) => h('div', {}, h('dt', {}, n), h('dd', {}, v));
const pct = (v) => `${Math.round(v * 100)}%`;

const receitas = (s) => s.armas.filter((w) => !w.evo).map((w) => { const { nome, com } = ARMAS[w.id].evolui, falta = [w.nivel < NIVEL_EVOLUIR && `nível ${NIVEL_EVOLUIR} (está no ${w.nivel})`, !s.livros[com] && LIVROS[com].nome].filter(Boolean);
  return h('li', {}, ic(w.id), h('span', {}, h('strong', {}, nome), falta.length ? `${ARMAS[w.id].nome}: falta ${falta.join(' e ')}` : 'Pronta! Sai na próxima carta ou baú')); });

export function telaPausa({ s, continuar, sair }) {
  const S = s.S, rel = Object.keys(s.reliquias);
  mostrar(h('section', { class: 'tela caixa' }, h('h2', {}, 'Pausado'),
    h('div', { class: 'rolar' },
      h('dl', { class: 'dados' }, dado('Dano', pct(S.dano)), dado('Cadência', pct(S.cad)), dado('Crítico', pct(S.crit)), dado('Armadura', num(S.arm)), dado('Sorte', pct(S.sorte)), dado('Moedas', pct(S.ouro))),
      danoPorArma(s),
      s.armas.some((w) => !w.evo) ? h('ul', { class: 'reliquias' }, receitas(s)) : null,
      Object.keys(s.livros).length ? h('p', { class: 'nota' }, Object.keys(s.livros).map((id) => `${LIVROS[id].nome} ${s.livros[id].nivel}`).join(', ')) : null,
      Object.keys(s.save.equip).length ? h('p', { class: 'nota' }, 'Vestindo: ' + Object.values(s.save.equip).map((id) => `${ITENS[id].nome}${s.save.itemNivel[id] ? ` +${s.save.itemNivel[id]}` : ''} (${RARIDADES[s.save.itens[id]].nome.toLowerCase()})`).join(', ')) : null,
      rel.length ? h('ul', { class: 'reliquias' }, rel.map((id) => h('li', {}, ic(id), h('span', {}, h('strong', {}, RELIQUIAS[id].nome), RELIQUIAS[id].desc)))) : null),
    h('footer', {}, h('button', { class: 'botao jogar', autofocus: true, onclick: continuar }, 'Continuar'), h('button', { class: 'botao fraco', onclick: sair }, 'Desistir e guardar as moedas'))));
}

export function telaFim({ s, recorde, guardadas, metas, compraveis, denovo, loja, menu }) {
  const n = compraveis(), sorteio = [...s.doChefe].sort((a, b) => guardadas.includes(b) - guardadas.includes(a));
  mostrar(h('section', { class: 'tela caixa fim' },
    h('h2', {}, recorde ? 'Novo recorde!' : 'Prilili caiu!'), h('p', { class: 'sub' }, `${s.chefe ? `${s.chefe.d.nome} te pegou no` : 'Você chegou até o'} ato ${s.ato} do mapa ${s.fase}, ${dadosFase(s).nome}`),
    h('div', { class: 'ganho' }, ic('ouro'), h('b', {}, `+${num(s.moedas)}`), h('small', {}, 'moedas guardadas para sempre')),
    h('div', { class: 'rolar' },
      metas.length ? h('ul', { class: 'reliquias sorteio' }, metas.map((m) => h('li', { class: 'ficou' }, ic('trofeu'), h('span', {}, h('strong', {}, `Meta batida: ${METAS[m.id].nome} ${m.para}`), `${pctMeta(m.para - m.de)} de dano e moedas para sempre`)))) : null,
      sorteio.length ? h('ul', { class: 'reliquias sorteio' }, sorteio.map((id) => { const ficou = guardadas.includes(id); return h('li', { class: ficou ? 'ficou' : '' }, ic(id), h('span', {}, h('strong', {}, RELIQUIAS[id].nome), ficou ? 'Vai com você para a próxima partida!' : 'Ficou para trás')); })) : null,
      h('dl', { class: 'dados' }, dado('Tempo', tempo(s.t)), dado('Monstros', num(s.abates)), dado('Nível', s.nivel)), danoPorArma(s)),
    h('footer', {}, h('button', { class: `botao ${n ? 'jogar' : ''}`, autofocus: !!n, onclick: loja }, 'Upgrades', n ? h('b', { class: 'bolinha' }, n) : null), h('button', { class: `botao ${n ? '' : 'jogar'}`, autofocus: !n, onclick: denovo }, 'Jogar de novo'), h('button', { class: 'botao fraco', onclick: menu }, 'Menu'))));
}
