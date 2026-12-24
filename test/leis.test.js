// O jogo contra a jogadora: cada mapa é mais duro que o anterior, as leis só se acumulam e a mesma arma não serve para tudo.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { novaPartida, passo } from '../src/regras/partida.js';
import { semente } from '../src/regras/util.js';
import { inimigo } from '../src/regras/hordas.js';
import { ferir, defesa } from '../src/regras/dano.js';
import { recalcular, curar, decorar } from '../src/regras/atributos.js';
import { trocarArma } from '../src/regras/armas.js';
import { ganharRuna } from '../src/regras/runas.js';
import { tiro } from '../src/regras/tiros.js';
import { dadosChefe } from '../src/regras/diretor.js';
import { FASES, mapaDe } from '../src/conteudo/fases.js';
import { RITMO } from '../src/conteudo/ritmo.js';
import { LEIS, leis, leiDoMapa, vezes } from '../src/conteudo/leis.js';
import { ELEMENTOS, FRACO, elementoDaArma, elementoDaRuna, vantagem, resiste } from '../src/conteudo/elementos.js';
import { ARMAS } from '../src/conteudo/armas/index.js';
import { RUNAS } from '../src/conteudo/runas/index.js';
import { novoSave } from '../src/progresso/progresso.js';
import { temIcone } from '../src/telas/icones.js';

const nova = (fase = 1, sd = 3) => { const s = novaPartida({ save: novoSave(), rng: semente(sd) }); s.fase = fase; recalcular(s); s.modo = 'corrida'; s.portoes = 0; s.escolha = null; s.cd = 1e9; return s; };

test('cada mapa é mais difícil que o anterior em tudo, para sempre', () => {
  let a = null;
  for (let f = 1; f <= 60; f++) {
    const l = leis(f), b = { vida: RITMO.hp(f, 0.5), fim: RITMO.hp(f, 1), dano: RITMO.dano(f), gente: RITMO.fluxo(f, 0), chefe: RITMO.hpChefe(f) * l.nobre, vel: l.vel, casca: l.casca, mutante: l.mutante, correria: l.correria, nobre: l.nobre, tiro: l.tiroVel, forte: l.tiroDano };
    for (const [k, v] of Object.entries(b)) assert.ok(Number.isFinite(v) && (!a || v >= a[k]), `mapa ${f}: ${k}`);
    if (a) { for (const k of ['vida', 'fim', 'dano', 'gente', 'chefe']) assert.ok(b[k] > a[k], `mapa ${f}: ${k} parou`); const m = leis(f - 1); assert.ok(l.armadura <= m.armadura && l.cura <= m.cura && l.memoria <= m.memoria); assert.ok(resiste(f) <= resiste(f - 1)); } a = b;
  }
});

test('todo mapa depois do primeiro traz uma lei nova, e nenhuma sai', () => {
  assert.equal(leiDoMapa(1), null); for (const l of LEIS) assert.equal(vezes(1, l.id), 0);
  for (let f = 2; f <= 40; f++) { const l = leiDoMapa(f); assert.equal(vezes(f, l.id), vezes(f - 1, l.id) + 1); for (const x of LEIS) if (x !== l) assert.equal(vezes(f, x.id), vezes(f - 1, x.id)); assert.notDeepEqual(leis(f), f <= 12 ? leis(f - 1) : {}); }
  assert.equal(vezes(11, 'pressa'), 2);
});

test('as leis valem de verdade na partida', () => {
  const vel = (f) => { const s = nova(f, 1); let v = 0; for (let k = 0; k < 40; k++) v += RITMO.corrida + s.ev[inimigo(s, 0, 0, -20, 0, 0)]; return v; }; assert.ok(Math.abs(vel(2) / vel(1) - 1.06) < 0.01, 'pressa');
  const cascas = (f) => { const s = nova(f); let q = 0; for (let k = 0; k < 400; k++) q += s.ecasca[inimigo(s, 0, 0, -20, 0, 0)]; return q; }; assert.equal(cascas(3), 0); assert.ok(cascas(4) > 30 && cascas(4) < 95, 'couraça');
  const s = nova(5); s.S.arm = 20; assert.ok(defesa(s) > 0.5); s.fase = 4; assert.equal(defesa(s), 0.5, 'ferrugem');
  const c = nova(10); c.vida = 1; c.S.vida = 1000; curar(c, 100); assert.ok(Math.abs(c.vida - 81) < 1e-6, 'jejum');
  const t = nova(9); tiro(t, 0, -10, 0, 10, 4); assert.ok(Math.abs(t.tvz[0] - 11.5) < 1e-5 && Math.abs(t.td[0] - 5) < 1e-5, 'pontaria');
  const elite = (f) => { const x = nova(f, 2); const i = inimigo(x, 0, 0, -20, 1, 0), j = inimigo(x, 0, 0, -20, 0, 0); return x.emax[i] / x.emax[j]; }; assert.ok(Math.abs(elite(8) / elite(7) - 1.3) < 0.01, 'nobreza');
  const corre = (hp) => { const x = nova(7); x.proxMonstro = x.proxObjeto = 1e9; x.x = x.alvo = 4.2; const i = inimigo(x, 0, -3, -30, 0, 0); x.ecasca[i] = 0; x.ehp[i] = x.emax[i] * hp; for (let k = 0; k < 30; k++) passo(x, 1 / 60); return x.ez[i] + 30; }; assert.ok(corre(0.4) > corre(0.9) * 1.3, 'desespero');
});

test('Lei da Memória: o que mais bateu no mapa passado bate menos, e trocar de arma despista', () => {
  const s = nova(5); s.danos[0] = 900; s.danos[3] = 100; decorar(s); assert.deepEqual(s.manjado, { w: 0, arma: 'pistolinha' }); s.fase = 6; recalcular(s); const k = s.vale[0] / vantagem(6, elementoDaArma('pistolinha')); assert.ok(Math.abs(k - 0.75) < 1e-6);
  s.save.armas.varinha = 1; trocarArma(s, 'varinha'); assert.ok(Math.abs(s.vale[0] - vantagem(6, elementoDaArma('varinha'))) < 1e-6);
  s.danos[3] += 5000; decorar(s); assert.equal(s.manjado.w, 3); decorar(s); s.danos[0] += 1; decorar(s); assert.equal(s.manjado.w, 0, 'conta só o que bateu no mapa que acabou');
});

test('elementos: toda arma tem um, todo mapa é fraco contra um e resiste a outro, e ninguém serve para tudo', () => {
  for (const id in ARMAS) assert.ok(ELEMENTOS[elementoDaArma(id)], id); for (const id in RUNAS) { const e = elementoDaRuna(id); assert.ok(e === null || ELEMENTOS[e], id); } for (const e in ELEMENTOS) assert.ok(temIcone(ELEMENTOS[e].icone), e);
  for (const m of FASES) { assert.ok(ELEMENTOS[m.fraco] && ELEMENTOS[m.resiste] && m.fraco !== m.resiste, m.id); }
  for (const e in ELEMENTOS) { const v = FASES.map((_, i) => vantagem(i + 1, e)); assert.ok(Math.max(...v) === FRACO && Math.min(...v) < 1, `${e} não tem lado bom ou lado ruim`); assert.ok(Object.keys(ARMAS).some((id) => elementoDaArma(id) === e)); }
  assert.equal(vantagem(1, 'impacto'), 1, 'a primeira arma no primeiro mapa: nem ajuda nem atrapalha'); assert.equal(mapaDe(3).resiste, 'impacto', 'mas não leva ninguém longe');
});

test('o elemento muda o dano do tiro e das runas, também no chefão, e a troca de arma vale na hora', () => {
  const bate = (s, w) => { const i = inimigo(s, 0, 0, -8, 0, 0); s.ecasca[i] = 0; s.ehp[i] = s.emax[i] = 1e9; ferir(s, i, 100, w, false); return 1e9 - s.ehp[i]; }, perto = (a, b) => assert.ok(Math.abs(a - b) < 0.2, `${a} e ${b}`);
  const s = nova(3); perto(bate(s, 0), 100 * resiste(3)); s.save.armas.varinha = 1; trocarArma(s, 'varinha'); perto(bate(s, 0), 100 * FRACO);
  const r = nova(1); ganharRuna(r, 'brasa'); ganharRuna(r, 'catapora'); perto(bate(r, RUNAS.brasa.idx), 100 * FRACO); perto(bate(r, RUNAS.catapora.idx), 100 * resiste(1)); perto(bate(r, 123), 100); assert.ok(dadosChefe(r));
});
