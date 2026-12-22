import { clamp } from '../../regras/util.js';

const CICLO = 2.6, SOME = 1.1;
export default {
  id: 'fantasma', nome: 'Fantasma Gelado', cor: '#bfeaff', hp: 9, vel: 2.6, dano: 9, r: 0.45, voa: true, reto: true,
  // de tempos em tempos fica transparente e os tiros atravessam
  passa: (s, i) => s.ecd[i] % CICLO < SOME,
  mover(s, i, dt, v, lento) { s.ecd[i] += dt; s.ey[i] = 0.25 + Math.sin(s.ecd[i] * 3) * 0.2; if (s.ez[i] > -30) s.ex[i] += clamp(s.x - s.ex[i], -1.8, 1.8) * dt * lento; return v; },
};
