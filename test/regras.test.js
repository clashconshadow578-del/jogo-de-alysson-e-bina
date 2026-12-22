import { ganharFadas, perderFadas } from '../src/regras/fadas.js';
import { PRECO_FUSAO, FORCA_FUSAO } from '../src/conteudo/fadas.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { novaPartida, passo } from '../src/regras/partida.js';
import { sortearCartas, escolher, addArma, pegarReliquia, proximaReliquia, sortearReliquias } from '../src/regras/cartas.js';
import { usarPoder } from '../src/regras/ataque.js';
import { inimigo } from '../src/regras/hordas.js';
import { ferir, apanhar } from '../src/regras/dano.js';
import { passarPortal, carregarPortal } from '../src/regras/objetos.js';
import { ATAQUES } from '../src/conteudo/chefes/ataques.js';
import { ARMAS } from '../src/conteudo/armas/index.js';
import { INIMIGOS } from '../src/conteudo/inimigos/index.js';
import { CHEFES } from '../src/conteudo/chefes/index.js';
import { RELIQUIAS } from '../src/conteudo/reliquias.js';
import { BENCAOS } from '../src/conteudo/bencaos/index.js';
import { PISTA } from '../src/conteudo/fases.js';
import { RITMO } from '../src/conteudo/ritmo.js';
import { novoSave } from '../src/progresso/progresso.js';
import { semente } from '../src/regras/util.js';

const nova = (extra = {}, sd = 1) => novaPartida({ save: { ...novoSave(), ...extra }, rng: semente(sd) });
const rodar = (s, seg) => { for (let i = 0; i < seg * 60 && s.modo !== 'fim'; i++) passo(s, 1 / 60); };

const totalFadas = (s) => { let t = s.soldados + s.fadaCarga; for (let n = 0; n < s.fadaNivel; n++) t += PRECO_FUSAO(n); return t; };

test('cada inimigo comum morto vale exatamente 1 moeda', () => {
  const s = nova();
  for (let k = 0; k < 25; k++) ferir(s, inimigo(s, 0, 0, -20), 1e6, 0);
  assert.equal(s.abates, 25); assert.equal(s.moedas, 25);
});

test('inimigo que passa batido não dá moeda', () => {
  const s = nova(); s.proxOnda = s.proxObjeto = 1e9; s.armas = [];
  inimigo(s, 0, 4.5, 7.5); rodar(s, 1);
  assert.equal(s.n, 0); assert.equal(s.moedas, 0);
});

test('começo fraco: a pistolinha precisa de mais de um tiro no esqueleto', () => {
  const s = nova({ bencao: 'bina' });
  assert.ok(ARMAS.pistola.base.dano * s.S.dano < INIMIGOS[0].hp);
  assert.ok(ARMAS.pistola.base.cad < 1.5);
});

test('morrer encerra a partida e a Fênix salva uma única vez', () => {
  const s = nova(); pegarReliquia(s, 'fenix');
  apanhar(s, 9999); assert.equal(s.modo, 'corrida'); assert.ok(s.vida > 0);
  apanhar(s, 9999); assert.equal(s.modo, 'fim'); assert.equal(s.vida, 0);
});

test('todas as armas causam dano', () => {
  for (const id in ARMAS) {
    const s = nova(); s.proxOnda = s.proxObjeto = 1e9; s.armas = []; addArma(s, id);
    for (let i = 0; i < 40; i++) { const k = inimigo(s, 0, (i % 9) - 4, -3 - (i % 8) * 2); s.ed[k] = 0; s.ehp[k] = 1e6; }
    rodar(s, 5); assert.ok(s.armas[0].total > 0, id);
  }
});

test('os dois poderes funcionam e só quando carregados', () => {
  for (const id in BENCAOS) {
    const s = nova({ bencao: id }); assert.equal(usarPoder(s), false);
    s.ult = 1; assert.equal(usarPoder(s), true); assert.ok(s.ultAtivo > 0); rodar(s, 1);
  }
});

test('todo chefão entra, ataca, morre e a próxima fase começa', () => {
  CHEFES.forEach((c, i) => {
    const s = nova({}, i + 3); s.fase = i + 1; s.ato = 5; s.modo = 'limpando'; s.pausaFase = 0; rodar(s, 0.1);
    assert.equal(s.chefe.d.id, c.id);
    for (let q = 0; q < 60 * 14; q++) { s.vida = s.S.vida = 1e9; s.chefe.hp = s.chefe.max * (q > 420 ? 0.3 : 0.9); passo(s, 1 / 60); }
    assert.ok(s.chefe.ataque >= 3, `${c.id} atacou`); assert.ok(s.chefe.furia);
    ferir(s, -1, 1e30, 0); assert.equal(s.modo, 'vitoria'); assert.equal(s.reliquiasPend >= 1, true); assert.equal(s.save.chefeNaVida, i + 1);
    rodar(s, 3.2); assert.equal(s.fase, i + 2); assert.equal(s.modo, 'corrida');
  });
});

test('golpes no chão sempre deixam um lugar seguro alcançável', () => {
  for (const id of ['pancada', 'ferrao', 'chuva', 'mare', 'raios', 'tentaculos', 'olhar', 'quicar']) for (let sd = 1; sd <= 60; sd++) {
    const s = nova({}, sd); const b = { x: 0, z: -21, r: 2.5, furia: true, seq: null }; s.x = (s.rng() * 2 - 1) * 4;
    ATAQUES[id](s, b, 10, -18); if (b.seq) b.seq.fn(0);
    let livre = false; const alcance = s.perigos[0].T * 15;
    for (let x = -PISTA + 0.7; x <= PISTA - 0.7; x += 0.1) if (Math.abs(x - s.x) < alcance && s.perigos.every((p) => Math.abs(x - p.x) >= p.w + 0.35)) livre = true;
    assert.ok(livre, `${id} semente ${sd}`);
  }
});

test('cartas: sem repetição, respeitam os espaços e não oferecem arma trancada', () => {
  for (let sd = 1; sd <= 40; sd++) {
    const s = nova({}, sd);
    for (let k = 0; k < 40; k++) {
      s.pendentes = 1; const c = sortearCartas(s); assert.ok(c.length >= 3);
      assert.equal(new Set(c.map((x) => x.tipo.slice(0, 5) + x.id)).size, c.length);
      assert.ok(!c.some((x) => (ARMAS[x.id]?.estrela || ARMAS[x.id]?.secreta) && x.tipo === 'arma')); escolher(s, c[k % c.length]);
    }
    assert.ok(s.armas.length <= 4 && Object.keys(s.livros).length <= 4);
    for (const w of s.armas) for (const k of ['dano', 'cad', 'tam', 'proj', 'perf']) assert.ok(Number.isFinite(w[k]));
  }
});

test('todas as relíquias podem ser pegas e acabam', () => {
  const s = nova(); for (let i = 0; i < 50; i++) pegarReliquia(s, sortearReliquias(s, 3)[0]);
  assert.equal(Object.keys(s.reliquias).length, Object.keys(RELIQUIAS).length); assert.deepEqual(sortearReliquias(s, 3), []); rodar(s, 5);
});

test('portal soma e tira fadinhas, sem ficar negativo', () => {
  const s = nova(); passarPortal(s, { g: 'sold', v: 5, par: 1 }); assert.equal(s.soldados, 5);
  passarPortal(s, { g: 'sold', v: -9, par: 2 }); assert.equal(s.soldados, 0);
});

test('no máximo 10 fadinhas em campo: as extras se fundem e o preço sobe a cada 2 fusões', () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5].map(PRECO_FUSAO), [5, 5, 10, 10, 15, 15]);
  const s = nova(); ganharFadas(s, 14); assert.deepEqual([s.soldados, s.fadaCarga, s.fadaNivel], [10, 4, 0]);
  ganharFadas(s, 1); assert.deepEqual([s.soldados, s.fadaCarga, s.fadaNivel], [10, 0, 1]);
  ganharFadas(s, 5); assert.equal(s.fadaNivel, 2); ganharFadas(s, 9); assert.equal(s.fadaNivel, 2); ganharFadas(s, 1); assert.equal(s.fadaNivel, 3);
  ganharFadas(s, 24000); assert.equal(s.soldados, 10); assert.equal(totalFadas(s), 24030);
  for (let n = 0; n < 200; n++) assert.ok(FORCA_FUSAO(n + 1) > FORCA_FUSAO(n));
});

test('fusão aumenta o dano, e perder fadinha gasta a carga antes e não baixa o nível', () => {
  const dps = (q) => { const s = nova(); s.proxOnda = s.proxObjeto = 1e9; s.armas = []; ganharFadas(s, q); let d = 0; for (let i = 0; i < 60; i++) { passo(s, 1 / 30); for (let b = 0; b < s.bn; b++) d = Math.max(d, s.bd[b]); assert.ok(s.soldados <= 10); } return d; };
  assert.ok(dps(15) > dps(10) * 1.5); assert.ok(dps(20) > dps(15));
  const s = nova(); ganharFadas(s, 18); assert.equal(perderFadas(s, 5), 5); assert.deepEqual([s.soldados, s.fadaCarga, s.fadaNivel], [8, 0, 1]);
  assert.equal(perderFadas(s, 99), 8); assert.deepEqual([s.soldados, s.fadaNivel], [0, 1]); assert.equal(perderFadas(s, 3), 0);
});

const portal = (g, v) => ({ id: 7, t: 'portal', g, v, falta: RITMO.portal[g].tiros(0), sobe: 0, par: 1, x: 0, w: 2.45, z: -9, hp: 0, flash: 0 });
test('portal sobe enquanto leva tiro, sem limite, e conta tudo ao atravessar', () => {
  const s = nova(), p = portal('sold', 1); let antes = 0;
  for (let k = 0; k < 6; k++) { for (let i = 0; i < 9000; i++) carregarPortal(s, p); assert.ok(p.v > antes + 3, `parou em ${p.v}`); antes = p.v; }
  passarPortal(s, p); assert.equal(totalFadas(s), p.v); assert.equal(s.soldados, 10);
});

test('cada tiro conta um, o que falta bate com o que aparece, e dano e cadência sobem de 0,3 em 0,3', () => {
  for (const g of ['dano', 'cad']) {
    const s = nova(), p = portal(g, 2.4); let q = p.falta; assert.ok(q > 1);
    for (let n = 1; n < 8; n++) { for (; q > 1; q--) { carregarPortal(s, p); assert.equal(p.falta, q - 1); assert.equal(p.sobe, n - 1); } carregarPortal(s, p); assert.equal(p.sobe, n); assert.ok(Math.abs(p.v - 2.4 - 0.3 * n) < 1e-6); q = p.falta; }
    const antes = s.S[g]; passarPortal(s, p); assert.ok(s.S[g] > antes);
  }
  const s = nova(), m = portal('dano', -0.3); for (let i = m.falta; i > 0; i--) carregarPortal(s, m); assert.equal(m.v, 0.3); // de negativo vai para positivo
  for (const g in RITMO.portal) for (let n = 0; n < 200; n++) assert.ok(RITMO.portal[g].tiros(n + 1) >= RITMO.portal[g].tiros(n));
  const b = nova(); b.proxOnda = 1e9; b.proxObjeto = 0; for (let i = 0; i < 400; i++) { b.nObjeto = 0; b.proxObjeto = 0; b.objetos.length = 0; passo(b, 1 / 60); for (const o of b.objetos) if (o.g === 'sold' && o.v > 0) assert.equal(o.v, 1); }
});

test('não dá para passar entre os dois portais sem pegar nenhum', () => {
  for (const x of [0, -0.04, 0.04, 4.3, -4.3]) {
    const s = nova(); s.proxOnda = s.proxObjeto = 1e9; s.armas = []; s.x = s.alvo = x;
    for (const lado of [-2.5, 2.5]) s.objetos.push({ id: s.prox++, t: 'portal', g: 'sold', v: 3, falta: 10, sobe: 0, par: 99, x: lado, w: 2.45, z: -3, hp: 0, flash: 0 });
    rodar(s, 2); assert.equal(s.soldados, 3, `x=${x}`); assert.equal(s.objetos.length, 0);
  }
});

test('só relíquia de chefão concorre a ficar, e a guardada já começa valendo', () => {
  const s = nova(); s.reliquiasPend = 2; s.reliquiasChefe = 1;
  const a = proximaReliquia(s); assert.equal(a.doChefe, true); pegarReliquia(s, a.ids[0], a.doChefe);
  const b = proximaReliquia(s); assert.equal(b.doChefe, false); pegarReliquia(s, b.ids[0], b.doChefe);
  assert.deepEqual(s.doChefe, [a.ids[0]]); assert.equal(s.reliquiasPend, 0);
  const n = nova({ reliquias: ['halter', 'megafone'] }), limpa = nova();
  assert.ok(n.reliquias.halter && n.S.dano > limpa.S.dano); assert.equal(n.soldados, 6); assert.deepEqual(n.doChefe, []);
});

test('partida longa com tudo ligado não estoura nem gera número inválido', () => {
  const s = nova({ caos: 3 }, 9); for (const id in ARMAS) if (id !== 'pistola') addArma(s, id); for (const id in RELIQUIAS) pegarReliquia(s, id);
  for (let q = 0; q < 60 * 200; q++) {
    s.vida = s.S.vida; while (s.pendentes > 0) escolher(s, sortearCartas(s)[0]); s.alvo = Math.sin(q / 50) * 4; usarPoder(s); passo(s, 1 / 60);
    if (q % 300 === 0) { assert.ok(Number.isFinite(s.moedas + s.danoTotal + s.xp + s.dps + s.x)); for (let i = 0; i < s.n; i++) assert.ok(Number.isFinite(s.ex[i] + s.ez[i] + s.ehp[i])); }
  }
});
