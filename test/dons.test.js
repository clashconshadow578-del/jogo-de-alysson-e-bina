// Os portais: dons que mudam o jeito de jogar, sem limite, e os pactos com preço.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { novaPartida, passo } from '../src/regras/partida.js';
import { inimigo } from '../src/regras/hordas.js';
import { ferir, apanhar } from '../src/regras/dano.js';
import { passarPortal, carregarPortal } from '../src/regras/objetos.js';
import { ganharDom, sortearDons, tirosDoDom, vezes } from '../src/regras/dons.js';
import { danoTiro, cadencia } from '../src/regras/arma.js';
import { novaTarefa } from '../src/regras/tarefas.js';
import { semente } from '../src/regras/util.js';
import { novoSave } from '../src/progresso/progresso.js';
import { DONS, PACTO, PRECOS } from '../src/conteudo/dons.js';
import { DOM_FX, FIGURA_DOM } from '../src/visual/portais.js';
import { temIcone } from '../src/telas/icones.js';
import { correr, calar, semTela } from '../tools/ajuda-testes.js';

const DT = 1 / 60;
const nova = (sd = 1, fx) => { const s = correr(novaPartida({ save: novoSave(), rng: semente(sd), ...(fx && { fx }) })); s.proxMonstro = s.proxObjeto = 1e9; return s; };
const portal = (g, preco = null) => ({ id: 7, t: 'portal', g, v: DONS[g].v, falta: tirosDoDom(g, 0), sobe: 0, par: 1, x: 0, w: 2.45, z: -9, hp: 0, flash: 0, preco });
const poe = (s, x, z, vida = 1e6) => { const i = inimigo(s, 0, x, z, 0, 0); s.ehp[i] = s.emax[i] = vida; s.ev[i] = -4; return i; };
const com = (id, v, sd, fx) => { const s = nova(sd, fx); calar(s); s.xpPrec = 1e12; s.S.crit = 0; ganharDom(s, id, v); s.S.crit = 0; return s; };

test('portal sobe enquanto leva tiro, sem limite: cada tiro conta um e o que falta bate com o que aparece', () => {
  for (const g in DONS) {
    const s = nova(), p = portal(g); let q = p.falta; assert.ok(q > 1, g);
    for (let n = 1; n < 8; n++) { for (; q > 1; q--) { carregarPortal(s, p); assert.equal(p.falta, q - 1); assert.equal(p.sobe, n - 1); } carregarPortal(s, p); assert.equal(p.sobe, n); assert.ok(Math.abs(p.v - DONS[g].v - DONS[g].passo * n) < 1e-6, g); q = p.falta; }
    let antes = 0; for (let k = 0; k < 5; k++) { for (let i = 0; i < 9000; i++) carregarPortal(s, p); assert.ok(p.v > antes + DONS[g].passo, `${g} parou em ${p.v}`); antes = p.v; }
    for (let n = 0; n < 200; n++) assert.ok(tirosDoDom(g, n + 1) >= tirosDoDom(g, n)); passarPortal(s, p); assert.equal(s.dons[g].v, p.v); passarPortal(s, portal(g)); assert.ok(Math.abs(s.dons[g].v - p.v - DONS[g].v) < 1e-9, 'pegar de novo soma'); assert.equal(s.dons[g].q, 2);
  }
});

test('os portais não dão mais vida, cura ou dano puro, e vêm sempre dois diferentes', () => {
  for (const velho of ['dano', 'cad', 'vida', 'regen', 'arm', 'cura', 'ult']) assert.ok(!DONS[velho]); assert.ok(Object.keys(DONS).length >= 14);
  const s = nova(), viu = new Set(); let pactos = 0, n = 0, antes = []; for (let k = 0; k < 600; k++) { const [a, b] = sortearDons(s); assert.notEqual(a.g, b.g); assert.ok(!antes.includes(a.g) && !antes.includes(b.g), 'não repete os da vez anterior'); antes = [a.g, b.g]; for (const o of [a, b]) { viu.add(o.g); n++; if (o.preco) { pactos++; assert.ok(PRECOS[o.preco]); assert.ok(o.v >= DONS[o.g].v * PACTO.forca - 0.01); } } }
  assert.equal(viu.size, Object.keys(DONS).length); assert.ok(pactos / n > 0.2 && pactos / n < 0.4);
  const p = nova(); p.nObjeto = 0; p.proxObjeto = 0; p.ft = 1; passo(p, DT); assert.deepEqual(p.objetos.map((o) => o.t), ['portal', 'portal']); assert.ok(p.objetos.every((o) => !o.preco), 'os primeiros vêm limpos');
});

test('cada dom faz o que o texto promete', () => {
  const dano = (id, v, faz = () => {}, z = -15) => { const s = com(id, v), i = poe(s, 0, z); faz(s, i); ferir(s, i, 100, 0); return [s, 1e6 - s.ehp[i], i]; };
  assert.deepEqual([vezes({ rng: () => 0.5 }, 1.3), vezes({ rng: () => 0.2 }, 1.3)], [1, 2]);
  { const s = com('ricochete', 100), a = poe(s, 0, -10), b = poe(s, 1, -12); ferir(s, a, 100, 0); assert.ok(Math.abs(1e6 - s.ehp[b] - 60) < 0.2); assert.ok(Math.abs(1e6 - s.ehp[a] - 100) < 0.2); }
  { const conta = (v) => { const s = nova(4); s.S.crit = 0; if (v) ganharDom(s, 'gemeo', v); let n = 0; for (let q = 0; q < 60 * 20; q++) { const b = s.bn; s.bn = 0; passo(s, DT); n += s.bn; s.n = 0; void b; } return n; }; const [um, dois] = [conta(0), conta(100)]; assert.ok(dois > um * 1.7, `${um} → ${dois}`); }
  { const s = com('pipoca', 50), a = poe(s, 0, -10, 10), d = danoTiro(s); poe(s, 1, -10); ferir(s, a, 1e9, 0); for (let q = 0; q < 12; q++) passo(s, DT); const j = [...s.ehp.slice(0, s.n)].findIndex((h, i) => s.emax[i] === 1e6); assert.ok(Math.abs(1e6 - s.ehp[j] - d / 2) < 0.2, '50% do dano dela'); }
  { const s = com('tomada', 100), a = poe(s, 0, -10), l = [1, 2, 3].map((k) => poe(s, k, -11)); ferir(s, a, 1, 0); assert.ok(l.filter((i) => s.ehp[i] < 1e6).length >= 2); }
  { const [s, , i] = dano('frio', 100); assert.ok(s.elento[i] >= 1.9); const hp = s.ehp[i]; ferir(s, i, 100, 0); assert.ok(Math.abs(hp - s.ehp[i] - 130) < 0.2); }
  { const s = com('grandao', 50), e = inimigo(s, 0, 0, -10, 1, 0), c = poe(s, 2, -10); s.ehp[e] = s.emax[e] = 1e6; s.ecasca[e] = 0; ferir(s, e, 100, 0); ferir(s, c, 100, 0); assert.ok(Math.abs(1e6 - s.ehp[e] - 150) < 0.2 && Math.abs(1e6 - s.ehp[c] - 100) < 0.2); }
  assert.ok(Math.abs(dano('cara', 50, undefined, -5)[1] - 150) < 0.2); assert.ok(Math.abs(dano('cara', 50, undefined, -15)[1] - 100) < 0.2);
  { const leva = (parte) => { const s = com('teimosia', 100); s.S.arm = 0; s.S.vida = 1000; s.vida = 1000 * parte; apanhar(s, 10); return 1000 * parte - s.vida; }; assert.ok(leva(0.1) < leva(0.5) && leva(0.5) < leva(1)); }
  { const s = com('embalo', 5), c0 = cadencia(s); for (let k = 0; k < 10; k++) ferir(s, poe(s, 0, -10, 1), 9, 0); assert.ok(Math.abs(cadencia(s) / c0 - 1.5) < 1e-6); for (let q = 0; q < 120; q++) passo(s, DT); assert.ok(Math.abs(cadencia(s) - c0) < 1e-6, 'parou de matar, zerou'); }
  { const s = com('fome', 10), d0 = danoTiro(s); for (let k = 0; k < 60; k++) { ferir(s, poe(s, 0, -10, 1), 9, 0); s.n = 0; } assert.ok(Math.abs(danoTiro(s) / d0 - 1.1) < 1e-6); }
  { const s = com('medalha', 10), d0 = danoTiro(s); novaTarefa(s, 'faxina').n = 1e9; passo(s, DT); assert.ok(Math.abs(danoTiro(s) / d0 - 1.1) < 1e-6); }
  { const s = com('vampira', 5); s.S.regen = 0; s.vida = s.S.vida * 0.5; const v = s.vida; for (let k = 0; k < 9; k++) ferir(s, poe(s, 0, -10, 1), 9, 0); assert.ok(Math.abs(s.vida - v - s.S.vida * 0.05) < 1e-6, 'no máximo 4 por segundo'); }
  { const [s, , i] = dano('empurrao', 100); assert.ok(s.ekz[i] < -5); }
  { const s = com('rasteira', 100); s.x = s.alvo = 4; const i = poe(s, -3, 0.5, danoTiro(s) * 1.5); s.ev[i] = 0; for (let q = 0; q < 60 * 2; q++) passo(s, DT); assert.equal(s.fugas, 0); assert.ok(s.abates === 1); }
  { const s = com('cofre', 100), m = s.moedas, c = s.cristais, l = nova(); calar(l); ferir(l, poe(l, 0, -10, 1), 9, 0); ferir(s, poe(s, 0, -10, 1), 9, 0); assert.equal(s.moedas - m, l.moedas + 5); assert.ok(s.cristais - c > l.cristais); }
});

test('o preço do pacto cai nos monstros, soma, e acaba junto com o mapa', () => {
  const s = nova(); calar(s); s.rng = () => 0.5; const mede = () => { const i = inimigo(s, 0, 0, -30, 0, 0), r = [s.ehp[i], 4 + s.ev[i]]; s.n = 0; return r; }, [hp, vel] = mede();
  passarPortal(s, portal('fome', 'vida')); passarPortal(s, portal('fome', 'vel')); passarPortal(s, portal('fome', 'vel')); const [h2, v2] = mede(); assert.ok(Math.abs(h2 / hp - 1.12) < 1e-5 && Math.abs(v2 / vel - 1.12) < 1e-5);
  const g = nova(); const meta = novaTarefa(g, 'faxina').meta; passarPortal(g, portal('fome', 'tarefa')); assert.ok(novaTarefa(g, 'faxina').meta > meta);
  s.ato = 5; s.modo = 'vitoria'; s.pausaFase = 0; semTela(s); passo(s, DT); assert.equal(s.fase, 2); assert.ok(Object.values(s.pacto).every((v) => v === 0)); assert.ok(s.dons.fome.v > 0, 'o dom fica');
});

test('todo dom tem figura, cor, ícone, som e efeito na tela', () => {
  const som = readFileSync(join(import.meta.dirname, '../src/som/som.js'), 'utf8'), cores = new Set(), figuras = new Set();
  const e = { boca: { x: 0, y: 1, z: -1 }, hx: 0, n: 0, freio: () => false, tremer() {} }; for (const k of ['solta', 'grande', 'anel', 'faiscas', 'cacos', 'texto', 'raio']) e[k] = (...a) => { e.n++; assert.ok(a.every((x) => x !== undefined && !Number.isNaN(x)), `${k} ${a}`); };
  for (const id in DONS) {
    const d = DONS[id]; assert.ok(temIcone(d.icone), d.icone); assert.ok(FIGURA_DOM[id] >= 10, id); cores.add(d.cor); figuras.add(FIGURA_DOM[id]); assert.ok(d.desc('9%').includes('9%'), id);
    if (id === 'grandao' || id === 'cara') continue; e.n = 0; DOM_FX[id](e, 0.4, -5, 1, -7); assert.ok(e.n > 0, id); assert.ok(som.includes(`d_${id}:`), id);
  }
  assert.equal(cores.size, Object.keys(DONS).length); assert.equal(figuras.size, cores.size);
});
