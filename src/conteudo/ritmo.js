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
  // quanto tiro cada subida do portal pede (n = quantas vezes já subiu). Não tem limite: depois da
  // quinta cada uma custa mais, e depois de umas 30 bem mais. Sem isso, em save muito forte os portais
  // viram bola de neve e a partida nunca acaba (medido com o robô).
  portal: (n) => { const m = Math.max(0, n - 5); return 1 + m + (m / 12) ** 3; },
  hpChefe: (f) => (f <= 5 ? 1 : Math.pow(3.9, f - 5)),
  moeda: (f) => Math.pow(1.25, Math.max(0, f - 5)), // da fase 6 em diante a moeda vale mais, para o progresso não travar
  xp: (n) => Math.floor(3 + n * 2.4 + n * n * 0.55),
};
