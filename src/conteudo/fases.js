export const PISTA = 5; // meia largura do corredor

// A jornada: um mapa por fase, nesta ordem. O chefão de cada um está na mesma ordem em chefes/index.js,
// e a aparência fica em visual/temas.js (cores) e visual/mundos/ (chão, céu e enfeites).
//   bichos = quem mora ali e a chance de cada um sair na horda. Cada bicho mora em um mapa só.
//   elite  = quais podem virar elite
export const FASES = [
  { id: 'catacumba', nome: 'Catacumba Mofada', bichos: { esqueleto: 10, rato: 3, mumia: 1.2 }, elite: ['esqueleto'] },
  { id: 'praia', nome: 'Praia do Siri Brabo', bichos: { siri: 10, gaivota: 3.5, coco: 1.6 }, elite: ['siri', 'coco'] },
  { id: 'cogumelos', nome: 'Caverna dos Cogumelos', bichos: { slime: 7, morcego: 4, cogumelo: 3 }, elite: ['cogumelo'] },
  { id: 'ceu', nome: 'Reino das Nuvens', bichos: { ovelha: 10, cupido: 2, nuvem: 1.6 }, elite: ['ovelha'] },
  { id: 'fornalha', nome: 'Fornalha do Dragão', bichos: { lagartixa: 9, diabinho: 2.4, carvao: 2 }, elite: ['carvao'] },
  { id: 'mar', nome: 'Fundo do Mar', bichos: { peixe: 9, baiacu: 2.4, tubarao: 1.6 }, elite: ['tubarao'] },
  { id: 'ruinas', nome: 'Ruínas do Golem', bichos: { gargula: 9, ogro: 2, totem: 1.2 }, elite: ['ogro'] },
  { id: 'doces', nome: 'Terra dos Doces', bichos: { jujuba: 7, biscoito: 4, cupcake: 1.4 }, elite: ['cupcake'] },
  { id: 'cripta', nome: 'Cripta Gelada', bichos: { fantasma: 8, boneco: 3, cultista: 2.4 }, elite: ['boneco'] },
  { id: 'espaco', nome: 'Estrada das Estrelas', bichos: { alien: 9, disco: 1.8, meteoro: 2.4 }, elite: ['alien'] },
];
export const mapaDe = (fase) => FASES[(fase - 1) % FASES.length];
export const voltaDe = (fase) => Math.ceil(fase / FASES.length);
export const CHANCE_VISITA = 0.25; // a partir da segunda volta, monstros de outros mapas invadem
