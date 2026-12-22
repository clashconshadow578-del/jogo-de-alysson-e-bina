// 1234 -> "1.234", 56789 -> "56,8K"
const SUF = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc'];
export function num(v) {
  if (v < 10000) return Math.round(v).toLocaleString('pt-BR');
  if (v >= 1000 ** SUF.length) { const e = Math.floor(Math.log10(v)); return `${(v / 10 ** e).toFixed(1).replace('.', ',')}e${e}`; } // progresso sem fim, número sem fim
  let i = 0;
  while (v >= 1000 && i < SUF.length - 1) { v /= 1000; i++; }
  return (v >= 100 ? v.toFixed(0) : v.toFixed(1)).replace('.', ',') + SUF[i];
}
export const tempo = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
