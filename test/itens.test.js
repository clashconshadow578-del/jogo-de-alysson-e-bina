import test from 'node:test';
import assert from 'node:assert/strict';
import { novaPartida, passo } from '../src/regras/partida.js';
import { recalcular } from '../src/regras/atributos.js';
import { inimigo } from '../src/regras/hordas.js';
import { ferir, apanhar } from '../src/regras/dano.js';
import { tiro } from '../src/regras/tiros.js';
import { sortearItem } from '../src/regras/itens.js';
import { mutar, sortearMutacoes } from '../src/regras/mutar.js';
import { semente } from '../src/regras/util.js';
import { novoSave, carregarSave, rebirth } from '../src/progresso/progresso.js';
import { receberItem, equipar, tirar, vestido } from '../src/progresso/itens.js';
import { CONJUNTOS, ESPACOS, ITENS, ATRIBUTO, statsDoItem } from '../src/conteudo/itens/index.js';
import { RITMO } from '../src/conteudo/ritmo.js';
import { MUTACOES } from '../src/conteudo/mutacoes.js';
import { CHEFES } from '../src/conteudo/chefes/index.js';
import { correr, calar, dar, vencerChefe } from '../tools/ajuda-testes.js';

const nova = (save = novoSave(), sd = 1) => { const s = novaPartida({ save, rng: semente(sd) }); s.proxMonstro = s.proxObjeto = 1e9; return correr(s); };
const comConjunto = (c, rar) => { const v = novoSave(); for (const e in ESPACOS) { v.itens[`${c.id}_${e}`] = rar; equipar(v, `${c.id}_${e}`); } return v; };
const bit = (id) => 1 << MUTACOES.findIndex((m) => m.id === id);

test('cada chefão tem um conjunto completo com atributos que existem', () => {
  assert.deepEqual(CONJUNTOS.map((c) => c.chefe).sort(), CHEFES.map((c) => c.id).sort());
  for (const c of CONJUNTOS) for (const e in ESPACOS) { assert.equal(c.itens[e].stats.length, 3); for (const [k] of c.itens[e].stats) assert.ok(ATRIBUTO[k], k); }
});

test('todo chefão morto dropa um item do conjunto dele', () => {
  CHEFES.forEach((c, i) => {
    const s = nova(novoSave(), i + 2); s.fase = i + 1; s.ato = 5; s.modo = 'limpando'; s.pausaFase = 0; for (let q = 0; q < 300; q++) { s.vida = 1e9; passo(s, 1 / 60); }
    vencerChefe(s, passo, ferir); assert.equal(s.itensPend.length, 1); assert.equal(ITENS[s.itensPend[0].id].conjunto.chefe, c.id);
  });
});

test('quanto mais raro, mais forte: valor, quantidade de atributos e modificação', () => {
  for (const id in ITENS) for (let r = 1; r < 5; r++) {
    const a = statsDoItem(id, r - 1), b = statsDoItem(id, r); assert.ok(b.length >= a.length && b[0][1] >= a[0][1], id);
  }
  const forca = (r) => { const s = nova(comConjunto(CONJUNTOS[0], r)); return [s.S.dano, s.modMatar[0].f]; };
  const f = [0, 1, 2, 3, 4].map(forca); for (let r = 1; r < 5; r++) assert.ok(f[r][0] > f[r - 1][0]);
  assert.deepEqual(f.map((x) => x[1]), [2, 3, 4, 5, 6]); // conjunto completo soma 1
  const v = novoSave(); v.itens.osso_mao = 4; equipar(v, 'osso_mao'); assert.equal(nova(v).modMatar[0].f, 5);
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

test('cada peça tem um efeito só dela, que acontece de verdade e avisa a tela', () => {
  const nomes = new Set(), textos = new Set();
  for (const id in ITENS) {
    const it = ITENS[id]; assert.ok(it.mod, id); nomes.add(it.mod.nome); textos.add(it.mod.desc(3)); for (let f = 1; f < 7; f++) assert.ok(!/undefined|NaN/.test(it.mod.desc(f)), id);
    for (const rar of [0, 4]) {
      const v = novoSave(); v.itens[id] = rar; equipar(v, id); const s = nova(v, 7); let vezes = 0, erro = ''; s.fx = new Proxy({}, { get: (_, k) => (...a) => { if (k !== 'magia') return; if (a[0] === id) vezes++; else erro = a[0]; if (!a.slice(1).every(Number.isFinite)) erro = 'número inválido'; } });
      dar(s, 'pressa', 14); dar(s, 'escopeta', 4); s.A.flat = it.mod.matar ? 60 : 0.1; let ult = 0;
      for (let q = 0; q < 60 * 40 && vezes < 3; q++) {
        if (!it.mod.matar) s.A.flat = 0.1 + s.rng() * 1.5; // golpes variados: sobra pouca vida em alguém
        const calmo = id === 'segredo_corpo'; // a soneca só vem para quem fica sem apanhar
        s.vida = s.S.vida * 0.8; s.ft = 1; s.modo = 'corrida'; if (calmo) s.n = 0; while (s.n < 60 && !calmo) inimigo(s, 0, (s.rng() * 2 - 1) * 4, -3 - s.rng() * 20);
        if (q % 60 === 0 && !calmo) apanhar(s, 45); if (q - ult > 40 && !calmo) { ult = q; tiro(s, s.x, -1.5, 0, 0.1, 1, 0.1); }
        passo(s, 1 / 60);
      }
      assert.ok(vezes > 0, `${id} raridade ${rar}: não aconteceu`); assert.equal(erro, '', id); assert.ok(Number.isFinite(s.danoTotal + s.vida), id);
    }
  }
  assert.equal(nomes.size, Object.keys(ITENS).length); assert.equal(textos.size, nomes.size);
});

test('efeito nos monstros existe desde o primeiro mapa, mas a chance é sempre baixa e sobe devagar', () => {
  const taxa = (fase, caos = 0) => { const s = nova(); s.fase = fase; s.caos = caos; let q = 0; for (let i = 0; i < 4000; i++) q += sortearMutacoes(s) > 0; return q / 4000; };
  const t = [1, 2, 5, 12].map((f) => taxa(f)); assert.ok(t[0] > 0.015 && t[0] < 0.06, `mapa 1: ${t[0]}`); assert.ok(t[2] > t[0] && t[3] > t[2] && t[3] < 0.25, t.join()); assert.ok(taxa(1, 4) > t[0]); assert.ok(taxa(300, 60) < 0.4);
});

test('cada mutação faz o que promete', () => {
  const s = nova(); s.fase = 5; const novo = (id) => { const i = inimigo(s, 0, 0, -15, 0, 0), hp = s.ehp[i], vel = s.ev[i]; mutar(s, i, bit(id)); return { i, hp, vel }; };
  const g = novo('gigante'); assert.ok(Math.abs(s.ehp[g.i] / g.hp - 2) < 1e-5 && s.er[g.i] > 0.6 && s.eesc[g.i] > 1.3, 'exatamente o dobro da vida');
  const t = novo('turbo'); assert.ok(Math.abs((RITMO.corrida + s.ev[t.i]) / (RITMO.corrida + t.vel) - 2) < 1e-5, 'desce exatamente no dobro da velocidade');
  const a = novo('brabo'); assert.equal(s.egolpe[a.i], 2); assert.equal(s.ehp[a.i], a.hp); { const v = nova(); calar(v); v.S.regen = 0; v.vida = v.S.vida = 1e4; const k = inimigo(v, 0, 0, -3, 0, 0); mutar(v, k, bit('brabo')); const hp = v.ehp[k]; for (let q = 0; q < 120; q++) { v.proxMonstro = 1e9; passo(v, 1 / 60); } assert.ok(Math.abs(1e4 - v.vida - hp * 2) < 1e-2, 'encostou: tira o dobro da vida dele'); }
  const o = novo('dourado'), antes = s.moedas; ferir(s, o.i, 1e30, 0); assert.equal(s.moedas, antes + 8);
  const b = novo('berrante'), perto = inimigo(s, 0, 1, -15, 0, 0), longe = inimigo(s, 0, 1, -30, 0, 0); s.ev[perto] = s.ev[longe] = 0; const ids = [s.eid[perto], s.eid[longe]], z = [-15, -30]; calar(s); for (let q = 0; q < 30; q++) passo(s, 1 / 60); const anda = ids.map((id, k) => s.ez[s.eid.indexOf(id)] - z[k]); assert.ok(anda[0] > anda[1] + 0.8, 'quem está perto dele desce mais rápido'); s.cd = 0;
  const c = novo('casca'); for (let k = 0; k < 3; k++) ferir(s, c.i, 1e30, 0); assert.equal(s.ehp[c.i], c.hp); ferir(s, c.i, 1e30, 0); assert.ok(s.ehp[c.i] <= 0);
  const p = novo('cuspidor'), tn = s.tn; ferir(s, p.i, 1e30, 0); assert.equal(s.tn, tn + 1);
  const d = novo('dupla'), n = s.n, m = s.moedas; ferir(s, d.i, 1e30, 0); assert.equal(s.n, n + 2); assert.equal(s.emut[n], 0); assert.equal(s.moedas, m + 2);
  const r = novo('regenera'); s.ehp[r.i] = 1; calar(s); for (let q = 0; q < 60; q++) passo(s, 1 / 60); assert.ok([...s.ehp.slice(0, s.n)].some((h, i) => s.emut[i] === bit('regenera') && h > 1.5));
});
