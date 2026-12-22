import { perto } from '../../regras/grade.js';

export default {
  id: 'totem', nome: 'Totem Protetor', cor: '#3cf0d0', hp: 44, vel: 1, dano: 16, r: 0.6, xp: 4, pesado: true, reto: true,
  horda: () => 1,
  // fica parado dando escudo para quem está em volta. Enquanto ele estiver de pé, ninguém cai fácil
  mover(s, i, dt, v, lento) {
    if (s.ez[i] <= -21 || s.ecd[i] <= -11) return v;
    const antes = Math.floor(s.ecd[i] / 2.4); s.ecd[i] -= dt * lento;
    if (antes !== Math.floor(s.ecd[i] / 2.4)) { let q = 0; perto(s, s.ex[i], s.ez[i], 5, (k) => { if (k !== i && s.ecasca[k] < 2) { s.ecasca[k] = 2; s.fx.escudou(s.ex[k], s.ez[k]); q++; } }); if (q) s.fx.totem(s.ex[i], s.ez[i]); }
    return 0;
  },
};
