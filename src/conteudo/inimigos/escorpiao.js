import { PISTA } from '../fases.js';
import { aviso } from '../../regras/perigos.js';
import { sortearArma } from '../../regras/armas.js';

export default {
  id: 'escorpiao', nome: 'Escorpião Rei', hp: 5, vel: 1.6, dano: 9, r: 0.62, cor: '#8a4a1c', pesado: true, sozinho: true,
  // Visita rara, sempre elite. Para no meio do caminho, ergue a cauda e dá três ferroadas onde ela está; depois vem para cima.
  mover(s, i, dt, v) {
    if (s.ez[i] < -13 || s.ecd[i] <= -5.4) return v;
    const antes = Math.floor(s.ecd[i] / 1.8); s.ecd[i] -= dt;
    if (antes !== Math.floor(s.ecd[i] / 1.8)) { aviso(s, s.x, 0.85, s.ed[i], 0.85, (p) => s.fx.ferroada(p.x, s.ex[i], s.ez[i])); s.fx.ergueCauda(s.ex[i], s.ez[i]); }
    s.ex[i] = Math.max(-PISTA + 1.2, Math.min(PISTA - 1.2, s.ex[i] + Math.sin(s.efase[i] * 0.2) * dt)); return 0;
  },
  morrer(s, x, z) { s.fx.escorpiaoCaiu(x, z); sortearArma(s, 'escorpiao'); },
};
