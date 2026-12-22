// Mede quanto custa um quadro das regras com a tela lotada. A meta é bem menos que 16,6 ms (60 quadros por segundo).
import { novaPartida, passo } from '../src/regras/partida.js';
import { addArma } from '../src/regras/cartas.js';
import { inimigo } from '../src/regras/hordas.js';
import { novoSave } from '../src/progresso/progresso.js';
import { semente } from '../src/regras/util.js';

for (const [n, nome] of [[200, 'fase normal'], [600, 'bagunça'], [1400, 'limite máximo']]) {
  const s = novaPartida({ save: novoSave(), rng: semente(5) });
  for (const id of ['escopeta', 'bazuca', 'drone', 'raio', 'serras', 'gelo', 'laser']) addArma(s, id);
  for (const w of s.armas) { w.proj += 6; w.cad = 4; w.dano = 0.001; w.perf = 3; }
  s.soldados = 40; s.fase = 6; const ms = []; let balas = 0;
  for (let q = 0; q < 900; q++) {
    while (s.n < n) inimigo(s, Math.floor(s.rng() * 6), (s.rng() * 2 - 1) * 5, -60 + s.rng() * 50);
    s.vida = 1e9; s.modo = 'corrida'; s.ft = 1; s.pendentes = 0; s.nivel = 1; s.xp = 0; s.soldados = 40;
    const a = performance.now(); passo(s, 1 / 60); if (q > 200) ms.push(performance.now() - a); balas = Math.max(balas, s.bn);
  }
  ms.sort((a, b) => a - b);
  console.log(`${nome.padEnd(14)} ${String(n).padStart(4)} inimigos, ${String(balas).padStart(4)} balas: média ${(ms.reduce((a, b) => a + b) / ms.length).toFixed(2)} ms, pior 1% ${ms[Math.floor(ms.length * 0.99)].toFixed(2)} ms`);
}
