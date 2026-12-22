// Curva de dificuldade. É aqui que se deixa o jogo mais fácil ou mais difícil.
// Depois de mexer, rode `npm run bot` para ver o efeito em dezenas de partidas.
// f = fase (1, 2, 3...)   t = quanto da fase já passou (0 a 1)
export const RITMO = {
  corrida: 4, // velocidade do corredor
  duracao: (f) => Math.min(70, 40 + f * 5),
  hp: (f, t) => Math.pow(3.5, f - 1) * (1 + 0.6 * t),
  dano: (f) => Math.pow(1.4, f - 1),
  onda: (f, t) => (f === 1 ? 1.5 + t * 4.5 : 3 + (f - 2) * 4 + t * (4 + f * 2.5)),
  intervalo: (f, t) => Math.max(0.8, 2.4 - f * 0.12 - t * 0.6),
  // Portais. Cada tiro que acerta conta 1, não importa o dano: é o número que aparece no portal.
  //   n = quantas vezes já subiu. Nunca para de subir, mas cada subida pede mais tiros que a anterior.
  portal: {
    sold: { passo: 1, tiros: (n) => Math.round(10 + n * 5 + (n / 12) ** 3) },
    dano: { passo: 0.3, tiros: (n) => Math.round(4 + n + (n / 14) ** 3) },
    cad: { passo: 0.3, tiros: (n) => Math.round(4 + n + (n / 14) ** 3) },
    cura: { passo: 1, tiros: (n) => Math.round(5 + n * 2 + (n / 12) ** 3) },
  },
  hpChefe: (f) => [300, 1900, 8000, 32000, 130000][f - 1] ?? 130000 * Math.pow(3.9, f - 5), // vida do chefão de cada fase
  moeda: (f) => Math.pow(1.25, Math.max(0, f - 5)), // da fase 6 em diante a moeda vale mais, para o progresso não travar
  xp: (n) => Math.floor(3 + n * 2.4 + n * n * 0.55),
};
