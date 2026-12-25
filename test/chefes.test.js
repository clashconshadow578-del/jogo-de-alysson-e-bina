// As lutas de chefão: cada um com nome, falas, canto e uma mecânica que só ele tem.
import test from 'node:test';
import assert from 'node:assert/strict';
import { novaPartida, passo } from '../src/regras/partida.js';
import { entrarChefe, perderVida, expor, LUTA } from '../src/regras/chefe.js';
import { ferir } from '../src/regras/dano.js';
import { CHEFES } from '../src/conteudo/chefes/index.js';
import { ATAQUES } from '../src/conteudo/chefes/ataques.js';
import { RITMO } from '../src/conteudo/ritmo.js';
import { aviso, sobra } from '../src/regras/perigos.js';
import { tiro } from '../src/regras/tiros.js';
import { couro } from '../src/regras/couro.js';
import { novoSave } from '../src/progresso/progresso.js';
import { semente } from '../src/regras/util.js';
import { correr, calar, vencerChefe } from '../tools/ajuda-testes.js';

const nova = () => correr(novaPartida({ save: novoSave(), rng: semente(1) }));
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

test('nenhuma pancada pula etapa, e quem tem segunda forma se levanta uma vez só', () => {
  CHEFES.forEach((c, i) => {
    const l = [], s = luta(i, ouvir(l)); assert.deepEqual(vencerChefe(s, passo, ferir), [1, 2, 3], c.id); assert.equal(s.modo, 'vitoria');
    assert.equal(l.filter((e) => e[0] === 'novaForma').length, c.forma2 ? 1 : 0); assert.equal(l.filter((e) => e[0] === 'falaChefe' && e[3] === 'volta').length, c.forma2 ? 1 : 0);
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

test('segunda forma: nome, golpes, fala e barra cheia; da segunda volta em diante todos têm', () => {
  const com = CHEFES.filter((c) => c.forma2); assert.ok(com.length >= 4 && com.length < 10); assert.equal(new Set(com.map((c) => c.forma2.nome)).size, com.length);
  for (const c of com) { const f = c.forma2; assert.ok(f.nome && f.titulo && f.dica && f.sempre && c.falas.volta, c.id); for (const a of [...f.ataques, f.furia]) assert.ok(ATAQUES[a], `${c.id} ${a}`); }
  CHEFES.forEach((c, i) => {
    const s = luta(i + 10), b = s.chefe; b.entrando = false; b.cena = 0; b.etapa = 3; b.furia = true; b.hp = 1; const cheia = b.max; perderVida(s, 5); assert.equal(s.chefe, b, 'não morreu'); assert.equal(b.hp, 1);
    ferir(s, -1, 1e90, 0); assert.equal(b.hp, 1, 'no chão ninguém bate'); for (let q = 0; q < 60 * 4; q++) { viva(s); passo(s, 1 / 60); }
    assert.equal(b.forma, 2); assert.ok(b.max > cheia * 0.4 && b.hp === b.max, c.id); assert.notEqual(b.nome, c.nome); b.cena = 0; b.hp = 1; perderVida(s, 5); assert.equal(s.modo, 'vitoria', 'a segunda é a última');
  });
});

test('em nenhuma luta os golpes fecham o corredor inteiro', () => {
  CHEFES.forEach((c, i) => {
    for (const forma of [1, 2]) {
      const s = luta(i + 10, null, 5 + i), b = s.chefe; let preso = 0; b.entrando = false; b.z = LUTA.casa; b.etapa = 3; b.furia = true; if (forma === 2) { b.cena = 0; b.hp = 1; perderVida(s, 5); }
      for (let q = 0; q < 60 * 45 && s.chefe === b; q++) { viva(s); s.n = 0; b.desce = 0; b.hp = Math.max(b.hp, b.max * 0.2); passo(s, 1 / 60); const logo = s.perigos; s.perigos = logo.filter((p) => p.t < 0.2); if (s.perigos.length && !sobra(s)) preso++; s.perigos = logo; }
      assert.equal(preso, 0, `${c.id} forma ${forma}`);
    }
  });
});

test('couro grosso: bater mais forte sempre ajuda, e nem o mais forte do mundo derrete um chefão', () => {
  const dura = (parte) => { const q = {}; let v = 1, t = 0; while (v > 0 && t < 1e4) { v -= parte / 10 * couro(q, t, parte / 10, 60); t += 0.1; } return t; };
  const l = [1 / 300, 1 / 60, 1 / 10, 1, 100, 1e6].map(dura); for (let k = 1; k < l.length; k++) assert.ok(l[k] < l[k - 1], l.join()); assert.ok(Math.abs(l[0] - 300) < 5, 'quem bate devagar não sente'); assert.ok(l[3] > 15, l.join());
});

test('todo golpe dói em qualquer mapa: a vida dela pode crescer à vontade', () => {
  for (const vida of [100, 1e9, 1e40]) { const s = nova(); s.S.vida = s.vida = vida; s.S.arm = 0; tiro(s, 0, -1, 0, 9, 1); aviso(s, s.x, 1, 1, 0.1); assert.ok(s.td[0] >= vida * RITMO.piso.tiro); assert.ok(s.perigos[0].d >= vida * RITMO.piso.golpe); }
});

test('não dá para segurar o chefão no fundo para sempre', () => {
  const s = luta(0), b = s.chefe; b.entrando = false; b.z = LUTA.casa; let t = 0;
  while (s.chefe === b && s.modo === 'chefe' && t < 600) { s.vida = s.S.vida = 1e90; b.uni = null; b.proxUni = 9; b.cd = 1e9; b.hp = b.max * 0.9; if (Math.floor(t / 8) !== Math.floor((t - 1 / 60) / 8)) expor(s, 1); passo(s, 1 / 60); t += 1 / 60; if (b.desce > 0.98) break; }
  assert.ok(t > 60 && t < 300, `chegou em ${t.toFixed(0)}s`);
});
