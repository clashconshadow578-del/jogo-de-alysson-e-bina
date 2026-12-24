// Pontos da árvore de habilidades: ganhar, aprender, devolver. Fica para sempre, até depois do rebirth.
//   save.saber = sabedoria juntada (cada ato vencido vale o número do mapa; vencer o chefão vale o dobro)   save.talentos = { id do nó: nível }
import { NOS, RAMOS, COROA_PEDE, pontosPorRamo, coroaDe } from '../conteudo/arvore/index.js';

export const precoDoPonto = (n) => 2 + Math.floor(n / 4); // sabedoria que o ponto de número n + 1 pede: os primeiros são rápidos
export function pontosDoSaber(saber) { let n = 0; for (let falta = saber; n < 1e5 && (falta -= precoDoPonto(n)) >= 0; n++); return n; }
export function andamentoDoSaber(saber) { let n = 0, falta = saber; while (falta >= precoDoPonto(n)) falta -= precoDoPonto(n++); return { tem: falta, pede: precoDoPonto(n) }; }
export const gastos = (save) => { let q = 0; for (const id in save.talentos) q += save.talentos[id]; return q; };
export const pontosLivres = (save) => pontosDoSaber(save.saber) - gastos(save);
const tem = (save, id) => id === 'coracao' || !!save.talentos[id];

// por que não dá para aprender este nó agora ('' = dá)
export function impede(save, id) {
  const n = NOS[id]; if (!n || id === 'coracao') return 'Já é seu'; if ((save.talentos[id] || 0) >= n.max) return 'Já é seu';
  if (n.tipo === 'coroa') { const outra = coroaDe(save.talentos); if (outra) return `Só cabe uma coroa, e ela já usa ${NOS[`${outra}.coroa`].nome}`; const q = pontosPorRamo(save.talentos)[n.ramo]; if (q < COROA_PEDE) return `Pede ${COROA_PEDE} pontos no galho ${RAMOS[n.ramo].nome}. Tem ${q}`; }
  if (!n.viz.some((v) => tem(save, v))) return 'Falta caminho até aqui';
  return pontosLivres(save) < 1 ? 'Sem pontos. Vença atos para ganhar mais' : '';
}
export function aprender(save, id) { if (impede(save, id)) return false; save.talentos[id] = (save.talentos[id] || 0) + 1; return true; }

// o caminho mais curto do que ela já sabe até o nó, sem contar o que já tem. Não passa por coroa
export function caminho(save, id) {
  if (tem(save, id)) return []; const veio = { [id]: null }, fila = [id];
  for (let k = 0; k < fila.length; k++) for (const v of NOS[fila[k]].viz) { if (v in veio || (NOS[v].tipo === 'coroa' && !tem(save, v))) continue; veio[v] = fila[k]; if (tem(save, v)) { const l = []; for (let q = fila[k]; q; q = veio[q]) l.push(q); return l; } fila.push(v); }
  return null;
}
export function aprenderCaminho(save, id) { const l = caminho(save, id); let q = 0; if (l) for (const v of l) { if (!aprender(save, v)) break; q++; } return q; }

// devolve um ponto, se nada ficar pendurado sem ligação com o coração (e se a coroa não perder o que ela pede)
export function podeDevolver(save, id) {
  const n = save.talentos[id]; if (!n) return false; if (n > 1) return true;
  const resta = { ...save.talentos }; delete resta[id]; const viu = new Set(['coracao']), fila = ['coracao']; for (const a of fila) for (const v of NOS[a].viz) if (resta[v] && !viu.has(v)) { viu.add(v); fila.push(v); }
  if (viu.size - 1 !== Object.keys(resta).length) return false; const c = coroaDe(resta); return !c || pontosPorRamo(resta)[c] - 1 >= COROA_PEDE;
}
export function devolver(save, id) { if (!podeDevolver(save, id)) return false; if (--save.talentos[id] <= 0) delete save.talentos[id]; return true; }
export const redistribuir = (save) => { save.talentos = {}; };

export function limparArvore(save) {
  if (!Number.isFinite(save.saber) || save.saber < 0) save.saber = 0; save.saber = Math.floor(save.saber);
  const antes = save.talentos; save.talentos = {}; if (!antes || typeof antes !== 'object' || Array.isArray(antes)) return;
  const quer = Object.keys(antes).filter((id) => Object.hasOwn(NOS, id) && Number.isFinite(antes[id]) && antes[id] >= 1); // aprende de novo, na ordem que der: save mexido ou árvore podada não deixa nó solto
  for (let mudou = true; mudou;) { mudou = false; for (const id of quer) while ((save.talentos[id] || 0) < Math.min(NOS[id].max, Math.floor(antes[id])) && aprender(save, id)) mudou = true; }
}
