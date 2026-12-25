// O que aparece por cima do jogo enquanto a partida rola. Regra da casa: na luta a tela mostra só o que muda a próxima jogada
// (vida, tarefa, caminho, dinheiro e poder). Número de consulta mora na pausa; joia e runa nova aparecem por uns segundos e somem.
import { h } from './dom.js';
import { ic } from './icones.js';
import { num } from './formato.js';
import { criarPainel } from './portao.js';
import { criarPalco } from './palco.js';
import { portalNaMira } from './portais.js';
import { dadosFase, capangaDe } from '../regras/diretor.js';
import { TRECHOS } from '../conteudo/tarefas.js';
import { mataria } from '../regras/trombada.js';
import { ATOS } from '../conteudo/atos.js';
import { INIMIGOS } from '../conteudo/inimigos/index.js';
import { RITMO } from '../conteudo/ritmo.js';
import { JOIAS } from '../conteudo/joias.js';
import { BENCAOS } from '../conteudo/bencaos/index.js';

export function criarHud({ aoPausar, aoPoder, aoFaixa, aoTrocar, aoApressar }) {
  const t = {}, el = (k, tag, at, ...f) => (t[k] = h(tag, at, ...f));
  const painel = criarPainel({ aoFaixa, aoTrocar, aoApressar });
  const palco = criarPalco();
  const raiz = h('div', { class: 'hud', hidden: true }, palco.raiz,
    h('div', { class: 'xp' }, el('xp', 'b'), el('nivel', 'span')),
    h('div', { class: 'topo' },
      h('button', { class: 'redondo', 'aria-label': 'Pausar', onclick: aoPausar }, ic('pausa')),
      h('div', { class: 'meio' }, el('fase', 'span', { class: 'fase' }), el('barra', 'div', { class: 'barra' }, el('prog', 'b'), el('vidaChefe', 'em'), h('span', { class: 'marcas' }, Array.from({ length: TRECHOS - 1 }, (_, i) => h('i', { style: `left:${(i + 1) / TRECHOS * 100}%` })))), el('atos', 'div', { class: 'atos' }, ATOS.map(() => h('i'))),
        el('tarefa', 'div', { class: 'tarefa' }, el('tIcone', 'span', { class: 'ti' }), el('tTxt', 'span', { class: 'tt' }), el('tConta', 'em'), h('div', { class: 'tb' }, el('tBarra', 'b')))),
      h('div', { class: 'placar' }, el('caixaOuro', 'span', { class: 'ouro' }, ic('ouro'), el('ouro', 'em')), h('span', { class: 'cristais' }, ic('cristal'), el('cristais', 'em')))),
    el('itens', 'div', { class: 'itens' }), painel.raiz,
    h('div', { class: 'baixo' },
      h('div', { class: 'vidabox' },
        el('joias', 'div', { class: 'joias' }, Object.entries(JOIAS).map(([id, j]) => h('span', { title: j.nome, style: `--c:${j.cor}` }, ic('joia'), el('j_' + id, 'em')))),
        h('div', { class: 'vida' }, el('vidaAtraso', 'i'), el('vida', 'b'), el('vidaTxt', 'span'))),
      el('poder', 'button', { class: 'poder', 'aria-label': 'Usar poder', onpointerdown: (e) => { e.stopPropagation(); aoPoder(); } }, ic('ult'), el('poderTxt', 'span'))),
    el('dor', 'div', { class: 'dor' }), el('faixa', 'div', { class: 'faixa' }), el('dica', 'div', { class: 'dica' }));
  const v = {}; // último valor escrito: só mexe na página quando muda
  const por = (k, txt) => { if (v[k] !== txt) { v[k] = txt; t[k].textContent = txt; } };
  const larg = (k, f) => { f = Math.round(Math.max(0, Math.min(1, f)) * 400) / 4; if (v['l' + k] !== f) { v['l' + k] = f; t[k].style.transform = `scaleX(${f / 100})`; } };
  const pula = (e) => { e.classList.remove('pulo'); void e.offsetWidth; e.classList.add('pulo'); };
  const acende = (k, seg) => { t[k].classList.add('on'); clearTimeout(v['t' + k]); v['t' + k] = setTimeout(() => t[k].classList.remove('on'), seg * 1000); }; // mostra e some sozinho
  let ouroVisto = 0, feitaHa = 9;

  return {
    raiz, palco,
    ver(sim) { raiz.hidden = !sim; },
    comecar(s) { ouroVisto = 0; this.itens(s); t.poderTxt.textContent = BENCAOS[s.bencao].poder; this.dica(''); t.faixa.className = 'faixa'; painel.fechar(); palco.limpar(); },
    pulsoOuro() { pula(t.caixaOuro); },
    pulsoJoia(id) { pula(t['j_' + id].parentElement); acende('joias', 2.5); },
    dor() { t.dor.classList.remove('on'); void t.dor.offsetWidth; t.dor.classList.add('on'); },
    dica(txt) { t.dica.textContent = txt; t.dica.classList.toggle('on', !!txt); },
    faixa(titulo, sub, tipo = '') { t.faixa.replaceChildren(h('strong', {}, titulo), h('span', {}, sub || '')); t.faixa.className = 'faixa'; void t.faixa.offsetWidth; t.faixa.className = `faixa on ${tipo}`; },
    itens(s) { // as runas da arma, as mais repetidas primeiro
      const l = [...s.lista].sort((a, b) => b.n - a.n || a.idx - b.idx);
      t.itens.className = `itens ${l.length > 12 ? 'muitos' : ''}`;
      acende('itens', 5); t.itens.replaceChildren(...l.map((r) => h('span', { class: r.joia ? 'unica' : '', title: r.def.nome }, ic(r.id), r.n > 1 ? h('em', {}, r.n) : null)));
    },
    atualizar(s, dt) {
      ouroVisto += (s.moedas - ouroVisto) * Math.min(1, dt * 9); if (s.moedas - ouroVisto < 1) ouroVisto = s.moedas;
      por('ouro', num(ouroVisto)); por('cristais', num(s.cristais));
      por('nivel', `Nível ${s.nivel}`); larg('xp', s.xp / s.xpPrec);
      const b = s.chefe, c = b ? -1 : capangaDe(s), dois = b ? b.forma === 2 : c >= 0 && s.cap?.fase > 1, tipo = b ? 'chefe' : c >= 0 ? 'capanga' : '';
      if (b) { por('fase', b.nome); larg('prog', b.hp / b.max); por('vidaChefe', num(Math.ceil(b.hp))); const mata = mataria(s, b.hp); if (v.mata !== mata) { v.mata = mata; t.barra.classList.toggle('mata', mata); } }
      else if (c >= 0) { por('fase', `${dois ? 'Capanga furioso' : 'Capanga'}: ${INIMIGOS[s.etipo[c]].nome}`); larg('prog', s.ehp[c] / s.emax[c]); }
      else { por('fase', dadosFase(s).ato); larg('prog', s.modo === 'corrida' || s.modo === 'runas' ? s.ft / RITMO.duracao(s.fase) : 1); }
      if (v.dois !== dois) { v.dois = dois; v.tipo = null; }
      if (v.tipo !== tipo) { v.tipo = tipo; v.fraco = v.mata = false; if (!b) por('vidaChefe', ''); t.barra.className = `barra ${tipo} ${dois ? 'dois' : ''}`; raiz.classList.toggle('no-chefe', tipo === 'chefe'); }
      const m = s.tarefa, dom = portalNaMira(s); // uma linha só: a tarefa, ou o que faz o portal da frente
      if (v.tarefa !== m || v.tFeito !== m.feito || v.dom !== dom) {
        if (m.feito && !v.tFeito) { feitaHa = 0; pula(t.tarefa); } else if (!dom && v.tarefa !== m) pula(t.tarefa);
        v.tarefa = m; v.tFeito = m.feito; v.dom = dom; t.tIcone.replaceChildren(ic(dom ? dom.icone : m.feito ? 'trofeu' : m.def.icone)); t.tarefa.style.setProperty('--c', dom ? dom.cor : m.def.cor);
        t.tarefa.classList.toggle('feita', m.feito && !dom); t.tarefa.classList.toggle('dom', !!dom); por('tTxt', dom ? dom.curta : m.feito ? 'Caminho livre' : m.def.pede(m));
      }
      feitaHa += dt; const quieta = m.feito && !dom && feitaHa > 2; if (v.quieta !== quieta) { v.quieta = quieta; t.tarefa.classList.toggle('quieta', quieta); } // cumprida: comemora e sai da frente
      por('tConta', dom || m.feito ? '' : m.def.tempo ? `${Math.ceil(m.meta - m.n)} s` : `${num(Math.min(m.meta, m.n))}/${num(m.meta)}`); larg('tBarra', m.n / m.meta); const tr = s.tranca > 0; if (v.tr !== tr) { v.tr = tr; t.tarefa.classList.toggle('trancada', tr); t.barra.classList.toggle('trancada', tr); if (tr) pula(t.tarefa); }
      if (v.ato !== s.ato) { v.ato = s.ato; [...t.atos.children].forEach((p, i) => { p.className = i < s.ato - 1 ? 'foi' : i === s.ato - 1 ? 'agora' : ''; }); }
      larg('vida', s.vida / s.S.vida); larg('vidaAtraso', s.vida / s.S.vida); por('vidaTxt', `${num(Math.ceil(s.vida))} / ${num(Math.ceil(s.S.vida))}`);
      const baixa = s.vida < s.S.vida * 0.3; if (v.baixa !== baixa) { v.baixa = baixa; raiz.classList.toggle('perigo', baixa); }
      for (const id in JOIAS) por('j_' + id, String(s.joias[id]?.q || 0));
      if (v.portao !== !!s.escolha) { v.portao = !!s.escolha; raiz.classList.toggle('no-portao', v.portao); }
      painel.atualizar(s); palco.atualizar(s); const fraco = !!b && b.exposto > 0; if (v.fraco !== fraco) { v.fraco = fraco; t.barra.classList.toggle('fraco', fraco); }
      const p = Math.round(s.ult * 100); if (v.p !== p) { v.p = p; t.poder.style.setProperty('--p', p + '%'); t.poder.classList.toggle('pronto', p >= 100); }
    },
  };
}
