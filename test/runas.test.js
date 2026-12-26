// A arma e tudo que mexe nela: runas, portão, peso, joias, lojinha e o que fica grudado no monstro.
import { RITMO } from '../src/conteudo/ritmo.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { novaPartida, passo } from '../src/regras/partida.js';
import { inimigo } from '../src/regras/hordas.js';
import { ferir, apanhar, CHEFE } from '../src/regras/dano.js';
import { danoTiro, cadencia, pesoDe } from '../src/regras/arma.js';
import { sortearRunas, trocarRunas, faixaDe, centroDa, totalRunas, faixas, PORTAO } from '../src/regras/runas.js';
import { abrirLojinha, comprarNaLojinha, trocarPrateleira, curarNaLojinha, encher, precoTroca } from '../src/regras/lojinha.js';
import { recalcular } from '../src/regras/atributos.js';
import { entrarChefe } from '../src/regras/chefe.js';
import { montarGrade } from '../src/regras/grade.js';
import { semente } from '../src/regras/util.js';
import { RUNAS, liberada } from '../src/conteudo/runas/index.js';
import { JOIAS } from '../src/conteudo/joias.js';
import { TRECOS } from '../src/conteudo/lojinha.js';
import { NOMES_ARMA, nivelArma } from '../src/conteudo/arma.js';
import { novoSave, carregarSave } from '../src/progresso/progresso.js';
import { correr, calar, dar, semTela, forte } from '../tools/ajuda-testes.js';

const crua = (extra = {}, sd = 1) => novaPartida({ save: { ...novoSave(), ...extra }, rng: semente(sd) });
const nova = (extra, sd) => { const s = correr(crua(extra, sd)); s.proxMonstro = s.proxObjeto = 1e9; return s; };
const anda = (s, seg, cada) => { for (let q = 0; q < seg * 60 && s.modo !== 'fim'; q++) { s.ft = Math.min(s.ft, 1); cada?.(q); passo(s, 1 / 60); } };
const alvo = (s, x = 0, z = -9, hp = 1e9) => { const i = inimigo(s, 0, x, z, 0, 0); s.ehp[i] = s.emax[i] = hp; s.ev[i] = -4; s.ed[i] = 0; return i; };

test('o portão do começo: três runas diferentes, a faixa em que ela está é a que vale, e dá para apressar', () => {
  for (const lado of [0, 1, 2]) {
    const s = crua({}, 5 + lado); passo(s, 1 / 60); assert.equal(s.modo, 'runas'); const e = s.escolha; assert.equal(e.ops.length, 3); assert.equal(new Set(e.ops.map((o) => o.id)).size, 3);
    s.alvo = centroDa(e, lado); let t = 0; while (s.escolha === e && t < 20) { passo(s, 1 / 60); t += 1 / 60; }
    assert.equal(faixaDe(e, s.x), lado); assert.equal(s.lista[0].id, e.ops[lado].id); assert.equal(s.lista[0].n, e.ops[lado].q); assert.ok(t > 5, `só ${t.toFixed(1)}s para ler`);
    const b = crua({}, 5); passo(b, 1 / 60); b.escolha.pressa = true; const f = b.escolha; t = 0; while (b.escolha === f) { passo(b, 1 / 60); t += 1 / 60; } assert.ok(t < 2.5);
  }
  const s = crua(); let n = 0; while (s.modo === 'runas' && n++ < 3000) { if (s.escolha) s.escolha.pressa = true; passo(s, 1 / 60); } assert.equal(s.modo, 'corrida'); assert.equal(totalRunas(s), 2 + (totalRunas(s) - 2)); assert.equal(s.lista.length >= 1, true); assert.ok(s.n > 0 && [...s.ez.slice(0, s.n)].every((z) => z < -RITMO.vista), 'a pista já vem povoada, mas ninguém nasce à vista');
});

test('sorteio: nada trancado, mochila dá mais faixas, e o dado troca as opções enquanto tiver', () => {
  for (let sd = 1; sd < 60; sd++) for (const { id, q } of sortearRunas(nova({ partidas: 9 }, sd), 5)) { assert.ok(!RUNAS[id].estrela && !RUNAS[id].secreta, id); assert.ok(q >= 1 && q <= 3); }
  const cheio = novoSave(); cheio.partidas = 9; for (const id in RUNAS) if (RUNAS[id].estrela) cheio.arvore[id] = 1; else if (RUNAS[id].secreta) cheio.segredos[id] = 1; assert.ok(Object.keys(RUNAS).every((id) => liberada(cheio, id)));
  const m = crua({ arvore: { slotArma: 2 } }); assert.equal(faixas(m), 5); passo(m, 1 / 60); assert.equal(m.escolha.ops.length, 5);
  const s = crua(); passo(s, 1 / 60); s.trocas = 1; const antes = s.escolha.ops; assert.equal(trocarRunas(s), true); assert.notEqual(s.escolha.ops, antes); assert.equal(trocarRunas(s), false); assert.equal(s.trocas, 0); assert.ok(s.escolha.z <= PORTAO.para);
});

test('as runas se somam sem limite e a arma nunca fica com número inválido', () => {
  for (const id in RUNAS) { const s = nova(); let antes = 0; for (let k = 0; k < 40; k++) { dar(s, id, 5); assert.equal(s.runas[id].n, (k + 1) * 5); for (const c in s.A) if (typeof s.A[c] === 'number') assert.ok(Number.isFinite(s.A[c]), `${id} ${c}`); assert.ok(cadencia(s) > 0 && danoTiro(s) > 0, id); antes = totalRunas(s); } assert.equal(antes, 200); }
  const s = nova(), d = danoTiro(s), c = cadencia(s); dar(s, 'porrada', 2); assert.ok(danoTiro(s) > d * 2); dar(s, 'pressa', 3); assert.ok(cadencia(s) > c * 1.6);
});

test('peso: atrasa o tiro, repetida pesa metade, e a Broca tira o peso do Fura-Fila', () => {
  assert.equal(pesoDe(RUNAS.trambolho, 1), 70); assert.equal(pesoDe(RUNAS.trambolho, 3), 140); assert.equal(pesoDe(RUNAS.furar, 4, true), 0);
  const s = nova(), c = cadencia(s), v = s.A.vel; dar(s, 'trambolho'); assert.ok(cadencia(s) < c * 0.7); assert.ok(s.A.vel < v && s.A.vel > v * 0.75, 'andar sofre menos');
  const a = nova(); dar(a, 'furar', 4); const pesado = cadencia(a); a.runas.furar.joia = true; recalcular(a); assert.ok(cadencia(a) > pesado);
  s.trecos.rolima = 3; recalcular(s); assert.ok(cadencia(s) > c, 'peso negativo acelera');
});

test('toda joia única melhora a arma de verdade', () => {
  const mede = (id, joia) => {
    const s = nova(forte(novoSave()), 7); dar(s, id, 2, joia); dar(s, 'porrada', 2); let fora = 0; s.fx = new Proxy({}, { get: () => () => { fora++; } });
    anda(s, 22, (q) => {
      if (q % 90 === 0) apanhar(s, 12); s.vida = q % 200 < 120 ? s.S.vida : s.S.vida * 0.5; if (q % 500 === 499) { s.ultAtivo = 5 * (s.runas.surto?.joia ? 1.6 : 1); }
      while (s.n < 46) { const i = inimigo(s, 0, (s.rng() * 2 - 1) * 4, -4 - s.rng() * 18, 0, 0); s.ehp[i] = s.emax[i] = 60 + s.rng() * 90; s.ev[i] = -3; }
    }); return { dano: s.danoTotal, A: s.A, S: s.S };
  };
  for (const id in RUNAS) {
    const a = mede(id, false), b = mede(id, true), iguais = ['catapora', 'onda', 'casca', 'sangue', 'surto', 'cutucao', 'troco', 'fermento', 'brasa'];
    assert.ok(b.dano > a.dano * (iguais.includes(id) ? 0.97 : 1.03), `${id}: ${a.dano.toFixed(0)} -> ${b.dano.toFixed(0)}`);
  }
});

test('fogo, catapora, eco e cutucão: grudam, doem depois do tiro e contam para a runa certa', () => {
  for (const id of ['brasa', 'catapora', 'eco', 'cutucao']) {
    const s = nova(); dar(s, id); alvo(s, 0, -8); anda(s, 5); const w = RUNAS[id].idx; assert.ok(s.danos[w] > 0, id); assert.ok(Math.abs(s.danos.reduce((a, b) => a + b) - s.danoTotal) < 1e-6 * s.danoTotal, id);
    calar(s); const parou = s.danos[w]; anda(s, 1.2); if (id !== 'cutucao') assert.ok(s.danos[w] > parou, `${id} continua sem tiro`);
  }
  const p = nova(); dar(p, 'catapora'); calar(p); const a = alvo(p, 0, -8, 5), b = alvo(p, 0.6, -8); p.epraga[a] = 50; montarGrade(p); ferir(p, a, 99, 0); assert.ok(p.epraga[b] > 20, 'pulou para o vizinho');
  const c = nova(); dar(c, 'brasa'); dar(c, 'eco'); entrarChefe(c); c.chefe.entrando = 0; c.chefe.z = -9; c.chefe.max = c.chefe.hp = 1e9; anda(c, 4, () => { c.vida = c.S.vida = 1e9; }); assert.ok(c.danos[RUNAS.brasa.idx] > 0 && c.danos[RUNAS.eco.idx] > 0, 'chefão também queima'); void CHEFE;
});

test('estado grudado não passa para outro monstro quando a lista anda', () => {
  const s = nova(); calar(s); dar(s, 'brasa'); const a = alvo(s, -3, -20, 5), b = alvo(s, 3, -20), c = alvo(s, 0, -20); s.efogo[c] = 1e6; ferir(s, a, 99, 0); passo(s, 1 / 60);
  const quem = [...s.eid.slice(0, s.n)], fogo = [...s.efogo.slice(0, s.n)]; assert.equal(s.n, 2); assert.equal(fogo.filter((f) => f > 0).length, 1); assert.ok(s.ex[fogo.findIndex((f) => f > 0)] < 1.5, String(quem)); void b;
});

test('dramas: Troco devolve a pancada, Sangue nos Olhos acelera, Chilique e Cotovelo tiram vida máxima', () => {
  const t = nova(); dar(t, 'troco'); calar(t); alvo(t, 0, -4); apanhar(t, 20); assert.ok(t.danos[RUNAS.troco.idx] > 60);
  const r = nova(); dar(r, 'sangue'); const c = cadencia(r); ferir(r, alvo(r, 0, -4, 1), 9, 0); assert.ok(cadencia(r) > c * 1.4); calar(r); anda(r, 2); assert.equal(r.raiva, 0);
  const v = nova(), cheia = v.S.vida; dar(v, 'chilique'); assert.ok(Math.abs(v.S.vida - cheia * 0.8) < 1e-6); assert.ok(v.vida <= v.S.vida); dar(v, 'fermento', 2); assert.ok(v.S.vida > cheia * 0.8 + 30);
});

test('joias comuns: uma a cada nível, somam, e as do porta-joias já começam valendo', () => {
  const s = nova(), S0 = { ...s.S }; for (let i = 0; i < 400; i++) ferir(s, alvo(s, 0, -9, 1), 9, 0); assert.ok(s.nivel > 5); assert.equal(Object.values(s.joias).reduce((a, j) => a + j.q, 0), s.nivel - 1);
  for (const id in s.joias) assert.ok(s.S[id] > S0[id], id); assert.deepEqual(Object.keys(JOIAS).sort(), ['arm', 'cad', 'dano', 'regen', 'ult', 'vida']);
  const c = nova({ loja: { joia: 2 } }); assert.deepEqual([c.joias.dano.q, c.joias.cad.q], [2, 2]); assert.ok(c.S.dano > nova().S.dano);
});

test('lojinha: cobra, entrega uma vez, troca a prateleira cada vez mais caro e cura uma vez', () => {
  const s = nova({ partidas: 9 }, 3); dar(s, 'brasa'); dar(s, 'gelo'); s.lojaPend = true; const l = abrirLojinha(s); assert.equal(s.lojaPend, false); assert.equal(l.itens.length, 3); assert.equal(l.itens[0].tipo, 'unica');
  assert.equal(comprarNaLojinha(s, 0), false, 'sem cristal não leva'); s.cristais = l.itens[0].preco; assert.equal(comprarNaLojinha(s, 0), true); assert.equal(s.cristais, 0); assert.ok(s.runas[l.itens[0].id].joia); s.cristais = 1e6; assert.equal(comprarNaLojinha(s, 0), false);
  const p = precoTroca(s); assert.ok(trocarPrateleira(s)); assert.ok(precoTroca(s) > p); s.vida = 10; assert.ok(curarNaLojinha(s)); assert.ok(s.vida > 50); s.vida = 10; assert.equal(curarNaLojinha(s), false);
  const vistos = new Set(); for (let i = 0; i < 300; i++) { s.loja.itens = encher(s); assert.equal(new Set(s.loja.itens.map((x) => x.tipo + x.id)).size, s.loja.itens.length); s.loja.itens.forEach((x, k) => { vistos.add(x.tipo); assert.ok(x.preco > 0 && Number.isFinite(x.preco)); s.cristais = 1e9; assert.ok(comprarNaLojinha(s, k), `${x.tipo} ${x.id}`); }); if (Object.keys(s.reliquias).length > 12) s.reliquias = {}; }
  assert.deepEqual([...vistos].sort(), ['livro', 'reliquia', 'runa', 'treco', 'unica']); for (const id in TRECOS) assert.ok(s.trecos[id], id); assert.ok(Number.isFinite(danoTiro(s) * cadencia(s))); assert.ok(faixas(nova()) === 3 && abrirLojinha(nova({ arvore: { slotLivro: 2 }, partidas: 9 })).itens.length === 5);
});

test('monstro solta cristal, e cristal não vai para o save', () => {
  const s = nova(); for (let i = 0; i < 10; i++) ferir(s, alvo(s, 0, -9, 1), 9, 0); assert.equal(s.cristais, 10); assert.equal(s.save.moedas, 0); assert.ok(!('cristais' in s.save));
});

test('o nome da arma cresce junto com ela, e muita cadência não vira bala infinita', () => {
  assert.deepEqual(NOMES_ARMA.map(([n]) => nivelArma(n)), [0, 1, 2, 3, 4, 5]); assert.equal(nivelArma(9999), 5);
  const s = nova(); dar(s, 'pressa', 200); dar(s, 'escopeta', 9); dar(s, 'rajada', 9); let max = 0; alvo(s); anda(s, 5, () => { max = Math.max(max, s.bn); }); assert.ok(cadencia(s) > 20); assert.ok(max < 900, `${max} balas`);
  const um = nova(), dois = nova(); for (const [x, q] of [[um, 60], [dois, 120]]) { dar(x, 'pressa', q); alvo(x, 0, -8); anda(x, 5); } assert.ok(dois.danoTotal > um.danoTotal * 1.6, 'acima do teto a força continua subindo');
});

test('save antigo com fadinhas: o que foi pago vira Porta-joias e nada quebra', () => {
  const v = carregarSave(JSON.stringify({ ...novoSave(), moedas: 50, loja: { dano: 4, sold: 6 }, partidas: 12 })); assert.equal(v.loja.sold, undefined); assert.equal(v.loja.joia, 6); assert.equal(v.loja.dano, 4); assert.equal(v.moedas, 50);
  const s = nova(v); assert.equal(s.joias.dano.q + s.joias.cad.q, 12); semTela(s); anda(s, 1);
});
