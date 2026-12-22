// Metas sem fim: cada uma batida deixa a Prilili mais forte para sempre.
import { h, mostrar } from './dom.js';
import { ic } from './icones.js';
import { num } from './formato.js';
import { METAS, BONUS_META } from '../conteudo/metas.js';
import { nivelMeta, totalMetas } from '../progresso/metas.js';

export const pctMeta = (n) => `+${Math.round(n * BONUS_META * 100)}%`;

export function telaMetas({ save, voltar }) {
  mostrar(h('section', { class: 'tela lista metas' },
    h('header', {}, h('button', { class: 'redondo', 'aria-label': 'Voltar', autofocus: true, onclick: voltar }, ic('voltar')), h('h2', {}, 'Metas'), h('span', { class: 'conta' }, `${totalMetas(save)} batidas`)),
    h('p', { class: 'resumo' }, 'Cada meta batida vale ', h('b', {}, `${pctMeta(1)} de dano e de moedas para sempre`), `. Você já tem ${pctMeta(totalMetas(save))}.`),
    h('div', { class: 'rolar' }, h('div', { class: 'grade' }, Object.entries(METAS).map(([id, d]) => {
      const n = nivelMeta(save, id), v = d.valor(save), alvo = d.alvo(n), base = n ? d.alvo(n - 1) : 0;
      return h('div', { class: `item meta ${n ? 'da' : ''}` }, h('span', { class: 'medalha' }, ic(d.icone)),
        h('span', { class: 'txt' }, h('strong', {}, n ? `${d.nome} ${n}` : d.nome), h('span', {}, `${d.txt}: ${num(v)} de ${num(alvo)}`), h('span', { class: 'tira' }, h('b', { style: `width:${Math.max(0, Math.min(1, (v - base) / (alvo - base))) * 100}%` }))));
    })))));
}
