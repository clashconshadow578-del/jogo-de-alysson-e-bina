// Em que ponto do mapa a partida está.
import { ATOS } from '../conteudo/atos.js';
import { RITMO } from '../conteudo/ritmo.js';

export const atoDe = (s) => ATOS[s.ato - 1];
// 0 = acabou de entrar no mapa   1 = na porta do chefão. É isso que vai apertando a dificuldade dentro do mapa.
export const andamento = (s) => Math.min(1, (s.ato - 1 + Math.min(1, Math.max(0, s.ft / RITMO.duracao(s.fase)))) / ATOS.length);
