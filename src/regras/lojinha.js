// A lojinha entre os atos: o que está na prateleira, quanto custa e o que cada compra faz.
import { CRISTAIS, PRECO, PRODUTOS, TRECOS, carestia } from '../conteudo/lojinha.js';
import { LIVROS } from '../conteudo/livros.js';
import { RARIDADES } from '../conteudo/raridades.js';
import { sortearRunas, ganharRuna, encaixarJoia, semJoia } from './runas.js';
import { montarLivro, lerLivro, sortearReliquias, pegarReliquia } from './premios.js';
import { recalcular } from './atributos.js';

export const preco = (s, base) => Math.max(1, Math.round(base * carestia(s.fase)));
export const cristal = (s, tipo) => { s.cristais += CRISTAIS[tipo] * (1 + s.T.cristal); };

const FAZ = {
  unica: (s, p) => encaixarJoia(s, p.id), runa: (s, p) => ganharRuna(s, p.id, p.q), reliquia: (s, p) => pegarReliquia(s, p.id), livro: lerLivro,
  treco: (s, p) => { s.trecos[p.id] = (s.trecos[p.id] || 0) + 1; if (p.id === 'dadinho') s.trocas += 2; recalcular(s); if (p.id === 'coxinha') s.vida = s.S.vida; },
};

// uma prateleira: a primeira vaga é sempre de joia única, se ainda tiver runa sem a dela
export function encher(s) {
  const l = [], tem = (t, id) => l.some((p) => p.tipo === t && p.id === id), sorteia = (v) => v[Math.floor(s.rng() * v.length)];
  const cria = {
    unica: () => { const r = sorteia(semJoia(s).filter((x) => !tem('unica', x.id))); return r && { id: r.id, base: PRECO.unica }; },
    runa: () => { const r = sortearRunas(s, 1)[0]; return { ...r, base: PRECO.runa * (r.q > 1 ? r.q * 0.8 : 1) }; },
    reliquia: () => { const id = sortearReliquias(s, 6).find((x) => !tem('reliquia', x)); return id && { id, base: PRECO.reliquia }; },
    livro: () => { const c = montarLivro(s, sorteia(Object.keys(LIVROS))); return { ...c, base: PRECO.livro * RARIDADES[c.rar].m ** 0.8 }; },
    treco: () => ({ id: sorteia(Object.keys(TRECOS)), base: PRECO.treco }),
  };
  const q = PRODUTOS + (s.save.arvore.slotLivro || 0);
  for (let volta = 0; l.length < q && volta < 40; volta++) {
    const k = s.rng(), tipo = !l.length && semJoia(s).length ? 'unica' : k < 0.2 ? 'unica' : k < 0.45 ? 'runa' : k < 0.63 ? 'reliquia' : k < 0.84 ? 'livro' : 'treco', p = cria[tipo]();
    if (p && !tem(tipo, p.id)) l.push({ ...p, tipo, preco: preco(s, p.base), vendido: false });
  }
  return l;
}
export function abrirLojinha(s) { s.lojaPend = false; return (s.loja = { itens: encher(s), sorteios: 0, curou: false }); }
export const precoTroca = (s) => preco(s, PRECO.troca * 1.7 ** s.loja.sorteios);
export const precoCura = (s) => preco(s, PRECO.cura);

const paga = (s, v) => { if (s.cristais < v) return false; s.cristais -= v; return true; };
export function comprarNaLojinha(s, i) { const p = s.loja.itens[i]; if (!p || p.vendido || !paga(s, p.preco)) return false; p.vendido = true; FAZ[p.tipo](s, p); return true; }
export function trocarPrateleira(s) { if (!paga(s, precoTroca(s))) return false; s.loja.sorteios++; s.loja.itens = encher(s); return true; }
export function curarNaLojinha(s) { if (s.loja.curou || s.vida >= s.S.vida || !paga(s, precoCura(s))) return false; s.loja.curou = true; s.vida = Math.min(s.S.vida, s.vida + s.S.vida * 0.5); return true; }
