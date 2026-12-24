// A orquestra: cada instrumento é calculado do zero, sem nenhum arquivo de som. Só contas aqui dentro, nada de AudioContext:
// dá para testar no Node, e o navegador faz tudo aos pedacinhos enquanto a tela abre (ver musica.js).
// Notas são semitons a partir do lá de 55 Hz. Cada instrumento é gravado em poucas notas (raiz) e as outras saem mudando a velocidade.
export const TAXA = 32000;
const N = 2048, { PI, sin, exp, min, max, abs, floor } = Math, SENO = new Float32Array(N + 1); for (let i = 0; i <= N; i++) SENO[i] = sin(i / N * 2 * PI);
export const hz = (n) => 55 * 2 ** (n / 12);
let semente = 7; const acaso = () => { semente = (semente * 16807) % 2147483647; return semente / 2147483647; }; // sempre o mesmo som, em qualquer aparelho
const pico = (f, centro, larg) => 1 / (1 + ((f - centro) / larg) ** 2); // ressonância do corpo do instrumento, ou da boca de quem canta

// uma volta da onda, somando os harmônicos que cabem. forca(n, f) = quanto tem do harmônico n, que soa em f hertz
function onda(f0, forca, embaralha = 0) {
  const t = new Float32Array(N + 1), q = min(70, floor(TAXA * 0.45 / f0)); let m = 0;
  for (let n = 1; n <= q; n++) { const a = forca(n, n * f0), fase = embaralha ? floor(acaso() * N * embaralha) : 0; if (abs(a) > 1e-4) for (let i = 0; i < N; i++) t[i] += a * SENO[(n * i + fase) & (N - 1)]; }
  for (let i = 0; i < N; i++) m = max(m, abs(t[i])); for (let i = 0; i < N; i++) t[i] /= m; t[N] = t[0]; return t;
}

// um naipe: várias vozes quase iguais tocando a mesma nota. escura e clara = duas ondas; brilho(t) mistura, env(t) é o volume
function naipe({ nota, dur, vozes, canais = 1, desafina, vib = 0, vibHz = 5.4, vibEm = 0.25, escura, clara, brilho, env, embaralha = 0, sopro = 0, soproEnv }) {
  const f0 = hz(nota), q = floor(dur * TAXA), a = onda(f0, escura, embaralha), b = clara ? onda(f0, clara, embaralha) : a, saida = Array.from({ length: canais }, () => new Float32Array(q));
  for (let v = 0; v < vozes; v++) {
    const s = saida[v % canais], cents = vozes > 1 ? (v / (vozes - 1) * 2 - 1) * desafina + (acaso() - 0.5) * desafina * 0.5 : 0, passo = f0 * 2 ** (cents / 1200) * N / TAXA, fv = vibHz * (0.9 + acaso() * 0.2), pv = acaso() * 2 * PI, vol = (0.8 + acaso() * 0.4) / vozes ** 0.7 * canais ** 0.5; let p = acaso() * N;
    for (let i = 0; i < q;) {
      const t = i / TAXA, k = brilho ? brilho(t) : 0, e = env(t) * vol, inc = passo * (1 + (vib ? vib / 1731 * min(1, max(0, (t - vibEm) / 0.35)) * sin(2 * PI * fv * t + pv) : 0)), fim = min(q, i + 32), e2 = env(fim / TAXA) * vol, de = (e2 - e) / (fim - i); let g = e;
      for (; i < fim; i++) { const j = p | 0, r = p - j; s[i] += ((a[j] + (a[j + 1] - a[j]) * r) * (1 - k) + (b[j] + (b[j + 1] - b[j]) * r) * k) * g; g += de; p += inc; if (p >= N) p -= N; }
    }
  }
  if (sopro) for (const s of saida) { let y = 0, z = 0; for (let i = 0; i < q; i++) { const x = acaso() * 2 - 1; y += (x - y) * 0.55; z += (y - z) * 0.12; s[i] += (y - z) * sopro * soproEnv(i / TAXA); } }
  return saida;
}
const sobe = (t, a) => (t < a ? t / a : 1), cauda = (t, dur, r) => min(1, max(0, (dur - t) / r));

// formas de espectro
const cordaEsc = (n, f) => (1 / n) * (0.35 + 1.1 * pico(f, 300, 140) + 0.8 * pico(f, 560, 200) + 0.7 * pico(f, 1250, 420)) * exp(-f / 2600);
const cordaCla = (n, f) => (1 / n) * (0.45 + 0.9 * pico(f, 460, 260) + 0.9 * pico(f, 1300, 500) + 0.8 * pico(f, 2900, 900)) * exp(-f / 5200);
const trompaEsc = (n, f) => exp(-(n - 1) * 0.62) * (0.5 + 0.8 * pico(f, 420, 260)), trompaCla = (n, f) => exp(-(n - 1) * 0.27) * (0.4 + 1.1 * pico(f, 520, 420)) * exp(-f / 3400);
const metalEsc = (n, f) => exp(-(n - 1) * 0.36) * (0.4 + pico(f, 900, 600)), metalCla = (n, f) => exp(-(n - 1) * 0.115) * (0.35 + 1.2 * pico(f, 1350, 700) + 0.5 * pico(f, 2600, 900)) * exp(-f / 6500);
const boca = (l) => (n, f) => n ** -0.75 * (0.012 + l.reduce((a, [c, b, g]) => a + g * pico(f, c, b), 0)), A = boca([[760, 95, 1], [1180, 110, 0.62], [2750, 170, 0.2], [3500, 220, 0.12]]), O = boca([[430, 80, 1], [820, 90, 0.5], [2700, 160, 0.09], [3300, 200, 0.05]]);

// corda dedilhada (Karplus-Strong): um sopro de ruído dando voltas numa linha que vai perdendo brilho
function dedilha(nota, dur, vida, brilho) {
  const q = floor(dur * TAXA), L = max(2, floor(TAXA / hz(nota) - 0.5)), linha = new Float32Array(L), s = new Float32Array(q); let y = 0, p = 0;
  for (let i = 0; i < L; i++) { y += ((acaso() * 2 - 1) - y) * brilho; linha[i] = y; } const cai = exp(-L / TAXA / vida * 3);
  for (let i = 0; i < q; i++) { const r = (p + 1) % L, v = linha[p]; s[i] = v; linha[p] = (v + linha[r]) * 0.5 * cai; p = r; }
  return { dados: [s], afina: (TAXA / (L + 0.5)) / hz(nota) }; // a linha tem tamanho inteiro: afina diz quanto faltou
}
// sino e tambor: parciais soltos, cada um morrendo no seu tempo. l = [vezes a frequência, volume, vida em segundos]
function parciais(f0, dur, l, queda = 0, quedaT = 0.05) {
  const q = floor(dur * TAXA), s = new Float32Array(q);
  for (const [m, g, vida] of l) { let p = 0; const k = exp(-1 / (vida * TAXA)); let e = g; for (let i = 0; i < q; i++) { p += f0 * m * (1 + queda * exp(-i / TAXA / quedaT)) * N / TAXA; while (p >= N) p -= N; s[i] += SENO[p | 0] * e; e *= k; } }
  return s;
}
function chiado(s, vol, vida, grave, agudo, ataque = 0) { // ruído entre duas cores (0 a 1), por cima do que já tem
  let a = 0, b = 0; for (let i = 0; i < s.length; i++) { const x = acaso() * 2 - 1, t = i / TAXA; a += (x - a) * agudo; b += (a - b) * grave; s[i] += (a - b) * vol * (ataque && t < ataque ? t / ataque : exp(-(t - ataque) / vida)); } return s;
}
const some = (s, r = 0.03) => { const q = floor(r * TAXA); for (let i = 0; i < q; i++) s[s.length - 1 - i] *= i / q; return s; };
const normal = (l, alvo) => { let m = 0; for (const s of l) for (let i = 0; i < s.length; i++) m = max(m, abs(s[i])); for (const s of l) for (let i = 0; i < s.length; i++) s[i] *= alvo / m; return l; };

// raiz = notas gravadas   faz(nota) = os canais (um ou dois)   vol = ajuste na mesa   eco = quanto vai para o salão   lado = onde senta (-1 esquerda, 1 direita)
export const INSTRUMENTOS = {
  harpa: { raiz: [24, 31, 38, 45, 52], vol: 0.62, eco: 0.5, lado: -0.35, faz: (n) => { const r = dedilha(n, 1.9, 1.5, 0.5); some(r.dados[0], 0.3); return r; } },
  flauta: { raiz: [33, 40, 47, 54], vol: 0.34, eco: 0.55, lado: 0.2, solta: 0.09, faz: (n) => naipe({ nota: n, dur: 2.6, vozes: 1, desafina: 0, vib: 22, vibHz: 5.1, escura: (k) => [0, 1, 0.42, 0.16, 0.06, 0.03][k] || 0, clara: (k) => [0, 1, 0.62, 0.3, 0.14, 0.07, 0.03][k] || 0, brilho: (t) => 0.35 + 0.2 * sin(t * 32), env: (t) => sobe(t, 0.07) * (0.86 + 0.14 * sin(t * 32 - 1)) * cauda(t, 2.6, 0.3), sopro: 0.1, soproEnv: (t) => (0.35 + 1.3 * exp(-t * 18)) * cauda(t, 2.6, 0.3) }) },
  cordas: { raiz: [12, 19, 26, 33, 40, 47], vol: 0.36, eco: 0.45, lado: 0, solta: 0.22, faz: (n) => naipe({ nota: n, dur: 3, vozes: 8, canais: 2, desafina: 11, vib: 14, escura: cordaEsc, clara: cordaCla, embaralha: 1, brilho: (t) => 0.25 + 0.35 * sobe(t, 0.7), env: (t) => sobe(t, 0.16) ** 0.8 * cauda(t, 3, 0.5), sopro: 0.012, soproEnv: (t) => sobe(t, 0.2) * cauda(t, 3, 0.5) }) },
  arco: { raiz: [0, 7, 14, 21, 28, 35, 42], vol: 0.56, eco: 0.24, lado: -0.25, faz: (n) => naipe({ nota: n, dur: 0.62, vozes: 6, desafina: 10, escura: cordaEsc, clara: cordaCla, embaralha: 1, brilho: (t) => 0.9 * exp(-t * 7), env: (t) => sobe(t, 0.014) * exp(-t * (6.4 + n * 0.05)) * cauda(t, 0.62, 0.1), sopro: 0.16, soproEnv: (t) => exp(-t * 55) }) },
  trompa: { raiz: [12, 19, 26, 33, 40], vol: 0.46, eco: 0.5, lado: 0.4, solta: 0.14, faz: (n) => naipe({ nota: n, dur: 2.7, vozes: 4, desafina: 6, vib: 7, vibHz: 4.8, vibEm: 0.5, escura: trompaEsc, clara: trompaCla, brilho: (t) => 0.75 * sobe(t, 0.09) * (0.55 + 0.45 * exp(-t * 2.4)), env: (t) => sobe(t, 0.06) * (0.78 + 0.22 * exp(-t * 3)) * cauda(t, 2.7, 0.4) }) },
  metais: { raiz: [12, 19, 26, 33, 40, 47], vol: 0.46, eco: 0.4, lado: 0.25, solta: 0.1, faz: (n) => naipe({ nota: n, dur: 2.2, vozes: 4, desafina: 8, vib: 9, vibEm: 0.45, escura: metalEsc, clara: metalCla, brilho: (t) => sobe(t, 0.05) * (0.45 + 0.55 * exp(-t * 4)), env: (t) => sobe(t, 0.028) * (0.62 + 0.38 * exp(-t * 6)) * cauda(t, 2.2, 0.35) }) },
  coro: { raiz: [19, 26, 33, 40], vol: 0.36, eco: 0.7, lado: 0, solta: 0.28, faz: (n) => naipe({ nota: n, dur: 3, vozes: 10, canais: 2, desafina: 17, vib: 26, vibHz: 5, vibEm: 0.1, escura: O, clara: A, embaralha: 1, brilho: (t) => sobe(t, 0.32), env: (t) => sobe(t, 0.22) * cauda(t, 3, 0.6), sopro: 0.02, soproEnv: (t) => sobe(t, 0.2) * cauda(t, 3, 0.6) }) },
  canto: { raiz: [12, 19, 26, 33], vol: 0.5, eco: 0.55, lado: 0, faz: (n) => naipe({ nota: n, dur: 0.75, vozes: 8, desafina: 19, vib: 12, vibEm: 0.05, escura: A, clara: O, embaralha: 1, brilho: (t) => sobe(t, 0.16), env: (t) => sobe(t, 0.03) * exp(-t * 4.2) * cauda(t, 0.75, 0.15), sopro: 0.12, soproEnv: (t) => exp(-t * 45) }) },
  celesta: { raiz: [36, 43, 50, 57], vol: 0.3, eco: 0.5, lado: -0.1, faz: (n) => [some(parciais(hz(n), 1.5, [[1, 1, 0.42], [4, 0.32, 0.16], [2, 0.12, 0.3], [6.1, 0.1, 0.05]]), 0.2)] },
  orgao: { raiz: [12, 21, 30, 39], vol: 0.24, eco: 0.65, lado: 0, solta: 0.12, faz: (n) => naipe({ nota: n, dur: 2.8, vozes: 4, canais: 2, desafina: 5, embaralha: 1, escura: (k) => [0, 1, 0.8, 0.5, 0.6, 0.12, 0.35, 0, 0.42, 0, 0.1, 0, 0.2][k] || 0, env: (t) => sobe(t, 0.03) * cauda(t, 2.8, 0.3) }) },
  // tambores: uma nota só
  taiko: { raiz: [0], vol: 0.74, eco: 0.34, lado: 0, faz: () => [some(chiado(parciais(52, 1.3, [[1, 1, 0.34], [1.59, 0.5, 0.17], [2.14, 0.34, 0.11], [2.65, 0.2, 0.07], [3.6, 0.12, 0.04]], 0.7, 0.035), 0.75, 0.028, 0.02, 0.22), 0.2)] },
  taikinho: { raiz: [0], vol: 0.6, eco: 0.3, lado: 0.35, faz: () => [some(chiado(parciais(104, 0.6, [[1, 1, 0.14], [1.59, 0.5, 0.08], [2.3, 0.3, 0.05]], 0.5, 0.025), 0.8, 0.02, 0.05, 0.4), 0.1)] },
  timpano: { raiz: [0, 7], vol: 0.7, eco: 0.45, lado: -0.3, faz: (n) => [some(chiado(parciais(hz(n) * 1.0, 1.7, [[1, 1, 0.5], [1.5, 0.55, 0.36], [1.98, 0.38, 0.28], [2.44, 0.2, 0.2], [0.5, 0.25, 0.2]], 0.06, 0.05), 0.4, 0.02, 0.03, 0.3), 0.3)] },
  caixa: { raiz: [0], vol: 0.5, eco: 0.3, lado: 0.1, faz: () => [some(chiado(chiado(parciais(186, 0.3, [[1, 0.6, 0.05], [1.7, 0.35, 0.035]], 0.3, 0.02), 0.9, 0.055, 0.18, 0.95), 0.35, 0.012, 0.1, 0.99), 0.05)] },
  chocalho: { raiz: [0], vol: 0.2, eco: 0.12, lado: -0.45, faz: () => [chiado(new Float32Array(floor(0.09 * TAXA)), 1, 0.018, 0.55, 1, 0.008)] },
  prato: { raiz: [0], vol: 0.3, eco: 0.4, lado: 0.15, faz: () => [some(chiado(parciais(410, 2.6, [[1, 0.1, 0.5], [2.71, 0.12, 0.7], [4.13, 0.12, 0.6], [5.43, 0.12, 0.5], [7.9, 0.1, 0.4], [11.3, 0.09, 0.35], [15.1, 0.07, 0.3]]), 1, 0.62, 0.32, 1), 0.5)] },
  subida: { raiz: [0], vol: 0.2, eco: 0.3, lado: 0, faz: () => { const s = chiado(new Float32Array(floor(1.6 * TAXA)), 1, 0.4, 0.3, 1); s.reverse(); return [some(s, 0.02)]; } },
};
for (const id in INSTRUMENTOS) INSTRUMENTOS[id].id = id;
export const NOTAS = Object.values(INSTRUMENTOS).flatMap((d) => d.raiz.map((n) => [d.id, n])); // a fila de gravação, na ordem do que o menu usa primeiro
export function gravar(id, nota) { const r = INSTRUMENTOS[id].faz(nota), dados = normal(r.dados || r, 0.9); return { dados, nota, afina: r.afina || 1 }; }

// o salão de pedra: o eco que junta tudo. Dois ouvidos, escurecendo conforme some
export function salao(taxa, dur = 2.4) {
  return [0, 1].map(() => { const q = floor(dur * taxa), s = new Float32Array(q); let y = 0; for (let i = 0; i < q; i++) { const t = i / taxa; if (t < 0.018) continue; y += ((acaso() * 2 - 1) - y) * (0.09 + 0.6 * exp(-t * 3)); s[i] = y * exp(-t * 2.7) * (t < 0.09 && acaso() < 0.004 ? 4 : 1); } return s; });
}
