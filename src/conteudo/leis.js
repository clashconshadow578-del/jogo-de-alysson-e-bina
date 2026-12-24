// Leis da masmorra: cada mapa novo acrescenta uma regra contra você, e nenhuma vai embora. Depois da última elas voltam a se repetir, somando.
// Quem usa cada número: hordas.js (vel, casca, nobre, correria), mutar.js (mutante), dano.js (armadura, memoria), tiros.js (pontaria), atributos.js (cura).
export const LEIS = [
  { id: 'pressa', nome: 'Lei da Pressa', desc: 'Todo monstro desce 6% mais rápido' },
  { id: 'mutante', nome: 'Lei da Bizarrice', desc: 'Mais 2,5% de chance de monstro com efeito' },
  { id: 'casca', nome: 'Lei da Couraça', desc: '15% nascem com uma casca que segura o primeiro acerto' },
  { id: 'ferrugem', nome: 'Lei da Ferrugem', desc: 'Sua armadura vale 15% menos' },
  { id: 'memoria', nome: 'Lei da Memória', desc: 'O que mais bateu no mapa passado bate 25% menos neste' },
  { id: 'desespero', nome: 'Lei do Desespero', desc: 'Monstro com menos da metade da vida corre 40% mais' },
  { id: 'nobreza', nome: 'Lei da Nobreza', desc: 'Elites, capangas e chefões têm 30% mais vida' },
  { id: 'pontaria', nome: 'Lei da Pontaria', desc: 'Magias e flechas vêm 15% mais rápidas e 25% mais fortes' },
  { id: 'jejum', nome: 'Lei do Jejum', desc: 'Toda cura vale 20% menos' },
];
export const leiDoMapa = (f) => (f < 2 ? null : LEIS[(f - 2) % LEIS.length]); // a que entra neste mapa
export const vezes = (f, id) => { const k = LEIS.findIndex((l) => l.id === id); return f - 2 < k ? 0 : Math.floor((f - 2 - k) / LEIS.length) + 1; };

const FEITO = []; // uma conta por mapa, guardada
export const leis = (f) => (FEITO[f] ||= (() => {
  const n = Object.fromEntries(LEIS.map((l) => [l.id, vezes(f, l.id)]));
  return { vel: Math.min(2, 1 + 0.06 * n.pressa), mutante: 0.025 * n.mutante, casca: Math.min(0.75, 0.15 * n.casca), armadura: 0.85 ** n.ferrugem, memoria: Math.max(0.2, 0.75 ** n.memoria),
    correria: Math.min(2.5, 1 + 0.4 * n.desespero), nobre: 1.3 ** n.nobreza, tiroVel: Math.min(2, 1 + 0.15 * n.pontaria), tiroDano: 1.25 ** n.pontaria, cura: Math.max(0.2, 0.8 ** n.jejum) };
})());
