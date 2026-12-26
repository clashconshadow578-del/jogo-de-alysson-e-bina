// Correr mais rápido (portal, árvore e montaria) e a escada da vida dos monstros.
import test from 'node:test';
import assert from 'node:assert/strict';
import { novaPartida, passo } from '../src/regras/partida.js';
import { disparada, marchaAlvo } from '../src/regras/marcha.js';
import { inimigo } from '../src/regras/hordas.js';
import { ferir } from '../src/regras/dano.js';
import { ganharDom } from '../src/regras/dons.js';
import { passarPortal } from '../src/regras/objetos.js';
import { metrosAteChefe } from '../src/regras/diretor.js';
import { vidaComum, genteAgora } from '../src/regras/ato.js';
import { perigoDaVida } from '../src/regras/pressao.js';
import { semente } from '../src/regras/util.js';
import { novoSave } from '../src/progresso/progresso.js';
import { MARCHA } from '../src/conteudo/marcha.js';
import { MONTARIAS, correDaMontaria } from '../src/conteudo/montarias.js';
import { PRESSAO } from '../src/conteudo/pressao.js';
import { RITMO } from '../src/conteudo/ritmo.js';
import { TRECHOS } from '../src/conteudo/tarefas.js';
import { DONS } from '../src/conteudo/dons.js';
import { correr, calar, forte, semTela } from '../tools/ajuda-testes.js';

const DT = 1 / 40;
const nova = (monta, sd = 2) => { const v = novoSave(); if (monta) { v.montarias[monta] = 1; v.montaria = monta; } const s = calar(correr(novaPartida({ save: v, rng: semente(sd) }))); s.proxObjeto = 1e9; return s; };
const anda = (s, seg, f) => { for (let q = 0; q < seg / DT; q++) { s.vida = s.S.vida; semTela(s); f?.(q); passo(s, DT); } };

test('a pé e sem ajuda, a corrida continua no passo de sempre', () => {
  const s = nova(); s.proxMonstro = 1e9; const m = metrosAteChefe(s); anda(s, 10); assert.equal(s.marcha, 1); assert.ok(Math.abs(s.dist - 10 * RITMO.corrida) < 1e-6); assert.ok(Math.abs(m - metrosAteChefe(s) - 40) < 0.2);
});

test('toda montaria corre mais pela fase, e quanto mais rara, mais corre', () => {
  const ids = Object.keys(MONTARIAS); for (const id of ids) { const s = nova(id); s.proxMonstro = 1e9; const m = metrosAteChefe(s); anda(s, 8); assert.ok(Math.abs(s.marcha - MONTARIAS[id].corre) < 0.01, id); assert.ok(m - metrosAteChefe(s) > 8 * RITMO.corrida * 1.05, id); }
  assert.equal(Math.max(...ids.map((id) => MONTARIAS[id].corre)), MONTARIAS.leao.corre); assert.ok(MONTARIAS.leao.corre >= 2 && Math.min(...ids.map((id) => MONTARIAS[id].corre)) >= 1.1);
  assert.ok(correDaMontaria('onca', 10) > correDaMontaria('onca', 1)); assert.ok(correDaMontaria('leao', 1e6) < MARCHA.max);
  const conta = (id) => { let n = 0; for (let sd = 1; sd < 5; sd++) { const s = nova(id, sd); anda(s, 30); n += s.nascidos; } return n; }; assert.ok(conta('leao') > conta(null) * 1.6, 'correndo mais, vem mais bicho');
});

test('disparada: acelera por uns segundos, renova, respeita o teto e volta ao passo', () => {
  let avisos = 0; const s = nova(); s.proxMonstro = 1e9; s.fx = new Proxy({}, { get: (_, k) => () => { if (k === 'disparada') avisos++; } });
  assert.equal(disparada(s), true); anda(s, 1); assert.ok(s.marcha > 1.4); assert.equal(disparada(s), false); assert.equal(avisos, 1); anda(s, 8); assert.ok(s.marcha < 1.02);
  disparada(s, 5, 99); assert.equal(marchaAlvo(s), MARCHA.max); anda(s, 3); assert.ok(s.marcha <= MARCHA.max); s.modo = 'limpando'; assert.equal(marchaAlvo(s), 1, 'com o capanga na frente ninguém sai correndo');
});

test('portal Pé na Tábua: dispara na hora em que ela passa e, depois, na chance escrita, a cada monstro morto', () => {
  const s = nova(); passarPortal(s, { id: 1, t: 'portal', g: 'disparada', v: 5, par: 1, x: 0 }); assert.ok(s.disparada > MARCHA.disparada.seg);
  const conta = (v) => { const p = nova(); ganharDom(p, 'disparada', v); let n = 0; for (let k = 0; k < 3000; k++) { p.disparada = 0; p.n = 0; const i = inimigo(p, 0, 0, -9, 0, 0); ferir(p, i, 1e90, 0); if (p.disparada > 0) n++; p.xp = 0; semTela(p); } return n / 3000; };
  assert.ok(Math.abs(conta(20) - 0.2) < 0.03); assert.equal(conta(250), 1); assert.ok(DONS.disparada.desc('9%').includes('9%'));
});

test('correndo mais, o portal ainda dá tempo de levar tiro', () => {
  const tempo = (m) => { const s = nova(); s.proxMonstro = 1e9; s.objetos.push({ id: 1, t: 'bau', x: 4, w: 0.9, hp: 1e9, max: 1e9, z: -25, flash: 0 }); s.x = s.alvo = -4; let t = 0; while (s.objetos.length && t < 60) { s.disparada = m > 1 ? 9 : 0; s.disparadaF = m - 1; passo(s, DT); t += DT; } return t; };
  const a = tempo(1), b = tempo(2); assert.ok(b < a * 0.85 && b > a * 0.6, `${a} ${b}`);
});

test('a escada: a vida do mesmo monstro sobe em todo trecho, mesmo com ela apanhando sem parar', () => {
  for (const apanha of [false, true]) {
    const s = nova(null, 4); forte(s.save, 60); s.vida = s.S.vida; const medias = []; let soma = 0, n = 0, k = `${s.ato}.${s.trecho}`;
    for (let q = 0; q < 40 * 1500 && s.fase === 1 && s.ato < 4; q++) {
      s.vida = s.S.vida; s.S.vida = 1e6; semTela(s); s.tarefa.feito = true; s.cd = 1e9; if (s.escolha) s.escolha.pressa = true; if (apanha) s.perigo = Math.max(0, s.perigo - DT); else { s.ultMorte = s.t; s.folga = 24; }
      for (let i = 0; i < s.n; i++) if (s.ez[i] > (s.eelite[i] ? -14 : -22) && s.ehp[i] > 0) { s.ecasca[i] = 0; ferir(s, i, s.eelite[i] ? s.emax[i] * 0.05 : 1e90, 0); }
      const a = `${s.ato}.${s.trecho}`; if (a !== k) { medias.push(soma / n); soma = n = 0; k = a; } if (s.modo === 'corrida') { soma += vidaComum(s); n++; } passo(s, DT);
    }
    assert.ok(medias.length >= 8, `só ${medias.length}`); for (let i = 1; i < medias.length; i++) assert.ok(medias[i] >= medias[i - 1] * PRESSAO.subida * 0.999, `trecho ${i}: ${medias[i - 1]} → ${medias[i]}`);
    assert.ok(perigoDaVida(s) >= 0);
  }
});

test('o perigo sobe um degrau por trecho, não de uma vez', () => {
  const s = nova(); s.S.vida = 1e12; const p0 = s.perigo; for (let q = 0; q < 40 * RITMO.duracao(1) / TRECHOS * 0.95; q++) { s.vida = s.S.vida; s.S.vida = 1e12; s.tarefa.feito = true; semTela(s); s.n = 0; s.ultMorte = s.t; s.A.flat = 1e9; passo(s, DT); }
  assert.equal(s.trecho, 1); assert.ok(s.perigo > p0 + 1 && s.perigo <= p0 + PRESSAO.porTrecho + 0.1, `${s.perigo}`);
});

test('quem já foi longe encontra a pista cheia desde o primeiro passo', () => {
  const v = novoSave(); v.melhorFase = 2; v.melhorAto = 1; const velha = correr(novaPartida({ save: v, rng: semente(3) })), novata = correr(novaPartida({ save: novoSave(), rng: semente(3) }));
  assert.equal(novata.veterana, 0); assert.equal(velha.veterana, 1); assert.ok(genteAgora(velha) > genteAgora(novata) * 2);
  const s = novaPartida({ save: v, rng: semente(3) }); for (let q = 0; q < 40 * 90 && s.modo === 'runas'; q++) { if (s.escolha) s.escolha.pressa = true; passo(s, DT); } assert.ok(s.n >= 5, `${s.n}`); for (let i = 0; i < s.n; i++) assert.ok(s.ez[i] < -RITMO.vista);
});
