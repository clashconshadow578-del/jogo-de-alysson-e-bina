import test from 'node:test';
import assert from 'node:assert/strict';
import { novaPartida, passo } from '../src/regras/partida.js';
import { sortearCartas, escolher, addArma } from '../src/regras/cartas.js';
import { evoluir, podeEvoluir } from '../src/regras/evolucao.js';
import { abrirBau } from '../src/regras/bau.js';
import { soltarMimo } from '../src/regras/mimos.js';
import { inimigo } from '../src/regras/hordas.js';
import { baterObjeto } from '../src/regras/objetos.js';
import { semente } from '../src/regras/util.js';
import { ARMAS, NIVEL_EVOLUIR, nomeArma } from '../src/conteudo/armas/index.js';
import { LIVROS } from '../src/conteudo/livros.js';
import { METAS } from '../src/conteudo/metas.js';
import { ARVORE } from '../src/conteudo/rebirth.js';
import { LOJA } from '../src/conteudo/loja.js';
import { novoSave, carregarSave, comprar, custo } from '../src/progresso/progresso.js';
import { nivelMeta, totalMetas, bonusMetas, fecharPartida } from '../src/progresso/metas.js';

const nova = (save = novoSave(), sd = 1, bonus) => { const s = novaPartida({ save, rng: semente(sd), bonus }); s.proxOnda = s.proxObjeto = 1e9; return s; };

test('toda arma tem evolução com um livro que existe, sem repetir livro', () => {
  const l = Object.values(ARMAS); for (const a of l) assert.ok(LIVROS[a.evolui.com], a.id);
  const c = l.filter((a) => !a.secreta).map((a) => a.evolui.com); assert.equal(new Set(c).size, c.length); // as secretas podem dividir livro
});

test('evolução pede nível e livro, aparece na carta e acontece uma vez só', () => {
  const s = nova(), w = s.armas[0]; w.nivel = NIVEL_EVOLUIR; assert.equal(podeEvoluir(s, w), false);
  s.livros.cad = { nivel: 1, v: 0.1 }; w.nivel--; assert.equal(podeEvoluir(s, w), false); w.nivel++;
  for (let i = 0; i < 20; i++) assert.equal(sortearCartas(s)[0].tipo, 'evo');
  s.pendentes = 1; const dano = w.dano; escolher(s, sortearCartas(s)[0]);
  assert.ok(w.evo && w.dano > dano); assert.equal(s.pendentes, 0); assert.equal(nomeArma(w), ARMAS.pistola.evolui.nome); assert.equal(s.conta.evolucoes, 1);
  assert.ok(sortearCartas(s).every((c) => c.tipo !== 'evo'));
});

test('cada arma evoluída causa bem mais dano que a normal', () => {
  for (const id in ARMAS) {
    const mede = (evo) => {
      const s = nova(novoSave(), 5); s.armas = []; addArma(s, id); if (evo) evoluir(s, id);
      for (let q = 0; q < 60 * 14; q++) { s.vida = 50; s.pendentes = 0; s.ft = 1; s.modo = 'corrida'; while (s.n < 50) { const i = inimigo(s, 0, (s.rng() * 2 - 1) * 4, -5 - s.rng() * 25, 0, 0); s.ehp[i] = s.emax[i] = 400; } passo(s, 1 / 60); }
      assert.ok(Number.isFinite(s.danoTotal), id); return s.armas[0].total;
    };
    const a = mede(false), b = mede(true); assert.ok(b > a * 1.8, `${id}: ${a.toFixed(0)} -> ${b.toFixed(0)}`);
  }
});

test('baú dá 1, 3 ou 5 prêmios, entrega evolução primeiro e nunca fica devendo', () => {
  const q = { 1: 0, 3: 0, 5: 0 }, s = nova(novoSave(), 9);
  s.objetos.push({ id: 1, t: 'bau', x: 0, z: -9, w: 1, hp: 1, max: 1 }); baterObjeto(s, s.objetos[0], 5); assert.equal(s.bausPend, 1);
  s.armas[0].nivel = NIVEL_EVOLUIR; s.livros.cad = { nivel: 1, v: 0.1 };
  const r = abrirBau(s); assert.equal(r.premios[0].tipo, 'evo'); assert.ok(r.moedas > 0); assert.equal(s.bausPend, 0); assert.equal(s.conta.baus, 1);
  for (let i = 0; i < 4000; i++) { s.bausPend = 1; s.S.sorte = 0; q[abrirBau(s).premios.length]++; }
  assert.ok(q[5] > 150 && q[5] < 340, JSON.stringify(q)); assert.ok(q[3] > 750 && q[3] < 1200); assert.ok(q[1] > 2500);
});

test('mimos: frango cura, relógio segura a horda, rosário limpa a tela', () => {
  const pega = (g, antes) => { const s = nova(); s.armas = []; antes(s); soltarMimo(s, g, 0, -2); for (let q = 0; q < 40 && s.objetos.length; q++) passo(s, 1 / 60); assert.equal(s.objetos.length, 0); return s; };
  assert.ok(pega('frango', (s) => { s.vida = 10; }).vida >= 39);
  const c = pega('relogio', () => {}); const i = inimigo(c, 0, 4, -30, 0, 0), z = c.ez[i]; for (let q = 0; q < 60; q++) passo(c, 1 / 60); assert.ok(c.ez[i] - z < 1);
  const r = pega('rosario', (s) => { for (let k = 0; k < 40; k++) inimigo(s, 0, k % 4, -10 - k * 0.3, 0, 0); inimigo(s, 0, 0, -20, 1); }); assert.equal(r.n, 1); assert.ok(r.eelite[0] && r.ehp[0] < r.emax[0]); assert.equal(r.abates, 40);
  const longe = nova(); longe.armas = []; longe.x = longe.alvo = -4; longe.vida = 10; soltarMimo(longe, 'frango', 4, -2); for (let q = 0; q < 240; q++) passo(longe, 1 / 60); assert.equal(longe.objetos.length, 0); assert.ok(longe.vida < 11);
});

test('metas nunca acabam e cada uma aumenta dano e moedas', () => {
  for (const id in METAS) for (let n = 0; n < 60; n++) assert.ok(METAS[id].alvo(n + 1) > METAS[id].alvo(n), `${id} ${n}`);
  const v = novoSave(); assert.equal(totalMetas(v), 0); v.abates = 1e6; assert.ok(nivelMeta(v, 'abates') > 8);
  assert.ok(nova(v, 1, bonusMetas(v)).S.dano > nova(v).S.dano && nova(v, 1, bonusMetas(v)).S.ouro > nova(v).S.ouro);
  const w = novoSave(), s = nova(w); s.abates = 230; s.fase = 3; s.fadaNivel = 7; s.t = 200; s.conta.chefes = 2; s.conta.baus = 1;
  const m = Object.fromEntries(fecharPartida(w, s).map((x) => [x.id, x.para])); assert.deepEqual(m, { abates: 2, chefes: 1, fase: 2, tempo: 1, fusao: 2 }); assert.equal(w.partidas, 1);
  assert.deepEqual(carregarSave(JSON.stringify(w)).conta, w.conta); assert.deepEqual(carregarSave('{"conta":{"baus":"x","chefes":-3,"lixo":1}}').conta, novoSave().conta);
});

test('sempre existe upgrade para comprar, com moeda e com estrela', () => {
  const v = novoSave(); v.moedas = v.estrelas = 1e300;
  for (let i = 0; i < 300; i++) { assert.ok(comprar(v, 'loja', 'dano')); assert.ok(comprar(v, 'arvore', 'constelacao')); }
  assert.ok(Number.isFinite(custo(LOJA.dano, 300)) && custo(ARVORE.constelacao, 300) < 1e4); const s = nova(v); assert.ok(Number.isFinite(s.S.dano) && s.S.dano > 1e9);
});

test('fase 60 ainda roda com números gigantes', () => {
  const v = novoSave(); v.arvore.constelacao = 700; const s = nova(v, 3); s.fase = 60; s.proxOnda = 0; s.proxObjeto = 0; let vivos = 0;
  for (let q = 0; q < 60 * 20; q++) { s.vida = s.S.vida = 1e9; s.pendentes = s.bausPend = s.reliquiasPend = 0; passo(s, 1 / 60); vivos = Math.max(vivos, s.n); }
  assert.ok(vivos > 50); for (let i = 0; i < s.n; i++) assert.ok(Number.isFinite(s.ehp[i]) && s.ehp[i] > 1e25, String(s.ehp[i])); assert.ok(Number.isFinite(s.moedas));
});
