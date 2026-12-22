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
