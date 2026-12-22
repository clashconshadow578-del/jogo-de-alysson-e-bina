import test from 'node:test';
import assert from 'node:assert/strict';
import { novaPartida, passo } from '../src/regras/partida.js';
import { recalcular } from '../src/regras/atributos.js';
import { inimigo } from '../src/regras/hordas.js';
import { ferir } from '../src/regras/dano.js';
import { sortearItem } from '../src/regras/itens.js';
import { mutar, sortearMutacoes } from '../src/regras/mutar.js';
import { semente } from '../src/regras/util.js';
import { novoSave, carregarSave, rebirth } from '../src/progresso/progresso.js';
import { receberItem, equipar, tirar, vestido } from '../src/progresso/itens.js';
import { CONJUNTOS, ESPACOS, ITENS, ATRIBUTO, statsDoItem } from '../src/conteudo/itens/index.js';
import { MUTACOES } from '../src/conteudo/mutacoes.js';
import { CHEFES } from '../src/conteudo/chefes/index.js';

const nova = (save = novoSave(), sd = 1) => { const s = novaPartida({ save, rng: semente(sd) }); s.proxOnda = s.proxObjeto = 1e9; return s; };
const comConjunto = (c, rar) => { const v = novoSave(); for (const e in ESPACOS) { v.itens[`${c.id}_${e}`] = rar; equipar(v, `${c.id}_${e}`); } return v; };
const bit = (id) => 1 << MUTACOES.findIndex((m) => m.id === id);

test('cada chefão tem um conjunto completo com atributos que existem', () => {
  assert.deepEqual(CONJUNTOS.map((c) => c.chefe).sort(), CHEFES.map((c) => c.id).sort());
  for (const c of CONJUNTOS) for (const e in ESPACOS) { assert.equal(c.itens[e].stats.length, 3); for (const [k] of c.itens[e].stats) assert.ok(ATRIBUTO[k], k); }
});

test('todo chefão morto dropa um item do conjunto dele', () => {
  CHEFES.forEach((c, i) => {
    const s = nova(novoSave(), i + 2); s.fase = i + 1; s.modo = 'limpando'; s.pausaFase = 0; for (let q = 0; q < 300; q++) { s.vida = 1e9; passo(s, 1 / 60); }
    ferir(s, -1, 1e12, 0); assert.equal(s.itensPend.length, 1); assert.equal(ITENS[s.itensPend[0].id].conjunto.chefe, c.id);
  });
});

test('quanto mais raro, mais forte: valor, quantidade de atributos e modificação', () => {
  for (const id in ITENS) for (let r = 1; r < 5; r++) {
    const a = statsDoItem(id, r - 1), b = statsDoItem(id, r); assert.ok(b.length >= a.length && b[0][1] >= a[0][1], id);
  }
  const forca = (r) => { const s = nova(comConjunto(CONJUNTOS[0], r)); return [s.S.dano, s.modMatar[0]?.f || 0]; };
  const f = [0, 1, 2, 3, 4].map(forca); for (let r = 1; r < 5; r++) assert.ok(f[r][0] > f[r - 1][0]);
  assert.deepEqual(f.map((x) => x[1]), [0, 0, 0, 4, 8]);
});

test('vestir no meio da partida vale na hora, e tirar desfaz', () => {
  const v = novoSave(), s = nova(v), antes = s.S.dano; receberItem(v, { id: 'fogo_mao', rar: 4, fase: 5 }); equipar(v, 'fogo_mao'); recalcular(s);
  assert.ok(s.S.dano > antes * 1.5); assert.ok(vestido(v, 'fogo_mao')); tirar(v, 'mao'); recalcular(s); assert.equal(s.S.dano, antes);
});

test('repetido sobe de nível, mais raro substitui, e tudo sobrevive ao rebirth e ao save', () => {
  const v = novoSave(); assert.equal(receberItem(v, { id: 'osso_asas', rar: 1 }).tipo, 'novo'); equipar(v, 'osso_asas');
  assert.deepEqual(receberItem(v, { id: 'osso_asas', rar: 0 }), { tipo: 'repetido', nivel: 1 }); assert.equal(receberItem(v, { id: 'osso_asas', rar: 1 }).nivel, 2);
  assert.ok(statsDoItem('osso_asas', 1, 2)[0][1] > statsDoItem('osso_asas', 1)[0][1] * 1.19);
  assert.equal(receberItem(v, { id: 'osso_asas', rar: 3 }).tipo, 'melhor'); v.chefeNaVida = 3; rebirth(v);
  const lido = carregarSave(JSON.stringify(v)); assert.deepEqual(lido.itens, { osso_asas: 3 }); assert.deepEqual(lido.itemNivel, { osso_asas: 2 }); assert.deepEqual(lido.equip, { asas: 'osso_asas' });
});

test('save com item inválido é limpo', () => {
  const v = carregarSave('{"moedas":9,"itens":{"osso_asas":2,"xis":1,"fogo_mao":99},"equip":{"asas":"osso_asas","mao":"fogo_mao","corpo":"osso_asas","pe":"x"}}');
  assert.deepEqual(v.itens, { osso_asas: 2 }); assert.deepEqual(v.equip, { asas: 'osso_asas' }); assert.equal(v.moedas, 9); nova(v);
  assert.deepEqual(carregarSave('{"itens":[1,2],"equip":null}').itens, {});
});

test('raridade do item melhora com a fase, com piso nas fases fundas', () => {
  const media = (fase) => { const s = nova(); s.fase = fase; let t = 0; for (let i = 0; i < 3000; i++) t += sortearItem(s, 'lich').rar; return t / 3000; };
  assert.ok(media(5) > media(1) && media(10) > media(5)); const s = nova(); s.fase = 10; for (let i = 0; i < 300; i++) assert.ok(sortearItem(s, 'golem').rar >= 2);
});

test('as cinco modificações fazem efeito sem gerar número inválido', () => {
  for (const c of CONJUNTOS) {
    const s = nova(comConjunto(c, 4), 7); let fadas = 0; s.fx = new Proxy({}, { get: (_, k) => (q) => { if (k === 'soldado' && q === 1) fadas++; } }); s.armas[0].dano = c.id === 'teia' ? 1 : 30; let bombas = 0, lentos = 0, ossos = 0;
    for (let q = 0; q < 60 * 25; q++) {
      s.vida = 1e9; s.pendentes = 0; s.ft = 1; s.modo = 'corrida'; while (s.n < 60) inimigo(s, 0, (s.rng() * 2 - 1) * 4, -8 - s.rng() * 20);
      passo(s, 1 / 60); bombas += s.bombas.length; for (let i = 0; i < s.n; i++) lentos += s.elento[i] > 0; for (let b = 0; b < s.bn; b++) ossos += s.bk[b] === 6;
    }
    assert.ok(Number.isFinite(s.danoTotal));
    assert.ok({ osso: ossos, teia: lentos, pedra: s.tremorCd !== undefined, gelo: fadas, fogo: bombas }[c.id], c.id);
  }
});

test('fase 1 não tem mutante; nas fases fundas a maioria muta', () => {
  const taxa = (fase, caos = 0) => { const s = nova(); s.fase = fase; s.caos = caos; let q = 0; for (let i = 0; i < 4000; i++) q += sortearMutacoes(s) > 0; return q / 4000; };
  assert.equal(taxa(1), 0); assert.ok(taxa(2) > 0.06 && taxa(2) < 0.14); assert.ok(taxa(5) > taxa(3)); assert.ok(taxa(12) > 0.7); assert.ok(taxa(1, 4) > 0.15);
});

test('cada mutação faz o que promete', () => {
  const s = nova(); s.fase = 5; const novo = (id) => { const i = inimigo(s, 0, 0, -15, 0, 0), hp = s.ehp[i], vel = s.ev[i]; mutar(s, i, bit(id)); return { i, hp, vel }; };
  const g = novo('gigante'); assert.ok(s.ehp[g.i] > g.hp * 2 && s.er[g.i] > 0.6 && s.eesc[g.i] > 1.4);
  const t = novo('turbo'); assert.ok(s.ev[t.i] > t.vel + 3);
  const c = novo('casca'); for (let k = 0; k < 3; k++) ferir(s, c.i, 1e9, 0); assert.equal(s.ehp[c.i], c.hp); ferir(s, c.i, 1e9, 0); assert.ok(s.ehp[c.i] <= 0);
  const p = novo('cuspidor'), tn = s.tn; ferir(s, p.i, 1e9, 0); assert.equal(s.tn, tn + 1);
  const d = novo('dupla'), n = s.n, m = s.moedas; ferir(s, d.i, 1e9, 0); assert.equal(s.n, n + 2); assert.equal(s.emut[n], 0); assert.equal(s.moedas, m + 2);
  const r = novo('regenera'); s.ehp[r.i] = 1; s.armas = []; for (let q = 0; q < 60; q++) passo(s, 1 / 60); assert.ok([...s.ehp.slice(0, s.n)].some((h, i) => s.emut[i] === bit('regenera') && h > 1.5));
});
