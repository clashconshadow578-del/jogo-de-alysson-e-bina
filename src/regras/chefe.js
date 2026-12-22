// Vida do chefão: entrada, movimento, fúria e morte. Os golpes ficam em conteudo/chefes/ataques.js.
import { CHEFES } from '../conteudo/chefes/index.js';
import { ATAQUES } from '../conteudo/chefes/ataques.js';
import { PISTA } from '../conteudo/fases.js';
import { RITMO } from '../conteudo/ritmo.js';
import { CAOS } from '../conteudo/rebirth.js';
import { LONGE } from './memoria.js';
import { clamp } from './util.js';
import { apanhar, ganharXp, matar, moeda } from './dano.js';
import { curar } from './atributos.js';
import { dadosChefe } from './diretor.js';
import { sortearItem } from './itens.js';

export function entrarChefe(s) {
  const d = dadosChefe(s);
  const hp = d.hp * (s.fase > 5 ? CHEFES[4].hp / d.hp : 1) * RITMO.hpChefe(s.fase) * (1 + CAOS.vida * s.caos);
  s.modo = 'chefe';
  s.chefe = { d, x: 0, z: LONGE, r: d.r, hp, max: hp, flash: 0, entrando: true, t: 0, cd: 1.6, ataque: 0, alvoX: 0, furia: false, seq: null, anim: 0 };
  s.fx.chefe(d);
}

export function matarChefe(s) {
  const b = s.chefe;
  b.hp = 0; s.chefe = null; s.tn = 0; s.perigos.length = 0;
  s.modo = 'vitoria'; s.pausaFase = 3;
  for (let i = 0; i < s.n; i++) if (s.ehp[i] > 0) { s.ehp[i] = 0; matar(s, i); }
  const premio = 20 + s.fase * 15;
  for (let k = 0; k < 10; k++) moeda(s, b.x + (s.rng() - 0.5) * 5, b.z + (s.rng() - 0.5) * 5, premio / 10);
  ganharXp(s, 6 + s.fase * 5);
  curar(s, s.S.vida * 0.35);
  s.reliquiasPend++; s.reliquiasChefe++;
  s.itensPend.push(sortearItem(s, b.d.id));
  s.save.chefeNaVida = Math.max(s.save.chefeNaVida, s.fase);
  if (s.fase === 5) s.venceu = true;
  s.fx.chefeMorto(b, s.fase);
}

export function moverChefe(s, dt) {
  const b = s.chefe;
  b.anim += dt; if (b.flash > 0) b.flash = Math.max(0, b.flash - dt * 9);
  if (b.entrando) { b.z += 26 * dt; if (b.z >= -21) { b.z = -21; b.entrando = false; s.fx.chefeChegou(); } return; }
  b.t += dt;
  if (!b.furia && b.hp < b.max * 0.5) { b.furia = true; b.cd = 1.2; s.fx.furia(b.d); }
  if (Math.abs(b.alvoX - b.x) < 0.1) b.alvoX = (s.rng() * 2 - 1) * (PISTA - 2);
  b.x += clamp(b.alvoX - b.x, -1.7 * dt, 1.7 * dt);
  const dano = 13 * RITMO.dano(s.fase) * (1 + CAOS.dano * s.caos);
  const ritmo = (b.furia ? 1.35 : 1) * (1 + Math.max(0, b.t - 60) / 60);
  if (b.seq) {
    const s = b.seq; s.t -= dt * ritmo;
    if (s.t <= 0 && s.n > 0) { s.t += s.cada; s.n--; s.fn(s.n); }
    if (s.n <= 0) b.seq = null;
  }
  if ((b.cd -= dt * ritmo) <= 0 && !b.seq) {
    const l = b.d.ataques, id = b.furia && b.ataque % 3 === 2 ? b.d.furia : l[b.ataque % l.length];
    b.ataque++;
    b.cd = ATAQUES[id](s, b, dano, b.z + b.r);
    s.fx.ataqueChefe(id);
  }
  // perigos no chão: avisam primeiro, machucam depois
  for (let i = s.perigos.length - 1; i >= 0; i--) {
    const p = s.perigos[i];
    p.t -= dt;
    if (p.t <= 0) {
      s.perigos.splice(i, 1);
      s.fx.perigo(p);
      const dx = Math.abs(s.x - p.x);
      if (dx < p.w + 0.35) { apanhar(s, p.d); if (s.modo === 'fim') return; if (s.soldados > 0) { const q = Math.min(s.soldados, 2); s.soldados -= q; s.fx.soldado(-q); } }
    }
  }
}
