// Uma partida do começo ao fim. Aqui não tem nada de tela nem de gráfico:
// o mesmo código roda no jogo, nos testes e no robô que mede a dificuldade.
import { BENCAOS } from '../conteudo/bencaos/index.js';
import { PISTA } from '../conteudo/fases.js';
import { RITMO } from '../conteudo/ritmo.js';
import { PRESSAO } from '../conteudo/pressao.js';
import { perigoInicial } from './pressao.js';
import { criarMemoria, compactar } from './memoria.js';
import { recalcular, curar } from './atributos.js';
import { addArma, sortearReliquias, pegarReliquia } from './cartas.js';
import { diretor } from './diretor.js';
import { montarGrade } from './grade.js';
import { atacar } from './ataque.js';
import { moverBalas } from './balas.js';
import { moverInimigos } from './hordas.js';
import { moverChefe } from './chefe.js';
import { moverTiros } from './tiros.js';
import { moverObjetos } from './objetos.js';
import { explodir } from './dano.js';
import { moverPerigos } from './perigos.js';
import { moverBuracos } from './buracos.js';
import { moverZonas } from './zonas.js';
import { verSegredos } from './segredos.js';
import { ganharFadas } from './fadas.js';
import { clamp } from './util.js';

// fx = avisos para quem desenha e toca som. Sem ninguém ouvindo, cada aviso não faz nada.
const SEM_FX = new Proxy({}, { get: () => () => {} });

// bonus = multiplicador das metas batidas (quem cria a partida calcula)
export function novaPartida({ save, rng = Math.random, fx = SEM_FX, bonus = 1 }) {
  const s = { rng, fx, save, bonusMetas: bonus };
  s.bencao = BENCAOS[save.bencao] ? save.bencao : 'alysson';
  s.caos = save.caos || 0;
  criarMemoria(s);
  s.prox = 1; // próximo número de identificação
  s.objetos = []; s.perigos = []; s.bombas = []; s.buracos = []; s.zonas = []; s.chefe = null;

  s.x = 0; s.alvo = 0; s.vx = 0; s.t = 0; s.dist = 0;
  s.fase = 1; s.ato = 1; s.ft = 0; // fase = mapa (depois do 10 recomeça mais fundo); ato = 1 a 5 dentro dele
  s.modo = 'corrida'; // corrida | limpando | chefe | vitoria | fim
  s.proxOnda = 1; s.proxObjeto = 5; s.nObjeto = 0; s.eliteEm = 0; s.ladraoEm = 0; s.pausaFase = 0; s.venceu = false;

  s.nivel = 1; s.xp = 0; s.xpPrec = RITMO.xp(1);
  s.pendentes = save.arvore.comeco || 0; // cartas esperando escolha
  s.bausPend = 0;                        // baús esperando abrir
  s.conta = { chefes: 0, mutantes: 0, evolucoes: 0, baus: 0 }; // para as metas
  s.mortos = {};                         // quantos de cada monstro caíram
  s.cs = { escutou: 0, idolos: 0, perfeitos: [], antes: 0, olha: 0 }; // contadores dos segredos: ver segredos.js
  s.achados = []; s.segredosPend = [];   // armas secretas achadas nesta partida, e as que falta mostrar
  s.preso = 0; s.mimoCd = 8; s.congela = 0;           // presentes no chão: ver mimos.js
  s.reliquiasPend = 0;                   // relíquias esperando escolha
  s.reliquiasChefe = 0;                  // quantas dessas são de chefão
  s.itensPend = [];                      // itens que o chefão dropou e ninguém pegou ainda
  s.doChefe = [];                        // relíquias de chefão pegas: concorrem a ficar para a próxima
  s.trazidas = save.reliquias.slice();   // as que ficaram da partida passada
  s.armas = []; s.livros = {}; s.reliquias = {};
  s.slotsArma = 4 + (save.arvore.slotArma || 0);
  s.slotsLivro = 4 + (save.arvore.slotLivro || 0);
  s.gate = { dano: 0, cad: 0, ouro: 0 }; // bônus dos portais

  s.perigo = 0; s.perigoVisto = 0; s.folga = PRESSAO.longe; s.ultMorte = -9; s.perigoAto1 = -1; // ver pressao.js
  s.moedas = 0; s.fracao = 0; s.abates = 0; s.recebido = 0; s.multOuro = 0;
  s.danoTotal = 0; s.danoSold = 0; s.dps = 0; s.dpsAc = 0; s.dpsT = 0;
  s.ult = 0; s.ultAtivo = 0; s.escudoCd = 0; s.soldCd = 0; s.fenixUsada = false; s.girar = 0;
  s.soldados = 0; s.fadaCarga = 0; s.fadaNivel = 0; // fadinhas: ver fadas.js
  s.S = {}; s.relogio = {}; // relógios dos efeitos dos itens: ver magias.js

  addArma(s, 'pistola');
  recalcular(s);
  s.perigo = perigoInicial(s); s.perigoVisto = Math.floor(s.perigo / PRESSAO.aviso);
  s.vida = s.S.vida; ganharFadas(s, s.S.soldIni); s.trocas = s.S.trocas;
  for (const id of s.trazidas) pegarReliquia(s, id);
  if (save.arvore.reliquia) pegarReliquia(s, sortearReliquias(s, 1)[0]);
  return s;
}

export function passo(s, dt) {
  if (s.modo === 'fim') return;
  s.t += dt;
  const antes = s.x;
  const passada = s.preso > 0 ? 4.5 : 15; if (s.preso > 0) s.preso -= dt; // enrolada ou congelada: anda devagar
  s.x = clamp(s.x + clamp(s.alvo - s.x, -passada * dt, passada * dt), -PISTA + 0.7, PISTA - 0.7);
  s.vx = (s.x - antes) / dt;
  const vel = s.modo === 'chefe' ? 2 : RITMO.corrida;
  s.dist += vel * dt;
  if (s.S.regen) curar(s, s.S.regen * dt);
  if (s.escudoCd > 0) s.escudoCd -= dt;
  if (s.ultAtivo > 0) s.ultAtivo -= dt;
  if (s.multOuro > 0) s.multOuro -= dt;
  if (s.mimoCd > 0) s.mimoCd -= dt;
  if (s.congela > 0) s.congela -= dt;
  s.dpsT += dt;
  if (s.dpsT >= 0.5) { s.dps += (s.dpsAc / s.dpsT - s.dps) * 0.35; s.dpsAc = 0; s.dpsT = 0; }

  for (const { mod, f } of s.modSempre) mod.sempre(s, dt, f);
  if (s.modo === 'fim') return;
  diretor(s, dt);
  montarGrade(s);
  atacar(s, dt);
  moverBalas(s, dt);
  moverInimigos(s, dt, vel);
  if (s.buracos.length) moverBuracos(s, dt);
  if (s.chefe) moverChefe(s, dt);
  if (s.perigos.length) moverPerigos(s, dt);
  moverTiros(s, dt);
  if (s.zonas.length) moverZonas(s, dt, vel);
  moverObjetos(s, dt, vel);
  for (let i = s.bombas.length - 1; i >= 0; i--) {
    const b = s.bombas[i];
    if ((b.t -= dt) <= 0) { s.bombas.splice(i, 1); explodir(s, b.x, b.z, b.r, b.d, b.w); }
  }
  verSegredos(s, dt);
  compactar(s);
}
