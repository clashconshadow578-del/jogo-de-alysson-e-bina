// O capanga que fecha os atos 1 a 4. Ele não passa reto como os outros: desce, finca o pé no corredor, ataca, mira e investe.
// Errou a investida? Bate a cara, fica tonto (leva mais dano) e volta para o fundo, cada vez com menos paciência.
// Alguns se levantam: a barra enche de novo e ele volta maior e mais bravo. Os números ficam em CAPANGA, em conteudo/atos.js.
import { ATAQUES } from '../conteudo/chefes/ataques.js';
import { CAPANGA } from '../conteudo/atos.js';
import { RITMO } from '../conteudo/ritmo.js';
import { CAOS } from '../conteudo/rebirth.js';
import { INIMIGOS } from '../conteudo/inimigos/index.js';
import { clamp } from './util.js';
import { couro } from './couro.js';
import { limparEstados } from './estados.js';

const dele = (s, i) => (s.cap && s.cap.eid === s.eid[i] ? s.cap : null);
export const danoCapanga = (s) => Math.max(10 * RITMO.dano(s.fase) * (1 + CAOS.dano * s.caos), s.S.vida * CAPANGA.dano) * (1 + Math.max(0, (s.cap?.t || 0) - CAPANGA.paciencia) / 45);

export function comecarCapanga(s, i) {
  const l = CAPANGA.golpes[s.ato - 1], extra = CAPANGA.extras[(s.fase * 3 + s.ato) % CAPANGA.extras.length]; // cada mapa põe um golpe diferente na mão do capanga
  s.cap = { eid: s.eid[i], tipo: s.etipo[i], nome: INIMIGOS[s.etipo[i]].nome, golpes: s.fase > 1 ? [...l, extra] : l, fase: 1, furia: false, modo: 'vem', t: 0, relogio: 0, cd: 1, ataque: 0, seq: null, alvoX: 0, imune: 0, x: 0, z: 0, abre: 0, ergue: 0 };
}

// Move o capanga e devolve a velocidade dele neste instante
export function andarCapanga(s, i, dt, v) {
  const c = dele(s, i); if (!c) return v;
  const pressa = (c.furia ? CAPANGA.furia : 1) * (1 + Math.min(0.8, c.t / 110)), vai = (x, vel) => { s.ex[i] += clamp(x - s.ex[i], -vel * dt, vel * dt); };
  const calmo = c.t < CAPANGA.paciencia; c.t += dt; if (calmo && c.t >= CAPANGA.paciencia) s.fx.capangaBravo(c); c.x = s.ex[i]; c.z = s.ez[i]; s.ekx[i] = 0;
  if (c.modo === 'vem') { if (s.ez[i] >= CAPANGA.casa - 0.5) { c.modo = 'luta'; c.relogio = CAPANGA.luta; } return Math.max(v, 9); }
  if (c.modo === 'investe') return CAPANGA.investe * (c.furia ? 1.2 : 1);
  if (c.modo === 'mira') { // segue ela até travar a mira; depois disso o caminho está decidido
    c.relogio -= dt; if (c.relogio > CAPANGA.trava) { c.alvoX = s.x; vai(c.alvoX, 9); } else vai(c.alvoX, 9);
    if (c.relogio <= 0) { c.modo = 'investe'; s.fx.investida(s.ex[i], s.ez[i]); } return clamp((CAPANGA.casa - 1.5 - s.ez[i]) * 3, -5, 5); // toma impulso
  }
  c.relogio -= dt * pressa; if (Math.abs(c.alvoX - s.ex[i]) < 0.1) c.alvoX = (s.rng() * 2 - 1) * 3; vai(c.alvoX, 2);
  if (c.seq) { const q = c.seq; q.t -= dt * pressa; if (q.t <= 0 && q.n > 0) { q.t += q.cada; q.n--; q.fn(q.n); } if (q.n <= 0) c.seq = null; }
  else if (c.relogio <= 0) { if (!s.perigos.length) { c.modo = 'mira'; c.relogio = CAPANGA.mira + CAPANGA.trava; s.fx.miraCapanga(c); } }
  else if ((c.cd -= dt * pressa) <= 0) { const id = c.golpes[c.ataque++ % c.golpes.length]; c.cd = ATAQUES[id](s, c, danoCapanga(s), s.ez[i] + s.er[i]); s.fx.golpeCapanga(c, id); }
  return clamp((CAPANGA.casa - s.ez[i]) * 3, -6, 8);
}
// bateu nela ou no chão: volta para o fundo e recomeça
export function recomecar(s, i) { const c = dele(s, i); if (!c) return; c.modo = 'luta'; c.seq = null; c.relogio = CAPANGA.luta; c.cd = 0.9; }
// quanto do golpe passa: nada enquanto se levanta, mais quando está tonto
export function defenderCapanga(s, i, dano) {
  const c = dele(s, i); if (!c) return dano; if (s.t < c.imune) return 0; if (s.evolta[i] > 0) dano *= CAPANGA.tonto;
  return dano * couro(c, s.t, dano / s.emax[i], CAPANGA.couro * (c.fase > 1 ? CAPANGA.segunda : 1));
}
export const temSegunda = (s) => CAPANGA.duas(s.fase, s.ato);

// a barra acabou: se for dos que se levantam, ele se levanta. Devolve true se não morreu
export function levantar(s, i) {
  const c = dele(s, i); if (!c || c.fase > 1 || !temSegunda(s)) return false;
  c.fase = 2; c.furia = true; recomecar(s, i); c.imune = s.t + CAPANGA.levanta; c.t = Math.max(c.t, 30);
  limparEstados(s, i); s.ecasca[i] = 0; s.ehp[i] = s.emax[i] *= CAPANGA.segunda; s.er[i] *= 1.15; s.eesc[i] *= 1.18; s.evolta[i] = 0; s.ekz[i] = 0; s.ey[i] = 0; s.eflash[i] = 1;
  s.perigos.length = 0; s.fx.capangaLevanta(c); return true;
}
