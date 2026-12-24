// Elementos: cada arma e cada runa que bate sozinha tem um. Cada mapa é fraco contra um elemento e resiste a outro,
// então a mesma combinação não serve para a masmorra inteira: a lojinha avisa antes do próximo mapa e deixa trocar de arma ali.
import { mapaDe } from './fases.js';

export const ELEMENTOS = {
  impacto: { nome: 'Impacto', icone: 'porrada', cor: '#ffb27a' }, fogo: { nome: 'Fogo', icone: 'brasa', cor: '#ff7a3c' }, agua: { nome: 'Água', icone: 'bolhas', cor: '#5ac8ff' },
  raio: { nome: 'Raio', icone: 'raio', cor: '#ffe14d' }, veneno: { nome: 'Veneno', icone: 'catapora', cor: '#8aff5a' }, magia: { nome: 'Magia', icone: 'estrelas', cor: '#d08aff' },
};
const DE_ARMA = {
  impacto: ['pistolinha', 'estilingue', 'femur', 'pinca', 'punho'], fogo: ['secador', 'pipoqueira', 'bafo'], agua: ['regador', 'tentaculo', 'cajado'],
  raio: ['microfone', 'guardachuva', 'nuvem'], veneno: ['sapo', 'teia', 'ferrao'], magia: ['varinha', 'colher', 'olho'],
};
const DE_RUNA = { // as que não estão aqui melhoram o tiro da arma, ou não têm elemento
  impacto: ['coquinho', 'cutucao', 'serras', 'galinha', 'bumerangue', 'chinelo', 'testada'], fogo: ['brasa', 'bazuca'], agua: ['gelo', 'bolhas'],
  raio: ['raio', 'laser', 'drone'], veneno: ['catapora'], magia: ['estrelas', 'grito', 'arcoiris', 'buraco'],
};
const vira = (t) => Object.fromEntries(Object.entries(t).flatMap(([e, l]) => l.map((id) => [id, e]))), ARMA = vira(DE_ARMA), RUNA = vira(DE_RUNA);
export const elementoDaArma = (id) => ARMA[id], elementoDaRuna = (id) => RUNA[id] || null;

export const FRACO = 1.4; // quanto bate a mais o elemento certo
export const resiste = (f) => Math.max(0.4, 0.72 - 0.03 * (f - 1)); // e quanto sobra do errado: cada mapa perdoa menos que o anterior
// quanto vale o elemento e no mapa f
export const vantagem = (f, e) => { const m = mapaDe(f); return !e ? 1 : m.fraco === e ? FRACO : m.resiste === e ? resiste(f) : 1; };
