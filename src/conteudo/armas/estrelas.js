import { RITMO } from '../ritmo.js';
import { moeda, CHEFE } from '../../regras/dano.js';

export default {
  id: 'estrelas', nome: 'Chuva de Estrelas', desc: 'Estrelas caem do céu em cima dos monstros.',
  base: { dano: 9, cad: 0.75, proj: 2, perf: 0, tam: 1 }, up: ['dano', 'cad', 'proj', 'tam'],
  evolui: { com: 'ouro', nome: 'Chuva de Ouro', desc: 'Uma tempestade de estrelas, e algumas viram moeda.', muda: { dano: 1.7, cad: 1.5, proj: 3, tam: 1.2 } },
  atirar(s, w, wi, { dano, proj, tam }) {
    for (let p = 0; p < proj && s.bombas.length < 120; p++) {
      let x, z;
      if (s.chefe && !s.chefe.entrando && (!s.n || s.rng() < 0.5)) { x = s.chefe.x + (s.rng() - 0.5) * 2; z = s.chefe.z + 1; }
      else {
        let k = -1; for (let q = 0; q < 6 && s.n; q++) { const i = Math.floor(s.rng() * s.n); if (s.ehp[i] > 0 && s.ez[i] < 0 && s.ez[i] > -RITMO.vista && (k < 0 || s.ez[i] > s.ez[k])) k = i; } // prefere quem está perto
        if (k === CHEFE) return;
        x = s.ex[k]; z = s.ez[k] + 1.2;
      }
      s.bombas.push({ x, z, r: 1.6 * tam, d: dano, t: 0.3 + p * 0.07, w: wi }); s.fx.estrela(x, z);
      if (w.evo && s.rng() < 0.05) moeda(s, x, z, 1);
    }
  },
};
