// O que aparece por cima do jogo enquanto a partida rola.
import { h } from './dom.js';
import { ic } from './icones.js';
import { num } from './formato.js';
import { criarPainel } from './portao.js';
import { criarPalco } from './palco.js';
import { criarPortais } from './portais.js';
import { dadosFase, capangaDe, metrosAteChefe } from '../regras/diretor.js';
import { alerta } from '../regras/tarefas.js';
import { TRECHOS } from '../conteudo/tarefas.js';
import { nivelPerigo } from '../regras/pressao.js';
import { mataria } from '../regras/trombada.js';
import { ATOS } from '../conteudo/atos.js';
import { INIMIGOS } from '../conteudo/inimigos/index.js';
import { RITMO } from '../conteudo/ritmo.js';
import { JOIAS } from '../conteudo/joias.js';
import { BENCAOS } from '../conteudo/bencaos/index.js';

export function criarHud({ aoPausar, aoPoder, aoFaixa, aoTrocar, aoApressar }) {
  const t = {}, el = (k, tag, at, ...f) => (t[k] = h(tag, at, ...f));
  const painel = criarPainel({ aoFaixa, aoTrocar, aoApressar });
  const palco = criarPalco(), portais = criarPortais();
  const raiz = h('div', { class: 'hud', hidden: true }, palco.raiz,
    h('div', { class: 'xp' }, el('xp', 'b'), el('nivel', 'span')),
    h('div', { class: 'topo' },
      h('button', { class: 'redondo', 'aria-label': 'Pausar', onclick: aoPausar }, ic('pausa')),
      h('div', { class: 'meio' }, el('fase', 'span', { class: 'fase' }), el('barra', 'div', { class: 'barra' }, el('prog', 'b'), el('vidaChefe', 'em'), h('span', { class: 'marcas' }, Array.from({ length: TRECHOS - 1 }, (_, i) => h('i', { style: `left:${(i + 1) / TRECHOS * 100}%` })))), h('div', { class: 'linha-atos' }, el('atos', 'div', { class: 'atos' }, ATOS.map(() => h('i'))), el('metros', 'span', { class: 'metros' }), el('fuga', 'span', { class: 'fuga', title: 'Vida a mais do chefão por causa de quem fugiu', hidden: true }, ic('fuga'), el('fugaN', 'em')), el('perigo', 'span', { class: 'perigo-nv', title: 'Perigo', hidden: true }, ic('perigo'), el('perigoN', 'em'))),
        el('tarefa', 'div', { class: 'tarefa' }, el('tIcone', 'span', { class: 'ti' }), el('tTxt', 'span', { class: 'tt' }), el('tConta', 'em'), h('div', { class: 'tb' }, el('tBarra', 'b')))),
      h('div', { class: 'placar' }, el('caixaOuro', 'span', { class: 'ouro' }, ic('ouro'), el('ouro', 'em')), h('span', { class: 'cristais' }, ic('cristal'), el('cristais', 'em')), h('span', { class: 'mortos' }, ic('abate'), el('abates', 'em')), h('span', { class: 'dps' }, h('small', {}, 'DPS'), el('dps', 'em')))),
    el('itens', 'div', { class: 'itens' }), painel.raiz, portais.raiz,
    h('div', { class: 'baixo' },
      h('div', { class: 'vidabox' },
        h('div', { class: 'joias' }, Object.entries(JOIAS).map(([id, j]) => h('span', { title: j.nome, style: `--c:${j.cor}` }, ic('joia'), el('j_' + id, 'em')))),
        h('div', { class: 'vida' }, el('vidaAtraso', 'i'), el('vida', 'b'), el('vidaTxt', 'span'))),
      el('poder', 'button', { class: 'poder', 'aria-label': 'Usar poder', onpointerdown: (e) => { e.stopPropagation(); aoPoder(); } }, ic('ult'), el('poderTxt', 'span'))),
    el('dor', 'div', { class: 'dor' }), el('faixa', 'div', { class: 'faixa' }), el('dica', 'div', { class: 'dica' }));
  const v = {}; // último valor escrito: só mexe na página quando muda
  const por = (k, txt) => { if (v[k] !== txt) { v[k] = txt; t[k].textContent = txt; } };
  const larg = (k, f) => { f = Math.round(Math.max(0, Math.min(1, f)) * 400) / 4; if (v['l' + k] !== f) { v['l' + k] = f; t[k].style.transform = `scaleX(${f / 100})`; } };
  const pula = (e) => { e.classList.remove('pulo'); void e.offsetWidth; e.classList.add('pulo'); };
  let ouroVisto = 0;

  return {
    raiz, palco,
    ver(sim) { raiz.hidden = !sim; },
    comecar(s) { ouroVisto = 0; this.itens(s); t.poderTxt.textContent = BENCAOS[s.bencao].poder; this.dica(''); t.faixa.className = 'faixa'; painel.fechar(); portais.fechar(); palco.limpar(); },
    pulsoOuro() { pula(t.caixaOuro); },
    pulsoJoia(id) { pula(t['j_' + id].parentElement); },
    dor() { t.dor.classList.remove('on'); void t.dor.offsetWidth; t.dor.classList.add('on'); },
    dica(txt) { t.dica.textContent = txt; t.dica.classList.toggle('on', !!txt); },
    faixa(titulo, sub, tipo = '') { t.faixa.replaceChildren(h('strong', {}, titulo), h('span', {}, sub || '')); t.faixa.className = 'faixa'; void t.faixa.offsetWidth; t.faixa.className = `faixa on ${tipo}`; },
    itens(s) { // as runas da arma, as mais repetidas primeiro
      const l = [...s.lista].sort((a, b) => b.n - a.n || a.idx - b.idx);
      t.itens.className = `itens ${l.length > 12 ? 'muitos' : ''}`;
      t.itens.replaceChildren(...l.map((r) => h('span', { class: r.joia ? 'unica' : '', title: r.def.nome }, ic(r.id), r.n > 1 ? h('em', {}, r.n) : null)));
    },
    atualizar(s, dt) {
      ouroVisto += (s.moedas - ouroVisto) * Math.min(1, dt * 9); if (s.moedas - ouroVisto < 1) ouroVisto = s.moedas;
      por('ouro', num(ouroVisto)); por('cristais', num(s.cristais)); por('abates', num(s.abates)); por('dps', num(s.dps));
      por('nivel', `Nível ${s.nivel}`); larg('xp', s.xp / s.xpPrec);
      const b = s.chefe, c = b ? -1 : capangaDe(s), tipo = b ? 'chefe' : c >= 0 ? 'capanga' : '';
      if (b) { por('fase', b.d.nome); larg('prog', b.hp / b.max); por('vidaChefe', num(Math.ceil(b.hp))); const mata = mataria(s, b.hp); if (v.mata !== mata) { v.mata = mata; t.barra.classList.toggle('mata', mata); } }
      else if (c >= 0) { por('fase', `Capanga: ${INIMIGOS[s.etipo[c]].nome}`); larg('prog', s.ehp[c] / s.emax[c]); }
      else { por('fase', dadosFase(s).ato); larg('prog', s.modo === 'corrida' || s.modo === 'runas' ? s.ft / RITMO.duracao(s.fase) : 1); }
      if (v.tipo !== tipo) { v.tipo = tipo; v.fraco = v.mata = false; if (!b) por('vidaChefe', ''); t.barra.className = `barra ${tipo}`; raiz.classList.toggle('no-chefe', tipo === 'chefe'); }
      const m = s.tarefa; if (v.tarefa !== m || v.tFeito !== m.feito) { v.tarefa = m; v.tFeito = m.feito; t.tIcone.replaceChildren(ic(m.feito ? 'trofeu' : m.def.icone)); t.tarefa.style.setProperty('--c', m.def.cor); t.tarefa.classList.toggle('feita', m.feito); por('tTxt', m.feito ? 'Tarefa cumprida! O caminho está livre' : m.def.pede(m)); if (m.feito) pula(t.tarefa); }
      por('tConta', m.feito ? '' : m.def.tempo ? `${Math.ceil(m.meta - m.n)} s` : `${num(Math.min(m.meta, m.n))}/${num(m.meta)}`); larg('tBarra', m.n / m.meta); const tr = s.tranca > 0; if (v.tr !== tr) { v.tr = tr; t.tarefa.classList.toggle('trancada', tr); t.barra.classList.toggle('trancada', tr); }
      const km = Math.ceil(metrosAteChefe(s) / 10) * 10; por('metros', b || s.modo === 'vitoria' ? '' : km >= 1000 ? `${(km / 1000).toFixed(1).replace('.', ',')} km` : `${km} m`);
      const al = Math.round(alerta(s) * 100); if (v.al !== al) { v.al = al; t.fuga.hidden = !al; t.fugaN.textContent = `+${al}%`; }
      const pg = nivelPerigo(s); if (v.pg !== pg) { t.perigo.hidden = !pg; t.perigoN.textContent = pg; t.perigo.style.setProperty('--q', Math.min(1, pg / 30)); if (pg > (v.pg ?? 0)) { t.perigo.classList.remove('sobe'); void t.perigo.offsetWidth; t.perigo.classList.add('sobe'); } v.pg = pg; }
      if (v.ato !== s.ato) { v.ato = s.ato; [...t.atos.children].forEach((p, i) => { p.className = i < s.ato - 1 ? 'foi' : i === s.ato - 1 ? 'agora' : ''; }); }
      larg('vida', s.vida / s.S.vida); larg('vidaAtraso', s.vida / s.S.vida); por('vidaTxt', `${num(Math.ceil(s.vida))} / ${num(Math.ceil(s.S.vida))}`);
      const baixa = s.vida < s.S.vida * 0.3; if (v.baixa !== baixa) { v.baixa = baixa; raiz.classList.toggle('perigo', baixa); }
      for (const id in JOIAS) por('j_' + id, String(s.joias[id]?.q || 0));
      if (v.portao !== !!s.escolha) { v.portao = !!s.escolha; raiz.classList.toggle('no-portao', v.portao); }
      painel.atualizar(s); palco.atualizar(s); const po = portais.atualizar(s); if (v.po !== po) { v.po = po; raiz.classList.toggle('no-portais', po); } const fraco = !!b && b.exposto > 0; if (v.fraco !== fraco) { v.fraco = fraco; t.barra.classList.toggle('fraco', fraco); }
      const p = Math.round(s.ult * 100); if (v.p !== p) { v.p = p; t.poder.style.setProperty('--p', p + '%'); t.poder.classList.toggle('pronto', p >= 100); }
    },
  };
}
