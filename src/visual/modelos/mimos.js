// Presentes do chão. A chave é o id usado em conteudo/mimos.js.
import { Modelo, bola, caixa, tubo, rosca, folha } from '../construtor.js';
import { P } from '../lote.js';

export const MODELOS_MIMOS = {
  frango() {
    const m = new Modelo();
    m.poe(bola(0.42, 9), '#d98a3a', [0, 0.55, 0], { e: [1, 0.85, 1.15], brilho: 0.12 }); m.poe(bola(0.2, 7), '#f0b060', [0.08, 0.78, 0.12], { brilho: 0.15 });
    m.par((l) => { m.poe(bola(0.2, 7), '#c87428', [l * 0.34, 0.5, 0.18], { e: [0.8, 0.8, 1.3] }); m.poe(tubo(0.05, 0.05, 0.34, 5), '#fff3df', [l * 0.42, 0.58, 0.52], { r: [1.1, 0, 0] }); m.poe(bola(0.085, 6), '#fff3df', [l * 0.42, 0.68, 0.7]); });
    m.poe(tubo(0.62, 0.5, 0.1, 12), '#f3f0f5', [0, 0.14, 0]); m.poe(bola(0.12, 5), '#6fae3a', [-0.45, 0.24, 0.1]); m.poe(bola(0.12, 5), '#6fae3a', [0.42, 0.24, -0.22]);
    return m.geo();
  },
  embrulho() { // o presente misterioso das armas secretas
    const m = new Modelo(), c = '#ff4fc8', o = '#ffe14d';
    m.poe(caixa(1.5, 1.2, 1.5), c, [0, 0.62, 0], { brilho: 0.15 }); m.poe(caixa(1.62, 0.3, 1.62), '#ff7ae0', [0, 1.32, 0], { brilho: 0.15 });
    for (const r of [0, 1.571]) m.poe(caixa(0.3, 1.5, 1.66), o, [0, 0.74, 0], { r: [0, r, 0], brilho: 0.45 });
    m.par((l) => { m.poe(folha(0.95, 0.6, 0.18, 8), o, [0, 1.45, 0], { r: [0, 0, l * 1.05], brilho: 0.5, parte: P.mola }); m.poe(folha(0.6, 0.24, 0.05, 6), o, [0, 1.5, 0.5], { r: [Math.PI / 2 + 0.7, 0, l * 0.5], brilho: 0.45, parte: P.mola }); });
    m.poe(bola(0.2, 8), '#fff6c0', [0, 1.52, 0], { brilho: 0.8 });
    for (const [x, z, r] of [[0, 0.78, 0], [0, -0.78, 0], [0.78, 0, 1.571], [-0.78, 0, 1.571]]) for (let i = 0; i < 5; i++) { const a = -0.6 + i * 0.85, y = 0.78 + Math.cos(a) * 0.2, q = Math.sin(a) * 0.2; m.poe(bola(0.075, 6), '#ffffff', r ? [x, y, q] : [q, y, z], { brilho: 0.9 }); } // interrogação
    return m.geo();
  },
  relogio() {
    const m = new Modelo(), o = '#ffc93c';
    m.poe(tubo(0.5, 0.5, 0.16, 14), o, [0, 0.75, 0], { r: [Math.PI / 2, 0, 0], brilho: 0.25 }); m.poe(tubo(0.41, 0.41, 0.19, 14), '#dff6ff', [0, 0.75, 0], { r: [Math.PI / 2, 0, 0], brilho: 0.2 });
    m.poe(caixa(0.06, 0.32, 0.04), '#22304a', [0, 0.89, 0.12]); m.poe(caixa(0.24, 0.06, 0.04), '#22304a', [0.1, 0.75, 0.12]); m.poe(rosca(0.12, 0.04, 8), o, [0, 1.36, 0], { brilho: 0.25 });
    return m.geo();
  },
  rosario() {
    const m = new Modelo();
    for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; m.poe(bola(0.085, 6), i % 2 ? '#fff0a8' : '#ffd23c', [Math.sin(a) * 0.42, 1.0 + Math.cos(a) * 0.42, 0], { brilho: 0.5 }); }
    m.poe(caixa(0.12, 0.62, 0.1), '#ffd23c', [0, 0.27, 0], { brilho: 0.6 }); m.poe(caixa(0.4, 0.12, 0.1), '#ffd23c', [0, 0.38, 0], { brilho: 0.6 });
    return m.geo();
  },
};
