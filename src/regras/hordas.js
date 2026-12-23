// Nascimento e movimento dos inimigos comuns.
import { INIMIGOS, ELITE, T } from '../conteudo/inimigos/index.js';
import { PISTA, mapaDe, voltaDe, CHANCE_VISITA } from '../conteudo/fases.js';
import { RITMO } from '../conteudo/ritmo.js';
import { PRESSAO } from '../conteudo/pressao.js';
import { CAOS } from '../conteudo/rebirth.js';
import { HEROINAS } from '../conteudo/heroinas.js';
import { MAX_INI, LONGE } from './memoria.js';
import { clamp } from './util.js';
import { explodir } from './dano.js';
import { trombar, errar, recuar, baterVida } from './trombada.js';
import { golpe } from './arma.js';
import { limparEstados } from './estados.js';
import { andamento, atoDe } from './ato.js';
import { sortearMutacoes, mutar, cadaMutacao } from './mutar.js';

// mut = mutações dele; sem dizer nada, sorteia (elite já é especial e não muta)
export function inimigo(s, tipo, x, z, elite = 0, mut = elite ? 0 : sortearMutacoes(s)) {
  if (s.n >= MAX_INI) return -1;
  const i = s.n++, d = INIMIGOS[tipo];
  const hp = d.hp * RITMO.hp(s.fase, andamento(s)) * (elite ? PRESSAO.hpChefe : PRESSAO.hp)(s.perigo) * (1 + CAOS.vida * s.caos) * (elite ? ELITE.hp : 1);
  s.ex[i] = clamp(x, -PISTA + 0.4, PISTA - 0.4); s.ez[i] = z;
  s.ehp[i] = s.emax[i] = hp;
  const porte = RITMO.porte * (elite ? ELITE.escala : 1); s.er[i] = d.r * porte; limparEstados(s, i);
  s.ev[i] = d.vel * (0.85 + s.rng() * 0.3) * (elite ? 0.6 : 1) * PRESSAO.vel(s.perigo);
  s.ed[i] = d.dano * RITMO.dano(s.fase) * (1 + CAOS.dano * s.caos) * (elite ? ELITE.dano : 1);
  s.ekz[i] = 0; s.eflash[i] = 0; s.elento[i] = 0; s.efase[i] = s.rng() * 6.28; s.ecd[i] = 1 + s.rng(); s.ey[i] = 0; s.ekx[i] = 0; s.evolta[i] = 0;
  s.etipo[i] = tipo; s.eelite[i] = elite; s.eid[i] = s.prox++;
  s.eesc[i] = porte; mutar(s, i, mut); s.ecasca[i] += d.casca || 0;
  return i;
}

// Quem mora no mapa desta fase. Da segunda volta em diante, de vez em quando aparece visita de outro mapa.
export function sortearTipo(s) {
  const { bichos } = mapaDe(s.fase), ja = Object.keys(bichos).slice(0, atoDe(s).bichos); // os tipos vão chegando ato por ato
  if (voltaDe(s.fase) > 1 && s.rng() < CHANCE_VISITA) { const i = Math.floor(s.rng() * INIMIGOS.length); return INIMIGOS[i].sozinho ? 0 : i; }
  const peso = (d) => (ja.includes(d.id) ? bichos[d.id] : 0);
  let tot = 0;
  for (const d of INIMIGOS) tot += peso(d);
  let k = s.rng() * tot;
  for (let i = 0; i < INIMIGOS.length; i++) if ((k -= peso(INIMIGOS[i])) < 0) return i;
  return 0;
}
// os dois mais comuns do mapa: é quem o chefão chama
export const tropa = (s) => Object.keys(mapaDe(s.fase).bichos).slice(0, 2).map((id) => T[id]);

export function onda(s, qtd) {
  const r = s.rng, tipo = sortearTipo(s), forma = Math.floor(r() * 5);
  if (INIMIGOS[tipo].horda) qtd = INIMIGOS[tipo].horda(qtd);
  qtd = Math.max(1, Math.round(qtd));
  const cx = (r() * 2 - 1) * (PISTA - 1.4);
  for (let i = 0; i < qtd; i++) {
    let x, z;
    if (forma === 0) { x = (r() * 2 - 1) * PISTA; z = -r() * 10; }                                    // solto
    else if (forma === 1) { x = ((i % 9) / 8 * 2 - 1) * (PISTA - 0.6); z = -Math.floor(i / 9) * 1.3; } // linha
    else if (forma === 2) { x = cx + ((i % 3) - 1) * 1.05; z = -Math.floor(i / 3) * 1.15; }           // coluna
    else if (forma === 3) { const l = Math.ceil(i / 2) * (i % 2 ? 1 : -1); x = cx * 0.4 + l * 0.6; z = -Math.abs(l) * 0.9; } // cunha
    else { const a = r() * 6.28, d = Math.sqrt(r()) * (0.8 + Math.sqrt(qtd) * 0.45); x = cx + Math.cos(a) * d; z = Math.sin(a) * d - 3; } // bolo
    inimigo(s, tipo, x, LONGE + z);
  }
}

const cabecada = (s, x, z, r) => explodir(s, x, z, r.joia ? 5.6 : 2.8, s.S.vida * r.n, r.idx); // Testa de Ferro: a vida dela também bate nos outros

export function moverInimigos(s, dt, vel) {
  const { ex, ez, ehp, ev, er, ekz, etipo } = s;
  const larg = 0.75 + s.A.corpo * 0.4 + (HEROINAS[s.heroina].larg || 0), espinho = s.runas.casca?.joia, testa = s.runas.testada;
  for (let i = 0; i < s.n; i++) {
    if (ehp[i] <= 0) continue;
    if (s.eflash[i] > 0) s.eflash[i] = Math.max(0, s.eflash[i] - dt * 9);
    if (s.emut[i]) cadaMutacao(s, i, 'sempre', dt);
    let lento = 1;
    if (s.congela > 0) { s.elento[i] = Math.max(s.elento[i], 0.1); lento = 0.1; }
    else if (s.elento[i] > 0) { s.elento[i] -= dt; lento = 0.45; }
    s.efase[i] += dt * (4 + ev[i] * 1.6) * lento;
    if (recuar(s, i, dt)) continue; // elite que trombou: voando para trás ou tonto
    const tipo = etipo[i], d = INIMIGOS[tipo];
    let v = vel + ev[i];
    if (d.mover) v = d.mover(s, i, dt, v, lento);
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
      baterVida(s, vida, tipo);
      if (s.modo === 'fim') return;
    } else if (s.eelite[i]) { if (ez[i] > 1.5) errar(s, i); } // elite nunca passa batido
    else if (ez[i] > 8) ehp[i] = 0; // passou batido: sem moeda
  }
}
