// Upgrades permanentes (moedas) e rebirth (estrelas).
import { h, mostrar } from './dom.js';
import { ic } from './icones.js';
import { num } from './formato.js';
import { carteira } from './menu.js';
import { LOJA } from '../conteudo/loja.js';
import { ARVORE, REBIRTH } from '../conteudo/rebirth.js';
import { CHEFES } from '../conteudo/chefes/index.js';
import { custo, comprar, podeRebirth, estrelasDoRebirth, rebirth } from '../progresso/progresso.js';
import { bonusMetas } from '../progresso/metas.js';
import { ARMAS } from '../conteudo/armas/index.js';
import { lojaDeArmas } from './arsenal.js';
import { novaPartida } from '../regras/partida.js';
import { danoTiro, cadencia } from '../regras/arma.js';

const dpsInicial = (save) => { const s = novaPartida({ save, bonus: bonusMetas(save) }); return danoTiro(s) * cadencia(s) * (1 + s.S.crit * s.S.critD); };

function itens(save, defs, qual, moeda, aoComprar) {
  const bolso = qual === 'loja' ? 'moedas' : 'estrelas';
  return h('div', { class: 'grade' }, Object.entries(defs).map(([id, d]) => {
    const n = save[qual][id] || 0, cheio = n >= d.max, c = custo(d, n), da = !cheio && save[bolso] >= c;
    return h('button', { class: `item ${da ? 'da' : ''} ${cheio ? 'cheio' : ''}`, 'data-id': id, disabled: !da, onclick: () => aoComprar(id) },
      h('span', { class: 'medalha' }, ic(id)), h('span', { class: 'txt' }, h('strong', {}, d.nome), h('span', {}, d.txt), h('small', {}, d.max === Infinity ? `Nível ${n}, sem limite` : `Nível ${n} de ${d.max}`)),
      h('span', { class: `preco ${moeda}` }, cheio ? 'Máximo' : [ic(moeda === 'ouro' ? 'ouro' : 'estrela'), num(c)]));
  }));
}

function manterRolagem(monta) { // recria a tela sem perder o lugar nem o foco
  const r = document.querySelector('.rolar'), y = r ? r.scrollTop : 0, foco = document.activeElement?.dataset?.id;
  monta();
  const novo = document.querySelector('.rolar'); if (novo) novo.scrollTop = y;
  if (foco) document.querySelector(`[data-id="${foco}"]`)?.focus({ preventScroll: true });
}

export function telaLoja({ save, salvar, som, voltar, jogar }) {
  const monta = () => mostrar(h('section', { class: 'tela lista' },
    h('header', {}, h('button', { class: 'redondo', 'aria-label': 'Voltar', onclick: voltar }, ic('voltar')), h('h2', {}, 'Upgrades'), carteira(save)),
    h('p', { class: 'resumo' }, `${ARMAS[save.arma].nome}: a partida começa com `, h('b', {}, `${dpsInicial(save).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} de dano por segundo`)),
    h('div', { class: 'rolar' }, itens(save, LOJA, 'loja', 'ouro', (id) => { if (comprar(save, 'loja', id)) { som('compra'); salvar(); manterRolagem(monta); } })),
    h('footer', {}, h('button', { class: 'botao jogar', onclick: jogar }, 'Jogar'))));
  monta();
}

export function telaRebirth({ save, salvar, som, voltar, mudou, aba = 'poderes' }) {
  let certeza = false;
  const monta = () => {
    const pode = podeRebirth(save), g = estrelasDoRebirth(save);
    mostrar(h('section', { class: 'tela lista rebirth' },
      h('header', {}, h('button', { class: 'redondo', 'aria-label': 'Voltar', onclick: voltar }, ic('voltar')), h('h2', {}, 'Rebirth'), carteira(save)),
      h('div', { class: 'rolar' },
        h('div', { class: `renascer ${pode ? 'pode' : ''}` },
          h('p', {}, 'Zera moedas e upgrades. Em troca você ganha ', h('b', {}, `+${REBIRTH.bonusDano * 100}% de dano e +${REBIRTH.bonusOuro * 100}% de moedas para sempre`), ', mais estrelas para gastar aqui embaixo.'),
          pode ? h('button', { class: 'botao jogar', onclick: (e) => { if (!certeza) { certeza = true; e.currentTarget.textContent = 'Confirmar: zerar e renascer'; return; } certeza = false; rebirth(save); som('rebirth'); salvar(); monta(); } }, `Renascer e ganhar ${g} ${g === 1 ? 'estrela' : 'estrelas'}`)
            : h('p', { class: 'falta' }, ic('algoz'), `Vença ${CHEFES[REBIRTH.faseMin - 1].nome}, o chefão da fase ${REBIRTH.faseMin}, para liberar.`),
          h('small', {}, `Rebirths feitos: ${save.rebirths}`)),
        h('div', { class: 'abas duas', role: 'tablist' }, [['poderes', 'estrela', 'Poderes'], ['armas', 'dano', 'Armas exclusivas']].map(([id, icone, nome]) => h('button', { role: 'tab', 'data-id': `aba-${id}`, 'aria-selected': String(id === aba), onclick: () => { aba = id; som('toque'); manterRolagem(monta); } }, ic(icone), h('span', {}, nome)))),
        aba === 'armas' ? lojaDeArmas({ save, som, salvar, mudou, refaz: () => manterRolagem(monta) })
          : itens(save, ARVORE, 'arvore', 'estrelas', (id) => { if (comprar(save, 'arvore', id)) { som('compra'); salvar(); manterRolagem(monta); } }))));
  };
  monta();
}
