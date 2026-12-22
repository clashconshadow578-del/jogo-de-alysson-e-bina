import test from 'node:test';
import assert from 'node:assert/strict';
import { novoSave, carregarSave, comprar, custo, ganharMoedas, podeRebirth, estrelasDoRebirth, rebirth, guardarReliquias } from '../src/progresso/progresso.js';
import { LOJA } from '../src/conteudo/loja.js';
import { semente } from '../src/regras/util.js';
import { ARVORE } from '../src/conteudo/rebirth.js';

test('comprar desconta, sobe o nível, encarece e respeita o máximo', () => {
  const s = novoSave(); assert.equal(comprar(s, 'loja', 'dano'), false);
  ganharMoedas(s, 1e15); const antes = s.moedas; assert.ok(comprar(s, 'loja', 'dano')); assert.equal(antes - s.moedas, LOJA.dano.custo);
  assert.ok(custo(LOJA.dano, 1) > custo(LOJA.dano, 0));
  for (let i = 0; i < 200; i++) comprar(s, 'loja', 'troca'); assert.equal(s.loja.troca, LOJA.troca.max);
  assert.equal(comprar(s, 'loja', 'naoexiste'), false);
});

test('rebirth zera moedas e loja, guarda estrelas e só libera no chefão 3', () => {
  const s = novoSave(); ganharMoedas(s, 5000); s.loja = { dano: 20, vida: 10 }; s.chefeNaVida = 2;
  assert.equal(podeRebirth(s), false); assert.equal(rebirth(s), 0); assert.equal(s.moedas, 5000);
  s.chefeNaVida = 3; s.arvore = { heranca: 5 }; const g = estrelasDoRebirth(s); assert.ok(g >= 2);
  rebirth(s); assert.equal(s.estrelas, g); assert.equal(s.moedas, 0); assert.equal(s.loja.dano, 8); assert.equal(s.chefeNaVida, 0); assert.equal(s.rebirths, 1);
});

test('todo item da árvore pode ser comprado', () => { for (const id in ARVORE) { const s = novoSave(); s.estrelas = 1e9; assert.ok(comprar(s, 'arvore', id), id); } });

test('save estragado ou antigo não quebra o jogo', () => {
  for (const t of [null, '', '{', '42', 'null', '{"moedas":"x","loja":null}', '{"moedas":-5}']) assert.equal(carregarSave(t).moedas, 0);
  assert.equal(carregarSave('{"moedas":77}').moedas, 77); assert.deepEqual(carregarSave('{"moedas":77}').loja, {});
});

test('relíquia de chefão fica em cerca de 30% das vezes e vale uma partida só', () => {
  const s = novoSave(), rng = semente(11); let ficou = 0;
  for (let i = 0; i < 20000; i++) ficou += guardarReliquias(s, ['fenix'], rng).length;
  assert.ok(Math.abs(ficou / 20000 - 0.3) < 0.015, String(ficou / 20000));
  s.reliquias = ['fenix']; guardarReliquias(s, []); assert.deepEqual(s.reliquias, []);
});

test('relíquias guardadas sobrevivem ao save e ao rebirth, e lixo é descartado', () => {
  assert.deepEqual(carregarSave('{"reliquias":["fenix","fenix","xis",3,"toString"]}').reliquias, ['fenix']);
  assert.deepEqual(carregarSave('{"reliquias":{"0":"fenix"}}').reliquias, []); assert.deepEqual(carregarSave('{"moedas":5}').reliquias, []);
  const s = novoSave(); s.reliquias = ['dado']; s.chefeNaVida = 3; rebirth(s); assert.deepEqual(s.reliquias, ['dado']);
});
