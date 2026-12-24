// Efeitos dos monstros: qualquer um pode nascer com um, com chance baixa que sobe devagar conforme a partida (e o caos) avança.
// Para criar outra: coloque no FIM da lista e desenhe a peça em src/visual/modelos/mutacoes.js.
//   desde = fase em que começa   peso = chance de sair   hp/vel/dano/escala = multiplicam
//   passo = quantas vezes mais rápido ele desce   golpe = quantas vezes a vida dele ele tira de você   selo = o que aparece escrito em cima dele     casca = quantos acertos ela segura
//   morrer/sempre = comportamento especial
import { tiro } from '../regras/tiros.js';
import { inimigo } from '../regras/hordas.js';

export const MUTACOES = [
  { id: 'gigante', nome: 'Parrudo', desde: 1, peso: 3, hp: 2, escala: 1.4, selo: 'VIDA ×2', cor: '#ff8a7a' },
  { id: 'turbo', nome: 'Veloz', desde: 1, peso: 3, passo: 2, selo: 'VELOZ ×2', cor: '#ffe14a' },
  { id: 'casca', nome: 'Cascudo', desde: 2, peso: 2, casca: 3, selo: 'CASCUDO', cor: '#9fd8ff' },
  { id: 'cuspidor', nome: 'Cuspidor', desde: 3, peso: 1.5, selo: 'CUSPIDOR', cor: '#d89aff',
    // último suspiro: cospe uma magia em você
    morrer(s, i, x, z) { if (z > -34 && z < -5) { const d = Math.hypot(s.x - x, z); tiro(s, x, z, (s.x - x) / d * 9, -z / d * 9, s.ed[i] * 0.8); } } },
  { id: 'regenera', nome: 'Regenerante', desde: 3, peso: 1.5, hp: 1.3, selo: 'SE CURA', cor: '#8aff7a',
    sempre(s, i, dt) { s.ehp[i] = Math.min(s.emax[i], s.ehp[i] + s.emax[i] * 0.12 * dt); } },
  { id: 'dupla', nome: 'Duas Cabeças', desde: 4, peso: 1.5, hp: 1.2, selo: 'VIRA DOIS', cor: '#ffd0b0',
    // morreu, virou dois (os filhotes não têm mutação)
    morrer(s, i, x, z) {
      for (const l of [-0.6, 0.6]) {
        const k = inimigo(s, s.etipo[i], x + l, z - 0.4, 0, 0); if (k < 0) return;
        s.ehp[k] = s.emax[k] = s.emax[i] * 0.35; s.er[k] *= 0.75; s.eesc[k] *= 0.72; s.ev[k] += 0.8;
      }
    } },
  { id: 'brabo', nome: 'Brabo', desde: 1, peso: 3, dano: 2, golpe: 2, selo: 'DANO ×2', cor: '#ff4a4a' },
  { id: 'dourado', nome: 'Dourado', desde: 1, peso: 1, hp: 1.5, passo: 1.3, moedas: 8, selo: 'OURO', cor: '#ffd23c' },
  { id: 'berrante', nome: 'Berrante', desde: 2, peso: 1.2, hp: 1.4, selo: 'APRESSA TODOS', cor: '#ff9a3c',
    // enquanto ele berra, quem está perto desce bem mais rápido
    sempre(s, i, dt) { for (let k = 0; k < s.n; k++) if (k !== i && s.ehp[k] > 0 && s.evolta[k] <= 0 && Math.abs(s.ez[k] - s.ez[i]) < 4 && Math.abs(s.ex[k] - s.ex[i]) < 3) s.ez[k] += 2.4 * dt; } },
];
export const PREMIO_MUTANTE = 2; // moedas e experiência de um mutante (o comum dá 1)
export const CHANCE_MUTANTE = (fase, caos, extra = 0) => Math.min(0.38, Math.min(0.35, 0.035 + (fase - 1) * 0.013 + caos * 0.02) + extra); // fase pode vir quebrada: 1,5 = no meio do primeiro mapa
export const CHANCE_DUPLA = (fase) => Math.min(0.5, Math.max(0, fase - 5) * 0.08); // duas mutações no mesmo monstro
