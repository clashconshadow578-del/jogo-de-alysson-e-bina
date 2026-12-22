import { PISTA } from '../fases.js';
import { multHeroi } from '../../regras/atributos.js';

export default {
  id: 'bina', nome: 'Bina', passiva: '+10% de cadência e +20% de sorte',
  poder: 'Chuva de bomba', poderDesc: '14 bombas caem em cima dos inimigos',
  bonus: { cad: 0.1, sorte: 0.2 }, dura: 2,
  durante(s, dt) {
    s.bombaCd = (s.bombaCd || 0) - dt;
    if (s.bombaCd > 0) return;
    s.bombaCd = 0.14;
    let x = (s.rng() * 2 - 1) * PISTA, z = -4 - s.rng() * 24;
    if (s.chefe && s.rng() < 0.6) { x = s.chefe.x; z = s.chefe.z + 1; }
    else if (s.n) { const k = Math.floor(s.rng() * s.n); if (s.ez[k] > -40 && s.ez[k] < 0) { x = s.ex[k]; z = s.ez[k]; } }
    s.fx.bombaCaindo(x, z);
    s.bombas.push({ x, z, r: 2.8 * s.S.tam, d: 34 * multHeroi(s), t: 0.35, w: 254 });
  },
};
