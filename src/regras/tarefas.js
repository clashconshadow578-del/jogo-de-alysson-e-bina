// O motor das tarefas de cada trecho e a conta de quem fugiu. As tarefas em si ficam em conteudo/tarefas.js
import { TAREFAS, PRIMEIRAS, TRECHOS, FUGA } from '../conteudo/tarefas.js';
import { RITMO } from '../conteudo/ritmo.js';
import { PRESSAO } from '../conteudo/pressao.js';
import { CRISTAIS } from '../conteudo/lojinha.js';
import { andamento } from './ato.js';

const esperado = (s) => RITMO.fluxo(s.fase, Math.min(1, andamento(s) + 0.03)) * PRESSAO.onda(s.perigo) * (1 + s.pacto.gente) * RITMO.duracao(s.fase) / TRECHOS;
function sortear(s) {
  if (s.fase === 1 && s.ato === 1) return PRIMEIRAS[s.trecho - 1];
  const l = Object.keys(TAREFAS).filter((id) => !s.ultTarefas.includes(id)); return l[Math.floor(s.rng() * l.length)];
}
export function novaTarefa(s, id = sortear(s)) {
  const def = TAREFAS[id], m = s.tarefa = { id, def, n: 0, meta: 1, feito: false, falhas: 0, prox: 1, t: 0 };
  def.comecar(s, m, esperado(s)); m.meta = Math.ceil(m.meta * (1 + s.pacto.tarefa)); s.ultTarefas = [id, ...s.ultTarefas].slice(0, 2); s.tranca = 0; return m;
}
export function moverTarefa(s, dt) {
  const m = s.tarefa; if (!m || m.feito) return; m.t += dt; m.def.sempre?.(s, m, dt); if (m.n >= m.meta) cumprir(s, m);
}
// quanto antes, mais cristais: sobra = parte do trecho que ainda faltava andar
function cumprir(s, m) {
  const dur = RITMO.duracao(s.fase) / TRECHOS, sobra = Math.max(0, Math.min(1, s.trecho - s.ft / dur)), premio = Math.round(CRISTAIS.tarefa * (1 + sobra) * Math.sqrt(RITMO.fluxo(s.fase, 0.5) / RITMO.fluxo(1, 0.5)));
  m.n = m.meta; m.feito = true; m.premio = premio; m.dentro = false; s.cristais += premio; s.conta.tarefas++;
  for (const o of s.objetos) if (o.t === 'selo' || o.t === 'alma') o.fora = true; for (let i = 0; i < s.n; i++) s.emissao[i] = 0;
  for (const { mod, f } of s.modTarefa) mod.tarefa(s, f);
  s.fx.tarefaFeita(m, sobra);
}
export const tarefaMatou = (s, i, x, z) => { const m = s.tarefa; if (m && !m.feito) m.def.matou?.(s, m, i, x, z); };

// passou batido: sem moeda, e o chefão fica sabendo
export function escapou(s, i) { s.fugas++; const m = s.tarefa; if (m && !m.feito) m.def.escapou?.(s, m, i); s.fx.fugiu(s.ex[i], s.fugas); }
export const alerta = (s) => FUGA.vida * Math.min(1, s.fugas / Math.max(FUGA.minimo, s.nascidos)); // quanto a mais de vida o chefão vai ter

export function baterSelo(s, p) {
  p.flash = 1; if (p.fora || --p.falta > 0) return; p.fora = true; const m = s.tarefa; if (m?.id === 'selos' && !m.feito) m.n++; s.fx.selo(p.x, p.z);
}
export function seloPassou(s) { const m = s.tarefa; if (m?.id === 'selos' && !m.feito) { m.falhas++; m.prox = Math.min(m.prox, 1); } }
export function pegarAlma(s, p) { p.fora = true; const m = s.tarefa; if (m?.id === 'almas' && !m.feito) m.n++; s.fx.almaPega(p.x); }
