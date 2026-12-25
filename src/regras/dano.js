// Quem machuca quem: acertos, mortes, explosões, moedas e experiência.
import { atoDe } from './ato.js';
import { PRESSAO } from '../conteudo/pressao.js';
import { respiro } from './pressao.js';
import { CAPANGA } from '../conteudo/atos.js';
import { INIMIGOS, ELITE } from '../conteudo/inimigos/index.js';
import { RITMO } from '../conteudo/ritmo.js';
import { leis } from '../conteudo/leis.js';
import { defender, perderVida, falar } from './chefe.js';
import { levantar, defenderCapanga } from './capanga.js';
import { curar } from './atributos.js';
import { baterObjeto } from './objetos.js';
import { cadaMutacao, premioMutante } from './mutar.js';
import { talvezMimo } from './mimos.js';
import { PREMIO_MUTANTE } from '../conteudo/mutacoes.js';
import { SEC, espalhar } from './estados.js';
import { danoTiro } from './arma.js';
import { joiaDoNivel } from './joias.js';
import { cristal } from './lojinha.js';
import { tarefaMatou } from './tarefas.js';
import { sortearMontaria } from './armas.js';

export const CHEFE = -1; // índice especial usado no lugar do número do inimigo

// w = de onde veio o dano: 0 é o tiro da arma, 1 em diante é o número da runa; somado a SEC, é efeito e não dispara outro
export function ferir(s, i, dano, w, crit = true) {
  const chefe = i === CHEFE;
  if (chefe ? !s.chefe || s.chefe.hp <= 0 || s.chefe.entrando : s.ehp[i] <= 0) return;
  const d = chefe ? null : INIMIGOS[s.etipo[i]];
  if (!chefe && s.ez[i] < -RITMO.vista) return; // ainda está na neblina: ninguém vê, ninguém acerta
  if (d?.passa?.(s, i)) return; // transparente: nada acerta
  if (!chefe && s.ecasca[i]) { s.ecasca[i]--; s.eflash[i] = 1; s.fx.casca(s.ex[i], s.ez[i], s.ecasca[i]); return; }
  let c = 0;
  if (crit) {
    const ch = s.S.crit;
    c = Math.floor(ch) + (s.rng() < ch - Math.floor(ch) ? 1 : 0); // passou de 100%? crítico duplo
    if (c) dano *= 1 + s.S.critD * c;
  }
  const el = s.vale[w & 127]; dano *= el; // o elemento contra este mapa, e o que a masmorra já decorou (ver atributos.js)
  const T = s.T; dano *= (w & 127 ? 1 + T.magia : 1 + T.tiro) * (chefe || s.eelite[i] ? 1 + T.grande : 1 + T.miudo); // a árvore de habilidades
  if (s.reliquias.algoz && (chefe || s.eelite[i])) dano *= 1.45;
  if (s.dons.grandao && (chefe || s.eelite[i])) dano *= 1 + s.dons.grandao.v / 100; if (s.dons.cara && (chefe ? s.chefe.z + s.chefe.r : s.ez[i]) > -8) dano *= 1 + s.dons.cara.v / 100;
  if (!chefe && w < SEC) for (const { mod, f } of s.modAcertar) dano = mod.acertar(s, i, dano, w, f);
  if (d?.defender) dano = d.defender(s, i, dano, w);
  if (chefe && !(dano = defender(s, dano))) return; if (!chefe && s.eelite[i] === 2 && !(dano = defenderCapanga(s, i, dano))) return;
  const hp = chefe ? s.chefe.hp : s.ehp[i], real = Math.min(hp, dano);
  s.danoTotal += real; s.dpsAc += real;
  s.danos[w & 127] += real;
  if (s.A.eco && w < SEC) { const q = chefe ? s.eeco.length - 1 : i; s.eeco[q] += real * s.A.eco; if (s.eecoT[q] <= 0) s.eecoT[q] = s.A.ecoT; }
  if (chefe) {
    const b = s.chefe;
    s.fx.acerto(b.x + (s.rng() - 0.5) * b.r * 1.6, 3.5 + s.rng() * 4, b.z + b.r * 0.6, dano, c, w, el);
    perderVida(s, dano);
    return;
  }
  s.ehp[i] -= dano; s.eflash[i] = 1;
  if (s.reliquias.geladeira && s.rng() < 0.1) { if (s.elento[i] <= 0) s.fx.reliquia('geladeira', s.ex[i], s.ez[i]); s.elento[i] = 2; }
  s.fx.acerto(s.ex[i], 1.2 * s.eesc[i], s.ez[i], dano, c, w, el);
  if (s.ehp[i] <= 0) matar(s, i);
}

export function matar(s, i) {
  if (s.eelite[i] === 2 && levantar(s, i)) return;
  const x = s.ex[i], z = s.ez[i], tipo = s.etipo[i], elite = s.eelite[i], mut = s.emut[i];
  const d = INIMIGOS[tipo];
  s.abates++; s.mortos[d.id] = (s.mortos[d.id] || 0) + 1;
  const porco = !elite && !d.moedas && s.reliquias.porquinho && s.rng() < 0.08; if (porco) s.fx.reliquia('porquinho', x, z);
  cristal(s, elite === 2 ? 'capanga' : elite ? 'elite' : mut ? 'mutante' : 'monstro'); if (s.epraga[i] > 0) espalhar(s, i);
  moeda(s, x, z, elite ? ELITE.moedas : d.moedas || (porco ? 5 : mut ? premioMutante(mut) : 1));
  ganharXp(s, elite ? ELITE.xp : (d.xp || 1) * (mut ? PREMIO_MUTANTE : 1));
  if (s.ultAtivo <= 0) s.ult = Math.min(1, s.ult + (0.022 / (1 + s.fase * 0.25)) * (1 + s.S.ult) * (elite ? 6 : 1));
  if (s.reliquias.vampiro && s.rng() < 0.04) { curar(s, s.S.vida * 0.01); s.fx.reliquia('vampiro', x, z); }
  s.ultMorte = s.t;
  s.fx.morte(tipo, x, z, elite, s.eesc[i]);
  if (mut) cadaMutacao(s, i, 'morrer', x, z);
  s.venenoSolto = s.eveneno[i]; for (const { mod, f } of s.modMatar) mod.matar(s, x, z, f, i); tarefaMatou(s, i, x, z);
  for (const r of s.rMatar) r.def.matar(s, x, z, r);
  if (mut) s.conta.mutantes++; sortearMontaria(s, x, z);
  if (elite === 2) { if (atoDe(s).bau) s.bausPend++; else for (let k = 0; k < 6; k++) moeda(s, x + (s.rng() - 0.5) * 3, z + (s.rng() - 0.5) * 2, CAPANGA.moedas * s.fase / 6); } else if (elite) s.reliquiasPend++; else talvezMimo(s, x, z);
  if (d.morrer) d.morrer(s, x, z, s.emax[i], s.ed[i], s.eesc[i], i);
  else if (s.reliquias.polvora && s.rng() < 0.25) s.bombas.push({ x, z, r: 1.9, d: Math.min(s.emax[i] * 0.8, 2.5 * danoTiro(s)), t: 0.06, w: 254 });
}

// Estouro em multidão: os 8 primeiros levam tudo, e daí em diante o dano se divide. Sem isso, quanto mais gente viesse, mais fácil ficava
export const CHEIO = 8, reparte = (k) => (k < CHEIO ? 1 : CHEIO / (k + 1));
export function explodir(s, x, z, r, dano, w) {
  s.fx.explosao(x, z, r); let k = 0;
  for (let i = 0, n = s.n; i < n; i++) {
    if (s.ehp[i] <= 0) continue;
    const dx = s.ex[i] - x, dz = s.ez[i] - z, R = r + s.er[i];
    if (dx * dx + dz * dz < R * R) { if (s.ekz[i] > -4) s.ekz[i] -= 3; ferir(s, i, dano * reparte(k++), w); }
  }
  const b = s.chefe;
  if (b) { const dx = b.x - x, dz = b.z - z, R = r + b.r; if (dx * dx + dz * dz < R * R) ferir(s, CHEFE, dano, w); }
  for (const p of s.objetos) if (p.hp > 0 && Math.abs(p.z - z) < r && Math.abs(p.x - x) < r + p.w) baterObjeto(s, p, dano);
}

// Armadura corta uma parte de todo golpe: 5 pontos seguram 20%, 20 pontos seguram metade, e nunca chega a segurar tudo.
export const defesa = (s) => 20 / (20 + s.S.arm * leis(s.fase).armadura);
// Devolve quanta vida ela perdeu de verdade
export function apanhar(s, d) {
  if (s.modo === 'fim' || s.modo === 'vitoria') return 0;
  if (s.reliquias.escudo && s.escudoCd <= 0) { s.escudoCd = 8; s.fx.bloqueio(); return 0; }
  if (s.reliquias.colete) d *= 0.8;
  for (const { mod, f } of s.modApanhar) if ((d = mod.apanhar(s, d, f)) <= 0) return 0;
  d = Math.max(1, d * defesa(s));
  s.vida -= d; s.recebido += d; respiro(s, d);
  s.fx.dor(d, d / s.S.vida);
  for (const r of s.rApanhar) r.def.apanhar(s, d, r);
  if (s.vida <= 0) {
    if (s.reliquias.fenix && !s.fenixUsada) {
      s.fenixUsada = true; s.vida = s.S.vida * 0.5; s.tn = 0;
      explodir(s, s.x, -4, 12, 20 * danoTiro(s), 254); s.fx.fenix();
    } else { s.vida = 0; s.modo = 'fim'; if (s.chefe) falar(s, 'mata'); s.fx.fim(); }
  }
  return d;
}

export function moeda(s, x, z, n) {
  const v = n * RITMO.moeda(s.fase) * s.S.ouro * PRESSAO.moedas(s.perigo) * (s.multOuro > 0 ? 2 : 1) + s.fracao, q = Math.floor(v);
  s.fracao = v - q;
  s.moedas += q;
  s.fx.moeda(x, z, q);
}

export function ganharXp(s, n) {
  s.xp += n * s.S.xp;
  while (s.xp >= s.xpPrec) {
    s.xp -= s.xpPrec; s.nivel++; joiaDoNivel(s);
    s.xpPrec = RITMO.xp(s.nivel);
    s.fx.nivel(s.nivel);
  }
}
