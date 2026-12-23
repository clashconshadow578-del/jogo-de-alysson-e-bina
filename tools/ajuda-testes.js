// Atalhos que os testes dividem.
import { ganharRuna, encaixarJoia } from '../src/regras/runas.js';

export const correr = (s) => { s.modo = 'corrida'; s.portoes = 0; s.escolha = null; return s; }; // pula os portões de runa do começo
export const calar = (s) => { s.cd = 1e9; return s; };                                          // a arma não atira
export const dar = (s, id, q = 1, joia = false) => { ganharRuna(s, id, q); if (joia) encaixarJoia(s, id); return s.runas[id]; };
export const semTela = (s) => { s.bausPend = s.reliquiasPend = 0; s.lojaPend = false; s.itensPend.length = 0; }; // ninguém escolhe nada: joga fora o que ficou esperando
