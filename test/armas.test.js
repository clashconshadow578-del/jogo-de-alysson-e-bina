// Armas iniciais, armas de chefão, personagens e o Escorpião Rei.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { novaPartida, passo } from '../src/regras/partida.js';
import { semente } from '../src/regras/util.js';
import { inimigo } from '../src/regras/hordas.js';
import { danoTiro, cadencia } from '../src/regras/arma.js';
import { apanhar, matar } from '../src/regras/dano.js';
import { sortearArma } from '../src/regras/armas.js';
import { entrarChefe, matarChefe } from '../src/regras/chefe.js';
import { INIMIGOS, T } from '../src/conteudo/inimigos/index.js';
import { ARMAS, ARMA_DE, NIVEL, QUEDA, chanceDaArma } from '../src/conteudo/armas/index.js';
import { ESTRELAS } from '../src/conteudo/armas/estrelas.js';
import { TROFEUS } from '../src/conteudo/armas/trofeus.js';
import { HEROINAS } from '../src/conteudo/heroinas.js';
import { CHEFES } from '../src/conteudo/chefes/index.js';
import { novoSave, carregarSave, rebirth } from '../src/progresso/progresso.js';
import { comprarArma, custoDaArma, escolherArma, receberArma, nivelDaArma, comprarHeroina, escolherHeroina, heroinaLivre } from '../src/progresso/arsenal.js';

const com = (arma, heroina = 'prilili', nivel = 1, fx) => { const save = novoSave(); save.armas[arma] = nivel; save.arma = arma; save.heroina = heroina; save.melhorFase = 9; const s = novaPartida({ save, rng: semente(7), ...(fx && { fx }) }); s.modo = 'corrida'; s.proxMonstro = s.proxObjeto = 1e9; s.escolha = null; s.portoes = 0; return s; };
const espiao = () => { const viu = []; return [viu, new Proxy({}, { get: (_, nome) => (...a) => { viu.push([nome, ...a]); } })]; };
const alvo = (s, x, z, hp = 1e6, tipo = 0) => { const i = inimigo(s, tipo, x, z, 0, 0); s.ehp[i] = s.emax[i] = hp; s.ev[i] = -4; return i; };
const anda = (s, t, cada) => { for (let k = 0; k < t * 60; k++) { s.proxMonstro = s.proxObjeto = 1e9; cada?.(k); passo(s, 1 / 60); } };

test('toda arma atira, acerta e a skill dela sai (com aviso para a tela)', () => {
  for (const id in ARMAS) {
    const [viu, fx] = espiao(), s = com(id, 'prilili', 1, fx); s.vida = s.S.vida = 1e9;
    for (let k = 0; k < 6; k++) alvo(s, (k % 3 - 1) * 1.4, -6 - k * 0.7); anda(s, 9, (k) => { if (k % 90 === 0) alvo(s, 0.5, -5, 1); });
    assert.ok(s.danos[0] > 0, `${id} não acertou`); assert.ok(viu.some((v) => v[0] === 'disparo' && v[3] === id), id); assert.ok(Number.isFinite(s.danoTotal), id);
    if (id !== 'pistolinha') { assert.ok(viu.some((v) => v[0] === 'arma' && v[1] === id), `${id}: a skill não apareceu`); assert.ok(ARMAS[id].skill.desc(1).length > 20 && !/undefined|NaN/.test(ARMAS[id].skill.desc(1.15)), id); }
    if (!['pistolinha', 'varinha', 'cajado', 'olho'].includes(id)) assert.ok(s.danos[125] > 0, `${id}: a skill não bateu`);
  }
});

test('nenhuma arma é só uma Pistolinha pior: na soma, todas batem mais', () => {
  const conta = (id) => { const s = com(id); s.vida = s.S.vida = 1e9; for (let k = 0; k < 8; k++) alvo(s, (k % 3 - 1) * 1.2, -5 - (k >> 1) * 1.6, 1e9); anda(s, 20, (k) => { for (let i = 0; i < s.n; i++) { s.ez[i] = Math.max(-12, Math.min(-4, s.ez[i])); } s.bn = Math.min(s.bn, 1400); void k; }); return s.danoTotal; };
  const base = conta('pistolinha'), tabela = Object.keys(ARMAS).map((id) => [id, conta(id) / base]);
  if (process.env.TABELA) console.log(tabela.map(([id, v]) => `${id} ${v.toFixed(2)}`).join(' | '));
  for (const [id, v] of tabela) if (id !== 'pistolinha') { assert.ok(v > 1.05, `${id}: ${v.toFixed(2)}`); assert.ok(v < 9, `${id}: ${v.toFixed(2)}`); }
});

test('nível da arma aumenta dano e skill; loja cobra estrelas e para no máximo', () => {
  assert.ok(danoTiro(com('sapo', 'prilili', 3)) > danoTiro(com('sapo')) * 1.2);
  const save = novoSave(); assert.equal(comprarArma(save, 'sapo'), false); save.estrelas = 1000;
  assert.equal(escolherArma(save, 'sapo'), false); for (let k = 0; k < NIVEL.max; k++) assert.ok(comprarArma(save, 'sapo')); assert.equal(comprarArma(save, 'sapo'), false); assert.equal(custoDaArma(save, 'sapo'), null);
  assert.ok(save.estrelas < 1000 && nivelDaArma(save, 'sapo') === NIVEL.max); assert.ok(escolherArma(save, 'sapo'));
  assert.equal(comprarArma(save, 'tentaculo'), false, 'arma de chefão não se compra');
  save.chefeNaVida = 5; rebirth(save); assert.equal(save.arma, 'sapo'); assert.equal(save.armas.sapo, NIVEL.max);
  for (const id in ESTRELAS) assert.ok(ESTRELAS[id].preco > 0 && !ESTRELAS[id].de, id);
});

test('cada chefão tem a sua arma, com chance baixa que sobe quando não cai', () => {
  for (const c of CHEFES) assert.ok(TROFEUS[ARMA_DE[c.id]], c.id); assert.ok(TROFEUS[ARMA_DE.escorpiao]);
  assert.ok(QUEDA.chance <= 0.02); assert.ok(chanceDaArma(5) > chanceDaArma(0)); assert.ok(chanceDaArma(1e3, 9) <= QUEDA.teto);
  const s = com('pistolinha'); s.rng = () => 0.999; assert.equal(sortearArma(s, 'polvo'), null); assert.equal(s.save.azar.tentaculo, 1); s.rng = () => 0; assert.equal(sortearArma(s, 'polvo'), 'tentaculo'); assert.deepEqual(s.armasPend, ['tentaculo']); assert.equal(s.save.azar.tentaculo, 0);
  const r = com('pistolinha'); r.fase = 6; r.ato = 5; entrarChefe(r); r.rng = () => 0; matarChefe(r); assert.deepEqual(r.armasPend, ['tentaculo']);
  const save = novoSave(); assert.equal(receberArma(save, 'tentaculo').tipo, 'nova'); assert.deepEqual(receberArma(save, 'tentaculo'), { tipo: 'repetida', nivel: 2 });
});

test('o Escorpião Rei para, ferroa onde ela está e pode deixar a cauda', () => {
  const [viu, fx] = espiao(), s = com('pistolinha', 'prilili', 1, fx); s.fase = 2; s.vida = s.S.vida = 1e9; const i = inimigo(s, T.escorpiao, 0, -16, 1); s.ehp[i] = s.emax[i] = 1e9; assert.ok(INIMIGOS[T.escorpiao].sozinho);
  anda(s, 9); assert.ok(viu.filter((v) => v[0] === 'ferroada').length >= 2); s.rng = () => 0; matar(s, 0); assert.deepEqual(s.armasPend, ['ferrao']);
});

test('personagens: cada uma muda alguma coisa e a skill dela aparece', () => {
  const base = com('pistolinha');
  for (const id in HEROINAS) {
    const h = HEROINAS[id], [viu, fx] = espiao(), s = com('pistolinha', id, 1, fx); assert.equal(s.heroina, id); assert.ok(h.nome && h.titulo && h.historia && h.skill.nome && h.skill.desc, id); if (id === 'prilili') continue;
    assert.ok(['dano', 'cad', 'vida', 'crit', 'ouro', 'arm', 'regen', 'ult', 'sorte'].some((k) => s.S[k] !== base.S[k]) || s.A.vel !== base.A.vel, id);
    s.vida = 1e9; s.palmas = 45; for (let k = 0; k < 6; k++) alvo(s, (k % 3 - 1) * 1.4, -6 - k * 0.5);
    anda(s, 16, (k) => { s.vida = 1e9; if (k % 10 === 0) alvo(s, 0, -4, 0.1); if (k % 60 === 0) apanhar(s, 5); }); assert.ok(viu.some((v) => v[0] === 'heroi' && v[1] === id), `${id}: a skill não apareceu`);
  }
  const p = com('pistolinha'); const cheio = p.modAcertar[0].mod.acertar(p, 0, 10); p.vida = p.S.vida * 0.2; assert.ok(p.modAcertar[0].mod.acertar(p, 0, 10) > cheio);
  const b = com('pistolinha', 'blili'), antes = cadencia(b); b.refrao = 2; assert.ok(cadencia(b) > antes * 1.25);
});

test('liberar personagem: vencendo mapa ou com estrelas; save estragado volta para a Prilili', () => {
  const save = novoSave(); assert.equal(escolherHeroina(save, 'priki'), false); save.melhorFase = 2; assert.ok(heroinaLivre(save, 'priki') && !heroinaLivre(save, 'lilika')); assert.ok(escolherHeroina(save, 'priki'));
  assert.equal(comprarHeroina(save, 'kiki'), false); save.estrelas = 6; assert.ok(comprarHeroina(save, 'kiki')); assert.equal(save.estrelas, 0); assert.ok(escolherHeroina(save, 'kiki'));
  const volta = carregarSave(JSON.stringify(save)); assert.equal(volta.heroina, 'kiki'); assert.deepEqual(volta.heroinas, { kiki: 1 });
  const ruim = carregarSave(JSON.stringify({ ...save, arma: 'olho', heroina: 'nikki', armas: { sapo: 99, nada: 2, olho: -1 }, azar: { olho: 'x' }, heroinas: { nikki: 0, fada: 1 } }));
  assert.equal(ruim.arma, 'pistolinha'); assert.equal(ruim.heroina, 'prilili'); assert.deepEqual(ruim.armas, { sapo: NIVEL.max }); assert.deepEqual(ruim.azar, {});
  const velho = carregarSave(JSON.stringify({ v: 1, moedas: 50 })); assert.equal(velho.arma, 'pistolinha'); assert.equal(velho.moedas, 50);
});
