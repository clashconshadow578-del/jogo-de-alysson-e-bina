// As lutas de chefão: cada um com nome, falas, canto e uma mecânica que só ele tem.
import test from 'node:test';
import assert from 'node:assert/strict';
import { novaPartida, passo } from '../src/regras/partida.js';
import { entrarChefe, perderVida, LUTA } from '../src/regras/chefe.js';
import { ferir } from '../src/regras/dano.js';
import { CHEFES } from '../src/conteudo/chefes/index.js';
import { novoSave } from '../src/progresso/progresso.js';
import { semente } from '../src/regras/util.js';
import { correr, calar, vencerChefe } from '../tools/ajuda-testes.js';

const luta = (i, fx, sd = 1) => { const s = calar(correr(novaPartida({ save: novoSave(), rng: semente(sd), ...(fx && { fx }) }))); s.proxMonstro = s.proxObjeto = 1e9; s.fase = i + 1; s.ato = 5; entrarChefe(s); return s; };
const viva = (s) => { s.vida = s.S.vida = 1e90; };
const ouvir = (l) => new Proxy({}, { get: (_, k) => (...a) => { l.push([k, ...a]); } });

test('cada chefão tem título, falas para todo momento, canto e mecânica própria', () => {
  const nomes = new Set(), cantos = new Set();
  for (const c of CHEFES) {
    assert.ok(c.nome && c.titulo, c.id); for (const k of ['entra', 'furia', 'dor', 'cai', 'mata']) assert.ok(c.falas[k], `${c.id} ${k}`); assert.ok(c.falas.provoca.length >= 3, c.id); assert.ok(c.canto.length >= 3, c.id);
    nomes.add(c.unica.nome); cantos.add(c.canto.join()); assert.ok(c.unica.dica && c.unica.comecar && c.unica.mover, c.id);
  }
  assert.equal(nomes.size, CHEFES.length, 'mecânica repetida'); assert.equal(cantos.size, CHEFES.length);
});

test('entrada, fala, canto na etapa 2, fúria na 3 e a mecânica única começam e acabam em todos', () => {
  CHEFES.forEach((c, i) => {
    const l = [], s = luta(i, ouvir(l)), n = (k) => l.filter((e) => e[0] === k).length; let usou = 0, acabou = 0, dentro = false;
    for (let q = 0; q < 60 * 60 && s.modo === 'chefe'; q++) {
      viva(s); s.chefe.hp = s.chefe.max * (q < 1500 ? 0.9 : q < 2700 ? 0.5 : 0.2); s.chefe.desce = 0; passo(s, 1 / 60);
      const u = !!s.chefe?.uni; if (u && !dentro) usou++; if (!u && dentro) acabou++; dentro = u;
    }
    assert.equal(n('chefe'), 1); assert.equal(n('chefeChegou'), 1); assert.ok(n('falaChefe') >= 3, `${c.id} falou`); assert.equal(n('versoChefe'), c.canto.length, `${c.id} cantou`); assert.equal(n('furia'), 1, c.id);
    assert.ok(usou >= 2 && acabou >= 2, `${c.id} usou ${usou} acabou ${acabou}`); assert.ok(s.limE < -3 && s.limD > 3 || s.chefe?.uni, `${c.id} devolveu o corredor`);
  });
});

test('nenhuma pancada pula etapa e o Lich volta da morte uma vez só', () => {
  CHEFES.forEach((c, i) => {
    const l = [], s = luta(i, ouvir(l)); assert.deepEqual(vencerChefe(s, passo, ferir), [1, 2, 3], c.id); assert.equal(s.modo, 'vitoria');
    assert.equal(l.filter((e) => e[0] === 'voltou').length, c.id === 'lich' ? 1 : 0);
  });
});

test('Olhão: parada ninguém se machuca, andando dói', () => {
  const i = CHEFES.findIndex((c) => c.id === 'olhao');
  const olha = (anda) => { const s = luta(i), b = s.chefe; b.entrando = false; b.z = LUTA.casa; b.proxUni = 0; b.cd = 1e9; let perdeu = 0, viu = false; for (let q = 0; q < 60 * 5; q++) { viva(s); b.desce = 0; if (anda) s.alvo = Math.sin(q / 14) * 4; const v = s.recebido; passo(s, 1 / 60); if (s.olhar === 2) { viu = true; perdeu += s.recebido - v; } } assert.ok(viu); return perdeu; };
  assert.equal(olha(false), 0); assert.ok(olha(true) > 0);
});

test('o chefão desce o corredor e chega nela se ninguém o segurar; trocar de etapa manda ele de volta', () => {
  const s = luta(0), b = s.chefe; b.entrando = false; b.z = LUTA.casa; b.uni = null; let antes = 0; for (let q = 0; q < 60 * 30; q++) { viva(s); b.proxUni = 9; b.cd = 1e9; passo(s, 1 / 60); assert.ok(b.desce >= antes); antes = b.desce; }
  assert.ok(b.desce > 0.3 && b.z > LUTA.casa + 1); perderVida(s, b.max * 0.5); passo(s, 1 / 60); assert.equal(b.etapa, 2); assert.equal(b.desce, 0);
  for (let q = 0; q < 60 * 120 && s.chefe === b; q++) { s.vida = s.S.vida = 1e12; b.proxUni = 9; b.cd = 1e9; passo(s, 1 / 60); } assert.notEqual(s.chefe, b, 'encostou');
});
