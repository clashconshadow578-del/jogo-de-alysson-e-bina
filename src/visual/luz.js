// Luz, neblina e curvatura do mundo: um pedaço de shader usado por TODOS os materiais.
// As tochas se repetem de 12 em 12 metros, então a luz delas é calculada por fórmula, de graça.
import * as THREE from 'three';

export const PASSO_TOCHA = 12, VOLTA = 960; // VOLTA: o cenário se repete a cada 960 m
export const MAX_LUZ = 5;

export const U = {
  uTempo: { value: 0 }, uRol: { value: 0 }, uCurva: { value: 0.0016 }, uCobre: { value: 0 }, // uCobre: ver brilhos.js
  uEscuro: { value: 0 }, uChefe: { value: new THREE.Vector4() }, // quanto a luz apagou (0 a 1), e a pose do chefão: ver lote.js
  uSol: { value: new THREE.Color('#7c7386') }, uFim: { value: 60 }, // luz do céu e onde a neblina fecha
  uNeblina: { value: new THREE.Color() }, uAmb: { value: new THREE.Color() }, uTocha: { value: new THREE.Color() },
  uHeroi: { value: new THREE.Vector3() }, uHeroiCor: { value: new THREE.Color('#ffc9d2') },
  uLuz: { value: Array.from({ length: MAX_LUZ }, () => new THREE.Vector4(0, 0, 0, 0)) },
  uLuzCor: { value: Array.from({ length: MAX_LUZ }, () => new THREE.Color()) },
};

export const VERT_COMUM = /* glsl */`
  uniform float uTempo, uRol, uCurva;
  varying vec3 vMundo;
  vec4 projetar(vec3 m) {
    vMundo = m;
    float z = min(m.z, 0.0);
    m.y -= z * z * uCurva;
    return projectionMatrix * viewMatrix * vec4(m, 1.0);
  }
`;

export const FRAG_COMUM = /* glsl */`
  uniform float uTempo, uRol, uEscuro;
  uniform vec3 uNeblina, uAmb, uTocha, uHeroi, uHeroiCor, uSol;
  uniform float uFim;
  uniform vec4 uLuz[${MAX_LUZ}];
  uniform vec3 uLuzCor[${MAX_LUZ}];
  varying vec3 vMundo;

  vec3 iluminar(vec3 n) {
    vec3 p = vMundo;
    vec3 l = uAmb * (0.75 + 0.45 * n.y);
    l += uSol * max(dot(n, normalize(vec3(0.25, 0.8, 0.55))), 0.0);
    // tochas: a mais próxima de cada lado
    float k = floor((p.z - uRol) / ${PASSO_TOCHA.toFixed(1)} + 0.5);
    float dz = (p.z - uRol) - k * ${PASSO_TOCHA.toFixed(1)};
    float treme = 0.9 + 0.1 * sin(uTempo * 11.0 + k * 4.7) * sin(uTempo * 7.3 + k * 2.1);
    for (int i = 0; i < 2; i++) {
      vec3 d = vec3((i == 0 ? -5.7 : 5.7) - p.x, 3.1 - p.y, -dz);
      float q = dot(d, d);
      l += uTocha * treme * (0.35 + 0.65 * max(dot(n, d / sqrt(q)), 0.0)) * 9.0 / (4.0 + q);
    }
    l *= 1.0 - 0.86 * uEscuro;
    vec3 h = uHeroi + vec3(0.0, 1.8, 0.4) - p; float hq = dot(h, h);
    l += uHeroiCor * (0.4 + 0.6 * max(dot(n, h / sqrt(hq)), 0.0)) * 2.6 / (2.0 + hq);
    for (int i = 0; i < ${MAX_LUZ}; i++) {
      if (uLuz[i].w <= 0.0) continue;
      vec3 d = uLuz[i].xyz - p; float q = dot(d, d);
      l += uLuzCor[i] * uLuz[i].w * (0.35 + 0.65 * max(dot(n, d / sqrt(q)), 0.0)) / (1.0 + q * 0.35);
    }
    return l;
  }
  vec3 finalizar(vec3 c) {
    float f = smoothstep(uFim * 0.4, uFim, -vMundo.z);
    c = mix(c, uNeblina, f);
    c = c / (1.0 + max(max(c.r, c.g), c.b) * 0.28) * 1.16; // segura o estouro sem lavar a cor
    return c;
  }
`;

// a cor que a neblina tem na tela depois do ajuste final (para o fundo combinar com ela)
export function corDoFundo(c) { const n = U.uNeblina.value, k = 1.16 / (1 + Math.max(n.r, n.g, n.b) * 0.28); return c.setRGB(n.r * k, n.g * k, n.b * k); }

// luzes passageiras (explosões, tiros de chefão...)
const fila = Array.from({ length: MAX_LUZ }, () => ({ t: 0, T: 1, f: 0 }));
export function clarao(x, y, z, cor, forca, dura) {
  let m = 0;
  for (let i = 1; i < MAX_LUZ; i++) if (fila[i].t / fila[i].T * fila[i].f < fila[m].t / fila[m].T * fila[m].f) m = i;
  const l = fila[m]; l.t = l.T = dura; l.f = forca;
  U.uLuz.value[m].set(x, y, z, forca); U.uLuzCor.value[m].set(cor);
}
export function atualizarLuzes(dt) {
  for (let i = 0; i < MAX_LUZ; i++) { const l = fila[i]; l.t = Math.max(0, l.t - dt); U.uLuz.value[i].w = l.f * (l.t / l.T); }
}
