// Escolha de relíquia (elite ou chefão): três cartas, pega uma.
import { h, mostrar } from './dom.js';
import { ic } from './icones.js';
import { RELIQUIAS, CHANCE_GUARDAR } from '../conteudo/reliquias.js';

export function telaReliquias({ ids, doChefe, aoEscolher }) {
  const nasc = performance.now(); let feito = false;
  const pegar = (i) => { if (feito || !ids[i] || performance.now() - nasc < 280) return; feito = true; removeEventListener('keydown', tecla); aoEscolher(i); };
  const tecla = (e) => { const i = '1234'.indexOf(e.key); if (i >= 0) pegar(i); };
  addEventListener('keydown', tecla);
  mostrar(h('section', { class: 'tela escolha', 'aria-label': 'Escolha uma relíquia' },
    h('header', {}, h('h2', {}, 'Escolha uma relíquia'), h('p', {}, doChefe ? `${CHANCE_GUARDAR * 100}% de chance de ir com você para a próxima partida` : 'Vale até o fim da partida')),
    h('div', { class: `cartas n${ids.length}`, style: `--n:${ids.length}` }, ids.map((id, i) => h('button', { class: 'carta reliquia', style: `--i:${i}`, onclick: () => pegar(i) },
      h('span', { class: 'selo' }, doChefe ? 'Relíquia do chefão' : 'Relíquia'), h('span', { class: 'medalha' }, ic(id)),
      h('span', { class: 'txt' }, h('strong', {}, RELIQUIAS[id].nome), h('span', { class: 'linha' }, RELIQUIAS[id].desc)))))));
}
