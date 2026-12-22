export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

// Sorteio com semente: a mesma semente gera sempre a mesma partida (usado pelo robô e pelos testes).
export const semente = (a) => () => {
  a |= 0; a = (a + 0x6d2b79f5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
