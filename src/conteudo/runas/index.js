// As runas: é com elas que a arma cresce. Você pega nos portais grandes, no começo de cada ato, e elas se somam sem limite.
// Para criar uma runa: escreva um objeto destes em um arquivo da pasta e coloque na lista abaixo.
//   soma   = o que cada cópia dá (dano, cad, perf, pares...: ver regras/arma.js)
//   peso   = deixa atirar e andar mais lentos. Da segunda cópia em diante pesa só a metade
//   joia   = a joia única dela, uma por runa, vendida na lojinha: nome, desc e o que ela soma
//   cada   = de quantos em quantos tiros ela solta o golpe dela: tiro(s, r, c)   c = { dano, proj, perf, tam, w }
//   também pode ter: sempre(s, dt, r, c)  acertar(s, i, dano, r, f)  matar(s, x, z, r)  apanhar(s, dano, r)
//   r = a runa na partida: { n: cópias, joia: já tem a joia?, idx: número dela }
// estrela = precisa comprar no rebirth   secreta = precisa ser descoberta (ver conteudo/segredos.js)
import { porrada, pressa, furar, boca, rajada, foco, balao, onda, soluco, trambolho } from './canos.js';
import { coquinho, brasa, catapora, cutucao, eco } from './temperos.js';
import { chilique, cotovelo, fermento, troco, sangue, casca, surto, testada } from './drama.js';
export { CORPO } from './drama.js';
import escopeta from './escopeta.js';
import bazuca from './bazuca.js';
import serras from './serras.js';
import drone from './drone.js';
import gelo from './gelo.js';
import raio from './raio.js';
import laser from './laser.js';
import bumerangue from './bumerangue.js';
import bolhas from './bolhas.js';
import galinha from './galinha.js';
import estrelas from './estrelas.js';
import chinelo from './chinelo.js';
import grito from './grito.js';
import arcoiris from './arcoiris.js';
import buraco from './buraco.js';

const LISTA = [
  porrada, pressa, furar, escopeta, rajada, boca, foco, coquinho, brasa, catapora, cutucao, eco, balao, onda, soluco, trambolho,
  chilique, cotovelo, fermento, troco, sangue, casca, surto,
  bazuca, serras, drone, gelo, bolhas, galinha, estrelas, raio, laser, bumerangue, chinelo, grito, arcoiris, buraco, testada,
];
export const RUNAS = Object.fromEntries(LISTA.map((r, i) => [r.id, { ...r, idx: i + 1 }]));
export const runaPorNumero = (k) => LISTA[k - 1]?.id;
// quais podem aparecer nos portais deste save
export const liberada = (save, id) => !(RUNAS[id].estrela && !save.arvore[id]) && !(RUNAS[id].secreta && !save.segredos[id]);
