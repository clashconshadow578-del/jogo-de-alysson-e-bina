// Portais, baús, barricadas, moedas, projéteis com corpo e enfeites do cenário.
import * as THREE from 'three';
import { Modelo, bola, caixa, cone, tubo, pedra, cristal, folha } from '../construtor.js';
import { P } from '../lote.js';

export const MODELOS_OBJETOS = {
  arco() { // moldura do portal, largura 5 no total
    const m = new Modelo(), a = '#6d6474', b = '#4c4454';
    m.par((l) => { for (let i = 0; i < 4; i++) m.poe(caixa(0.42, 0.72, 0.5), i % 2 ? a : b, [l * 2.28, 0.36 + i * 0.72, 0]); m.poe(cone(0.3, 0.6, 4), a, [l * 2.28, 3.5, 0], { r: [0, 0.785, 0] }); });
    m.poe(caixa(4.9, 0.4, 0.5), b, [0, 3.05, 0]); m.poe(cristal(0.3), '#ffffff', [0, 3.35, 0.1], { brilho: 1 });
    return m.geo();
  },
  painel() { return new Modelo().poe(caixa(4.2, 2.8, 0.04), '#ffffff', [0, 1.42, 0], { brilho: 0.55 }).geo(); },
  bau() {
    const m = new Modelo(), t = '#8a4f2a', o = '#ffc93c';
    m.poe(caixa(1.7, 0.85, 1.1), t, [0, 0.45, 0]); m.poe(tubo(0.56, 0.56, 1.7, 10), t, [0, 0.9, 0], { r: [0, 0, 1.571] });
    for (const x of [-0.8, 0, 0.8]) { m.poe(caixa(0.16, 0.9, 1.16), o, [x, 0.46, 0], { brilho: 0.1 }); m.poe(tubo(0.6, 0.6, 0.16, 10), o, [x, 0.9, 0], { r: [0, 0, 1.571], brilho: 0.1 }); }
    m.poe(caixa(0.36, 0.4, 0.14), '#fff0a8', [0, 0.82, 0.6], { brilho: 0.4 }); m.poe(bola(0.07, 5), '#2a1408', [0, 0.82, 0.68]);
    return m.geo();
  },
  barricada() {
    const m = new Modelo(), t = '#7d5230', e = '#5b3920';
    for (let i = 0; i < 3; i++) m.poe(caixa(2.1, 0.34, 0.24), i % 2 ? e : t, [0, 0.35 + i * 0.46, 0], { r: [0, 0, (i - 1) * 0.07] });
    m.par((l) => m.poe(caixa(0.26, 1.7, 0.3), e, [l * 0.8, 0.82, -0.1]));
    for (let i = -2; i <= 2; i++) m.poe(cone(0.13, 0.6, 5), '#d9d0c6', [i * 0.42, 0.85 + (i % 2) * 0.3, 0.35], { r: [1.45, 0, 0] });
    return m.geo();
  },
  barril() {
    const m = new Modelo();
    m.poe(tubo(0.44, 0.44, 1.05, 10), '#d8322f', [0, 0.55, 0]); m.poe(tubo(0.5, 0.5, 0.14, 10), '#3a3440', [0, 0.22, 0]); m.poe(tubo(0.5, 0.5, 0.14, 10), '#3a3440', [0, 0.86, 0]);
    m.poe(bola(0.17, 7), '#fff3df', [0, 0.58, 0.4], { brilho: 0.3 }); m.poe(caixa(0.18, 0.1, 0.1), '#fff3df', [0, 0.44, 0.44], { brilho: 0.3 });
    m.poe(tubo(0.03, 0.03, 0.25, 4), '#d8c39a', [0, 1.2, 0]); m.poe(bola(0.08, 5), '#ffb02e', [0, 1.35, 0], { brilho: 1 });
    return m.geo();
  },
  idolo() { // moedas em dobro
    const m = new Modelo(), o = '#ffc93c';
    m.poe(tubo(0.6, 0.75, 0.3, 8), '#6d6474', [0, 0.15, 0]);
    m.poe(bola(0.55, 10), o, [0, 0.85, 0], { brilho: 0.3, parte: P.cabeca, junta: [0, 0.3, 0] }); m.poe(bola(0.38, 9), o, [0, 1.5, 0.05], { brilho: 0.3, parte: P.cabeca, junta: [0, 0.3, 0] });
    m.par((l) => { m.poe(folha(0.5, 0.28, 0.1, 7), o, [l * 0.25, 1.6, 0], { r: [0, 0, l * -0.8], brilho: 0.3, parte: P.cabeca, junta: [0, 0.3, 0] }); m.poe(bola(0.07, 5), '#4a1030', [l * 0.14, 1.55, 0.38], { parte: P.cabeca, junta: [0, 0.3, 0] }); });
    return m.geo();
  },
  moeda() { return new Modelo().poe(tubo(0.2, 0.2, 0.06, 10), '#ffc227', [0, 0, 0], { r: [1.571, 0, 0], brilho: 0.4, parte: P.gira }).poe(tubo(0.12, 0.12, 0.08, 8), '#fff0a0', [0, 0, 0], { r: [1.571, 0, 0], brilho: 0.5, parte: P.gira }).geo(); },
  foguete() { return new Modelo().poe(tubo(0.13, 0.13, 0.5, 7), '#e9e2d8', [0, 0, 0], { r: [1.571, 0, 0] }).poe(cone(0.14, 0.26, 7), '#ff3f5c', [0, 0, 0.36], { r: [1.571, 0, 0] }).poe(caixa(0.44, 0.04, 0.16), '#ff3f5c', [0, 0, -0.2]).poe(caixa(0.04, 0.44, 0.16), '#ff3f5c', [0, 0, -0.2]).geo(); },
  bumerangue() { return new Modelo().poe(caixa(0.8, 0.1, 0.22), '#ff9d2e', [0.28, 0, 0], { r: [0, 0.6, 0], junta: [0, 0, 0], parte: P.gira, brilho: 0.4 }).poe(caixa(0.8, 0.1, 0.22), '#ffe14d', [-0.28, 0, 0], { r: [0, -0.6, 0], junta: [0, 0, 0], parte: P.gira, brilho: 0.4 }).geo(); },
  serra() {
    const m = new Modelo(), g = { parte: P.gira, junta: [0, 0, 0] };
    m.poe(tubo(0.42, 0.42, 0.07, 12), '#d5dbe4', [0, 0, 0], g); m.poe(tubo(0.15, 0.15, 0.12, 8), '#ff3f92', [0, 0, 0], { brilho: 0.4, ...g });
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; m.poe(cone(0.12, 0.3, 3), '#f3f6fa', [Math.sin(a) * 0.48, 0, Math.cos(a) * 0.48], { r: [1.571, a + 0.5, 0], ...g }); }
    return m.geo();
  },
  caco() { return new Modelo().poe(pedra(0.5), '#ffffff').geo(); },
};

// ---------- cenário ----------
export const MODELOS_CENARIO = {
  pilar() { // com tocha virada para dentro (lado +x)
    const m = new Modelo(), a = '#8d8396', b = '#6a6174';
    m.poe(caixa(1.1, 0.5, 1.3), b, [0, 0.25, 0]); for (let i = 0; i < 4; i++) m.poe(caixa(0.84, 1.05, 1.02), i % 2 ? a : b, [0, 1.02 + i * 1.07, 0], { r: [0, (i % 3 - 1) * 0.03, 0] });
    m.poe(caixa(1.2, 0.45, 1.4), b, [0, 4.95, 0]);
    m.poe(tubo(0.08, 0.05, 0.75, 6), '#4b3322', [0.68, 2.6, 0], { r: [0, 0, -0.5] }); m.poe(tubo(0.2, 0.12, 0.2, 7), '#3b3440', [0.85, 2.92, 0], { r: [0, 0, -0.3] });
    return m.geo();
  },
  chama() { return new Modelo().poe(cone(0.2, 0.62, 6), '#ffffff', [0, 0.28, 0], { brilho: 1, parte: P.mola, junta: [0, 0, 0] }).poe(cone(0.12, 0.42, 5), '#ffffff', [0.05, 0.2, 0.06], { brilho: 1, parte: P.mola, junta: [0, 0, 0] }).geo(); },
  ossos() {
    const m = new Modelo(), o = '#d9ccac';
    m.poe(bola(0.26, 8), o, [0, 0.24, 0]); m.poe(caixa(0.26, 0.14, 0.22), o, [0, 0.08, 0.08]); m.par((l) => m.poe(bola(0.075, 5), '#1a0f16', [l * 0.1, 0.25, 0.22]));
    m.poe(tubo(0.05, 0.05, 0.8, 5), o, [0.4, 0.06, 0.2], { r: [0, 0.7, 1.571] }); m.poe(tubo(0.05, 0.05, 0.7, 5), o, [-0.4, 0.07, -0.1], { r: [0, -0.5, 1.571] });
    return m.geo();
  },
  cogumelo() {
    const m = new Modelo();
    for (const [x, z, h, c] of [[0, 0, 1.3, '#46e8c0'], [0.45, 0.3, 0.7, '#ff7ad0'], [-0.35, 0.35, 0.5, '#46e8c0']]) { m.poe(tubo(0.08 * h + 0.03, 0.1 * h + 0.04, h, 6), '#e9dcc8', [x, h / 2, z]); m.poe(bola(0.42 * h + 0.06, 9), c, [x, h, z], { e: [1, 0.55, 1], brilho: 0.75 }); }
    return m.geo();
  },
  runa() {
    const m = new Modelo();
    m.poe(caixa(0.8, 2.2, 0.55), '#5e6b74', [0, 1.05, 0], { r: [0.08, 0.2, 0.09] }); m.poe(caixa(0.12, 1.1, 0.05), '#3cf0d0', [0.05, 1.2, 0.33], { r: [0.08, 0.2, 0.09], brilho: 1 }); m.poe(caixa(0.45, 0.12, 0.05), '#3cf0d0', [0.03, 1.4, 0.35], { r: [0.08, 0.2, 0.09], brilho: 1 });
    m.poe(pedra(0.35), '#4b565e', [0.6, 0.2, 0.3]);
    return m.geo();
  },
  gelo() { const m = new Modelo(); for (const [x, z, h, i] of [[0, 0, 1.7, 0.1], [0.42, 0.15, 1.05, -0.35], [-0.4, 0.2, 0.9, 0.4], [0.1, 0.4, 0.6, 0]]) m.poe(cristal(0.36), '#9fe6ff', [x, h * 0.45, z], { e: [0.8, h * 1.6, 0.8], r: [0.1, x, i], brilho: 0.3 }); return m.geo(); },
  brasa() { const m = new Modelo(); m.poe(pedra(0.65), '#3a2226', [0, 0.3, 0]); m.poe(pedra(0.4), '#54292a', [0.55, 0.18, 0.25]); m.poe(cristal(0.3), '#ff7a1f', [0.1, 0.75, 0.2], { brilho: 1 }); m.poe(cristal(0.2), '#ffb52e', [-0.4, 0.4, 0.35], { brilho: 1 }); return m.geo(); },
};
export const planoChao = () => new THREE.PlaneGeometry(1, 1, 1, 24);

