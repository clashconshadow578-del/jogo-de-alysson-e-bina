import test from 'node:test';
import assert from 'node:assert/strict';
import { novaPartida, passo } from '../src/regras/partida.js';
import { pegarReliquia, proximaReliquia, sortearReliquias } from '../src/regras/premios.js';
import { danoTiro, cadencia } from '../src/regras/arma.js';
import { correr, calar, dar, semTela, vencerChefe } from '../tools/ajuda-testes.js';
import { usarPoder } from '../src/regras/ataque.js';
import { inimigo } from '../src/regras/hordas.js';
import { ferir, apanhar } from '../src/regras/dano.js';
import { passarPortal, carregarPortal } from '../src/regras/objetos.js';
import { ATAQUES } from '../src/conteudo/chefes/ataques.js';
import { RUNAS } from '../src/conteudo/runas/index.js';
import { INIMIGOS } from '../src/conteudo/inimigos/index.js';
import { CHEFES } from '../src/conteudo/chefes/index.js';
import { RELIQUIAS } from '../src/conteudo/reliquias.js';
import { BENCAOS } from '../src/conteudo/bencaos/index.js';
import { PISTA } from '../src/conteudo/fases.js';
import { RITMO } from '../src/conteudo/ritmo.js';
import { novoSave } from '../src/progresso/progresso.js';
import { semente } from '../src/regras/util.js';

const nova = (extra = {}, sd = 1) => correr(novaPartida({ save: { ...novoSave(), ...extra }, rng: semente(sd) }));
const rodar = (s, seg) => { for (let i = 0; i < seg * 60 && s.modo !== 'fim'; i++) passo(s, 1 / 60); };

test('cada inimigo comum morto vale exatamente 1 moeda', () => {
  const s = nova();
  for (let k = 0; k < 25; k++) ferir(s, inimigo(s, 0, 0, -20), 1e6, 0);
  assert.equal(s.abates, 25); assert.equal(s.moedas, 25);
});

test('inimigo que passa batido não dá moeda', () => {
  const s = nova(); s.proxOnda = s.proxObjeto = 1e9; calar(s);
  inimigo(s, 0, 4.5, 7.5); rodar(s, 1);
  assert.equal(s.n, 0); assert.equal(s.moedas, 0);
});

test('começo fraco: a pistolinha precisa de mais de um tiro no esqueleto e atira devagar', () => {
  const s = nova({ bencao: 'bina' }); assert.ok(danoTiro(s) < INIMIGOS[0].hp * RITMO.hp(1, 0) * 1.01); assert.ok(cadencia(s) < 1.5); assert.equal(s.lista.length, 0);
});

test('morrer encerra a partida e a Fênix salva uma única vez', () => {
  const s = nova(); pegarReliquia(s, 'fenix');
  apanhar(s, 9999); assert.equal(s.modo, 'corrida'); assert.ok(s.vida > 0);
  apanhar(s, 9999); assert.equal(s.modo, 'fim'); assert.equal(s.vida, 0);
});

test('toda runa de ataque causa dano, com e sem a joia única', () => {
  for (const r of Object.values(RUNAS)) if (r.tiro || r.sempre || r.acertar) for (const joia of [false, true]) {
    const s = nova(); s.proxOnda = s.proxObjeto = 1e9; dar(s, r.id, 1, joia);
    for (let i = 0; i < 40; i++) { const k = inimigo(s, 0, (i % 9) - 4, -7 - (i % 8) * 2); s.ed[k] = 0; s.ev[k] = -3.5; s.ehp[k] = s.emax[k] = 1e6; }
    rodar(s, 14); assert.ok(s.danos[r.idx] > 0, `${r.id} ${joia}`);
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
    for (let q = 0; q < 60 * 12; q++) { s.vida = s.S.vida = 1e9; s.chefe.hp = s.chefe.max * 0.9; passo(s, 1 / 60); }
    assert.ok(s.chefe.ataque >= 2, `${c.id} atacou`); assert.equal(s.chefe.etapa, 1);
    assert.deepEqual(vencerChefe(s, passo, ferir), [1, 2, 3], `${c.id} pulou etapa`); assert.equal(s.modo, 'vitoria'); assert.equal(s.reliquiasPend >= 1, true); assert.equal(s.save.chefeNaVida, i + 1);
    rodar(s, 3.2); assert.equal(s.fase, i + 2); assert.equal(s.modo, 'runas'); assert.ok(s.escolha); semTela(s); s.escolha.pressa = true; rodar(s, 3); assert.equal(s.modo, 'corrida'); assert.ok(s.lista.length >= 1);
  });
});

test('golpes no chão sempre deixam um lugar seguro alcançável', () => {
  for (const id of ['pancada', 'ferrao', 'chuva', 'mare', 'raios', 'tentaculos', 'olhar', 'quicar', 'garra', 'bote']) for (let sd = 1; sd <= 60; sd++) {
    const s = nova({}, sd); const b = { x: 0, z: -21, r: 2.5, furia: true, seq: null }; s.x = (s.rng() * 2 - 1) * 4;
    ATAQUES[id](s, b, 10, -18); if (b.seq) b.seq.fn(0);
    let livre = false; const alcance = s.perigos[0].T * 15;
    for (let x = -PISTA + 0.7; x <= PISTA - 0.7; x += 0.1) if (Math.abs(x - s.x) < alcance && s.perigos.every((p) => Math.abs(x - p.x) >= p.w + 0.35)) livre = true;
    assert.ok(livre, `${id} semente ${sd}`);
  }
});

test('todas as relíquias podem ser pegas e acabam', () => {
  const s = nova(); for (let i = 0; i < 50; i++) pegarReliquia(s, sortearReliquias(s, 3)[0]);
  assert.equal(Object.keys(s.reliquias).length, Object.keys(RELIQUIAS).length); assert.deepEqual(sortearReliquias(s, 3), []); rodar(s, 5);
});

const portal = (g, v) => ({ id: 7, t: 'portal', g, v, falta: RITMO.portal[g].tiros(0), sobe: 0, par: 1, x: 0, w: 2.45, z: -9, hp: 0, flash: 0 });
test('portal sobe enquanto leva tiro, sem limite, e conta tudo ao atravessar', () => {
  const s = nova(), p = portal('dano', 2.4), dano = s.S.dano; let antes = 0;
  for (let k = 0; k < 6; k++) { for (let i = 0; i < 9000; i++) carregarPortal(s, p); assert.ok(p.v > antes + 1.5, `parou em ${p.v}`); antes = p.v; }
  passarPortal(s, p); assert.equal(s.joias.dano.v, p.v); assert.ok(s.S.dano > dano * 1.2);
});

test('cada tiro conta um, o que falta bate com o que aparece, e dano e cadência sobem de 0,3 em 0,3', () => {
  for (const g of ['dano', 'cad', 'ult', 'vida']) {
    const s = nova(), p = portal(g, 2.4); let q = p.falta; assert.ok(q > 1);
    for (let n = 1; n < 8; n++) { for (; q > 1; q--) { carregarPortal(s, p); assert.equal(p.falta, q - 1); assert.equal(p.sobe, n - 1); } carregarPortal(s, p); assert.equal(p.sobe, n); assert.ok(Math.abs(p.v - 2.4 - 0.3 * n) < 1e-6); q = p.falta; }
    const antes = s.S[g]; passarPortal(s, p); assert.ok(s.S[g] > antes);
  }
  const s = nova(), m = portal('dano', -0.3); for (let i = m.falta; i > 0; i--) carregarPortal(s, m); assert.equal(m.v, 0.3); // de negativo vai para positivo
  for (const g in RITMO.portal) for (let n = 0; n < 200; n++) assert.ok(RITMO.portal[g].tiros(n + 1) >= RITMO.portal[g].tiros(n));
  const tipos = new Set(), b = nova(); for (let i = 0; i < 900; i++) { b.proxOnda = 1e9; b.nObjeto = 0; b.proxObjeto = 0; b.ft = 1; b.objetos.length = 0; passo(b, 1 / 60); for (const o of b.objetos) { tipos.add(o.g); if (o.g === 'dano' && o.v > 0) assert.ok(o.v < 4); } }
  assert.deepEqual([...tipos].sort(), ['arm', 'cad', 'cura', 'dano', 'regen', 'ult', 'vida']);
});

test('não dá para passar entre os dois portais sem pegar nenhum', () => {
  for (const x of [0, -0.04, 0.04, 4.3, -4.3]) {
    const s = nova(); s.proxOnda = s.proxObjeto = 1e9; calar(s); s.x = s.alvo = x;
    for (const lado of [-2.5, 2.5]) s.objetos.push({ id: s.prox++, t: 'portal', g: 'arm', v: 3, falta: 10, sobe: 0, par: 99, x: lado, w: 2.45, z: -3, hp: 0, flash: 0 });
    rodar(s, 2); assert.equal(s.S.arm, 3, `x=${x}`); assert.equal(s.objetos.length, 0);
  }
});

test('só relíquia de chefão concorre a ficar, e a guardada já começa valendo', () => {
  const s = nova(); s.reliquiasPend = 2; s.reliquiasChefe = 1;
  const a = proximaReliquia(s); assert.equal(a.doChefe, true); pegarReliquia(s, a.ids[0], a.doChefe);
  const b = proximaReliquia(s); assert.equal(b.doChefe, false); pegarReliquia(s, b.ids[0], b.doChefe);
  assert.deepEqual(s.doChefe, [a.ids[0]]); assert.equal(s.reliquiasPend, 0);
  const n = nova({ reliquias: ['halter', 'megafone'] }), limpa = nova();
  assert.ok(n.reliquias.halter && n.S.dano > limpa.S.dano); assert.deepEqual(n.trazidas, ['halter', 'megafone']); assert.deepEqual(n.doChefe, []);
});

test('partida longa com tudo ligado não estoura nem gera número inválido', () => {
  const s = nova({ caos: 3 }, 9); for (const id in RUNAS) dar(s, id, 3, true); for (const id in RELIQUIAS) pegarReliquia(s, id);
  for (let q = 0; q < 60 * 200; q++) {
    s.vida = s.S.vida; semTela(s); s.alvo = Math.sin(q / 50) * 4; usarPoder(s); passo(s, 1 / 60);
    if (q % 300 === 0) { assert.ok(Number.isFinite(s.moedas + s.danoTotal + s.xp + s.dps + s.x)); for (let i = 0; i < s.n; i++) assert.ok(Number.isFinite(s.ex[i] + s.ez[i] + s.ehp[i])); }
  }
});
