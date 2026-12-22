// 1234 -> "1.234", 56789 -> "56,8K"
const SUF = ['', 'K', 'M', 'B', 'T', 'Q'];
export function num(v) {
  if (v < 10000) return Math.round(v).toLocaleString('pt-BR');
  let i = 0;
  while (v >= 1000 && i < SUF.length - 1) { v /= 1000; i++; }
  return (v >= 100 ? v.toFixed(0) : v.toFixed(1)).replace('.', ',') + SUF[i];
}
export const tempo = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
