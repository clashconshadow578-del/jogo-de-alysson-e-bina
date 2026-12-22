// Decide o que aparece e quando: hordas, objetos, elite, chefão e troca de fase.
import { mapaDe, voltaDe } from '../conteudo/fases.js';
import { CHEFES } from '../conteudo/chefes/index.js';
import { T, LADRAO } from '../conteudo/inimigos/index.js';
import { RITMO } from '../conteudo/ritmo.js';
import { LONGE } from './memoria.js';
import { sortearObjeto } from './objetos.js';
import { entrarChefe } from './chefe.js';
import { inimigo, onda } from './hordas.js';

export function diretor(s, dt) {
  const dur = RITMO.duracao(s.fase);
  if (s.modo === 'corrida') {
    s.ft += dt;
    const t = s.ft / dur;
    if ((s.proxOnda -= dt) <= 0) {
      s.proxOnda = RITMO.intervalo(s.fase, t);
      onda(s, RITMO.onda(s.fase, t) * (0.7 + s.rng() * 0.6));
    }
    if ((s.proxObjeto -= dt) <= 0) { s.proxObjeto = 6.2; sortearObjeto(s); }
    if (s.eliteEm === 0 && t > 0.55) { s.eliteEm = 1; const l = mapaDe(s.fase).elite; inimigo(s, T[l[Math.floor(s.rng() * l.length)]], (s.rng() * 2 - 1) * 3, LONGE, 1); }
    if (s.ladraoEm > 0 && t > s.ladraoEm) { s.ladraoEm = 0; inimigo(s, T.ladrao, 0, LONGE, 0, 0); s.fx.ladrao(); }
    if (t >= 1) { s.modo = 'limpando'; s.pausaFase = 9; s.fx.alerta(dadosChefe(s)); }
  } else if (s.modo === 'limpando') {
    if ((s.pausaFase -= dt) <= 0 || (s.n === 0 && s.pausaFase < 7)) entrarChefe(s);
  } else if (s.modo === 'vitoria') {
    if ((s.pausaFase -= dt) <= 0) {
      s.fase++; s.ft = 0; s.modo = 'corrida'; s.proxOnda = 1; s.proxObjeto = 4; s.nObjeto = 0; s.eliteEm = 0; s.ladraoEm = s.fase >= LADRAO.desde && s.rng() < LADRAO.chance ? 0.15 + s.rng() * 0.5 : 0;
      s.fx.novaFase(s.fase);
    }
  }
}

export function dadosChefe(s) {
  return CHEFES[(s.fase - 1) % CHEFES.length];
}

// Depois da última fase a masmorra recomeça mais funda: Catacumba Mofada 2, 3, 4...
export function dadosFase(s) {
  const f = mapaDe(s.fase), volta = voltaDe(s.fase);
  return volta > 1 ? { ...f, nome: `${f.nome} ${volta}` } : f;
}
