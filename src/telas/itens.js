// Itens de chefão: o que caiu agora e o guarda-roupa da Prilili.
import { h, mostrar } from './dom.js';
import { ic, foto } from './icones.js';
import { RARIDADES } from '../conteudo/raridades.js';
import { CHEFES } from '../conteudo/chefes/index.js';
import { ITENS, CONJUNTOS, SECRETO, ESPACOS, ATRIBUTO, statsDoItem, forcaDoItem, conjuntoCompleto } from '../conteudo/itens/index.js';
import { vestido, equipar, tirar } from '../progresso/itens.js';

const valor = (k, v) => ATRIBUTO[k][1] ? `${+(v * 100).toFixed(v < 0.1 ? 1 : 0)}%`.replace('.', ',') : `${+v.toFixed(1)}`.replace('.', ',');
export const linhas = (id, rar, nivel) => statsDoItem(id, rar, nivel).map(([k, v]) => `${ATRIBUTO[k][0]} +${valor(k, v)}`);
const modificacao = (id, rar, inteiro) => { const m = ITENS[id].mod; return h('span', { class: 'mod' }, h('b', {}, m.nome), ` ${m.desc(forcaDoItem(rar) + (inteiro ? 1 : 0))}`); };
const mais = (save, id) => (save.itemNivel[id] ? ` +${save.itemNivel[id]}` : '');
const daRar = (rar) => RARIDADES[rar].id;

// res = resposta de receberItem: novo, melhor ou repetido
export function telaItemCaiu({ item, res, save, aoVestir, aoSeguir }) {
  const repetido = res.tipo === 'repetido', { id } = item, rar = save.itens[id], it = ITENS[id], nv = save.itemNivel[id], // repetido mostra a versão que você já tem, um nível acima
    ja = vestido(save, id), outro = !ja && save.equip[it.espaco], tem = Object.keys(ESPACOS).filter((e) => save.itens[`${it.conjunto.id}_${e}`] !== undefined).length;
  mostrar(h('section', { class: 'tela escolha caiu', 'aria-label': 'Item do chefão' },
    h('header', {}, h('h2', {}, repetido ? 'Subiu de nível!' : res.tipo === 'melhor' ? 'Versão mais rara!' : it.conjunto.secreto ? 'Item secreto!' : 'Item novo!'),
      h('p', {}, repetido ? `Repetido: o seu agora é +${res.nivel}, com ${res.nivel * 10}% a mais nos atributos` : res.tipo === 'melhor' ? `De ${RARIDADES[res.antes].nome.toLowerCase()} para ${RARIDADES[rar].nome.toLowerCase()}` : 'É seu para sempre, até depois do rebirth')),
    h('div', { class: 'cartas', style: '--n:1' }, h('div', { class: `carta grande ${daRar(rar)} ${it.conjunto.secreto ? 'secreta' : ''}`, style: '--i:0' },
      h('span', { class: 'selo' }, RARIDADES[rar].nome), foto('peca', id, rar, rar, it.espaco),
      h('span', { class: 'txt' }, h('strong', {}, it.nome + mais(save, id)), h('small', {}, `${ESPACOS[it.espaco]}, peça ${tem} de 4 do conjunto`), linhas(id, rar, nv).map((l) => h('span', { class: 'linha' }, l)), modificacao(id, rar)))),
    outro && !repetido ? h('p', { class: 'agora' }, `Vestindo agora: ${ITENS[outro].nome}${mais(save, outro)}, ${RARIDADES[save.itens[outro]].nome.toLowerCase()}. ${linhas(outro, save.itens[outro], save.itemNivel[outro]).join(', ')}`) : null,
    h('footer', {}, repetido || ja ? h('button', { class: 'botao jogar', autofocus: true, onclick: aoSeguir }, 'Continuar')
      : [h('button', { class: 'botao jogar', autofocus: true, onclick: aoVestir }, 'Vestir'), h('button', { class: 'botao', onclick: aoSeguir }, 'Guardar')])));
}

export const PISTA_LADRAO = 'Alguém de máscara foge com isso no saco. Seja rápida!';
let aba = 'cabeca';
export function telaArmario({ save, salvar, som, voltar, mudou }) {
  const refaz = (foco) => { const y = document.querySelector('.armario .rolar')?.scrollTop || 0; monta(); const r = document.querySelector('.armario .rolar'); if (foco) document.querySelector(`[data-id="${foco}"]`)?.focus({ preventScroll: true }); if (r) r.scrollTop = y; };
  const mexer = (id) => { if (vestido(save, id)) tirar(save, ITENS[id].espaco); else equipar(save, id); som('carta'); salvar(); mudou(); refaz(id); };
  const monta = () => { const inteiro = conjuntoCompleto(save.equip); mostrar(h('section', { class: 'tela menu armario' },
    h('header', {}, h('button', { class: 'redondo', 'aria-label': 'Voltar', onclick: voltar }, ic('voltar')), h('h2', {}, 'Itens'), h('span', { class: 'conta' }, `${Object.keys(save.itens).length} de ${Object.keys(ITENS).length}`)),
    h('div', { class: 'painel' },
      h('p', { class: `conjunto ${inteiro ? 'on' : ''}` }, inteiro ? 'Conjunto completo: os quatro efeitos ficam mais fortes!' : 'Vista as 4 peças do mesmo conjunto para deixar os efeitos mais fortes'),
      h('div', { class: 'abas', role: 'tablist' }, Object.entries(ESPACOS).map(([e, nome]) => { const id = save.equip[e]; return h('button', { role: 'tab', 'data-id': `aba-${e}`, 'aria-selected': String(aba === e), class: id ? daRar(save.itens[id]) : '', onclick: () => { aba = e; som('toque'); monta(); document.querySelector(`[data-id="aba-${e}"]`)?.focus({ preventScroll: true }); } }, ic(e), h('span', {}, nome)); })),
      h('div', { class: 'rolar', role: 'tabpanel' }, [...CONJUNTOS, SECRETO].map((c) => {
        const id = `${c.id}_${aba}`, rar = save.itens[id], tem = rar !== undefined, usa = tem && vestido(save, id);
        return h('button', { class: `item peca ${tem ? daRar(rar) : 'falta'} ${usa ? 'usa' : ''}`, 'data-id': id, disabled: !tem, 'aria-pressed': tem ? String(usa) : null, onclick: () => mexer(id) },
          tem ? foto('peca', id, rar, rar, aba) : h('span', { class: 'medalha' }, ic(c.secreto ? 'segredo' : 'cadeado')),
          h('span', { class: 'txt' }, h('strong', {}, tem ? ITENS[id].nome + mais(save, id) : c.secreto ? '???' : 'Ainda não achou'), tem ? h('span', {}, linhas(id, rar, save.itemNivel[id]).join(', ')) : h('span', {}, c.secreto ? PISTA_LADRAO : `Cai do chefão ${CHEFES.find((k) => k.id === c.chefe).nome}`), tem ? modificacao(id, rar, inteiro === c.id && usa) : null, tem ? h('small', {}, RARIDADES[rar].nome) : null),
          tem ? h('span', { class: 'estado' }, usa ? 'Tirar' : 'Vestir') : null);
      }))))); };
  monta();
}
