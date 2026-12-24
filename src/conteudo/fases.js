export const PISTA = 5; // meia largura do corredor

// A jornada: um mapa por fase, nesta ordem. O chefão de cada um está na mesma ordem em chefes/index.js,
// e a aparência fica em visual/temas.js (cores) e visual/mundos/ (chão, céu e enfeites).
//   bichos = quem mora ali e a chance de cada um sair na horda. Cada bicho mora em um mapa só.
//   fraco, resiste = elemento que bate mais e elemento que bate menos ali (ver elementos.js)
//   elite  = quais podem virar elite
//   atos   = o nome de cada um dos 5 atos (o que acontece em cada ato fica em atos.js)
export const FASES = [
  { id: 'catacumba', nome: 'Catacumba Mofada', fraco: 'fogo', resiste: 'veneno', bichos: { esqueleto: 10, rato: 3, mumia: 1.2 }, elite: ['esqueleto'],
    atos: ['Portão Enferrujado', 'Corredor dos Ossos', 'Salão das Múmias', 'Ala Sem Vela', 'Portaria do Caveirão'] },
  { id: 'praia', nome: 'Praia do Siri Brabo', fraco: 'raio', resiste: 'agua', bichos: { siri: 10, gaivota: 3.5, coco: 1.6 }, elite: ['siri', 'coco'],
    atos: ['Areia Quente', 'Coqueiral', 'Pôr do Sol', 'Luar na Maré', 'Maré Vermelha'] },
  { id: 'cogumelos', nome: 'Caverna dos Cogumelos', fraco: 'magia', resiste: 'impacto', bichos: { slime: 7, morcego: 4, cogumelo: 3 }, elite: ['cogumelo'],
    atos: ['Boca da Caverna', 'Poça de Gosma', 'Ninho de Morcegos', 'Bosque que Brilha', 'Teia da Dona Aranha'] },
  { id: 'ceu', nome: 'Reino das Nuvens', fraco: 'veneno', resiste: 'raio', bichos: { ovelha: 10, cupido: 2, nuvem: 1.6 }, elite: ['ovelha'],
    atos: ['Degrau de Algodão', 'Rebanho Solto', 'Nuvem Carregada', 'Madrugada no Céu', 'Olho da Tempestade'] },
  { id: 'fornalha', nome: 'Fornalha do Dragão', fraco: 'agua', resiste: 'fogo', bichos: { lagartixa: 9, diabinho: 2.4, carvao: 2 }, elite: ['carvao'],
    atos: ['Porta de Brasa', 'Rio de Lava', 'Oficina dos Diabinhos', 'Fundo da Caldeira', 'Ninho do Dragão'] },
  { id: 'mar', nome: 'Fundo do Mar', fraco: 'raio', resiste: 'agua', bichos: { peixe: 9, baiacu: 2.4, tubarao: 1.6 }, elite: ['tubarao'],
    atos: ['Águas Rasas', 'Recife', 'Navio Afundado', 'Fossa Escura', 'Toca do Polvo'] },
  { id: 'ruinas', nome: 'Ruínas do Golem', fraco: 'impacto', resiste: 'veneno', bichos: { gargula: 9, ogro: 2, totem: 1.2 }, elite: ['ogro'],
    atos: ['Jardim de Pedra', 'Escadaria Torta', 'Templo Caído', 'Salão das Runas', 'Coração do Golem'] },
  { id: 'doces', nome: 'Terra dos Doces', fraco: 'agua', resiste: 'impacto', bichos: { jujuba: 7, biscoito: 4, cupcake: 1.4 }, elite: ['cupcake'],
    atos: ['Rua do Chiclete', 'Praça da Jujuba', 'Fábrica de Biscoito', 'Noite do Pijama', 'Palácio do Pudim'] },
  { id: 'cripta', nome: 'Cripta Gelada', fraco: 'fogo', resiste: 'magia', bichos: { fantasma: 8, boneco: 3, cultista: 2.4 }, elite: ['boneco'],
    atos: ['Primeira Geada', 'Túmulos de Gelo', 'Coral dos Cultistas', 'Nevasca Cega', 'Altar Congelado'] },
  { id: 'espaco', nome: 'Estrada das Estrelas', fraco: 'magia', resiste: 'fogo', bichos: { alien: 9, disco: 1.8, meteoro: 2.4 }, elite: ['alien'],
    atos: ['Rampa Espacial', 'Cinturão de Asteroides', 'Rota dos Discos', 'Nebulosa Roxa', 'Beira do Buraco Negro'] },
];
export const mapaDe = (fase) => FASES[(fase - 1) % FASES.length];
export const voltaDe = (fase) => Math.ceil(fase / FASES.length);
export const CHANCE_VISITA = 0.25; // a partir da segunda volta, monstros de outros mapas invadem
