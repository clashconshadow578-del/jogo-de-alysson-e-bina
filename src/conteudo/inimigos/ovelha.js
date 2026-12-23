export default {
  id: 'ovelha', nome: 'Ovelha-Nuvem', hp: 10, vel: 2.6, dano: 8, r: 0.5, cor: '#ffffff', reto: true,
  // anda aos pulos: descansa e salta para a frente (ecd conta o pulo: acima de 0 no ar, abaixo descansando)
  mover(s, i, dt, v, lento) {
    s.ecd[i] -= dt * lento;
    if (s.ecd[i] < -0.4) s.ecd[i] = 0.62;
    if (s.ecd[i] <= 0 || s.ecd[i] > 0.62) { s.ey[i] = 0; return v * 0.35; }
    s.ey[i] = Math.sin(s.ecd[i] / 0.62 * Math.PI) * 1.5; return v * 1.55;
  },
};
