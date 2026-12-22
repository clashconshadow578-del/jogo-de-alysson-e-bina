// Vigia as condições das armas secretas e solta o embrulho quando uma acontece.
import { SEGREDOS } from '../conteudo/segredos.js';
import { mapaDe } from '../conteudo/fases.js';
import { addArma } from './cartas.js';

export const segredoAberto = (s, id) => !!s.save.segredos[id] || s.achados.includes(id);

export function verSegredos(s, dt) {
  const c = s.cs; // contadores que só servem para os segredos
  c.escutou = mapaDe(s.fase).id === 'cogumelos' && Math.abs(s.vx) < 0.05 ? c.escutou + dt : 0;
  if ((c.olha -= dt) > 0 || s.modo === 'vitoria') return;
  c.olha = 0.5;
  for (const id in SEGREDOS) {
    if (segredoAberto(s, id) || !SEGREDOS[id].ok(s)) continue;
    s.achados.push(id);
    // ocupa a pista inteira de propósito: segredo achado não se perde
    s.objetos.push({ id: s.prox++, t: 'mimo', g: 'embrulho', seg: id, x: 0, z: -34, w: 6, hp: 0, flash: 0 });
    s.fx.segredo(id); return;
  }
}

export function pegarSegredo(s, id) {
  s.segredosPend.push(id);
  if (!s.armas.some((w) => w.id === id)) { s.slotsArma++; addArma(s, id); } // arma secreta vem com o próprio espaço
}
