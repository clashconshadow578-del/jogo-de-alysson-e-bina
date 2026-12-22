// As armas que flutuam em volta da Prilili e os tiros que têm corpo. A chave é o id usado em conteudo/armas.
// Cada desenho recebe (m, evo): a versão evoluída é outra arma, não só a mesma maior. Cabe numa caixa de 1 metro, centro na origem.
import { Modelo, bola, caixa, cone, cristal, rosca, folha, tubo, pedra } from '../construtor.js';
import { P } from '../lote.js';
import { liga, DEITA } from './pecas.js';

const O = [0, 0, 0], G = { parte: P.gira, junta: O }, ARCO = ['#ff3f4a', '#ff8a2a', '#ffe14d', '#4fe06a', '#38b0ff', '#6a5cff', '#c84fff'];
const deita = (m, a, b, h, c, z, op = {}, x = 0, y = 0, q = 10) => m.poe(tubo(a, b, h, q), c, [x, y, z], { r: DEITA, ...op });

export const ARMAS3D = {
  pistola(m, evo) {
    if (!evo) { m.poe(caixa(0.16, 0.2, 0.7), '#4a5068', [0, 0.1, 0]); m.poe(caixa(0.13, 0.36, 0.18), '#8a4f2a', [0, -0.15, -0.2], { r: [-0.25, 0, 0] }); m.poe(caixa(0.17, 0.05, 0.72), '#ffc93c', [0, 0.02, 0], { brilho: 0.2 }); deita(m, 0.05, 0.05, 0.16, '#17131c', 0.4, {}, 0, 0.12); return; }
    for (let i = 0; i < 6; i++) { const a = i * 1.047; deita(m, 0.05, 0.05, 0.75, '#c0c8d8', 0.25, G, Math.sin(a) * 0.13, 0.05 + Math.cos(a) * 0.13, 7); } deita(m, 0.24, 0.24, 0.12, '#ffc93c', 0.5, { brilho: 0.4 }, 0, 0.05); m.poe(caixa(0.34, 0.34, 0.5), '#3a3f4d', [0, 0.05, -0.3]); m.poe(caixa(0.2, 0.3, 0.3), '#c8401f', [0.24, -0.1, -0.3]); for (let i = 0; i < 5; i++) m.poe(tubo(0.03, 0.03, 0.18, 5), '#ffe14d', [0.36, -0.05 - i * 0.07, -0.3 + Math.sin(i) * 0.05], { r: DEITA, brilho: 0.5 });
  },
  escopeta(m, evo) {
    if (!evo) { m.par((l) => deita(m, 0.075, 0.075, 0.8, '#5a6270', 0.15, {}, l * 0.08, 0.08)); m.poe(caixa(0.2, 0.16, 0.34), '#8a4f2a', [0, -0.02, 0.1]); m.poe(caixa(0.13, 0.24, 0.5), '#6b3a1c', [0, -0.08, -0.42], { r: [0.25, 0, 0] }); return; }
    m.poe(caixa(0.34, 0.26, 0.6), '#8a2416', [0, 0.08, 0.05]); m.poe(caixa(0.32, 0.1, 0.42), '#c8401f', [0, 0.24, 0.42], { r: [-0.22, 0, 0] }); m.poe(caixa(0.3, 0.09, 0.4), '#6a1a10', [0, -0.06, 0.4], { r: [0.22, 0, 0] }); m.poe(bola(0.15, 8), '#ffb02e', [0, 0.08, 0.5], { brilho: 1.3 }); m.par((l) => { m.poe(cone(0.06, 0.34, 5), '#ffe0a0', [l * 0.15, 0.32, -0.1], { r: [-0.9, 0, 0] }); m.poe(bola(0.05, 6), '#ffe14d', [l * 0.16, 0.24, 0.3], { brilho: 1.2 }); for (let i = 0; i < 3; i++) m.poe(cone(0.03, 0.1, 4), '#ffffff', [l * 0.12, 0.17, 0.42 + i * 0.09], { r: [Math.PI, 0, 0] }); }); m.poe(caixa(0.14, 0.28, 0.45), '#4a1a16', [0, -0.08, -0.42], { r: [0.3, 0, 0] });
  },
  bazuca(m, evo) {
    if (!evo) { deita(m, 0.16, 0.16, 1.0, '#5f8a4a', 0); deita(m, 0.22, 0.17, 0.14, '#3f5f30', 0.5); deita(m, 0.17, 0.24, 0.16, '#3f5f30', -0.52); m.poe(caixa(0.09, 0.26, 0.12), '#2a2f38', [0, -0.24, 0.05]); m.poe(cone(0.13, 0.26, 8), '#ff3f5c', [0, 0, 0.66], { r: DEITA, brilho: 0.3 }); return; }
    deita(m, 0.3, 0.3, 0.9, '#d8322f', 0, {}, 0, 0, 12); m.poe(bola(0.3, 11), '#d8322f', [0, 0, 0.45]); for (const z of [-0.25, 0.25]) deita(m, 0.315, 0.315, 0.08, '#ffe14d', z, { brilho: 0.4 }, 0, 0, 12); m.par((l) => { m.poe(caixa(0.4, 0.05, 0.32), '#7a1a18', [l * 0.3, 0, -0.45]); m.poe(caixa(0.05, 0.4, 0.32), '#7a1a18', [0, l * 0.3, -0.45]); m.poe(bola(0.09, 6), '#ffffff', [l * 0.12, 0.14, 0.62]); m.poe(bola(0.05, 5), '#120a10', [l * 0.12, 0.14, 0.7]); }); m.poe(caixa(0.26, 0.05, 0.05), '#120a10', [0, -0.02, 0.72]);
  },
  drone(m, evo) {
    const c = evo ? '#ffe14d' : '#c8ff5a'; m.poe(bola(0.2, 9), '#3a4a2a', [0, 0, 0.12], { e: [1, 0.9, 1.1] }); m.poe(bola(0.24, 9), c, [0, -0.02, -0.2], { e: [0.9, 0.9, 1.2], brilho: 1.3 }); m.poe(bola(0.15, 8), '#2a3420', [0, 0.04, 0.36]);
    m.par((l) => { m.poe(bola(0.07, 6), '#ffffff', [l * 0.08, 0.08, 0.46]); m.poe(folha(0.65, 0.3, 0.03, 6), evo ? '#fff0a0' : '#e8ffc8', [l * 0.05, 0.12, 0.05], { r: [0.3, 0, l * -1.1], brilho: 0.5, parte: l < 0 ? P.asaE : P.asaD, junta: [l * 0.05, 0.12, 0.05] }); liga(m, [l * 0.05, 0.14, 0.44], [l * 0.16, 0.34, 0.56], 0.015, 0.01, '#2a3420', {}, 4); });
    if (evo) for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.78; m.poe(bola(0.11, 7), '#4fe06a', [Math.sin(a) * 0.12, 0.5 + Math.cos(a) * 0.12, 0], { e: [1, 1, 0.4], brilho: 0.7 }); }
  },
  raio(m, evo) {
    const c = evo ? '#c08aff' : '#ffe14d', z = (x, y, t) => { m.poe(caixa(0.2 * t, 0.5 * t, 0.12), c, [x + 0.07 * t, y + 0.24 * t, 0], { r: [0, 0, -0.4], brilho: 1 }); m.poe(caixa(0.3 * t, 0.12 * t, 0.12), c, [x, y, 0], { brilho: 1 }); m.poe(cone(0.13 * t, 0.55 * t, 4), c, [x - 0.05 * t, y - 0.28 * t, 0], { r: [Math.PI, 0, -0.35], brilho: 1 }); };
    if (!evo) { z(0, 0, 1); m.poe(rosca(0.42, 0.035, 16), '#8a9aff', O, { r: [1.2, 0, 0], brilho: 0.6, ...G }); return; } z(0, 0.05, 1.1); z(-0.38, -0.05, 0.7); z(0.38, -0.05, 0.7); m.poe(rosca(0.55, 0.05, 18), '#ffe14d', O, { r: [1.3, 0, 0], brilho: 0.9, ...G });
  },
  serras(m, evo) {
    const c = evo ? '#ff5a4a' : '#d5dbe4', n = evo ? 12 : 9; m.poe(tubo(0.4, 0.4, 0.07, 14), evo ? '#efe4c8' : '#d5dbe4', O, G); for (let i = 0; i < n; i++) { const a = i / n * 6.283; m.poe(cone(0.1, 0.28, 3), c, [Math.sin(a) * 0.46, 0, Math.cos(a) * 0.46], { r: [1.571, a + 0.5, 0], brilho: evo ? 0.4 : 0, ...G }); } m.poe(tubo(0.14, 0.14, 0.14, 8), evo ? '#8a1c30' : '#ff3f92', O, { brilho: 0.5, ...G });
    if (evo) { m.poe(bola(0.17, 8), '#efe4c8', [0, 0.14, 0], G); m.par((l) => m.poe(bola(0.05, 5), '#ff2f3c', [l * 0.07, 0.18, 0.13], { brilho: 1.2, ...G })); }
  },
  gelo(m, evo) {
    for (let i = 0; i < 6; i++) { const a = i * 1.047, x = Math.sin(a), y = Math.cos(a); m.poe(caixa(0.07, 0.42, 0.07), '#dff8ff', [x * 0.24, y * 0.24, 0], { r: [0, 0, -a], brilho: 0.6, ...(evo ? {} : {}) }); m.poe(cristal(0.1), '#7cd8ff', [x * 0.48, y * 0.48, 0], { brilho: 0.8 }); m.par((l) => m.poe(caixa(0.045, 0.18, 0.05), '#ffffff', [x * 0.33 + Math.cos(a) * l * 0.07, y * 0.33 - Math.sin(a) * l * 0.07, 0], { r: [0, 0, -a - l * 0.8], brilho: 0.6 })); }
    m.poe(cristal(evo ? 0.24 : 0.13), '#ffffff', O, { brilho: 1, ...G }); if (evo) for (let i = 0; i < 8; i++) { const a = i * 0.785 + 0.39; m.poe(cristal(1), i % 2 ? '#5cc8ff' : '#c8f4ff', [Math.sin(a) * 0.62, Math.cos(a) * 0.62, 0], { e: [0.08, 0.24, 0.08], r: [0, 0, -a], brilho: 0.7 }); }
  },
  laser(m, evo) {
    const c = evo ? '#ff2f3c' : '#ff4fc0'; m.poe(caixa(0.24, 0.24, 0.6), '#dfe4f0', [0, 0, -0.08]); deita(m, 0.09, 0.13, 0.4, '#7c86b0', 0.38); [0.24, 0.36, 0.48].forEach((z, i) => deita(m, 0.17 - i * 0.03, 0.17 - i * 0.03, 0.04, c, z, { brilho: 1 })); m.poe(bola(0.08, 8), c, [0, 0, 0.62], { brilho: 1.4 }); m.poe(caixa(0.1, 0.24, 0.12), '#3a3f5a', [0, -0.22, -0.15], { r: [-0.2, 0, 0] });
    if (evo) { m.poe(bola(0.24, 9), '#efe4c8', [0, 0.26, -0.05]); m.poe(caixa(0.22, 0.13, 0.2), '#efe4c8', [0, 0.12, 0.04]); m.par((l) => { m.poe(bola(0.07, 6), c, [l * 0.09, 0.28, 0.17], { brilho: 1.4 }); m.poe(cone(0.06, 0.3, 5), '#5a1420', [l * 0.2, 0.46, -0.08], { r: [0, 0, l * -0.4] }); }); }
  },
  bumerangue(m, evo) {
    if (!evo) { m.poe(caixa(0.72, 0.1, 0.2), '#ff9d2e', [0.24, 0, 0], { r: [0, 0.6, 0], brilho: 0.4, ...G }); m.poe(caixa(0.72, 0.1, 0.2), '#ffe14d', [-0.24, 0, 0], { r: [0, -0.6, 0], brilho: 0.4, ...G }); return; }
    m.poe(bola(0.18, 8), '#3a1030', O, G); m.par((l) => { m.poe(folha(0.8, 0.44, 0.06, 6), '#8a1040', [l * 0.1, 0, 0], { r: [1.571, 0, l * -1.35], brilho: 0.35, ...G }); m.poe(folha(0.6, 0.34, 0.06, 6), '#ff2f5c', [l * 0.14, 0.01, 0.06], { r: [1.571, 0, l * -1.8], brilho: 0.6, ...G }); m.poe(folha(0.24, 0.14, 0.06, 5), '#3a1030', [l * 0.08, 0.12, 0], { r: [0, 0, l * -0.3], ...G }); m.poe(bola(0.045, 5), '#ffe14d', [l * 0.07, 0.06, 0.16], { brilho: 1.3, ...G }); m.poe(cone(0.03, 0.11, 4), '#ffffff', [l * 0.05, -0.08, 0.16], { r: [Math.PI, 0, 0], ...G }); });
  },
  bolhas(m, evo) {
    if (!evo) { liga(m, [0, -0.5, 0], [0, -0.02, 0], 0.04, 0.035, '#ff7ab8'); m.poe(rosca(0.24, 0.04, 16), '#ffb8da', [0, 0.22, 0], { brilho: 0.4 }); m.poe(bola(0.2, 10), '#a8f0ff', [0, 0.22, 0], { e: [1, 1, 0.25], brilho: 0.6 }); return; }
    m.poe(tubo(0.42, 0.32, 0.34, 14), '#ffffff', [0, -0.15, 0]); m.poe(rosca(0.42, 0.05, 16), '#ffd0e8', [0, 0.02, 0], { r: DEITA }); m.par((l) => m.poe(bola(0.08, 6), '#ffc93c', [l * 0.26, -0.36, 0.1], { brilho: 0.3 })); for (let i = 0; i < 9; i++) { const a = i * 2.4; m.poe(bola(0.12 + (i % 3) * 0.045, 8), ['#ffffff', '#c8f4ff', '#ffd0ec'][i % 3], [Math.sin(a) * 0.27, 0.1 + (i % 4) * 0.08, Math.cos(a) * 0.27], { brilho: 0.4 }); } m.poe(bola(0.1, 7), '#ffe14d', [0, 0.46, 0.05]); m.poe(bola(0.07, 6), '#ffe14d', [0, 0.58, 0.09]); m.poe(cone(0.03, 0.08, 4), '#ff8a2a', [0, 0.57, 0.19], { r: DEITA });
  },
  galinha(m, evo) {
    const b = evo ? '#e8ff9a' : '#ffffff', br = evo ? 0.35 : 0.05; m.poe(bola(0.3, 10), b, [0, 0, -0.04], { e: [0.95, 0.95, 1.2], brilho: br }); m.poe(bola(0.17, 9), b, [0, 0.32, 0.22], { brilho: br, parte: P.cabeca, junta: [0, 0.1, 0.1] }); const h = { parte: P.cabeca, junta: [0, 0.1, 0.1] };
    m.poe(cone(0.06, 0.18, 5), '#ffa52e', [0, 0.31, 0.43], { r: DEITA, ...h }); for (let i = 0; i < 3; i++) m.poe(bola(0.055, 6), '#e0202e', [0, 0.5 - i * 0.02, 0.28 - i * 0.07], { brilho: 0.2, ...h }); m.poe(bola(0.05, 5), '#e0202e', [0, 0.2, 0.37], h);
    m.par((l) => { m.poe(bola(0.05, 6), '#ff3f1a', [l * 0.1, 0.37, 0.33], { brilho: 0.6, ...h }); m.poe(folha(0.42, 0.26, 0.07, 6), evo ? '#c8f060' : '#e8e4f0', [l * 0.26, 0.08, 0.06], { r: [-1.9, 0, l * 0.3], parte: P.pata, junta: [l * 0.26, 0.08, l * 0.1] }); m.poe(tubo(0.025, 0.025, 0.24, 4), '#ffa52e', [l * 0.11, -0.36, 0], { parte: l < 0 ? P.pernaE : P.pernaD, junta: [l * 0.11, -0.24, 0] }); m.poe(caixa(0.12, 0.03, 0.16), '#ffa52e', [l * 0.11, -0.48, 0.04], { parte: l < 0 ? P.pernaE : P.pernaD, junta: [l * 0.11, -0.24, 0] }); });
    for (let i = -1; i < 2; i++) m.poe(folha(0.34, 0.16, 0.05, 5), b, [0, 0.1, -0.34], { r: [-0.75, i * 0.5, 0], brilho: br });
    if (!evo) { m.poe(bola(0.13, 8), '#211d2a', [0, 0.36, -0.14]); m.poe(tubo(0.015, 0.015, 0.13, 4), '#d8c39a', [0, 0.52, -0.14]); m.poe(bola(0.05, 6), '#ffb02e', [0, 0.6, -0.14], { brilho: 1.4 }); } else { m.poe(tubo(0.15, 0.15, 0.34, 10), '#ffe14d', [0, 0.3, -0.22], { r: DEITA, brilho: 0.3 }); for (let i = 0; i < 3; i++) m.poe(cone(0.08, 0.13, 3), '#1a1a1a', [Math.sin(i * 2.094) * 0.07, 0.3 + Math.cos(i * 2.094) * 0.07, -0.4], { r: [0, 0, -i * 2.094 + Math.PI] }); m.poe(rosca(0.42, 0.025, 16), '#9aff3c', [0, 0, -0.04], { r: [1.2, 0, 0], brilho: 1.2, ...G }); }
  },
  estrelas(m, evo) {
    const c = evo ? '#ffc227' : '#ffe98a'; for (let i = 0; i < 5; i++) { const a = i * 1.2566; m.poe(cone(0.18, 0.5, 4), c, [Math.sin(a) * 0.27, Math.cos(a) * 0.27, 0], { r: [0, 0, -a], e: [1, 1, 0.5], brilho: 0.9 }); } m.poe(bola(0.22, 9), '#fff6c0', O, { e: [1, 1, 0.5], brilho: 0.9 }); m.par((l) => m.poe(bola(0.045, 5), '#5a3a10', [l * 0.08, 0.04, 0.12]));
    if (evo) for (let i = 0; i < 7; i++) { const a = i * 0.9; m.poe(tubo(0.11, 0.11, 0.04, 10), '#ffc227', [Math.sin(a) * 0.62, (i % 3 - 1) * 0.12, Math.cos(a) * 0.62], { r: [1.571, a, 0], brilho: 0.6, ...G }); } else for (let i = 0; i < 3; i++) m.poe(folha(0.6 - i * 0.1, 0.13, 0.03, 5), ['#ff9ad0', '#7cf0ff', '#ffe14d'][i], [-0.12 + i * 0.12, 0.2, -0.12], { r: [-0.6, 0, (i - 1) * -0.4], brilho: 0.7 });
  },
  chinelo(m, evo) {
    const c = evo ? '#ffc93c' : '#38b0ff', t = evo ? '#ff3f5c' : '#ffe14d', br = evo ? 0.45 : 0.1; m.poe(bola(0.26, 11), c, [0, 0, 0.26], { e: [1, 0.24, 1.15], brilho: br }); m.poe(caixa(0.42, 0.11, 0.5), c, [0, 0, -0.02], { brilho: br }); m.poe(bola(0.22, 10), c, [0, 0, -0.28], { e: [1, 0.26, 1], brilho: br }); m.poe(caixa(0.36, 0.03, 0.75), evo ? '#fff0a8' : '#9adcff', [0, 0.06, 0]);
    m.par((l) => liga(m, [l * 0.2, 0.05, -0.05], [0, 0.17, 0.26], 0.04, 0.035, t, { brilho: 0.4 }, 5)); m.poe(tubo(0.03, 0.03, 0.14, 5), t, [0, 0.1, 0.28], { brilho: 0.4 }); if (evo) { m.poe(rosca(0.6, 0.03, 20), '#ffe98a', O, { r: [1.571, 0, 0], brilho: 1.2, ...G }); m.par((l) => m.poe(folha(0.6, 0.28, 0.04, 6), '#ffffff', [l * 0.2, 0.06, -0.1], { r: [-0.5, 0, l * -1.0], brilho: 0.6, parte: P.pata, junta: [l * 0.2, 0.06, l * 0.2] })); }
  },
  grito(m, evo) {
    if (!evo) { m.poe(tubo(0.36, 0.1, 0.55, 12), '#ff5a8a', [0, 0.02, 0.2], { r: DEITA }); m.poe(rosca(0.36, 0.04, 16), '#ffe14d', [0, 0.02, 0.48], { brilho: 0.4 }); deita(m, 0.12, 0.12, 0.22, '#ffffff', -0.18, {}, 0, 0.02); m.poe(caixa(0.08, 0.24, 0.1), '#c8305c', [0, -0.18, -0.1], { r: [-0.2, 0, 0] }); m.poe(bola(0.12, 8), '#ff9ab8', [0, 0.02, 0.36], { brilho: 0.7 }); return; }
    m.poe(bola(0.25, 12), '#dfe4f0', [0, 0.3, 0.05]); m.poe(rosca(0.25, 0.035, 14), '#ffc93c', [0, 0.26, 0.05], { r: DEITA, brilho: 0.5 }); m.poe(tubo(0.15, 0.08, 0.6, 10), '#3a1f5a', [0, -0.12, 0.02]); ARCO.forEach((c, i) => m.poe(rosca(0.1, 0.018, 9), c, [0, 0.08 - i * 0.07, 0.02], { r: DEITA, brilho: 1 })); m.par((l) => { m.poe(caixa(0.3, 0.44, 0.22), '#2a2438', [l * 0.5, -0.05, -0.05]); m.poe(tubo(0.11, 0.11, 0.04, 12), '#ff5af0', [l * 0.5, -0.12, 0.08], { r: DEITA, brilho: 0.9, parte: P.mola, junta: [l * 0.5, -0.12, 0] }); m.poe(tubo(0.06, 0.06, 0.04, 10), '#7cf0ff', [l * 0.5, 0.08, 0.08], { r: DEITA, brilho: 0.9 }); });
  },
  arcoiris(m, evo) {
    for (const k of evo ? [0, 1] : [0]) ARCO.forEach((c, i) => m.poe(rosca(0.5 - i * 0.045, 0.026, 18, 3.1416), c, [0, -0.1 - k * 0.02, k ? -0.14 : 0.04], { r: [0, k ? 0.9 : 0, 0], brilho: 0.8 })); m.par((l) => { for (const [x, y, t] of [[0, 0, 0.15], [0.13, -0.03, 0.11], [-0.12, -0.03, 0.12]]) m.poe(bola(t, 8), '#ffffff', [l * 0.36 + x, -0.16 + y, 0.02], { brilho: 0.3 }); }); if (evo) { m.poe(cone(0.05, 0.5, 6), '#fff0c0', [0, 0.62, 0], { brilho: 0.9 }); m.poe(cristal(0.12), '#ffffff', [0, 0.36, 0.1], { brilho: 1.3, ...G }); }
  },
  buraco(m, evo) {
    m.poe(bola(0.27, 14), '#05030c', O); [[0.42, 0.045, evo ? '#ff5a2a' : '#9a5cff'], [0.54, 0.03, evo ? '#ffb02e' : '#ff7af0'], [0.64, 0.018, evo ? '#ffe98a' : '#7cf0ff']].forEach(([r, t, c]) => m.poe(rosca(r, t, 24), c, O, { r: [1.25, 0, 0], brilho: 1.1, ...G }));
    if (evo) { for (let i = 0; i < 6; i++) { const a = i * 1.047; m.poe(pedra(0.07), '#8a6a5a', [Math.sin(a) * 0.72, Math.cos(a) * 0.14, Math.cos(a) * 0.7], G); } m.poe(bola(0.1, 8), '#ff3f1a', [0, 0, 0.24], { brilho: 1.4 }); } else m.poe(tubo(0.2, 0.26, 0.12, 9), '#8a5a34', [0, -0.42, 0]);
  },
};
// tiros que têm corpo próprio, além das armas acima
export const TIROS3D = {
  foguete(m) { deita(m, 0.13, 0.13, 0.5, '#e9e2d8', 0, {}, 0, 0, 7); m.poe(cone(0.14, 0.26, 7), '#ff3f5c', [0, 0, 0.36], { r: DEITA, brilho: 0.2 }); m.poe(caixa(0.44, 0.04, 0.16), '#ff3f5c', [0, 0, -0.2]); m.poe(caixa(0.04, 0.44, 0.16), '#ff3f5c', [0, 0, -0.2]); },
  pintinho(m) { m.poe(bola(0.24, 9), '#ffe14d', [0, 0, 0], { brilho: 0.3 }); m.poe(bola(0.17, 8), '#ffe14d', [0, 0.24, 0.1], { brilho: 0.3 }); m.poe(cone(0.05, 0.12, 4), '#ff8a2a', [0, 0.23, 0.29], { r: DEITA }); m.par((l) => { m.poe(bola(0.035, 5), '#120a10', [l * 0.08, 0.28, 0.24]); m.poe(folha(0.24, 0.16, 0.05, 5), '#ffc93c', [l * 0.2, 0.02, 0], { r: [-1.8, 0, l * 0.4], parte: P.pata, junta: [l * 0.2, 0, l * 0.1] }); m.poe(tubo(0.02, 0.02, 0.16, 4), '#ff8a2a', [l * 0.08, -0.28, 0], { parte: l < 0 ? P.pernaE : P.pernaD, junta: [l * 0.08, -0.2, 0] }); }); },
  aranhinha(m) { m.poe(bola(0.2, 9), '#4b2352', [0, 0.2, -0.12]); m.poe(bola(0.13, 8), '#6a3474', [0, 0.18, 0.14]); m.poe(cristal(0.08), '#ff4f9a', [0, 0.38, -0.12], { brilho: 1 }); m.par((l) => { m.poe(bola(0.035, 5), '#ff4f9a', [l * 0.06, 0.24, 0.25], { brilho: 1.2 }); for (let i = 0; i < 4; i++) { const z = 0.2 - i * 0.12, j = { parte: P.pata, junta: [l * 0.1, 0.18, z] }; liga(m, [l * 0.1, 0.18, z], [l * 0.34, 0.36, z * 1.5], 0.025, 0.02, '#2b1230', j, 4); liga(m, [l * 0.34, 0.36, z * 1.5], [l * 0.48, 0, z * 2], 0.02, 0.006, '#2b1230', j, 4); } }); },
  pedregulho(m) { m.poe(pedra(0.95), '#7b7f8c', [0, 0, 0], { parte: P.pernaE, junta: O }); for (let i = 0; i < 5; i++) { const a = i * 1.26; m.poe(caixa(0.12, 0.4, 0.05), '#3cf0d0', [Math.sin(a) * 0.86, Math.cos(a * 2) * 0.3, Math.cos(a) * 0.86], { r: [0, a, 0.4], brilho: 1, parte: P.pernaE, junta: O }); } },
};
const monta = (fn, evo) => { const m = new Modelo(); fn(m, evo); return m.geo(); };
export const modeloArma = (id, evo) => monta(ARMAS3D[id], evo);
export const modeloTiro = (id) => monta(TIROS3D[id]);
