// Uma partida do começo ao fim. Aqui não tem nada de tela nem de gráfico:
// o mesmo código roda no jogo, nos testes e no robô que mede a dificuldade.
import { BENCAOS } from '../conteudo/bencaos/index.js';
import { PISTA } from '../conteudo/fases.js';
import { RITMO } from '../conteudo/ritmo.js';
import { PRESSAO } from '../conteudo/pressao.js';
import { perigoInicial } from './pressao.js';
import { moverMarcha } from './marcha.js';
import { criarMemoria, compactar } from './memoria.js';
import { recalcular, curar } from './atributos.js';
import { sortearReliquias, pegarReliquia } from './premios.js';
import { ganharJoia } from './joias.js';
import { JOIAS } from '../conteudo/joias.js';
import { ARMAS } from '../conteudo/armas/index.js';
import { HEROINAS } from '../conteudo/heroinas.js';
import { MONTARIAS } from '../conteudo/montarias.js';
import { somarArvore } from '../conteudo/arvore/index.js';
import { moverEstados } from './estados.js';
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
import { novaTarefa } from './tarefas.js';
import { semPreco } from './dons.js';
import { clamp } from './util.js';

// fx = avisos para quem desenha e toca som. Sem ninguém ouvindo, cada aviso não faz nada.
const SEM_FX = new Proxy({}, { get: () => () => {} });

// bonus = multiplicador das metas batidas (quem cria a partida calcula)
export function novaPartida({ save, rng = Math.random, fx = SEM_FX, bonus = 1 }) {
  const s = { rng, fx, save, bonusMetas: bonus };
  s.bencao = BENCAOS[save.bencao] ? save.bencao : 'alysson';
  s.caos = save.caos || 0;
  s.arma = ARMAS[save.arma] && save.armas?.[save.arma] ? save.arma : 'pistolinha'; s.heroina = HEROINAS[save.heroina] ? save.heroina : 'prilili'; s.montaria = MONTARIAS[save.montaria] && save.montarias?.[save.montaria] ? save.montaria : null; s.skillN = 0; s.armasPend = []; s.montariasPend = []; // com que arma, com quem e montada em quem ela entrou; armas de chefão e montarias que falta mostrar
  criarMemoria(s);
  s.prox = 1; // próximo número de identificação
  s.objetos = []; s.perigos = []; s.bombas = []; s.buracos = []; s.zonas = []; s.chefe = null;

  s.x = 0; s.alvo = 0; s.vx = 0; s.t = 0; s.dist = 0; s.marcha = 1; s.disparada = 0; s.disparadaF = 0; // marcha = quantas vezes o passo normal ela está correndo: ver marcha.js
  s.fase = 1; s.ato = 1; s.ft = 0; // fase = mapa (depois do 10 recomeça mais fundo); ato = 1 a 5 dentro dele
  s.modo = 'runas'; // runas (portão para escolher) | corrida | limpando | chefe | vitoria | fim
  s.trecho = 1; s.tranca = 0; s.tarefa = null; s.ultTarefas = []; s.fugas = 0; s.nascidos = 0; // o trecho do ato, a tarefa dele, há quanto tempo o portão está trancado, e quem fugiu neste mapa: ver tarefas.js
  s.dons = {}; s.pacto = semPreco(); s.nPortal = 0; s.ultDons = []; s.cresce = { dano: 0, vida: 0 }; // o que os portais deram e o que os pactos cobram: ver dons.js
  s.proxMonstro = 1; s.proxObjeto = 5; s.nObjeto = 0; s.eliteEm = 0; s.ladraoEm = 0; s.escorpiaoEm = 0; s.pausaFase = 0; s.venceu = false;

  s.nivel = 1; s.xp = 0; s.xpPrec = RITMO.xp(1);
  s.portoes = 2 + (save.arvore.comeco || 0); s.escolha = null; // portões de runa que ainda vão passar, e o que está passando agora: ver runas.js
  s.cristais = 0; s.lojaPend = false; s.loja = null; s.trecos = {}; // a lojinha: ver lojinha.js
  s.bausPend = 0;                        // baús esperando abrir
  s.conta = { chefes: 0, mutantes: 0, evolucoes: 0, baus: 0, runas: 0, tarefas: 0, dons: 0 }; // para as metas
  s.mortos = {};                         // quantos de cada monstro caíram
  s.cs = { escutou: 0, idolos: 0, perfeitos: [], antes: 0, olha: 0 }; // contadores dos segredos: ver segredos.js
  s.achados = []; s.segredosPend = [];   // armas secretas achadas nesta partida, e as que falta mostrar
  s.limE = -PISTA + 0.7; s.limD = PISTA - 0.7; s.vento = 0; s.olhar = 0; s.tinta = 0; // o que os chefões fazem com ela: aperto dos lados, vento (-1 ou 1), olhar (1 = avisando, 2 = valendo) e tinta na tela
  s.preso = 0; s.mimoCd = 8; s.congela = 0;           // presentes no chão: ver mimos.js
  s.reliquiasPend = 0;                   // relíquias esperando escolha
  s.reliquiasChefe = 0;                  // quantas dessas são de chefão
  s.itensPend = [];                      // itens que o chefão dropou e ninguém pegou ainda
  s.doChefe = [];                        // relíquias de chefão pegas: concorrem a ficar para a próxima
  s.trazidas = save.reliquias.slice();   // as que ficaram da partida passada
  s.runas = {}; s.lista = []; s.joias = {}; s.livros = {}; s.reliquias = {}; // tudo que a arma já tem; lista = as runas na ordem em que chegaram
  s.cd = 0.3; s.nBala = 0; s.cadAgora = 0; s.raiva = 0; s.raivaT = 0; s.tFogo = 0; s.tPraga = 0;

  s.perigo = 0; s.perigoVisto = 0; s.folga = PRESSAO.longe; s.ultMorte = -9; s.perigoAto1 = -1; s.vidaPiso = 0; s.vidaSoma = 0; s.vidaT = 0; s.perigoTeto = 0; s.veterana = clamp(((save.melhorFase - 1) * 5 + save.melhorAto - 1) / 5, 0, 1); // ver pressao.js
  s.moedas = 0; s.fracao = 0; s.abates = 0; s.recebido = 0; s.multOuro = 0;
  s.danoTotal = 0; s.danos = new Float64Array(128); s.danosAntes = new Float64Array(128); s.vale = new Float32Array(128).fill(1); s.manjado = null; s.dps = 0; s.dpsAc = 0; s.dpsT = 0;
  s.ult = 0; s.ultAtivo = 0; s.escudoCd = 0; s.fenixUsada = false; s.girar = 0;
  s.T = somarArvore(save.talentos); s.saber = 0; // o que a árvore de habilidades soma, e a sabedoria desta partida
  s.S = {}; s.relogio = {}; // relógios dos efeitos dos itens: ver magias.js

  recalcular(s); s.vida = s.S.vida; // já vale para as contas daqui em diante: tem poder que olha quanto falta de vida
  s.perigo = perigoInicial(s); s.perigoTeto = s.perigo + PRESSAO.porTrecho; novaTarefa(s); s.perigoVisto = Math.floor(s.perigo / PRESSAO.aviso);
  s.trocas = s.S.trocas;
  const tipos = ['dano', 'cad']; for (let k = 0; k < s.S.joiaIni; k++) ganharJoia(s, tipos[k % 2], JOIAS[tipos[k % 2]].v); // porta-joias da loja: rubi e topázio, um de cada vez
  s.vida = s.S.vida;
  for (const id of s.trazidas) pegarReliquia(s, id);
  if (save.arvore.reliquia) pegarReliquia(s, sortearReliquias(s, 1)[0]);
  return s;
}

export function passo(s, dt) {
  if (s.modo === 'fim') return;
  s.t += dt;
  const antes = s.x;
  const passada = (s.preso > 0 ? 4.5 : 15) * s.A.vel; if (s.preso > 0) s.preso -= dt; // enrolada ou congelada: anda devagar
  const contra = (l) => (s.vento * l < 0 ? 0.42 : 1); // andar contra o vento custa
  s.x = clamp(s.x + clamp(s.alvo - s.x, -passada * contra(-1) * dt, passada * contra(1) * dt), s.limE, s.limD);
  s.vx = (s.x - antes) / dt;
  moverMarcha(s, dt); const vel = s.modo === 'chefe' ? 2 : RITMO.corrida * s.marcha;
  s.dist += vel * dt;
  if (s.S.regen) curar(s, s.S.regen / 100 * s.S.vida * dt);
  if (s.escudoCd > 0) s.escudoCd -= dt;
  if (s.ultAtivo > 0) s.ultAtivo -= dt;
  if (s.multOuro > 0) s.multOuro -= dt;
  if (s.mimoCd > 0) s.mimoCd -= dt;
  if (s.congela > 0) s.congela -= dt;
  if (s.tinta > 0) s.tinta -= dt;
  s.dpsT += dt;
  if (s.dpsT >= 0.5) { s.dps += (s.dpsAc / s.dpsT - s.dps) * 0.35; s.dpsAc = 0; s.dpsT = 0; }

  for (const { mod, f } of s.modSempre) mod.sempre(s, dt, f);
  if (s.modo === 'fim') return;
  diretor(s, dt);
  montarGrade(s);
  atacar(s, dt);
  moverBalas(s, dt);
  moverEstados(s, dt);
  const parou = s.olhar === 2; if (!parou) moverInimigos(s, dt, vel); // o Olhão olhando: até os monstros congelam, então ficar parada é sempre seguro
  if (s.buracos.length) moverBuracos(s, dt);
  if (s.chefe) moverChefe(s, dt);
  if (s.perigos.length) moverPerigos(s, dt);
  if (!parou) moverTiros(s, dt);
  if (s.zonas.length) moverZonas(s, dt, vel);
  moverObjetos(s, dt, vel);
  for (let i = s.bombas.length - 1; i >= 0; i--) {
    const b = s.bombas[i];
    if ((b.t -= dt) <= 0) { s.bombas.splice(i, 1); explodir(s, b.x, b.z, b.r, b.d, b.w); }
  }
  verSegredos(s, dt);
  compactar(s);
}
