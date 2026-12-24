// O portal que está na frente dela. O valor e os tiros que faltam já aparecem no próprio portal,
// então a tela só mostra uma linha: o que ele faz. Ela entra no lugar da tarefa (ver hud.js).
import { DONS } from '../conteudo/dons.js';

export const VISTA_PORTAL = -34; // distância em que a linha aparece
export function portalNaMira(s) {
  if (s.escolha) return null; let perto = null;
  for (const o of s.objetos) if (o.t === 'portal' && !o.fora && o.z > VISTA_PORTAL && o.z < 0.5 && (!perto || Math.abs(o.x - s.x) < Math.abs(perto.x - s.x))) perto = o;
  return perto && DONS[perto.g];
}
