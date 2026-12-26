// Em que ponto do mapa a partida está.
import { ATOS } from '../conteudo/atos.js';
import { RITMO } from '../conteudo/ritmo.js';
import { PRESSAO } from '../conteudo/pressao.js';

export const atoDe = (s) => ATOS[s.ato - 1];
// 0 = acabou de entrar no mapa   1 = na porta do chefão. É isso que vai apertando a dificuldade dentro do mapa.
export const andamento = (s) => Math.min(1, (s.ato - 1 + Math.min(1, Math.max(0, s.ft / RITMO.duracao(s.fase)))) / ATOS.length);
// quantas vezes a vida de um monstro comum está multiplicada agora. O perigo sobe e desce, mas a vida nunca volta: s.vidaPiso é o mínimo deste trecho (ver subirVida em pressao.js)
export const vidaComum = (s) => Math.max(s.vidaPiso || 0, RITMO.hp(s.fase, andamento(s)) * PRESSAO.hp(s.perigo));
// monstros por segundo neste ponto, antes do perigo e dos pactos. mais = olha um pouco à frente
export const genteAgora = (s, mais = 0) => RITMO.fluxo(s.fase, Math.min(1, andamento(s) + mais)) + RITMO.veterana * s.veterana;
