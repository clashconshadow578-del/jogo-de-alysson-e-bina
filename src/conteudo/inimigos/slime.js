import { danoTiro } from '../../regras/arma.js';

export default {
  id: 'slime', nome: 'Slime-bomba', cor: '#8fe64a', hp: 7, vel: 4, dano: 20, r: 0.45,
  // explode e machuca os colegas: quem já estava ferido vai junto, mas a fila inteira não cai sozinha
  morrer(s, x, z, hp) { s.bombas.push({ x, z, r: 1.9, d: Math.min(hp * 0.25, 1.2 * danoTiro(s)), t: 0.08, w: 254 }); },
};
