// Garante a separação do projeto: mexer no visual não pode quebrar as regras, e vice-versa.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, dirname, relative, sep } from 'node:path';

const RAIZ = join(import.meta.dirname, '..', 'src');
const PODE = { // quem pode importar de quem
  conteudo: ['conteudo', 'regras'], regras: ['regras', 'conteudo'], progresso: ['progresso', 'conteudo'],
  visual: ['visual', 'conteudo', 'regras', 'telas/formato.js'], telas: ['telas', 'conteudo', 'regras', 'progresso'], som: ['som'], controle: ['controle', 'conteudo'],
};
const arquivos = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? arquivos(p) : p.endsWith('.js') ? [p] : []; });

test('cada pasta só usa as pastas permitidas', () => {
  for (const a of arquivos(RAIZ)) {
    const aqui = relative(RAIZ, a).split(sep).join('/'), pasta = aqui.split('/')[0]; if (!PODE[pasta]) continue;
    for (const [, alvo] of readFileSync(a, 'utf8').matchAll(/from '([^']+)'/g)) {
      if (!alvo.startsWith('.')) { assert.ok(pasta === 'visual' && alvo === 'three', `${aqui} importa ${alvo}`); continue; }
      const d = relative(RAIZ, join(dirname(a), alvo)).split(sep).join('/');
      assert.ok(PODE[pasta].some((p) => d === p || d.startsWith(p + '/')), `${aqui} não deveria usar ${d}`);
    }
  }
});

test('todo inimigo e todo chefão tem modelo 3D, e toda fase tem tema', async () => {
  const [{ INIMIGOS }, { CHEFES }, { FASES }, mi, mc, { TEMAS }] = await Promise.all(['conteudo/inimigos/index.js', 'conteudo/chefes/index.js', 'conteudo/fases.js', 'visual/modelos/inimigos.js', 'visual/modelos/chefes.js', 'visual/temas.js'].map((f) => import(join(RAIZ, f))));
  for (const d of INIMIGOS) assert.ok(mi.MODELOS_INIMIGOS[d.id], d.id);
  for (const d of CHEFES) assert.ok(mc.MODELOS_CHEFES[d.id], d.id);
  for (const f of FASES) assert.ok(TEMAS[f.id], f.id);
});

test('todo item, mutação e mimo tem modelo 3D', async () => {
  const p = (f) => import(join(RAIZ, f));
  const [it, mi, mu, mm, mim, mom, ini, cab] = await Promise.all(['conteudo/itens/index.js', 'visual/modelos/itens.js', 'conteudo/mutacoes.js', 'visual/modelos/mutacoes.js', 'conteudo/mimos.js', 'visual/modelos/mimos.js', 'conteudo/inimigos/index.js', 'visual/modelos/mutacoes.js'].map(p));
  const cheio = (g, nome) => { const a = g.attributes.position.array; assert.ok(a.length > 30, nome); for (const v of a) assert.ok(Number.isFinite(v), nome); };
  for (const i of Object.values(it.ITENS)) for (let r = 0; r < 5; r++) cheio(mi.peca(i.espaco, i.conjunto.id, r), i.id);
  for (const m of mu.MUTACOES) { cheio(mm.MODELOS_MUTACOES[m.id](), m.id); assert.ok(mm.TINTA[m.id], m.id); }
  for (const d of ini.INIMIGOS) assert.ok(cab.CABECA[d.id], d.id);
  for (const k in mim.MIMOS) cheio(mom.MODELOS_MIMOS[k](), k);
  const [{ AURAS }, { MAGIAS, RELIQUIA }, { RELIQUIAS }] = await Promise.all(['visual/auras.js', 'visual/magias.js', 'conteudo/reliquias.js'].map(p));
  const jeito = new Set(); for (const id in it.ITENS) { assert.ok(AURAS[id], `aura ${id}`); assert.equal(typeof MAGIAS[id], 'function', `magia ${id}`); jeito.add(AURAS[id].slice(0, 4).join()); }
  assert.equal(jeito.size, Object.keys(it.ITENS).length, 'duas peças com a mesma aura'); for (const id in RELIQUIAS) assert.ok(RELIQUIA[id], `relíquia ${id}`);
});

test('cada runa tem peça, outra peça com a joia única e cor; a arma tem um corpo por nome; cada mapa aberto tem cenário completo', async () => {
  const p = (f) => import(join(RAIZ, f)), [{ RUNAS }, ar, { COR_RUNA }, { MUNDOS }, { ENFEITES }, { TEMAS }] = await Promise.all(['conteudo/runas/index.js', 'visual/modelos/runas.js', 'visual/arsenal.js', 'visual/mundos/index.js', 'visual/mundos/enfeites.js', 'visual/temas.js'].map(p));
  for (const id in RUNAS) { const a = ar.modeloRuna(id, false).attributes.position.array, b = ar.modeloRuna(id, true).attributes.position.array; assert.ok(a.length > 100 && b.length > 100, id); assert.ok(a.length !== b.length || a.some((v, i) => v !== b[i]), `${id} com joia é igual`); assert.ok(COR_RUNA[id], id); }
  for (const id in MUNDOS) { assert.ok(TEMAS[id]?.topo, id); assert.ok(MUNDOS[id].chao && MUNDOS[id].ceu, id); for (const [k] of MUNDOS[id].lados) assert.ok(ENFEITES[k]().attributes.position.array.length > 30, k); }
});

test('nada fica sem ícone', async () => {
  const p = (f) => import(join(RAIZ, f)), { temIcone } = await p('telas/icones.js');
  const [a, l, r, lo, ar, me, it, lj] = await Promise.all(['runas/index.js', 'livros.js', 'reliquias.js', 'loja.js', 'rebirth.js', 'metas.js', 'itens/index.js', 'lojinha.js'].map((f) => p('conteudo/' + f)));
  for (const id of [...Object.keys(a.RUNAS), ...Object.keys(l.LIVROS), ...Object.keys(r.RELIQUIAS), ...Object.keys(lo.LOJA), ...Object.keys(ar.ARVORE), ...Object.values(me.METAS).map((m) => m.icone), ...Object.keys(it.ESPACOS), ...Object.keys(lj.TRECOS), 'joia', 'cristal', 'troca', 'dado', 'bau', 'trofeu', 'ajustes', 'cadeado', 'segredo']) assert.ok(temIcone(id), id);
});

test('cada arma e cada personagem tem corpo, cores, tiro, skill, som e entrada no retrato', async () => {
  const p = (f) => import(join(RAIZ, f)), [{ ARMAS }, { HEROINAS }, ma, mh, v, { temIcone }] = await Promise.all(['conteudo/armas/index.js', 'conteudo/heroinas.js', 'visual/modelos/armas.js', 'visual/modelos/heroinas.js', 'visual/armas.js', 'telas/icones.js'].map(p));
  const som = readFileSync(join(RAIZ, 'som/som.js'), 'utf8'), cheio = (g, nome) => { const a = g.attributes.position.array; assert.ok(a.length > 300, nome); for (const x of a) assert.ok(Number.isFinite(x), nome); };
  const b = { n: 0, poe(...a) { this.n++; assert.ok(a.slice(0, 11).every((x) => x === undefined || Number.isFinite(x)), a.join()); } };
  const nada = () => {}, e = { boca: { x: 0.5, y: 1, z: -1 }, hx: 0, n: 0, tremer: nada }; for (const k of ['solta', 'grande', 'anel', 'faiscas', 'cacos', 'texto', 'raio', 'raioCeu']) e[k] = (...a) => { e.n++; assert.ok(a.every((x) => x !== undefined && !Number.isNaN(x)), `${k} ${a}`); };
  for (const id in ARMAS) {
    assert.equal(v.CARA[id].cores.length, 2, id); if (id === 'pistolinha') continue;
    cheio(ma.modeloArma(id), id); b.n = 0; v.TIRO_ARMA[id](b, 0, -5, 1, 0.1, 0.1, 1.3, 3); assert.ok(b.n > 1, id); assert.ok(som.includes(`t_${id}:`), `som do tiro de ${id}`);
    for (const extra of [undefined, 1, 30]) { e.n = 0; v.SKILL[id](e, 0.4, -5, ...(id === 'nuvem' ? [1, -7] : [extra ?? (id === 'olho' ? 5 : undefined)])); assert.ok(e.n > 0, id); }
  }
  for (const id in v.TIRO_SKILL) { b.n = 0; v.TIRO_SKILL[id](b, 0, -5, 1, 0, 0, 1, 2); assert.ok(b.n > 0, id); }
  for (const id in HEROINAS) { for (const g of [mh.modeloHeroina(id), mh.modeloHeroina(id, true, false), mh.enfeite(id), mh.modeloAsas(id)]) cheio(g, id); if (id !== 'prilili') { e.n = 0; v.SKILL_HEROI[id](e, 0, 0, 2); assert.ok(e.n > 0, id); } }
  for (const i of ['cabeca', 'dano', 'estrela', 'segredo', 'cadeado']) assert.ok(temIcone(i), i);
});
