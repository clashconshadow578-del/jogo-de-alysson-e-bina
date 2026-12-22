// As peças dos conjuntos novos: concha, nuvem, coral, doce, estrela e os itens secretos.
// Mesmas regras de itens.js: cada desenho recebe (m, cor da raridade, raridade de 0 a 4).
import { bola, caixa, cone, tubo, rosca, folha, pedra, cristal } from '../construtor.js';
import { P } from '../lote.js';
import { CAB, DEITA, asa, PUNHO, luz, liga, aponta, gema, espinhos, cano, cabo } from './pecas.js';

const concha = {
  cabeca(m, c, r) { // um siri de verdade agarrado na cabeça
    m.poe(bola(0.3, 10), '#ff6a3c', [0, 1.98, -0.04], { e: [1.3, 0.62, 1], ...CAB }); m.poe(bola(0.25, 8), '#ffd0a0', [0, 1.9, 0.02], { e: [1.3, 0.5, 1], ...CAB });
    m.par((l) => {
      m.poe(tubo(0.02, 0.02, 0.17, 4), '#ff6a3c', [l * 0.12, 2.2, 0.1], CAB); m.poe(bola(0.07, 6), '#ffffff', [l * 0.12, 2.3, 0.1], CAB); m.poe(bola(0.04, 5), c, [l * 0.12, 2.3, 0.16], { brilho: luz(r), ...CAB }); m.poe(bola(0.04, 5), c, [l * 0.12, 2.3, 0.04], { brilho: luz(r), ...CAB });
      liga(m, [l * 0.32, 1.98, 0], [l * 0.56, 2.16, 0.05], 0.045, 0.045, '#c8401f', CAB, 5); m.poe(bola(0.12, 7), '#ff6a3c', [l * 0.62, 2.24, 0.05], { e: [1, 1.2, 0.8], ...CAB }); m.poe(cone(0.055, 0.24 + r * 0.03, 4), c, [l * 0.67, 2.44, 0.05], { r: [0, 0, l * 0.2], brilho: luz(r), ...CAB }); m.poe(cone(0.045, 0.18, 4), '#ffb08a', [l * 0.55, 2.4, 0.05], { r: [0, 0, l * -0.25], ...CAB });
      for (let i = 0; i < 3; i++) liga(m, [l * 0.3, 1.92, 0.12 - i * 0.14], [l * 0.5, 1.74, 0.14 - i * 0.18], 0.028, 0.01, '#c8401f', CAB, 4);
    });
  },
  corpo(m, c, r) { // boia de patinho
    m.poe(rosca(0.36, 0.14, 18), '#ffd83c', [0, 0.9, 0], { r: DEITA, brilho: 0.05 }); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + 0.5; m.poe(bola(0.055, 6), c, [Math.sin(a) * 0.44, 0.98, Math.cos(a) * 0.44], { brilho: luz(r) }); }
    m.poe(tubo(0.09, 0.12, 0.24, 7), '#ffd83c', [0, 1.05, 0.42], { r: [0.2, 0, 0] }); m.poe(bola(0.15, 9), '#ffd83c', [0, 1.24, 0.47], { brilho: 0.05 }); m.poe(cone(0.08, 0.16, 6), '#ff8a2a', [0, 1.21, 0.64], { r: DEITA, e: [1.2, 1, 0.6] });
    m.par((l) => { m.poe(bola(0.03, 5), '#120a10', [l * 0.07, 1.29, 0.59]); m.poe(folha(0.3, 0.2, 0.06, 6), '#ffc21f', [l * 0.45, 0.94, 0], { r: [-1.2, l * 0.5, 0] }); }); m.poe(folha(0.24, 0.2, 0.08, 6), '#ffd83c', [0, 0.98, -0.46], { r: [-0.7, 0, 0] }); if (r > 1) gema(m, [0, 1.12, -0.24], c, 0.07, r);
  },
  asas(m, c, r) { // leques de vieira
    m.par((l) => { const o = asa(l), n = 5 + (r > 1 ? 2 : 0); for (let i = 0; i < n; i++) { const a = 0.35 + i * (1.75 / n), h = 0.95 + Math.sin((i + 0.5) / n * 3.14) * 0.42, f = [l * (0.08 + Math.sin(a) * h), 1.05 + Math.cos(a) * h, -0.38]; m.poe(folha(+h.toFixed(2), 0.34, 0.07, 6), i % 2 ? '#ffe3d2' : '#ff9ab0', PUNHO(l), { r: aponta(PUNHO(l), f), brilho: 0.08, ...o }); m.poe(bola(0.055 + r * 0.006, 6), c, f, { brilho: luz(r), ...o }); } m.poe(bola(0.13, 8), '#fff6ff', [l * 0.16, 1.08, -0.3], { brilho: 0.35, ...o }); });
  },
  mao(m, c, r) {
    m.poe(tubo(0.09, 0.075, 0.5, 8), '#7c8898', [0.3, 1.1, 0.6], { r: DEITA }); cabo(m, '#3a4450'); for (const z of [0.42, 0.6]) m.poe(rosca(0.1, 0.022, 10), c, [0.3, 1.1, z], { brilho: luz(r) });
    m.poe(bola(0.13, 8), '#ff6a3c', [0.3, 1.1, 0.88]); for (const l of [-1, 1]) { liga(m, [0.3 + l * 0.08, 1.1, 0.9], [0.3 + l * 0.24, 1.1, 1.08], 0.06, 0.06, '#c8401f', {}, 6); m.poe(cone(0.075, 0.34 + r * 0.02, 5), '#ff6a3c', [0.3 + l * 0.17, 1.1, 1.24], { r: [1.571, l * -0.35, 0] }); m.poe(cone(0.03, 0.1, 4), c, [0.3 + l * 0.13, 1.1, 1.18], { r: [1.571, l * -1.4, 0], brilho: luz(r) }); }
  },
};
const nuvem = {
  cabeca(m, c, r) { // bobes de cabelo com nuvenzinha
    for (let i = 0; i < 5; i++) { const a = (i / 4 - 0.5) * 2.1, x = Math.sin(a) * 0.36, y = 1.62 + Math.cos(a) * 0.36; m.poe(tubo(0.085, 0.085, 0.3, 9), i % 2 ? '#ff7ab8' : '#ffa8d4', [x, y, 0], { r: DEITA, ...CAB }); for (const z of [-0.15, 0.15]) m.poe(rosca(0.08, 0.02, 9), c, [x, y, z], { brilho: luz(r), ...CAB }); }
    for (const [x, y, t] of [[0, 2.36, 0.19], [0.18, 2.32, 0.14], [-0.18, 2.32, 0.14]]) m.poe(bola(t, 8), '#e8ecff', [x, y, -0.02], { brilho: 0.2, parte: P.mola, junta: [0, 2, 0] }); if (r > 0) m.par((l) => m.poe(cone(0.045, 0.22, 3), '#ffe14d', [l * 0.1, 2.12, 0.02], { r: [Math.PI, 0, 0], brilho: 1, parte: P.mola, junta: [0, 2, 0] }));
  },
  corpo(m, c, r) { // robe fofinho
    m.poe(tubo(0.23, 0.37, 0.62, 12), '#c4ccf4', [0, 0.86, 0]); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; m.poe(bola(0.12, 7), '#ffffff', [Math.sin(a) * 0.35, 0.56, Math.cos(a) * 0.35], { brilho: 0.15 }); } for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; m.poe(bola(0.095, 7), '#ffffff', [Math.sin(a) * 0.19, 1.19, Math.cos(a) * 0.16], { brilho: 0.15 }); }
    m.poe(rosca(0.29, 0.035, 14), c, [0, 0.86, 0], { r: DEITA, brilho: luz(r) }); for (const z of [0.31, -0.31]) { m.poe(cristal(0.075), '#ffe14d', [0, 0.98, z * 0.85], { e: [0.7, 1.5, 0.5], brilho: 0.9 }); m.par((l) => m.poe(folha(0.24, 0.12, 0.05, 5), c, [0, 0.86, z], { r: [Math.PI, 0, l * 0.4], brilho: luz(r) })); }
  },
  asas(m, c, r) { // asas de anjo com penas em camadas
    m.par((l) => { const o = asa(l), E = [l * 0.6, 1.72, -0.28]; liga(m, PUNHO(l), E, 0.08, 0.07, '#ffffff', o); for (let k = 0; k < 2; k++) for (let i = 0; i < 6 + (r > 1); i++) { const t = i / 6, p = [l * (0.12 + t * 0.95), 1.16 + Math.sin(t * 1.9) * 0.62, -0.3 - k * 0.04], h = (0.85 - k * 0.32) * (0.6 + t * 0.6); m.poe(folha(+h.toFixed(2), 0.22, 0.035, 5), k ? '#dfe8ff' : '#ffffff', p, { r: [Math.PI, 0, l * (0.15 - t * 0.75)], brilho: 0.18, ...o }); if (!k && i % 2) gema(m, [p[0] + l * t * h * 0.5, p[1] - h * 0.86, p[2] - 0.02], c, 0.045 + r * 0.006, r, o); } });
  },
  mao(m, c, r) { // harpa elétrica
    liga(m, [0.3, 0.92, 0.42], [0.3, 1.72, 0.5], 0.05, 0.035, '#ffd36a'); liga(m, [0.3, 1.72, 0.5], [0.3, 1.62, 1.02], 0.045, 0.03, '#ffd36a'); liga(m, [0.3, 0.92, 0.42], [0.3, 1.58, 1.02], 0.04, 0.03, '#e0a83a'); for (let i = 0; i < 5; i++) { const t = (i + 1) / 6; liga(m, [0.3, 0.92 + t * 0.66, 0.42 + t * 0.6], [0.3, 1.72 - t * 0.1, 0.5 + t * 0.5], 0.01, 0.01, c, { brilho: luz(r) + 0.3 }, 3); } gema(m, [0.3, 1.8, 0.5], c, 0.09, r); m.poe(bola(0.07, 7), '#ffe14d', [0.3, 1.62, 1.04], { brilho: 0.9 });
  },
};
const coral = {
  cabeca(m, c, r) { // polvinho dormindo na cabeça
    const o = { parte: P.mola, junta: [0, 1.85, 0] }; m.poe(bola(0.3, 11), '#c23a8a', [0, 2.12, -0.02], { e: [1, 1.05, 1], ...o }); m.par((l) => { for (const z of [0.24, -0.28]) { m.poe(bola(0.08, 7), '#ffe9a0', [l * 0.12, 2.1, z], o); m.poe(caixa(0.09, 0.03, 0.04), '#1a0818', [l * 0.12, 2.1, z + Math.sign(z) * 0.065], o); } });
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, k = [Math.sin(a) * 0.4, 1.84, Math.cos(a) * 0.4], f = [Math.sin(a + 0.3) * 0.5, 1.6 + (i % 2) * 0.08, Math.cos(a + 0.3) * 0.46]; liga(m, [Math.sin(a) * 0.22, 1.98, Math.cos(a) * 0.22], k, 0.075, 0.055, '#a02a74', CAB, 5); liga(m, k, f, 0.055, 0.02, '#c23a8a', CAB, 5); m.poe(bola(0.04, 5), c, f, { brilho: luz(r), ...CAB }); }
  },
  corpo(m, c, r) { // escafandro
    m.poe(bola(0.27, 12), '#d8a040', [0, 1.02, 0], { e: [1, 1.05, 0.92] }); m.poe(rosca(0.22, 0.05, 16), '#a87420', [0, 1.2, 0], { r: DEITA }); for (const z of [0.25, -0.25]) { m.poe(rosca(0.12, 0.03, 12), '#a87420', [0, 1.02, z]); m.poe(bola(0.1, 9), c, [0, 1.02, z * 0.92], { e: [1, 1, 0.5], brilho: luz(r) }); }
    m.par((l) => { m.poe(bola(0.12, 8), '#d8a040', [l * 0.27, 1.16, 0]); m.poe(tubo(0.09, 0.09, 0.4, 9), '#5a7088', [l * 0.12, 0.98, -0.33]); m.poe(bola(0.09, 7), c, [l * 0.12, 1.2, -0.33], { brilho: luz(r) }); });
  },
  asas(m, c, r) { // barbatanas de peixe-leão
    m.par((l) => { const o = asa(l), n = 5 + (r > 1); for (let i = 0; i < n; i++) { const a = 0.4 + i * 0.36, h = 1.25 - Math.abs(i - 2) * 0.12, f = [l * (0.08 + Math.sin(a) * h), 1.05 + Math.cos(a) * h, -0.4]; liga(m, PUNHO(l), f, 0.035, 0.014, '#ff7a5a', o, 5); m.poe(folha(+(h * 0.88).toFixed(2), 0.4, 0.025, 6), i % 2 ? '#38c8c0' : '#2a9ad0', PUNHO(l), { r: aponta(PUNHO(l), [f[0], f[1] - 0.16, f[2] + 0.04]), brilho: 0.15, ...o }); m.poe(bola(0.05 + r * 0.007, 6), c, f, { brilho: luz(r), ...o }); } });
  },
  mao(m, c, r) { // tridente
    m.poe(tubo(0.032, 0.04, 1.35, 7), '#ff8a6a', [0.3, 1.1, 0.72], { r: DEITA }); for (const z of [0.3, 0.62, 0.94]) m.poe(rosca(0.05, 0.02, 8), c, [0.3, 1.1, z], { brilho: luz(r) }); m.poe(caixa(0.42, 0.07, 0.07), '#ffb08a', [0.3, 1.1, 1.38]); for (const l of [-1, 0, 1]) { m.poe(cone(0.05, 0.42 + (l ? 0 : 0.14), 5), '#ffd0b0', [0.3 + l * 0.19, 1.1, 1.62], { r: DEITA, brilho: 0.15 }); m.poe(cristal(0.055), c, [0.3 + l * 0.19, 1.1, 1.84 + (l ? 0 : 0.1)], { brilho: luz(r) }); } m.par((l) => m.poe(bola(0.05, 6), '#ff5a7a', [0.3 + l * 0.06, 1.16, 0.5]));
  },
};
const doce = {
  cabeca(m, c, r) { // cupcake com cereja
    m.poe(tubo(0.33, 0.25, 0.22, 12), '#5ac8d8', [0, 1.95, -0.03], CAB); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; m.poe(tubo(0.02, 0.018, 0.23, 4), '#d8f6fa', [Math.sin(a) * 0.3, 1.95, Math.cos(a) * 0.3 - 0.03], CAB); }
    m.poe(bola(0.36, 11), '#ffb0dc', [0, 2.1, -0.03], { e: [1, 0.5, 1], ...CAB }); m.poe(bola(0.25, 10), '#ff94cc', [0, 2.25, -0.03], { e: [1, 0.55, 1], ...CAB }); m.poe(bola(0.12, 9), '#e01f3c', [0, 2.42, -0.03], { brilho: 0.35, ...CAB }); m.poe(tubo(0.012, 0.012, 0.18, 4), '#4f8a2a', [0.04, 2.58, -0.03], { r: [0, 0, -0.4], ...CAB });
    for (let i = 0; i < 6 + r; i++) { const a = i * 2.4; m.poe(caixa(0.03, 0.09, 0.03), c, [Math.sin(a) * 0.32, 2.14 + (i % 3) * 0.04, Math.cos(a) * 0.32 - 0.03], { r: [a, 0, 1], brilho: luz(r), ...CAB }); }
  },
  corpo(m, c, r) { // vestido em camadas de glacê
    for (let k = 0; k < 3; k++) { const y = 0.98 - k * 0.17, q = 0.25 + k * 0.08; m.poe(tubo(q - 0.05, q, 0.16, 14), k % 2 ? '#fff0f8' : '#ff9ed2', [0, y, 0]); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + k * 0.35; m.poe(bola(0.055, 6), i % 3 ? '#ffffff' : c, [Math.sin(a) * q, y - 0.08, Math.cos(a) * q], { brilho: i % 3 ? 0.1 : luz(r) }); } }
    m.par((l) => m.poe(bola(0.12, 8), '#ffd0ea', [l * 0.23, 1.17, 0], { brilho: 0.1 })); for (const z of [0.23, -0.23]) m.par((l) => m.poe(folha(0.2, 0.16, 0.06, 6), c, [0, 1.1, z], { r: [0, 0, l * -1.4], brilho: luz(r) }));
  },
  asas(m, c, r) { // nuvens de algodão-doce no palito
    m.par((l) => { const o = asa(l); liga(m, PUNHO(l), [l * 1.15, 1.75, -0.36], 0.03, 0.025, '#fff6e4', o, 5); [[0.45, 1.42, 0.24, 0], [0.8, 1.7, 0.28, 1], [1.16, 1.82, 0.23, 0], [0.7, 1.22, 0.22, 1], [1.08, 1.45, 0.24, 0], [0.42, 1.08, 0.16, 1], [1.35, 1.6, 0.16, 1]].slice(0, 5 + Math.min(2, r)).forEach(([x, y, t, k]) => m.poe(bola(t, 9), k ? '#ff9ede' : '#9ae0ff', [l * x, y, -0.36], { e: [1, 0.9, 0.6], brilho: 0.2, ...o })); for (let i = 0; i < 3 + r; i++) { const a = i * 1.9; gema(m, [l * (0.85 + Math.sin(a) * 0.42), 1.5 + Math.cos(a) * 0.32, -0.56], c, 0.045, r, o); } });
  },
  mao(m, c, r) { // pirulito
    liga(m, [0.3, 0.9, 0.4], [0.3, 1.5, 0.95], 0.028, 0.028, '#ffffff'); const p = [0.3, 1.68, 1.1], g = { r: [0.75, 0, 0] }; m.poe(tubo(0.3, 0.3, 0.09, 18), '#ff5aa8', p, { ...g, r: [0.75, 0, 0] }); for (let i = 0; i < 3; i++) m.poe(rosca(0.08 + i * 0.085, 0.026, 16), i % 2 ? c : '#ffffff', p, { r: [0.75 + 1.571, 0, 0], e: [1, 1, 2.2], brilho: i % 2 ? luz(r) : 0.2 }); m.par((l) => m.poe(folha(0.22, 0.15, 0.05, 6), c, [0.3, 1.46, 0.92], { r: [0, 0, l * -1.5], brilho: luz(r) }));
  },
};
const estrela = {
  cabeca(m, c, r) { // capacete com antenas, aberto no rosto
    m.poe(rosca(0.42, 0.075, 18), '#e8ecf8', [0, 1.3, 0], { r: DEITA, ...CAB }); m.poe(rosca(0.5, 0.05, 20, 4.4), '#e8ecf8', [0, 1.62, -0.06], { r: [0, 0, -0.63], ...CAB }); m.poe(rosca(0.5, 0.05, 20, 3.4), '#c0c8e0', [0, 1.62, -0.1], { r: [0, 1.571, 1.7], ...CAB });
    m.par((l) => { m.poe(tubo(0.13, 0.13, 0.12, 10), '#7c86b0', [l * 0.5, 1.6, -0.03], { r: [0, 0, 1.571], ...CAB }); m.poe(bola(0.08, 7), c, [l * 0.58, 1.6, -0.03], { brilho: luz(r), ...CAB }); liga(m, [l * 0.5, 1.72, -0.03], [l * 0.6, 2.25, -0.03], 0.02, 0.015, '#7c86b0', CAB, 4); m.poe(bola(0.07 + r * 0.008, 7), c, [l * 0.6, 2.3, -0.03], { brilho: luz(r) + 0.2, ...CAB }); }); m.poe(caixa(0.3, 0.07, 0.05), c, [0, 2.13, 0.04], { brilho: luz(r), ...CAB });
  },
  corpo(m, c, r) { // macacão com mochila a jato
    m.poe(bola(0.26, 11), '#f0f3fc', [0, 1.0, 0], { e: [1, 1.15, 0.9] }); m.poe(rosca(0.26, 0.03, 14), '#ff7a3c', [0, 0.84, 0], { r: DEITA }); m.poe(caixa(0.26, 0.18, 0.05), '#7c86b0', [0, 1.05, 0.23]); for (let i = 0; i < 3; i++) m.poe(bola(0.032, 5), i === 1 ? '#ff3f5c' : c, [(i - 1) * 0.08, 1.05, 0.27], { brilho: luz(r) });
    m.poe(caixa(0.4, 0.42, 0.2), '#c0c8e0', [0, 1.03, -0.31]); m.par((l) => { m.poe(bola(0.11, 8), '#f0f3fc', [l * 0.26, 1.17, 0]); m.poe(tubo(0.09, 0.09, 0.42, 9), '#7c86b0', [l * 0.15, 0.98, -0.42]); m.poe(cone(0.09, 0.34 + r * 0.05, 7), c, [l * 0.15, 0.6, -0.42], { r: [Math.PI, 0, 0], brilho: luz(r) + 0.3, parte: P.mola, junta: [l * 0.15, 0.78, -0.42] }); }); gema(m, [0, 1.12, -0.43], c, 0.07, r);
  },
  asas(m, c, r) { // caudas de cometa
    m.par((l) => { const o = asa(l); [[1.25, 2.0, 0.5], [1.42, 1.5, 0.44], [1.15, 1.05, 0.36], [0.8, 0.75, 0.28]].slice(0, 3 + (r > 0)).forEach(([x, y, w], i) => { const f = [l * x, y, -0.5]; m.poe(folha(+Math.hypot(x, y - 1.05).toFixed(2), w, 0.03, 6), ['#6a4cff', '#38b0ff', '#ff5af0', '#7cf0ff'][i], PUNHO(l), { r: aponta(PUNHO(l), f), brilho: 0.35, ...o }); m.poe(cristal(0.1 + r * 0.012), c, f, { brilho: luz(r) + 0.2, ...o }); m.poe(bola(0.055, 6), '#ffffff', f, { brilho: 1, ...o }); }); });
  },
  mao(m, c, r) { // pistola laser
    m.poe(bola(0.13, 10), '#ff5a4a', [0.3, 1.12, 0.52], { e: [1, 1, 1.4] }); cabo(m, '#3a3f5a'); cano(m, 0.045, 0.42, '#c0c8e0', 0.84); [0.72, 0.85, 0.98].forEach((z, i) => m.poe(tubo(0.13 - i * 0.025, 0.13 - i * 0.025, 0.025, 14), c, [0.3, 1.1, z], { r: DEITA, brilho: luz(r) })); m.poe(bola(0.07, 8), c, [0.3, 1.1, 1.08], { brilho: luz(r) + 0.4 }); m.poe(folha(0.26, 0.16, 0.04, 5), '#ffc93c', [0.3, 1.18, 0.4], { r: [-0.7, 0, 0] }); m.poe(bola(0.045, 6), '#7dff6a', [0.3, 1.27, 0.55], { brilho: 1 });
  },
};
const segredo = {
  cabeca(m, c, r) { // tiara de estrelas com duas orelhas conversando
    m.poe(rosca(0.33, 0.03, 18), '#ffe9a8', [0, 1.86, -0.02], { r: DEITA, brilho: 0.5, ...CAB }); espinhos(m, 9, 0.33, 1.87, 0.2, 0.035, '#ffd24a', { brilho: 0.4, ...CAB }); for (let i = 0; i < 5; i++) { const a = (i / 4 - 0.5) * 1.9; for (const l of [1, -1]) m.poe(cristal(i === 2 ? 0.13 : 0.08), i === 2 ? '#ff7ae0' : c, [Math.sin(a) * 0.35, 2.12 + Math.cos(a) * 0.12, Math.cos(a) * 0.35 * l - 0.02], { brilho: 0.9, ...CAB }); }
    m.par((l) => { m.poe(folha(0.34, 0.17, 0.05, 7), '#ff9ade', [l * 0.36, 2.0, -0.05], { r: [0, 0, l * -0.8], brilho: 0.3, ...CAB }); m.poe(cristal(0.07), '#7cf0ff', [l * 0.62, 2.28, -0.05], { brilho: 1, parte: P.mola, junta: [l * 0.4, 2, 0] }); });
  },
  corpo(m, c, r) { // pijama de luas
    m.poe(tubo(0.24, 0.35, 0.6, 12), '#3a4a9c', [0, 0.88, 0]); m.poe(rosca(0.2, 0.05, 14), '#fff6dc', [0, 1.19, 0], { r: DEITA }); m.poe(rosca(0.35, 0.045, 16), '#fff6dc', [0, 0.58, 0], { r: DEITA }); for (let i = 0; i < 10; i++) { const a = i * 2.4, y = 0.68 + (i % 4) * 0.12, q = 0.34 - (y - 0.58) * 0.17; if (i % 2) m.poe(cristal(0.045), '#ffe14d', [Math.sin(a) * q, y, Math.cos(a) * q], { brilho: 1 }); else m.poe(rosca(0.05, 0.02, 8, 3.6), '#ffe9a8', [Math.sin(a) * q, y, Math.cos(a) * q], { r: [0, a, 0.6], brilho: 0.9 }); }
    m.par((l) => m.poe(bola(0.12, 8), '#4a5cb8', [l * 0.24, 1.16, 0])); m.poe(bola(0.24, 9), '#dfe6ff', [0, 0.95, -0.42], { e: [1.2, 0.8, 0.55], brilho: 0.12 }); gema(m, [0, 0.95, -0.57], c, 0.09, r); // travesseiro nas costas
  },
  asas(m, c, r) { // vaga-lume rei: quatro asas de vidro e lanternas
    m.par((l) => { const o = asa(l); [[0.75, 1.5, 0.52, '#d8ff8a'], [1.35, 1.35, 0.46, '#8affc8'], [1.95, 1.0, 0.36, '#ffe98a']].forEach(([a, h, w, k]) => { const f = [l * (0.08 + Math.sin(a) * h), 1.05 + Math.cos(a) * h, -0.42]; m.poe(folha(h, w, 0.02, 8), k, PUNHO(l), { r: aponta(PUNHO(l), f), brilho: 0.45, ...o }); liga(m, PUNHO(l), f, 0.02, 0.008, '#ffc93c', { brilho: 0.4, ...o }, 4); m.poe(bola(0.1, 8), '#fff9a0', f, { brilho: 1.2, ...o }); m.poe(rosca(0.11, 0.018, 9), c, f, { brilho: 0.6, ...o }); }); });
  },
  mao(m, c, r) { // varinha
    liga(m, [0.3, 0.95, 0.38], [0.3, 1.42, 1.0], 0.032, 0.022, '#5a2a86'); for (const t of [0.25, 0.6]) m.poe(rosca(0.038, 0.014, 8), '#ffc93c', [0.3, 0.95 + 0.47 * t, 0.38 + 0.62 * t], { r: [0.92, 0, 0], brilho: 0.4 }); for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; m.poe(cone(0.085, 0.24, 4), '#ffe14d', [0.3 + Math.sin(a) * 0.15, 1.58 + Math.cos(a) * 0.15, 1.12], { r: [0, 0, -a], e: [1, 1, 0.5], brilho: 0.9 }); } m.poe(bola(0.12, 8), '#fff6c0', [0.3, 1.58, 1.12], { e: [1, 1, 0.5], brilho: 1 }); m.par((l) => m.poe(folha(0.42, 0.09, 0.03, 5), c, [0.3, 1.45, 1.02], { r: [Math.PI - 0.4, 0, l * 0.5], brilho: 0.7, parte: P.mola, junta: [0.3, 1.45, 1.02] }));
  },
};
export const ROUPAS = { concha, nuvem, coral, doce, estrela, segredo };
