// Curva de dificuldade. É aqui que se deixa o jogo mais fácil ou mais difícil.
// Depois de mexer, rode `npm run bot` para ver o efeito em dezenas de partidas.
// f = fase (1, 2, 3...)   t = quanto da fase já passou (0 a 1)
export const RITMO = {
  corrida: 4, // velocidade do corredor
  duracao: (f) => Math.min(70, 40 + f * 5),
  hp: (f, t) => Math.pow(3.3, f - 1) * (1 + 0.6 * t),
  dano: (f) => Math.pow(1.4, f - 1),
  onda: (f, t) => (f === 1 ? 1.5 + t * 4.5 : 3 + (f - 2) * 4 + t * (4 + f * 2.5)),
  intervalo: (f, t) => Math.max(0.8, 2.4 - f * 0.12 - t * 0.6),
  // quanto tiro cada subida do portal pede (n = quantas vezes já subiu). Não tem limite: depois da
  // quinta cada uma custa um pouco mais. Se tirar esse aumento, o jogo explode (testado com o robô).
  portal: (n) => 1 + Math.max(0, n - 5),
  hpChefe: (f) => (f <= 5 ? 1 : Math.pow(3.5, f - 5)),
  xp: (n) => Math.floor(3 + n * 2.4 + n * n * 0.55),
};
