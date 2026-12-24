// Como o elemento aparece nas telas: um selinho redondo com o ícone e a cor dele, e o aviso de fraco e resiste de um mapa.
import { h } from './dom.js';
import { ic } from './icones.js';
import { ELEMENTOS, vantagem } from '../conteudo/elementos.js';
import { mapaDe } from '../conteudo/fases.js';

export const selo = (e) => h('i', { class: 'elem', style: `--c:${ELEMENTOS[e].cor}`, title: ELEMENTOS[e].nome }, ic(ELEMENTOS[e].icone));
export const comNome = (e) => h('span', { class: 'elem-nome', style: `--c:${ELEMENTOS[e].cor}` }, selo(e), ELEMENTOS[e].nome);
export const fraquezas = (f) => { const m = mapaDe(f); return h('span', { class: 'fraquezas' }, h('span', {}, 'Fraco contra ', comNome(m.fraco)), h('span', {}, 'Resiste a ', comNome(m.resiste))); };
// 'forte', 'fraca' ou '' : como esse elemento se sai neste mapa
export const saida = (f, e) => { const v = vantagem(f, e); return v > 1 ? 'forte' : v < 1 ? 'fraca' : ''; };
