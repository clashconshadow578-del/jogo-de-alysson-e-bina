// Grade espacial: acha vizinhos sem comparar todo mundo com todo mundo.
import { GX, GZ } from './memoria.js';
import { CHEFE } from './dano.js';
import { RITMO } from '../conteudo/ritmo.js';
import { clamp } from './util.js';

const CEL = 2, GX0 = -9, GZ0 = -70; // tamanho da célula e canto da grade

export function montarGrade(s) {
  const g = s.gIni; g.fill(0);
  for (let i = 0; i < s.n; i++) {
    const cx = clamp(Math.floor((s.ex[i] - GX0) / CEL), 0, GX - 1), cz = clamp(Math.floor((s.ez[i] - GZ0) / CEL), 0, GZ - 1);
    g[(s.gCel[i] = cz * GX + cx)]++;
  }
  let soma = 0;
  for (let c = 0; c <= GX * GZ; c++) { soma += g[c]; g[c] = soma; }
  for (let i = s.n - 1; i >= 0; i--) s.gItem[--g[s.gCel[i]]] = i;
}

export function maisPerto(s, x, z, alcance, fora = null) {
  let m = alcance * alcance, k = -2;
  for (let i = 0; i < s.n; i++) {
    if (s.ehp[i] <= 0 || s.ez[i] > 1 || s.ez[i] < -RITMO.vista) continue;
    const dx = s.ex[i] - x, dz = s.ez[i] - z, d = dx * dx + dz * dz;
    if (d < m && !(fora && fora.includes(i))) { m = d; k = i; }
  }
  const b = s.chefe;
  if (b && !b.entrando && !b.some && !b.escudo && !(fora && fora.includes(CHEFE))) {
    const d = Math.max(0, Math.hypot(b.x - x, b.z - z) - b.r);
    if (d * d < m) k = CHEFE;
  }
  return k;
}

export function perto(s, x, z, r, fn) {
  const cx = Math.floor((x - GX0) / CEL), cz = Math.floor((z - GZ0) / CEL);
  for (let a = Math.max(0, cz - 1); a <= Math.min(GZ - 1, cz + 1); a++)
    for (let b = Math.max(0, cx - 1); b <= Math.min(GX - 1, cx + 1); b++) {
      const c = a * GX + b;
      for (let k = s.gIni[c]; k < s.gIni[c + 1]; k++) {
        const i = s.gItem[k];
        if (s.ehp[i] <= 0 || s.ez[i] < -RITMO.vista) continue;
        const dx = s.ex[i] - x, dz = s.ez[i] - z, R = r + s.er[i];
        if (dx * dx + dz * dz < R * R && fn(i) === true) return;
      }
    }
}
