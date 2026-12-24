// O clima de cada fase da masmorra. A chave é o id usado em conteudo/fases.js.
//   veio = cor que brilha entre as pedras   veioForca = 0 apaga   tapete = cor ou null
// Mapas abertos (chão, céu e enfeites em mundos/): neblina = cor do horizonte   topo = cor do alto do céu   sol = luz que vem de cima
//   fim = distância em que a neblina fecha   cobre = quanto as luzes tapam o fundo (em fundo claro, sem isso elas somem)
//   dir = para que lado fica a luz que faz sombra [x, y, z]   feixe = força dos raios de luz no ar
//   semCeu = não ganha lua nem estrelas de noite (debaixo d'água, espaço)
export const TEMAS = {
  catacumba: { neblina: '#160a18', amb: '#4b3a5e', tocha: '#ff9a4a', piso: '#83728a', parede: '#7a6885', veio: '#ff4f9a', veioForca: 0, tapete: '#a3203f', enfeite: 'ossos', chama: '#ffa23c' },
  cogumelos: { neblina: '#061a1c', amb: '#2f5a5c', tocha: '#46e0b0', piso: '#5f7a62', parede: '#54705e', veio: '#4dffc0', veioForca: 0.55, tapete: null, enfeite: 'cogumelo', chama: '#5cffc8' },
  ruinas: { neblina: '#10131f', amb: '#4a5872', tocha: '#5fd8ff', piso: '#8a8b82', parede: '#7f8580', veio: '#3cf0d0', veioForca: 0.4, tapete: null, enfeite: 'runa', chama: '#6ce6ff' },
  cripta: { neblina: '#0c1c38', amb: '#5878a8', tocha: '#8fd0ff', piso: '#9cc0dc', parede: '#86a8c8', veio: '#c8f4ff', veioForca: 0.2, tapete: '#2f4fa8', enfeite: 'gelo', chama: '#a8e4ff' },
  fornalha: { neblina: '#260706', amb: '#6a3230', tocha: '#ff6a2a', piso: '#6a4a48', parede: '#5e3f3e', veio: '#ff5a14', veioForca: 1.25, tapete: null, enfeite: 'brasa', chama: '#ff7a24' },
  praia: { neblina: '#a8e2ee', topo: '#2f9be0', amb: '#9aa6b8', sol: '#ffe9c4', fim: 62, cobre: 0.8, dir: [0.5, 0.76, 0.4] },
  ceu: { neblina: '#dbe6ff', topo: '#4f8ff0', amb: '#a8b4dc', sol: '#ffeedd', fim: 62, cobre: 0.95, dir: [0.5, 0.78, 0.38] },
  mar: { neblina: '#0e5a7c', topo: '#38b4d0', amb: '#3f86a0', sol: '#8edbe0', fim: 56, cobre: 0.25, semCeu: 1, dir: [0.28, 0.9, 0.3], feixe: 0.34 },
  doces: { neblina: '#ffc8e4', topo: '#b48aff', amb: '#c09ab8', sol: '#ffe6d0', fim: 62, cobre: 0.8, dir: [0.46, 0.78, 0.42] },
  espaco: { neblina: '#160c38', topo: '#05030f', amb: '#6a5a9c', sol: '#b8b0ff', fim: 70, cobre: 0.1, semCeu: 1, dir: [0.55, 0.7, 0.45] },
};

// A luz muda de um ato para o outro, dentro do mesmo mapa. Cada cor daqui puxa a cor do tema: [para onde, quanto de 0 a 1].
// aberto = mapas com céu; fechado = masmorras; ou o id do mapa, quando ele tem a sua própria lista.
//   noite = estrelas e lua no céu   eclipse = sol tampado do chefão   veio = soma no brilho entre as pedras   cobre = troca o do tema
export const LUZ_DO_ATO = {
  aberto: [
    {},
    { neblina: ['#ffdf9e', 0.45], topo: ['#4aa4f0', 0.3], sol: ['#ffc46a', 0.55], dir: [0.7, 0.58, 0.42] },                                                              // fim de tarde
    { neblina: ['#ff8f5e', 0.72], topo: ['#6a3fae', 0.72], amb: ['#a0709a', 0.6], sol: ['#ff8a4a', 0.75], cobre: 0.6, dir: [0.84, 0.44, 0.3] },                          // pôr do sol
    { neblina: ['#1d2f66', 0.86], topo: ['#070a26', 0.92], amb: ['#26326e', 0.85], sol: ['#6f8cf0', 0.9], cobre: 0.3, noite: 1, dir: [-0.5, 0.74, 0.4] },                // noite
    { neblina: ['#4a0d2c', 0.88], topo: ['#12020f', 0.94], amb: ['#4a1c40', 0.85], sol: ['#d23a58', 0.9], cobre: 0.3, noite: 0.5, eclipse: 1, dir: [-0.42, 0.72, -0.4] },  // eclipse
  ],
  mar: [ // descendo cada vez mais fundo
    {},
    { neblina: ['#12807e', 0.6], topo: ['#6af0c8', 0.6], sol: ['#a8ffd8', 0.5] },
    { neblina: ['#0c4a5a', 0.7], topo: ['#1f8a8a', 0.8], amb: ['#2c6a70', 0.6], sol: ['#4fb8a0', 0.7] },
    { neblina: ['#04142e', 0.9], topo: ['#0a3a6a', 0.9], amb: ['#1c3468', 0.85], sol: ['#2f5cb0', 0.9] },
    { neblina: ['#240a34', 0.9], topo: ['#4a1458', 0.9], amb: ['#3c2058', 0.85], sol: ['#8a3a9c', 0.9], cobre: 0.15 },
  ],
  espaco: [ // cada ato, uma nebulosa
    {},
    { neblina: ['#0c3a4c', 0.7], topo: ['#031a26', 0.7], amb: ['#4a88a0', 0.6], sol: ['#8ae8ff', 0.6] },
    { neblina: ['#124a2c', 0.7], topo: ['#04180c', 0.7], amb: ['#4a9070', 0.6], sol: ['#9affb8', 0.6] },
    { neblina: ['#4a1470', 0.8], topo: ['#1a0430', 0.8], amb: ['#7a4ab0', 0.7], sol: ['#e08aff', 0.7] },
    { neblina: ['#4a0818', 0.85], topo: ['#0c0004', 0.9], amb: ['#7a3040', 0.75], sol: ['#ff7a5a', 0.75], eclipse: 1 },
  ],
  fechado: [
    {},
    { neblina: ['#3a2c58', 0.35], amb: ['#8a7ab0', 0.3], tocha: ['#ffe07a', 0.35], chama: ['#fff09a', 0.35] },
    { neblina: ['#0d3a34', 0.5], amb: ['#3f7a6c', 0.45], tocha: ['#8aff7a', 0.6], chama: ['#a6ff8a', 0.7], veio: 0.35 },
    { neblina: ['#0a1030', 0.75], amb: ['#3b4f96', 0.6], tocha: ['#7a8cff', 0.75], chama: ['#a0b4ff', 0.8], veio: 0.5 },
    { neblina: ['#3a0512', 0.75], amb: ['#7a3448', 0.6], tocha: ['#ff4a5a', 0.8], chama: ['#ff6a6a', 0.85], veio: 0.9 },
  ],
};
