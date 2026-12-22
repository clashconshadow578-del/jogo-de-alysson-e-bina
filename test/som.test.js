import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { TRILHAS, CHEFE, trilhaDe } from '../src/som/trilhas.js';
import { AMBIENTES, ambiente } from '../src/som/ambiente.js';
import { MOMENTOS_DA_VOZ, dizer, aoFalar, vozFx } from '../src/som/voz.js';
import { FASES } from '../src/conteudo/fases.js';

test('cada mapa tem música e som de fundo só dele', () => {
  const vistos = new Set();
  for (const { id } of FASES) {
    assert.ok(TRILHAS[id], `música de ${id}`); assert.ok(AMBIENTES[id]?.fundo.length && AMBIENTES[id].solta.length, `ambiente de ${id}`);
    const t = TRILHAS[id]; vistos.add(JSON.stringify([t.baixo, t.sino]));
    assert.equal(t.baixo.length, 16); assert.ok(t.sino.length % 16 === 0); assert.equal(t.arpejo.length, 8); assert.equal(t.bumbo.length, 16); assert.equal(t.caixa.length, 16); assert.equal(t.acordes.length, 4);
    for (const n of [...t.baixo, ...t.sino, ...t.arpejo]) assert.ok(n === undefined || (Number.isFinite(n) && n >= 0 && n < 72), `${id}: nota ${n}`);
    assert.equal(trilhaDe('chefe', id).tom, t.tom);
  }
  assert.equal(vistos.size, FASES.length); assert.equal(CHEFE.baixo.length, 16);
});

test('a voz conhece todos os momentos que o jogo pede e o guia de gravações lista todos', () => {
  const pedidos = [...`${readFileSync('src/main.js')}${readFileSync('src/som/voz.js')}`.matchAll(/dizer\(([^;]*?)\)/g)].flatMap((m) => [...m[1].matchAll(/'(\w+)'/g)].map((x) => x[1])).filter((id) => !['frango', 'embrulho'].includes(id));
  assert.ok(pedidos.length > 15); for (const id of pedidos) assert.ok(MOMENTOS_DA_VOZ.includes(id), id);
  const guia = readFileSync('src/som/gravacoes/LEIA.md', 'utf8'); for (const id of MOMENTOS_DA_VOZ) assert.ok(guia.includes(`\`${id}\``), id);
});

test('sem som ligado a legenda ainda aparece e nada quebra', () => {
  const ditos = []; aoFalar((t) => ditos.push(t)); dizer('comeco'); vozFx.dor(); vozFx.mimo({ g: 'frango' }); assert.equal(ditos.length, 3); assert.match(ditos[0], /PRILILI/); dizer('nao existe'); aoFalar(null);
});

test('toda arma que avisa o disparo tem som', () => {
  const som = readFileSync('src/som/som.js', 'utf8'), lista = eval(/const DISPARO = (\[[^\]]*\])/.exec(som)[1]);
  for (const f of readdirSync('src/conteudo/armas')) for (const [, k] of readFileSync(`src/conteudo/armas/${f}`, 'utf8').matchAll(/fx\.disparo\((\d+)/g)) { assert.ok(lista[k], `${f}: disparo ${k}`); assert.ok(som.includes(`  ${lista[k]}: [`), lista[k]); }
});
