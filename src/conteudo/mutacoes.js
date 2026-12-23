// Mutações dos monstros: aparecem conforme a fase (e o caos) aumenta.
// Para criar outra: coloque no FIM da lista e desenhe a peça em src/visual/modelos/mutacoes.js.
//   desde = fase em que começa   peso = chance de sair   hp/vel/dano/escala = multiplicam
//   corre = velocidade extra     casca = quantos acertos ela segura
//   morrer/sempre = comportamento especial
import { tiro } from '../regras/tiros.js';
import { inimigo } from '../regras/hordas.js';

export const MUTACOES = [
  { id: 'gigante', nome: 'Gigante', desde: 2, peso: 3, hp: 2.6, vel: 0.75, dano: 1.5, escala: 1.45 },
  { id: 'turbo', nome: 'Turbinado', desde: 2, peso: 3, corre: 3.2, hp: 0.9 },
  { id: 'casca', nome: 'Cascudo', desde: 3, peso: 2.5, casca: 3 },
  { id: 'cuspidor', nome: 'Cuspidor', desde: 4, peso: 2,
    // último suspiro: cospe uma magia em você
    morrer(s, i, x, z) { if (z > -34 && z < -5) { const d = Math.hypot(s.x - x, z); tiro(s, x, z, (s.x - x) / d * 9, -z / d * 9, s.ed[i] * 0.8); } } },
  { id: 'regenera', nome: 'Regenerante', desde: 4, peso: 2, hp: 1.3,
    sempre(s, i, dt) { s.ehp[i] = Math.min(s.emax[i], s.ehp[i] + s.emax[i] * 0.12 * dt); } },
  { id: 'dupla', nome: 'Duas Cabeças', desde: 5, peso: 2, hp: 1.2,
    // morreu, virou dois (os filhotes não têm mutação)
    morrer(s, i, x, z) {
      for (const l of [-0.6, 0.6]) {
        const k = inimigo(s, s.etipo[i], x + l, z - 0.4, 0, 0); if (k < 0) return;
        s.ehp[k] = s.emax[k] = s.emax[i] * 0.35; s.er[k] *= 0.75; s.eesc[k] *= 0.72; s.ev[k] += 0.8;
      }
    } },
];
export const PREMIO_MUTANTE = 2; // moedas e experiência de um mutante (o comum dá 1)
export const CHANCE_MUTANTE = (fase, caos) => Math.min(0.85, (fase - 1) * 0.1 + caos * 0.05);
export const CHANCE_DUPLA = (fase) => Math.min(0.6, Math.max(0, fase - 6) * 0.12); // duas mutações no mesmo monstro
