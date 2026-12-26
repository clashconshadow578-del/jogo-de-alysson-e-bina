// Ninguém morre fora da vista, e o Perigo acompanha a força de quem joga.
import test from 'node:test';
import assert from 'node:assert/strict';
import { novaPartida, passo } from '../src/regras/partida.js';
import { inimigo } from '../src/regras/hordas.js';
import { ferir, explodir, apanhar } from '../src/regras/dano.js';
import { semente } from '../src/regras/util.js';
import { novoSave, carregarSave, rebirth } from '../src/progresso/progresso.js';
import { fecharPartida } from '../src/progresso/metas.js';
import { RUNAS } from '../src/conteudo/runas/index.js';
import { correr, calar, dar, forte } from '../tools/ajuda-testes.js';
import { ITENS } from '../src/conteudo/itens/index.js';
import { RITMO } from '../src/conteudo/ritmo.js';
import { PRESSAO } from '../src/conteudo/pressao.js';
import { MIMOS } from '../src/conteudo/mimos.js';

const nova = (save = novoSave(), fx) => correr(novaPartida({ save, rng: semente(3), ...(fx && { fx }) }));
const ouvir = (o) => new Proxy({}, { get: (_, k) => o[k] || (() => {}) });
const FORTE = () => { const v = novoSave(); Object.assign(v.loja, { dano: 45, cad: 40, vida: 30, crit: 25 }); return v; };

test('nenhuma runa, item, explosão ou mimo fere quem ainda não apareceu na tela', () => {
  for (const id in RUNAS) for (const joia of [false, true]) {
    let longe = 0, acertos = 0; const s = nova(novoSave(), ouvir({ acerto: (x, y, z) => { acertos++; if (z < -RITMO.vista - 0.01) longe++; } }));
    dar(s, id, 5, joia); if (id !== 'pressa') dar(s, 'pressa', 3);
    for (let q = 0; q < 40 * 4; q++) {
      s.proxMonstro = s.proxObjeto = 1e9; s.vida = 1e9; s.ft = 1; s.n = 0; s.chefe = null;
      for (let k = 0; k < 40; k++) { const i = inimigo(s, 0, (k % 9) - 4, -2 - k * 1.5, 0, 0); s.ehp[i] = s.emax[i] = 1e12; }
      passo(s, 1 / 40);
    }
    assert.equal(longe, 0, `${id} acertou fora da vista`); assert.ok(acertos > 0, `${id} não acertou ninguém`);
  }
  const s = nova(), i = inimigo(s, 0, 0, -RITMO.vista - 3, 0, 0), hp = s.ehp[i];
  ferir(s, i, 1e9, 0); explodir(s, 0, -RITMO.vista - 3, 20, 1e9, 0); MIMOS.rosario.usar(s); assert.equal(s.ehp[i], hp); assert.ok(s.ecd[i] < 99);
  s.ez[i] = -RITMO.vista + 1; ferir(s, i, 1e9, 0); assert.ok(s.ehp[i] <= 0);
});

test('itens lendários também respeitam a vista', () => {
  for (const id in ITENS) {
    const v = novoSave(); v.itens[id] = 4; v.equip[ITENS[id].espaco] = id;
    let longe = 0; const s = nova(v, ouvir({ acerto: (x, y, z) => { if (z < -RITMO.vista - 0.01) longe++; } })); calar(s);
    for (let q = 0; q < 40 * 9; q++) { s.proxMonstro = s.proxObjeto = 1e9; s.vida = 1e9; s.ft = 1; s.n = 0; for (let k = 0; k < 30; k++) { const i = inimigo(s, 0, (k % 9) - 4, -2 - k * 2, 0, 0); s.ehp[i] = s.emax[i] = 1e12; } passo(s, 1 / 40); }
    assert.equal(longe, 0, id);
  }
});

test('perigo sobe com a horda morrendo longe, desce com ela perto e cai quando a Prilili apanha', () => {
  const roda = (z, matando, forca = 40) => { const s = nova(forte(novoSave(), 200)); if (forca) dar(s, 'porrada', forca); calar(s); s.perigo = 10; s.perigoTeto = 1e9; for (let q = 0; q < 40 * 20; q++) { s.proxMonstro = s.proxObjeto = 1e9; s.vida = s.S.vida; s.ft = 10; s.n = 0; if (matando) s.ultMorte = s.t; const i = inimigo(s, 0, 4, z, 0, 0); s.ev[i] = 0; passo(s, 1 / 40); } return s.perigo; };
  assert.ok(roda(-40, true) > 14); assert.ok(roda(-17, true) > 11); assert.equal(roda(-11, true), 10); assert.ok(roda(-3, true) < 5);
  assert.ok(roda(-40, true, 0) < 14, 'arma fraca que só vence por golpe de sorte para de subir o perigo');
  assert.equal(roda(-40, false), 10, 'horda só parada lá longe não conta');
  const a = nova(); a.perigo = 10; apanhar(a, a.S.vida * 0.5); assert.ok(a.perigo < 10 && a.perigo >= 10 - PRESSAO.tombo);
  for (const k of ['hp', 'hpChefe', 'vel', 'onda', 'moedas']) { assert.equal(PRESSAO[k](0), 1, k); for (let n = 1; n < 200; n++) assert.ok(PRESSAO[k](n) >= PRESSAO[k](n - 1), k); }
});

test('perigo inicial: novato começa em zero, save forte antigo é estimado e a última partida é lembrada', () => {
  assert.equal(nova().perigo, 0);
  const antigo = FORTE(); delete antigo.perigo; const lido = carregarSave(JSON.stringify(antigo)); assert.equal(lido.perigo, -1); assert.ok(nova(lido).perigo > 5);
  const v = forte(novoSave()), s = nova(v); s.perigo = 20; fecharPartida(v, s); assert.equal(v.perigo, 20); assert.ok(Math.abs(nova(v).perigo - 20 * PRESSAO.comeca) < 1e-9);
  const fraca = nova({ ...v, loja: {} }); const m = inimigo(fraca, 0, 0, -20, 0, 0); assert.ok(fraca.ehp[m] < fraca.S.vida * 0.5, 'pouca vida segura o perigo: monstro comum não pode começar já matando no toque');
  s.perigoAto1 = 8; fecharPartida(v, s); assert.equal(v.perigo, 8); assert.equal(carregarSave(JSON.stringify(v)).perigo, 8);
  v.moedas = 0; v.ganhasNaVida = 1e12; v.chefeNaVida = 9; const g = v.perigo; rebirth(v); assert.ok(v.perigo <= g);
});
