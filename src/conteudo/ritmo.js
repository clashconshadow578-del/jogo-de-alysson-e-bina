// Curva de dificuldade. É aqui que se deixa o jogo mais fácil ou mais difícil.
// Depois de mexer, rode `npm run bot` para ver o efeito em dezenas de partidas.
// f = mapa (1, 2, 3...)   t = quanto do mapa já passou, contando os 5 atos (0 a 1)
// Quantas vezes a vida dos monstros aumenta do primeiro ao último ato de cada mapa (o último número vale para todos daí em diante).
// São números altos de propósito: numa partida só não dá para passar tudo, tem que ir ficando forte de verdade (loja, itens, rebirth).
const DEGRAUS = [400, 2000, 6000, 4500, 2500, 1500, 1000, 700, 500, 400, 60]; // a força dela cresce umas mil vezes por mapa: menos que isto e quem passa do mapa 1 atropela o resto numa partida só
const degrau = (f) => DEGRAUS[Math.min(f, DEGRAUS.length) - 1];
const CURVA = [1.25]; // no mapa 1 a subida começa mansa e aperta no fim (1 = sobe sempre igual, como nos outros mapas)
const BASE = [0.9]; // vida na entrada de cada mapa
const base = (f) => { while (BASE.length < f) BASE.push(BASE.at(-1) * degrau(BASE.length)); return BASE[f - 1]; };
export const RITMO = {
  corrida: 4, // velocidade do corredor
  vista: 25, // até quantos metros dá para acertar alguém: só quem já aparece inteiro na tela (em pé e deitada)
  porte: 1.18, // tamanho dos monstros
  empurra: 15, // depois desta distância nenhum golpe empurra mais: senão dava para segurar a horda parada lá no fundo
  duracao: (f) => 3 * Math.min(50, 40 + f), // segundos de cada ato (são 5 por mapa, ver atos.js; cada ato tem 3 trechos, ver tarefas.js)
  objeto: 10, // segundos entre um portal/baú/barricada e o próximo
  hp: (f, t) => base(f) * degrau(f) ** t ** (CURVA[f - 1] || 1), // sobe sem degrau: o fim de um mapa é o começo do outro
  dano: (f) => Math.pow(1.6, f - 1),
  // A vida dela cresce muito mais que isso. Então todo tiro, golpe e fogo de monstro tira pelo menos esta parte da vida máxima (a armadura desconta depois).
  piso: { tiro: 0.035, golpe: 0.05, chao: 0.02 },
  // monstros por segundo. Não vem em ondas: é um rio que só engrossa, do primeiro passo da partida até o fim, sem voltar atrás quando muda de mapa
  fluxo: (f, t) => { const p = f - 1 + t; return 0.6 + 2 * p + 0.4 * p * p; },
  veterana: 0.9, // monstros por segundo a mais, desde o primeiro passo, para quem já foi longe (cheio para quem já chegou ao mapa 2): ninguém quer esperar bicho na 11ª partida
  // Portais. Cada tiro que acerta conta 1, não importa o dano: é o número que aparece no portal.
  //   n = quantas vezes já subiu. Nunca para de subir, mas cada subida pede mais tiros que a anterior.
  portal: (n) => 4 + n + (n / 10) ** 3, // tiros para a próxima subida; cada dom tem o seu passo em conteudo/dons.js
  hpChefe: (f) => RITMO.hp(f, 1) * (f === 1 ? 3400 : 6500), // quantos monstros de vida 1 o chefão vale
  moeda: (f) => Math.pow(1.25, Math.max(0, f - 5)), // da fase 6 em diante a moeda vale mais, para o progresso não travar
  xp: (n) => Math.floor(2 + n * 2 + 0.7 * n ** 2.6), // experiência para sair do nível n
};
