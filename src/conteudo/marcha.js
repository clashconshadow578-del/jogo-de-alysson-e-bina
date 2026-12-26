// Marcha: quantas vezes mais rápido que o passo normal a Prilili corre pela fase. 1 = o passo de sempre (RITMO.corrida).
// A pé e sem ajuda ela não acelera. Quem faz correr mais: a montaria (o tempo todo) e a disparada (uns segundos, sorteada quando um monstro morre).
// Correndo mais, o caminho encurta, os monstros chegam antes e vêm mais por segundo: dá mais trabalho desviar, e dá mais moeda por minuto.
export const MARCHA = {
  max: 3.2,                       // teto de tudo somado: além disto ninguém consegue ler a pista
  pega: 2.6, solta: 1.4,          // com que pressa ela ganha e perde velocidade
  disparada: { seg: 4, forca: 0.6, porTiro: 0.6 }, // quanto dura, quanto acelera, e quanto a mais acelera quando a chance do portal chega a 100%
  carona: 0.5,                    // portal, baú e barricada só pegam esta parte da velocidade a mais: senão não dava tempo de atirar neles
};
