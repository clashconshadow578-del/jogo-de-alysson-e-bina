// Álbum: armas secretas, itens secretos e os mapas que a Prilili já pisou. O que falta aparece como ??? com uma pista.
import { h, mostrar } from './dom.js';
import { ic, foto } from './icones.js';
import { ARMAS } from '../conteudo/armas/index.js';
import { SEGREDOS } from '../conteudo/segredos.js';
import { ITENS, SECRETO, ESPACOS } from '../conteudo/itens/index.js';
import { RARIDADES } from '../conteudo/raridades.js';
import { FASES } from '../conteudo/fases.js';
import { CHEFES } from '../conteudo/chefes/index.js';
import { INIMIGOS } from '../conteudo/inimigos/index.js';
import { PISTA_LADRAO } from './itens.js';

const nomeBicho = Object.fromEntries(INIMIGOS.map((d) => [d.id, d.nome]));
const ficha = (classe, medalha, titulo, texto, extra) => h('div', { class: `item ficha ${classe}` }, medalha, h('span', { class: 'txt' }, h('strong', {}, titulo), h('span', {}, texto), extra || null));
const falta = (texto) => ficha('falta', h('span', { class: 'medalha' }, ic('segredo')), '???', texto);

export function telaAlbum({ save, voltar }) {
  const armas = Object.keys(SEGREDOS), itens = Object.keys(ESPACOS).map((e) => `${SECRETO.id}_${e}`), ate = Math.min(FASES.length, Math.max(1, save.melhorFase));
  const achados = armas.filter((id) => save.segredos[id]).length + itens.filter((id) => save.itens[id] !== undefined).length;
  mostrar(h('section', { class: 'tela lista album' },
    h('header', {}, h('button', { class: 'redondo', 'aria-label': 'Voltar', autofocus: true, onclick: voltar }, ic('voltar')), h('h2', {}, 'Álbum'), h('span', { class: 'conta' }, `${achados} de ${armas.length + itens.length} segredos`)),
    h('div', { class: 'rolar' },
      h('h3', {}, 'Armas secretas'),
      h('div', { class: 'grade' }, armas.map((id) => save.segredos[id] ? ficha('secreta', foto('arma', id, 0, 3), ARMAS[id].nome, ARMAS[id].desc) : falta(SEGREDOS[id].dica))),
      h('h3', {}, 'Itens secretos'),
      h('div', { class: 'grade' }, itens.map((id) => { const rar = save.itens[id]; return rar === undefined ? falta(PISTA_LADRAO) : ficha(`peca ${RARIDADES[rar].id}`, foto('peca', id, rar, rar, ITENS[id].espaco), ITENS[id].nome, `${ESPACOS[ITENS[id].espaco]}, ${RARIDADES[rar].nome.toLowerCase()}`); })),
      h('h3', {}, 'Mapas'),
      h('div', { class: 'grade' }, FASES.map((f, i) => i < ate
        ? ficha('mapa', foto('chefe', CHEFES[i].id, 0, 0, 'ult'), f.nome, `Chefão: ${CHEFES[i].nome}`, h('small', {}, Object.keys(f.bichos).map((b) => nomeBicho[b]).join(', ')))
        : falta(`Vença o mapa ${i} para chegar aqui`))))));
}

// A arma secreta acabou de sair do embrulho
export function telaSegredo({ id, aoSeguir }) {
  mostrar(h('section', { class: 'tela escolha caiu descoberta', 'aria-label': 'Arma secreta' },
    h('header', {}, h('h2', {}, 'Arma secreta!'), h('p', {}, 'Agora ela pode sair nas cartas, para sempre')),
    h('div', { class: 'cartas', style: '--n:1' }, h('div', { class: 'carta grande secreta', style: '--i:0' }, h('span', { class: 'selo' }, 'Descoberta'), foto('arma', id, 0, 4),
      h('span', { class: 'txt' }, h('strong', {}, ARMAS[id].nome), h('small', {}, 'Já está com você, sem gastar espaço'), h('span', { class: 'linha' }, ARMAS[id].desc)))),
    h('footer', {}, h('button', { class: 'botao jogar', autofocus: true, onclick: aoSeguir }, 'É minha!'))));
}
