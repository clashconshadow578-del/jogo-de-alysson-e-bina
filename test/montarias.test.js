// Montarias: a queda por monstro morto, a coleção, a velocidade e a habilidade de cada uma.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { novaPartida, passo } from '../src/regras/partida.js';
import { semente } from '../src/regras/util.js';
import { inimigo } from '../src/regras/hordas.js';
import { apanhar, matar } from '../src/regras/dano.js';
import { montar, sortearMontaria } from '../src/regras/armas.js';
import { MONTARIAS, CHANCE_MONTARIA, nivelDaMontaria, copiasDoNivel, forcaDaMontaria, passoDaMontaria, RARIDADE_MONTARIA } from '../src/conteudo/montarias.js';
import { novoSave, carregarSave, rebirth } from '../src/progresso/progresso.js';
import { receberMontaria, escolherMontaria } from '../src/progresso/arsenal.js';

const ids = Object.keys(MONTARIAS), espiao = () => { const viu = []; return [viu, new Proxy({}, { get: (_, nome) => (...a) => { viu.push([nome, ...a]); } })]; };
const em = (id, fx, n = 1) => { const save = novoSave(); if (id) { save.montarias[id] = n; save.montaria = id; } const s = novaPartida({ save, rng: semente(5), ...(fx && { fx }) }); s.modo = 'corrida'; s.portoes = 0; s.escolha = null; s.tarefa.feito = true; s.cd = 1e9; return s; };
const alvo = (s, x, z, hp = 1e6) => { const i = inimigo(s, 0, x, z, 0, 0); s.ehp[i] = s.emax[i] = hp; s.ev[i] = -4; return i; };
const anda = (s, t) => { for (let k = 0; k < t * 60; k++) { s.proxMonstro = s.proxObjeto = s.cd = 1e9; for (let i = 0; i < s.n; i++) if (s.ez[i] > -2) s.ez[i] -= 5; passo(s, 1 / 60); } }; // montada ela corre mais: os alvos voltam para a frente

test('0,2% é a mais comum; as outras são cada vez mais raras, e o Leão Albino é a mais rara de todas', () => {
  assert.equal(MONTARIAS.caramelo.chance, 0.002); for (let i = 1; i < ids.length; i++) assert.ok(MONTARIAS[ids[i]].chance < MONTARIAS[ids[i - 1]].chance, ids[i]);
  assert.equal(ids.at(-1), 'leao'); assert.ok(MONTARIAS.leao.chance <= 0.00001 && MONTARIAS.estrela.chance <= 0.00002); for (const id of ids) { assert.ok(RARIDADE_MONTARIA[MONTARIAS[id].rar], id); assert.ok(MONTARIAS[id].vel > 1, id); }
});

test('cada monstro morto sorteia uma vez, e a conta bate com a chance escrita', () => {
  const s = em(null), rng = semente(99), viu = {}; s.rng = rng; const N = 400000; for (let k = 0; k < N; k++) { const id = sortearMontaria(s, 0, 0); if (id) viu[id] = (viu[id] || 0) + 1; }
  assert.ok(Math.abs(viu.caramelo / N - 0.002) < 0.0003, `${viu.caramelo / N}`); assert.ok(Object.values(viu).reduce((a, b) => a + b) / N < CHANCE_MONTARIA * 1.2);
  const [avisos, fx] = espiao(), r = em(null, fx); const i = alvo(r, 0, -5); r.rng = () => 0; matar(r, i); assert.deepEqual(r.montariasPend, ['caramelo']); assert.ok(avisos.some((a) => a[0] === 'montariaCaiu' && a[1] === 'caramelo'));
  const q = em(null); const j = alvo(q, 0, -5); q.rng = () => 0.5; matar(q, j); assert.deepEqual(q.montariasPend, []);
});

test('fica na coleção até depois do rebirth; repetida vira nível; save estragado desce dela', () => {
  const save = novoSave(); assert.equal(escolherMontaria(save, 'onca'), false); assert.deepEqual(receberMontaria(save, 'onca'), { tipo: 'nova', nivel: 1, subiu: false }); assert.ok(escolherMontaria(save, 'onca'));
  assert.equal(receberMontaria(save, 'onca').subiu, false); assert.equal(receberMontaria(save, 'onca').subiu, true); for (let n = 1; n < 9; n++) { assert.equal(nivelDaMontaria(copiasDoNivel(n)), n); assert.equal(nivelDaMontaria(copiasDoNivel(n + 1) - 1), n); }
  assert.ok(forcaDaMontaria(10) > forcaDaMontaria(1) && passoDaMontaria('onca', 10) > MONTARIAS.onca.vel); assert.ok(passoDaMontaria('onca', 1e6) <= MONTARIAS.onca.vel + 0.2001);
  save.chefeNaVida = 5; rebirth(save); assert.equal(save.montaria, 'onca'); assert.equal(carregarSave(JSON.stringify(save)).montarias.onca, 3); assert.ok(escolherMontaria(save, '')); assert.equal(save.montaria, '');
  const ruim = carregarSave(JSON.stringify({ montarias: { dragao: 2, leao: 'x', mula: 1 }, montaria: 'leao' })); assert.deepEqual(ruim.montarias, { mula: 1 }); assert.equal(ruim.montaria, ''); assert.deepEqual(carregarSave('{"v":1}').montarias, {});
});

test('todas deixam a Prilili mais rápida, e a habilidade de cada uma sai e avisa a tela', () => {
  const ape = em(null).A.vel; for (const id of ids) {
    const [avisos, fx] = espiao(), s = em(id, fx); assert.ok(s.A.vel > ape * 1.05, id); s.vida = s.S.vida = 1e9;
    for (let k = 0; k < 6; k++) alvo(s, (k % 3 - 1) * 1.1, -5 - k); const antes = s.moedas; if (id === 'jabuti') assert.equal(apanhar(s, 500), 0); anda(s, 15);
    assert.ok(avisos.some((a) => a[0] === 'montaria' && a[1] === id), `${id}: a habilidade não apareceu`); assert.ok(!/undefined|NaN/.test(MONTARIAS[id].skill.desc(1.12)), id);
    if (['javali', 'onca', 'mula', 'boitata', 'estrela', 'leao'].includes(id)) assert.ok(s.danos[122] > 0, `${id} não bateu`); if (id === 'caramelo') assert.ok(s.moedas > antes);
  }
});

test('jabuti segura uma pancada e depois espera; cavalo-estrela voando não se machuca; onça salta de novo quando mata', () => {
  const s = em('jabuti'); assert.equal(apanhar(s, 1e6), 0); assert.ok(apanhar(s, 5) > 0); s.vida = s.S.vida; anda(s, 19); assert.equal(apanhar(s, 1e6), 0);
  const e = em('estrela'); e.voo = 2; assert.equal(apanhar(e, 1e6), 0); e.voo = 0; assert.ok(apanhar(e, 5) > 0);
  const [avisos, fx] = espiao(), o = em('onca', fx); for (let k = 0; k < 3; k++) alvo(o, 0, -6 - k, 1); anda(o, 4); assert.equal(avisos.filter((a) => a[0] === 'montaria').length, 3); assert.equal(o.abates, 3);
});

test('dá para montar no meio da partida', () => { const s = em(null), v = s.A.vel; s.save.montarias.leao = 1; montar(s, 'leao'); assert.ok(s.A.vel > v * 1.5); });
