// Portais, selos, almas, baús, barricadas e barris que vêm pelo corredor.
import { PISTA } from '../conteudo/fases.js';
import { RITMO } from '../conteudo/ritmo.js';
import { MARCHA } from '../conteudo/marcha.js';
import { CAOS } from '../conteudo/rebirth.js';
import { LONGE } from './memoria.js';
import { ganharDom, sortearDons, tirosDoDom } from './dons.js';
import { DONS } from '../conteudo/dons.js';
import { pegarAlma, seloPassou } from './tarefas.js';
import { apanhar, moeda } from './dano.js';
import { pegarMimo } from './mimos.js';
import { andamento } from './ato.js';
import { moverAlvo } from './alvos.js';

export function sortearObjeto(s) {
  const r = s.rng, k = s.nObjeto++, esc = RITMO.hp(s.fase, andamento(s)) * (1 + CAOS.vida * s.caos);
  const novo = (o) => s.objetos.push({ id: s.prox++, z: LONGE, flash: 0, ...o });
  if (k % 2 === 0) {
    const par = s.prox++, dois = sortearDons(s);
    for (let i = 0; i < 2; i++) novo({ t: 'portal', x: i ? PISTA / 2 : -PISTA / 2, w: PISTA / 2 - 0.05, hp: 0, falta: tirosDoDom(dois[i].g, 0), sobe: 0, par, ...dois[i] });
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
  p.sobe++; p.falta = tirosDoDom(p.g, p.sobe); p.v = Math.round((p.v + DONS[p.g].passo) * 100) / 100;
  s.fx.portalSubiu(p);
}

export function baterObjeto(s, p, d) {
  if (p.t === 'portal' || p.hp <= 0) return;
  p.hp -= d; p.flash = 1;
  if (p.hp > 0) return;
  p.hp = 0; p.fora = true;
  s.fx.quebrou(p);
  if (p.t === 'barricada') moeda(s, p.x, p.z, p.moedas);
  else if (p.t === 'barril') s.bombas.push({ x: p.x, z: p.z, r: 3.6, d: 24 * RITMO.hp(s.fase, 0.5), t: 0.03, w: 254 });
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
    p.z += (p.vz || (vel - RITMO.corrida) * MARCHA.carona + RITMO.corrida + 2) * dt; if (p.t === 'alma' && p.z > -7 && Math.abs(s.x - p.x) < 2.4) p.x += Math.sign(s.x - p.x) * Math.min(Math.abs(s.x - p.x), 3.5 * dt); // a alma sente quando ela chega perto
    if (!p.fora && antes < -0.3 && p.z >= -0.3 && Math.abs(s.x - p.x) < p.w + (p.t === 'portal' ? 0.15 : 0.4)) {
      if (p.t === 'portal') passarPortal(s, p);
      else if (p.t === 'mimo') pegarMimo(s, p);
      else if (p.t === 'alma') pegarAlma(s, p);
      else if (p.t === 'selo') { /* passa por dentro: não machuca, mas também não quebra */ }
      else if (p.t !== 'idolo') {
        p.fora = true; s.fx.quebrou(p);
        apanhar(s, (p.t === 'barril' ? 22 : 18) * RITMO.dano(s.fase));
        if (s.modo === 'fim') return;
      }
    }
    if (p.fora || p.z > 7) { if (p.t === 'selo' && !p.fora) seloPassou(s); s.objetos.splice(i, 1); }
  }
}

export function passarPortal(s, p) {
  for (const o of s.objetos) if (o.par === p.par) o.fora = true;
  ganharDom(s, p.g, p.v, p.preco); DONS[p.g].pegar?.(s);
  s.fx.portal(p);
}
