// As personagens. Os nomes e as pontas de história vêm da Prilili de verdade (Fae Nest, de @fae.eyes); os poderes, as roupas e os textos são daqui.
//   bonus = soma nos atributos   vel = passo   larg = quanto o corpo encolhe ou cresce para tomar trombada   porte = tamanho na tela   voz = agudo da voz
//   libera: { mapa: n } = vencer o chefão do mapa n   { estrelas: n } = comprar com estrelas do rebirth
//   skill: acertar, matar, sempre, apanhar = iguais às dos itens. O desenho de cada skill fica em visual/armas.js e o corpo em visual/modelos/heroinas.js
import { bala, B } from '../regras/balas.js';
import { danoTiro } from '../regras/arma.js';
import { baterHeroi, envenenar, livre, HEROI_W } from '../regras/armas.js';
import { cada, emVolta, proximos, lugar, temAlvo } from '../regras/magias.js';
import { curar } from '../regras/atributos.js';
import { RITMO } from './ritmo.js';

export const HEROINAS = {
  prilili: {
    nome: 'Prilili', titulo: 'A dramática', historia: 'Doce, mas sabe ser má. Coleciona laços e morre de medo de ser esquecida.',
    skill: { nome: 'Não me esqueçam!', desc: 'Com menos de 35% da vida, bate 25% mais forte', acertar: (s, i, dano) => (s.vida < s.S.vida * 0.35 ? dano * 1.25 : dano) },
  },
  priki: {
    nome: 'Priki', titulo: 'O bobo apaixonado', historia: 'Alma velha, coração enorme. Anda de moto de concha de caracol e coleciona vinil. Ela já perdoou, só não contou para ele.',
    libera: { mapa: 1 }, bonus: { vida: 0.25, dano: -0.1 }, vel: 1.2, porte: 1.06, voz: 0.72,
    skill: { nome: 'Lado B', desc: 'A cada 6 segundos arremessa um vinil que atravessa até 7 monstros, com 3 tiros de força',
      sempre(s, dt) { if (!temAlvo(s) || !cada(s, 'priki', dt, 6)) return; const [i] = proximos(s, 1, 24), [x, z] = i === undefined ? [s.x, -10] : lugar(s, i), d = Math.hypot(x - s.x, z) || 1; bala(s, B.golpe, s.x, -0.8, (x - s.x) / d * 16, z / d * 16, 3 * danoTiro(s), 0.7, 6, 2, HEROI_W); s.fx.heroi('priki', s.x, -1); } },
  },
  miss: {
    nome: 'Prilili 1997', titulo: 'A miss que não foi', historia: 'O concurso de beleza de 1997, a coroa que nunca chegou. Ela ainda ensaia o aceno.',
    libera: { estrelas: 5 }, bonus: { ouro: 0.2, sorte: 0.15 }, porte: 0.94, voz: 1.12,
    skill: { nome: 'Aplausos', desc: 'A cada 50 monstros a plateia joga flores: 8 tiros em todos até 7 metros e 2% de vida',
      matar(s) { if ((s.palmas = (s.palmas || 0) + 1) < 50) return; s.palmas = 0; s.aplauso = 0.05; },
      sempre(s, dt) { if (!(s.aplauso > 0) || (s.aplauso -= dt) > 0) return; s.fx.heroi('miss', s.x, 0); curar(s, s.S.vida * 0.02); emVolta(s, s.x, -1, 7, (i) => baterHeroi(s, i, 8)); } },
  },
  lilika: {
    nome: 'Lilika', titulo: 'A rival', historia: 'Disputou a coroa com a Prilili e nunca engoliu o resultado. Vive tramando a volta por cima.',
    libera: { mapa: 2 }, bonus: { crit: 0.06, vida: -0.1 }, porte: 1.04, voz: 0.94,
    skill: { nome: 'Vingança', desc: 'Cada golpe que leva deixa ela 12% mais forte por 12 segundos, até 5 vezes',
      apanhar(s, d) { s.magoa = Math.min(5, (s.magoa || 0) + 1); s.magoaT = 12; s.fx.heroi('lilika', s.x, 0, s.magoa); return d; },
      sempre(s, dt) { if (s.magoa && (s.magoaT -= dt) <= 0) s.magoa = 0; }, acertar: (s, i, dano) => dano * (1 + 0.12 * (s.magoa || 0)) },
  },
  belladonna: {
    nome: 'Belladonna', titulo: 'A flor que não se cheira', historia: 'Nome de flor bonita e venenosa. Ninguém na floresta aceita chá dela.',
    libera: { mapa: 3 }, bonus: { regen: 0.3, cad: -0.06 }, porte: 1.05, voz: 0.86,
    skill: { nome: 'Chá da tarde', desc: '35% dos acertos envenenam com o mesmo dano do golpe. O veneno vaza aos poucos',
      acertar(s, i, dano, w) { if (w < 1 && s.rng() < 0.35) { envenenar(s, i, dano); if (livre(s, 0.08)) s.fx.heroi('belladonna', ...lugar(s, i)); } return dano; } },
  },
  tempestade: {
    nome: 'Prilili da Tempestade', titulo: 'Dança na chuva', historia: 'Trovão para ela é música. Quando chove, sai sem guarda-chuva.',
    libera: { mapa: 4 }, bonus: { ult: 0.2 }, porte: 1, voz: 1.04,
    skill: { nome: 'Pé-d\'água', desc: 'A cada 5 segundos, 3 raios de 4 tiros caem do céu',
      sempre(s, dt) { if (!temAlvo(s) || !cada(s, 'tempestade', dt, 5)) return; for (const i of proximos(s, 3, 24)) { s.fx.heroi('tempestade', ...lugar(s, i)); baterHeroi(s, i, 4); } } },
  },
  kiki: {
    nome: 'Kiki', titulo: 'A ligeirinha', historia: 'A menorzinha da turma. Quando você pisca, ela já foi.',
    libera: { estrelas: 6 }, bonus: { cad: 0.12, vida: -0.2 }, vel: 1.3, larg: -0.2, porte: 0.82, voz: 1.32,
    skill: { nome: 'Por um triz', desc: 'Desvia de 1 em cada 5 golpes, até trombada', apanhar(s, d) { if (s.rng() >= 0.2) return d; s.fx.heroi('kiki', s.x, 0); return 0; } },
  },
  blili: {
    nome: 'Blili', titulo: 'A voz da trilha', historia: 'É ela quem canta as músicas do filme. Aqui, canta na cara do monstro.',
    libera: { estrelas: 8 }, bonus: { dano: -0.05 }, porte: 1, voz: 1.2,
    skill: { nome: 'Refrão', desc: 'A cada 14 segundos canta por 4: atira 30% mais rápido e a horda toda desacelera',
      sempre(s, dt) {
        if (s.refrao > 0) { s.refrao -= dt; for (let i = 0; i < s.n; i++) if (s.ez[i] > -RITMO.vista) s.elento[i] = Math.max(s.elento[i], 0.15); if (cada(s, 'nota', dt, 0.5)) s.fx.heroi('blili', s.x, 0); return; }
        if (temAlvo(s) && cada(s, 'blili', dt, 14)) { s.refrao = 4; s.fx.heroi('blili', s.x, 0, 1); }
      } },
  },
  nikki: {
    nome: 'Nikki', titulo: 'A casca-grossa', historia: 'A primeira a entrar na briga e a última a sair. Usa bolota de capacete.',
    libera: { estrelas: 10 }, bonus: { vida: 0.4, arm: 4, cad: -0.05 }, vel: 0.88, larg: 0.06, porte: 1.12, voz: 0.8,
    skill: { nome: 'Bateu, levou', desc: 'Todo golpe que ela leva volta: 6 tiros em quem estiver a até 4 metros',
      apanhar(s, d) { s.troco = 0.02; return d; }, sempre(s, dt) { if (!(s.troco > 0) || (s.troco -= dt) > 0) return; s.fx.heroi('nikki', s.x, 0); emVolta(s, s.x, -1, 4, (i) => { baterHeroi(s, i, 6); s.ekz[i] -= 5; }); } },
  },
};
for (const id in HEROINAS) HEROINAS[id].id = id;
