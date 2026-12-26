// Perigo: se os monstros morrem longe, a horda fica brava. Cada nível deixa quem nasce dali em diante pior, e paga mais moedas.
// Assim, quem está forte encontra uma briga à altura em vez de um corredor vazio. Quem apanha ganha um respiro.
export const PRESSAO = {
  // o que acontece por segundo conforme a distância do monstro mais próximo (em metros):
  porta: 21, sobeJa: 0.5,      // além de "porta" todo mundo está morrendo assim que aparece: sobe rápido
  longe: 14, sobe: 0.16,       // entre "longe" e "porta": sobe devagar
  perto: 8, desce: 0.45,       // aquém de "perto": desce
  embala: 25,                  // quanto maior o perigo, mais rápido ele anda (a cada 25 níveis, soma uma vez a velocidade)
  comeca: 0.8,                 // a próxima partida já começa com esta parte do perigo que a última teve no ato 1
  folgaForca: 6,               // na estimativa de um save antigo, quanta força passa sem virar perigo
  tombo: 5,                    // níveis que caem quando você perde a vida inteira (perdeu metade, cai metade disso)
  cheia: 30,                   // com esta multidão viva na tela o perigo não sobe: você ainda não deu conta dela
  folego: 14,                  // o perigo só sobe enquanto a arma sozinha derruba um monstro comum em até estes segundos
  // a vida do monstro é o que ele tira de você: o perigo para de subir quando um comum inteiro já leva esta parte da sua vida
  //   ini = no começo da partida   corpo = com a horda chegando no meio da pista   porta = com todo mundo morrendo na porta: se ninguém encosta, eles podem engordar bem mais
  corpo: 0.5, corpoIni: 0.4, corpoPorta: 3,
  calma: 7,                    // segundos do começo do ato em que nada muda (ainda não deu tempo de chegar ninguém)
  // A escada: a vida dos monstros sobe em todo trecho, sem exceção.
  subida: 1.18,                // o mesmo monstro nasce sempre com pelo menos 18% mais vida que a média do trecho anterior. Apanhar acalma a quantidade e a pressa; a vida não volta
  porTrecho: 2,                // e o perigo não sobe mais que estes níveis num trecho só: é uma escada, não um muro
  // o que cada nível faz
  hp: (n) => 1.2 ** n,
  hpChefe: (n) => 1.2 ** (n * 0.6), // chefão, elite e capanga sobem menos: a sua força tem que valer
  vel: (n) => Math.min(1.35, 1 + 0.015 * n),
  onda: (n) => Math.min(4, 1 + 0.1 * n),
  moedas: (n) => 1 + 0.05 * n,
  aviso: 5,                    // de quantos em quantos níveis aparece o aviso na tela
};
