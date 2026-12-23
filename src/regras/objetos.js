// Portais, baús, barricadas e barris que vêm pelo corredor.
import { PISTA } from '../conteudo/fases.js';
import { RITMO } from '../conteudo/ritmo.js';
import { CAOS } from '../conteudo/rebirth.js';
import { LONGE } from './memoria.js';
import { curar } from './atributos.js';
import { multHeroi } from './arma.js';
import { ganharJoia } from './joias.js';
import { apanhar, moeda } from './dano.js';
import { pegarMimo } from './mimos.js';
import { andamento } from './ato.js';
import { moverAlvo } from './alvos.js';

export function sortearObjeto(s) {
  const r = s.rng, k = s.nObjeto++, esc = RITMO.hp(s.fase, andamento(s)) * (1 + CAOS.vida * s.caos);
  const novo = (o) => s.objetos.push({ id: s.prox++, z: LONGE, flash: 0, ...o });
  if (k % 2 === 0) {
    const bom = () => {
      const q = r();
      if (q < 0.5) return { g: 'dano', v: 2.4 + Math.floor(r() * 3) * 0.6 };
      if (q < 0.88) return { g: 'cad', v: 1.8 + Math.floor(r() * 3) * 0.6 };
      return { g: 'ult', v: 3 };
    };
    const corpo = () => {
      const q = r();
      if (q < 0.52) return { g: 'vida', v: 4.2 + Math.floor(r() * 3) * 0.9 };
      if (q < 0.72) return { g: 'arm', v: 0.5 };
      if (q < 0.88) return { g: 'regen', v: 0.1 };
      return { g: 'cura', v: 10 };
    };
    const ruim = () => (r() < 0.5 ? { g: 'cad', v: -1.2 - Math.floor(r() * 3) * 0.6 } : { g: 'dano', v: -1.8 - Math.floor(r() * 3) * 0.6 });
    const a = r() < 0.8 ? bom() : corpo(), b = r() < 0.3 ? ruim() : r() < 0.8 ? corpo() : bom(), // quase sempre a escolha é atacar ou aguentar
      t = r() < 0.5 ? [a, b] : [b, a];
    const par = s.prox++;
    for (let i = 0; i < 2; i++) novo({ t: 'portal', x: i ? PISTA / 2 : -PISTA / 2, w: PISTA / 2 - 0.05, hp: 0, falta: RITMO.portal[t[i].g].tiros(0), sobe: 0, par, ...t[i] });
    return;
  }
  const q = r();
  if (q < 0.16) novo({ t: 'bau', x: (r() < 0.5 ? -1 : 1) * 2.6, w: 0.95, hp: 60 * esc, max: 60 * esc });
  else if (q < 0.7) {
    const livre = Math.floor(r() * 4);
    for (let i = 0; i < 4; i++) if (i !== livre) novo({ t: 'barricada', x: -3.75 + i * 2.5, w: 1.1, hp: (12 + r() * 14) * esc, max: 1, moedas: 4 });
  } else if (q < 0.87) for (let i = 0; i < 3; i++) novo({ t: 'barril', x: (r() * 2 - 1) * 4, z: LONGE - i * 4, w: 0.5, hp: 5 * esc, max: 1 });
  else novo({ t: 'idolo', x: (r() * 2 - 1) * 3.4, w: 0.8, hp: 22 * esc, max: 1 });
}

// Um tiro acertou o portal. p.falta = quantos ainda faltam para ele subir.
export function carregarPortal(s, p) {
  p.flash = 1;
  if (--p.falta > 0) return;
  const { passo, tiros } = RITMO.portal[p.g];
  p.sobe++; p.falta = tiros(p.sobe); p.v = Math.round((p.v + passo) * 10) / 10;
  if (Math.abs(p.v) < passo / 2) p.v = passo; // de negativo passa direto para positivo
  s.fx.portalSubiu(p);
}

export function baterObjeto(s, p, d) {
  if (p.t === 'portal' || p.hp <= 0) return;
  p.hp -= d; p.flash = 1;
  if (p.hp > 0) return;
  p.hp = 0; p.fora = true;
  s.fx.quebrou(p);
  if (p.t === 'barricada') moeda(s, p.x, p.z, p.moedas);
  else if (p.t === 'barril') s.bombas.push({ x: p.x, z: p.z, r: 3.6, d: 32 * RITMO.hp(s.fase, 0.5) * Math.sqrt(multHeroi(s)), t: 0.03, w: 254 });
  else if (p.t === 'idolo') { s.multOuro = 12; s.cs.idolos++; }
  else if (p.t === 'bau') s.bausPend++;
  else if (p.t === 'alvo') p.quebrou?.(p); // pedaço da luta com o chefão
}

export function moverObjetos(s, dt, vel) {
  for (let i = s.objetos.length - 1; i >= 0; i--) {
    const p = s.objetos[i]; if (!p) continue;
    if (p.flash > 0) p.flash = Math.max(0, p.flash - dt * 8);
    if (p.t === 'alvo') { if (!p.fora) moverAlvo(s, p, dt); if (s.modo === 'fim') return; if (p.fora && s.objetos[i] === p) s.objetos.splice(i, 1); continue; }
    const antes = p.z;
    p.z += (vel + 2) * dt;
    if (!p.fora && antes < -0.3 && p.z >= -0.3 && Math.abs(s.x - p.x) < p.w + (p.t === 'portal' ? 0.15 : 0.4)) {
      if (p.t === 'portal') passarPortal(s, p);
      else if (p.t === 'mimo') pegarMimo(s, p);
      else if (p.t !== 'idolo') {
        p.fora = true; s.fx.quebrou(p);
        apanhar(s, (p.t === 'barril' ? 22 : 18) * RITMO.dano(s.fase));
        if (s.modo === 'fim') return;
      }
    }
    if (p.fora || p.z > 7) s.objetos.splice(i, 1);
  }
}

export function passarPortal(s, p) {
  for (const o of s.objetos) if (o.par === p.par) o.fora = true;
  if (p.g === 'cura') curar(s, s.S.vida * p.v / 100); else ganharJoia(s, p.g, p.v);
  s.fx.portal(p);
}
