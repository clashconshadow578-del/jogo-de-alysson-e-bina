// O caminho até o chefão: trechos, tarefas obrigatórias, o rio de monstros e quem foge.
import test from 'node:test';
import assert from 'node:assert/strict';
import { novaPartida, passo } from '../src/regras/partida.js';
import { inimigo } from '../src/regras/hordas.js';
import { ferir } from '../src/regras/dano.js';
import { novaTarefa, alerta } from '../src/regras/tarefas.js';
import { metrosAteChefe, capangaDe } from '../src/regras/diretor.js';
import { entrarChefe } from '../src/regras/chefe.js';
import { semente } from '../src/regras/util.js';
import { novoSave } from '../src/progresso/progresso.js';
import { TAREFAS, TRECHOS, PRIMEIRAS, FUGA } from '../src/conteudo/tarefas.js';
import { RITMO } from '../src/conteudo/ritmo.js';
import { ATOS } from '../src/conteudo/atos.js';
import { calar, dar, semTela } from '../tools/ajuda-testes.js';

const DT = 1 / 40;
const nova = (sd = 1, fx) => { const s = novaPartida({ save: novoSave(), rng: semente(sd), ...(fx && { fx }) }); s.modo = 'corrida'; s.portoes = 0; s.escolha = null; s.proxObjeto = 1e9; return s; };
const firme = (s) => { s.vida = s.S.vida = 1e12; semTela(s); };

test('só desviar não passa: sem a tarefa o portão fica trancado e a horda engrossa', () => {
  const avisos = [], s = nova(3, new Proxy({}, { get: (_, k) => () => avisos.push(k) })); calar(s); s.x = s.alvo = 0; const conta = [];
  for (let q = 0; q < 40 * 140; q++) { firme(s); const n = s.nascidos; passo(s, DT); conta.push(s.nascidos - n); assert.equal(s.trecho, 1); assert.equal(s.ato, 1); }
  assert.equal(s.modo, 'corrida'); assert.ok(s.tranca > 60); assert.ok(avisos.includes('trancou')); assert.ok(s.ft < RITMO.duracao(1) / TRECHOS);
  const soma = (a, b) => conta.slice(a * 40, b * 40).reduce((x, y) => x + y, 0); assert.ok(soma(110, 140) > soma(0, 30) * 2, `${soma(0, 30)} → ${soma(110, 140)}`);
  s.tarefa.n = s.tarefa.meta; for (let q = 0; q < 8; q++) passo(s, DT); assert.equal(s.trecho, 2); assert.ok(s.modo === 'corrida' && s.tarefa.trecho !== 1 && avisos.includes('tarefaFeita') && avisos.includes('trecho'));
});

test('cada ato tem 3 trechos com tarefas diferentes, e só depois da terceira vem o capanga', () => {
  const s = nova(5); calar(s); const vistas = [];
  for (let q = 0; q < 40 * 400 && s.modo !== 'limpando'; q++) { firme(s); if (s.tarefa.id !== vistas.at(-1)) vistas.push(s.tarefa.id); s.tarefa.n = s.tarefa.meta; if (s.escolha) s.escolha.pressa = true; passo(s, DT); }
  assert.deepEqual(vistas, PRIMEIRAS); assert.ok(capangaDe(s) >= 0); assert.equal(s.tranca, 0);
  const b = nova(8); let antes = []; for (let k = 0; k < 300; k++) { b.fase = 3; const id = novaTarefa(b).id; assert.ok(!antes.includes(id), 'não repete as duas últimas'); antes = [id, ...antes].slice(0, 2); }
});

test('o caminho até o chefão ficou 3 vezes mais longo, e a barra de distância só diminui', () => {
  for (let f = 1; f < 30; f++) assert.equal(RITMO.duracao(f), 3 * Math.min(50, 40 + f));
  const s = nova(); assert.equal(metrosAteChefe(s), 5 * RITMO.duracao(1) * RITMO.corrida); let m = Infinity;
  for (let a = 1; a <= ATOS.length; a++) for (const q of [0, 0.5, 1]) { s.ato = a; s.ft = RITMO.duracao(1) * q; assert.ok(metrosAteChefe(s) <= m); m = metrosAteChefe(s); } assert.equal(m, 0);
});

// uma jogadora comum: anda até onde a tarefa pede e atira no que passar
function jogar(s) {
  const m = s.tarefa; if (m.id === 'luz') return m.x; if (m.id === 'ovo') { let z = -99, x = m.x; for (let i = 0; i < s.n; i++) if (s.ehp[i] > 0 && s.ez[i] < -3 && Math.abs(s.ex[i] - m.x) < 1.3 && s.ez[i] > z) { z = s.ez[i]; x = s.ex[i]; } return x; }
  const o = s.objetos.filter((p) => (p.t === 'alma' || p.t === 'selo') && p.z < 1).sort((a, b) => b.z - a.z)[0]; if (o) return o.x;
  let z = -99, x = s.x; for (let i = 0; i < s.n; i++) if (s.ehp[i] > 0 && s.ez[i] < -1 && s.ez[i] > (m.id === 'chaves' && !s.emissao[i] ? 99 : z)) { z = s.ez[i]; x = s.ex[i]; } return x;
}
test('toda tarefa dá para cumprir, em qualquer mapa, e nenhuma trava o jogo', () => {
  for (const id in TAREFAS) for (const [fase, sd] of [[1, 1], [1, 2], [2, 3], [6, 4], [10, 5]]) {
    const s = nova(sd); s.fase = fase; s.ato = 2; novaTarefa(s, id); dar(s, 'pressa', 3); s.S.dano = 1e20; let t = 0; const m = s.tarefa; assert.ok(m.meta > 0);
    while (!m.feito && t < 200) { firme(s); s.S.dano = 1e20; s.alvo = jogar(s); passo(s, DT); t += DT; if (fase > 1) for (let i = 0; i < s.n; i++) if (s.ez[i] > -12 && Math.abs(s.ex[i] - s.x) < 2) { s.ecasca[i] = 0; ferir(s, i, 1e90, 0); } } // nos mapas fundos a arma já pega uma faixa inteira
    assert.ok(m.feito, `${id} no mapa ${fase} parou em ${m.n}/${m.meta}`); assert.ok(t > 3, `${id} saiu em ${t.toFixed(1)}s: fácil demais`); assert.ok(s.cristais > 0); assert.equal(s.conta.tarefas, 1);
  }
});

test('as tarefas pedem ação: parada e sem atirar, nada anda (a luz e o ovo castigam quem ignora)', () => {
  for (const id of ['faxina', 'almas', 'selos', 'chaves']) { const s = nova(6); calar(s); novaTarefa(s, id); s.x = s.alvo = -4.2; for (let q = 0; q < 40 * 40; q++) { firme(s); passo(s, DT); } assert.ok(s.tarefa.n <= 1 && !s.tarefa.feito, `${id}: ${s.tarefa.n}`); }
  const s = nova(6); calar(s); s.fase = 3; novaTarefa(s, 'ovo'); let quebrou = 0; for (let q = 0; q < 40 * 60 && !s.tarefa.feito; q++) { firme(s); passo(s, DT); quebrou = s.tarefa.falhas; } assert.ok(quebrou > 0, 'ninguém defendeu e o ovo não quebrou');
  const l = nova(6); calar(l); novaTarefa(l, 'luz'); l.x = l.alvo = -4.2; for (let q = 0; q < 40 * 13; q++) { firme(l); passo(l, DT); } assert.ok(!l.tarefa.feito && l.tarefa.n < 9);
});

test('quem escapa com a chave volta mais fraco, e selo perdido pede menos tiros', () => {
  const s = nova(4); calar(s); novaTarefa(s, 'chaves'); const vida = [], selos = []; for (let q = 0; q < 40 * 60; q++) { firme(s); s.x = s.alvo = 4.2; s.proxMonstro = 9; passo(s, DT); for (let i = 0; i < s.n; i++) if (s.emissao[i] && s.ez[i] < -44) vida.push([s.tarefa.falhas, s.emax[i]]); }
  const de = (f) => vida.find((v) => v[0] === f)?.[1]; assert.ok(s.tarefa.falhas >= 3); assert.ok(de(4) < de(0));
  novaTarefa(s, 'selos'); for (let q = 0; q < 40 * 60; q++) { firme(s); s.x = s.alvo = 4.2; s.proxMonstro = 9; passo(s, DT); for (const o of s.objetos) if (o.t === 'selo' && !selos.includes(o)) selos.push(o); }
  assert.ok(selos.length > 4); assert.ok(selos.at(-1).total < selos[0].total || selos[0].total === 3);
});

test('os monstros vêm num rio que só engrossa: sem ondas, sem buraco e sem voltar atrás de um mapa para o outro', () => {
  let antes = 0; for (let f = 1; f <= 30; f++) for (const q of [0, 0.25, 0.5, 0.75, 0.999]) { const r = RITMO.fluxo(f, q); assert.ok(r > antes); antes = r; } assert.ok(Math.abs(RITMO.fluxo(3, 1) - RITMO.fluxo(4, 0)) < 1e-9);
  for (const f of [2, 5]) {
    const s = nova(7); calar(s); s.fase = f; s.ft = 5; s.x = s.alvo = 0; const nasce = []; let n = 0, t = 0;
    for (let q = 0; q < 40 * 30; q++) { firme(s); s.tarefa.feito = false; s.tarefa.n = 0; passo(s, DT); t += DT; if (s.nascidos > n) { nasce.push(...Array(s.nascidos - n).fill(t)); n = s.nascidos; } }
    assert.ok(n > 40, `mapa ${f}: ${n}`); const vao = nasce.slice(1).map((x, i) => x - nasce[i]), medio = 30 / n; assert.ok(Math.max(...vao) < medio * 9, `mapa ${f}: buraco de ${Math.max(...vao).toFixed(2)}s`);
    let pico = 0; for (let i = 1; i < nasce.length; i++) { let k = 0; while (nasce[i + k] === nasce[i]) k++; pico = Math.max(pico, k); } assert.ok(pico <= Math.ceil(DT / medio) + 1, `mapa ${f}: ${pico} de uma vez é onda`);
  }
});

test('quem foge avisa o chefão: quanto mais gente passa, mais vida ele tem, e zera no mapa seguinte', () => {
  const chefe = (fugas) => { const s = nova(2); s.nascidos = 400; s.fugas = fugas; entrarChefe(s); return s.chefe.max; }, limpo = chefe(0);
  assert.ok(Math.abs(chefe(400) / limpo - (1 + FUGA.vida)) < 1e-6); assert.ok(chefe(200) > chefe(100) && chefe(100) > limpo);
  const s = nova(2); calar(s); s.S.vida = s.vida = 1e9; s.x = s.alvo = 4; s.proxMonstro = 1e9; const i = inimigo(s, 0, -4, 6, 0, 0); s.ev[i] = 4; for (let q = 0; q < 80; q++) passo(s, DT); assert.equal(s.fugas, 1);
  const m = inimigo(s, 0, -4, -9, 0, 0); ferir(s, m, 1e9, 0); passo(s, DT); assert.equal(s.fugas, 1, 'derrubado não é fuga'); assert.ok(alerta(s) > 0 && alerta(s) < 0.05, 'os primeiros não disparam a conta');
});
