// Itens de chefão: o que caiu agora e o guarda-roupa da Prilili.
import { h, mostrar } from './dom.js';
import { ic } from './icones.js';
import { num } from './formato.js';
import { RARIDADES } from '../conteudo/raridades.js';
import { CHEFES } from '../conteudo/chefes/index.js';
import { ITENS, CONJUNTOS, ESPACOS, ATRIBUTO, statsDoItem, forcaMod } from '../conteudo/itens/index.js';
import { vestido, equipar, tirar } from '../progresso/itens.js';

const valor = (k, v) => ATRIBUTO[k][1] ? `${+(v * 100).toFixed(v < 0.1 ? 1 : 0)}%`.replace('.', ',') : `${+v.toFixed(1)}`.replace('.', ',');
export const linhas = (id, rar) => statsDoItem(id, rar).map(([k, v]) => `${ATRIBUTO[k][0]} +${valor(k, v)}`);
const modificacao = (id, rar) => { const f = forcaMod(rar), m = ITENS[id].conjunto.mod; return f ? h('span', { class: 'mod' }, h('b', {}, m.nome), ` ${m.desc(f)}`) : null; };
const daRar = (rar) => RARIDADES[rar].id;

// res = resposta de receberItem: novo, melhor ou repetido
export function telaItemCaiu({ item, res, save, aoVestir, aoSeguir }) {
  const { id, rar } = item, it = ITENS[id], repetido = res.tipo === 'repetido', ja = vestido(save, id), outro = !ja && save.equip[it.espaco];
  mostrar(h('section', { class: 'tela escolha caiu', 'aria-label': 'Item do chefão' },
    h('header', {}, h('h2', {}, repetido ? 'Item repetido' : res.tipo === 'melhor' ? 'Versão mais rara!' : 'Item novo!'),
      h('p', {}, repetido ? `Você já tem esse item ${RARIDADES[save.itens[id]].nome.toLowerCase()}` : res.tipo === 'melhor' ? `De ${RARIDADES[res.antes].nome.toLowerCase()} para ${RARIDADES[rar].nome.toLowerCase()}` : 'É seu para sempre, até depois do rebirth')),
    h('div', { class: 'cartas', style: '--n:1' }, h('div', { class: `carta grande ${daRar(rar)}`, style: '--i:0' },
      h('span', { class: 'selo' }, RARIDADES[rar].nome), h('span', { class: 'medalha' }, ic(it.espaco)),
      h('span', { class: 'txt' }, h('strong', {}, it.nome), h('small', {}, ESPACOS[it.espaco]), linhas(id, rar).map((l) => h('span', { class: 'linha' }, l)), modificacao(id, rar)))),
    outro && !repetido ? h('p', { class: 'agora' }, `Vestindo agora: ${ITENS[outro].nome}, ${RARIDADES[save.itens[outro]].nome.toLowerCase()}. ${linhas(outro, save.itens[outro]).join(', ')}`) : null,
    h('footer', {}, repetido || ja ? h('button', { class: 'botao jogar', autofocus: true, onclick: aoSeguir }, repetido ? [`Trocar por ${num(res.moedas)}`, ic('ouro')] : 'Continuar')
      : [h('button', { class: 'botao jogar', autofocus: true, onclick: aoVestir }, 'Vestir'), h('button', { class: 'botao', onclick: aoSeguir }, 'Guardar')])));
}

let aba = 'cabeca';
export function telaArmario({ save, salvar, som, voltar, mudou }) {
  const refaz = (foco) => { const y = document.querySelector('.armario .rolar')?.scrollTop || 0; monta(); const r = document.querySelector('.armario .rolar'); if (foco) document.querySelector(`[data-id="${foco}"]`)?.focus({ preventScroll: true }); if (r) r.scrollTop = y; };
  const mexer = (id) => { if (vestido(save, id)) tirar(save, ITENS[id].espaco); else equipar(save, id); som('carta'); salvar(); mudou(); refaz(id); };
  const monta = () => mostrar(h('section', { class: 'tela menu armario' },
    h('header', {}, h('button', { class: 'redondo', 'aria-label': 'Voltar', onclick: voltar }, ic('voltar')), h('h2', {}, 'Itens'), h('span', { class: 'conta' }, `${Object.keys(save.itens).length} de ${Object.keys(ITENS).length}`)),
    h('div', { class: 'painel' },
      h('div', { class: 'abas', role: 'tablist' }, Object.entries(ESPACOS).map(([e, nome]) => { const id = save.equip[e]; return h('button', { role: 'tab', 'data-id': `aba-${e}`, 'aria-selected': String(aba === e), class: id ? daRar(save.itens[id]) : '', onclick: () => { aba = e; som('toque'); monta(); document.querySelector(`[data-id="aba-${e}"]`)?.focus({ preventScroll: true }); } }, ic(e), h('span', {}, nome)); })),
      h('div', { class: 'rolar', role: 'tabpanel' }, CONJUNTOS.map((c) => {
        const id = `${c.id}_${aba}`, rar = save.itens[id], tem = rar !== undefined, usa = tem && vestido(save, id);
        return h('button', { class: `item peca ${tem ? daRar(rar) : 'falta'} ${usa ? 'usa' : ''}`, 'data-id': id, disabled: !tem, 'aria-pressed': tem ? String(usa) : null, onclick: () => mexer(id) },
          h('span', { class: 'medalha' }, ic(tem ? aba : 'cadeado')),
          h('span', { class: 'txt' }, h('strong', {}, tem ? ITENS[id].nome : 'Ainda não achou'), tem ? h('span', {}, linhas(id, rar).join(', ')) : h('span', {}, `Cai do chefão ${CHEFES.find((k) => k.id === c.chefe).nome}`), tem ? modificacao(id, rar) : null, tem ? h('small', {}, RARIDADES[rar].nome) : null),
          tem ? h('span', { class: 'estado' }, usa ? 'Tirar' : 'Vestir') : null);
      })))));
  monta();
}
