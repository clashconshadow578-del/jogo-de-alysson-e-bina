// Os 5 atos de cada mapa: ordem, capanga, chefão e o ritmo da dificuldade.
import test from 'node:test';
import assert from 'node:assert/strict';
import { novaPartida, passo } from '../src/regras/partida.js';
import { capangaDe, dadosFase } from '../src/regras/diretor.js';
import { sortearTipo } from '../src/regras/hordas.js';
import { ferir } from '../src/regras/dano.js';
import { andamento } from '../src/regras/ato.js';
import { semente } from '../src/regras/util.js';
import { novoSave } from '../src/progresso/progresso.js';
import { fecharPartida } from '../src/progresso/metas.js';
import { ATOS } from '../src/conteudo/atos.js';
import { FASES } from '../src/conteudo/fases.js';
import { INIMIGOS } from '../src/conteudo/inimigos/index.js';
import { RITMO } from '../src/conteudo/ritmo.js';
import { correr, calar } from '../tools/ajuda-testes.js';

const nova = (sd = 1, fx) => correr(novaPartida({ save: novoSave(), rng: semente(sd), fx }));
const firme = (s) => { s.vida = s.S.vida = 1e12; s.reliquiasPend = 0; s.itensPend.length = 0; calar(s); };

test('todo mapa tem 5 atos com nome próprio, e só o último tem chefão', () => {
  assert.equal(ATOS.length, 5); assert.deepEqual(ATOS.map((a) => !!a.chefe), [false, false, false, false, true]);
  const nomes = FASES.flatMap((f) => f.atos); assert.equal(nomes.length, 50); assert.equal(new Set(nomes).size, 50);
  const s = nova(); s.fase = 12; s.ato = 3; assert.equal(dadosFase(s).nome, 'Praia do Siri Brabo 2'); assert.equal(dadosFase(s).ato, FASES[1].atos[2]);
});

test('um mapa do começo ao fim: quatro capangas, dois baús, chefão no quinto ato e só então o mapa seguinte', () => {
  const avisos = [], fx = new Proxy({}, { get: (_, k) => (...a) => ['capanga', 'atoVencido', 'novoAto', 'chefe', 'novaFase'].includes(k) && avisos.push(k + (k === 'capanga' || k === 'chefe' ? '' : a[0])) });
  const s = nova(4, fx); calar(s); let baus = 0, tempo = 0, lojas = 0;
  while (s.fase === 1 && tempo < 1500) {
    firme(s); s.tarefa.feito = true; baus += s.bausPend; s.bausPend = 0; lojas += s.lojaPend; s.lojaPend = false; s.objetos.length = 0;
    const c = capangaDe(s); if (c >= 0 && s.ez[c] > -30) { s.ecasca[c] = 0; ferir(s, c, 1e12, 0); }
    if (s.chefe && !s.chefe.entrando) { assert.equal(s.ato, 5); ferir(s, -1, 1e12, 0); }
    passo(s, 1 / 40); tempo += 1 / 40;
  }
  assert.deepEqual(avisos, ['capanga', 'atoVencido1', 'novoAto2', 'capanga', 'atoVencido2', 'novoAto3', 'capanga', 'atoVencido3', 'novoAto4', 'capanga', 'atoVencido4', 'novoAto5', 'chefe', 'novaFase2']);
  assert.equal(baus, 2); assert.equal(lojas + s.lojaPend, 2); assert.ok(s.conta.runas >= 4); assert.equal(s.ato, 1); // uma runa por ato vencido
  assert.ok(tempo > 5 * RITMO.duracao(1), `${tempo}s`);
});

test('capanga que ninguém derruba cansa sozinho: não tranca o jogo', () => {
  const s = nova(2); calar(s); s.trecho = 3; s.ft = 1e3; passo(s, 1 / 60); assert.equal(s.modo, 'limpando'); assert.ok(capangaDe(s) >= 0);
  for (let q = 0; q < 120 * 60 && s.ato === 1; q++) { firme(s); passo(s, 1 / 60); }
  assert.equal(s.ato, 2);
});

test('os monstros do mapa chegam ato por ato', () => {
  const tipos = (fase, ato) => { const s = nova(ato); s.fase = fase; s.ato = ato; const v = new Set(); for (let i = 0; i < 1500; i++) v.add(INIMIGOS[sortearTipo(s)].id); return v.size; };
  for (let f = 1; f <= 10; f++) assert.deepEqual([1, 2, 3, 4, 5].map((a) => tipos(f, a)), [1, 2, 3, 3, 3], FASES[f - 1].id);
});

test('a dificuldade só sobe: nunca cai de um ato ou de um mapa para o outro', () => {
  let antes = 0;
  for (let f = 1; f <= 40; f++) for (let a = 1; a <= 5; a++) for (const q of [0, 0.5, 0.99]) {
    const s = { fase: f, ato: a, ft: RITMO.duracao(f) * q }, hp = RITMO.hp(f, andamento(s)); assert.ok(hp > antes && Number.isFinite(hp), `mapa ${f} ato ${a}`); antes = hp;
  }
  for (let f = 1; f < 40; f++) { assert.ok(Math.abs(RITMO.hp(f, 1) / RITMO.hp(f + 1, 0) - 1) < 1e-9); assert.ok(RITMO.hpChefe(f + 1) > RITMO.hpChefe(f)); }
});

test('o recorde guarda o mapa e o ato', () => {
  const save = novoSave(), fim = (fase, ato) => { const s = nova(); s.fase = fase; s.ato = ato; fecharPartida(save, s); return [save.melhorFase, save.melhorAto]; };
  assert.deepEqual(fim(1, 4), [1, 4]); assert.deepEqual(fim(1, 2), [1, 4]); assert.deepEqual(fim(2, 1), [2, 1]); assert.deepEqual(fim(1, 5), [2, 1]);
});
