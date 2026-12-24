// Atalhos que os testes dividem.
import { ganharRuna, encaixarJoia } from '../src/regras/runas.js';

export const correr = (s) => { s.modo = 'corrida'; s.portoes = 0; s.escolha = null; s.tarefa.feito = true; return s; }; // pula os portões de runa e a tarefa do começo
export const calar = (s) => { s.cd = 1e9; return s; };                                          // a arma não atira
export const dar = (s, id, q = 1, joia = false) => { ganharRuna(s, id, q); if (joia) encaixarJoia(s, id); return s.runas[id]; };
// a vida dela bate com a dos monstros: para testar outra coisa, uma Prilili que aguenta qualquer trombada
export const forte = (save, n = 60) => { save.loja.vida = n; return save; };
// leva o chefão até o fim. Nenhuma pancada pula etapa, então são várias, esperando ele parar de rugir a cada vez. Devolve por quais etapas ele passou
export function vencerChefe(s, passo, ferir) {
  const etapas = []; for (let q = 0; q < 60 * 60 && s.modo === 'chefe'; q++) {
    const b = s.chefe; if (etapas.at(-1) !== b.etapa) etapas.push(b.etapa);
    s.vida = s.S.vida; if (!b.entrando && b.cena <= 0 && !b.vira) ferir(s, -1, 1e90, 0); if (s.modo === 'chefe') passo(s, 1 / 60);
  } return etapas;
}
export const semTela = (s) => { s.bausPend = s.reliquiasPend = 0; s.lojaPend = false; s.itensPend.length = 0; }; // ninguém escolhe nada: joga fora o que ficou esperando
