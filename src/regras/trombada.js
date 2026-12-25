// VIDA BATE COM VIDA: quem encosta na Prilili tira dela a vida que ainda tem (o número em cima dele). Só defesa desconta.
// Se ele tinha mais vida do que ela aguenta, quem cai é a Prilili; se ela aguentou, quem cai é ele.
// Todo mundo desce reto: dá para sair da frente. Só elite e capanga não passam batido: dão com a cara no chão e voltam lá para cima.
import { apanhar, matar, defesa } from './dano.js';
import { recomecar } from './capanga.js';
import { CAPANGA } from '../conteudo/atos.js';

// tombo = parte da vida que elite e capanga perdem quando ela desvia   voo e tonto = segundos   recuo = metros
// racha = segundos que o Escudo fica quebrado depois de segurar um capanga ou um chefão: ele salva uma vez, não a luta inteira
export const TROMBADA = { tombo: 0.08, voo: 0.65, tonto: 1.3, recuo: 14, racha: { capanga: 24, chefe: 70 } };
export const racharEscudo = (s, quem) => { if (s.reliquias.escudo) s.escudoCd = Math.max(s.escudoCd, TROMBADA.racha[quem]); };

// vida = a que sobrou em quem bateu. Devolve quanta vida ele perde: a que ela tinha, contando a defesa.
// Escudo, bolha e Fênix salvam a Prilili, mas não derrubam quem era mais forte do que ela
export function baterVida(s, vida, quem) {
  const tinha = s.vida, fenix = s.fenixUsada; apanhar(s, vida);
  if (s.modo === 'fim') s.causa = { quem, vida, tinha };
  return s.fenixUsada !== fenix ? tinha : tinha / defesa(s);
}
export const mataria = (s, vida) => vida * defesa(s) >= s.vida; // encostar neste agora seria o fim
export function trombar(s, i, quem) { // elite e capanga
  const vida = s.ehp[i]; s.fx.trombada(s.ex[i], s.ez[i], 1); const perde = baterVida(s, vida, quem);
  if (s.modo === 'fim') return; if (s.eelite[i] === 2) racharEscudo(s, 'capanga'); if (vida <= perde + 1) { s.ehp[i] = 0; matar(s, i); } else voltar(s, i, perde);
}
export function errar(s, i) { s.fx.trombada(s.ex[i], s.ez[i], 0); voltar(s, i, s.emax[i] * (s.eelite[i] === 2 ? CAPANGA.tombo : TROMBADA.tombo)); }
function voltar(s, i, perde) {
  recomecar(s, i); s.ehp[i] -= perde; s.eflash[i] = 1; s.evolta[i] = TROMBADA.voo + TROMBADA.tonto; s.ekz[i] = 0; s.ecd[i] = 1.2; // ecd: o golpe dele recarrega
  if (s.ehp[i] <= 0) { s.ehp[i] = 0; matar(s, i); }
}
export const tonto = (s, i) => s.evolta[i] > 0 && s.evolta[i] <= TROMBADA.tonto;

// enquanto voa para trás ou está tonto ele não anda nem encosta. Devolve true se ainda está assim
export function recuar(s, i, dt) {
  if (s.evolta[i] <= 0) return false;
  const voa = s.evolta[i] - TROMBADA.tonto; s.evolta[i] -= dt;
  if (voa > 0) { s.ez[i] -= TROMBADA.recuo / TROMBADA.voo * dt; s.ey[i] = Math.sin(voa / TROMBADA.voo * Math.PI) * 2.4; } else s.ey[i] = 0;
  return true;
}
