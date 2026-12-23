// Armas arrancadas dos chefões: cada um tem uma chance pequena de deixar um pedaço dele para trás (ver regras/armas.js).
// Quem repete sobe o nível da arma, sem limite. Os campos são os mesmos de estrelas.js; de = quem dropa.
import { bala, B } from '../../regras/balas.js';
import { danoTiro } from '../../regras/arma.js';
import { baterArma, atordoar, envenenar, livre, naFaixa, ARMA_W } from '../../regras/armas.js';
import { proximos, emVolta, maisForte, lugar, pct } from '../../regras/magias.js';
import { ferir } from '../../regras/dano.js';
import { perto } from '../../regras/grade.js';
import { curar } from '../../regras/atributos.js';
import { CHEFE } from '../../regras/dano.js';

const vivo = (s, id) => { if (id < 0) return !!s.chefe; for (let i = 0; i < s.n; i++) if (s.eid[i] === id) return s.ehp[i] > 0; return false; };

export const TROFEUS = {
  femur: {
    nome: 'Fêmur do Caveirão', desc: 'Ossos girando que atravessam um monstro.', de: 'caveirao', dano: 1.4, cad: 1, perf: 1,
    skill: { nome: 'Levanta, defunto', desc: (f) => `Monstro morto tem ${Math.round(30 * f)}% de chance de virar uma caveira que caça outro, com ${pct(2.5 * f)} tiros de força`,
      matar(s, x, z, f) { if (s.rng() > 0.3 * f || !livre(s, 0.05)) return; s.fx.arma('femur', x, z); bala(s, B.golpeCaca, x, z, (s.rng() - 0.5) * 10, -4, 2.5 * f * danoTiro(s), 0.45, 1, 2.6, ARMA_W); } },
  },
  pinca: {
    nome: 'Pinça do Siri Brabo', desc: 'Bate forte e devagar.', de: 'siri', dano: 1.8, cad: 0.8,
    skill: { nome: 'Beliscão', cada: 5, desc: (f) => `A cada 5 tiros, belisca o mais perto: ${pct(3 * f)} tiros. Com menos de ${Math.round(20 * f)}% da vida, corta no meio`,
      tiro(s, f) { const [i] = proximos(s, 1, 16); if (i === undefined) return; const [x, z] = lugar(s, i), corta = i >= 0 && s.eelite[i] !== 2 && s.ehp[i] < s.emax[i] * 0.2 * f; s.fx.arma('pinca', x, z, corta ? 1 : 0); if (corta) { s.ecasca[i] = 0; ferir(s, i, s.ehp[i] * 1.01, ARMA_W + 128, false); } else baterArma(s, i, 3 * f); } },
  },
  teia: {
    nome: 'Lança-Teia da Viúva', desc: 'Todo tiro gruda e deixa o monstro lento.', de: 'aranha', dano: 1, cad: 1.3, perf: 1,
    skill: { nome: 'Rede', cada: 8, desc: (f) => `A cada 8 tiros, uma rede amarra até 8 monstros por 3 segundos: o dano de um passa ${Math.round(20 * f)}% para os outros`,
      tiro(s) {
        const [i] = proximos(s, 1, 22); if (i === undefined || i < 0) return; const x = s.ex[i], z = s.ez[i], ids = [];
        emVolta(s, x, z, 3, (j) => { if (ids.length < 8) { ids.push(s.eid[j]); atordoar(s, j, 3); } }); s.rede = { ids, t: s.t + 3, x, z }; s.fx.arma('teia', x, z);
      },
      acertar(s, i, dano, w, f) {
        if (i < 0) return dano; if (!w) s.elento[i] = Math.max(s.elento[i], 0.9);
        const r = s.rede; if (!r || r.t < s.t || !r.ids.includes(s.eid[i])) return dano;
        for (let j = 0, n = s.n, q = 0; j < n && q < r.ids.length; j++) if (r.ids.includes(s.eid[j])) { q++; if (j !== i && s.ehp[j] > 0) ferir(s, j, dano * 0.2 * f, ARMA_W + 128, false); }
        return dano;
      } },
  },
  nuvem: {
    nome: 'Nuvem de Bolso', desc: 'Uma filhote da Mãe Trovoada, presa numa cordinha.', de: 'trovoada', dano: 1, cad: 1.25,
    skill: { nome: 'Corrente', desc: (f) => `Todo acerto solta uma faísca que pula em mais 2 monstros, com ${Math.round(45 * f)}% do dano`,
      acertar(s, i, dano, w, f) {
        if (w || !livre(s, 0.05)) return dano; let [x, z] = lugar(s, i); const ja = [i];
        for (let q = 0; q < 2; q++) { const j = proximos(s, 3, 5, x, z).find((k) => !ja.includes(k)); if (j === undefined) break; const [a, b] = lugar(s, j); s.fx.arma('nuvem', x, z, a, b); ja.push(j); ferir(s, j, dano * 0.45 * f, ARMA_W + 128, false); [x, z] = [a, b]; }
        return dano;
      } },
  },
  bafo: {
    nome: 'Dragãozinho Cuspidor', desc: 'Cospe fogo de perto e atravessa dois.', de: 'dragao', dano: 0.8, cad: 1.75, perf: 2, vel: 0.85, alcance: 0.62, tam: 1.4,
    skill: { nome: 'Baforada', cada: 12, desc: (f) => `A cada 12 tiros, um tapete de fogo corre pela faixa: 6 explosões de ${pct(1.8 * f)} tiros`,
      tiro(s, f) { s.fx.arma('bafo', s.x, -1); for (let k = 0; k < 6 && s.bombas.length < 60; k++) s.bombas.push({ x: s.x, z: -3 - k * 3.2, r: 1.7, d: 1.8 * f * danoTiro(s), t: 0.08 + k * 0.09, w: ARMA_W + 128 }); } },
  },
  tentaculo: {
    nome: 'Tentáculo do Polvo', desc: 'Ainda se mexe. Cospe bolas de tinta.', de: 'polvo', dano: 1.45, cad: 1, tam: 1.3,
    skill: { nome: 'Chicotada', cada: 6, desc: (f) => `A cada 6 tiros o tentáculo varre a pista: ${pct(2.2 * f)} tiros em todos até 9 metros, e a tinta deixa lentos`,
      tiro(s, f) { s.fx.arma('tentaculo', s.x, 0); s.chicote = s.t; for (let i = 0, n = s.n; i < n; i++) if (s.ehp[i] > 0 && s.ez[i] > -9 && s.ez[i] < 1) { baterArma(s, i, 2.2 * f); s.ekz[i] -= s.eelite[i] ? 2 : 6; s.elento[i] = Math.max(s.elento[i], 1.6); } if (s.chefe && s.chefe.z + s.chefe.r > -11) baterArma(s, CHEFE, 2.2 * f); } },
  },
  punho: {
    nome: 'Punho do Golem', desc: 'Demora, mas quando chega...', de: 'golem', dano: 3.3, cad: 0.46, perf: 1, vel: 0.75, tam: 2,
    skill: { nome: 'Terremoto', cada: 4, desc: (f) => `A cada 4 tiros o chão racha na frente dela: ${pct(2 * f)} tiros em todos da faixa, e até elite fica tonto`,
      tiro(s, f) { s.fx.arma('punho', s.x, -1); naFaixa(s, 1.5, 22, (i) => { baterArma(s, i, 2 * f); atordoar(s, i, 1.4); if (i >= 0) s.ekz[i] -= s.eelite[i] ? 2 : 5; }); } },
  },
  colher: {
    nome: 'Colherona do Rei Pudim', desc: 'Arremessa pudim. Gruda.', de: 'pudim', dano: 1.25, cad: 1.05, tam: 1.6,
    skill: { nome: 'Calda quente', cada: 9, desc: (f) => `A cada 9 tiros, uma poça de calda de 4 segundos: deixa lento e bate ${pct(0.7 * f)} tiros a cada meio segundo. Quem morre nela cura 0,5% da vida`,
      tiro(s) { const [i] = proximos(s, 1, 20); if (i === undefined) return; const [x, z] = lugar(s, i); s.pocas ||= []; if (s.pocas.length < 5) s.pocas.push({ x, z: Math.min(-3, z), r: 2.5, t: 4, T: 4, tique: 0 }); s.fx.arma('colher', x, Math.min(-3, z)); },
      sempre(s, dt, f) {
        if (!s.pocas?.length) return;
        for (const p of s.pocas) { p.t -= dt; if ((p.tique -= dt) > 0) continue; p.tique = 0.5; emVolta(s, p.x, p.z, p.r, (i) => { s.elento[i] = Math.max(s.elento[i], 0.6); baterArma(s, i, 0.7 * f); if (s.ehp[i] <= 0) curar(s, s.S.vida * 0.005); }); if (s.chefe && Math.hypot(s.chefe.x - p.x, s.chefe.z - p.z) < p.r + s.chefe.r) baterArma(s, CHEFE, 0.7 * f); }
        s.pocas = s.pocas.filter((p) => p.t > 0);
      } },
  },
  cajado: {
    nome: 'Cajado do Lich', desc: 'Tiro gelado que segura o monstro.', de: 'lich', dano: 1.3, cad: 1,
    skill: { nome: 'Colecionador de almas', desc: (f) => `Cada morte guarda uma alma: +${pct(0.05 * f)}% de dano até o fim da partida, sem limite`,
      acertar(s, i, dano, w, f) { if (!w && i >= 0) s.elento[i] = Math.max(s.elento[i], 1); return dano * (1 + (s.almas || 0) * 0.0005 * f); },
      matar(s, x, z) { s.almas = (s.almas || 0) + 1; if (livre(s, 0.06)) s.fx.arma('cajado', x, z); if (s.almas % 100 === 0) s.fx.arma('cajado', s.x, 0, s.almas); } },
  },
  olho: {
    nome: 'Olho do Olhão', desc: 'Um raio fino que não pisca.', de: 'olhao', dano: 0.42, cad: 2.8, vel: 1.7,
    skill: { nome: 'Encarada', desc: (f) => `Cada acerto seguido no mesmo monstro bate +${pct(4 * f)}% mais forte, até ${pct(1 + 1.6 * f)}x. Largar um alvo vivo perde metade`,
      acertar(s, i, dano, w, f) {
        if (w) return dano; const id = i < 0 ? -1 : s.eid[i], e = (s.encara ||= { id: 0, n: 0 }); if (e.id === id) e.n = Math.min(40, e.n + 1); else { if (vivo(s, e.id)) e.n >>= 1; e.id = id; }
        if (e.n && e.n % 5 === 0 && livre(s, 0.1)) s.fx.arma('olho', ...lugar(s, i), e.n); return dano * (1 + 0.04 * f * e.n);
      } },
  },
  ferrao: {
    nome: 'Cauda do Escorpião', desc: 'Todo tiro envenena.', de: 'escorpiao', dano: 1.05, cad: 1.1,
    skill: { nome: 'Ferroada', cada: 6, desc: (f) => `Tiros deixam ${Math.round(40 * f)}% do dano em veneno. A cada 6 tiros o ferrão pega o mais forte: ${pct(2 * f)} tiros e o dobro em veneno, que se espalha quando ele morre`,
      acertar(s, i, dano, w, f) { if (!w) envenenar(s, i, dano * 0.4 * f); return dano; },
      tiro(s, f) { let i = maisForte(s, 22); if (s.chefe && !s.chefe.entrando) i = CHEFE; if (i === -2) return; const [x, z] = lugar(s, i); s.fx.arma('ferrao', x, z); envenenar(s, i, 4 * f * danoTiro(s)); baterArma(s, i, 2 * f); },
      matar(s, x, z) { const pote = s.venenoSolto; if (!pote) return; s.venenoSolto = 0; let q = 0; perto(s, x, z, 2.4, (j) => { envenenar(s, j, pote * 0.5); return ++q >= 5; }); if (q) s.fx.arma('ferrao', x, z, 1); } },
  },
};
