// COURO GROSSO: chefão e capanga não derretem. Até um certo ritmo o dano entra inteiro; quem bate muito mais rápido que isso perde parte da força.
// Bater mais forte sempre ajuda, só que cada vez menos: com 10 vezes o ritmo a luta dura a metade, com 100 vezes, um terço.
//   leva = parte da vida que ele tomou no último segundo   segundos = quanto dura, no mínimo, a barra inteira sem o couro perder
export const COURO = { sobra: 0.5 };
export function couro(quem, t, parte, segundos) {
  const antes = quem.leva || 0, passou = Math.max(0, t - (quem.levaEm ?? t)); quem.levaEm = t;
  const leva = quem.leva = antes * Math.exp(-passou) + parte, cabe = 1 / segundos;
  return leva <= cabe ? 1 : cabe * (1 + COURO.sobra * Math.log(leva / cabe)) / leva;
}
