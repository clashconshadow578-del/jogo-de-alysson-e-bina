// Árvore de habilidades: o mapa dos nós, os pontos, as especializações e o que cada poder faz na partida.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { novaPartida, passo } from '../src/regras/partida.js';
import { semente } from '../src/regras/util.js';
import { inimigo } from '../src/regras/hordas.js';
import { apanhar, ferir, matar } from '../src/regras/dano.js';
import { danoTiro, cadencia } from '../src/regras/arma.js';
import { usarPoder } from '../src/regras/ataque.js';
import { NOS, RAMOS, TOTAL, ATRIBUTOS, COROA_PEDE, descreve, somarArvore, especialidade, coroaDe, pontosPorRamo } from '../src/conteudo/arvore/index.js';
import { novoSave, carregarSave, rebirth } from '../src/progresso/progresso.js';
import { aprender, aprenderCaminho, caminho, impede, devolver, podeDevolver, redistribuir, pontosDoSaber, precoDoPonto, andamentoDoSaber, pontosLivres, gastos } from '../src/progresso/arvore.js';
import { temIcone } from '../src/telas/icones.js';
import { SKILL_TALENTO, auraTalentos, lerTalentos } from '../src/visual/talentos.js';

const nos = Object.values(NOS), rico = (saber = 1e6) => ({ ...novoSave(), saber });
const cheia = (ramo) => { const s = rico(); for (const n of nos) if (n.ramo === ramo && n.tipo !== 'broto' && n.tipo !== 'chave' && n.tipo !== 'coroa') aprenderCaminho(s, n.id); aprender(s, `${ramo}.coroa`); return s; };
const espiao = () => { const viu = []; return [viu, new Proxy({}, { get: (_, nome) => (...a) => { viu.push([nome, ...a]); } })]; };
const em = (save, fx) => { const s = novaPartida({ save, rng: semente(5), ...(fx && { fx }) }); s.modo = 'corrida'; s.portoes = 0; s.escolha = null; s.tarefa.feito = true; s.cd = 1e9; return s; };
const alvo = (s, x, z, hp = 1e7) => { const i = inimigo(s, 0, x, z, 0, 0); s.ehp[i] = s.emax[i] = hp; s.ev[i] = -4; return i; };
const anda = (s, t, f) => { for (let k = 0; k < t * 60; k++) { s.proxMonstro = s.proxObjeto = 1e9; f?.(k); passo(s, 1 / 60); } };

test('é gigantesca: mais de 300 nós, todos ligados ao coração, sem nenhum em cima do outro e todos com texto e ícone', () => {
  assert.ok(TOTAL > 300); assert.equal(Object.keys(RAMOS).length, 6); assert.ok(nos.filter((n) => n.tipo !== 'folha').length >= 90);
  const viu = new Set(['coracao']); for (const id of viu) for (const v of NOS[id].viz) { assert.ok(NOS[v].viz.includes(id)); viu.add(v); } assert.equal(viu.size, TOTAL);
  for (const a of nos) for (const b of nos) if (a.id < b.id) assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > 42, `${a.id} em cima de ${b.id}`);
  for (const n of nos) { assert.ok(descreve(n).length > 4 && !/undefined|NaN/.test(descreve(n)), n.id); assert.ok(temIcone(n.icone), `${n.id}: ícone ${n.icone}`); for (const k in n.da) assert.ok(ATRIBUTOS[k], `${n.id}: ${k}`); }
  const nomes = nos.filter((n) => ['poder', 'chave', 'coroa'].includes(n.tipo)).map((n) => n.nome); assert.equal(new Set(nomes).size, nomes.length, 'dois poderes com o mesmo nome');
});

test('os pontos vêm da sabedoria, os primeiros rápido, e nunca acabam', () => {
  assert.equal(pontosDoSaber(0), 0); let t = 0; for (let n = 0; n < 60; n++) { t += precoDoPonto(n); assert.equal(pontosDoSaber(t), n + 1); assert.equal(pontosDoSaber(t - 1), n); }
  assert.ok(pontosDoSaber(6) >= 3, 'o mapa 1 inteiro já dá uns pontos'); assert.ok(pontosDoSaber(200) < 40); const a = andamentoDoSaber(7); assert.ok(a.tem < a.pede);
});

test('só aprende o que está ligado; o caminho gasta um ponto por nó e anda até onde der', () => {
  const s = rico(5); assert.equal(pontosLivres(s), 2); assert.ok(impede(s, 'bruxa.marco')); assert.equal(aprender(s, 'bruxa.t2'), false); assert.deepEqual(caminho(s, 'bruxa.marco'), ['bruxa.t1', 'bruxa.t2', 'bruxa.marco']);
  assert.equal(aprenderCaminho(s, 'bruxa.marco'), 2); assert.equal(pontosLivres(s), 0); assert.match(impede(s, 'bruxa.marco'), /ponto/); s.saber = 1e6; assert.ok(aprender(s, 'bruxa.marco')); assert.equal(aprender(s, 'bruxa.marco'), false);
});

test('uma coroa só, e ela pede pontos no galho: é isso que faz a especialização', () => {
  const s = rico(); assert.equal(caminho(s, 'diva.broto') === null || caminho(s, 'diva.broto').every((id) => NOS[id].tipo !== 'coroa'), true); aprenderCaminho(s, 'diva.1.u'); assert.match(impede(s, 'diva.coroa'), /25 pontos/);
  const c = cheia('diva'); assert.equal(coroaDe(c.talentos), 'diva'); assert.equal(especialidade(c.talentos), 'diva'); assert.ok(pontosPorRamo(c.talentos).diva > COROA_PEDE);
  for (const n of nos) if (n.ramo === 'bruxa' && n.tipo === 'folha') aprenderCaminho(c, n.id); assert.match(impede(c, 'bruxa.coroa'), /Só cabe uma coroa/); assert.equal(aprender(c, 'bruxa.coroa'), false);
  for (let k = 0; k < 30; k++) assert.ok(aprender(c, 'diva.broto')); assert.ok(somarArvore(c.talentos).cad > 1.06 ** 30 - 1);
});

test('devolver não deixa nó solto, redistribuir é de graça, e o save se cuida', () => {
  const s = rico(); aprenderCaminho(s, 'muralha.0.a'); assert.equal(podeDevolver(s, 'muralha.marco'), false); assert.ok(devolver(s, 'muralha.0.a')); assert.equal(s.talentos['muralha.0.a'], undefined);
  const c = cheia('muralha'), q = gastos(c); assert.deepEqual(carregarSave(JSON.stringify(c)).talentos, c.talentos); c.chefeNaVida = 5; rebirth(c); assert.equal(gastos(c), q); redistribuir(c); assert.equal(gastos(c), 0); assert.equal(pontosLivres(c), pontosDoSaber(c.saber));
  const r = carregarSave(JSON.stringify({ saber: 30, talentos: { 'bruxa.marco': 1, 'bruxa.t1': 1, nada: 4, constructor: 1, 'diva.coroa': 1, 'diva.t1': 'x' } })); assert.deepEqual(r.talentos, { 'bruxa.t1': 1 }); assert.deepEqual(carregarSave(JSON.stringify({ saber: 'x', talentos: [1] })).talentos, {}); assert.equal(carregarSave('{"v":1}').saber, 0);
});

test('os atributos chegam na partida', () => {
  const base = em(novoSave()), com = (...ids) => { const s = rico(); for (const id of ids) aprenderCaminho(s, id); return em(s); };
  assert.ok(danoTiro(com('atiradora.marco')) > danoTiro(base) * 1.1); assert.ok(cadencia(com('atiradora.1.b')) > cadencia(base) * 1.15); assert.ok(com('muralha.0.chave').S.vida > base.S.vida * 2); assert.ok(com('domadora.2.a').A.vel > base.A.vel * 1.1); assert.ok(com('trapaceira.0.b').S.ouro > base.S.ouro * 1.3); assert.ok(com('muralha.0.b').S.arm >= 4);
  const bate = (s, w) => { const i = alvo(s, 0, -5), a = s.ehp[i]; ferir(s, i, 100, w, false); return a - s.ehp[i]; }; assert.equal(bate(em(novoSave()), 1), 100); assert.ok(bate(com('bruxa.0.chave'), 1) > 200); assert.ok(bate(com('bruxa.0.chave'), 0) < 80);
});

test('todo poder faz o que promete: aparece na tela, bate quando diz que bate e não quebra nada', () => {
  const avisados = new Set(), codigo = Object.keys(RAMOS).map((r) => readFileSync(new URL(`../src/conteudo/arvore/${r}.js`, import.meta.url), 'utf8')).join(''), pedidos = new Set([...codigo.matchAll(/fx\.talento\('(\w+)'/g)].map((m) => m[1]));
  for (const id of pedidos) assert.equal(typeof SKILL_TALENTO[id], 'function', `sem desenho: ${id}`); for (const id in SKILL_TALENTO) assert.ok(pedidos.has(id), `desenho sobrando: ${id}`);
  for (const ramo in RAMOS) {
    const [avisos, fx] = espiao(), save = cheia(ramo); if (ramo === 'trapaceira') aprenderCaminho(save, 'trapaceira.1.chave'); const s = em(save, fx); s.cd = 0; s.vida = s.S.vida; const vivo = s.S.vida;
    for (const [nome, v] of [['perigo', s.perigo], ['tarefa', s.tarefa.meta ?? 0], ['tiro', danoTiro(s)], ['cadência', cadencia(s)]]) assert.ok(Number.isFinite(v), `${ramo}: ${nome} ${v}`);
    for (let volta = 0; volta < 5; volta++) { for (let k = 0; k < 34; k++) alvo(s, (k % 9) - 4, -3 - (k % 13), volta % 2 ? 5 : 1e7); if (volta === 1) apanhar(s, vivo * 0.1); if (volta === 2) { s.ult = 1; usarPoder(s); } if (volta === 3) { s.vida = vivo * 0.31; apanhar(s, vivo * 0.05); } for (let k = 0; k < 30; k++) { apanhar(s, 1e-6); if (s.vida < vivo * 0.2) s.vida = vivo * 0.2; } /* golpe nenhum tira menos de 1 */ anda(s, 7, () => { for (let i = 0; i < s.n; i++) if (s.ez[i] > -2.5) s.ez[i] = -2.5; /* ninguém encosta nela */ if (s.vida < vivo * 0.1) s.vida = vivo * 0.1; if (s.n > 40) for (let i = 0; i < s.n; i++) if (s.ehp[i] > 0 && s.emax[i] < 9) { if (i % 2) s.elento[i] = 1; matar(s, i); } }); }
    for (const a of avisos) if (a[0] === 'talento') { avisados.add(a[1]); for (const v of a.slice(2)) assert.ok(v === undefined || typeof v === 'boolean' || Number.isFinite(v), `${a}`); } assert.ok(Number.isFinite(s.vida) && Number.isFinite(s.danoTotal), ramo); assert.notEqual(s.modo, 'fim', ramo); if (ramo !== 'domadora') assert.ok(s.danos[121] > 0, `${ramo} não bateu`);
  }
  assert.deepEqual([...pedidos].filter((id) => !avisados.has(id)), []);
});

test('o desenho dos poderes e o selo no chão aceitam qualquer situação', () => {
  const e = { n: 0, hx: 0 }, bom = (v) => v === undefined || typeof v !== 'number' || Number.isFinite(v); for (const k of ['solta', 'grande', 'anel', 'faiscas', 'cacos', 'texto', 'raio', 'raioCeu', 'tremer']) e[k] = (...a) => { e.n++; assert.ok(a.every((x) => x !== undefined && bom(x)), `${k} ${a}`); }; e.freio = () => false;
  for (const id in SKILL_TALENTO) for (const a of [undefined, 1, 2, 3, 4]) { if (id === 'roleta' && a === undefined) continue; e.n = 0; SKILL_TALENTO[id](e, 0.4, -5, a ?? 0, -7); assert.ok(e.n > 0, id); }
  const l = { n: 0, poe(...a) { this.n++; assert.ok(a.slice(0, 11).every(bom), a.join()); } }, L = { chao: l, brilhos: l, sombra: l }; for (const ramo in RAMOS) { const save = cheia(ramo), s = em(save); alvo(s, 0, -5); Object.assign(s, { pique: 1, rancor: 3, gatilho: 2, lua: 2, forte: 2, roleta: 0.5, premio: 1, finale: 2, alvoDaVez: s.eid[0], bolha: 0.5 }); l.n = 0; auraTalentos(L, lerTalentos(save), 1.3, s, 0.2, 0); assert.ok(lerTalentos({}).ramo === null); auraTalentos(L, lerTalentos(save), 1.3, null, 0.2, 0); assert.ok(l.n > 12, ramo); }
});
