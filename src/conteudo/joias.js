// Joias comuns: vêm nos portais pequenos e a cada nível. Somam para sempre na partida, uma em cima da outra.
//   v = quanto vale a joia que vem do nível   pct = o valor é porcentagem   peso = chance no sorteio do nível
export const JOIAS = {
  dano: { nome: 'Rubi', txt: 'dano', v: 2.4, pct: true, peso: 5, cor: '#ff5468' },
  cad: { nome: 'Topázio', txt: 'cadência', v: 1.8, pct: true, peso: 4, cor: '#ffc93c' },
  regen: { nome: 'Esmeralda', txt: 'vida por segundo', v: 0.1, peso: 1.6, cor: '#4fe08a' },
  arm: { nome: 'Safira', txt: 'armadura', v: 0.3, peso: 1.6, cor: '#58b4ff' },
  ult: { nome: 'Ametista', txt: 'carga do especial', v: 3, pct: true, peso: 1.6, cor: '#c08aff' },
};
export const valorJoia = (id, v) => `${v < 0 ? '-' : '+'}${Math.abs(+v.toFixed(1)).toLocaleString('pt-BR')}${JOIAS[id].pct ? '%' : ''}`;
