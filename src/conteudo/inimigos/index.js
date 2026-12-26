// Para criar um inimigo novo: faça um arquivo nesta pasta, coloque no FIM da lista
// e esculpa o modelo dele em src/visual/modelos/monstros/, no arquivo do mapa.
//   vel = velocidade própria (soma com a da corrida)   cor = dos cacos quando morre
//   Quem mora em qual mapa, e com que chance, fica em conteudo/fases.js (bichos).
//   reto = não persegue   voa = passa por cima   casca = acertos que ela segura   mover/morrer/horda = comportamento especial
//   defender = muda o dano que recebe   passa = os tiros atravessam?   s.ey[i] = altura do pulo ou do voo (só desenho)
import esqueleto from './esqueleto.js';
import rato from './rato.js';
import ogro from './ogro.js';
import cultista from './cultista.js';
import slime from './slime.js';
import morcego from './morcego.js';
import siri from './siri.js';
import gaivota from './gaivota.js';
import coco from './coco.js';
import ovelha from './ovelha.js';
import cupido from './cupido.js';
import nuvem from './nuvem.js';
import peixe from './peixe.js';
import baiacu from './baiacu.js';
import tubarao from './tubarao.js';
import jujuba from './jujuba.js';
import biscoito from './biscoito.js';
import cupcake from './cupcake.js';
import alien from './alien.js';
import disco from './disco.js';
import meteoro from './meteoro.js';
import ladrao from './ladrao.js';
import mumia from './mumia.js';
import cogumelo from './cogumelo.js';
import diabinho from './diabinho.js';
import lagartixa from './lagartixa.js';
import carvao from './carvao.js';
import gargula from './gargula.js';
import totem from './totem.js';
import fantasma from './fantasma.js';
import boneco from './boneco.js';
import escorpiao from './escorpiao.js';

export const INIMIGOS = [esqueleto, rato, ogro, cultista, slime, morcego, siri, gaivota, coco, ovelha, cupido, nuvem, peixe, baiacu, tubarao, jujuba, biscoito, cupcake, alien, disco, meteoro, ladrao, mumia, cogumelo, diabinho, lagartixa, carvao, gargula, totem, fantasma, boneco, escorpiao];
export const T = Object.fromEntries(INIMIGOS.map((d, i) => [d.id, i]));
export const ELITE = { hp: 11, minimo: 0.4, dano: 2, escala: 1.8, moedas: 10, xp: 8 }; // hp = quantas vezes a vida do mesmo monstro comum; com o perigo alto ela sobe menos, mas nunca passa para baixo de minimo × hp
export const LADRAO = { desde: 2, chance: 0.3 }; // chance por fase de aparecer o Ladrão de Tesouro
export const ESCORPIAO = { desde: 2, chance: 0.12 }; // chance por ato de vir o Escorpião Rei (elite: relíquia certa e, com sorte, a cauda dele)
