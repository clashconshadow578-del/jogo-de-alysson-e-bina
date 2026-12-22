export default {
  id: 'slime', nome: 'Slime-bomba', hp: 7, vel: 4, dano: 20, r: 0.45, desde: 3, peso: 1.8,
  // explode e machuca os próprios colegas
  morrer(s, x, z, hp) { s.bombas.push({ x, z, r: 2.2, d: hp * 1.6, t: 0.08, w: 254 }); },
};
