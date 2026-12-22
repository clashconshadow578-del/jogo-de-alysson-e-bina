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

test('todo item, mutação, mimo e fusão tem modelo 3D', async () => {
  const p = (f) => import(join(RAIZ, f));
  const [it, mi, mu, mm, mim, mom, ini, cab, fa] = await Promise.all(['conteudo/itens/index.js', 'visual/modelos/itens.js', 'conteudo/mutacoes.js', 'visual/modelos/mutacoes.js', 'conteudo/mimos.js', 'visual/modelos/mimos.js', 'conteudo/inimigos/index.js', 'visual/modelos/mutacoes.js', 'visual/modelos/fadas.js'].map(p));
  const cheio = (g, nome) => { const a = g.attributes.position.array; assert.ok(a.length > 30, nome); for (const v of a) assert.ok(Number.isFinite(v), nome); };
  for (const i of Object.values(it.ITENS)) for (let r = 0; r < 5; r++) cheio(mi.peca(i.espaco, i.conjunto.id, r), i.id);
  for (const m of mu.MUTACOES) { cheio(mm.MODELOS_MUTACOES[m.id](), m.id); assert.ok(mm.TINTA[m.id], m.id); }
  for (const d of ini.INIMIGOS) assert.ok(cab.CABECA[d.id], d.id);
  for (const k in mim.MIMOS) cheio(mom.MODELOS_MIMOS[k](), k);
  const [{ FORMAS }, { AURAS }, { MAGIAS, RELIQUIA }, { RELIQUIAS }] = await Promise.all(['conteudo/formas.js', 'visual/auras.js', 'visual/magias.js', 'conteudo/reliquias.js'].map(p));
  FORMAS.forEach((f, i) => { assert.ok(fa.VISUAL[f.id], f.id); if (i) { cheio(fa.asasForma(i), `asas ${f.id}`); cheio(fa.enfeiteForma(i), `enfeite ${f.id}`); } });
  const jeito = new Set(); for (const id in it.ITENS) { assert.ok(AURAS[id], `aura ${id}`); assert.equal(typeof MAGIAS[id], 'function', `magia ${id}`); jeito.add(AURAS[id].slice(0, 4).join()); }
  assert.equal(jeito.size, Object.keys(it.ITENS).length, 'duas peças com a mesma aura'); for (const id in RELIQUIAS) assert.ok(RELIQUIA[id], `relíquia ${id}`);
});

test('cada arma tem modelo, evolução com outro modelo e cor; cada mapa aberto tem cenário completo', async () => {
  const p = (f) => import(join(RAIZ, f)), [{ ARMAS }, ar, { COR_ARMA }, { MUNDOS }, { ENFEITES }, { TEMAS }] = await Promise.all(['conteudo/armas/index.js', 'visual/modelos/armas.js', 'visual/arsenal.js', 'visual/mundos/index.js', 'visual/mundos/enfeites.js', 'visual/temas.js'].map(p));
  for (const id in ARMAS) { const a = ar.modeloArma(id, false).attributes.position.array, b = ar.modeloArma(id, true).attributes.position.array; assert.ok(a.length > 100 && b.length > 100, id); assert.ok(a.length !== b.length || a.some((v, i) => v !== b[i]), `${id} evoluída é igual`); assert.ok(COR_ARMA[id], id); }
  for (const id in MUNDOS) { assert.ok(TEMAS[id]?.topo, id); assert.ok(MUNDOS[id].chao && MUNDOS[id].ceu, id); for (const [k] of MUNDOS[id].lados) assert.ok(ENFEITES[k]().attributes.position.array.length > 30, k); }
});

test('nada fica sem ícone', async () => {
  const p = (f) => import(join(RAIZ, f)), { temIcone } = await p('telas/icones.js');
  const [a, l, r, lo, ar, me, it] = await Promise.all(['armas/index.js', 'livros.js', 'reliquias.js', 'loja.js', 'rebirth.js', 'metas.js', 'itens/index.js'].map((f) => p('conteudo/' + f)));
  for (const id of [...Object.keys(a.ARMAS), ...Object.keys(l.LIVROS), ...Object.keys(r.RELIQUIAS), ...Object.keys(lo.LOJA), ...Object.keys(ar.ARVORE), ...Object.values(me.METAS).map((m) => m.icone), ...Object.keys(it.ESPACOS), 'bau', 'trofeu', 'ajustes', 'cadeado', 'segredo']) assert.ok(temIcone(id), id);
});
