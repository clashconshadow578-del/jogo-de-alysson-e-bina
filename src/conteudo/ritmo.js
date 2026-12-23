// Curva de dificuldade. É aqui que se deixa o jogo mais fácil ou mais difícil.
// Depois de mexer, rode `npm run bot` para ver o efeito em dezenas de partidas.
// f = mapa (1, 2, 3...)   t = quanto do mapa já passou, contando os 5 atos (0 a 1)
// Quantas vezes a vida dos monstros aumenta do primeiro ao último ato de cada mapa (o último número vale para todos daí em diante).
// São números altos de propósito: numa partida só não dá para passar tudo, tem que ir ficando forte de verdade (loja, itens, rebirth).
const DEGRAUS = [10, 18, 32, 32, 30, 28, 25, 22, 20, 18, 10];
const degrau = (f) => DEGRAUS[Math.min(f, DEGRAUS.length) - 1];
const BASE = [0.9]; // vida na entrada de cada mapa
const base = (f) => { while (BASE.length < f) BASE.push(BASE.at(-1) * degrau(BASE.length)); return BASE[f - 1]; };
export const RITMO = {
  corrida: 4, // velocidade do corredor
  vista: 25, // até quantos metros dá para acertar alguém: só quem já aparece inteiro na tela (em pé e deitada)
  porte: 1.18, // tamanho dos monstros
  empurra: 15, // depois desta distância nenhum golpe empurra mais: senão dava para segurar a horda parada lá no fundo
  duracao: (f) => Math.min(50, 40 + f), // segundos de cada ato (são 5 por mapa, ver atos.js)
  objeto: 8.5, // segundos entre um portal/baú/barricada e o próximo
  hp: (f, t) => base(f) * degrau(f) ** t, // sobe sem degrau: o fim de um mapa é o começo do outro
  dano: (f) => Math.pow(1.6, f - 1),
  onda: (f, t) => (f === 1 ? 1.7 + t * 4.4 : 3 + (f - 2) * 3 + t * (4 + f * 2)), // monstros por onda
  intervalo: (f, t) => Math.max(0.8, 2.4 - f * 0.12 - t * 0.6),
  // Portais. Cada tiro que acerta conta 1, não importa o dano: é o número que aparece no portal.
  //   n = quantas vezes já subiu. Nunca para de subir, mas cada subida pede mais tiros que a anterior.
  portal: {
    dano: { passo: 0.3, tiros: (n) => Math.round(4 + n + (n / 14) ** 3) },
    vida: { passo: 0.3, tiros: (n) => Math.round(4 + n + (n / 14) ** 3) },
    cad: { passo: 0.3, tiros: (n) => Math.round(4 + n + (n / 14) ** 3) },
    ult: { passo: 0.3, tiros: (n) => Math.round(4 + n + (n / 14) ** 3) },
    arm: { passo: 0.1, tiros: (n) => Math.round(8 + n * 3 + (n / 12) ** 3) },
    regen: { passo: 0.1, tiros: (n) => Math.round(12 + n * 6 + (n / 12) ** 3) },
    cura: { passo: 1, tiros: (n) => Math.round(5 + n * 2 + (n / 12) ** 3) },
  },
  hpChefe: (f) => RITMO.hp(f, 1) * (f === 1 ? 340 : 650), // quantos monstros de vida 1 o chefão vale
  moeda: (f) => Math.pow(1.25, Math.max(0, f - 5)), // da fase 6 em diante a moeda vale mais, para o progresso não travar
  xp: (n) => Math.floor(2 + n * 2 + 0.7 * n ** 2.6), // experiência para sair do nível n
};
