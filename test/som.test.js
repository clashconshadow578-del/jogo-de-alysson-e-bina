import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { TRILHAS, trilhaDe } from '../src/som/trilhas.js';
import { peca, passo, andamento } from '../src/som/composicao.js';
import { INSTRUMENTOS, TAXA, gravar, hz } from '../src/som/orquestra.js';
import { AMBIENTES, ambiente } from '../src/som/ambiente.js';
import { MOMENTOS_DA_VOZ, dizer, aoFalar, vozFx } from '../src/som/voz.js';
import { FASES } from '../src/conteudo/fases.js';

test('cada mapa tem música e som de fundo só dele', () => {
  const vistos = new Set();
  for (const { id } of FASES) {
    assert.ok(TRILHAS[id], `música de ${id}`); assert.ok(AMBIENTES[id]?.fundo.length && AMBIENTES[id].solta.length, `ambiente de ${id}`); vistos.add(TRILHAS[id].notas);
    assert.equal(trilhaDe('chefe', id).tom, TRILHAS[id].tom); assert.equal(trilhaDe('vitoria', id).tom, TRILHAS[id].tom);
  }
  assert.equal(vistos.size, FASES.length);
});

test('toda partitura fecha a conta e só chama músico que existe, na nota que ele alcança', () => {
  for (const [humor, mapas] of [['menu', ['catacumba']], ...['jogo', 'chefe', 'vitoria'].map((h) => [h, FASES.map((f) => f.id)])]) for (const mapa of mapas) {
    const p = peca(humor, mapa), onde = `${humor} ${mapa}`; for (const l of [p.arco, p.taiko, p.taikinho, p.caixa]) assert.equal(l.length, p.passos, onde);
    for (const f of p.forma) assert.equal(p.partes[f].mel.length, p.partes[f].acordes.length, `${onde} ${f}`);
    let antes = 0; for (const calor of [0, 0.5, 1]) {
      let q = 0; for (let k = 0; k < p.compassos.length; k++) for (let i = 0; i < p.passos; i++) passo(p, humor, k, i, calor, 0, (id, n, atraso, dur, vol) => {
        const d = INSTRUMENTOS[id]; assert.ok(d, `${onde}: ${id}`); assert.ok([n, atraso, dur, vol].every(Number.isFinite) && dur > 0 && vol >= 0 && vol < 1.3, `${onde}: ${id} ${[n, atraso, dur, vol]}`);
        if (d.raiz.length > 2) assert.ok(n >= d.raiz[0] - 5 && n <= d.raiz.at(-1) + 17, `${onde}: ${id} não alcança ${n}`); q++;
      });
      assert.ok(q > antes || humor === 'menu', `${onde}: mais monstros, mais orquestra`); antes = q;
    }
    assert.ok(andamento(p, 'jogo', 1) > andamento(p, 'jogo', 0));
  }
});

test('os instrumentos saem inteiros, sem estalo e afinados', () => {
  for (const id in INSTRUMENTOS) {
    const d = INSTRUMENTOS[id], n = d.raiz[d.raiz.length >> 1], g = gravar(id, n); let m = 0;
    for (const s of g.dados) { for (const v of s) { assert.ok(Number.isFinite(v), id); m = Math.max(m, Math.abs(v)); } assert.ok(Math.abs(s.at(-1)) < 0.03, `${id} acaba em silêncio`); }
    assert.ok(Math.abs(m - 0.9) < 0.01, id); if (d.raiz.length < 3) continue;
    // mede a volta da onda: ela tem de se parecer com ela mesma um período depois, e mais do que meio tom para o lado
    const s = g.dados[0], T = TAXA / (hz(n) * g.afina), i0 = Math.floor(TAXA * 0.12), parece = (p) => { let a = 0, b = 0, c = 0; for (let i = i0; i < i0 + 6000; i++) { const x = i + p, w = x | 0, y = s[w] + (s[w + 1] - s[w]) * (x - w); a += s[i] * y; b += s[i] * s[i]; c += y * y; } return a / Math.sqrt(b * c); };
    assert.ok(parece(T * 4) > parece(T * 4 * 2 ** (1 / 12)) && parece(T * 4) > parece(T * 4 / 2 ** (1 / 12)) && parece(T * 4) > 0.5, `${id} desafinou: ${parece(T * 4)}`);
  }
});

test('a voz conhece todos os momentos que o jogo pede e o guia de gravações lista todos', () => {
  const pedidos = [...`${readFileSync('src/main.js')}${readFileSync('src/som/voz.js')}`.matchAll(/dizer\(([^;]*?)\)/g)].flatMap((m) => [...m[1].matchAll(/'(\w+)'/g)].map((x) => x[1])).filter((id) => !['frango', 'embrulho'].includes(id));
  assert.ok(pedidos.length > 15); for (const id of pedidos) assert.ok(MOMENTOS_DA_VOZ.includes(id), id);
  const guia = readFileSync('src/som/gravacoes/LEIA.md', 'utf8'); for (const id of MOMENTOS_DA_VOZ) assert.ok(guia.includes(`\`${id}\``), id);
});

test('sem som ligado a legenda ainda aparece e nada quebra', () => {
  const ditos = []; aoFalar((t) => ditos.push(t)); dizer('comeco'); vozFx.dor(); vozFx.mimo({ g: 'frango' }); assert.equal(ditos.length, 3); assert.match(ditos[0], /PRILILI/); dizer('nao existe'); aoFalar(null);
});

test('toda runa que avisa o disparo tem som', () => {
  const som = readFileSync('src/som/som.js', 'utf8'), lista = eval(/const DISPARO = (\[[^\]]*\])/.exec(som)[1]);
  for (const f of readdirSync('src/conteudo/runas')) for (const [, k] of readFileSync(`src/conteudo/runas/${f}`, 'utf8').matchAll(/fx\.disparo\((\d+)/g)) { assert.ok(lista[k], `${f}: disparo ${k}`); assert.ok(som.includes(`  ${lista[k]}: [`), lista[k]); }
});
