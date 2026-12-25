import { aviso } from '../../regras/perigos.js';
import { alvo, alvosDe } from '../../regras/alvos.js';
import { inimigo, tropa } from '../../regras/hordas.js';
import { expor, falar } from '../../regras/chefe.js';

export default {
  id: 'lich', nome: 'Lich Eterno', titulo: 'O Rei que Não Morre',
  r: 2.9, tam: 1.82,
  ataques: ['parede', 'chuva', 'garra', 'chamar'],
  furia: 'pancada', // ataque extra da última etapa
  // ALMAS: três cristais giram em volta do corredor e, enquanto houver um inteiro, nada machuca ele
  unica: {
    nome: 'Almas', dica: 'Quebre os cristais: enquanto brilharem, nada machuca ele!', escuro: 0.7,
    comecar(s, b, u) { b.escudo = true; b.ergue = 1; for (let k = 0; k < 3; k++) alvo(s, { g: 'alma', x: 0, z: -11, w: 0.85, hp: 0.018, dura: 11 }).giro = k * 2.094; },
    mover(s, b, u, dt, dano) {
      const l = alvosDe(s); for (const p of l) { p.x = 3.3 * Math.sin(u.t * 0.75 + p.giro); p.z = -11 + 2.4 * Math.cos(u.t * 0.75 + p.giro); }
      if (!l.length) { b.escudo = false; if (u.t < 10.9) { expor(s, 3.6); falar(s, 'dor'); } return true; }
      if ((u.cd = (u.cd ?? 1.5) - dt) <= 0) { u.cd = b.etapa >= 3 ? 1.1 : 1.45; aviso(s, s.x, 0.9, dano * 1.4, 1.05); }
      return false;
    },
  },
  // NÃO MORRE: cai, a luz volta... e ele levanta sem carne nenhuma, chamando os mortos do chão
  forma2: {
    nome: 'O Rei Nu', titulo: 'Só Sobrou o Ódio', dica: 'Os mortos se levantam enquanto ele estiver de pé!', vida: 0.6, finge: true,
    ataques: ['raios', 'parede', 'chuva', 'espiral'], furia: 'pancada',
    sempre(s, b, dt) {
      if ((b.reza = (b.reza ?? 3) - dt) > 0) return; b.reza = 4.6; const t = tropa(s);
      for (let k = 0; k < 4; k++) { const x = (s.rng() * 2 - 1) * 4.2, z = -17 - s.rng() * 4; if (inimigo(s, t[k % 2], x, z, 0, 0) >= 0) s.fx.levantou(x, z); }
    },
  },
  falas: {
    entra: 'A MORTE JÁ ME DEVOLVEU DUAS VEZES.', furia: 'LEVANTEM-SE COMIGO!', dor: 'MINHAS ALMAS!', volta: 'EU. NÃO. MORRO.', cai: 'Enfim... o silêncio...', mata: 'Bem-vinda ao coral.',
    provoca: ['Tenho um lugar guardado para você no gelo.', 'Eu me lembro de todos que matei. De todos.', 'Seu coração está tão barulhento.', 'O frio não dói. No começo.'],
  },
  canto: ['Neve branca, o sino parou', 'O rei deitou, o rei levantou', 'Canta baixinho quem já morreu', 'O próximo nome da lista é o teu'],
};
