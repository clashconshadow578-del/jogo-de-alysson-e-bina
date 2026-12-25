// Manchas perigosas no chão (fogo, esporos): rolam junto com a pista e machucam quem ficar em cima.
import { apanhar } from './dano.js';
import { RITMO } from '../conteudo/ritmo.js';

const MAX_ZONAS = 36;
// d = dano a cada meio segundo   espera = segundos até começar a valer (a bola de fogo ainda está no ar)
// fixa = não rola com a pista: arde no lugar
export function zona(s, { x, z, r, dura, d, tipo, espera = 0, fixa = false }) {
  if (s.zonas.length < MAX_ZONAS) s.zonas.push({ x, z, r, t: dura, T: dura, d: d > 0 ? Math.max(d, s.S.vida * RITMO.piso.chao) : d, tipo, espera, fixa, tick: 0 });
}

export function moverZonas(s, dt, vel) {
  for (let k = s.zonas.length - 1; k >= 0; k--) {
    const a = s.zonas[k]; if (!a.fixa) a.z += vel * dt;
    if (a.espera > 0) { a.espera -= dt; continue; }
    if (a.tick > 0) a.tick -= dt;
    else if (Math.hypot(a.x - s.x, a.z) < a.r + 0.25) { a.tick = 0.5; apanhar(s, a.d); if (s.modo === 'fim') return; }
    if ((a.t -= dt) <= 0 || a.z > 6) s.zonas.splice(k, 1);
  }
}
