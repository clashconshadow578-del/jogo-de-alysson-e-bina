// Vida bate com vida: quem encosta na Prilili tira dela a vida que ainda tem, e só defesa desconta.
import test from 'node:test';
import assert from 'node:assert/strict';
import { novaPartida, passo } from '../src/regras/partida.js';
import { inimigo } from '../src/regras/hordas.js';
import { entrarChefe, LUTA } from '../src/regras/chefe.js';
import { apanhar, defesa, ferir } from '../src/regras/dano.js';
import { opcoes } from '../src/regras/runas.js';
import { ganharDom } from '../src/regras/dons.js';
import { recalcular } from '../src/regras/atributos.js';
import { INIMIGOS } from '../src/conteudo/inimigos/index.js';
import { CHEFES } from '../src/conteudo/chefes/index.js';
import { CORPO } from '../src/conteudo/runas/index.js';
import { novoSave } from '../src/progresso/progresso.js';
import { semente } from '../src/regras/util.js';
import { correr, calar, dar, forte } from '../tools/ajuda-testes.js';

const nova = (save = novoSave(), sd = 1) => { const s = calar(correr(novaPartida({ save, rng: semente(sd) }))); s.proxMonstro = s.proxObjeto = 1e9; s.S.regen = 0; return s; };
const anda = (s, seg, f) => { for (let q = 0; q < seg * 60 && s.modo !== 'fim'; q++) { f?.(q); passo(s, 1 / 60); } };
const poe = (s, tipo, vida, x = 0, z = -4, elite = 0) => { const i = inimigo(s, tipo, x, z, elite, 0); s.ehp[i] = s.emax[i] = vida; s.ev[i] = 4; return i; };
const noFim = (s, i, vida) => { entrarChefe(s); const b = s.chefe; b.entrando = false; b.cena = 0; b.z = LUTA.perto; b.d = CHEFES[i]; b.nome = b.d.nome; b.forma = 2; b.etapa = 3; b.furia = true; b.max = vida * 4; b.hp = vida; b.desce = 0.95; return b; };

test('todo monstro desce reto: nenhum persegue a Prilili', () => {
  for (const d of INIMIGOS) {
    const cai = (lado) => { const s = nova(forte(novoSave(), 200)); s.x = s.alvo = lado * 4; const i = inimigo(s, d.idx ?? INIMIGOS.indexOf(d), 0, -24, 0, 0), id = s.eid[i], por = []; anda(s, 6, () => { const k = s.eid.indexOf(id); if (k >= 0 && k < s.n) por.push(s.ex[k].toFixed(3)); }); return por.slice(0, 120).join(); };
    assert.equal(cai(-1), cai(1), `${d.id} desvia para o lado dela`);
  }
});

test('comum que encosta tira exatamente a vida que ainda tinha e cai', () => {
  const s = nova(); poe(s, 0, 37); anda(s, 2); assert.equal(s.n, 0); assert.ok(Math.abs(s.S.vida - 37 - s.vida) < 1e-3);
  const m = nova(); poe(m, 0, 2000); anda(m, 2); assert.equal(m.modo, 'fim'); assert.deepEqual([m.causa.vida, m.causa.tinha], [2000, m.S.vida]);
  const fora = nova(); fora.x = fora.alvo = 3; poe(fora, 0, 2000, -2); anda(fora, 3); assert.equal(fora.vida, fora.S.vida, 'saiu da frente, não perdeu nada');
});

test('só defesa desconta: 20 de armadura seguram metade', () => {
  const s = nova(); s.S.arm = 20; assert.equal(defesa(s), 0.5); poe(s, 0, 60); anda(s, 2); assert.ok(Math.abs(s.S.vida - 30 - s.vida) < 1e-3);
  let antes = 1; for (let a = 1; a < 500; a += 7) { s.S.arm = a; assert.ok(defesa(s) < antes && defesa(s) > 0); antes = defesa(s); }
});

test('elite e capanga morrem no toque se ela aguenta, e matam se ela não aguenta', () => {
  for (const elite of [1, 2]) {
    const s = nova(); poe(s, 0, 80, 0, -4, elite); anda(s, 3); assert.equal(s.n, 0); assert.ok(Math.abs(s.S.vida - 80 - s.vida) < 1e-3);
    const m = nova(); poe(m, 0, 800, 0, -4, elite); anda(m, 3); assert.equal(m.modo, 'fim');
    const e = nova(), i = poe(e, 0, 800, 0, -4, elite); e.reliquias.escudo = 1; e.escudoCd = 0; anda(e, 1.4); assert.equal(e.modo, 'corrida'); assert.equal(e.vida, e.S.vida); assert.ok(e.ehp[i] > 0 && e.ehp[i] < 800, 'o escudo salva, mas não mata quem era mais forte');
  }
});

test('todo chefão que encosta: tira a vida que tem, morre se ela aguenta e mata se não aguenta', () => {
  CHEFES.forEach((c, i) => {
    const s = nova(); s.S.vida = s.vida = 5000; const b = noFim(s, i, 2000); let menor = 5000; anda(s, 8, () => { if (s.modo === 'chefe') menor = Math.min(menor, s.vida); b.exposto = 0; });
    assert.equal(s.chefe, null, `${c.id} morreu no toque`); assert.equal(s.conta.chefes, 1); assert.ok(s.recebido >= 1999 && s.recebido <= 2001, `${c.id} tirou ${s.recebido}`);
    const m = nova(); noFim(m, i, 2000); anda(m, 8); assert.equal(m.modo, 'fim', c.id); assert.equal(m.causa.quem, c.nome); assert.ok(m.causa.vida > 1990);
  });
});

test('a vida não cresce sozinha de ato em ato: só pelo que o jogador escolhe', () => {
  const s = nova(), v = s.S.vida; for (let f = 1; f <= 10; f++) for (let a = 1; a <= 5; a++) { s.fase = f; s.ato = a; recalcular(s); assert.equal(s.S.vida, v); }
  dar(s, 'fermento'); assert.ok(Math.abs(s.S.vida - v * 1.6) < 1e-6); dar(s, 'fermento'); assert.ok(Math.abs(s.S.vida - v * 1.6 ** 2) < 1e-6, 'multiplica a cada cópia');
  const p = nova(); ganharDom(p, 'coracao', 10); for (let k = 0; k < 60; k++) { assert.equal(p.S.vida, v); const i = inimigo(p, 0, 0, -9, 0, 0); ferir(p, i, 1e9, 0); passo(p, 1 / 60); } assert.ok(Math.abs(p.S.vida - v * 1.1) < 1e-6, 'Coração Guloso: a cada 60 mortes');
  const l = novoSave(); l.loja.vida = 10; assert.ok(Math.abs(nova(l).S.vida - v * 1.1 ** 10) < 1e-6);
});

test('quase todo portão, depois do primeiro, oferece uma runa de aguentar', () => {
  const s = nova(); dar(s, 'porrada'); let com = 0; for (let k = 0; k < 400; k++) { const o = opcoes(s); assert.equal(new Set(o.map((x) => x.id)).size, o.length, 'repetida'); if (o.some((x) => CORPO.includes(x.id))) com++; }
  assert.ok(com > 280, String(com));
});

test('Testa de Ferro: a vida dela também bate em quem encosta', () => {
  const s = nova(); dar(s, 'testada'); s.vida = s.S.vida; const i = poe(s, 0, 100), j = poe(s, 0, 50, 1.6, -4); void i; void j; anda(s, 2); assert.equal(s.n, 0); assert.ok(s.danos.reduce((a, b) => a + b) >= 50);
});

test('golpe comum também passa pela defesa e regeneração é parte da vida', () => {
  const s = nova(); s.S.arm = 20; apanhar(s, 40); assert.ok(Math.abs(s.S.vida - 20 - s.vida) < 1e-6);
  s.S.regen = 1; s.S.vida = 1000; s.vida = 100; anda(s, 2); assert.ok(s.vida > 118 && s.vida < 122, String(s.vida));
});

test('o escudo salva da trombada do chefão e do capanga uma vez, não a luta inteira', () => {
  const s = nova(); s.reliquias.escudo = 1; s.escudoCd = 0; const b = noFim(s, 0, 1e6); b.max = 4e6; anda(s, 5); assert.equal(s.modo, 'chefe'); assert.equal(b.voltas, 1); assert.ok(s.escudoCd > 60); assert.ok(b.hp > 9e5);
  b.desce = 0.97; b.z = LUTA.perto; anda(s, 6); assert.equal(s.modo, 'fim', 'na segunda o escudo ainda está rachado');
  const e = nova(), i = poe(e, 0, 800, 0, -4, 2); e.reliquias.escudo = 1; e.escudoCd = 0; anda(e, 1.4); assert.ok(e.ehp[i] > 0 && e.escudoCd > 20);
});
