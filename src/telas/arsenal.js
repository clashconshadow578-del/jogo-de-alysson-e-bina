// Personagens e armas iniciais: escolher, comprar, e a tela de quando cai um pedaço de chefão.
import { h, mostrar } from './dom.js';
import { ic, foto } from './icones.js';
import { num } from './formato.js';
import { cartao, usar, br, pct } from './peca.js';
import { comNome } from './elemento.js';
import { elementoDaArma } from '../conteudo/elementos.js';
import { cartoesMontaria, quantasMontarias } from './montarias.js';
import { MONTARIAS } from '../conteudo/montarias.js';
import { ARMAS, NIVEL, danoDaArma, forcaDaSkill, chanceDaArma } from '../conteudo/armas/index.js';
import { ESTRELAS } from '../conteudo/armas/estrelas.js';
import { TROFEUS } from '../conteudo/armas/trofeus.js';
import { HEROINAS } from '../conteudo/heroinas.js';
import { ATRIBUTO } from '../conteudo/itens/index.js';
import { CHEFES } from '../conteudo/chefes/index.js';
import { INIMIGOS } from '../conteudo/inimigos/index.js';
import { nivelDaArma, escolherArma, custoDaArma, comprarArma, heroinaLivre, escolherHeroina, comprarHeroina, escolherMontaria } from '../progresso/arsenal.js';

const dono = (id) => (CHEFES.find((c) => c.id === id) || INIMIGOS.find((d) => d.id === id)).nome;
export const familia = (id) => (ARMAS[id].de ? 'chefona' : ARMAS[id].preco ? 'estelar' : 'comum');
export const fotoArma = (id) => foto('arma', id, 0, { chefona: 3, estelar: 1, comum: 0 }[familia(id)], 'dano');
const skill = (def, f) => def && h('span', { class: 'mod' }, h('b', {}, def.nome), ` ${typeof def.desc === 'function' ? def.desc(f) : def.desc}`);
export const numeros = (id, nv) => `Dano ×${br(danoDaArma(id, nv))}, cadência ×${br(ARMAS[id].cad)}`;
export const ondeCai = (save, id) => { const k = ARMAS[id].de; return `Cai ${k === 'escorpiao' ? 'do Escorpião Rei, que aparece de surpresa do mapa 2 em diante' : `do chefão ${dono(k)}`}. Chance agora: ${br(chanceDaArma(save.azar[id]) * 100, 1)}%`; };
const ESTRELA = (n) => h('span', { class: 'preco estrelas' }, ic('estrela'), num(n));

// uma arma na lista de escolher
function cartaoArma(save, id, pegar) {
  const w = ARMAS[id], nv = nivelDaArma(save, id), usa = save.arma === id;
  if (!nv) return cartao({ id, classe: 'arma ' + familia(id), trava: true, medalha: w.de ? h('span', { class: 'medalha' }, ic('segredo')) : fotoArma(id), titulo: w.de ? '???' : w.nome, textos: [h('span', {}, w.de ? ondeCai(save, id) : 'À venda na loja de estrelas, no Rebirth')] });
  return cartao({ id, classe: 'arma ' + familia(id), usa, medalha: fotoArma(id), titulo: w.nome + (nv > 1 ? ` nv. ${nv}` : ''), textos: [h('span', {}, w.desc), skill(w.skill, forcaDaSkill(nv)), h('small', {}, comNome(elementoDaArma(id)), numeros(id, nv))], estado: usar(usa), clique: usa ? null : () => pegar(id) });
}

const SINAL = (v) => (v < 0 ? '−' : '+');
export function vantagens(d) {
  const l = Object.entries(d.bonus || {}).map(([k, v]) => `${ATRIBUTO[k][0]} ${SINAL(v)}${ATRIBUTO[k][1] ? pct(Math.abs(v)) : br(Math.abs(v), 1)}`);
  if (d.vel) l.push(`Anda ${pct(Math.abs(d.vel - 1))} mais ${d.vel > 1 ? 'rápido' : 'devagar'}`); if (d.larg) l.push(d.larg < 0 ? 'corpo pequeno, mais fácil de desviar' : 'corpo largo'); return l.join(', ');
}
function cartaoHeroina(save, id, pegar, comprar) {
  const d = HEROINAS[id], livre = heroinaLivre(save, id), usa = save.heroina === id, custa = d.libera?.estrelas, da = !livre && custa && save.estrelas >= custa;
  return cartao({ id, classe: 'heroina', usa, da, trava: !livre && !da, medalha: foto('heroina', id, 0, usa ? 2 : 0, 'cabeca'), titulo: d.nome, textos: [h('small', {}, d.titulo), h('span', {}, d.historia), skill(d.skill), d.bonus || d.vel ? h('span', { class: 'numeros' }, vantagens(d)) : null, !livre && !custa ? h('small', { class: 'como' }, `Vença o mapa ${d.libera.mapa} para liberar`) : null],
    estado: livre ? usar(usa) : custa ? ESTRELA(custa) : h('span', { class: 'estado' }, ic('cadeado')), clique: usa || (!livre && !da) ? null : () => (livre ? pegar(id) : comprar(id)) });
}

const refazendo = (monta) => (foco) => { const y = document.querySelector('.rolar')?.scrollTop || 0; monta(); const r = document.querySelector('.rolar'); if (foco) document.querySelector(`[data-id="${foco}"]`)?.focus({ preventScroll: true }); if (r) r.scrollTop = y; };
const abas = (lista, atual, muda) => h('div', { class: `abas ${lista.length === 3 ? 'tres' : 'duas'}`, role: 'tablist' }, lista.map(([id, icone, nome]) => h('button', { role: 'tab', 'data-id': `aba-${id}`, 'aria-selected': String(id === atual), onclick: () => muda(id) }, ic(icone), h('span', {}, nome))));

// Escolher personagem, arma e montaria, com ela ao vivo em cima
export function telaVestiario({ save, salvar, som, voltar, mudou, aba = 'heroinas' }) {
  const refazTela = () => {
    const quem = aba === 'heroinas', monta = aba === 'montarias', tem = monta ? quantasMontarias(save) : quem ? Object.keys(HEROINAS).filter((id) => heroinaLivre(save, id)).length : Object.keys(ARMAS).filter((id) => nivelDaArma(save, id)).length;
    const ordem = Object.keys(ARMAS).sort((a, b) => !!nivelDaArma(save, b) - !!nivelDaArma(save, a)); // as que você tem vêm primeiro
    mostrar(h('section', { class: 'tela menu armario vestiario' },
      h('header', {}, h('button', { class: 'redondo', 'aria-label': 'Voltar', onclick: voltar }, ic('voltar')), h('h2', {}, { heroinas: 'Personagens', armas: 'Armas', montarias: 'Montarias' }[aba]), h('span', { class: 'conta' }, quem && save.estrelas ? [ic('estrela'), num(save.estrelas)] : `${tem} de ${Object.keys({ heroinas: HEROINAS, armas: ARMAS, montarias: MONTARIAS }[aba]).length}`)),
      h('div', { class: 'painel' }, abas([['heroinas', 'cabeca', 'Personagem'], ['armas', 'dano', 'Arma'], ['montarias', 'montaria', 'Montaria']], aba, (id) => { aba = id; som('toque'); refazTela(); document.querySelector(`[data-id="aba-${id}"]`)?.focus({ preventScroll: true }); }),
        h('div', { class: 'rolar', role: 'tabpanel' }, monta ? cartoesMontaria(save, pegaMontaria) : quem ? Object.keys(HEROINAS).map((id) => cartaoHeroina(save, id, pegaHeroina, compraHeroina)) : ordem.map((id) => cartaoArma(save, id, pegaArma))))));
  };
  const refaz = refazendo(refazTela), fim = (id, s) => { som(s); salvar(); mudou(); refaz(id); };
  const pegaHeroina = (id) => { if (escolherHeroina(save, id)) fim(id, 'carta'); }, pegaArma = (id) => { if (escolherArma(save, id)) fim(id, 'carta'); }, pegaMontaria = (id) => { if (escolherMontaria(save, id)) fim(id, 'monta'); };
  const compraHeroina = (id) => { if (comprarHeroina(save, id)) { escolherHeroina(save, id); fim(id, 'rebirth'); } };
  refazTela();
}

// A prateleira de armas exclusivas da tela Rebirth. Comprar de novo sobe o nível
export function lojaDeArmas({ save, som, salvar, mudou, refaz }) {
  const fim = (id, s) => { som(s); salvar(); mudou(); refaz(id); };
  return [h('p', { class: 'nota' }, 'Armas para começar a partida, que só existem aqui. São suas para sempre. Comprar de novo sobe o nível: ', h('b', {}, `+${pct(NIVEL.dano)} de dano e +${pct(NIVEL.skill)} na skill`), '.'),
    h('div', { class: 'grade' }, Object.keys(ESTRELAS).map((id) => {
      const w = ARMAS[id], nv = nivelDaArma(save, id), c = custoDaArma(save, id), da = c !== null && save.estrelas >= c, usa = save.arma === id;
      return h('div', { class: `item peca arma estelar vitrine ${usa ? 'usa' : ''} ${da ? 'da' : ''}` }, fotoArma(id),
        h('span', { class: 'txt' }, h('strong', {}, w.nome), h('span', {}, w.desc), skill(w.skill, forcaDaSkill(Math.max(1, nv))), h('small', {}, comNome(elementoDaArma(id)), `${numeros(id, Math.max(1, nv))}${nv ? `. Nível ${nv} de ${NIVEL.max}` : ''}`)),
        h('span', { class: 'botoes' }, h('button', { class: 'botao mini', 'data-id': id, disabled: !da, 'aria-label': c === null ? 'Nível máximo' : `${nv ? 'Subir nível de' : 'Comprar'} ${w.nome} por ${c} estrelas`, onclick: () => { if (comprarArma(save, id)) { if (!nv) escolherArma(save, id); fim(id, 'compra'); } } }, c === null ? 'Máximo' : [ic('estrela'), num(c)]),
          nv ? h('button', { class: `botao mini ${usa ? 'fraco' : ''}`, disabled: usa, onclick: () => { escolherArma(save, id); fim(id, 'carta'); } }, usa ? 'Usando' : 'Usar') : null));
    }))];
}

// Um chefão deixou um pedaço. res = resposta de receberArma: nova ou repetida
export function telaArmaCaiu({ id, res, usando, aoUsar, aoSeguir }) {
  const w = ARMAS[id], nova = res.tipo === 'nova';
  mostrar(h('section', { class: 'tela escolha caiu descoberta', 'aria-label': 'Arma de chefão' },
    h('header', {}, h('h2', {}, nova ? 'Arma de chefão!' : 'A arma subiu de nível!'), h('p', {}, nova ? `${dono(w.de)} deixou um pedaço para trás. É seu para sempre, até depois do rebirth` : `Agora é nível ${res.nivel}: +${pct(NIVEL.dano)} de dano e +${pct(NIVEL.skill)} na skill`)),
    h('div', { class: 'cartas', style: '--n:1' }, h('div', { class: 'carta grande secreta', style: '--i:0' }, h('span', { class: 'selo' }, nova ? 'Raríssima' : `Nível ${res.nivel}`), fotoArma(id),
      h('span', { class: 'txt' }, h('strong', {}, w.nome), h('small', {}, w.desc), h('span', { class: 'linha' }, comNome(elementoDaArma(id)), numeros(id, res.nivel)), skill(w.skill, forcaDaSkill(res.nivel))))),
    h('footer', {}, usando ? h('button', { class: 'botao jogar', autofocus: true, onclick: aoSeguir }, 'Continuar') : [h('button', { class: 'botao jogar', autofocus: true, onclick: aoUsar }, 'Usar agora'), h('button', { class: 'botao', onclick: aoSeguir }, 'Guardar')])));
}
export const TROFEUS_IDS = Object.keys(TROFEUS);
