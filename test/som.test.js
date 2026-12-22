import test from 'node:test';
import assert from 'node:assert/strict';
import { calorDe, levada } from '../src/som/musica.js';

const batidas = (h, c) => { let q = 0; for (let k = 0; k < 4; k++) for (let i = 0; i < 16; i++) { const l = levada(h, c, i, k); q += !!l.bumbo + !!l.caixa + !!l.chimbal + !!l.arpejo; } return q * levada(h, c, 0, 0).bpm; };

test('mais monstros, música mais frenética (e com teto)', () => {
  for (const h of ['jogo', 'chefe']) {
    const v = [0, 10, 40, 100, 250, 1400].map((n) => batidas(h, calorDe(n)));
    for (let i = 1; i < v.length; i++) assert.ok(v[i] > v[i - 1], `${h}: ${v}`);
    assert.ok(v.at(-1) > v[0] * 2.5); assert.ok(levada(h, calorDe(1e6), 0, 0).bpm <= 210);
  }
});
