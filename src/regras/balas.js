// Balas do grupo: criar, mover e acertar.
import { PISTA } from '../conteudo/fases.js';
import { INIMIGOS } from '../conteudo/inimigos/index.js';
import { MAX_BALA } from './memoria.js';
import { RITMO } from '../conteudo/ritmo.js';
import { CHEFE } from './dano.js';
import { baterObjeto, carregarPortal } from './objetos.js';
import { baterSelo } from './tarefas.js';
import { explodir, ferir } from './dano.js';
import { maisPerto, perto } from './grade.js';
import { runaPorNumero } from '../conteudo/runas/index.js';
import { golpe } from './arma.js';

export const B = { bala: 0, chumbo: 1, foguete: 2, drone: 3, bumerangue: 4, coco: 5, osso: 6, bolha: 7, galinha: 8, pintinho: 9, chinelo: 10,
  aranhinha: 11, alma: 12, pena: 13, fogo: 14, peixinho: 15, pedregulho: 16, lasca: 17, balao: 18,
  golpe: 19, golpeCaca: 20, magica: 21 }; // 19 e 20: skill da arma ou da personagem; 21: tiro da arma que vira sozinho // de 11 a 17: efeitos de itens
const CACA = { [B.drone]: 24, [B.galinha]: 12, [B.pintinho]: 13, [B.chinelo]: 25, [B.aranhinha]: 11, [B.alma]: 15, [B.lasca]: 20, [B.golpeCaca]: 15, [B.magica]: 24 }; // quem persegue, e a velocidade
const EXPLODE = { [B.foguete]: 1, [B.galinha]: 1, [B.pintinho]: 1, [B.fogo]: 1 };

export function bala(s, k, x, z, vx, vz, dano, raio, perf, vida, w) {
  if (s.bn >= MAX_BALA) return;
  const i = s.bn++;
  s.bk[i] = k; s.bx[i] = x; s.bz[i] = z; s.bvx[i] = vx; s.bvz[i] = vz; s.bd[i] = dano;
  s.br[i] = raio; s.bp[i] = perf; s.bl[i] = vida; s.bw[i] = w; s.bu[i] = 0; s.bprop[i] = 0; s.bt[i] = 0;
}

const ultimo = [-5];
export function moverBalas(s, dt) {
  const { bx, bz, bvx, bvz, bk, bl, bp, bu } = s;
  for (let b = 0; b < s.bn; b++) {
    const k = bk[b];
    bl[b] -= dt;
    if (CACA[k]) {
      s.bt[b] -= dt;
      if (s.bt[b] <= 0) { // procura alvo a cada 0,12s, não a cada quadro
        s.bt[b] = 0.12;
        ultimo[0] = (k === B.chinelo || k === B.magica) && bu[b] ? s.eid.indexOf(bu[b]) : -5; // quem persegue e atravessa nunca volta no mesmo duas vezes seguidas
        const a = maisPerto(s, bx[b], bz[b], k === B.magica ? 6 : 22, ultimo);
        if (a !== -2) {
          const ax = a === CHEFE ? s.chefe.x : s.ex[a], az = a === CHEFE ? s.chefe.z : s.ez[a];
          const dx = ax - bx[b], dz = az - bz[b], d = Math.hypot(dx, dz) || 1;
          bvx[b] = bvx[b] * 0.25 + dx / d * CACA[k] * 0.75; bvz[b] = bvz[b] * 0.25 + dz / d * CACA[k] * 0.75;
        }
      }
    } else if (k === B.bumerangue) {
      bvz[b] += 20 * dt; bvx[b] += (s.x - bx[b]) * dt * 1.6;
      if (bvz[b] > 0 && s.bt[b] === 0) { s.bt[b] = 1; bu[b] = 0; }
    } else if (k === B.foguete) bvz[b] -= 14 * dt;
    else if (k === B.bala && s.A.onda) s.br[b] += dt * 1.1;
    else if (k === B.balao && s.A.cresce) { s.br[b] += dt * 0.6; s.bd[b] *= 1 + dt * 0.6; }
    else if (k === B.bolha) bvx[b] += Math.sin(bl[b] * 5 + b) * 6 * dt;
    bx[b] += bvx[b] * dt; bz[b] += bvz[b] * dt;
    if (bl[b] <= 0 || bz[b] < -RITMO.vista - 1 || bz[b] > 6 || Math.abs(bx[b]) > PISTA + 2.5) { bl[b] = 0; continue; }

    const raio = EXPLODE[k] ? 0.4 : s.br[b], x = bx[b], z = bz[b];
    perto(s, x, z, raio, (i) => {
      if (bu[b] === s.eid[i] || INIMIGOS[s.etipo[i]].passa?.(s, i)) return false;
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
      if (p.t === 'portal') { s.bprop[b] = p.id; carregarPortal(s, p); } else if (p.t === 'selo') { s.bprop[b] = p.id; baterSelo(s, p); }
      else if (p.hp > 0) {
        s.bprop[b] = p.id;
        if (EXPLODE[k]) { bl[b] = 0; estourar(s, b); } // a explosão já machuca o objeto
        else { baterObjeto(s, p, s.bd[b]); if (k !== B.bumerangue && --bp[b] < 0) bl[b] = 0; }
        if (bl[b] <= 0) break;
      }
    }
  }
}

function estourar(s, b) {
  const x = s.bx[b], z = s.bz[b], r = s.br[b], w = s.bw[b];
  const k = s.bk[b];
  const joia = temJoia(s, w);
  if (k === B.galinha && joia) for (let q = -1; q < 2; q++) bala(s, B.pintinho, x + q * 0.5, z, q * 7, -6, s.bd[b] * 0.4, r * 0.7, 0, 2.5, w);
  if (k === B.foguete && joia) for (let q = 0; q < 4 && s.bombas.length < 60; q++) s.bombas.push({ x: x + (q % 2 ? 1 : -1) * r * 0.9, z: z + (q > 1 ? 1 : -1) * r * 0.9, r: r * 0.75, d: s.bd[b] * 0.5, t: 0.1 + q * 0.07, w });
  explodir(s, x, z, r, s.bd[b], w);
}

export const temJoia = (s, w) => w > 0 && w < 128 && !!s.runas[runaPorNumero(w)]?.joia;

export function bateu(s, b, i) {
  const k = s.bk[b], w = s.bw[b], evo = temJoia(s, w);
  if (EXPLODE[k]) { s.bl[b] = 0; estourar(s, b); return true; }
  if (i !== CHEFE && (k === B.bolha || k === B.lasca || (k === B.chinelo && evo))) s.elento[i] = 1.6;
  if (k === B.chinelo) s.bt[b] = 0; // já procura o próximo
  if (i !== CHEFE && s.ekz[i] > -2.2) s.ekz[i] -= INIMIGOS[s.etipo[i]].pesado || s.eelite[i] ? 0.15 : 0.9;
  if (!w) return acertou(s, b, i, k);
  ferir(s, i, s.bd[b], w);
  if (--s.bp[b] < 0) { s.bl[b] = 0; if (k === B.bolha && evo) explodir(s, s.bx[b], s.bz[b], 1.8 * s.br[b], s.bd[b] * 1.5, s.bw[b]); return true; }
  return false;
}

// bala da própria arma: olho gordo, temperos (fogo, catapora...) e o rolo compressor
function acertou(s, b, i, k) {
  const A = s.A, hp = i === CHEFE ? Infinity : s.ehp[i], f = k === B.chumbo ? 0.5 : 1; let d = s.bd[b];
  if (A.foco && f === 1 && !s.bt[b]) { s.bt[b] = 1; d += golpe(s, A.foco); }
  ferir(s, i, d, 0);
  if (i === CHEFE ? s.chefe : s.ehp[i] > 0) for (const r of s.rAcertar) r.def.acertar(s, i, d, r, f);
  if (A.rolo && d > hp * 1.05) { s.bd[b] = d - hp; return false; } // sobrou força: segue para o próximo sem gastar perfuração
  if (--s.bp[b] < 0) { s.bl[b] = 0; return true; }
  return false;
}
