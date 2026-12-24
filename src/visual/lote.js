// Lote = um modelo desenhado centenas de vezes em UMA chamada só para a placa de vídeo.
// É o segredo do desempenho: 1.000 esqueletos custam quase o mesmo que 1.
import * as THREE from 'three';
import { U, VERT_COMUM, FRAG_COMUM, PARA_TELA } from './luz.js';
import { cenaSombra } from './sombras.js';

// Partes que o shader mexe sozinho (caminhar, bater asa, balançar orelha...)
export const P = { fixo: 0, pernaE: 1, pernaD: 2, bracoE: 3, bracoD: 4, asaE: 5, asaD: 6, mola: 7, cabeca: 8, gira: 9, pata: 10, boca: 11, garra: 12, cobra: 13, tampa: 14, rola: 15, canelaE: 16, canelaD: 17 }; // de 11 a 15 só os chefões usam: queixo, braço que bate, coisa que serpenteia, queixo de cima e pedra que rola
// canela = do joelho para baixo. A junta é o joelho, e o quadril fica no dobro da altura dele

const vert = /* glsl */`
  attribute vec4 cor, junta, iPos, iDados, iCor;
  varying vec4 vCor; varying vec3 vNor; varying vec2 vFx, vGiro; varying vec3 vPeca; varying float vTipo;
  ${VERT_COMUM}
  #ifdef HEROI
    uniform vec4 uPose; uniform float uPasso, uMonta; // uMonta = 1: sentada na montaria, pernas abertas para os lados   tomba de lado, inclina para a frente, quanto ela corre (0 a 1), e o pulo   uPasso = em que ponto da passada ela está
  #endif
  uniform mat4 uLuzMat;
  mat3 rx(float a) { float s = sin(a), c = cos(a); return mat3(1.,0.,0., 0.,c,s, 0.,-s,c); }
  mat3 ry(float a) { float s = sin(a), c = cos(a); return mat3(c,0.,-s, 0.,1.,0., s,0.,c); }
  mat3 rz(float a) { float s = sin(a), c = cos(a); return mat3(c,s,0., -s,c,0., 0.,0.,1.); }
  #ifdef CHEFE
    uniform vec4 uChefe; // boca aberta, braço erguido, raiva, ponto fraco à mostra
  #endif
  void main() {
    vec3 p = position, n = normal;
    float f = iDados.y, s = sin(f), k = floor(junta.w + 0.05), tipo = floor((junta.w - k) * 10.0 + 0.5), pe = p.y; vec3 J = junta.xyz;
    #ifdef HEROI
      s *= uPose.z;
    #endif
    mat3 m = mat3(1.0); vTipo = tipo;
    #ifdef HEROI
      if (uMonta > 0.5 && (k > 15.5 || (k > 0.5 && k < 2.5))) { // montada: a coxa abre para a frente e para o lado, e a canela pende
        float l = J.x < 0.0 ? -1.0 : 1.0; m = ry(l * 0.92) * rx(-1.12 + s * 0.05);
        if (k > 15.5) { mat3 j = rx(1.22 - s * 0.08); p = j * (p - J) + J; n = j * n; J.y *= 2.0; }
        p = m * (p - J) + J; n = m * n; k = 0.0;
      }
    #endif
    if (k > 0.5) {
      if (k > 15.5) { // a canela dobra no joelho quando a perna vem para a frente, e depois acompanha a coxa
        float l = k < 16.5 ? 1.0 : -1.0, d = max(0.0, -cos(f) * l);
        #ifdef HEROI
          d *= uPose.z;
        #endif
        mat3 j = rx(0.10 + d * 1.25); p = j * (p - J) + J; n = j * n; J.y *= 2.0; m = rx(l * s * 0.75);
      }
      else if (k < 1.5) m = rx(s * 0.75);
      else if (k < 2.5) m = rx(-s * 0.75);
      else if (k < 3.5) m = rx(-s * 0.55);
      else if (k < 4.5) m = rx(s * 0.55);
      else if (k < 5.5) m = ry(sin(f * 2.6) * 0.55);
      else if (k < 6.5) m = ry(-sin(f * 2.6) * 0.55);
      else if (k < 7.5) m = rz(sin(f * 1.3 + p.x * 3.0) * 0.12) * rx(cos(f * 2.0) * 0.10);
      else if (k < 8.5) m = rz(s * 0.07) * rx(cos(f * 2.0) * 0.05);
      else if (k < 9.5) m = ry(f * 1.5);
      #ifdef CHEFE
      else if (k > 14.5) m = rx(f);
      else if (k > 13.5) m = rx(-uChefe.x * 0.42);
      else if (k > 12.5) { float d = length(p - junta.xyz); p += vec3(sin(f * 0.9 + d * 1.1 + junta.x * 3.0), sin(f * 0.7 + d * 0.9 + junta.z * 4.0) * 0.6, cos(f * 0.8 + d + junta.x * 2.0)) * d * 0.075; }
      else if (k > 11.5) m = rx(-uChefe.y * 0.95 + sin(f * 0.7 + junta.x) * 0.07) * rz(sin(f * 0.5) * 0.03);
      else if (k > 10.5) m = rx(uChefe.x * 0.62 + (0.5 + 0.5 * sin(f * 0.8)) * 0.05);
      #endif
      else m = rz(sin(f * 1.4 + junta.z * 5.0 + sign(junta.x)) * 0.22) * ry(cos(f * 1.4 + junta.z * 5.0) * 0.18);
      p = m * (p - J) + J; n = m * n;
    }
    #ifdef ANDA
      { // o corpo inteiro anda junto: o tronco torce ao contrário das pernas, o quadril joga para o pé que está no chão, e o peito vai na frente
        float h = smoothstep(0.30, 1.30, p.y), c = cos(f), sb = s;
        #ifdef HEROI
          c = cos(uPasso) * uPose.z; sb = sin(uPasso) * uPose.z; s = sb; // a asa bate noutro ritmo, mas o corpo é um só
        #endif
        mat3 t = ry(sb * 0.17 * h) * rz(c * 0.055 * h); p = t * p; n = t * n; p.x -= c * 0.045 * smoothstep(0.1, 0.7, p.y);
      }
    #endif
    #ifdef HEROI
      { mat3 t = rz(uPose.x) * rx(uPose.y); p = t * p; n = t * n; p.y += uPose.w; }
    #endif
    p.y *= iCor.w; p.xz *= 1.0 + (1.0 - iCor.w) * 0.6; // amassa e estica
    #ifdef CHEFE
      p *= 1.0 + sin(f * 0.6) * 0.012; // respira
    #endif
    #ifdef QUICA
      p.y += abs(s) * 0.09;
    #endif
    mat3 r = ry(iDados.x);
    vPeca = position; vCor = vec4(cor.rgb * iCor.rgb, cor.a); vNor = r * n; vFx = iDados.zw; vGiro = vec2(cos(iDados.x), sin(iDados.x));
    #ifdef SOMBRA
      gl_Position = uLuzMat * vec4(r * p * iPos.w + iPos.xyz, 1.0);
    #else
      gl_Position = projetar(r * p * iPos.w + iPos.xyz);
    #endif
  }
`;
const frag = /* glsl */`
  varying vec4 vCor; varying vec3 vNor; varying vec2 vFx, vGiro; varying vec3 vPeca; varying float vTipo;
  uniform float uAlfa; uniform vec2 uPele;
  ${FRAG_COMUM}
  float hp(vec3 p) { p = fract(p * vec3(0.1031, 0.1130, 0.1210)); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z * 5.31); }
  // ruído que devolve também para que lado ele sobe: é o que dá relevo sem gastar triângulo
  vec4 rel(vec3 x) {
    vec3 i = floor(x), w = fract(x), u = w * w * (3.0 - 2.0 * w), du = 6.0 * w * (1.0 - w); vec2 e = vec2(0.0, 1.0);
    float a = hp(i), b = hp(i + e.yxx), c = hp(i + e.xyx), d = hp(i + e.yyx), g = hp(i + e.xxy), h = hp(i + e.yxy), j = hp(i + e.xyy), k = hp(i + e.yyy);
    float k1 = b - a, k2 = c - a, k3 = g - a, k4 = a - b - c + d, k5 = a - c - g + j, k6 = a - b - g + h, k7 = -a + b + c - d + g - h - j + k;
    return vec4(a + k1 * u.x + k2 * u.y + k3 * u.z + k4 * u.x * u.y + k5 * u.y * u.z + k6 * u.z * u.x + k7 * u.x * u.y * u.z,
      du * vec3(k1 + k4 * u.y + k6 * u.z + k7 * u.y * u.z, k2 + k5 * u.z + k4 * u.x + k7 * u.z * u.x, k3 + k6 * u.x + k5 * u.y + k7 * u.x * u.y));
  }
  vec3 gTinge = vec3(1.0); float gPelo = 0.0; // cor do reflexo, e quanto a beirada é peluda
  // textura do material: mexe na cor, no relevo (n) e em como a luz reflete
  vec3 textura(vec3 c, inout vec3 n, float t) {
    float perto = smoothstep(30.0, 11.0, -vMundo.z); if (perto <= 0.0 || vCor.a > 0.6) return c;
    vec3 q = vPeca, g = vec3(0.0), c0 = c; float brusco = 0.0;
    if (t < 0.5) { vec4 a = rel(q * 5.5), b = rel(q * 24.0); c *= (0.88 + 0.24 * a.x) * (0.94 + 0.12 * b.x); g = a.yzw * 0.05 + b.yzw * 0.045; gAspero *= 0.85 + 0.35 * b.x; gTinge = mix(vec3(1.0), c, 0.3); }
    else if (t < 1.5) { // osso: manchas de velho, rachadura fina e porosidade
      vec4 a = rel(q * 4.6 + 3.0), b = rel(q * 27.0); float racha = smoothstep(0.035, 0.008, abs(a.x - 0.5)) * smoothstep(0.35, 0.6, b.x + 0.15);
      c = mix(c, c * vec3(0.60, 0.46, 0.30), smoothstep(0.48, 0.85, a.x) * 0.75); c *= 0.90 + 0.20 * b.x; c *= 1.0 - 0.6 * racha; g = a.yzw * 0.07 + b.yzw * 0.07; gAspero = 0.52; gEspec = 0.20;
    } else if (t < 2.5) { // metal: riscos, e ferrugem só no que é cinza
      vec4 a = rel(q * 4.0 + 7.0), b = rel(q * vec3(38.0, 6.0, 38.0)); float cinza = 1.0 - smoothstep(0.10, 0.30, max(max(c.r, c.g), c.b) - min(min(c.r, c.g), c.b)), fer = smoothstep(0.58, 0.74, a.x) * cinza;
      c *= 0.80 + 0.30 * b.x; c = mix(c, vec3(0.20, 0.075, 0.025) * (0.6 + b.x), fer * 0.7); g = b.yzw * 0.05 + a.yzw * 0.04; gAspero = mix(0.24 + 0.16 * b.x, 0.8, fer); gEspec = mix(0.85, 0.10, fer); gTinge = mix(vec3(1.0), normalize(c0 + 0.05) * 1.5, 0.75);
    } else if (t < 3.5) { // pelo: fios em pé, tufos claros e escuros, e a beirada fofa contra a luz
      vec4 b = rel(q * 6.0), a = rel((q + (b.yzw) * 0.012) * vec3(46.0, 34.0, 8.0)); float fio = a.x * 0.65 + hp(floor(vec3(q.x * 90.0, q.y * 70.0, q.z * 9.0))) * 0.35; c *= (0.38 + 1.10 * fio) * (0.72 + 0.50 * b.x); g = a.yzw * 0.24 + b.yzw * 0.10; gAspero = 0.7; gEspec = 0.06; gPelo = 0.35 + 0.9 * fio;
    } else if (t > 4.5 && t < 5.5) { // escama: cada célula é um calombo com a borda escura
      vec3 e = q * 15.0, i = floor(e - 0.5), melhor = vec3(0.0); float d1 = 9.0, d2 = 9.0;
      for (int k = 0; k < 8; k++) { vec3 o = i + vec3(float(k & 1), float((k >> 1) & 1), float(k >> 2)), w = o + 0.25 + 0.5 * vec3(hp(o), hp(o + 17.0), hp(o + 41.0)) - e; float d = dot(w, w); if (d < d1) { d2 = d1; d1 = d; melhor = w; } else if (d < d2) d2 = d; }
      float vao = smoothstep(0.02, 0.26, sqrt(d2) - sqrt(d1)); vec4 a = rel(q * 5.0); c *= (0.42 + 0.66 * vao) * (0.80 + 0.42 * a.x); g = -melhor * 0.42 * vao + a.yzw * 0.03; gAspero = 0.34; gEspec = 0.30; gTinge = mix(vec3(1.0), c0 * 1.8, 0.4);
    } else if (t > 5.5 && t < 6.5) { // rocha: grão grosso, rachadura funda e musgo no que olha para cima
      vec4 a = rel(q * 3.4 + 1.7), b = rel(q * 11.0), d = rel(q * 34.0); float racha = smoothstep(0.045, 0.0, abs(a.x + (b.x - 0.5) * 0.25 - 0.5));
      c *= (0.62 + 0.38 * a.x + 0.38 * b.x) * (0.86 + 0.28 * d.x) * (1.0 - 0.72 * racha); float frio = step(c0.r, c0.g) * (1.0 - smoothstep(0.08, 0.15, max(max(c0.r, c0.g), c0.b) - min(min(c0.r, c0.g), c0.b))); c = mix(c, vec3(0.10, 0.17, 0.05) * (0.6 + b.x), smoothstep(0.55, 0.95, n.y + (b.x - 0.5) * 0.9) * 0.6 * frio); g = a.yzw * 0.10 + b.yzw * 0.16 + d.yzw * 0.08; gAspero = 0.78; gEspec = 0.09;
    } else if (t > 6.5) { // faixa de múmia: voltas tortas de pano, uma por cima da outra
      vec4 a = rel(q * 3.2 + 2.0), b = rel(q * 26.0); float v = q.y * 13.0 + (a.x - 0.5) * 3.4 + q.x * 1.6, f = fract(v), vao = smoothstep(0.0, 0.14, f) * (1.0 - 0.35 * smoothstep(0.80, 1.0, f)), fio = sin(q.y * 150.0) * sin((q.x + q.z) * 150.0);
      c *= (0.34 + 0.72 * vao) * (0.84 + 0.30 * hp(vec3(floor(v), 3.0, 7.0))) * (0.90 + 0.20 * b.x) * (1.0 + 0.08 * fio); c = mix(c, c * vec3(0.62, 0.48, 0.32), smoothstep(0.55, 0.85, rel(q * 6.0).x) * 0.7); g = vec3(0.0, -(1.0 - smoothstep(0.0, 0.22, f)) * 0.9 + 0.16, 0.0) + b.yzw * 0.06; gAspero = 0.9; gEspec = 0.04; gPelo = 0.35;
    } else { // pano: dobras compridas e a trama de perto
      vec4 a = rel(q * vec3(6.5, 1.9, 6.5) + 5.0), b = rel(q * 20.0); float fio = sin(q.x * 105.0) * sin((q.y + q.z) * 105.0); c *= (0.80 + 0.36 * a.x) * (1.0 + 0.07 * fio * smoothstep(14.0, 5.0, -vMundo.z)) * (0.94 + 0.12 * b.x); g = a.yzw * 0.20 + b.yzw * 0.03; gAspero = 0.86; gEspec = 0.05; gPelo = 0.45;
    }
    g = vec3(vGiro.x * g.x + vGiro.y * g.z, g.y, vGiro.x * g.z - vGiro.y * g.x); n = normalize(n - (g - dot(g, n) * n) * perto); return mix(c0, c, perto);
  }
  #ifdef ENCANTO
    // o brilho encantado que corre por cima do acessório: cada conjunto tem o seu desenho (ver auras.js)
    uniform vec4 uEnc; uniform vec3 uEncA, uEncB; // uEnc = desenho, força, tamanho, velocidade
    float h1(vec3 p) { p = fract(p * vec3(0.1031, 0.1130, 0.1210)); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z * 5.31); }
    float ru(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); vec2 e = vec2(0.0, 1.0);
      return mix(mix(mix(h1(i), h1(i + e.yxx), f.x), mix(h1(i + e.xyx), h1(i + e.yyx), f.x), f.y), mix(mix(h1(i + e.xxy), h1(i + e.yxy), f.x), mix(h1(i + e.xyy), h1(i + e.yyy), f.x), f.y), f.z); }
    vec3 encanto(vec3 q, float borda) {
      vec3 p = q * uEnc.z; float t = uTempo * uEnc.w, k = uEnc.x, a = 0.0, m = 0.5 + 0.5 * sin(t + p.y * 2.0);
      if (k < 0.5) { a = pow(0.5 + 0.5 * sin(p.x * 1.4 + p.y * 2.6 - t * 3.0), 14.0); a += 0.5 * pow(ru(p * 1.5 - vec3(0.0, t, 0.0)), 4.0); }                 // fantasma: faixa de luz passando
      else if (k < 1.5) { float w = sin(p.y * 5.0 + sin(p.x * 4.0 + t * 1.7) - t * 2.4); a = smoothstep(0.75, 1.0, w) + smoothstep(0.8, 1.0, sin(p.x * 6.0 + p.y * 3.0 + t * 2.0)) * 0.5; } // maré
      else if (k < 2.5) { float g = min(abs(fract(p.y * 2.2 + 0.15 * sin(p.x * 9.0)) - 0.5), abs(fract(atan(p.x, p.z) * 1.6) - 0.5)); a = smoothstep(0.07, 0.0, g) * (0.4 + 0.6 * sin(t * 3.0 + p.y * 5.0)); } // teia
      else if (k < 3.5) { float n = abs(ru(p * 2.0 + vec3(0.0, floor(t * 7.0) * 1.7, 0.0)) - 0.5); a = smoothstep(0.05, 0.0, n) * step(0.35, h1(vec3(floor(t * 9.0)))) * 1.6; }          // eletricidade
      else if (k < 4.5) { float n = ru(p * vec3(3.0, 1.6, 3.0) - vec3(0.0, t * 2.4, 0.0)); a = smoothstep(0.5, 0.85, n) * 1.5; m = n; }                                           // fogo subindo
      else if (k < 5.5) { a = 0.5 + 0.5 * sin(p.y * 3.0 + 4.0 * ru(p + t * 0.4)); m = fract(a + t * 0.2); a = pow(a, 3.0); }                                                      // madrepérola
      else if (k < 6.5) { float n = abs(ru(p * 1.6) - 0.5) + abs(ru(p * 3.4 + 9.0) - 0.5) * 0.4; a = smoothstep(0.09, 0.02, n) * (0.7 + 0.6 * sin(t * 2.0)); }                    // rachadura acesa
      else if (k < 7.5) { float s = fract((p.y * 1.3 + p.x * 0.9) - t * 0.35); a = smoothstep(0.42, 0.48, s) * smoothstep(0.98, 0.92, s) * 0.55; m = step(0.7, s); }               // listra de bala
      else if (k < 8.5) { vec3 c = floor(p * 7.0); float b = h1(c); a = pow(0.5 + 0.5 * sin(t * 4.0 + b * 40.0), 18.0) * step(0.45, b) * 1.8 + 0.12; m = b; }                      // geada piscando
      else if (k < 9.5) { float n = ru(p * 1.3 + t * 0.25); vec3 c = floor(p * 9.0); a = smoothstep(0.35, 0.9, n) * 0.8 + step(0.93, h1(c)) * (0.8 + 0.8 * sin(t * 5.0 + h1(c + 3.0) * 30.0)); m = n; } // galáxia
      else { vec3 arco = 0.5 + 0.5 * cos(6.283 * (p.y * 0.35 + p.x * 0.2 - t * 0.25 + vec3(0.0, 0.33, 0.67))); return arco * (0.35 + borda * 1.3 + pow(0.5 + 0.5 * sin(p.y * 6.0 - t * 4.0), 10.0)) * uEnc.y; } // arco-íris
      return mix(uEncA, uEncB, clamp(m, 0.0, 1.0)) * (a + borda * 0.9) * uEnc.y;
    }
  #endif
  #ifdef CHEFE
    uniform vec4 uChefe; uniform vec3 uAura;
    float hc(vec3 p) { p = fract(p * vec3(0.1031, 0.1130, 0.1210)); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z * 5.31); }
    float rc(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); vec2 e = vec2(0.0, 1.0);
      return mix(mix(mix(hc(i), hc(i + e.yxx), f.x), mix(hc(i + e.xyx), hc(i + e.yyx), f.x), f.y), mix(mix(hc(i + e.xxy), hc(i + e.yxy), f.x), mix(hc(i + e.xyy), hc(i + e.yyy), f.x), f.y), f.z); }
  #endif
  void main() {
    vec3 n = normalize(vNor), v = normalize(cameraPosition - vMundo);
    float borda = pow(1.0 - max(dot(n, v), 0.0), 3.0);
    gAberto = mix(0.62, 1.0, smoothstep(0.0, 1.1, vMundo.y)); gAspero = uPele.x; gEspec = uPele.y; // perto do chão chega menos luz de volta
    vec3 base = textura(vCor.rgb, n, vTipo), c = base * iluminar(n) + gReflexo * gTinge;
    c += base * borda * gPelo * (uAmb * 0.7 + uSol * 0.55 + uTocha * 0.2) * (1.0 - 0.8 * uEscuro);
    #ifdef CHEFE
      float m1 = rc(vPeca * 2.3 + 7.0), m2 = rc(vPeca * 7.5), pele = (0.42 + 0.75 * m1) * (0.72 + 0.5 * m2); // pele encardida: manchas grandes e porosidade
      c = mix(c * pele, c, min(1.0, vCor.a * 1.5));
      c *= mix(0.62, 1.12, smoothstep(0.0, 4.5, vPeca.y));                                                 // os pés ficam na sombra
      c += vCor.rgb * (0.10 + uAura * 0.26) * (0.6 + 0.4 * n.y) * (1.0 - 0.92 * smoothstep(0.75, 0.95, uEscuro)); // luz própria: no escuro total sobram só os olhos
      c += borda * uAura * (1.0 - 0.7 * smoothstep(0.75, 0.95, uEscuro)) * (0.55 + 0.9 * uChefe.z + 0.25 * sin(uTempo * 3.0));                             // contorno aceso: o bicho se destaca do escuro
      c += uAura * uChefe.w * (0.12 + 0.12 * sin(uTempo * 16.0));                                          // ponto fraco à mostra: pisca inteiro
    #endif
    c += borda * (uTocha * 0.16 + uHeroiCor * 0.05) * (0.4 + vCor.rgb);
    c += vCor.rgb * vCor.a * 1.9                        // partes que brilham sozinhas
    #ifdef CHEFE
      * (0.8 + 0.7 * uChefe.z + 0.25 * sin(uTempo * (4.0 + uChefe.z * 9.0) + vPeca.y))
    #endif
    ;
    #ifdef ENCANTO
      vec3 en = encanto(vPeca, borda); // no lugar da cor, não por cima: peça clara não estoura no branco
      c = c * (1.0 - 0.7 * min(1.0, max(max(en.r, en.g), en.b))) + en * 0.8;
    #endif
    c = mix(c, vec3(0.45, 0.85, 1.5) * (0.35 + c), vFx.y * 0.65); // congelado
    c = mix(c, vec3(1.7, 1.55, 1.5), vFx.x * 0.8);       // levou tiro
    gl_FragColor = vec4(finalizar(c), uAlfa * (1.0 + borda * 0.8));
    ${PARA_TELA}
  }
`;

// encanto = { forma, forca, tam, vel, a, b }: só as peças raras usam   chefe = a cor do contorno: só os chefões usam
// aspero e espelho = como a luz bate nele: 0.5 e 0.12 é pano e osso; metal e vidro são mais lisos e espelham mais
//   anda = tem joelho e balanço de quem caminha (o modelo diz: geo.userData.anda)   heroi = obedece à pose dela (uPose)
export const POSE = { value: new THREE.Vector4(0, 0, 1, 0) }, PASSO = { value: 0 }, MONTA = { value: 0 };
// a mesma conta do shader, para a arma ficar na mão dela (ver arsenal.js)
const suave = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
export function posar([x, y, z]) {
  const { x: tomba, y: frente, z: corre, w: pulo } = POSE.value, s = Math.sin(PASSO.value) * corre, c = Math.cos(PASSO.value) * corre, h = suave(0.3, 1.3, y), base = y, gira = (a, b, g) => [a * Math.cos(g) - b * Math.sin(g), a * Math.sin(g) + b * Math.cos(g)];
  [x, y] = gira(x, y, c * 0.055 * h); { const g = s * 0.17 * h; [x, z] = [x * Math.cos(g) + z * Math.sin(g), z * Math.cos(g) - x * Math.sin(g)]; } x -= c * 0.045 * suave(0.1, 0.7, base);
  [y, z] = gira(y, z, frente); [x, y] = gira(x, y, tomba); return [x, y + pulo + Math.abs(s) * 0.09, z];
}

export function material({ alfa = 1, quica = false, anda = false, heroi = false, dois = false, encanto = null, chefe = null, aspero = 0.5, espelho = 0.14 } = {}) {
  return new THREE.ShaderMaterial({
    vertexShader: vert, fragmentShader: frag, uniforms: { ...U, uAlfa: { value: alfa }, uPele: { value: new THREE.Vector2(aspero, espelho) }, uPose: POSE, uPasso: PASSO, uMonta: MONTA, ...(encanto && { uEnc: { value: new THREE.Vector4(encanto.forma, encanto.forca, encanto.tam, encanto.vel) }, uEncA: { value: new THREE.Color(encanto.a) }, uEncB: { value: new THREE.Color(encanto.b) } }), ...(chefe && { uAura: { value: new THREE.Color(chefe) } }) },
    defines: { ...(quica && { QUICA: 1 }), ...((anda || heroi) && { ANDA: 1 }), ...(heroi && { HEROI: 1 }), ...(encanto && { ENCANTO: 1 }), ...(chefe && { CHEFE: 1 }) }, transparent: alfa < 1, depthWrite: alfa >= 1,
    side: dois || alfa < 1 ? THREE.DoubleSide : THREE.FrontSide,
  });
}

// o mesmo monstro, visto do sol: só a silhueta interessa
const vultos = {};
const vulto = (mat) => { const { QUICA, CHEFE, ANDA, HEROI } = mat.defines, k = `${!!QUICA}${!!CHEFE}${!!ANDA}${!!HEROI}`; return (vultos[k] ||= new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: 'void main() { gl_FragColor = vec4(1.0); }', uniforms: { ...U, uPose: POSE, uPasso: PASSO, uMonta: MONTA }, defines: { SOMBRA: 1, ...(ANDA && { ANDA: 1 }), ...(HEROI && { HEROI: 1 }), ...(QUICA && { QUICA: 1 }), ...(CHEFE && { CHEFE: 1 }) }, side: THREE.DoubleSide, colorWrite: false })); };

export class Lote {
  constructor(cena, geo, mat, max, ordem = 0) {
    const g = (this.g = new THREE.InstancedBufferGeometry());
    g.index = geo.index;
    for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k]);
    this.max = max; this.n = 0;
    const novo = (nome) => {
      const at = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4);
      at.setUsage(THREE.DynamicDrawUsage); g.setAttribute(nome, at); return at;
    };
    this.aP = novo('iPos'); this.aD = novo('iDados'); this.aC = novo('iCor');
    this.p = this.aP.array; this.d = this.aD.array; this.c = this.aC.array;
    this.mesh = new THREE.Mesh(g, mat);
    this.mesh.frustumCulled = false; this.mesh.renderOrder = ordem;
    g.instanceCount = 0;
    cena.add(this.mesh);
    if (mat.depthWrite && !cena.userData.semSombra) { this.vulto = new THREE.Mesh(g, vulto(mat)); this.vulto.frustumCulled = false; cenaSombra.add(this.vulto); } // o que é transparente não faz sombra
  }

  semSombra() { if (this.vulto) { cenaSombra.remove(this.vulto); this.vulto = null; } return this; }

  // posição + escala | rotação, fase da animação, brilho do tiro, gelo | cor + achatamento
  poe(x, y, z, e = 1, rot = 0, fase = 0, flash = 0, gelo = 0, r = 1, g = 1, b = 1, alt = 1) {
    if (this.n >= this.max) return;
    const k = this.n++ * 4, { p, d, c } = this;
    p[k] = x; p[k + 1] = y; p[k + 2] = z; p[k + 3] = e;
    d[k] = rot; d[k + 1] = fase; d[k + 2] = flash; d[k + 3] = gelo;
    c[k] = r; c[k + 1] = g; c[k + 2] = b; c[k + 3] = alt;
  }

  envia() {
    this.g.instanceCount = this.n; this.mesh.visible = this.n > 0; if (this.vulto) this.vulto.visible = this.n > 0;
    if (this.n) for (const a of [this.aP, this.aD, this.aC]) { a.clearUpdateRanges(); a.addUpdateRange(0, this.n * 4); a.needsUpdate = true; }
    this.n = 0;
  }
}
