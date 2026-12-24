// Coleção de armas iniciais, de personagens e de montarias: comprar, receber, escolher. Tudo fica para sempre, até no rebirth.
//   save.armas = { pistolinha: 1, sapo: 3, ... } (nível)   save.arma = a escolhida   save.azar = { olho: 2 } (quantas vezes o chefão não deixou)
//   save.heroinas = { miss: 1 } (só as compradas)          save.heroina = a escolhida
import { ARMAS, NIVEL, precoDaArma } from '../conteudo/armas/index.js';
import { HEROINAS } from '../conteudo/heroinas.js';
import { MONTARIAS, nivelDaMontaria } from '../conteudo/montarias.js';

export const nivelDaArma = (save, id) => (id === 'pistolinha' ? 1 : save.armas[id] || 0);
export const armaAtual = (save) => (nivelDaArma(save, save.arma) && ARMAS[save.arma] ? save.arma : 'pistolinha');
export function escolherArma(save, id) { if (!nivelDaArma(save, id)) return false; save.arma = id; return true; }
export const custoDaArma = (save, id) => { const n = nivelDaArma(save, id); return ARMAS[id].preco && n < NIVEL.max ? precoDaArma(id, n) : null; }; // null = não se compra (ou já está no máximo)
export function comprarArma(save, id) {
  const c = custoDaArma(save, id); if (c === null || save.estrelas < c) return false;
  save.estrelas -= c; save.armas[id] = nivelDaArma(save, id) + 1; return true;
}
// caiu de um chefão: nova ou um nível a mais
export function receberArma(save, id) { const antes = nivelDaArma(save, id); save.armas[id] = antes + 1; return { tipo: antes ? 'repetida' : 'nova', nivel: antes + 1 }; }

// até que mapa ela já venceu
const venceu = (save, mapa) => save.melhorFase > mapa;
export const heroinaLivre = (save, id) => { const l = HEROINAS[id].libera; return !l || (l.mapa ? venceu(save, l.mapa) : !!save.heroinas[id]); };
export const heroinaAtual = (save) => (HEROINAS[save.heroina] && heroinaLivre(save, save.heroina) ? save.heroina : 'prilili');
export function escolherHeroina(save, id) { if (!heroinaLivre(save, id)) return false; save.heroina = id; return true; }
export function comprarHeroina(save, id) {
  const c = HEROINAS[id].libera?.estrelas; if (!c || save.heroinas[id] || save.estrelas < c) return false;
  save.estrelas -= c; save.heroinas[id] = 1; return true;
}

// montarias: '' desce e vai a pé
export function escolherMontaria(save, id) { if (id && !save.montarias[id]) return false; save.montaria = id; return true; }
export function receberMontaria(save, id) {
  const antes = save.montarias[id] || 0, nivel = nivelDaMontaria(antes + 1); save.montarias[id] = antes + 1;
  return { tipo: antes ? 'repetida' : 'nova', nivel, subiu: antes > 0 && nivel > nivelDaMontaria(antes) };
}

export function limparArsenal(save) { // save antigo ou estragado
  const n = (v) => Number.isInteger(v) && v > 0, dono = (o, defs, v = (x) => x) => Object.fromEntries(Object.keys(defs).filter((id) => n(o?.[id])).map((id) => [id, v(o[id])]));
  save.armas = dono(save.armas, ARMAS); for (const id in save.armas) if (ARMAS[id].preco) save.armas[id] = Math.min(NIVEL.max, save.armas[id]);
  save.azar = dono(save.azar, ARMAS); save.heroinas = dono(save.heroinas, HEROINAS, () => 1); save.montarias = dono(save.montarias, MONTARIAS); if (!save.montarias[save.montaria]) save.montaria = ''; save.arma = armaAtual(save); save.heroina = heroinaAtual(save);
}
