// O que aparece por cima do jogo enquanto a partida rola.
import { h } from './dom.js';
import { ic } from './icones.js';
import { num } from './formato.js';
import { dadosFase, capangaDe } from '../regras/diretor.js';
import { nivelPerigo } from '../regras/pressao.js';
import { ATOS } from '../conteudo/atos.js';
import { INIMIGOS } from '../conteudo/inimigos/index.js';
import { RITMO } from '../conteudo/ritmo.js';
import { PRECO_FUSAO, MAX_FADAS } from '../conteudo/fadas.js';
import { BENCAOS } from '../conteudo/bencaos/index.js';

export function criarHud({ aoPausar, aoPoder }) {
  const t = {}, el = (k, tag, at, ...f) => (t[k] = h(tag, at, ...f));
  const raiz = h('div', { class: 'hud', hidden: true },
    h('div', { class: 'xp' }, el('xp', 'b'), el('nivel', 'span')),
    h('div', { class: 'topo' },
      h('button', { class: 'redondo', 'aria-label': 'Pausar', onclick: aoPausar }, ic('pausa')),
      h('div', { class: 'meio' }, el('fase', 'span', { class: 'fase' }), el('barra', 'div', { class: 'barra' }, el('prog', 'b')), h('div', { class: 'linha-atos' }, el('atos', 'div', { class: 'atos' }, ATOS.map(() => h('i'))), el('perigo', 'span', { class: 'perigo-nv', title: 'Perigo', hidden: true }, ic('perigo'), el('perigoN', 'em')))),
      h('div', { class: 'placar' }, el('caixaOuro', 'span', { class: 'ouro' }, ic('ouro'), el('ouro', 'em')), h('span', {}, ic('abate'), el('abates', 'em')), h('span', { class: 'dps' }, h('small', {}, 'DPS'), el('dps', 'em')))),
    el('itens', 'div', { class: 'itens' }),
    h('div', { class: 'baixo' },
      h('div', { class: 'vidabox' }, h('div', { class: 'vida' }, el('vidaAtraso', 'i'), el('vida', 'b'), el('vidaTxt', 'span')), el('caixaFadas', 'span', { class: 'fadas' }, ic('sold'), el('fadas', 'em'), h('small', {}, el('fadaNv', 'span'), h('i', {}, el('fusao', 'b'))))),
      el('poder', 'button', { class: 'poder', 'aria-label': 'Usar poder', onpointerdown: (e) => { e.stopPropagation(); aoPoder(); } }, ic('ult'), el('poderTxt', 'span'))),
    el('dor', 'div', { class: 'dor' }), el('faixa', 'div', { class: 'faixa' }), el('dica', 'div', { class: 'dica' }));
  const v = {}; // último valor escrito: só mexe na página quando muda
  const por = (k, txt) => { if (v[k] !== txt) { v[k] = txt; t[k].textContent = txt; } };
  const larg = (k, f) => { f = Math.round(Math.max(0, Math.min(1, f)) * 400) / 4; if (v['l' + k] !== f) { v['l' + k] = f; t[k].style.transform = `scaleX(${f / 100})`; } };
  let ouroVisto = 0;

  return {
    raiz,
    ver(sim) { raiz.hidden = !sim; },
    comecar(s) { ouroVisto = 0; this.itens(s); t.poderTxt.textContent = BENCAOS[s.bencao].poder; this.dica(''); t.faixa.className = 'faixa'; },
    pulsoOuro() { t.caixaOuro.classList.remove('pulo'); void t.caixaOuro.offsetWidth; t.caixaOuro.classList.add('pulo'); },
    dor() { t.dor.classList.remove('on'); void t.dor.offsetWidth; t.dor.classList.add('on'); },
    dica(txt) { t.dica.textContent = txt; t.dica.classList.toggle('on', !!txt); },
    faixa(titulo, sub, tipo = '') { t.faixa.replaceChildren(h('strong', {}, titulo), h('span', {}, sub || '')); t.faixa.className = 'faixa'; void t.faixa.offsetWidth; t.faixa.className = `faixa on ${tipo}`; },
    itens(s) {
      t.itens.replaceChildren(...s.armas.map((w) => h('span', { class: w.evo ? 'evo' : '' }, ic(w.id), h('em', {}, w.nivel))), ...Object.keys(s.livros).map((id) => h('span', { class: 'livro' }, ic(id), h('em', {}, s.livros[id].nivel))));
    },
    atualizar(s, dt) {
      ouroVisto += (s.moedas - ouroVisto) * Math.min(1, dt * 9); if (s.moedas - ouroVisto < 1) ouroVisto = s.moedas;
      por('ouro', num(ouroVisto)); por('abates', num(s.abates)); por('dps', num(s.dps));
      por('nivel', `Nível ${s.nivel}`); larg('xp', s.xp / s.xpPrec);
      const b = s.chefe, c = b ? -1 : capangaDe(s), tipo = b ? 'chefe' : c >= 0 ? 'capanga' : '';
      if (b) { por('fase', b.d.nome); larg('prog', b.hp / b.max); }
      else if (c >= 0) { por('fase', `Capanga: ${INIMIGOS[s.etipo[c]].nome}`); larg('prog', s.ehp[c] / s.emax[c]); }
      else { por('fase', dadosFase(s).ato); larg('prog', s.modo === 'corrida' ? s.ft / RITMO.duracao(s.fase) : 1); }
      if (v.tipo !== tipo) { v.tipo = tipo; t.barra.className = `barra ${tipo}`; }
      const pg = nivelPerigo(s); if (v.pg !== pg) { t.perigo.hidden = !pg; t.perigoN.textContent = pg; t.perigo.style.setProperty('--q', Math.min(1, pg / 30)); if (pg > (v.pg ?? 0)) { t.perigo.classList.remove('sobe'); void t.perigo.offsetWidth; t.perigo.classList.add('sobe'); } v.pg = pg; }
      if (v.ato !== s.ato) { v.ato = s.ato; [...t.atos.children].forEach((p, i) => { p.className = i < s.ato - 1 ? 'foi' : i === s.ato - 1 ? 'agora' : ''; }); }
      larg('vida', s.vida / s.S.vida); larg('vidaAtraso', s.vida / s.S.vida); por('vidaTxt', `${Math.ceil(s.vida)} / ${Math.ceil(s.S.vida)}`);
      const baixa = s.vida < s.S.vida * 0.3; if (v.baixa !== baixa) { v.baixa = baixa; raiz.classList.toggle('perigo', baixa); }
      por('fadas', String(s.soldados)); por('fadaNv', s.fadaNivel ? `Nv ${s.fadaNivel}` : s.soldados < MAX_FADAS ? `de ${MAX_FADAS}` : 'Fusão'); larg('fusao', s.fadaCarga / PRECO_FUSAO(s.fadaNivel));
      const p = Math.round(s.ult * 100); if (v.p !== p) { v.p = p; t.poder.style.setProperty('--p', p + '%'); t.poder.classList.toggle('pronto', p >= 100); }
    },
  };
}
