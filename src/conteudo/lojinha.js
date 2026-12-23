// A lojinha do meio da masmorra. Paga com cristais, que os monstros soltam e que só valem nesta partida.
import { RITMO } from './ritmo.js';

export const CRISTAIS = { monstro: 1, mutante: 2, elite: 12, capanga: 25, chefe: 60, bau: 10 };
// preço de cada tipo de produto no primeiro mapa; nos outros sobe junto com a quantidade de monstros
export const PRECO = { runa: 75, unica: 110, reliquia: 90, livro: 40, treco: 55, cura: 30, troca: 15 };
export const PRODUTOS = 3;     // quantos aparecem de cada vez (a Estante do rebirth aumenta)
const fluxo = (f) => RITMO.onda(f, 0.5) / RITMO.intervalo(f, 0.5);
export const carestia = (f) => fluxo(f) / fluxo(1);

// coisas que só a lojinha tem
export const TRECOS = {
  rolima: { nome: 'Carrinho de Rolimã', desc: 'Tira 30 de peso da arma.', soma: { peso: -30 } },
  balanca: { nome: 'Balança da Feira', desc: 'Cristal guardado vira dano: quanto mais você junta, mais forte (até +60%).' },
  coxinha: { nome: 'Coxinha', desc: 'Vida máxima ×1,35 e enche a vida toda.', soma: { mvida: 0.35 } },
  dadinho: { nome: 'Dadinho', desc: '+2 sorteios de runa.' },
};
