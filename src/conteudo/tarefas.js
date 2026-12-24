// Tarefas: o que a Prilili PRECISA fazer. Cada ato tem 3 trechos, e o portão no fim do trecho só abre com a tarefa cumprida.
// Só desviar não leva a lugar nenhum: enquanto a tarefa não sai, o portão fica trancado e a horda não para de crescer.
//   pede(m) = a frase que aparece na tela   dica = a explicação do aviso   tempo = a conta é em segundos
//   comecar(s, m, esp) = acerta a meta; esp = quantos monstros devem aparecer no trecho   sempre, matou, escapou = o que faz andar
//   m = a tarefa de agora: n (quanto já fez), meta, falhas, prox (relógio dela)...   O motor fica em regras/tarefas.js e o desenho em visual/tarefas.js
import { PISTA } from './fases.js';
import { RITMO } from './ritmo.js';
import { PRESSAO } from './pressao.js';
import { inimigo, sortearTipo } from '../regras/hordas.js';
import { ARMA } from './arma.js';

const lim = (v, a, b) => Math.max(a, Math.min(b, Math.round(v))), carcereiros = (s) => { let q = 0; for (let i = 0; i < s.n; i++) if (s.emissao[i] && s.ehp[i] > 0) q++; return q; };
export const TRECHOS = 3; // trechos por ato
export const TAREFAS = {
  faxina: {
    nome: 'Faxina', icone: 'abate', cor: '#ff8a5c', pede: (m) => `Derrube ${m.meta} monstros`, dica: 'Quem passa por você não conta',
    comecar(s, m, esp) { m.meta = Math.max(8, Math.round(esp * 0.5)); }, matou(s, m) { m.n++; },
  },
  almas: {
    nome: 'Almas penadas', icone: 'alma', cor: '#8ff0ff', pede: (m) => `Pegue ${m.meta} almas`, dica: 'Derrube monstros, corra até a alma que cair e pegue antes que ela passe',
    comecar(s, m, esp) { m.meta = lim(esp * 0.22, 5, 14); m.cai = Math.max(0.12, Math.min(1, m.meta * 2.6 / (esp * 0.5))); m.seca = 6; },
    solta(s, m, x, z) { m.seca = 5; s.objetos.push({ id: s.prox++, t: 'alma', x: Math.max(-PISTA + 0.9, Math.min(PISTA - 0.9, x)), z, w: 0.75, hp: 0, flash: 0 }); s.fx.alma(x, z); },
    matou(s, m, i, x, z) { if (z < -3 && s.rng() < m.cai) this.solta(s, m, x, z); },
    sempre(s, m, dt) { if ((m.seca -= dt) <= 0) this.solta(s, m, (s.rng() * 2 - 1) * 3.6, -20); }, // ninguém fica sem alma para pegar
  },
  selos: {
    nome: 'Selos malditos', icone: 'selo', cor: '#c08aff', pede: (m) => `Quebre ${m.meta} selos com tiros`, dica: 'Fique na frente do selo e atire até rachar',
    comecar(s, m) { m.meta = 3; m.prox = 1; },
    sempre(s, m, dt) {
      const vivos = s.objetos.filter((o) => o.t === 'selo' && !o.fora).length; if (vivos >= 2 || m.n + vivos >= m.meta || (m.prox -= dt) > 0) return; m.prox = 5;
      const falta = Math.max(3, Math.round(Math.min(ARMA.maxCad, s.cadAgora || 1) * 2.6 * 0.85 ** m.falhas)); let x; do x = (s.rng() * 2 - 1) * 3.5; while (Math.abs(x - s.x) < 1.6); // sempre pede para andar
      s.objetos.push({ id: s.prox++, t: 'selo', x, z: -38, w: 0.95, hp: 0, falta, total: falta, flash: 0, vz: 4.6 });
    },
  },
  chaves: {
    nome: 'Chaveiros', icone: 'chave', cor: '#ffc93c', pede: (m) => `Pegue ${m.meta} chaves`, dica: 'Derrube os monstros que carregam uma. Não deixe fugir!',
    comecar(s, m) { m.meta = 3; m.prox = 0.5; },
    sempre(s, m, dt) {
      for (let i = 0; i < s.n; i++) if (s.emissao[i]) s.ex[i] = Math.max(-PISTA + 0.7, Math.min(PISTA - 0.7, s.ex[i] + Math.cos(s.t * 1.1 + s.eid[i]) * 1.7 * dt)); // eles ziguezagueiam
      const q = carcereiros(s); if (q >= 2 || m.n + q >= m.meta || (m.prox -= dt) > 0) return; m.prox = 5;
      const i = inimigo(s, sortearTipo(s, true), (s.rng() * 2 - 1) * 3.4, -46, 0, 0); if (i < 0) return;
      s.emissao[i] = 1; s.ehp[i] = s.emax[i] *= 2.4 * 0.75 ** m.falhas; s.ev[i] = Math.min(s.ev[i], 2.2); s.ecasca[i] = 0; s.eesc[i] *= 1.18;
    },
    matou(s, m, i) { if (s.emissao[i]) { m.n++; m.prox = Math.min(m.prox, 1.5); s.fx.chave(s.ex[i], s.ez[i]); } },
    escapou(s, m, i) { if (s.emissao[i]) { m.falhas++; m.prox = 0.5; s.fx.chaveFugiu(s.ex[i]); } },
  },
  luz: {
    nome: 'Luz da lua', icone: 'lua', cor: '#ffe9a0', tempo: true, pede: (m) => `Fique ${m.meta} s dentro da luz`, dica: 'Ela anda devagar. Lá dentro você atira 25% mais rápido',
    comecar(s, m) { m.meta = 13; m.raio = 1.45; m.x = 0; m.fase = s.rng() * 6.28; },
    sempre(s, m, dt) { m.fase += dt * 0.42; m.x = Math.sin(m.fase) * 3; m.dentro = Math.abs(s.x - m.x) < m.raio; if (m.dentro) m.n += dt; },
  },
  ovo: {
    nome: 'Ovo misterioso', icone: 'ovo', cor: '#9affc0', tempo: true, pede: (m) => `Proteja o ovo por ${m.meta} s`, dica: 'Atire em quem desce na direção dele. Se quebrar, começa de novo',
    comecar(s, m) { m.meta = 15; m.x = s.rng() < 0.5 ? -2.4 : 2.4; m.max = 0; m.choca = 1.5; },
    sempre(s, m, dt) {
      if (m.choca > 0) { if ((m.choca -= dt) <= 0) { m.max = m.max ? Math.ceil(m.max * 1.5) : Math.max(4, Math.round(RITMO.fluxo(s.fase, 0.5) * PRESSAO.onda(s.perigo) * 15 * 0.18 * 0.5)); m.vida = m.max; s.fx.ovoNovo(m); } return; }
      m.n += dt;
      for (let i = 0; i < s.n; i++) {
        if (s.ehp[i] <= 0 || s.eelite[i] || s.ez[i] < -3.1 || s.ez[i] > -1.5 || Math.abs(s.ex[i] - m.x) > 0.75 + s.er[i]) continue;
        s.ehp[i] = 0; m.vida--; s.fx.ovoTrinca(m); if (m.vida > 0) continue;
        m.n = 0; m.falhas++; m.choca = 2.2; s.fx.ovoQuebrou(m); return; // quebrou: vem outro, mais duro
      }
    },
  },
};
for (const id in TAREFAS) TAREFAS[id].id = id;
export const PRIMEIRAS = ['faxina', 'almas', 'selos']; // as do primeiro ato, da mais simples para a mais diferente

// Quem passa por você foge e avisa o chefão: ele chega com mais vida. É a parte dos monstros do mapa que fugiu que conta.
export const FUGA = { vida: 1.5, minimo: 40 }; // se todos fugissem, o chefão teria +150% de vida; minimo = nos primeiros monstros do mapa a conta não dispara
