// O que as tarefas põem no caminho: selo, ovo, chave, cadeado e a caveira do pacto. Usado por visual/tarefas.js e visual/portais.js
import { Modelo, bola, caixa, cone, tubo, rosca, cristal, pedra } from '../construtor.js';
import { P } from '../lote.js';

const GIRA = { parte: P.gira, junta: [0, 0, 0] };
export const MODELOS_TAREFAS = {
  selo() { // um menir com um olho de cristal
    const m = new Modelo(), a = '#5a4a72', b = '#3e3154';
    m.poe(caixa(1.7, 0.35, 1.1), b, [0, 0.17, 0]); m.poe(caixa(1.25, 2.3, 0.7), a, [0, 1.4, 0]); m.poe(cone(0.88, 0.7, 4), b, [0, 2.88, 0], { r: [0, 0.785, 0], e: [1, 1, 0.62] });
    m.poe(cristal(0.5), '#d9a8ff', [0, 1.75, 0.36], { e: [1, 1.35, 0.5], brilho: 0.9 }); m.poe(rosca(0.62, 0.07, 16), '#ffd27a', [0, 1.75, 0.36], { brilho: 0.35 });
    for (let i = 0; i < 4; i++) m.poe(caixa(0.5 - (i % 2) * 0.2, 0.07, 0.04), '#c08aff', [0, 0.5 + i * 0.17, 0.37], { brilho: 1 });
    m.par((l) => m.poe(cone(0.16, 0.6, 5), '#d9cfe6', [l * 0.72, 2.35, 0], { r: [0, 0, l * -0.9] })); return m.geo();
  },
  ovo() {
    const m = new Modelo(), n = '#7a5532';
    for (let i = 0; i < 13; i++) { const a = i / 13 * 6.283; m.poe(caixa(0.72, 0.16, 0.2), i % 2 ? n : '#5c3e22', [Math.sin(a) * 0.72, 0.16 + (i % 3) * 0.1, Math.cos(a) * 0.72], { r: [0, a + 0.35, (i % 2 - 0.5) * 0.35] }); }
    m.poe(bola(0.62, 14), '#eafff2', [0, 0.98, 0], { e: [1, 1.32, 1], brilho: 0.12, parte: P.cabeca, junta: [0, 0.2, 0] });
    [[0.3, 1.35, 0.44, 0.15], [-0.38, 1.05, 0.4, 0.18], [0.1, 0.72, 0.58, 0.13], [0.52, 0.86, 0.22, 0.12], [-0.12, 1.6, 0.3, 0.1]].forEach(([x, y, z, r]) => m.poe(bola(r, 7), '#4fe08a', [x, y, z], { e: [1, 1.1, 0.5], brilho: 0.5, parte: P.cabeca, junta: [0, 0.2, 0] })); return m.geo();
  },
  chave() {
    const m = new Modelo(), o = '#ffc93c';
    m.poe(rosca(0.26, 0.09, 14), o, [0, 0.55, 0], { brilho: 0.35, ...GIRA }); m.poe(tubo(0.07, 0.07, 0.85, 7), o, [0, -0.1, 0], { brilho: 0.35, ...GIRA }); m.poe(bola(0.1, 7), '#ff4f9a', [0, 0.55, 0], { brilho: 0.9, ...GIRA });
    [-0.42, -0.24].forEach((y, i) => m.poe(caixa(0.26 - i * 0.07, 0.1, 0.09), o, [0.15, y, 0], { brilho: 0.35, ...GIRA })); return m.geo();
  },
  cadeado() {
    const m = new Modelo(), f = '#8a8496';
    m.poe(caixa(1.9, 1.5, 0.6), '#c23a4e', [0, 0, 0], { brilho: 0.12 }); m.poe(rosca(0.66, 0.17, 18, Math.PI), f, [0, 0.74, 0]); m.poe(bola(0.23, 9), '#1c0d1f', [0, 0.1, 0.27]); m.poe(caixa(0.16, 0.5, 0.1), '#1c0d1f', [0, -0.2, 0.3]);
    m.par((l) => { for (const y of [-0.55, 0.55]) m.poe(bola(0.1, 6), '#ffd27a', [l * 0.76, y, 0.3], { brilho: 0.25 }); }); return m.geo();
  },
  pacto() { // a caveira que avisa: esse portal cobra um preço
    const m = new Modelo(), o = '#f3e8dc';
    m.poe(bola(0.5, 10), o, [0, 0.2, 0], { e: [1, 0.95, 0.95] }); m.poe(caixa(0.52, 0.34, 0.5), o, [0, -0.26, 0.08]); m.par((l) => { m.poe(bola(0.15, 7), '#ff2a3c', [l * 0.19, 0.14, 0.4], { brilho: 1 }); m.poe(cone(0.15, 0.7, 6), '#8a1f2e', [l * 0.46, 0.62, 0], { r: [0, 0, l * -0.55], brilho: 0.15 }); });
    for (let i = -1; i < 2; i++) m.poe(caixa(0.03, 0.2, 0.05), '#2a1210', [i * 0.12, -0.33, 0.33]); m.poe(pedra(0.07), '#2a1210', [0, -0.02, 0.48]); return m.geo();
  },
};
