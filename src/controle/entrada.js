// Dedo, mouse e teclado viram uma coisa só: para onde a Prilili deve ir (de -5 a 5).
import { PISTA } from '../conteudo/fases.js';

const lim = PISTA - 0.7, prende = (v) => Math.max(-lim, Math.min(lim, v));

export function criarEntrada(canvas, { meiaLargura, aoPoder, aoPausar, aoFaixa, aoTrocar, aoApressar }) {
  const e = { alvo: 0, ativo: false, mexeu: false }, tecla = {};
  let dedo = null, x0 = 0, a0 = 0;
  const util = () => Math.min(innerWidth, innerHeight * 1.1); // em tela larga não precisa atravessar o monitor
  canvas.addEventListener('pointerdown', (p) => {
    if (p.pointerType === 'mouse') return;
    dedo = p.pointerId; x0 = p.clientX; a0 = e.alvo; canvas.setPointerCapture?.(p.pointerId);
  });
  canvas.addEventListener('pointermove', (p) => {
    if (!e.ativo) return;
    if (p.pointerType === 'mouse') { e.alvo = prende((p.clientX / innerWidth * 2 - 1) * meiaLargura()); e.mexeu = true; }
    else if (p.pointerId === dedo) {
      const bruto = a0 + (p.clientX - x0) / util() * PISTA * 2.7; e.alvo = prende(bruto); e.mexeu = true;
      if (bruto !== e.alvo) { x0 = p.clientX; a0 = e.alvo; } // bateu no canto: voltar responde na hora
    }
  });
  const solta = (p) => { if (p.pointerId === dedo) dedo = null; };
  canvas.addEventListener('pointerup', solta); canvas.addEventListener('pointercancel', solta);
  addEventListener('keydown', (k) => {
    tecla[k.code] = true; if (!e.ativo) return;
    if (k.code === 'Space') { k.preventDefault(); aoPoder(); }
    if ((k.code === 'Escape' || k.code === 'KeyP') && !k.repeat) aoPausar();
    if (/^(Digit|Numpad)[1-9]$/.test(k.code)) aoFaixa(+k.code.slice(-1) - 1);
    if (k.code === 'KeyR' && !k.repeat) aoTrocar();
    if (k.code === 'Enter' && !k.repeat) aoApressar();
  });
  addEventListener('keyup', (k) => { tecla[k.code] = false; }); addEventListener('blur', () => { for (const k in tecla) tecla[k] = false; });
  e.passo = (dt, x) => {
    const d = (tecla.KeyD || tecla.ArrowRight ? 1 : 0) - (tecla.KeyA || tecla.ArrowLeft ? 1 : 0);
    if (d) { e.alvo = prende(x + d * 15 * Math.max(dt, 0.05)); e.mexeu = e.tecla = true; } else if (e.tecla) { e.alvo = x; e.tecla = false; }
    return e.alvo;
  };
  e.correr = (x) => { e.alvo = a0 = prende(x); dedo = null; e.mexeu = true; e.tecla = false; }; // vai sozinha até o ponto: usado para escolher a faixa do portão
  e.zerar = () => { e.alvo = 0; a0 = 0; x0 = 0; dedo = null; e.mexeu = false; };
  return e;
}
