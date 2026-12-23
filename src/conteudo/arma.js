// A arma da Prilili. É uma só: quem muda ela são as runas (conteudo/runas/), as joias e o resto.
export const ARMA = {
  dano: 4, cad: 1.1, bala: 34,      // dano de cada tiro, tiros por segundo e velocidade da bala
  lateral: 0.5, abre: 0.3,          // força dos canos laterais e até que ângulo eles abrem (radianos)
  gagueja: 0.07,                    // segundos entre uma bala e outra da mesma rajada
  maxCad: 14,                       // acima disso os tiros se juntam: menos balas na tela, cada uma valendo por várias
  peso: 100, andaPeso: 0.3,         // a cada 100 de peso a arma atira na metade da velocidade; andar sofre bem menos
};
// o nome (e o corpo dela, em visual/modelos/armas.js) muda conforme o tanto de runa encaixada
export const NOMES_ARMA = [[0, 'Pistolinha'], [3, 'Pistola Turbinada'], [7, 'Metranca'], [12, 'Geringonça'], [18, 'Trabuco Supremo'], [28, 'Fim do Mundo Portátil']];
export const nivelArma = (n) => { let k = 0; while (k + 1 < NOMES_ARMA.length && n >= NOMES_ARMA[k + 1][0]) k++; return k; };
const AUMENTO = ['', ' Turbo', ' Monstro', ' Infernal', ' Colossal', ' do Fim do Mundo']; // as outras armas não trocam de nome, só ganham um apelido
export const nomeDaArma = (n, nome = 'Pistolinha') => (nome === 'Pistolinha' ? NOMES_ARMA[nivelArma(n)][1] : nome + AUMENTO[nivelArma(n)]);
