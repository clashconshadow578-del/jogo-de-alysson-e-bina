import test from 'node:test';
import assert from 'node:assert/strict';
import { novaPartida, passo } from '../src/regras/partida.js';
import { sortearTipo, inimigo } from '../src/regras/hordas.js';
import { ferir } from '../src/regras/dano.js';
import { baterObjeto } from '../src/regras/objetos.js';
import { sortearRunas } from '../src/regras/runas.js';
import { correr, calar, dar, semTela, vencerChefe } from '../tools/ajuda-testes.js';
import { sortearSecreto } from '../src/regras/itens.js';
import { abrirBuraco, MAX_BURACOS } from '../src/regras/buracos.js';
import { semente } from '../src/regras/util.js';
import { FASES, mapaDe } from '../src/conteudo/fases.js';
import { INIMIGOS, T } from '../src/conteudo/inimigos/index.js';
import { CHEFES } from '../src/conteudo/chefes/index.js';
import { RUNAS } from '../src/conteudo/runas/index.js';
import { SEGREDOS } from '../src/conteudo/segredos.js';
import { ITENS, SECRETO } from '../src/conteudo/itens/index.js';
import { novoSave, carregarSave, rebirth } from '../src/progresso/progresso.js';

const nova = (save = novoSave(), sd = 1) => { const s = novaPartida({ save, rng: semente(sd) }); s.proxMonstro = s.proxObjeto = 1e9; return correr(s); };
const anda = (s, seg, cada) => { for (let q = 0; q < seg * 60 && s.modo !== 'fim'; q++) { cada?.(q); passo(s, 1 / 60); } };

test('dez mapas, dez chefões, e todo bicho listado existe', () => {
  assert.equal(FASES.length, 10); assert.equal(CHEFES.length, FASES.length);
  for (const f of FASES) for (const id of [...Object.keys(f.bichos || {}), ...(f.elite || [])]) assert.ok(id in T, `${f.id}: ${id}`);
  const moram = new Set(FASES.flatMap((f) => Object.keys(f.bichos || {}))); for (const d of INIMIGOS) assert.ok(moram.has(d.id) || d.desde || d.sozinho, `${d.id} não aparece em lugar nenhum`);
});

test('na primeira volta cada mapa só tem os bichos dele; na segunda aparecem visitas', () => {
  const quais = (fase) => { const s = nova(); s.fase = fase; s.ato = 5; const v = new Set(); for (let i = 0; i < 3000; i++) v.add(INIMIGOS[sortearTipo(s)].id); return v; };
  FASES.forEach((f, i) => { const v = quais(i + 1); if (f.bichos) assert.deepEqual([...v].sort(), Object.keys(f.bichos).sort(), f.id); else for (const id of v) assert.ok(INIMIGOS[T[id]].desde <= i + 1, id); });
  const v = quais(12); assert.equal(mapaDe(12).id, 'praia'); assert.ok(v.has('siri') && v.has('alien') && v.has('ogro')); assert.ok(!v.has('ladrao'));
});

test('todo monstro novo anda, ataca e morre sem número inválido, e nenhum fica parado para sempre', () => {
  for (const d of INIMIGOS) {
    const s = nova(novoSave(), 3); calar(s); for (let i = 0; i < 6; i++) inimigo(s, T[d.id], i - 3, -50 - i * 2, 0, 0);
    anda(s, 45, (q) => { s.vida = s.S.vida = 1e9; s.ft = 1; s.alvo = Math.sin(q / 40) * 4; for (let i = 0; i < s.n; i++) assert.ok(Number.isFinite(s.ex[i] + s.ez[i] + s.ehp[i]), d.id); });
    assert.equal(s.n, 0, `${d.id} ainda está lá`); assert.ok(Number.isFinite(s.vida));
    const m = nova(novoSave(), 4); const i = inimigo(m, T[d.id], 0, -15, 0, 0); m.ecasca[i] = 0; ferir(m, i, 1e9, 0); passo(m, 1 / 60); assert.ok(m.moedas >= 1, d.id);
  }
});

test('comportamentos: siri tem casca, jujuba divide, baiacu espinha, cupcake cura, nuvem avisa antes do raio', () => {
  const s = nova(); calar(s); const i = inimigo(s, T.siri, 0, -20, 0, 0), hp = s.ehp[i]; ferir(s, i, 1e9, 0); assert.equal(s.ehp[i], hp); ferir(s, i, 1e9, 0); assert.ok(s.ehp[i] <= 0);
  const j = nova(); const k = inimigo(j, T.jujuba, 0, -20, 0, 0); ferir(j, k, 1e9, 0); passo(j, 1 / 60); assert.equal(j.n, 2); for (let q = 0; q < 2; q++) ferir(j, q, 1e9, 0); passo(j, 1 / 60); assert.equal(j.n, 0);
  const b = nova(); ferir(b, inimigo(b, T.baiacu, 0, -20, 0, 0), 1e9, 0); assert.equal(b.tn, 5);
  const c = nova(); calar(c); inimigo(c, T.cupcake, 0, -26, 0, 0); const f = inimigo(c, 0, 0.8, -26, 0, 0); c.ev[f] = c.ev[0]; c.ehp[f] = 1; anda(c, 2.5, () => { c.vida = 1e9; }); assert.ok(c.ehp[1] > 1.5);
  const n = nova(); calar(n); inimigo(n, T.nuvem, 0, -22, 0, 0); let viu = 0; anda(n, 4, () => { n.vida = 100; viu = Math.max(viu, n.perigos[0]?.T || 0); }); assert.ok(viu > 1);
});

test('Ladrão de Tesouro foge se demorar; derrubado, entrega item secreto', () => {
  const s = nova(); calar(s); inimigo(s, T.ladrao, 0, -40, 0, 0); let some = 0; anda(s, 30, () => { s.ft = 1; some = s.n ? some : some || s.t; }); assert.equal(s.n, 0); assert.equal(s.itensPend.length, 0); assert.ok(some > 12 && some < 24, `${some}`);
  const m = nova(); const i = inimigo(m, T.ladrao, 0, -18, 0, 0); ferir(m, i, 1e9, 0); assert.equal(m.itensPend.length, 1); assert.ok(ITENS[m.itensPend[0].id].conjunto.secreto); assert.ok(m.itensPend[0].rar >= 2); assert.ok(m.moedas >= 25);
});

test('item secreto nunca é comum', () => {
  const s = nova(); for (let i = 0; i < 50; i++) { const k = sortearSecreto(s); assert.ok(k.rar >= 2 && ITENS[k.id].conjunto === SECRETO); }
});

test('cada runa secreta aparece quando a condição acontece, uma vez, e fica para sempre', () => {
  const faz = {
    chinelo: (s) => { for (let i = 0; i < 40; i++) ferir(s, inimigo(s, T.gaivota, 0, -20, 0, 0), 1e9, 0); },
    grito: (s) => { s.fase = 3; anda(s, 12.6, () => { s.ft = 1; }); },
    arcoiris: (s) => { s.fase = 4; s.ato = 5; s.modo = 'limpando'; s.pausaFase = 0; anda(s, 3, () => { s.tn = 0; s.perigos.length = 0; }); vencerChefe(s, passo, ferir); assert.equal(s.modo, 'vitoria'); anda(s, 4); },
    buraco: (s) => { for (let i = 0; i < 8; i++) { const o = { id: 1, t: 'idolo', x: 0, z: -9, w: 1, hp: 1, max: 1 }; baterObjeto(s, o, 5); } },
  };
  assert.deepEqual(Object.keys(faz).sort(), Object.keys(SEGREDOS).sort()); assert.deepEqual(Object.values(RUNAS).filter((a) => a.secreta).map((a) => a.id).sort(), Object.keys(SEGREDOS).sort());
  for (const id in faz) {
    const s = nova(); calar(s); s.alvo = 0; anda(s, 3); assert.equal(s.achados.length, 0); faz[id](s); anda(s, 9, () => { s.vida = 1e6; if (s.modo === 'corrida') s.ft = Math.min(s.ft, 1); });
    assert.deepEqual(s.segredosPend, [id]); assert.equal(s.runas[id].n, 1); assert.ok(!s.objetos.some((o) => o.g === 'embrulho'));
  }
  const v = novoSave(); v.segredos.chinelo = 1; v.chefeNaVida = 3; rebirth(v); const lido = carregarSave(JSON.stringify(v)); assert.deepEqual(lido.segredos, { chinelo: 1 }); assert.deepEqual(carregarSave('{"segredos":{"xis":1,"grito":0}}').segredos, {});
  const s = nova(lido, 2), vistas = new Set(); lido.partidas = 9; for (let i = 0; i < 400; i++) for (const c of sortearRunas(s, 3)) vistas.add(c.id); assert.ok(vistas.has('chinelo') && !vistas.has('grito') && !vistas.has('raio'));
});

test('buraco negro puxa para o meio, machuca e some', () => {
  const s = nova(); calar(s); const i = inimigo(s, 0, 3, -20, 0, 0); s.ehp[i] = s.emax[i] = 1e6; abrirBuraco(s, { x: 0.5, z: -18, r: 5, dura: 1.5, d: 7, w: 0 });
  anda(s, 1); assert.ok(Math.abs(s.ex[i] - 0.5) < 1.5 && s.ehp[i] < 1e6 - 20); anda(s, 1); assert.equal(s.buracos.length, 0);
  for (let k = 0; k < 20; k++) abrirBuraco(s, { x: 0, z: -9, r: 1, dura: 1, d: 1, w: 0 }); assert.equal(s.buracos.length, MAX_BURACOS);
});

test('uma volta inteira pelos dez mapas, sem travar', () => {
  const v = novoSave(); v.loja.vida = 2000; const s = nova(v, 8); s.proxMonstro = 1; for (const id of ['chinelo', 'buraco', 'arcoiris', 'grito', 'bolhas', 'galinha', 'estrelas']) dar(s, id);
  const viu = new Set(); for (let q = 0; q < 60 * 4200 && s.fase < 12; q++) { viu.add(mapaDe(s.fase).id); s.vida = s.S.vida; s.S.dano = 1e25; semTela(s); s.tarefa.feito = true; if (s.escolha) s.escolha.pressa = true; if (s.modo === 'corrida' && q % 3) s.ft += 0.1; s.alvo = Math.sin(q / 60) * 4; passo(s, 1 / 60); }
  assert.equal(viu.size, 10); assert.equal(s.fase, 12); assert.ok(s.venceu);
});
