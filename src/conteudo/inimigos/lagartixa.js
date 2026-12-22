import { zona } from '../../regras/zonas.js';

export default {
  id: 'lagartixa', nome: 'Lagartixa de Lava', cor: '#ff8a2a', hp: 10, vel: 4.2, dano: 9, r: 0.42, reto: true,
  // corre em ziguezague e deixa um rastro que queima
  mover(s, i, dt, v, lento) {
    s.ex[i] += Math.sign(Math.sin(s.efase[i] * 0.22 + s.eid[i])) * 3.2 * dt * lento;
    if (s.ez[i] > -26 && s.ez[i] < -5 && (s.ecd[i] -= dt * lento) <= 0) { s.ecd[i] = 1; zona(s, { x: s.ex[i], z: s.ez[i] - 0.6, r: 0.55, dura: 3.2, d: s.ed[i] * 0.4, tipo: 'fogo' }); }
    return v;
  },
};
