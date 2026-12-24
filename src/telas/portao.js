// Painel do portão de runas: uma ficha por faixa, na mesma ordem do corredor, e embaixo o que a runa da faixa atual faz.
import { h } from './dom.js';
import { ic, foto } from './icones.js';
import { RUNAS } from '../conteudo/runas/index.js';
import { faixaDe } from '../regras/runas.js';
import { elementoDaRuna } from '../conteudo/elementos.js';
import { selo, saida } from './elemento.js';

export function criarPainel({ aoFaixa, aoTrocar, aoApressar }) {
  const fichas = h('div', { class: 'fichas' }), nome = h('strong'), tem = h('small'), desc = h('p'), qtd = h('em');
  const dado = h('button', { class: 'botao dadinho', 'aria-label': 'Sortear outras runas', onclick: aoTrocar }, ic('dado'), qtd), vai = h('button', { class: 'botao vai', onclick: aoApressar }, 'É essa!');
  const raiz = h('div', { class: 'portao-painel', hidden: true }, fichas, h('div', { class: 'sobre' }, h('div', { class: 'txt' }, h('div', {}, nome, tem), desc), h('div', { class: 'acoes' }, vai, dado)));
  let id = -1, ops = null, faixa = -1, trocas = -1;
  const fechar = () => { if (id !== -1) { id = -1; ops = null; raiz.hidden = true; } };
  return {
    raiz, fechar,
    atualizar(s) {
      const e = s.escolha; if (!e) return fechar();
      if (e.id !== id || e.ops !== ops) {
        id = e.id; ops = e.ops; faixa = -1; raiz.hidden = false; fichas.style.setProperty('--n', ops.length);
        fichas.replaceChildren(...ops.map((o, i) => { const r = s.runas[o.id]; return h('button', { class: `ficha-runa ${RUNAS[o.id].secreta ? 'secreta' : ''}`, style: `--i:${i}`, onclick: () => aoFaixa(i) }, foto('runa', o.id, r?.joia ? 1 : 0, r?.joia ? 3 : 0), h('span', {}, RUNAS[o.id].nome), o.q > 1 ? h('b', {}, `×${o.q}`) : null, saida(s.fase, elementoDaRuna(o.id)) ? h('u', { class: `selo-elem ${saida(s.fase, elementoDaRuna(o.id))}`, 'aria-label': saida(s.fase, elementoDaRuna(o.id)) === 'forte' ? 'Forte neste mapa' : 'Fraca neste mapa' }, selo(elementoDaRuna(o.id))) : null); }));
      }
      if (trocas !== s.trocas) { trocas = s.trocas; qtd.textContent = trocas; dado.hidden = !trocas; }
      const k = faixaDe(e, s.x); if (k === faixa) return; faixa = k;
      [...fichas.children].forEach((f, i) => f.classList.toggle('on', i === k));
      const { id: rid, q } = ops[k], d = RUNAS[rid], n = s.runas[rid]?.n || 0;
      nome.textContent = d.nome + (q > 1 ? ` ×${q}` : ''); tem.textContent = n ? `Você tem ${n}` : 'Nova'; tem.className = n ? '' : 'nova'; desc.textContent = d.desc + (d.peso ? ` Pesa ${d.peso * (n ? 0.5 : 1)}.` : '');
    },
  };
}
