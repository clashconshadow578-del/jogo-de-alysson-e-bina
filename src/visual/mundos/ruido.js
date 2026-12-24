// Ruídos que os shaders do cenário dividem.
export const RUIDO = /* glsl */`
  float h(vec2 p) { p = fract(p * vec2(0.1031, 0.1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.13); }
  float ruido(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
  // o mesmo ruído com a inclinação dele junto (y e z): dá relevo liso, sem depender dos pixels vizinhos
  vec3 ruidoG(vec2 p) { vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f), d = 6.0 * f * (1.0 - f); float a = h(i), b = h(i + vec2(1, 0)), c = h(i + vec2(0, 1)), e = h(i + vec2(1, 1)), k = a - b - c + e;
    return vec3(a + (b - a) * u.x + (c - a) * u.y + k * u.x * u.y, d.x * ((b - a) + k * u.y), d.y * ((c - a) + k * u.x)); }
  vec3 S(float r, float g, float b) { return pow(vec3(r, g, b), vec3(2.2)); }
`;
