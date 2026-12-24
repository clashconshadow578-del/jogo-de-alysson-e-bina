// Luz, sombra, reflexo e neblina: um pedaço de shader usado por TODOS os materiais, então tudo na tela responde à mesma luz.
// As tochas se repetem de 12 em 12 metros, então a luz delas é calculada por fórmula, de graça.
import * as THREE from 'three';

export const PASSO_TOCHA = 12, VOLTA = 960; // VOLTA: o cenário se repete a cada 960 m
export const MAX_LUZ = 5;
// o pedaço do mundo que cabe no mapa de sombras (ver sombras.js): largura, comprimento, quanto passa para trás dela, altura
export const AREA = { larg: 22, comp: 52, atras: 7, alto: 18 };

export const U = {
  uTempo: { value: 0 }, uRol: { value: 0 }, uCurva: { value: 0.0016 }, uCobre: { value: 0 }, // uCobre: ver brilhos.js
  uEscuro: { value: 0 }, uChefe: { value: new THREE.Vector4() }, // quanto a luz apagou (0 a 1), e a pose do chefão: ver lote.js
  uSol: { value: new THREE.Color('#7c7386') }, uFim: { value: 60 }, // luz do céu e onde a neblina fecha
  uNeblina: { value: new THREE.Color() }, uAmb: { value: new THREE.Color() }, uTocha: { value: new THREE.Color() }, uCeu: { value: new THREE.Color() }, // uCeu: o que aparece refletido em cima
  uHeroi: { value: new THREE.Vector3() }, uHeroiCor: { value: new THREE.Color('#ffc9d2') },
  uLuz: { value: Array.from({ length: MAX_LUZ }, () => new THREE.Vector4(0, 0, 0, 0)) },
  uLuzCor: { value: Array.from({ length: MAX_LUZ }, () => new THREE.Color()) },
  uSolDir: { value: new THREE.Vector3(0.25, 0.8, 0.55).normalize() }, // para que lado fica o sol (ou a lua)
  uSolK: { value: new THREE.Vector4(0, 0, 0, 1) }, // quanto a sombra anda para x e para z a cada metro de altura, a força dela (0 = desligada) e a maciez
  uMapa: { value: null }, uPonto: { value: new THREE.Vector2(1 / 1024, 1 / 2048) }, uLuzMat: { value: new THREE.Matrix4() }, uContato: { value: 1 }, // o mapa de sombras: ver sombras.js
  uVidroLuz: { value: [0, 1, 2].map(() => new THREE.Color('#ffffff')) }, // cores que o vidro das janelas joga no chão
  uCena: { value: new THREE.Vector2() }, // força do luar que entra pelas grades da masmorra, e das nuvens que passam nos mapas abertos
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
// cor pronta para a tela. Vale igual desenhando direto ou passando pela lente (ver lente.js)
export const PARA_TELA = 'gl_FragColor = sRGBTransferOETF(gl_FragColor);';

export const FRAG_COMUM = /* glsl */`
  uniform float uTempo, uRol, uEscuro;
  uniform vec3 uNeblina, uAmb, uTocha, uHeroi, uHeroiCor, uSol, uSolDir, uCeu;
  uniform float uFim;
  uniform vec4 uLuz[${MAX_LUZ}], uSolK;
  uniform vec3 uLuzCor[${MAX_LUZ}];
  uniform vec2 uCena, uPonto; uniform vec3 uVidroLuz[3];
  uniform highp sampler2DShadow uMapa;
  varying vec3 vMundo;
  // o material diz como ele é antes de chamar iluminar: aspereza (0 = espelho), força do reflexo e quanto está encoberto. O reflexo sai em gReflexo
  float gAspero = 0.55, gEspec = 0.10, gAberto = 1.0; vec3 gReflexo = vec3(0.0), gVer;

  // 1 = o sol chega aqui, 0 = tem alguém na frente. Nove amostras (cada uma já é a média de quatro) deixam a borda macia
  float solAqui(vec3 p, vec3 n) {
    if (uSolK.z <= 0.0) return 1.0;
    p += n * 0.08; vec2 u = vec2((p.x - p.y * uSolK.x) / ${AREA.larg.toFixed(1)} + 0.5, (p.z - p.y * uSolK.y - ${AREA.atras.toFixed(1)}) / ${AREA.comp.toFixed(1)} + 1.0);
    if (u.x < 0.004 || u.x > 0.996 || u.y < 0.004 || u.y > 0.996) return 1.0;
    float d = clamp(1.0 - (p.y + 0.05) / ${AREA.alto.toFixed(1)}, 0.0, 1.0), s = 0.0; vec2 e = uPonto * uSolK.w;
    s += texture(uMapa, vec3(u, d)) * 2.0;
    s += texture(uMapa, vec3(u + vec2(e.x, 0.0), d)) + texture(uMapa, vec3(u - vec2(e.x, 0.0), d)) + texture(uMapa, vec3(u + vec2(0.0, e.y), d)) + texture(uMapa, vec3(u - vec2(0.0, e.y), d));
    s += 0.5 * (texture(uMapa, vec3(u + e, d)) + texture(uMapa, vec3(u - e, d)) + texture(uMapa, vec3(u + vec2(e.x, -e.y), d)) + texture(uMapa, vec3(u + vec2(-e.x, e.y), d)));
    return mix(1.0, s * 0.125, uSolK.z * smoothstep(0.0, 0.14, u.y));
  }
  // a luz que entra pelas janelas da masmorra: um retalho a cada 12 metros. Do lado esquerdo ela passa pelo vidro e chega colorida; do direito é luar
  vec3 janela(vec3 p) {
    vec2 u = vec2(p.x - p.y * uSolK.x, p.z - p.y * uSolK.y - uRol); float k = floor((u.y + 1.7) / ${PASSO_TOCHA.toFixed(1)}), t = mod(k * 3.0, 5.0); if (t > 0.5 && t < 1.5) return vec3(0.0);
    bool esq = t < 0.5 || (t > 2.5 && t < 3.5); u.y -= k * ${PASSO_TOCHA.toFixed(1)} + 4.3; u.x += esq ? 2.3 : -2.3;
    vec2 q = abs(u), m = smoothstep(vec2(1.45, 2.3), vec2(1.15, 1.9), q); float g = smoothstep(0.03, 0.13, abs(q.x - 0.5)) * smoothstep(0.03, 0.15, q.y) * smoothstep(0.03, 0.13, abs(q.y - 1.05)); vec3 c = vec3(1.0);
    if (esq) { float v = fract(sin(dot(floor(vec2(u.x + 0.5, u.y / 1.05)) + k, vec2(12.99, 78.23))) * 43758.5); c = (v < 0.4 ? uVidroLuz[0] : v < 0.72 ? uVidroLuz[1] : uVidroLuz[2]) * 1.35; }
    return c * m.x * m.y * (0.18 + 0.82 * g);
  }
  // o brilho que uma luz deixa numa superfície: miúdo e forte no molhado, largo e fraco no áspero
  float lustro(vec3 n, vec3 l) {
    vec3 m = normalize(l + gVer); float nm = max(dot(n, m), 0.0), lm = max(dot(l, m), 0.15), a = gAspero * gAspero, a2 = a * a, d = nm * nm * (a2 - 1.0) + 1.0;
    return min(4.5, a2 / (d * d * lm * lm * (gAspero * 4.0 + 2.0))) * max(dot(n, l), 0.0);
  }
  vec3 iluminar(vec3 n) {
    vec3 p = vMundo; gVer = normalize(cameraPosition - p);
    vec3 l = uAmb * (uCena.x > 0.0 ? 0.72 + 0.42 * n.y : 0.50 + 0.30 * n.y) * gAberto, re = vec3(0.0);
    // sol, lua ou luar das janelas: a única luz que faz sombra
    float s = solAqui(p, n), nl = max(dot(n, uSolDir), 0.0); vec3 sol = uSol * s;
    if (uCena.x > 0.0) sol *= 1.25 + janela(p) * uCena.x * (p.y < 0.06 ? 1.0 : 0.14); // quem passa pelo feixe clareia só um pouco, senão estoura
    if (uCena.y > 0.0) sol *= 1.0 - uCena.y * (0.5 + 0.5 * sin(p.x * 0.13 + (p.z - uRol) * 0.052 + uTempo * 0.17)) * (0.5 + 0.5 * sin((p.z - uRol) * 0.0785 - p.x * 0.05 - uTempo * 0.11));
    l += sol * nl; re += sol * lustro(n, uSolDir);
    // tochas: a mais próxima de cada lado
    float k = floor((p.z - uRol) / ${PASSO_TOCHA.toFixed(1)} + 0.5);
    float dz = (p.z - uRol) - k * ${PASSO_TOCHA.toFixed(1)};
    float treme = 0.9 + 0.1 * sin(uTempo * 11.0 + k * 4.7) * sin(uTempo * 7.3 + k * 2.1), abafa = 0.62 + 0.38 * s;
    for (int i = 0; i < 2; i++) {
      vec3 d = vec3((i == 0 ? -5.7 : 5.7) - p.x, 3.1 - p.y, -dz);
      float q = dot(d, d), f = treme * abafa * 9.5 / (4.0 + q); d /= sqrt(q);
      l += uTocha * f * (0.26 + 0.74 * max(dot(n, d), 0.0)) * gAberto; re += uTocha * f * 1.6 * lustro(n, d);
    }
    l *= 1.0 - 0.86 * uEscuro; re *= 1.0 - 0.7 * uEscuro;
    vec3 h = uHeroi + vec3(0.0, 1.8, 0.4) - p; float hq = dot(h, h), hf = 2.6 / (2.0 + hq); h /= sqrt(hq);
    l += uHeroiCor * (0.4 + 0.6 * max(dot(n, h), 0.0)) * hf; re += uHeroiCor * hf * lustro(n, h);
    for (int i = 0; i < ${MAX_LUZ}; i++) {
      if (uLuz[i].w <= 0.0) continue;
      vec3 d = uLuz[i].xyz - p; float q = dot(d, d), f = uLuz[i].w / (1.0 + q * 0.35); d /= sqrt(q);
      l += uLuzCor[i] * f * (0.3 + 0.7 * max(dot(n, d), 0.0)); re += uLuzCor[i] * f * lustro(n, d);
    }
    // o que está em volta, refletido: quanto mais de lado se olha, mais espelha
    float fr = pow(1.0 - max(dot(n, gVer), 0.0), 5.0), liso = 1.0 - gAspero; vec3 r = reflect(-gVer, n);
    re += mix(uNeblina, uCeu, clamp(r.y * 1.3, 0.0, 1.0)) * liso * (1.0 + fr * 6.0) * (1.0 - 0.8 * uEscuro);
    gReflexo = re * gEspec * gAberto;
    return l;
  }
  vec3 finalizar(vec3 c) {
    float longe = -vMundo.z, f = smoothstep(uFim * 0.4, uFim, longe);
    float rasa = exp(-max(vMundo.y, 0.0) * 1.1) * smoothstep(9.0, 34.0, longe) * 0.3; // a neblina junta perto do chão
    c = mix(c, uNeblina + uTocha * 0.05 * rasa, 1.0 - (1.0 - f) * (1.0 - rasa));
    c = c / (1.0 + max(max(c.r, c.g), c.b) * 0.28) * 1.16; // segura o estouro sem lavar a cor
    return c;
  }
  // entorta a luz conforme o relevo (alt, em metros): dá volume à pedra sem gastar um triângulo a mais
  vec3 relevo(vec3 n, float alt, float forca) {
    vec3 a = dFdx(vMundo), b = dFdy(vMundo), r1 = cross(b, n), r2 = cross(n, a); float d = dot(a, r1);
    return normalize(abs(d) * n - forca * sign(d) * (dFdx(alt) * r1 + dFdy(alt) * r2));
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
