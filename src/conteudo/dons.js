// Dons: o que os portais do caminho dão. Nenhum é "+vida" ou "+dano" puro: cada um muda o jeito de jogar.
// Passou no portal, o dom é seu até o fim da partida, e o mesmo dom soma quantas vezes você pegar. Não tem limite.
//   v = quanto o portal traz (em %)   passo = quanto sobe cada vez que ele leva os tiros que pede   custo = pede mais tiros (1 = normal)
//   desc(q) = o texto do painel, com q = o valor já escrito   peso = chance no sorteio   desde = mapa em que começa a aparecer
//   pegar(s) = o que acontece na hora em que ela passa no portal
//   momentos: tiro, acertar, matar, sempre, apanhar, tarefa (cumpriu uma). f = o valor somado (12% vira 0,12)
// O desenho de cada um fica em visual/dons.js, e o som em som/som.js
import { danoTiro, disparar } from '../regras/arma.js';
import { recalcular, curar } from '../regras/atributos.js';
import { moeda } from '../regras/dano.js';
import { baterDom, vezes, DOM_BOMBA } from '../regras/dons.js';
import { cristal } from '../regras/lojinha.js';
import { cada, proximos, lugar } from '../regras/magias.js';
import { livre } from '../regras/armas.js';
import { disparada } from '../regras/marcha.js';
import { MARCHA } from './marcha.js';
import { INIMIGOS } from './inimigos/index.js';

// Fome e Coração: a primeira subida pede 60 mortes e cada uma das seguintes pede 25 a mais. Não para nunca, mas não vira bola de neve quando a horda engrossa
const juntou = (s, k) => { const m = (s.junta ||= {}), o = (m[k] ||= { n: 0, q: 0 }); if (++o.n < 60 + 25 * o.q) return false; o.n = 0; o.q++; return true; };

export const DONS = {
  ricochete: {
    nome: 'Ricochete', curta: 'Tiros pulam para outro monstro', cor: '#ffc93c', icone: 'coquinho', v: 6, passo: 0.3, peso: 3, desc: (q) => `${q} dos tiros que acertam pulam para outro monstro`,
    acertar(s, i, dano, w, f) {
      if (w || i < 0) return dano; const n = Math.min(3, vezes(s, f)); if (!n) return dano; const [x, z] = lugar(s, i), forte = Math.max(1, f / 3); let pulos = 0;
      for (const j of proximos(s, n + 1, 8, x, z)) { if (j === i || j < 0 || pulos >= n) continue; pulos++; if (livre(s, 0.02)) s.fx.dom('ricochete', x, z, ...lugar(s, j)); baterDom(s, j, dano * 0.6 * forte); } return dano;
    },
  },
  gemeo: {
    nome: 'Tiro Gêmeo', curta: 'Chance do tiro sair em dobro', cor: '#7ce0ff', icone: 'rajada', v: 4, passo: 0.3, peso: 3, desc: (q) => `${q} de chance de cada tiro sair em dobro. Passou de 100%, sai em triplo`,
    tiro(s, pac, f) { const n = vezes(s, f); if (!n) return; const vai = Math.min(2, n); for (let k = 0; k < vai; k++) disparar(s, pac * n / vai); s.fx.dom('gemeo', s.x, 0); },
  },
  pipoca: {
    nome: 'Efeito Pipoca', curta: 'Quem morre estoura em volta', cor: '#ff8a3c', icone: 'polvora', v: 14, passo: 0.7, peso: 3, desc: (q) => `Quem morre estoura e causa ${q} do seu dano em volta. Um estouro pode puxar o outro`,
    matar(s, x, z, f) { if (s.bombas.length < 40) { s.bombas.push({ x, z, r: 2.3, d: danoTiro(s) * f, t: 0.08, w: DOM_BOMBA }); if (livre(s, 0.04)) s.fx.dom('pipoca', x, z); } },
  },
  tomada: {
    nome: 'Dedo na Tomada', curta: 'Tiros soltam raio em 3 monstros', cor: '#a58bff', icone: 'raio', v: 2.5, passo: 0.2, peso: 2, desc: (q) => `${q} dos tiros soltam um raio que pega 3 monstros`,
    acertar(s, i, dano, w, f) {
      if (w || i < 0) return dano; const n = vezes(s, f); if (!n) return dano; let [x, z] = lugar(s, i);
      for (const j of proximos(s, 3, 9, x, z)) { if (j < 0) continue; const [a, b] = lugar(s, j); s.fx.dom('tomada', x, z, a, b); baterDom(s, j, danoTiro(s) * n); x = a; z = b; } return dano;
    },
  },
  frio: {
    nome: 'Frio na Barriga', curta: 'Tiros congelam os monstros', cor: '#9fe8ff', icone: 'gelo', v: 6, passo: 0.3, peso: 2, desc: (q) => `${q} dos tiros gelam por 2 segundos. Quem está gelado leva +30% de dano`,
    acertar(s, i, dano, w, f) { if (i < 0) return dano; const d = s.elento[i] > 0 ? dano * 1.3 : dano; if (!w && s.rng() < f) { if (s.elento[i] <= 0 && livre(s, 0.04)) s.fx.dom('frio', ...lugar(s, i)); s.elento[i] = Math.max(s.elento[i], 2); } return d; },
  },
  grandao: { nome: 'Mira no Grandão', curta: 'Mais dano em elite e chefão', cor: '#ff5468', icone: 'algoz', v: 8, passo: 0.6, peso: 2, desc: (q) => `+${q} de dano em elite, capanga e chefão` },      // a conta fica em ferir (dano.js), porque vale no chefão
  cara: { nome: 'Cara a Cara', curta: 'Mais dano em quem está perto', cor: '#ff7ac0', icone: 'cotovelo', v: 7, passo: 0.5, peso: 2, desc: (q) => `+${q} de dano em quem está a menos de 8 metros de você` }, // idem
  teimosia: {
    nome: 'Teimosia', curta: 'Pouca vida, menos dano levado', cor: '#58b4ff', icone: 'chilique', v: 12, passo: 0.6, peso: 2, desc: (q) => `Quanto menos vida você tem, menos os golpes tiram. Força ${q}`,
    apanhar(s, d, f) { const falta = 1 - Math.max(0, s.vida / s.S.vida); if (falta > 0.3) s.fx.dom('teimosia', s.x, 0); return d / (1 + 2.5 * f * falta); },
  },
  disparada: {
    nome: 'Pé na Tábua', curta: 'Matou, pode sair correndo', cor: '#3dffc8', icone: 'fuga', v: 5, passo: 0.3, peso: 4, desc: (q) => `${q} dos monstros que você derruba fazem você disparar por ${MARCHA.disparada.seg} segundos: a fase inteira passa mais rápido. Quanto maior a chance, mais rápido`,
    pegar(s) { disparada(s, MARCHA.disparada.seg * 1.5); s.fx.dom('disparada', s.x, 0); },
    matar(s, x, z, f) { if (vezes(s, Math.min(1, f))) disparada(s, MARCHA.disparada.seg, MARCHA.disparada.forca + MARCHA.disparada.porTiro * f); },
  },
  embalo: {
    nome: 'Embalo', curta: 'Matou em seguida, atira mais', cor: '#ffd21f', icone: 'pressa', v: 0.6, passo: 0.1, peso: 2, desc: (q) => `Cada morte seguida dá +${q} de cadência, até 20. Parou de matar, zerou`,
    matar(s, x, z, f) { s.embalo = Math.min(20, (s.embalo || 0) + 1); s.embaloT = 1.6; s.embaloF = f; if (s.embalo === 20 && cada(s, 'embalo', 0.02, 0.3)) s.fx.dom('embalo', s.x, 0); },
    sempre(s, dt) { if (s.embalo && (s.embaloT -= dt) <= 0) s.embalo = 0; },
  },
  fome: {
    nome: 'Fome de Briga', curta: 'Matando muito, mais dano', cor: '#ff6a3c', icone: 'vampiro', v: 0.6, passo: 0.1, peso: 2, desc: (q) => `Matando bastante, +${q} de dano. A primeira vez pede 60 mortes, as próximas pedem mais`,
    matar(s, x, z, f) { if (!juntou(s, 'fome')) return; s.cresce.dano += f; s.fx.dom('fome', s.x, 0); },
  },
  coracao: {
    nome: 'Coração Guloso', curta: 'Matando muito, mais vida', cor: '#ff4a7a', icone: 'vida', v: 1, passo: 0.1, peso: 3, desc: (q) => `Matando bastante, +${q} de vida máxima. A primeira vez pede 60 mortes, as próximas pedem mais`,
    matar(s, x, z, f) { if (!juntou(s, 'coracao')) return; s.cresce.vida += f; recalcular(s); s.fx.dom('coracao', s.x, 0); },
  },
  vampira: {
    nome: 'Beijo de Vampira', curta: 'Cada morte cura você', cor: '#e8335a', icone: 'sangue', v: 0.4, passo: 0.05, custo: 1.5, peso: 2, desc: (q) => `Cada monstro que você derruba cura ${q} da sua vida, até 4 por segundo`,
    matar(s, x, z, f) { if (s.vida >= s.S.vida || s.t < (s.beijo || 0)) return; s.beijo = s.t + 0.25; curar(s, s.S.vida * f); s.fx.dom('vampira', x, z); },
  },
  medalha: {
    nome: 'Medalhinha', curta: 'Tarefa cumprida dá mais dano', cor: '#ffe27a', icone: 'trofeu', v: 2.5, passo: 0.2, peso: 3, desc: (q) => `Cada tarefa que você cumprir dá +${q} de dano até o fim da partida`,
    tarefa(s, f) { s.cresce.dano += f; s.fx.dom('medalha', s.x, 0); },
  },
  empurrao: {
    nome: 'Sai pra Lá', curta: 'Tiros empurram os monstros', cor: '#b8ff5a', icone: 'testada', v: 7, passo: 0.4, peso: 2, desc: (q) => `${q} dos tiros jogam o monstro para trás`,
    acertar(s, i, dano, w, f) { if (!w && i >= 0 && s.rng() < f && s.ekz[i] > -8) { s.ekz[i] -= INIMIGOS[s.etipo[i]].pesado || s.eelite[i] ? 2.5 : 11; if (livre(s, 0.04)) s.fx.dom('empurrao', ...lugar(s, i)); } return dano; },
  },
  rasteira: {
    nome: 'Rasteira', curta: 'Fere quem passa por você', cor: '#4fe08a', icone: 'chinelo', v: 60, passo: 3, peso: 2, desc: (q) => `Quem passa por você leva ${q} do seu dano por segundo. Se cair, não conta como fuga`,
    sempre(s, dt, f) { if (!cada(s, 'rasteira', dt, 0.2)) return; for (let i = 0, n = s.n; i < n; i++) if (s.ehp[i] > 0 && s.ez[i] > 0.4 && !s.eelite[i]) { s.fx.dom('rasteira', s.ex[i], s.ez[i]); baterDom(s, i, danoTiro(s) * f * 0.2); } },
  },
  cofre: {
    nome: 'Porquinho Cheio', curta: 'Monstros soltam moeda e cristal', cor: '#ffb8c8', icone: 'porquinho', v: 2, passo: 0.1, custo: 1.5, peso: 1.6, desc: (q) => `${q} dos monstros deixam 5 moedas e 3 cristais a mais`,
    matar(s, x, z, f) { for (let n = Math.min(4, vezes(s, f)); n > 0; n--) { moeda(s, x, z, 5); for (let k = 0; k < 3; k++) cristal(s, 'monstro'); s.fx.dom('cofre', x, z); } },
  },
};
for (const id in DONS) DONS[id].id = id;

// Pacto: o portal vem com o dom bem mais forte, mas os monstros também ganham alguma coisa até o fim do mapa.
export const PACTO = { chance: 0.3, forca: 2.3, desde: 2 }; // desde = portal da partida em que o primeiro pacto pode sair
export const PRECOS = {
  vel: { v: 0.06, txt: 'Monstros 6% mais rápidos', curto: 'MAIS RÁPIDOS' },
  vida: { v: 0.12, txt: 'Monstros com 12% mais vida', curto: 'MAIS VIDA' },
  gente: { v: 0.1, txt: '10% mais monstros', curto: 'MAIS MONSTROS' },
  raro: { v: 0.03, txt: 'Mais monstros com efeito', curto: 'MAIS EFEITOS' },
  tarefa: { v: 0.15, txt: 'Tarefas 15% maiores', curto: 'TAREFA MAIOR' },
};
