// Armas exclusivas da loja de estrelas (tela Rebirth). Só dá para ter comprando aqui.
//   preco = estrelas (o nível 2 em diante custa mais)   dano e cad multiplicam os da Pistolinha   perf, vel, tam, alcance = da bala
//   caca = a bala vira sozinha para quem está perto   onda = a bala cresce no caminho
//   skill: tiro = a cada tantos tiros   acertar, matar, sempre = iguais às dos itens (f = força da skill, sobe com o nível da arma)
// Toda skill avisa a tela com s.fx.arma('<id>', x, z, ...): o desenho fica em visual/armas.js e o modelo em visual/modelos/armas.js.
import { bala, B } from '../../regras/balas.js';
import { danoTiro } from '../../regras/arma.js';
import { baterArma, atordoar, livre, naFaixa, ARMA_W } from '../../regras/armas.js';
import { cada, proximos, emVolta, maisForte, lugar, pct } from '../../regras/magias.js';
import { ferir, moeda } from '../../regras/dano.js';
import { curar } from '../../regras/atributos.js';

export const ESTRELAS = {
  estilingue: {
    nome: 'Estilingue de Jabuticaba', desc: 'Tiro lento e pesado.', preco: 3, dano: 1.75, cad: 0.68,
    skill: { nome: 'Quica-quica', desc: (f) => `Todo acerto quica em outro monstro, com ${Math.round(55 * f)}% do dano`,
      acertar(s, i, dano, w, f) {
        if (w || i < 0 || !livre(s, 0.03)) return dano; const x = s.ex[i], z = s.ez[i], a = proximos(s, 2, 7, x, z).find((j) => j !== i); if (a === undefined) return dano;
        const [ax, az] = lugar(s, a), d = Math.hypot(ax - x, az - z) || 1; bala(s, B.golpe, x, z, (ax - x) / d * 24, (az - z) / d * 24, 0.55 * f * danoTiro(s), 0.3, 0, 0.6, ARMA_W); s.bu[s.bn - 1] = s.eid[i]; s.fx.arma('estilingue', x, z); return dano;
      } },
  },
  regador: {
    nome: 'Regador de Purpurina', desc: 'Um jato que não para. Fraquinho, mas muito rápido.', preco: 4, dano: 0.44, cad: 2.5, vel: 0.8, ruido: 0.1,
    skill: { nome: 'Enxurrada', cada: 16, desc: (f) => `A cada 16 tiros, uma onda de purpurina empurra tudo e bate como ${pct(2.5 * f)} tiros`,
      tiro(s, f) { s.fx.arma('regador', s.x, -1); naFaixa(s, 2.6, 15, (i) => { baterArma(s, i, 2.5 * f); if (i >= 0) { s.ekz[i] -= s.eelite[i] ? 3 : 9; s.elento[i] = Math.max(s.elento[i], 1.2); } }); } },
  },
  varinha: {
    nome: 'Varinha de Miss', desc: 'As estrelinhas viram sozinhas para quem chega perto.', preco: 6, dano: 1.1, cad: 1.1, vel: 0.8, caca: true,
    skill: { nome: 'Nota 10', cada: 9, desc: (f) => `A cada 9 tiros, coroa o mais forte: ele leva +${Math.round(60 * f)}% de dano e paga 3 moedas a mais`,
      tiro(s) { const i = maisForte(s, 24); if (i < 0) return; s.coroa = s.eid[i]; s.fx.arma('varinha', s.ex[i], s.ez[i]); },
      acertar(s, i, dano, w, f) { return i >= 0 && s.coroa === s.eid[i] ? dano * (1 + 0.6 * f) : dano; },
      matar(s, x, z) { if (s.coroa && s.eid.indexOf(s.coroa) >= 0 && s.ehp[s.eid.indexOf(s.coroa)] <= 0) { s.coroa = 0; moeda(s, x, z, 3); s.fx.arma('varinha', x, z, 1); } } },
  },
  secador: {
    nome: 'Secador Turbo', desc: 'Vento quente que atravessa a fila inteira, mas não vai longe.', preco: 6, dano: 0.5, cad: 2, perf: 3, vel: 0.8, alcance: 0.52, tam: 1.3, ruido: 0.05,
    skill: { nome: 'Escova Progressiva', cada: 18, desc: (f) => `A cada 18 tiros, um redemoinho em volta dela bate como ${pct(4.5 * f)} tiros e joga todo mundo longe`,
      tiro(s, f) { s.fx.arma('secador', s.x, 0); emVolta(s, s.x, -1, 6.5, (i) => { baterArma(s, i, 4.5 * f); s.ekz[i] -= s.eelite[i] ? 4 : 12; }); } },
  },
  microfone: {
    nome: 'Microfone Dramático', desc: 'A voz abre no caminho: quanto mais longe, mais larga.', preco: 8, dano: 1.1, cad: 0.82, perf: 2, vel: 0.68, tam: 1.4, onda: true,
    skill: { nome: 'Agudo', cada: 8, desc: (f) => `A cada 8 tiros, um agudo racha a faixa toda: ${pct(2.5 * f)} tiros em cada um, e todos ficam tontos`,
      tiro(s, f) { s.fx.arma('microfone', s.x, -1); naFaixa(s, 1.7, 25, (i) => { baterArma(s, i, 2.5 * f); atordoar(s, i, 1.8); }); } },
  },
  guardachuva: {
    nome: 'Guarda-chuva Trovão', desc: 'Ela ama tempestade, e a tempestade ama ela.', preco: 9, dano: 1.05, cad: 1.05,
    skill: { nome: 'Tempestade particular', desc: (f) => `A cada 3 segundos, 2 raios de ${pct(2 * f)} tiros. E o guarda-chuva segura 1 tiro inimigo a cada 3 segundos`,
      sempre(s, dt, f) {
        if ((s.guarda = (s.guarda ?? 0) - dt) <= 0) for (let i = 0; i < s.tn; i++) if (s.tr[i] > 0 && Math.abs(s.tx[i] - s.x) < 1.1 && s.tz[i] > -1.8 && s.tz[i] < 0.6) { s.tr[i] = 0; s.guarda = 3; s.fx.arma('guardachuva', s.x, 0); break; }
        if (!cada(s, 'guardachuva', dt, 3)) return;
        const alvos = proximos(s, 2, 24); for (const i of alvos) { const [x, z] = lugar(s, i); s.fx.arma('guardachuva', x, z, 1); baterArma(s, i, 2 * f); }
      } },
  },
  pipoqueira: {
    nome: 'Canhão de Pipoca', desc: 'O milho estoura quando acerta.', preco: 10, dano: 1.3, cad: 0.82,
    skill: { nome: 'Estourou!', desc: (f) => `Cada milho vira 3 pipocas que voam para os lados, com ${Math.round(35 * f)}% do dano`,
      acertar(s, i, dano, w, f) {
        if (w || !livre(s, 0.04)) return dano; const [x, z] = lugar(s, i);
        for (let q = -1; q < 2; q++) { bala(s, B.golpe, x, z, q * 11 + (s.rng() - 0.5) * 5, -9 - s.rng() * 6, 0.35 * f * danoTiro(s), 0.36, 0, 0.55, ARMA_W); if (i >= 0) s.bu[s.bn - 1] = s.eid[i]; }
        s.fx.arma('pipoqueira', x, z); return dano;
      } },
  },
  sapo: {
    nome: 'Sapo Linguarudo', desc: 'O sapo do primeiro capítulo. Ele cospe, ela mira.', preco: 12, dano: 1.2, cad: 1,
    skill: { nome: 'Linguada', desc: (f) => `A cada 3 segundos ele engole inteiro um monstro com até ${pct(8 * f)} tiros de vida e cura 1% da vida dela. Os maiores levam ${pct(2.5 * f)} tiros`,
      sempre(s, dt, f) {
        if (!cada(s, 'sapo', dt, 3)) return; let m = -2, v = 0; const boca = 8 * f * danoTiro(s);
        for (let i = 0; i < s.n; i++) if (s.ehp[i] > v && s.ez[i] > -20 && s.ez[i] < 0 && !s.eelite[i] && s.ehp[i] <= boca) { v = s.ehp[i]; m = i; }
        if (m < 0) m = proximos(s, 1, 20)[0] ?? -2; if (m === -2) return; const [x, z] = lugar(s, m), come = m >= 0 && !s.eelite[m] && s.ehp[m] <= boca;
        s.fx.arma('sapo', x, z, come ? 1 : 0); if (come) { s.ecasca[m] = 0; ferir(s, m, s.ehp[m] * 1.01, ARMA_W + 128, false); curar(s, s.S.vida * 0.01); } else baterArma(s, m, 2.5 * f);
      } },
  },
};
