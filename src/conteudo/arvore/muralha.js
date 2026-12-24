// Galho da Muralha: vida, armadura e troco.
import { baterTalento } from '../../regras/armas.js';
import { emVolta, cada } from '../../regras/magias.js';
import { curar } from '../../regras/atributos.js';

export const muralha = {
  nome: 'Muralha', lema: 'Pode vir. Ela não sai do lugar.', cor: ['#4aa8ff', '#dff2ff'], icone: 'escudo', tronco: ['vida', 'arm'], marco: { nome: 'Pele de Tambor', da: { vida: 0.15 } }, broto: 'vida',
  galhos: [
    { nome: 'Casca', p: ['vida', 'arm', 'vida'],
      a: { nome: 'Bolha de Choro', icone: 'bolhas', desc: 'Uma bolha segura uma pancada inteira. Volta em 20 segundos',
        apanhar(s, d) { if (s.bolha > 0) return d; s.bolha = 20; s.fx.talento('bolha', s.x, 0); return 0; }, sempre(s, dt) { if (s.bolha > 0) s.bolha -= dt * (1 + s.T.giro); } },
      b: { nome: 'Couro Curtido', da: { arm: 4 } },
      c: { nome: 'Osso Duro', da: { vida: 0.25 } },
      chave: { nome: 'Estátua', da: { vida: 1, vel: -0.2 } } },
    { nome: 'Espinho', p: ['arm', 'dano', 'vida'],
      a: { nome: 'Não Me Toque', icone: 'casca', desc: 'Levou, devolve: 8 tiros em quem estiver a até 5 metros, e empurra',
        apanhar(s, d) { s.espinhou = 0.02; return d; }, sempre(s, dt) { if (!(s.espinhou > 0) || (s.espinhou -= dt) > 0) return; emVolta(s, s.x, -1, 5, (i) => { baterTalento(s, i, 8); s.ekz[i] -= 6; }); s.fx.talento('naometoque', s.x, 0); } },
      b: { nome: 'Casca de Abacaxi', da: { arm: 3, dano: 0.1 } },
      c: { nome: 'Rancor', icone: 'sangue', desc: 'Depois de apanhar, bate 35% mais forte por 8 segundos',
        apanhar(s, d) { if (!(s.rancor > 0)) s.fx.talento('rancor', s.x, 0); s.rancor = 8; return d; }, sempre(s, dt) { if (s.rancor > 0) s.rancor -= dt; }, forca: (s) => (s.rancor > 0 ? 1.35 : 1) },
      chave: { nome: 'Couraça Virada', da: { dano: 0.45, arm: -8 } } },
    { nome: 'Coração', p: ['regen', 'vida', 'regen'],
      a: { nome: 'Gole de Vida', icone: 'vampiro', desc: 'A cada 25 monstros derrubados, cura 2% da vida',
        matar(s) { if ((s.gole = (s.gole || 0) + 1) < 25) return; s.gole = 0; if (s.vida >= s.S.vida) return; curar(s, s.S.vida * 0.02); s.fx.talento('gole', s.x, 0); } },
      b: { nome: 'Chá de Camomila', da: { regen: 0.25 } },
      c: { nome: 'Postura de Rainha', icone: 'cabeca', desc: 'Quanto mais cheia a vida, mais forte ela bate: até 35%',
        forca: (s) => 1 + 0.35 * Math.max(0, s.vida / s.S.vida), sempre(s, dt) { if (s.vida > s.S.vida * 0.98 && cada(s, 'postura', dt, 3)) s.fx.talento('postura', s.x, 0); } },
      chave: { nome: 'Coração de Pudim', da: { vida: 0.6, regen: 0.4, dano: -0.2 } } },
  ],
  coroa: { nome: 'Fortaleza', desc: 'O golpe que deixaria ela com menos de 30% da vida não entra: explode 40 tiros em volta, cura 30% e segura tudo por 3 segundos. Volta em 45 segundos',
    apanhar(s, d) { if (s.forte > 0) return 0; if (s.forteCd > 0 || s.vida - d > s.S.vida * 0.3) return d; s.forte = 3; s.forteCd = 45; s.forteBum = 0.02; s.fx.talento('fortaleza', s.x, 0, 1); return 0; },
    sempre(s, dt) { if (s.forte > 0) s.forte -= dt; if (s.forteCd > 0) s.forteCd -= dt * (1 + s.T.giro); if (s.forteBum > 0 && (s.forteBum -= dt) <= 0) { curar(s, s.S.vida * 0.3); emVolta(s, s.x, -1, 9, (i) => { baterTalento(s, i, 40); s.ekz[i] -= 9; }); } } },
};
