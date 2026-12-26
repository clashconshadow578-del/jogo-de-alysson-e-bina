// Tudo o que as tarefas mostram: selos, almas, chaves, a luz da lua, o ovo e o portão trancado. As regras ficam em regras/tarefas.js
import { F } from './brilhos.js';
import { clarao } from './luz.js';
import { TRECHOS, TAREFAS } from '../conteudo/tarefas.js';
import { RITMO } from '../conteudo/ritmo.js';
import { PISTA } from '../conteudo/fases.js';
import { num } from '../telas/formato.js';

const { sin, cos } = Math;
export function desenharTarefa(L, s, t) {
  const m = s.tarefa; if (!m) return;
  for (const p of s.objetos) {
    const z = p.z, longe = 1 + Math.max(0, -z) * 0.02;
    if (p.t === 'selo') {
      const k = 1 - p.falta / p.total, tr = p.flash * 0.05;
      L.selo.poe(p.x + sin(t * 70) * tr, 0, z, 1 + p.flash * 0.05, sin(t * 1.4 + p.x) * 0.12, 0, p.flash * 0.45, 0, 1, 1 - k * 0.45, 1 - k * 0.3);
      L.chao.poe(F.circulo, p.x, 0.07, z, 3.6, t * 0.8, 1, 0.9, 0.75, 0.5, 1); L.brilhos.poe(F.halo, p.x, 1.8, z + 0.3, 2.6 + sin(t * 4) * 0.2, 0, 1, 0.4 + k * 0.3, 0.8, 0.5, 1); if (k > 0.25) L.brilhos.poe(F.rachadura, p.x, 0.08, z, 2 + k * 2.4, p.id, 1, k, 1, 0.8, 1);
      L.letras.poe(num(p.falta), p.x, 3.65, z, (1.15 + p.flash * 0.2) * longe, 1, 0.92, 1); L.letras.poe(p.falta === 1 ? 'TIRO' : 'TIROS', p.x, 3.1, z, 0.5 * longe, 0.85, 0.7, 1);
    } else if (p.t === 'alma') {
      const y = 0.95 + sin(t * 4 + p.id) * 0.18, bal = sin(t * 3 + p.id) * 0.2;
      L.brilhos.poe(F.gota, p.x + bal * 0.4, y, z, 1.15, Math.PI + bal, 0.85, 1, 0.55, 0.95, 1); L.brilhos.poe(F.bola, p.x, y - 0.12, z + 0.05, 0.5, 0, 1, 1, 0.95, 1, 1); L.brilhos.poe(F.halo, p.x, y, z, 2.4, 0, 1, 0.45, 0.4, 0.9, 1);
      for (let i = 0; i < 2; i++) { const q = (t * 1.1 + i * 0.5 + p.id * 0.3) % 1; L.brilhos.poe(F.brilho, p.x + sin(q * 6 + i * 3) * 0.4, y + q * 1.3, z, 0.4, 0, 1, 1 - q, 0.6, 1, 1); } L.chao.poe(F.anel, p.x, 0.06, z, 1.7 + sin(t * 5) * 0.15, 0, 1, 0.8, 0.5, 0.95, 1);
    }
  }
  if (!m.feito && s.modo === 'corrida') {
    if (m.id === 'chaves') for (let i = 0; i < s.n; i++) if (s.emissao[i] && s.ehp[i] > 0) {
      const x = s.ex[i], z = s.ez[i], e = s.eesc[i]; L.chave.poe(x, 2.6 * e + 0.6 + sin(t * 4) * 0.12, z, 1.25, 0, t * 2); L.brilhos.poe(F.halo, x, 2.6 * e + 0.7, z, 2.6, 0, 1, 0.55, 1, 0.75, 0.2); L.brilhos.poe(F.gota, x, 5.5, z, 9, 0, 0.1, 0.4, 1, 0.78, 0.25);
      L.chao.poe(F.circulo, x, 0.08, z, 3, t * 1.5, 1, 0.95, 1, 0.78, 0.2);
    }
    if (m.id === 'luz') {
      const D = m.raio * 2, on = m.dentro ? 1 : 0.55; L.chao.poe(F.circulo, m.x, 0.09, 0, D * 1.12, t * 0.5, 1, 0.6 + on * 0.4, 1, 0.9, 0.55); L.chao.poe(F.poca, m.x, 0.06, 0, D * 1.1, t * 0.1, 1, 0.12 + on * 0.2, 1, 0.88, 0.5);
      L.brilhos.poe(F.gota, m.x, 6.6, 0, 13.5, 0, 0.42, 0.16 + on * 0.16, 1, 0.92, 0.6); L.brilhos.poe(F.lua, m.x, 4.3 + sin(t * 1.6) * 0.12, -0.6, 0.95, sin(t) * 0.15, 1, 1, 1, 0.93, 0.66);
      for (let i = 0; i < 7; i++) { const q = (t * 0.4 + i / 7) % 1, a = i * 2.4 + t * 0.3; L.brilhos.poe(F.brilho, m.x + sin(a) * m.raio * 0.8, q * 3.6, cos(a) * m.raio * 0.5, 0.42, a, 1, sin(q * Math.PI) * on, 1, 0.95, 0.7); }
      if (!m.dentro) { const l = Math.sign(m.x - s.x), q = (t * 1.8) % 1; for (let i = 0; i < 3; i++) L.brilhos.poe(F.gota, s.x + l * (1.1 + i * 0.5 + q * 0.3), 1.4, 0, 0.7, -l * 1.571, 0.9, 1 - i * 0.25, 1, 0.9, 0.5); }
    }
    if (m.id === 'ovo' && m.max) {
      const z = -2.3, k = m.vida / m.max, vivo = m.choca <= 0, cresce = vivo ? 1 : 1 - Math.max(0, m.choca) * 0.4;
      if (vivo || m.falhas === 0) { L.ovo.poe(m.x + (m.treme > t ? sin(t * 80) * 0.06 : 0), 0, z, 1.05 * cresce, 0.2, t * (2 + m.n * 0.5), m.treme > t ? 0.5 : 0, 0, 1, 0.55 + k * 0.45, 0.55 + k * 0.45); L.chao.poe(F.anel, m.x, 0.07, z, 2.7, 0, 1, 0.9, 0.45, 1, 0.65); L.chao.poe(F.faixa, m.x, 0.05, -12, 19, 0, 1.7 / 19, 0.22, 0.4, 1, 0.6); L.brilhos.poe(F.halo, m.x, 1, z, 3, 0, 1, 0.22 + m.n / m.meta * 0.4, 0.5, 1, 0.65); }
      for (let i = 0; i < 8; i++) { const on = k * 8 > i + 0.001; L.pino.poe(m.x + (i - 3.5) * 0.24, 2.45, z, 0.7, 0, 0, on ? 0.35 : 0, 0, on ? 0.4 : 0.2, on ? 1 : 0.1, on ? 0.55 : 0.16); }
    }
  }
  trancado(L, s, t, m);
}
// Sem a tarefa cumprida, o portão no fim do trecho aparece fechado, e a horda sai por ele cada vez mais grossa.
function trancado(L, s, t, m) {
  if (s.modo !== 'corrida' || m.feito) return; const falta = RITMO.duracao(s.fase) * s.trecho / TRECHOS - s.ft; if (falta > 5) return;
  const z = -33 - falta * RITMO.corrida, p = 0.5 + 0.5 * sin(t * 4), k = Math.min(1, s.tranca * 0.02); // k = o quanto a horda já apertou
  L.arco.poe(0, 0, z, 2.1, 0, 0, 0, 0, 1.15, 0.5, 0.55); L.painel.poe(0, 0, z, 2.3, 0, 0, 0.1 * p, 0, 1, 0.12 + 0.1 * p, 0.2); L.cadeado.poe(0, 4.1 + sin(t * 2) * 0.15, z + 1, 1.35 + k * 0.4, sin(t * 1.5) * 0.25, 0, 0.12 * p);
  L.brilhos.poe(F.halo, 0, 4, z + 1.2, 9 + p + k * 5, 0, 1, 0.5, 1, 0.15, 0.22); L.chao.poe(F.risco, 0, 0.06, z + 2, PISTA * 2.6, 0, 1, 0.8, 1, 0.15, 0.2);
  for (let i = 0; i < 6 + k * 10; i++) { const q = (t * 0.6 + i * 0.137) % 1; L.brilhos.poe(F.chama, sin(i * 5.3) * 4.4, q * 4, z + 0.6, 1.1 * (1 - q), 0, 1, 1 - q, 1, 0.25, 0.15); }
}

// ---------- avisos das regras (entram em visual/efeitos.js) ----------
export const AVISOS_TAREFA = {
  alma(x, z) { if (z > -48) { this.grande(F.anel, x, 0.9, z, 0.4, 2.2, '#8ff0ff', 0.4); this.solta(F.brilho, x, 1, z, '#8ff0ff', 6, { v: 2, g: -2, s: 0.45 }); } },
  almaPega(x) { this.solta(F.gota, x, 1, 0, '#8ff0ff', 9, { v: 2.5, g: -5, s: 0.5, T: 0.7 }); this.anel(x, 0, 2.6, '#8ff0ff', 0.35); clarao(x, 1.4, 0, '#8ff0ff', 6, 0.3); },
  selo(x, z) { this.cacos(x, 1.5, z, '#5a4a72', 26, 7, 0.42); this.solta(F.cristal, x, 1.8, z, '#d9a8ff', 14, { v: 6, s: 0.7, gira: 5 }); this.grande(F.rachadura, x, 0.09, z, 1, 6, '#c08aff', 0.7, { rapido: 1 }); this.anel(x, z, 6, '#c08aff', 0.5); clarao(x, 2, z, '#b070ff', 13, 0.5); this.tremer(0.4); },
  chave(x, z) { this.solta(F.estrela, x, 1.6, z, '#ffd23c', 16, { v: 5, s: 0.6, gira: 5, T: 0.9 }); this.grande(F.circulo, x, 0.1, z, 1, 5, '#ffc93c', 0.6, { gira: 4 }); this.texto('CHAVE!', x, 3, z, 1, '#ffd23c', 1); clarao(x, 2, z, '#ffc93c', 10, 0.4); },
  chaveFugiu(x) { this.texto('FUGIU!', x, 2.2, 1, 0.8, '#ff8290', 1); },
  ovoNovo(m) { this.solta(F.brilho, m.x, 1, -2.3, '#9affc0', 14, { v: 3, g: -2, s: 0.6 }); this.anel(m.x, -2.3, 3.4, '#9affc0', 0.5); },
  ovoTrinca(m) { m.treme = this.t + 0.25; this.cacos(m.x, 1.2, -2.2, '#eafff2', 5, 4, 0.2); this.anel(m.x, -2.3, 2.2, '#ff8290', 0.25); },
  ovoQuebrou(m) { this.cacos(m.x, 1, -2.3, '#eafff2', 24, 6, 0.32); this.solta(F.gota, m.x, 1, -2.3, '#ffd23c', 10, { v: 4, s: 0.6 }); this.grande(F.poca, m.x, 0.07, -2.3, 0.6, 2.8, '#ffc93c', 1.6, { rapido: 1 }); this.texto('QUEBROU!', m.x, 2.8, -2.3, 0.9, '#ff8290', 1.3); this.tremer(0.3); },
  tarefaFeita(m) { const c = TAREFAS[m.id].cor; for (let i = 0; i < 3; i++) this.anel(this.hx, 0, 4 + i * 4, c, 0.5 + i * 0.15); this.solta(F.estrela, this.hx, 1.6, 0, c, 22, { v: 6, s: 0.6, gira: 5, T: 1 }); this.cacos(this.hx, 2, -1, '#8ff0ff', Math.min(40, m.premio), 6, 0.24); clarao(this.hx, 2.4, 0, c, 15, 0.7); this.texto(`+${num(m.premio)}`, this.hx, 3.4, 0, 1, '#8ff0ff', 1.4); },
  trecho(n, mais) { this.texto(`BICHOS +${mais}% VIDA`, 0, 3.2, -13, 1.1, '#ff9a8a', 1.7); },
  trancou() { this.tremer(0.45); clarao(0, 4, -33, '#ff3a4a', 20, 0.8); },
  fugiu(x) { if (!this.freio('fugiu', 0.12)) this.solta(F.risco, x, 0.4, 5.5, '#ff5a6a', 1, { v: 0.5, s: 0.9, T: 0.35 }); },
};
