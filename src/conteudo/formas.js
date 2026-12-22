// A evolução das fadinhas: cada fusão muda a forma delas. Depois da última, recomeça da segunda com uma estrela a mais.
// O corpo de cada forma está em src/visual/modelos/fadas.js, pelo id.
export const FORMAS = [
  { id: 'filhote', nome: 'Fadinha' }, { id: 'flor', nome: 'Fada Flor' }, { id: 'vagalume', nome: 'Fada Vaga-lume' }, { id: 'cristal', nome: 'Fada de Cristal' },
  { id: 'fogo', nome: 'Fada de Fogo' }, { id: 'trovao', nome: 'Fada Trovão' }, { id: 'sereia', nome: 'Fada Sereia' }, { id: 'lua', nome: 'Fada da Lua' },
  { id: 'sombra', nome: 'Fada Sombria' }, { id: 'anjo', nome: 'Fada Anjo' }, { id: 'galaxia', nome: 'Fada Galáxia' }, { id: 'rainha', nome: 'Fada Rainha' },
];
export const formaDe = (nivel) => (nivel ? 1 + ((nivel - 1) % (FORMAS.length - 1)) : 0);
export const estrelasDe = (nivel) => (nivel ? Math.floor((nivel - 1) / (FORMAS.length - 1)) : 0);
export const nomeForma = (nivel) => FORMAS[formaDe(nivel)].nome + ' ★'.repeat(Math.min(3, estrelasDe(nivel)));
