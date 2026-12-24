// Álbum: todas as runas com a joia única de cada uma, os itens secretos e os mapas que a Prilili já pisou.
// Segredo que falta aparece como ??? com uma pista.
import { h, mostrar } from './dom.js';
import { ic, foto } from './icones.js';
import { RUNAS, liberada } from '../conteudo/runas/index.js';
import { SEGREDOS } from '../conteudo/segredos.js';
import { ITENS, SECRETO, ESPACOS } from '../conteudo/itens/index.js';
import { RARIDADES } from '../conteudo/raridades.js';
import { FASES } from '../conteudo/fases.js';
import { CHEFES } from '../conteudo/chefes/index.js';
import { INIMIGOS } from '../conteudo/inimigos/index.js';
import { PISTA_LADRAO } from './itens.js';
import { TROFEUS_IDS, fotoArma, ondeCai } from './arsenal.js';
import { ARMAS, forcaDaSkill } from '../conteudo/armas/index.js';
import { nivelDaArma } from '../progresso/arsenal.js';
import { MONTARIAS, RARIDADE_MONTARIA, forcaDaMontaria, nivelDaMontaria } from '../conteudo/montarias.js';
import { fotoMontaria, quantasMontarias, chanceEscrita } from './montarias.js';

const nomeBicho = Object.fromEntries(INIMIGOS.map((d) => [d.id, d.nome]));
const ficha = (classe, medalha, titulo, texto, extra) => h('div', { class: `item ficha ${classe}` }, medalha, h('span', { class: 'txt' }, h('strong', {}, titulo), h('span', {}, texto), extra || null));
const falta = (texto) => ficha('falta', h('span', { class: 'medalha' }, ic('segredo')), '???', texto);

export function telaAlbum({ save, voltar }) {
  const armas = Object.keys(SEGREDOS), itens = Object.keys(ESPACOS).map((e) => `${SECRETO.id}_${e}`), ate = Math.min(FASES.length, Math.max(1, save.melhorFase));
  const achados = armas.filter((id) => save.segredos[id]).length + itens.filter((id) => save.itens[id] !== undefined).length;
  mostrar(h('section', { class: 'tela lista album' },
    h('header', {}, h('button', { class: 'redondo', 'aria-label': 'Voltar', autofocus: true, onclick: voltar }, ic('voltar')), h('h2', {}, 'Álbum'), h('span', { class: 'conta' }, `${achados} de ${armas.length + itens.length} segredos`)),
    h('div', { class: 'rolar' },
      h('h3', {}, 'Runas'),
      h('div', { class: 'grade' }, Object.values(RUNAS).map((r) => liberada(save, r.id)
        ? ficha(r.secreta ? 'secreta' : 'runa', foto('runa', r.id, 0, r.secreta ? 3 : 0), r.nome, r.desc, h('small', {}, h('b', {}, `${r.joia.nome}: `), r.joia.desc))
        : r.secreta ? falta(SEGREDOS[r.id].dica) : ficha('falta', h('span', { class: 'medalha' }, ic('cadeado')), r.nome, 'Libera com estrelas, no Rebirth'))),
      h('h3', {}, `Armas de chefão: ${TROFEUS_IDS.filter((id) => nivelDaArma(save, id)).length} de ${TROFEUS_IDS.length}`),
      h('div', { class: 'grade' }, TROFEUS_IDS.map((id) => { const n = nivelDaArma(save, id), w = ARMAS[id]; return n ? ficha('secreta', fotoArma(id), w.nome + (n > 1 ? ` nv. ${n}` : ''), w.desc, h('small', {}, h('b', {}, `${w.skill.nome}: `), w.skill.desc(forcaDaSkill(n)))) : falta(ondeCai(save, id)); })),
      h('h3', {}, `Montarias: ${quantasMontarias(save)} de ${Object.keys(MONTARIAS).length}`),
      h('div', { class: 'grade' }, Object.entries(MONTARIAS).map(([id, d]) => { const n = save.montarias[id], nv = nivelDaMontaria(n); return n ? ficha(`montaria m${d.rar}`, fotoMontaria(id), d.nome + (nv > 1 ? ` nv. ${nv}` : ''), d.historia, h('small', {}, h('b', {}, `${d.skill.nome}: `), d.skill.desc(forcaDaMontaria(n)))) : falta(`${RARIDADE_MONTARIA[d.rar]}: ${chanceEscrita(id)} de chance em cada monstro derrotado`); })),
      h('h3', {}, 'Itens secretos'),
      h('div', { class: 'grade' }, itens.map((id) => { const rar = save.itens[id]; return rar === undefined ? falta(PISTA_LADRAO) : ficha(`peca ${RARIDADES[rar].id}`, foto('peca', id, rar, rar, ITENS[id].espaco), ITENS[id].nome, `${ESPACOS[ITENS[id].espaco]}, ${RARIDADES[rar].nome.toLowerCase()}`); })),
      h('h3', {}, 'Mapas'),
      h('div', { class: 'grade' }, FASES.map((f, i) => i < ate
        ? ficha('mapa', foto('chefe', CHEFES[i].id, 0, 0, 'ult'), f.nome, `Chefão: ${CHEFES[i].nome}`, h('small', {}, Object.keys(f.bichos).map((b) => nomeBicho[b]).join(', ')))
        : falta(`Vença o mapa ${i} para chegar aqui`))))));
}

// A runa secreta acabou de sair do embrulho
export function telaSegredo({ id, aoSeguir }) {
  mostrar(h('section', { class: 'tela escolha caiu descoberta', 'aria-label': 'Runa secreta' },
    h('header', {}, h('h2', {}, 'Runa secreta!'), h('p', {}, 'Agora ela pode aparecer nos portões, para sempre')),
    h('div', { class: 'cartas', style: '--n:1' }, h('div', { class: 'carta grande secreta', style: '--i:0' }, h('span', { class: 'selo' }, 'Descoberta'), foto('runa', id, 0, 4),
      h('span', { class: 'txt' }, h('strong', {}, RUNAS[id].nome), h('small', {}, 'Já está encaixada na sua arma'), h('span', { class: 'linha' }, RUNAS[id].desc)))),
    h('footer', {}, h('button', { class: 'botao jogar', autofocus: true, onclick: aoSeguir }, 'É minha!'))));
}
