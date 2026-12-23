import { RITMO } from '../ritmo.js';
import { abrirBuraco } from '../../regras/buracos.js';

export default {
  id: 'buraco', nome: 'Buraco Negro de Bolso', desc: 'A cada 14 tiros abre um buraco que suga a horda e vai moendo.', secreta: true, cada: 14, forca: 0.5, proj: 1,
  joia: { nome: 'Fim do Mundo', desc: 'Quando fecha, explode com tudo que engoliu.', forca: 1.3, tam: 1.3 },
  tiro(s, r, { dano, tam, proj, w }) {
    for (let p = 0; p < Math.min(3, proj); p++) {
      let x = s.x, z = -16, melhor = 0; // abre onde tem mais gente
      for (let q = 0; q < 8 && s.n; q++) {
        const i = Math.floor(s.rng() * s.n); if (s.ehp[i] <= 0 || s.ez[i] > -5 || s.ez[i] < -RITMO.vista) continue;
        let g = 0; for (let j = 0; j < s.n; j += 1 + (s.n >> 7)) if (Math.abs(s.ex[j] - s.ex[i]) < 3 && Math.abs(s.ez[j] - s.ez[i]) < 3) g++;
        if (g > melhor) { melhor = g; x = s.ex[i]; z = s.ez[i]; }
      }
      if (!melhor && s.chefe) { x = s.chefe.x; z = s.chefe.z + 1; }
      abrirBuraco(s, { x, z, r: 3.6 * tam, dura: 2.6, d: dano, w, fim: r.joia ? dano * 12 : 0 });
    }
  },
};
