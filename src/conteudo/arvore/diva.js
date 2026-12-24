// Galho da Diva: poder especial, drama e plateia.
import { baterTalento, atordoar } from '../../regras/armas.js';
import { cada, temAlvo, emVolta, maisForte, lugar } from '../../regras/magias.js';
import { curar } from '../../regras/atributos.js';
import { CHEFE } from '../../regras/dano.js';
import { RITMO } from '../ritmo.js';

const nervos = (s) => Math.max(0, Math.min(1, (0.6 - s.vida / s.S.vida) / 0.5));
export const diva = {
  nome: 'Diva', lema: 'O palco é dela. Sempre foi.', cor: ['#ff5ad0', '#6ae8ff'], icone: 'ult', tronco: ['ult', 'dano'], marco: { nome: 'Presença de Palco', da: { ult: 0.15, dano: 0.06 } }, broto: 'cad',
  galhos: [
    { nome: 'Drama', p: ['cad', 'vida', 'critD'],
      a: { nome: 'Lágrima de Crocodilo', icone: 'soluco', desc: 'Quanto menos vida, mais forte: até 50% a mais quando está por um fio',
        forca: (s) => 1 + 0.5 * nervos(s), sempre(s, dt) { if (nervos(s) > 0.3 && cada(s, 'lagrima', dt, 1.6)) s.fx.talento('lagrima', s.x, 0); } },
      b: { nome: 'Ataque de Nervos', da: { cad: 0.18 } },
      c: { nome: 'Cena Final', icone: 'chilique', desc: 'Com menos de 35% da vida, o choro dela bate 5 tiros por segundo em quem está a até 6 metros',
        sempre(s, dt) { if (s.vida > s.S.vida * 0.35 || !cada(s, 'cena', dt, 1)) return; emVolta(s, s.x, -1, 6, (i) => { baterTalento(s, i, 5); s.ekz[i] -= 3; }); s.fx.talento('cena', s.x, 0); } },
      chave: { nome: 'No Limite', da: { dano: 0.9, vida: -0.5 } } },
    { nome: 'Palco', p: ['ult', 'giro', 'ult'],
      a: { nome: 'Bis!', icone: 'ult', desc: 'Durante o poder especial, bate 60% mais forte', forca: (s) => (s.ultAtivo > 0 ? 1.6 : 1), sempre(s, dt) { if (s.ultAtivo > 0 && cada(s, 'bis', dt, 1)) s.fx.talento('bis', s.x, 0); } },
      b: { nome: 'Ensaio Geral', da: { ult: 0.3 } },
      c: { nome: 'Holofote', icone: 'laser', desc: 'A cada 6 segundos um holofote frita o mais forte: 12 tiros, e ele fica tonto',
        sempre(s, dt) { if (!temAlvo(s) || !cada(s, 'holofote', dt, 6)) return; let i = maisForte(s, RITMO.vista - 1); if (i === -2) { if (!s.chefe || s.chefe.entrando) return; i = CHEFE; } s.fx.talento('holofote', ...lugar(s, i)); atordoar(s, i, 1.5); baterTalento(s, i, 12); } },
      chave: { nome: 'Diva de Verdade', da: { ult: 0.8, dano: -0.12 } } },
    { nome: 'Plateia', p: ['dano', 'xp', 'magia'],
      a: { nome: 'Casa Cheia', icone: 'megafone', desc: '1% mais dano para cada monstro na tela, até 45%', forca: (s) => 1 + 0.01 * Math.min(45, s.n), sempre(s, dt) { if (s.n >= 30 && cada(s, 'casa', dt, 2.4)) s.fx.talento('casa', s.x, 0); } },
      b: { nome: 'Fã-Clube', da: { dano: 0.12, xp: 0.1 } },
      c: { nome: 'Chuva de Rosas', icone: 'cotovelo', desc: 'A cada 40 derrubados, a plateia joga rosas: 7 tiros até 8 metros e 1% de vida',
        matar(s) { if ((s.rosas = (s.rosas || 0) + 1) >= 40) { s.rosas = 0; s.buque = 0.05; } }, sempre(s, dt) { if (!(s.buque > 0) || (s.buque -= dt) > 0) return; s.fx.talento('rosas', s.x, 0); curar(s, s.S.vida * 0.01); emVolta(s, s.x, -2, 8, (i) => baterTalento(s, i, 7)); } },
      chave: { nome: 'Fama Custa Caro', da: { dano: 0.35, magia: 0.35, ouro: -0.4 } } },
  ],
  coroa: { nome: 'Gran Finale', desc: 'A cada 16 segundos, 4 segundos de fogos de artifício: 20 explosões de 9 tiros',
    sempre(s, dt) {
      if (s.finale > 0) { s.finale -= dt; if ((s.finaleT = (s.finaleT || 0) - dt) > 0) return; s.finaleT = 0.2; const vivos = []; for (let i = 0; i < s.n; i++) if (s.ehp[i] > 0 && s.ez[i] < 0 && s.ez[i] > -RITMO.vista) vivos.push(i); if (s.chefe && !s.chefe.entrando) vivos.push(CHEFE); if (!vivos.length) return; const q = vivos[Math.floor(s.rng() * vivos.length)], [x, z] = lugar(s, q); s.fx.talento('finale', x, z, 0); if (q === CHEFE) baterTalento(s, CHEFE, 9); emVolta(s, x, z, 1.8, (i) => baterTalento(s, i, 9)); return; }
      if (temAlvo(s) && cada(s, 'finale', dt, 16)) { s.finale = 4; s.finaleT = 0.3; s.fx.talento('finale', s.x, 0, 1); }
    } },
};
