// Pausa e fim de partida.
import { h, mostrar } from './dom.js';
import { ic } from './icones.js';
import { num, tempo } from './formato.js';
import { nomeDaArma } from '../conteudo/arma.js';
import { METAS } from '../conteudo/metas.js';
import { pctMeta } from './metas.js';
import { LIVROS } from '../conteudo/livros.js';
import { RELIQUIAS } from '../conteudo/reliquias.js';
import { ITENS } from '../conteudo/itens/index.js';
import { RARIDADES } from '../conteudo/raridades.js';
import { dadosFase, metrosAteChefe } from '../regras/diretor.js';
import { alerta } from '../regras/tarefas.js';
import { nivelPerigo } from '../regras/pressao.js';
import { JOIAS } from '../conteudo/joias.js';
import { totalRunas } from '../regras/runas.js';
import { danoTiro, cadencia } from '../regras/arma.js';
import { defesa } from '../regras/dano.js';
import { DONS, PRECOS } from '../conteudo/dons.js';
import { valorDom } from '../regras/dons.js';
import { INIMIGOS } from '../conteudo/inimigos/index.js';
import { ARMAS, forcaDaSkill } from '../conteudo/armas/index.js';
import { HEROINAS } from '../conteudo/heroinas.js';
import { MONTARIAS } from '../conteudo/montarias.js';
import { especialidade, coroaDe, descreve, NOS, RAMOS } from '../conteudo/arvore/index.js';
import { pontosLivres } from '../progresso/arvore.js';
import { LEIS, vezes, leis } from '../conteudo/leis.js';
import { elementoDaRuna } from '../conteudo/elementos.js';
import { fraquezas, selo } from './elemento.js';
import { nivelDaArma } from '../progresso/arsenal.js';

const arma = (s) => nomeDaArma(totalRunas(s), ARMAS[s.arma].nome);

// quanto cada runa bateu. s.danos[0] é o tiro puro, 121 é a árvore de habilidades, 122 é a montaria, 123 é dom de portal, 124 é a skill da personagem, 125 a da arma, 126 é magia de item, e o resto é o número da runa
const origens = (s) => [[arma(s), 'dano', s.danos[0], 0], [ARMAS[s.arma].skill?.nome, 'estrela', s.danos[125], 125], [HEROINAS[s.heroina].skill.nome, 'cabeca', s.danos[124], 124], ['Itens e poderes', 'ult', s.danos[126], 126], ['Portais', 'rajada', s.danos[123], 123], [s.montaria && MONTARIAS[s.montaria].nome, 'montaria', s.danos[122], 122], ['Árvore de habilidades', 'arvore', s.danos[121], 121],
  ...s.lista.map((r) => [r.joia ? r.def.joia.nome : r.def.nome, r.id, s.danos[r.idx], r.idx])];
function danoPorRuna(s) {
  const l = origens(s).filter((x) => x[2] > 0).sort((a, b) => b[2] - a[2]).slice(0, 8);
  if (!l.length) return null; const m = l[0][2];
  return h('div', { class: 'danos' }, l.map(([n, i, v]) => h('div', {}, ic(i), h('span', {}, n), h('div', { class: 'tira' }, h('b', { style: `width:${Math.max(2, v / m * 100)}%` })), h('em', {}, num(v)))));
}
const dado = (n, v) => h('div', {}, h('dt', {}, n), h('dd', {}, v));
const pct = (v) => `${Math.round(v * 100)}%`;

const ficha = (r) => h('li', { class: r.joia ? 'unica' : '' }, ic(r.id), h('span', {}, h('strong', {}, `${r.def.nome}${r.n > 1 ? ` ×${r.n}` : ''} `, elementoDaRuna(r.id) ? selo(elementoDaRuna(r.id)) : null), r.def.desc, r.joia ? h('b', {}, `${r.def.joia.nome}: ${r.def.joia.desc}`) : null));

// o que a masmorra tem contra ela neste mapa: o elemento que resiste e as leis que já entraram
function contra(s) {
  const l = LEIS.map((x) => [x, vezes(s.fase, x.id)]).filter((x) => x[1]), m = s.manjado, manjou = m && leis(s.fase).memoria < 1 && (m.w || m.arma === s.arma) ? origens(s).find((x) => x[3] === m.w)?.[0] : null;
  return [h('p', { class: 'nota' }, fraquezas(s.fase)), l.length ? h('details', { class: 'talentos' }, h('summary', { style: '--c:#ff6a5a' }, ic('perigo'), h('span', {}, h('strong', {}, l.length === 1 ? '1 lei da masmorra' : `${l.length} leis da masmorra`), 'Entra mais uma a cada mapa')),
    h('ul', { class: 'reliquias runas' }, l.map(([x, n]) => h('li', {}, ic('perigo'), h('span', {}, h('strong', {}, x.nome + (n > 1 ? ` ×${n}` : '')), x.desc, x.id === 'memoria' && manjou ? `. Agora: ${manjou}` : ''))))) : null];
}

// o que a árvore de habilidades está fazendo: a especialização e os poderes acesos
function talentos(s) {
  const tem = s.save.talentos, esp = especialidade(tem), coroa = coroaDe(tem), l = Object.keys(tem).map((id) => NOS[id]).filter((n) => ['poder', 'chave', 'coroa'].includes(n.tipo)).sort((a, b) => (b.tipo === 'coroa') - (a.tipo === 'coroa'));
  if (!esp && !l.length) return null;
  return h('details', { class: 'talentos' }, h('summary', { style: `--c:${esp ? RAMOS[esp].cor[0] : '#c9a3ff'}` }, ic(esp ? RAMOS[esp].icone : 'arvore'), h('span', {}, h('strong', {}, esp ? `Especialização: ${RAMOS[esp].nome}` : 'Árvore de habilidades'), `${l.length} ${l.length === 1 ? 'poder aceso' : 'poderes acesos'}${coroa ? `, coroa ${NOS[`${coroa}.coroa`].nome}` : ''}`)),
    l.length ? h('ul', { class: 'reliquias runas' }, l.map((n) => h('li', { class: n.tipo === 'coroa' ? 'unica' : '' }, ic(n.icone), h('span', {}, h('strong', {}, n.nome), descreve(n))))) : null);
}

export function telaPausa({ s, continuar, sair }) {
  const S = s.S, rel = Object.keys(s.reliquias);
  mostrar(h('section', { class: 'tela caixa' }, h('h2', {}, 'Pausado'),
    h('div', { class: 'rolar' },
      s.tarefa && !s.chefe ? h('p', { class: 'nota' }, h('b', {}, `${s.tarefa.def.nome}: `), s.tarefa.feito ? 'cumprida, o portão abre sozinho' : `${s.tarefa.def.pede(s.tarefa)}. ${s.tarefa.def.dica}`) : null,
      h('dl', { class: 'dados' }, dado('Até o chefão', s.chefe ? 'Chegou' : `${num(metrosAteChefe(s))} m`), dado('Derrubados', num(s.abates)), dado('Dano por segundo', num(s.dps)), dado('Perigo', num(nivelPerigo(s))), dado('Fugiram', `${num(s.fugas)}${alerta(s) >= 0.01 ? ` (chefão +${pct(alerta(s))})` : ''}`)),
      h('p', { class: 'joias-pausa' }, Object.entries(JOIAS).map(([id, j]) => h('span', { style: `--c:${j.cor}` }, ic('joia'), j.nome, h('b', {}, String(s.joias[id]?.q || 0))))),
      h('p', { class: 'arma-nome' }, arma(s)),
      h('dl', { class: 'dados' }, dado('Dano por tiro', num(danoTiro(s))), dado('Tiros por segundo', cadencia(s).toFixed(1).replace('.', ',')), dado('Peso', num(s.A.peso)), dado('Crítico', pct(S.crit)), dado('Vida máxima', num(S.vida)), dado('Armadura', `${num(S.arm)} (segura ${pct(1 - defesa(s))})`), dado('Sorte', pct(S.sorte))),
      h('ul', { class: 'reliquias runas' }, [[ARMAS[s.arma].skill, 'estrela'], [HEROINAS[s.heroina].skill, 'cabeca']].filter(([k]) => k).map(([k, i]) => h('li', {}, ic(i), h('span', {}, h('strong', {}, k.nome), typeof k.desc === 'function' ? k.desc(forcaDaSkill(nivelDaArma(s.save, s.arma))) : k.desc)))),
      contra(s), talentos(s),
      Object.keys(s.dons).length ? h('ul', { class: 'reliquias runas' }, Object.keys(s.dons).map((id) => h('li', {}, ic(DONS[id].icone), h('span', {}, h('strong', {}, `${DONS[id].nome} ${valorDom(s.dons[id].v)}`), DONS[id].desc(valorDom(s.dons[id].v)))))) : null,
      Object.keys(PRECOS).some((k) => s.pacto[k]) ? h('p', { class: 'nota' }, 'Pactos deste mapa: ' + Object.keys(PRECOS).filter((k) => s.pacto[k]).map((k) => `${PRECOS[k].txt.toLowerCase()}${s.pacto[k] > PRECOS[k].v * 1.5 ? ` ×${Math.round(s.pacto[k] / PRECOS[k].v)}` : ''}`).join(', ')) : null,
      s.lista.length ? h('ul', { class: 'reliquias runas' }, [...s.lista].sort((a, b) => b.n - a.n).map(ficha)) : null, danoPorRuna(s),
      Object.keys(s.livros).length ? h('p', { class: 'nota' }, Object.keys(s.livros).map((id) => `${LIVROS[id].nome} ${s.livros[id].nivel}`).join(', ')) : null,
      Object.keys(s.save.equip).length ? h('p', { class: 'nota' }, 'Vestindo: ' + Object.values(s.save.equip).map((id) => `${ITENS[id].nome}${s.save.itemNivel[id] ? ` +${s.save.itemNivel[id]}` : ''} (${RARIDADES[s.save.itens[id]].nome.toLowerCase()})`).join(', ')) : null,
      rel.length ? h('ul', { class: 'reliquias' }, rel.map((id) => h('li', {}, ic(id), h('span', {}, h('strong', {}, RELIQUIAS[id].nome), RELIQUIAS[id].desc)))) : null),
    h('footer', {}, h('button', { class: 'botao jogar', autofocus: true, onclick: continuar }, 'Continuar'), h('button', { class: 'botao fraco', onclick: sair }, 'Desistir e guardar as moedas'))));
}

// quem trombou, com quanta vida, e quanta ela ainda tinha: é assim que o jogador descobre o que melhorar
function motivo(s) {
  const c = s.causa; if (!c) return null; const seg = Math.round((1 - defesa(s)) * 100);
  return h('p', { class: 'motivo' }, ic('vida'), h('span', {}, h('b', {}, typeof c.quem === 'number' ? INIMIGOS[c.quem].nome : c.quem), ' encostou com ', h('b', {}, num(Math.ceil(c.vida))), ' de vida', seg >= 3 ? ` (sua armadura segurou ${seg}%)` : '', '. Você tinha ', h('b', {}, num(Math.ceil(c.tinha))), '.'));
}

export function telaFim({ s, recorde, guardadas, metas, compraveis, denovo, loja, habilidades, menu }) {
  const n = compraveis(), pontos = pontosLivres(s.save), esp = especialidade(s.save.talentos), sorteio = [...s.doChefe].sort((a, b) => guardadas.includes(b) - guardadas.includes(a));
  mostrar(h('section', { class: 'tela caixa fim' },
    h('h2', {}, recorde ? 'Novo recorde!' : `${HEROINAS[s.heroina].nome} caiu!`), h('p', { class: 'sub' }, `${s.chefe ? `${s.chefe.d.nome} te pegou no` : 'Você chegou até o'} ato ${s.ato} do mapa ${s.fase}, ${dadosFase(s).nome}`), s.chefe ? h('p', { class: 'deboche' }, `“${s.chefe.d.falas.mata}”`) : null, motivo(s),
    h('div', { class: 'ganho' }, ic('ouro'), h('b', {}, `+${num(s.moedas)}`), h('small', {}, 'moedas guardadas para sempre')),
    pontos ? h('button', { class: 'botao habilidades', style: esp ? `--c:${RAMOS[esp].cor[0]}` : '', onclick: habilidades }, ic('arvore'), `${pontos} ${pontos === 1 ? 'ponto' : 'pontos'} de habilidade para gastar`) : null,
    h('div', { class: 'rolar' },
      metas.length ? h('ul', { class: 'reliquias sorteio' }, metas.map((m) => h('li', { class: 'ficou' }, ic('trofeu'), h('span', {}, h('strong', {}, `Meta batida: ${METAS[m.id].nome} ${m.para}`), `${pctMeta(m.para - m.de)} de dano e moedas para sempre`)))) : null,
      sorteio.length ? h('ul', { class: 'reliquias sorteio' }, sorteio.map((id) => { const ficou = guardadas.includes(id); return h('li', { class: ficou ? 'ficou' : '' }, ic(id), h('span', {}, h('strong', {}, RELIQUIAS[id].nome), ficou ? 'Vai com você para a próxima partida!' : 'Ficou para trás')); })) : null,
      h('dl', { class: 'dados' }, dado('Tempo', tempo(s.t)), dado('Monstros', num(s.abates)), dado('Tarefas', s.conta.tarefas), dado('Portais', s.conta.dons), dado('Runas', totalRunas(s)), s.saber ? dado('Sabedoria', `+${num(s.saber)}`) : null), danoPorRuna(s)),
    h('footer', {}, h('button', { class: `botao ${n ? 'jogar' : ''}`, autofocus: !!n, onclick: loja }, 'Upgrades', n ? h('b', { class: 'bolinha' }, n) : null), h('button', { class: `botao ${n ? '' : 'jogar'}`, autofocus: !n, onclick: denovo }, 'Jogar de novo'), h('button', { class: 'botao fraco', onclick: menu }, 'Menu'))));
}
