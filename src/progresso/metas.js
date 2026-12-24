// Em que nível está cada meta. Não guarda nada no save: sai tudo dos contadores.
import { METAS, BONUS_META } from '../conteudo/metas.js';

export function nivelMeta(save, id) {
  const d = METAS[id], v = d.valor(save); let n = 0;
  while (n < 5000 && v >= d.alvo(n)) n++;
  return n;
}
export const totalMetas = (save) => Object.keys(METAS).reduce((t, id) => t + nivelMeta(save, id), 0);
export const bonusMetas = (save) => 1 + BONUS_META * totalMetas(save);

export const niveisMetas = (save) => Object.fromEntries(Object.keys(METAS).map((id) => [id, nivelMeta(save, id)]));

// Fim da partida: soma os contadores e devolve as metas batidas nela: [{ id, de, para }]
// antes = niveisMetas(save) tirado no começo da partida (moedas e itens são salvos no meio dela)
export function fecharPartida(save, s, antes = niveisMetas(save)) {
  const c = save.conta;
  save.perigo = s.perigoAto1 < 0 ? s.perigo : s.perigoAto1; // morreu antes do fim do ato 1? a próxima começa mais mansa
  save.partidas++; save.abates += s.abates; if (s.fase > save.melhorFase) { save.melhorFase = s.fase; save.melhorAto = s.ato; } else if (s.fase === save.melhorFase) save.melhorAto = Math.max(save.melhorAto, s.ato);
  for (const k of ['chefes', 'mutantes', 'evolucoes', 'baus', 'tarefas']) c[k] += s.conta[k];
  c.fusao = Math.max(c.fusao, s.conta.runas); c.minutos = Math.max(c.minutos, Math.floor(s.t / 60));
  return Object.keys(METAS).map((id) => ({ id, de: antes[id], para: nivelMeta(save, id) })).filter((m) => m.para > m.de);
}
