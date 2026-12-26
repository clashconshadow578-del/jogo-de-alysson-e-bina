// A velocidade da corrida (s.marcha). Os valores ficam em conteudo/marcha.js.
import { MARCHA } from '../conteudo/marcha.js';
import { correDaMontaria } from '../conteudo/montarias.js';

// sai em disparada: seg = por quantos segundos, forca = quanto a mais (0.6 = 60%). Quem já está correndo só renova
export function disparada(s, seg = MARCHA.disparada.seg, forca = MARCHA.disparada.forca) {
  const nova = !(s.disparada > 0); s.disparadaF = nova ? forca : Math.max(s.disparadaF, forca); s.disparada = Math.max(s.disparada, seg); if (nova) s.fx.disparada(s.x); return nova;
}
export const marchaDaMontaria = (s) => (s.montaria ? correDaMontaria(s.montaria, s.save.montarias[s.montaria]) : 1);
// até onde a velocidade quer ir agora. No portão de runa, com o capanga e com o chefão ela volta ao passo normal
export const marchaAlvo = (s) => (s.modo === 'corrida' ? Math.min(MARCHA.max, marchaDaMontaria(s) * (s.disparada > 0 ? 1 + s.disparadaF : 1)) : 1);
export function moverMarcha(s, dt) {
  if (s.disparada > 0 && s.modo === 'corrida') s.disparada -= dt;
  const alvo = marchaAlvo(s); s.marcha += (alvo - s.marcha) * Math.min(1, dt * (alvo > s.marcha ? MARCHA.pega : MARCHA.solta));
}
