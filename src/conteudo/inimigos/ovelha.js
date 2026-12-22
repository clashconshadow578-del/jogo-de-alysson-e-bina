import { clamp } from '../../regras/util.js';

export default {
  id: 'ovelha', nome: 'Ovelha-Nuvem', hp: 10, vel: 2.6, dano: 8, r: 0.5, cor: '#ffffff', reto: true,
  // anda aos pulos: descansa, mira em você e salta (ecd conta o pulo: acima de 0 no ar, abaixo descansando)
  mover(s, i, dt, v, lento) {
    s.ecd[i] -= dt * lento;
    if (s.ecd[i] < -0.4) { s.ecd[i] = 0.62; s.ekx[i] = s.ez[i] > -30 ? clamp((s.x - s.ex[i]) * 1.4, -3.4, 3.4) : (s.rng() * 2 - 1) * 3; }
    if (s.ecd[i] <= 0 || s.ecd[i] > 0.62) { s.ey[i] = 0; return v * 0.35; }
    s.ey[i] = Math.sin(s.ecd[i] / 0.62 * Math.PI) * 1.5; s.ex[i] += s.ekx[i] * dt * lento; return v * 1.55;
  },
};
