// Balas do grupo: criar, mover e acertar.
import { PISTA } from '../conteudo/fases.js';
import { INIMIGOS } from '../conteudo/inimigos/index.js';
import { MAX_BALA, LONGE } from './memoria.js';
import { CHEFE } from './dano.js';
import { baterObjeto, carregarPortal } from './objetos.js';
import { explodir, ferir } from './dano.js';
import { maisPerto, perto } from './grade.js';

export const B = { bala: 0, chumbo: 1, foguete: 2, drone: 3, bumerangue: 4, soldado: 5, osso: 6 };

export function bala(s, k, x, z, vx, vz, dano, raio, perf, vida, w) {
  if (s.bn >= MAX_BALA) return;
  const i = s.bn++;
  s.bk[i] = k; s.bx[i] = x; s.bz[i] = z; s.bvx[i] = vx; s.bvz[i] = vz; s.bd[i] = dano;
  s.br[i] = raio; s.bp[i] = perf; s.bl[i] = vida; s.bw[i] = w; s.bu[i] = 0; s.bprop[i] = 0; s.bt[i] = 0;
}

export function moverBalas(s, dt) {
  const { bx, bz, bvx, bvz, bk, bl, bp, bu } = s;
  for (let b = 0; b < s.bn; b++) {
    const k = bk[b];
    bl[b] -= dt;
    if (k === B.drone) {
      s.bt[b] -= dt;
      if (s.bt[b] <= 0) { // procura alvo a cada 0,12s, não a cada quadro
        s.bt[b] = 0.12;
        const a = maisPerto(s, bx[b], bz[b], 22);
        if (a !== -2) {
          const ax = a === CHEFE ? s.chefe.x : s.ex[a], az = a === CHEFE ? s.chefe.z : s.ez[a];
          const dx = ax - bx[b], dz = az - bz[b], d = Math.hypot(dx, dz) || 1;
          bvx[b] = bvx[b] * 0.25 + dx / d * 24 * 0.75; bvz[b] = bvz[b] * 0.25 + dz / d * 24 * 0.75;
        }
      }
    } else if (k === B.bumerangue) {
      bvz[b] += 20 * dt; bvx[b] += (s.x - bx[b]) * dt * 1.6;
      if (bvz[b] > 0 && s.bt[b] === 0) { s.bt[b] = 1; bu[b] = 0; }
    } else if (k === B.foguete) bvz[b] -= 14 * dt;
    bx[b] += bvx[b] * dt; bz[b] += bvz[b] * dt;
    if (bl[b] <= 0 || bz[b] < LONGE - 2 || bz[b] > 6 || Math.abs(bx[b]) > PISTA + 1.5) { bl[b] = 0; continue; }

    const raio = k === B.foguete ? 0.4 : s.br[b], x = bx[b], z = bz[b];
    perto(s, x, z, raio, (i) => {
      if (bu[b] === s.eid[i]) return false;
      bu[b] = s.eid[i];
      return bateu(s, b, i);
    });
    if (bl[b] <= 0) continue;
    const c = s.chefe;
    if (c && !c.entrando && bu[b] !== 1e9) {
      const dx = c.x - x, dz = c.z - z, R = c.r + raio;
      if (dx * dx + dz * dz < R * R) { bu[b] = 1e9; bateu(s, b, CHEFE); if (bl[b] <= 0) continue; }
    }
    for (const p of s.objetos) {
      if (s.bprop[b] === p.id || Math.abs(p.z - z) > 0.7 || Math.abs(p.x - x) > p.w + raio) continue;
      if (p.t === 'portal') { s.bprop[b] = p.id; carregarPortal(s, p, s.bd[b]); }
      else if (p.hp > 0) {
        s.bprop[b] = p.id;
        if (k === B.foguete) { bl[b] = 0; estourar(s, b); } // a explosão já machuca o objeto
        else { baterObjeto(s, p, s.bd[b]); if (k !== B.bumerangue && --bp[b] < 0) bl[b] = 0; }
        if (bl[b] <= 0) break;
      }
    }
  }
}

function estourar(s, b) {
  const x = s.bx[b], z = s.bz[b], r = s.br[b], w = s.bw[b];
  if (s.armas[w]?.evo) for (let q = 0; q < 4 && s.bombas.length < 60; q++) s.bombas.push({ x: x + (q % 2 ? 1 : -1) * r * 0.9, z: z + (q > 1 ? 1 : -1) * r * 0.9, r: r * 0.75, d: s.bd[b] * 0.5, t: 0.1 + q * 0.07, w });
  explodir(s, x, z, r, s.bd[b], w);
}

export function bateu(s, b, i) {
  if (s.bk[b] === B.foguete) { s.bl[b] = 0; estourar(s, b); return true; }
  if (i !== CHEFE) s.ekz[i] -= INIMIGOS[s.etipo[i]].pesado || s.eelite[i] ? 0.15 : 0.9;
  ferir(s, i, s.bd[b], s.bw[b]);
  if (--s.bp[b] < 0) { s.bl[b] = 0; return true; }
  return false;
}
