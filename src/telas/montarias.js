// Montarias: a lista de escolher (aba do vestiário) e a tela de quando uma aparece pela primeira vez.
import { h, mostrar } from './dom.js';
import { ic, foto } from './icones.js';
import { cartao, usar, br, pct } from './peca.js';
import { MONTARIAS, RARIDADE_MONTARIA, nivelDaMontaria, copiasDoNivel, forcaDaMontaria, passoDaMontaria, correDaMontaria } from '../conteudo/montarias.js';

export const chanceEscrita = (id) => `${br(MONTARIAS[id].chance * 100, 4)}%`;
const umaEm = (id) => br(Math.round(1 / MONTARIAS[id].chance), 0);
export const fotoMontaria = (id) => foto('montaria', id, 0, Math.min(4, MONTARIAS[id].rar - 1), 'montaria');
const skill = (d, f) => h('span', { class: 'mod' }, h('b', {}, d.skill.nome), ` ${d.skill.desc(f)}`);
const passo = (id, n) => h('span', { class: 'numeros' }, `Corre ${pct(correDaMontaria(id, n) - 1)} mais rápido pela fase e desvia ${pct(passoDaMontaria(id, n) - 1)} mais rápido`);

export const quantasMontarias = (save) => Object.keys(MONTARIAS).filter((id) => save.montarias[id]).length;
export function cartoesMontaria(save, pegar) {
  const ape = cartao({ id: '', classe: 'montaria m0', usa: !save.montaria, medalha: h('span', { class: 'medalha' }, ic('fuga')), titulo: 'A pé', textos: [h('span', {}, 'Só ela e as perninhas dela')], estado: usar(!save.montaria, 'Assim', 'Descer'), clique: save.montaria ? () => pegar('') : null });
  return [h('p', { class: 'nota' }, 'Qualquer monstro derrotado pode deixar uma montaria para trás. É sua para sempre, e as repetidas sobem o nível.'), ape, ...Object.keys(MONTARIAS).map((id) => {
    const d = MONTARIAS[id], n = save.montarias[id], nv = nivelDaMontaria(n), usa = save.montaria === id, selo = h('small', {}, `${RARIDADE_MONTARIA[d.rar]}. ${n ? d.titulo : `Chance por monstro: ${chanceEscrita(id)}`}`);
    if (!n) return cartao({ id, classe: `montaria m${d.rar}`, trava: true, medalha: fotoMontaria(id), titulo: d.rar > 4 ? '???' : d.nome, textos: [selo, h('span', {}, d.rar > 4 ? `Dizem que só 1 em ${umaEm(id)} monstros sabe onde ele dorme` : `Cai de 1 em cada ${umaEm(id)} monstros, mais ou menos`)] });
    return cartao({ id, classe: `montaria m${d.rar}`, usa, medalha: fotoMontaria(id), titulo: d.nome + (nv > 1 ? ` nv. ${nv}` : ''), textos: [selo, h('span', {}, d.historia), skill(d, forcaDaMontaria(n)), passo(id, n), h('small', {}, `Faltam ${copiasDoNivel(nv + 1) - n} para o nível ${nv + 1}`)], estado: usar(usa, 'Montada', 'Montar'), clique: usa ? null : () => pegar(id) });
  })];
}

// Apareceu uma nova: ela vem de corpo inteiro. (Repetida não para o jogo: só sai um aviso curto)
export function telaMontariaCaiu({ id, montada, aoMontar, aoSeguir }) {
  const d = MONTARIAS[id];
  mostrar(h('section', { class: 'tela escolha caiu descoberta', 'aria-label': 'Montaria nova' },
    h('header', {}, h('h2', {}, d.rar > 4 ? 'O impossível aconteceu!' : 'Montaria nova!'), h('p', {}, `Ela saiu das sombras e veio até você. Chance: ${chanceEscrita(id)} por monstro`)),
    h('div', { class: 'cartas', style: '--n:1' }, h('div', { class: `carta grande montaria m${d.rar}`, style: '--i:0' }, h('span', { class: 'selo' }, RARIDADE_MONTARIA[d.rar]), fotoMontaria(id),
      h('span', { class: 'txt' }, h('strong', {}, d.nome), h('small', {}, d.historia), skill(d, 1), passo(id, 1)))),
    h('footer', {}, montada ? h('button', { class: 'botao jogar', autofocus: true, onclick: aoSeguir }, 'Continuar') : [h('button', { class: 'botao jogar', autofocus: true, onclick: aoMontar }, 'Montar agora'), h('button', { class: 'botao', onclick: aoSeguir }, 'Deixar para depois')])));
}
