// A tela da árvore de habilidades: arrastar, zoom, tocar num nó, aprender, devolver. O desenho fica em arvore_desenho.js
import { h, mostrar } from './dom.js';
import { ic } from './icones.js';
import { NOS, RAMOS, TOTAL, ATRIBUTOS, COROA_PEDE, descreve, escreve, somarArvore, pontosPorRamo, especialidade } from '../conteudo/arvore/index.js';
import { aprender, aprenderCaminho, caminho, impede, podeDevolver, devolver, redistribuir, pontosLivres, gastos, andamentoDoSaber } from '../progresso/arvore.js';
import { Pintor } from './arvore_desenho.js';

const TIPO = { folha: 'Folha', poder: 'Poder', chave: 'Fruto Proibido', coroa: 'Coroa', broto: 'Sem fim', coracao: 'Raiz' };
const ponto = (n) => `${n} ${n === 1 ? 'ponto' : 'pontos'}`;

export function telaArvore({ save, salvar, som, voltar }) {
  const tela = h('canvas', { class: 'copa', tabindex: '0', role: 'application', 'aria-label': `Árvore de habilidades com ${TOTAL} nós. Setas andam de nó em nó, Enter aprende, mais e menos mudam o zoom` });
  const topo = h('div', { class: 'topo-arvore' }), chips = h('div', { class: 'ramos', role: 'group', 'aria-label': 'Ir para um galho' }), carta = h('div', { class: 'carta-no', 'aria-live': 'polite' });
  mostrar(h('section', { class: 'tela arvore' }, tela, topo, chips, h('div', { class: 'zoom' }, h('button', { class: 'redondo', 'aria-label': 'Chegar perto', onclick: () => zoom(1.45) }, '+'), h('button', { class: 'redondo', 'aria-label': 'Ver de longe', onclick: () => zoom(1 / 1.45) }, '−'), h('button', { class: 'redondo', 'aria-label': 'Ver a árvore inteira', onclick: () => voa(0, -430 - (p.w > p.h ? 0 : 42 / inteira()), inteira()) }, ic('tam'))), carta));
  const p = new Pintor(tela); let foco = null, rota = null, quadro = 0, antes = performance.now(), alvo = null, certeza = false, resumo = false; p.medir();
  const cabe = () => { const deitada = p.w > p.h; return deitada ? { dx: -Math.min(170, p.w * 0.2), dy: 24 } : { dx: 0, dy: -Math.min(70, p.h * 0.08) }; }; // o cartão cobre um pedaço: o centro da vista foge dele
  const inteira = () => Math.min((p.w - (p.w > p.h ? 340 : 0)) / 4100, (p.h - (p.w > p.h ? 90 : 330)) / 3300), Z = () => [inteira() * 0.8, 1.7];
  const voa = (x, y, z) => { const c = cabe(); alvo = { x: x - c.dx / z, y: y - c.dy / z, z }; };
  const zoom = (k, cx = p.w / 2, cy = p.h / 2) => { alvo = null; const [a, b] = p.mundo(cx, cy), [lo, hi] = Z(); p.cam.z = Math.max(lo, Math.min(hi, p.cam.z * k)); p.cam.x = a - (cx - p.w / 2) / p.cam.z; p.cam.y = b - (cy - p.h / 2) / p.cam.z; };

  const monta = () => {
    const livres = pontosLivres(save), q = pontosPorRamo(save.talentos), a = andamentoDoSaber(save.saber), esp = especialidade(save.talentos); p.livres = livres; p.pontos = q; p.atualiza(save.talentos);
    topo.replaceChildren(h('button', { class: 'redondo', 'aria-label': 'Voltar', onclick: sai }, ic('voltar')),
      h('div', {}, h('h2', {}, esp ? RAMOS[esp].nome : 'Habilidades'), h('small', {}, esp ? RAMOS[esp].lema : 'Cada ato vencido rende sabedoria')),
      h('div', { class: `saber ${livres ? 'tem' : ''}` }, h('b', {}, ponto(livres)), h('div', { class: 'tira', role: 'progressbar', 'aria-label': 'Sabedoria até o próximo ponto', 'aria-valuenow': a.tem, 'aria-valuemax': a.pede }, h('i', { style: `width:${a.tem / a.pede * 100}%` })), h('small', {}, `Próximo: ${a.tem} de ${a.pede}`)));
    chips.replaceChildren(...Object.values(RAMOS).map((r) => h('button', { style: `--c:${r.cor[0]}`, class: r.id === esp ? 'manda' : '', 'aria-label': `${r.nome}, ${ponto(q[r.id])}`, title: r.nome, onclick: () => { som('toque'); const n = NOS[`${r.id}.1.a`]; voa(n.x * 1.25, n.y * 1.25, Math.max(inteira() * 1.4, Math.min(p.w, p.h) / 1500)); } }, ic(r.icone), h('b', {}, String(q[r.id])))));
    cartao(livres);
  };
  const poe = (...l) => carta.replaceChildren(...l.filter(Boolean));
  const cartao = (livres) => {
    if (resumo) return poe(...bonus());
    const n = foco && NOS[foco], tem = foco === 'coracao' || !!save.talentos[foco];
    if (!n) return poe(h('strong', {}, livres ? `Você tem ${ponto(livres)} para gastar` : 'Uma árvore, seis jeitos de jogar'), h('p', {}, livres ? 'Toque num nó aceso para aprender. Tocar num nó distante mostra o caminho até ele.' : 'Vença atos para ganhar pontos. Arraste para passear e toque num nó para ver o que ele faz.'), pe());
    const [a] = n.ramo ? RAMOS[n.ramo].cor : ['#ff7ab8'], por = tem && n.max === 1 ? '' : impede(save, foco), falta = rota?.length || 0, nivel = save.talentos[foco] || 0;
    const junto = !tem && por === 'Falta caminho até aqui' && falta > 1 && n.tipo !== 'coroa';
    poe(h('small', { class: 'tipo', style: `--c:${a}` }, `${TIPO[n.tipo]}${n.ramo ? `, ${RAMOS[n.ramo].nome}` : ''}`), h('strong', {}, n.tipo === 'folha' ? descreve(n) : n.nome, nivel > 1 ? ` nv. ${nivel}` : ''),
      n.tipo === 'folha' ? null : h('p', {}, n.tipo === 'broto' ? `${escreve(Object.keys(n.da)[0], Object.values(n.da)[0])} a cada ponto, multiplicando. Não tem limite` : descreve(n)), n.tipo === 'coroa' && !tem ? h('p', { class: 'aviso' }, `Só cabe uma coroa na árvore inteira. Pede ${COROA_PEDE} pontos neste galho`) : null,
      foco === 'coracao' ? pe() : h('div', { class: 'botoes' },
        !tem || n.max > 1 ? h('button', { class: 'botao jogar', disabled: junto ? livres < 1 : !!por, onclick: junto ? () => faz(() => aprenderCaminho(save, foco)) : () => faz(() => aprender(save, foco)) }, junto ? (livres >= falta ? `Aprender o caminho: ${ponto(falta)}` : `Andar até onde der: ${livres} de ${falta}`) : por ? por : n.max > 1 && tem ? 'Subir mais um' : 'Aprender: 1 ponto') : null,
        tem ? h('button', { class: 'botao', disabled: !podeDevolver(save, foco), onclick: () => { if (devolver(save, foco)) { som('troca'); fim(); } } }, podeDevolver(save, foco) ? 'Devolver o ponto' : 'Segura outros nós') : null));
  };
  const pe = () => h('div', { class: 'botoes' }, h('button', { class: 'botao', disabled: !gastos(save), onclick: () => { som('toque'); resumo = true; monta(); } }, 'Meus bônus'),
    h('button', { class: 'botao', disabled: !gastos(save), onclick: () => { if (!certeza) { certeza = true; som('toque'); monta(); return; } certeza = false; redistribuir(save); foco = rota = null; som('dado'); fim(); } }, certeza ? 'Toque de novo para confirmar' : 'Redistribuir'));
  const bonus = () => { const T = somarArvore(save.talentos); return [h('strong', {}, `${gastos(save)} de ${TOTAL - 1} nós`), h('ul', { class: 'soma-arvore' }, Object.keys(ATRIBUTOS).filter((k) => T[k]).map((k) => h('li', {}, ic(ATRIBUTOS[k].icone), escreve(k, T[k]))), T.mods.map((m) => h('li', { class: 'mod' }, ic(m.icone), h('span', {}, h('b', {}, m.nome), ` ${descreve(m)}`)))), h('div', { class: 'botoes' }, h('button', { class: 'botao', onclick: () => { som('toque'); resumo = false; monta(); } }, 'Fechar'))]; };
  const fim = () => { salvar(); rota = foco && !save.talentos[foco] ? caminho(save, foco) : null; monta(); };
  const faz = (fn) => { const era = { ...save.talentos }; if (!fn()) return; for (const id in save.talentos) if (save.talentos[id] !== era[id]) p.brota(id); const n = NOS[foco]; som(n.tipo === 'coroa' && save.talentos[foco] ? 'rebirth' : n.tipo === 'folha' ? 'runa' : 'unica'); fim(); };
  const escolhe = (id, leva) => { resumo = certeza = false; foco = id; rota = id && !save.talentos[id] && id !== 'coracao' ? caminho(save, id) : null; if (id) som('toque'); if (leva && id) voa(NOS[id].x, NOS[id].y, Math.max(p.cam.z, 0.6)); monta(); };

  // toque: um dedo arrasta, dois dão zoom, toque parado escolhe. Mouse: roda dá zoom
  const dedos = new Map(); let andou = 0, vel = [0, 0];
  const lugar = (e) => { const r = tela.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  tela.addEventListener('pointerdown', (e) => { tela.setPointerCapture?.(e.pointerId); dedos.set(e.pointerId, lugar(e)); if (dedos.size === 1) andou = 0; alvo = null; vel = [0, 0]; });
  tela.addEventListener('pointermove', (e) => {
    const era = dedos.get(e.pointerId); if (!era) return; const agora = lugar(e), dx = agora[0] - era[0], dy = agora[1] - era[1];
    if (dedos.size === 2) { const outro = [...dedos].find(([k]) => k !== e.pointerId)[1], d0 = Math.hypot(era[0] - outro[0], era[1] - outro[1]), d1 = Math.hypot(agora[0] - outro[0], agora[1] - outro[1]); if (d0 > 5) zoom(d1 / d0, (agora[0] + outro[0]) / 2, (agora[1] + outro[1]) / 2); p.cam.x -= dx / 2 / p.cam.z; p.cam.y -= dy / 2 / p.cam.z; andou = 99; }
    else { andou += Math.hypot(dx, dy); p.cam.x -= dx / p.cam.z; p.cam.y -= dy / p.cam.z; vel = [dx, dy]; } dedos.set(e.pointerId, agora);
  });
  const solta = (e) => { if (!dedos.delete(e.pointerId)) return; if (e.type === 'pointerup' && andou < 9 && !dedos.size) { vel = [0, 0]; const id = p.perto(...lugar(e)); if (id || foco || resumo) escolhe(id); } };
  tela.addEventListener('pointerup', solta); tela.addEventListener('pointercancel', solta); tela.addEventListener('wheel', (e) => { e.preventDefault(); zoom(Math.exp(-e.deltaY * 0.0016), ...lugar(e)); }, { passive: false });
  const SETA = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
  tela.addEventListener('keydown', (e) => {
    if (SETA[e.key]) { e.preventDefault(); const o = NOS[foco || 'coracao'], [x, y] = SETA[e.key]; let m = null, v = 1e9; for (const n of Object.values(NOS)) { const dx = n.x - o.x, dy = n.y - o.y, frente = dx * x + dy * y; if (n === o || frente <= 8) continue; const c = frente + Math.abs(dx * y - dy * x) * 2.2; if (c < v) { v = c; m = n.id; } } if (m) escolhe(m, true); }
    else if (e.key === 'Enter' && foco) { e.preventDefault(); carta.querySelector('.botao.jogar:not(:disabled)')?.click(); } else if (e.key === '+' || e.key === '=') zoom(1.3); else if (e.key === '-') zoom(1 / 1.3); else if (e.key === 'Escape') { if (foco || resumo) escolhe(null); else sai(); }
  });
  const sai = () => { cancelAnimationFrame(quadro); voltar(); };
  const roda = (agora) => {
    if (!tela.isConnected) return; quadro = requestAnimationFrame(roda); const dt = Math.min(0.05, (agora - antes) / 1000); antes = agora; const c = p.cam;
    if (alvo) { const k = 1 - Math.exp(-dt * 5.5); c.z *= (alvo.z / c.z) ** k; c.x += (alvo.x - c.x) * k; c.y += (alvo.y - c.y) * k; if (Math.abs(alvo.x - c.x) + Math.abs(alvo.y - c.y) < 0.5) alvo = null; }
    else if (!dedos.size && (Math.abs(vel[0]) > 0.2 || Math.abs(vel[1]) > 0.2)) { c.x -= vel[0] / c.z; c.y -= vel[1] / c.z; vel[0] *= 0.92; vel[1] *= 0.92; }
    c.x = Math.max(-2000, Math.min(2000, c.x)); c.y = Math.max(-2100, Math.min(1150, c.y)); p.desenhar(dt, { foco, rota });
  };
  monta(); p.cam = { x: 0, y: -500, z: inteira() }; { const esp = especialidade(save.talentos), n = esp ? NOS[`${esp}.1.a`] : { x: 0, y: -160 }; voa(n.x * 0.8, n.y * 0.8, Math.max(inteira() * 1.6, Math.min(p.w, p.h) / 900)); } // começa vendo tudo e mergulha
  quadro = requestAnimationFrame(roda); tela.focus({ preventScroll: true });
}
