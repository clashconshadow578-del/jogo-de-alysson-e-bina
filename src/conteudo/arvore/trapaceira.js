// Galho da Trapaceira: ouro, sorte, portais e jogo sujo.
import { baterTalento } from '../../regras/armas.js';
import { cada, temAlvo, emVolta } from '../../regras/magias.js';
import { CHEFE, moeda } from '../../regras/dano.js';
import { RITMO } from '../ritmo.js';

const todos = (s, tiros) => { emVolta(s, s.x, -10, RITMO.vista - 10, (i) => { if (s.ez[i] < 1) baterTalento(s, i, tiros); }); if (s.chefe && !s.chefe.entrando) baterTalento(s, CHEFE, tiros); };
export const trapaceira = {
  nome: 'Trapaceira', lema: 'Sorte é só trapaça bem ensaiada.', cor: ['#ffc42a', '#ff8a3a'], icone: 'dado', tronco: ['ouro', 'sorte'], marco: { nome: 'Bolso Fundo', da: { ouro: 0.15 } }, broto: 'ouro',
  galhos: [
    { nome: 'Bolso', p: ['ouro', 'dano', 'ouro'],
      a: { nome: 'Caça-Níquel', icone: 'ouro', desc: '6% dos monstros estouram em moedas: 5 a mais',
        matar(s, x, z) { if (s.rng() >= 0.06) return; moeda(s, x, z, 5); s.fx.talento('niquel', x, z); } },
      b: { nome: 'Troco Errado', da: { ouro: 0.25 } },
      c: { nome: 'Chuva de Moeda', icone: 'troco', desc: 'A cada 60 derrubados chove moeda na cabeça de todo mundo: 7 tiros',
        matar(s) { if ((s.chuva = (s.chuva || 0) + 1) >= 60) { s.chuva = 0; s.chove = 0.05; } }, sempre(s, dt) { if (!(s.chove > 0) || (s.chove -= dt) > 0) return; s.fx.talento('chuva', s.x, -8); todos(s, 7); } },
      chave: { nome: 'Agiota', da: { ouro: 1, dano: -0.2 } } },
    { nome: 'Sorte', p: ['sorte', 'crit', 'dano'],
      a: { nome: 'Pé de Coelho', da: { sorte: 0.25 } },
      b: { nome: 'Dado Viciado', icone: 'dado', desc: '5% dos golpes batem 5 vezes mais forte',
        acertar(s, i, dano, w) { if (s.rng() >= 0.05) return dano; if (w < 1) s.fx.talento('dado', s.ex[i], s.ez[i]); return dano * 5; } },
      c: { nome: 'Trevo de Bolso', da: { sorte: 0.15, crit: 0.03 } },
      chave: { nome: 'Cara ou Coroa', icone: 'ouro', desc: 'Cada golpe é um sorteio: ou bate 2,4 vezes mais forte, ou só um terço', acertar(s, i, dano, w) { const cara = s.rng() < 0.5; if (w < 1) s.fx.talento('moeda', s.ex[i], s.ez[i], cara); return dano * (cara ? 2.4 : 0.33); } } },
    { nome: 'Portais', p: ['portal', 'xp', 'cristal'],
      a: { nome: 'Chave Mestra', da: { portal: 0.2 } },
      b: { nome: 'Estudiosa', da: { xp: 0.3 } },
      c: { nome: 'Pechincha', da: { cristal: 0.5 } },
      chave: { nome: 'Atalho', da: { portal: 0.6, vida: -0.2 } } },
  ],
  coroa: { nome: 'Caça-Níqueis', desc: 'A cada 12 segundos a roleta gira: 777 bate 22 tiros em todo mundo, Cereja dobra as moedas por 6 segundos, Caveira congela a tela por 2 segundos',
    sempre(s, dt) {
      if (s.roleta > 0) { if ((s.roleta -= dt) > 0) return; const r = s.premio; s.fx.talento('roleta', s.x, 0, 2 + r); if (r === 0) todos(s, 22); else if (r === 1) s.multOuro = Math.max(s.multOuro, 6); else s.congela = Math.max(s.congela, 2); return; }
      if (temAlvo(s) && cada(s, 'roleta', dt, 12)) { s.premio = Math.floor(s.rng() * 3); s.roleta = 1.1; s.fx.talento('roleta', s.x, 0, 1); }
    } },
};
