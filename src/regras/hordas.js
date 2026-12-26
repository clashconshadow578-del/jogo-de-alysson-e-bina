// Nascimento e movimento dos inimigos comuns.
import { INIMIGOS, ELITE, T } from '../conteudo/inimigos/index.js';
import { PISTA, mapaDe, voltaDe, CHANCE_VISITA } from '../conteudo/fases.js';
import { RITMO } from '../conteudo/ritmo.js';
import { PRESSAO } from '../conteudo/pressao.js';
import { CAOS } from '../conteudo/rebirth.js';
import { leis } from '../conteudo/leis.js';
import { HEROINAS } from '../conteudo/heroinas.js';
import { MAX_INI, LONGE } from './memoria.js';
import { clamp } from './util.js';
import { explodir } from './dano.js';
import { trombar, errar, recuar, baterVida } from './trombada.js';
import { andarCapanga } from './capanga.js';
import { golpe } from './arma.js';
import { limparEstados } from './estados.js';
import { andamento, atoDe, vidaComum, genteAgora } from './ato.js';
import { sortearMutacoes, mutar, cadaMutacao } from './mutar.js';
import { escapou } from './tarefas.js';

// mut = mutações dele; sem dizer nada, sorteia (elite já é especial e não muta)
export function inimigo(s, tipo, x, z, elite = 0, mut = elite ? 0 : sortearMutacoes(s)) {
  if (s.n >= MAX_INI) return -1;
  const i = s.n++, d = INIMIGOS[tipo], lei = leis(s.fase);
  const comum = vidaComum(s), hp = d.hp * (elite ? Math.max(RITMO.hp(s.fase, andamento(s)) * PRESSAO.hpChefe(s.perigo), comum * ELITE.minimo) : comum) * (1 + CAOS.vida * s.caos) * (1 + s.pacto.vida) * (elite ? ELITE.hp * lei.nobre : 1);
  s.ex[i] = clamp(x, -PISTA + 0.4, PISTA - 0.4); s.ez[i] = z;
  s.ehp[i] = s.emax[i] = hp;
  const porte = RITMO.porte * (elite ? ELITE.escala : 1); s.er[i] = d.r * porte; limparEstados(s, i);
  s.ev[i] = d.vel * (0.85 + s.rng() * 0.3) * (elite ? 0.6 : 1) * PRESSAO.vel(s.perigo);
  s.ed[i] = d.dano * RITMO.dano(s.fase) * (1 + CAOS.dano * s.caos) * (elite ? ELITE.dano : 1);
  s.ekz[i] = 0; s.eflash[i] = 0; s.elento[i] = 0; s.efase[i] = s.rng() * 6.28; s.ecd[i] = 1 + s.rng(); s.ey[i] = 0; s.ekx[i] = 0; s.evolta[i] = 0;
  s.etipo[i] = tipo; s.eelite[i] = elite; s.eid[i] = s.prox++;
  s.eesc[i] = porte; s.emissao[i] = 0; s.egolpe[i] = 1; mutar(s, i, mut); s.ecasca[i] += (d.casca || 0) + (lei.casca && !elite && s.rng() < lei.casca ? 1 : 0); s.ev[i] = (RITMO.corrida + s.ev[i]) * (1 + s.pacto.vel) * lei.vel - RITMO.corrida;
  return i;
}

// Quem mora no mapa desta fase. Da segunda volta em diante, de vez em quando aparece visita de outro mapa.
//   leve = só os que vêm aos montes
export function sortearTipo(s, leve = false) {
  const { bichos } = mapaDe(s.fase), ja = Object.keys(bichos).slice(0, atoDe(s).bichos); // os tipos vão chegando ato por ato
  if (voltaDe(s.fase) > 1 && s.rng() < CHANCE_VISITA) { const i = Math.floor(s.rng() * INIMIGOS.length); return INIMIGOS[i].sozinho ? 0 : i; }
  const peso = (d) => (ja.includes(d.id) && !(leve && d.horda) ? bichos[d.id] : 0);
  let tot = 0;
  for (const d of INIMIGOS) tot += peso(d);
  let k = s.rng() * tot;
  for (let i = 0; i < INIMIGOS.length; i++) if ((k -= peso(INIMIGOS[i])) < 0) return i;
  return 0;
}
// os dois mais comuns do mapa: é quem o chefão chama
export const tropa = (s) => Object.keys(mapaDe(s.fase).bichos).slice(0, 2).map((id) => T[id]);

// O rio de monstros: nasce um de cada vez, sem parar, e cada vez mais rápido. parte = 0 a 1 (menos gente enquanto passa um portão)
// Quem é pesado vale por vários: depois dele a fila espera mais.
// TETO = quantos dos que atiram cabem na tela. Contas feitas na primeira vez, porque os módulos de conteúdo se importam em roda.
let VALE = null, TETO = null;
const pesar = () => { VALE = INIMIGOS.map((d) => (d.horda ? Math.max(1, 4 / Math.max(0.5, d.horda(4))) : 1)); TETO = INIMIGOS.map((d) => (d.horda ? 3 * Math.min(12, d.horda(1e9)) : Infinity)); };
export function brotar(s, dt, parte = 1) {
  if (!VALE) pesar();
  const ritmo = genteAgora(s) * PRESSAO.onda(s.perigo) * (1 + s.pacto.gente) * parte; if (ritmo <= 0) return;
  s.proxMonstro -= dt;
  for (let q = 0; s.proxMonstro <= 0 && q < 40; q++) {
    let tipo = sortearTipo(s); if (TETO[tipo] < Infinity) { let vivos = 0; for (let i = 0; i < s.n; i++) if (s.etipo[i] === tipo) vivos++; if (vivos >= TETO[tipo]) tipo = sortearTipo(s, true); }
    // metade vem espalhada; a outra metade, num veio que serpenteia pela pista
    const veio = Math.sin(s.dist * 0.045) * (PISTA - 1.5) + Math.sin(s.dist * 0.113 + 2) * 0.9, r = s.rng, x = r() < 0.5 ? (r() * 2 - 1) * PISTA : veio + (r() + r() - 1) * 1.7;
    if (inimigo(s, tipo, x, LONGE - r() * 3) >= 0) s.nascidos++;
    s.proxMonstro += VALE[tipo] / ritmo;
  }
}

// A pista já começa povoada: quem acabou de entrar no mapa não fica olhando para um corredor vazio
export function povoar(s) {
  const n = Math.round(genteAgora(s) * PRESSAO.onda(s.perigo) * 5); for (let k = 0; k < n; k++) if (inimigo(s, sortearTipo(s, true), (s.rng() * 2 - 1) * PISTA, -RITMO.vista - 3 - s.rng() * 30) >= 0) s.nascidos++;
}

const cabecada = (s, x, z, r) => explodir(s, x, z, r.joia ? 5.6 : 2.8, s.S.vida * r.n, r.idx); // Testa de Ferro: a vida dela também bate nos outros

export function moverInimigos(s, dt, vel) {
  const { ex, ez, ehp, ev, er, ekz, etipo } = s;
  const correria = leis(s.fase).correria, larg = 0.75 + s.A.corpo * 0.4 + (HEROINAS[s.heroina].larg || 0), espinho = s.runas.casca?.joia, testa = s.runas.testada;
  for (let i = 0; i < s.n; i++) {
    if (ehp[i] <= 0) continue;
    if (s.eflash[i] > 0) s.eflash[i] = Math.max(0, s.eflash[i] - dt * 9);
    if (s.emut[i]) cadaMutacao(s, i, 'sempre', dt);
    let lento = 1 - s.T.lerdo;
    if (s.congela > 0) { s.elento[i] = Math.max(s.elento[i], 0.1); lento *= 0.1; }
    else if (s.elento[i] > 0) { s.elento[i] -= dt; lento *= 0.45; }
    s.efase[i] += dt * (4 + ev[i] * 1.6) * lento;
    if (recuar(s, i, dt)) continue; // elite que trombou: voando para trás ou tonto
    const tipo = etipo[i], d = INIMIGOS[tipo];
    let v = vel + ev[i];
    if (correria > 1 && ehp[i] < s.emax[i] * 0.5 && !s.eelite[i]) v *= correria;
    if (s.eelite[i] === 2) v = andarCapanga(s, i, dt * Math.max(0.45, lento), v); else if (d.mover) v = d.mover(s, i, dt, v, lento);
    if (ekz[i] < 0 && ez[i] < -RITMO.empurra) ekz[i] = 0;
    ez[i] += (v * lento + ekz[i]) * dt;
    ekz[i] *= Math.max(0, 1 - 7 * dt);
    // empurra os vizinhos da mesma célula para a multidão não virar um só
    const c = s.gCel[i], a = s.gIni[c], q = s.gIni[c + 1] - a;
    if (q > 1) {
      const j = s.gItem[a + ((s.eid[i] + (s.t * 60 | 0)) % q)];
      if (j !== i && ehp[j] > 0) {
        const dx = ex[i] - ex[j], dz = ez[i] - ez[j], R = (er[i] + er[j]) * 0.9, d2 = dx * dx + dz * dz;
        if (d2 < R * R) { const d = Math.sqrt(d2) || 0.01, e = (R - d) * Math.min(1, dt * 14); ex[i] += (dx / d || 0.5) * e; ez[i] += dz / d * e; }
      }
    }
    ex[i] = clamp(ex[i], -PISTA + er[i] * 0.6, PISTA - er[i] * 0.6);
    // encostou nela
    if (ez[i] > -0.7 && ez[i] < 1.2 && Math.abs(ex[i] - s.x) < larg + er[i]) {
      if (s.eelite[i]) { if (testa) cabecada(s, ex[i], ez[i], testa); if (ehp[i] <= 0) continue; trombar(s, i, tipo); if (espinho) explodir(s, s.ex[i], s.ez[i], 2.6, golpe(s, 0, 10), s.runas.casca.idx); if (s.modo === 'fim') return; continue; }
      const vida = ehp[i]; ehp[i] = 0; if (testa) cabecada(s, ex[i], ez[i], testa); s.fx.contato(ex[i], ez[i], tipo);
      if (espinho) explodir(s, ex[i], ez[i], 2.6, golpe(s, 0, 10), s.runas.casca.idx);
      baterVida(s, vida * s.egolpe[i], tipo);
      if (s.modo === 'fim') return;
    } else if (s.eelite[i]) { if (ez[i] > 1.5) errar(s, i); } // elite nunca passa batido
    else if (ez[i] > 8) { ehp[i] = 0; escapou(s, i); } // passou batido: sem moeda, e o chefão fica sabendo
  }
}
