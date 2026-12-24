// A árvore de habilidades: seis galhos (um por especialização), cada um com 50 nós, mais as pontes entre eles e o coração no meio.
// Cada galho mora no seu arquivo e só diz o que tem nele; quem põe cada nó no lugar e liga os caminhos é este aqui.
//   tronco = os dois primeiros atributos   marco = o primeiro poder   galhos = três ramos, cada um com p (atributos dos nós pequenos), três poderes (a, b, c) e uma chave
//   chave = muda o jeito de jogar e cobra um preço   coroa = o poder máximo: só cabe uma na árvore inteira   broto = o que não tem fim
//   da = soma nos atributos (ATRIBUTOS, aqui embaixo)
//   ganchos: acertar, matar, apanhar, sempre, tiro = iguais aos dos itens; forca(s) e ritmo(s) = multiplicam o dano e a cadência na hora
import { atiradora } from './atiradora.js';
import { bruxa } from './bruxa.js';
import { muralha } from './muralha.js';
import { domadora } from './domadora.js';
import { trapaceira } from './trapaceira.js';
import { diva } from './diva.js';

// da esquerda para a direita, na copa
export const RAMOS = { muralha, domadora, atiradora, diva, bruxa, trapaceira };
for (const id in RAMOS) RAMOS[id].id = id;

// v = quanto um nó pequeno dá   pct = é porcentagem   icone = desenho em telas/icones.js
export const ATRIBUTOS = {
  dano: { nome: 'de dano', v: 0.04, pct: 1, icone: 'dano' }, tiro: { nome: 'de dano no tiro da arma', v: 0.05, pct: 1, icone: 'porrada' }, magia: { nome: 'de dano nas runas e magias', v: 0.05, pct: 1, icone: 'runa' },
  cad: { nome: 'de cadência', v: 0.03, pct: 1, icone: 'cad' }, crit: { nome: 'de chance de crítico', v: 0.01, pct: 1, icone: 'crit' }, critD: { nome: 'de dano crítico', v: 0.08, pct: 1, icone: 'critD' },
  tam: { nome: 'de tamanho dos tiros', v: 0.04, pct: 1, icone: 'tam' }, perf: { nome: 'monstro a mais que o tiro atravessa', v: 1, icone: 'furar' }, vida: { nome: 'de vida máxima', v: 0.05, pct: 1, icone: 'vida' }, arm: { nome: 'de armadura', v: 1, icone: 'arm' },
  regen: { nome: '% da vida curada por segundo', v: 0.04, icone: 'regen', junto: 1 }, ouro: { nome: 'de moedas', v: 0.05, pct: 1, icone: 'ouro' }, sorte: { nome: 'de sorte', v: 0.04, pct: 1, icone: 'sorte' }, xp: { nome: 'de experiência', v: 0.05, pct: 1, icone: 'xp' },
  vel: { nome: 'de velocidade', v: 0.015, pct: 1, icone: 'pressa' }, giro: { nome: 'mais rápido para recarregar habilidades', v: 0.025, pct: 1, icone: 'surto' }, ult: { nome: 'de carga do poder especial', v: 0.05, pct: 1, icone: 'ult' },
  monta: { nome: 'na habilidade da montaria', v: 0.05, pct: 1, icone: 'montaria' }, isca: { nome: 'de chance de achar montaria e arma de chefão', v: 0.06, pct: 1, icone: 'reliquia' }, portal: { nome: 'em tudo que os portais dão', v: 0.04, pct: 1, icone: 'rajada' }, cristal: { nome: 'de cristais', v: 0.06, pct: 1, icone: 'cristal' },
  grande: { nome: 'de dano em elites e chefões', v: 0.05, pct: 1, icone: 'algoz' }, miudo: { nome: 'de dano em monstro comum', v: 0.05, pct: 1, icone: 'abate' }, lerdo: { nome: 'de lentidão em todos os monstros', v: 0.02, pct: 1, icone: 'gelo' },
};
export const BROTO = 1.06; // cada nível do broto multiplica por isto, sem fim
export const COROA_PEDE = 25; // pontos gastos no galho para a coroa dele abrir
const br = (v) => String(+v.toFixed(2)).replace('.', ',');
export const escreve = (k, v) => { const a = ATRIBUTOS[k], n = `${v < 0 ? '−' : '+'}${br(Math.abs(a.pct ? v * 100 : v))}${a.pct ? '%' : ''}`; return a.junto ? n + a.nome : `${n} ${a.nome}`; };
export const descreve = (no) => no.desc || Object.entries(no.da).map(([k, v]) => escreve(k, v)).join(', ');

// ---------- montagem ----------
//   x, y = lugar na tela da árvore (0,0 é o coração, y para cima é negativo)   viz = vizinhos   tipo = coracao | folha | poder | chave | coroa | broto
export const NOS = {}; const PASSO = 128, ABRE = 44 * Math.PI / 180, RAMO = 14.5 * Math.PI / 180;
const sorte = (() => { let a = 7; return () => { a = (a * 16807) % 2147483647; return a / 2147483647 - 0.5; }; })(); // torto sempre do mesmo jeito
function no(id, ramo, tipo, r, ang, def) {
  const k = tipo === 'folha' ? 0.12 : 0.05, rr = (r + sorte() * k) * PASSO, a = ang + sorte() * k / Math.max(1, r); NOS[id] = { id, ramo, tipo, x: Math.sin(a) * rr, y: -Math.cos(a) * rr, r, viz: [], max: tipo === 'broto' ? Infinity : 1, ...def }; return id;
}
const liga = (...ids) => { for (let i = 1; i < ids.length; i++) { NOS[ids[i - 1]].viz.push(ids[i]); NOS[ids[i]].viz.push(ids[i - 1]); } };
const folha = (id, ramo, r, ang, k) => no(id, ramo, 'folha', r, ang, { nome: 'Folha', da: { [k]: ATRIBUTOS[k].v }, icone: ATRIBUTOS[k].icone });
const poder = (id, ramo, tipo, r, ang, d) => no(id, ramo, tipo, r, ang, { ...d, icone: d.icone || ATRIBUTOS[Object.keys(d.da || {})[0]]?.icone || RAMOS[ramo].icone });

no('coracao', null, 'coracao', 0, 0, { nome: 'Coração da Prilili', desc: 'Tudo começa aqui', da: {}, icone: 'cotovelo' }); NOS.coracao.x = NOS.coracao.y = 0;
const ids = Object.keys(RAMOS), PONTE = ['vida', 'xp', 'dano', 'cad', 'giro'];
ids.forEach((g, k) => {
  const R = RAMOS[g], A = (k - (ids.length - 1) / 2) * ABRE, t1 = folha(`${g}.t1`, g, 1.1, A, R.tronco[0]), t2 = folha(`${g}.t2`, g, 2, A, R.tronco[1]), m = poder(`${g}.marco`, g, 'poder', 3, A, R.marco); liga('coracao', t1, t2, m);
  const topo = [];
  R.galhos.forEach((q, j) => {
    const lado = j - 1, a = A + lado * RAMO, id = (n) => `${g}.${j}.${n}`, em = (r, l) => a + l / r, P = q.p, fora = lado || 1;
    const p1 = folha(id('p1'), g, 4.05, a, P[0]), p2 = folha(id('p2'), g, 5, a, P[1]), pa = poder(id('a'), g, 'poder', 6.1, a, q.a), f0 = folha(id('f0'), g, 5.65, em(5.65, fora * 0.52), P[2]); liga(m, p1, p2, pa); liga(p2, f0);
    const [b, c] = [['b', -1], ['c', 1]].map(([n, l]) => { const x1 = folha(id(n + 1), g, 7.1, em(7.1, l * 0.46), P[(l + 1) / 2]), x2 = folha(id(n + 2), g, 8, em(8, l * 0.52), P[2 - (l + 1) / 2]), y = poder(id(n), g, 'poder', 9.05, em(9.05, l * 0.54), q[n]), f = folha(id('f' + n), g, 10.05, em(10.05, l * 0.8), P[l > 0 ? 0 : 2]); liga(pa, x1, x2, y, f); return y; });
    const j0 = folha(id('j'), g, 10.15, a, P[0]), ch = poder(id('chave'), g, 'chave', 11.45, em(11.45, fora * 0.72), q.chave); liga(b, j0, c); liga(j0, ch);
    const u = folha(id('u'), g, 11.75, em(11.75, -fora * 0.42), P[1]); liga(j0, u); topo.push(u);
  });
  const co = poder(`${g}.coroa`, g, 'coroa', 13.3, A, { ...R.coroa, icone: R.icone }), bt = no(`${g}.broto`, g, 'broto', 14.9, A, { nome: 'Broto Sem Fim', da: { [R.broto]: BROTO - 1 }, icone: ATRIBUTOS[R.broto].icone }); for (const u of topo) liga(u, co); liga(co, bt);
  if (k) { const antes = ids[k - 1], p = folha(`ponte.${k}`, null, 10.6, A - ABRE / 2, PONTE[k - 1]); NOS[p].nome = 'Ponte'; liga(`${antes}.2.fc`, p, `${g}.0.fb`); liga(`${antes}.2.f0`, `${g}.0.f0`); }
});
export const TOTAL = Object.keys(NOS).length;

// ---------- contas (tem = { id: nível }) ----------
// Tudo que os nós aprendidos somam. O broto multiplica em cima
export function somarArvore(tem = {}) {
  const T = Object.fromEntries(Object.keys(ATRIBUTOS).map((k) => [k, 0])), brotos = {}, mods = [];
  for (const id in tem) { const n = NOS[id]; if (!n) continue; if (n.tipo === 'broto') { const [k] = Object.keys(n.da); brotos[k] = tem[id]; continue; } for (const k in n.da) T[k] += n.da[k]; if (n.acertar || n.matar || n.apanhar || n.sempre || n.tiro || n.forca || n.ritmo) mods.push(n); }
  for (const k in brotos) T[k] = (1 + T[k]) * BROTO ** brotos[k] - 1;
  for (const k of ['dano', 'tiro', 'magia', 'cad', 'vida', 'ouro', 'vel', 'miudo']) T[k] = Math.max(-0.8, T[k]);
  return { ...T, mods };
}
// quantos pontos tem em cada galho, e qual manda: é ele que diz a especialização
export function pontosPorRamo(tem = {}) { const q = Object.fromEntries(ids.map((g) => [g, 0])); for (const id in tem) if (NOS[id]?.ramo) q[NOS[id].ramo] += tem[id]; return q; }
export function especialidade(tem) { const q = pontosPorRamo(tem), g = ids.reduce((a, b) => (q[b] > q[a] ? b : a)); return q[g] >= 5 ? g : null; }
export const coroaDe = (tem = {}) => ids.find((g) => tem[`${g}.coroa`]) || null;
