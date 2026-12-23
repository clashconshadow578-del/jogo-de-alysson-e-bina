// Runas secretas: cada uma se esconde atrás de uma condição. Quando ela acontece, cai um embrulho no caminho.
// Pegou uma vez, a runa passa a sair nos portões para sempre.
//   dica = o que aparece na aba Segredos antes de descobrir   ok(s) = já aconteceu?
//   s.mortos.<monstro> = quantos caíram nesta partida
export const SEGREDOS = {
  chinelo: { dica: 'As gaivotas da praia roubaram um chinelo. Derrube 40 numa partida só.', ok: (s) => s.mortos.gaivota >= 40 },
  grito: { dica: 'Na Caverna dos Cogumelos dá para ouvir uns cochichos. Fique paradinha por 12 segundos e escute.', ok: (s) => s.cs.escutou >= 12 },
  arcoiris: { dica: 'Depois da tempestade ele aparece: vença a Mãe Trovoada sem tomar nenhum golpe.', ok: (s) => s.cs.perfeitos.includes('trovoada') },
  buraco: { dica: 'Tem coisa presa dentro dos ídolos dourados. Quebre 8 na mesma partida.', ok: (s) => s.cs.idolos >= 8 },
};
