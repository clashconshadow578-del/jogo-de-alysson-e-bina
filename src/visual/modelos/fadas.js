// O que as fadinhas ganham quando se fundem. Tudo sai branco: a cena pinta com a cor do nível.
import { Modelo, bola, cone, cristal, rosca, folha } from '../construtor.js';
import { P } from '../lote.js';

export const COR_NIVEL = ['#ffffff', '#7cf0ff', '#6dff9a', '#ffe14d', '#ff9a3c', '#ff5a7c', '#ff7ae0', '#b98cff'];
const CAB = { parte: P.cabeca, junta: [0, 1.2, 0] };

export const ENFEITES = [
  { desde: 1, fazer(m) { // coroinha
    m.poe(rosca(0.27, 0.05, 12), '#ffffff', [0, 1.98, -0.08], { r: [Math.PI / 2, 0, 0], brilho: 0.35, ...CAB });
    for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; m.poe(cone(0.07, 0.26, 4), '#ffffff', [Math.sin(a) * 0.26, 2.11, Math.cos(a) * 0.26 - 0.08], { brilho: 0.35, ...CAB }); }
  } },
  { desde: 3, fazer(m) { // ombreiras e gema no peito
    m.par((l) => { m.poe(bola(0.13, 6), '#ffffff', [l * 0.25, 1.17, 0], { brilho: 0.25 }); m.poe(cone(0.06, 0.26, 4), '#ffffff', [l * 0.36, 1.3, 0], { r: [0, 0, l * -0.7], brilho: 0.4 }); });
    m.poe(cristal(0.1), '#ffffff', [0, 1.05, 0.24], { brilho: 0.8 }); m.poe(cristal(0.1), '#ffffff', [0, 1.0, -0.26], { brilho: 0.8 });
  } },
  { desde: 6, fazer(m) { // asas de cristal
    m.par((l) => { const o = { parte: l < 0 ? P.asaE : P.asaD, junta: [l * 0.05, 1.05, -0.17] }; [0.5, 1.15, 1.8].forEach((a, i) => m.poe(folha(1.25 - i * 0.22, 0.24, 0.05, 5), '#ffffff', [l * 0.08, 1.08, -0.3], { r: [0, 0, l * -a], brilho: 0.45, ...o })); });
  } },
  { desde: 10, fazer(m) { // auréola de estrelas
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; m.poe(cristal(0.085), '#ffffff', [Math.sin(a) * 0.62, 2.35 + (i % 2) * 0.1, Math.cos(a) * 0.62 - 0.08], { brilho: 1, parte: P.mola }); }
  } },
];
export const enfeite = (i) => { const m = new Modelo(); ENFEITES[i].fazer(m); return m.geo(); };
