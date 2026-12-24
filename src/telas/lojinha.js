// A lojinha do meio da masmorra: paga com cristais, que só valem nesta partida.
import { h, mostrar } from './dom.js';
import { ic, foto } from './icones.js';
import { num } from './formato.js';
import { RUNAS } from '../conteudo/runas/index.js';
import { RELIQUIAS } from '../conteudo/reliquias.js';
import { LIVROS } from '../conteudo/livros.js';
import { RARIDADES } from '../conteudo/raridades.js';
import { TRECOS } from '../conteudo/lojinha.js';
import { ARMAS } from '../conteudo/armas/index.js';
import { elementoDaArma, elementoDaRuna } from '../conteudo/elementos.js';
import { leiDoMapa } from '../conteudo/leis.js';
import { nivelDaArma } from '../progresso/arsenal.js';
import { trocarArma } from '../regras/armas.js';
import { dadosFase } from '../regras/diretor.js';
import { fraquezas, saida, selo } from './elemento.js';
import { fotoArma } from './arsenal.js';
import { comprarNaLojinha, trocarPrateleira, curarNaLojinha, precoTroca, precoCura } from '../regras/lojinha.js';

const MOSTRA = {
  unica: (p) => ({ classe: 'unica', selo: 'Joia única', nome: RUNAS[p.id].joia.nome, sub: `Encaixa em ${RUNAS[p.id].nome}`, desc: RUNAS[p.id].joia.desc, img: foto('runa', p.id, 1, 4) }),
  runa: (p) => ({ classe: 'raro', selo: 'Runa', nome: RUNAS[p.id].nome + (p.q > 1 ? ` ×${p.q}` : ''), sub: '', desc: RUNAS[p.id].desc, img: foto('runa', p.id, 0, 2) }),
  reliquia: (p) => ({ classe: 'reliquia', selo: 'Relíquia', nome: RELIQUIAS[p.id].nome, sub: 'Vale até o fim da partida', desc: RELIQUIAS[p.id].desc }),
  livro: (p) => ({ classe: RARIDADES[p.rar].id, selo: `Livro ${RARIDADES[p.rar].nome.toLowerCase()}`, nome: LIVROS[p.id].nome, sub: '', desc: p.linhas[0] }),
  treco: (p) => ({ classe: 'comum', selo: 'Treco', nome: TRECOS[p.id].nome, sub: '', desc: TRECOS[p.id].desc }),
};

// o que vem por aí: contra o que o mapa é fraco, a lei nova, e a chance de trocar de arma antes de entrar
function preparar(s, pega) {
  const novo = s.ato === 1 && s.fase > 1, lei = novo && leiDoMapa(s.fase), minhas = Object.keys(ARMAS).filter((id) => nivelDaArma(s.save, id)), ordem = { forte: 0, '': 1, fraca: 2 };
  minhas.sort((a, b) => ordem[saida(s.fase, elementoDaArma(a))] - ordem[saida(s.fase, elementoDaArma(b))]);
  return h('div', { class: 'preparar' }, h('div', { class: 'mapa-novo' }, h('strong', {}, `${novo ? 'Próximo mapa: ' : ''}${dadosFase(s).nome}`), fraquezas(s.fase), lei ? h('small', {}, h('b', {}, lei.nome), `: ${lei.desc}`) : null),
    minhas.length > 1 ? h('div', { class: 'trocar-arma', role: 'group', 'aria-label': 'Trocar de arma' }, minhas.map((id) => { const e = elementoDaArma(id), k = saida(s.fase, e); return h('button', { class: `${k} ${s.arma === id ? 'usa' : ''}`, 'aria-pressed': String(s.arma === id), 'aria-label': `${ARMAS[id].nome}${k === 'forte' ? ', forte aqui' : k === 'fraca' ? ', fraca aqui' : ''}`, title: ARMAS[id].nome, onclick: () => pega(id) }, fotoArma(id), selo(e)); })) : null);
}

export function telaLojinha({ s, som, aoMudar, aoSair }) {
  const compra = (ok) => { som(ok ? 'compra' : 'portalRuim'); if (ok) { aoMudar(); monta(); } };
  const pega = (id) => { if (s.arma === id) return; trocarArma(s, id); som('carta'); aoMudar(true); monta(); };
  const monta = () => {
    const da = (v) => s.cristais >= v, pt = precoTroca(s), pc = precoCura(s), cheia = s.vida >= s.S.vida, valor = (v) => h('span', { class: 'custa' }, ic('cristal'), num(v));
    mostrar(h('section', { class: 'tela escolha lojinha', 'aria-label': 'Lojinha' },
      h('header', {}, h('h2', {}, 'Lojinha'), h('p', { class: 'bolso' }, ic('cristal'), h('b', {}, num(s.cristais)), ' cristais. Eles só valem nesta partida')), preparar(s, pega),
      h('div', { class: `cartas n${s.loja.itens.length}`, style: `--n:${s.loja.itens.length}` }, s.loja.itens.map((p, i) => {
        const m = MOSTRA[p.tipo](p), pode = !p.vendido && da(p.preco);
        return h('button', { class: `carta ${m.classe} ${p.vendido ? 'vendida' : pode ? '' : 'cara'}`, style: `--i:${i}`, disabled: !pode, onclick: () => compra(comprarNaLojinha(s, i)) },
          h('span', { class: 'selo' }, m.selo, saida(s.fase, elementoDaRuna(p.id)) && (p.tipo === 'runa' || p.tipo === 'unica') ? h('u', { class: `selo-elem ${saida(s.fase, elementoDaRuna(p.id))}` }, selo(elementoDaRuna(p.id))) : null), m.img || h('span', { class: 'medalha' }, ic(p.id)),
          h('span', { class: 'txt' }, h('strong', {}, m.nome), m.sub ? h('small', {}, m.sub) : null, h('span', { class: 'linha' }, m.desc)),
          p.vendido ? h('span', { class: 'custa' }, 'Comprado') : valor(p.preco));
      })),
      h('footer', {},
        h('button', { class: 'botao', disabled: !da(pt), onclick: () => compra(trocarPrateleira(s)) }, ic('troca'), 'Trocar', valor(pt)),
        h('button', { class: 'botao', disabled: s.loja.curou || cheia || !da(pc), onclick: () => compra(curarNaLojinha(s)) }, ic('vida'), s.loja.curou ? 'Curada' : cheia ? 'Vida cheia' : 'Curar metade', s.loja.curou || cheia ? null : valor(pc)),
        h('button', { class: 'botao jogar', autofocus: true, onclick: aoSair }, 'Seguir'))));
  };
  monta();
}
