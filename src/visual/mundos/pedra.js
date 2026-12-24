// A pedra das masmorras: chão, paredes com arcos, molduras e cornija. Cada masmorra (masmorras.js) preenche o que aparece
// dentro dos arcos, o que cresce em cima da pedra e o que corre na canaleta do canto.
//
// A cada 12 metros, entre dois pilares, a parede tem um lance. TIPO do lance (o mesmo cálculo existe em lanceDe, para os modelos):
//   0 e 3 = janela   1 e 4 = parede lisa com estandarte   2 = nicho com estátua
import * as THREE from 'three';
import { U, VERT_COMUM, FRAG_COMUM, PASSO_TOCHA, VOLTA, PARA_TELA } from '../luz.js';
import { RUIDO } from './ruido.js';

export const LARG = 5.85, ALT = 5.6, PERTO = 14, FUNDO = -84, MURO = 1.15; // meia largura do corredor, altura, até onde vai para a câmera e para o fundo, e a grossura do muro
export const lanceDe = (k, lado) => (((k * 3 + (lado > 0 ? 1 : 0)) % 5) + 5) % 5; // k = número do lance, contado como no shader

export function corredor(aberto) {
  const pos = [], nor = [], idx = [], N = 48;
  const faixa = (a, b, n) => { // a e b: pontas [x, y] da faixa, esticada ao longo de z
    const base = pos.length / 3;
    for (let i = 0; i <= N; i++) { const z = PERTO + (FUNDO - PERTO) * i / N; pos.push(...a, z, ...b, z); nor.push(...n, ...n); }
    for (let i = 0; i < N; i++) { const k = base + i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  };
  if (aberto) faixa([-90, 0], [90, 0], [0, 1, 0]);
  else {
    faixa([-LARG, 0], [LARG, 0], [0, 1, 0]);
    faixa([-LARG, ALT], [-LARG, 0], [1, 0, 0]); faixa([LARG, 0], [LARG, ALT], [-1, 0, 0]);
    faixa([-LARG - MURO, ALT], [-LARG, ALT], [0, 1, 0]); faixa([LARG, ALT], [LARG + MURO, ALT], [0, 1, 0]); // em cima do muro
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
  return g;
}

const cor = () => ({ value: new THREE.Color() });
export const matPedra = ({ vidro = ['#ff3f8a', '#ffb03c', '#7a4aff'], dentro, pele = '', chao = '', canal = '' }) => new THREE.ShaderMaterial({
  uniforms: { ...U, uPiso: cor(), uParede: cor(), uVeio: cor(), uVeioF: { value: 0 }, uTapete: cor(), uTapeteF: { value: 0 }, uVidro: { value: vidro.map((c) => new THREE.Color(c)) } },
  vertexShader: `varying vec3 vNor; ${VERT_COMUM} void main() { vNor = normal; gl_Position = projetar(position); }`,
  fragmentShader: /* glsl */`
    varying vec3 vNor;
    uniform vec3 uPiso, uParede, uVeio, uTapete, uVidro[3]; uniform float uVeioF, uTapeteF;
    ${FRAG_COMUM} ${RUIDO}
    // arco ogival: negativo dentro. grad = para que lado fica a borda
    float arco(vec2 q, out vec2 grad) {
      float l = q.x < 0.0 ? -1.0 : 1.0, d; q.x = abs(q.x);
      if (q.y < 2.6) { d = q.x - 1.6; grad = vec2(l, 0.0); } else { vec2 r = vec2(q.x + 0.4, q.y - 2.6); float m = length(r); d = m - 2.0; grad = vec2(l * r.x, r.y) / m; }
      if (0.95 - q.y > d) { d = 0.95 - q.y; grad = vec2(0.0, -1.0); } return d;
    }
    // vidro colorido preso no chumbo: rosácea em cima, losangos embaixo
    vec3 vitral(vec2 q, float s, out float claro) {
      vec2 r = q - vec2(0.0, 3.40); float d = length(r), chumbo, id;
      if (d < 0.86) { float a = atan(r.y, r.x) * 1.27324, f = abs(fract(a) - 0.5); id = d < 0.24 ? 50.0 : d < 0.60 ? floor(a) + 60.0 : floor(a * 2.0) + 80.0; chumbo = min(min(abs(d - 0.24), abs(d - 0.60)), abs(d - 0.86)); if (d > 0.24) chumbo = min(chumbo, (0.5 - (d < 0.60 ? f : abs(fract(a * 2.0) - 0.5))) * d * (d < 0.60 ? 0.785 : 0.392)); }
      else { vec2 p = vec2(q.x + q.y * 0.62, q.x - q.y * 0.62) * 1.55, f = min(fract(p), 1.0 - fract(p)); id = h(floor(p) + s) * 90.0; chumbo = min(min(f.x, f.y) * 0.52, abs(q.x) - 0.02); chumbo = min(chumbo, d - 0.86); }
      float v = h(vec2(id, s * 3.0 + 1.0)), j = smoothstep(0.012, 0.040, chumbo); claro = j;
      vec3 c = v < 0.40 ? uVidro[0] : v < 0.72 ? uVidro[1] : uVidro[2]; c = mix(c, vec3(1.0, 0.95, 0.85), 0.55 * step(0.88, v));
      return c * j * (0.55 + 0.65 * ruido(q * 5.0 + s)) * (0.85 + 0.25 * smoothstep(1.0, 4.0, q.y));
    }
    void main() {
      float zf = mod(vMundo.z - uRol, ${VOLTA.toFixed(1)}), longe = -vMundo.z, perto = smoothstep(44.0, 18.0, longe), miudo = smoothstep(26.0, 10.0, longe), y = vMundo.y;
      vec3 n = vNor, c, e = vec3(0.0), base; vec2 uv, tam, m, g = vec2(0.0); // m = metros na superfície; g = inclinação do relevo, nos mesmos eixos de m
      bool piso = vNor.y > 0.5 && y < 1.0, topo = vNor.y > 0.5 && !piso; float veio = 0.0; gAspero = 0.62; gEspec = 0.22;
      if (piso) { m = vec2(vMundo.x, zf); tam = vec2(1.6); uv = vec2(m.x + 0.8, m.y) / tam; uv.x += 0.5 * mod(floor(uv.y), 2.0); base = uPiso; }
      else if (topo) { m = vec2(vMundo.x, zf); tam = vec2(0.62, 1.3); uv = m / tam; uv.y += 0.5 * mod(floor(uv.x), 2.0); base = uParede * 1.12; }
      else { m = vec2(zf, y); tam = y < 0.72 ? vec2(2.4, 0.72) : vec2(1.6, 0.70); uv = vec2(zf, y - (y < 0.72 ? 0.0 : 0.72)) / tam; uv.x += 0.5 * mod(floor(uv.y), 2.0); base = uParede; }
      // ---------- blocos ----------
      vec2 cel = floor(uv), f = fract(uv), b = min(f, 1.0 - f) * tam; float r = h(cel + (y < 0.72 && !piso ? 70.0 : 3.0)), quinaX = step(b.x, b.y), d = min(b.x, b.y);
      vec3 g1 = ruidoG(m * 2.9 + r * 40.0), g2 = ruidoG(m * 9.7 + r * 17.0); d += (g1.x - 0.5) * 0.05;
      float junta = 1.0 - smoothstep(0.015, 0.060, d), t = clamp((d - 0.01) / 0.13, 0.0, 1.0); veio = junta;
      c = base * (0.60 + 0.40 * r + 0.30 * (g1.x - 0.5) + 0.16 * (g2.x - 0.5) * miudo); c = mix(c, c * vec3(1.10, 0.98, 0.86), step(0.72, h(cel + 21.0)) * 0.7); // uma pedra ou outra de outro tom
      c *= 1.0 + 0.45 * smoothstep(0.045, 0.075, d) * smoothstep(0.17, 0.08, d); c *= 1.0 - 0.74 * junta;
      vec2 para = quinaX > 0.5 ? vec2(f.x < 0.5 ? 1.0 : -1.0, 0.0) : vec2(0.0, f.y < 0.5 ? 1.0 : -1.0);
      g = para * 6.0 * t * (1.0 - t) * 0.46 + g1.yz * 0.13 + g2.yz * 0.07 * miudo + (vec2(r, h(cel + 9.0)) - 0.5) * 0.22; // chanfro, grão, e cada bloco um pouco torto
      float agua = 0.0;
      if (piso) {
        float ax = abs(vMundo.x), l = sign(vMundo.x); c *= 0.62 + 0.38 * smoothstep(5.85, 4.4, ax);
        // tapete velho, de beira roída
        float borda = 1.72 + (ruido(vec2(zf * 1.7, l * 5.0)) - 0.5) * 0.22, tp = uTapeteF * (1.0 - smoothstep(borda - 0.03, borda + 0.03, ax)) * (0.72 + 0.28 * smoothstep(0.25, 0.42, ruido(vec2(vMundo.x * 1.3, zf * 0.8))));
        if (tp > 0.0) {
          float fio = sin(vMundo.x * 95.0) * sin(zf * 95.0) * miudo; vec3 tc = uTapete * (0.74 + 0.30 * g2.x + 0.12 * fio); float lz = abs(fract(zf / 3.0) - 0.5) * 3.0, lo = lz + ax;
          tc = mix(tc, uTapete * 2.0, smoothstep(0.07, 0.0, abs(lo - 0.95)) * 0.75); tc = mix(tc, uTapete * 0.45, smoothstep(0.62, 0.58, lo) * 0.8); vec2 fl = vec2(ax, lz); float pt = length(fl) - 0.30 - 0.10 * cos(atan(fl.y, fl.x) * 4.0); // flor no meio do losango
          vec3 ouro = vec3(1.0, 0.62, 0.16); tc = mix(tc, ouro, smoothstep(0.03, 0.0, pt) * 0.65); tc = mix(tc, ouro, smoothstep(0.05, 0.02, abs(ax - 1.45)) * 0.85); tc = mix(tc, ouro, smoothstep(0.03, 0.01, abs(ax - 1.33 - 0.05 * sin(zf * 9.0))) * 0.55);
          c = mix(c, tc, tp); veio *= 1.0 - tp; g = mix(g, g2.yz * 0.10 + vec2(0.0, sin(zf * 2.1 + vMundo.x) * 0.05), tp); gEspec = mix(gEspec, 0.05, tp); gAspero = mix(gAspero, 0.9, tp);
        }
        // canaleta no canto, com o que corre nela
        float cn = smoothstep(4.98, 5.04, ax) * smoothstep(5.62, 5.56, ax), bc = smoothstep(4.80, 4.86, ax) * smoothstep(5.80, 5.74, ax) - cn; c = mix(c, base * (0.95 + 0.25 * g1.x), bc * 0.8); veio *= 1.0 - bc; g += vec2(l, 0.0) * (smoothstep(4.94, 5.0, ax) * smoothstep(5.08, 5.0, ax) * 0.9 - smoothstep(5.50, 5.60, ax) * smoothstep(5.68, 5.60, ax) * 0.9);
        if (cn > 0.0) { vec2 q = vec2((ax - 5.3) * 3.4, zf); vec3 cc = base * 0.12, ce = vec3(0.0); ${canal} c = mix(c, cc, cn); e += ce * cn; veio *= 1.0 - cn; g *= 1.0 - 0.7 * cn; }
        // poças: a pedra some debaixo da água, escurece e vira espelho para as tochas
        agua = smoothstep(0.60, 0.70, ruido(vec2(vMundo.x * 0.42 + 9.0, zf * 0.30)) + 0.10 * (g1.x - 0.5) + junta * 0.10) * (1.0 - 0.85 * tp) * (1.0 - cn);
        ${chao}
        g = mix(g, vec2(ruidoG(vec2(vMundo.x * 3.0, zf * 3.0 + uTempo * 0.5)).y, ruidoG(vec2(vMundo.x * 3.0 + 7.0, zf * 3.0 - uTempo * 0.4)).z) * 0.05, agua); c *= 1.0 - 0.52 * agua; gAspero = mix(gAspero, 0.22, agua); gEspec = mix(gEspec, 0.5, agua);
        n = normalize(vec3(-g.x * perto, 1.0, -g.y * perto)); gAberto = 0.55 + 0.45 * smoothstep(5.85, 4.7, ax);
      } else if (topo) { n = normalize(vec3(-g.x * perto, 1.0, -g.y * perto)); c *= 0.9; }
      else {
        // ---------- parede ----------
        float k = floor(zf / ${PASSO_TOCHA.toFixed(1)}), lado = vNor.x > 0.0 ? 0.0 : 1.0, tipo = mod(k * 3.0 + lado, 5.0), sorte = h(vec2(k, lado + 2.0)); vec2 q = vec2(zf - (k + 0.5) * ${PASSO_TOCHA.toFixed(1)}, y), ga;
        bool vao = tipo < 0.5 || (tipo > 1.5 && tipo < 3.5), janela = vao && (tipo < 0.5 || tipo > 2.5); float da = vao ? arco(q, ga) : 9.0, luzJ = 0.0;
        c *= 0.62 + 0.38 * smoothstep(0.0, 1.8, y);
        // rodapé com a quina gasta e cornija com dentes
        float ro = smoothstep(0.62, 0.70, y) * smoothstep(0.86, 0.72, y); c = mix(c, base * (1.05 + 0.25 * g1.x), ro * 0.85); veio *= 1.0 - ro; g.y = mix(g.y, -1.1 * smoothstep(0.76, 0.70, y) + 0.8 * smoothstep(0.76, 0.84, y), ro);
        float co = smoothstep(4.86, 4.90, y); if (co > 0.0) { float dt = smoothstep(0.30, 0.34, abs(fract(zf / 0.52) - 0.5)) * step(y, 5.12), fr = (y - 5.12) / 0.48; c = mix(c, base * (1.0 + 0.3 * g1.x), co); c *= 1.0 - 0.72 * dt; c *= 1.0 - 0.5 * smoothstep(0.05, 0.0, abs(y - 5.12)) - 0.5 * smoothstep(0.03, 0.0, abs(y - 5.36)); g.y = mix(g.y, y > 5.12 ? -sin(fract(fr * 2.0) * 3.14) * 0.8 : 0.0, 0.8); veio *= 1.0 - co; }
        if (da < 0.36) {
          if (da > 0.0) { // moldura: cordão redondo e pedras do arco
            float a = y < 2.6 ? y / 0.62 : 4.2 + atan(y - 2.6, abs(q.x) + 0.4) * 3.4, jt = smoothstep(0.05, 0.0, abs(fract(a) - 0.5) * 0.6), t2 = da / 0.36; c = base * (1.02 + 0.22 * h(vec2(floor(a + 0.5), k)) + 0.35 * (g1.x - 0.5)) * (1.0 - 0.55 * jt * step(0.42, t2)); veio *= 0.0;
            float rolo = t2 < 0.42 ? cos(t2 / 0.42 * 3.14159) : cos((t2 - 0.42) / 0.58 * 3.14159) * 0.6; g = ga * rolo * 1.25 * -1.0 + g1.yz * 0.10; c *= 1.0 - 0.6 * smoothstep(0.05, 0.0, abs(t2 - 0.42)) - 0.35 * smoothstep(0.86, 1.0, t2);
          } else { // o vão: calcula o que se vê lá dentro pela direção do olhar, e assim ele tem fundura de verdade
            vec3 v = vMundo - cameraPosition; float fundo = janela ? 0.34 : 0.95; vec2 q2 = q + v.zy * (fundo / max(0.05, abs(v.x))), gb; float db = arco(q2, gb); veio = 0.0;
            if (db > -0.02) { float s = clamp(-da / max(0.001, db - da), 0.0, 1.0); c = base * (0.80 + 0.3 * g1.x) * mix(1.0, 0.42, s); g = vec2(0.0); n = normalize(vec3(vNor.x * 0.35, -gb.y, -gb.x)); vec2 bq = abs(fract(vec2(s * fundo * 3.0, y / 0.62)) - 0.5); c *= 1.0 - 0.45 * smoothstep(0.46, 0.5, bq.y); luzJ = janela ? s : 0.0; }
            else { float s = -db, claro = 0.0; c = base * 0.30 * (0.6 + 0.6 * g1.x) * smoothstep(-0.1, 0.5, s); g *= 0.4; ${dentro} }
          }
        } else if (janela) luzJ = 0.55 * smoothstep(1.5, 0.36, da);
        if (luzJ > 0.0) e += c * mix(uVidro[0], uVidro[1], 0.5 + 0.5 * sin(q.y * 2.0 + sorte * 6.0)) * luzJ * 1.1; // a janela colore a pedra em volta
        c *= mix(1.0, 0.66, smoothstep(0.55, 0.37, da) * step(0.36, da)); // sombra da moldura
        ${pele}
        if (n == vNor) n = normalize(vNor * 1.0 + vec3(0.0, -g.y, -g.x) * perto); gAberto = (0.5 + 0.5 * smoothstep(0.0, 1.6, y)) * (0.62 + 0.38 * smoothstep(6.0, 4.9, abs(q.x))); // cantos do chão e dos pilares recebem menos luz
      }
      vec3 l = c * iluminar(n); l += gReflexo + e * (1.0 - 0.9 * uEscuro);
      float brasa = smoothstep(0.42, 0.78, ruido(vec2(vMundo.x * 0.55 + y * 0.4, zf * 0.42)));
      l += uVeio * uVeioF * veio * brasa * (0.75 + 0.35 * sin(uTempo * 2.0 + zf));
      gl_FragColor = vec4(finalizar(l), 1.0);
      ${PARA_TELA}
    }`,
});
