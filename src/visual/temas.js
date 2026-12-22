// O clima de cada fase da masmorra. A chave é o id usado em conteudo/fases.js.
//   veio = cor que brilha entre as pedras   veioForca = 0 apaga   tapete = cor ou null
// Mapas abertos (chão, céu e enfeites em mundos/): neblina = cor do horizonte   topo = cor do alto do céu   sol = luz que vem de cima
//   fim = distância em que a neblina fecha   cobre = quanto as luzes tapam o fundo (em fundo claro, sem isso elas somem)
export const TEMAS = {
  catacumba: { neblina: '#160a18', amb: '#4b3a5e', tocha: '#ff9a4a', piso: '#83728a', parede: '#7a6885', veio: '#ff4f9a', veioForca: 0, tapete: '#a3203f', enfeite: 'ossos', chama: '#ffa23c' },
  cogumelos: { neblina: '#061a1c', amb: '#2f5a5c', tocha: '#46e0b0', piso: '#5f7a62', parede: '#54705e', veio: '#4dffc0', veioForca: 0.55, tapete: null, enfeite: 'cogumelo', chama: '#5cffc8' },
  ruinas: { neblina: '#10131f', amb: '#4a5872', tocha: '#5fd8ff', piso: '#8a8b82', parede: '#7f8580', veio: '#3cf0d0', veioForca: 0.4, tapete: null, enfeite: 'runa', chama: '#6ce6ff' },
  cripta: { neblina: '#0c1c38', amb: '#5878a8', tocha: '#8fd0ff', piso: '#9cc0dc', parede: '#86a8c8', veio: '#c8f4ff', veioForca: 0.2, tapete: '#2f4fa8', enfeite: 'gelo', chama: '#a8e4ff' },
  fornalha: { neblina: '#260706', amb: '#6a3230', tocha: '#ff6a2a', piso: '#6a4a48', parede: '#5e3f3e', veio: '#ff5a14', veioForca: 1.25, tapete: null, enfeite: 'brasa', chama: '#ff7a24' },
  praia: { neblina: '#a8e2ee', topo: '#2f9be0', amb: '#9aa6b8', sol: '#ffe9c4', fim: 62, cobre: 0.8 },
  ceu: { neblina: '#dbe6ff', topo: '#4f8ff0', amb: '#a8b4dc', sol: '#ffeedd', fim: 62, cobre: 0.95 },
  mar: { neblina: '#0e5a7c', topo: '#38b4d0', amb: '#3f86a0', sol: '#7ec8d0', fim: 56, cobre: 0.25 },
  doces: { neblina: '#ffc8e4', topo: '#b48aff', amb: '#c09ab8', sol: '#ffe6d0', fim: 62, cobre: 0.8 },
  espaco: { neblina: '#160c38', topo: '#05030f', amb: '#6a5a9c', sol: '#b8b0ff', fim: 70, cobre: 0.1 },
};
