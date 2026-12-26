// Galho da Domadora: montaria, caça grande e velocidade.
import { baterTalento, naFaixa } from '../../regras/armas.js';
import { cada, temAlvo, maisForte, lugar } from '../../regras/magias.js';
import { CHEFE, moeda } from '../../regras/dano.js';
import { RITMO } from '../ritmo.js';
import { disparada } from '../../regras/marcha.js';

const marcado = (s, i) => s.alvoDaVez && s.eid[i] === s.alvoDaVez;
export const domadora = {
  nome: 'Domadora', lema: 'Todo bicho tem preço. O dela é petisco.', cor: ['#5fd84a', '#ffd84a'], icone: 'montaria', tronco: ['monta', 'vel'], marco: { nome: 'Amiga dos Bichos', da: { monta: 0.15, vel: 0.03 } }, broto: 'monta',
  galhos: [
    { nome: 'Montaria', p: ['monta', 'dano', 'monta'],
      a: { nome: 'Sela Encantada', da: { monta: 0.3 } },
      b: { nome: 'Isca Boa', da: { isca: 0.5 } },
      c: { nome: 'Coice', icone: 'montaria', desc: 'A cada 5 segundos, um coice na faixa da frente: 6 tiros em todo mundo até 12 metros, e joga longe',
        sempre(s, dt) { if (!temAlvo(s) || !cada(s, 'coice', dt, 5)) return; naFaixa(s, 1.4, 12, (i) => { baterTalento(s, i, 6); if (i !== CHEFE) s.ekz[i] -= 9; }); s.fx.talento('coice', s.x, 0); } },
      chave: { nome: 'Uma Só Criatura', da: { monta: 1, dano: -0.15 } } },
    { nome: 'Caça', p: ['grande', 'crit', 'dano'],
      a: { nome: 'Alvo da Vez', icone: 'foco', desc: 'Marca sempre o mais forte da tela: ele leva 60% a mais e paga 3 moedas extras',
        sempre(s, dt) { if (!cada(s, 'alvo', dt, 0.5)) return; let vivo = false; for (let i = 0; i < s.n && !vivo; i++) vivo = marcado(s, i) && s.ehp[i] > 0; if (vivo) return; const i = maisForte(s, RITMO.vista - 2); s.alvoDaVez = i >= 0 ? s.eid[i] : 0; if (i >= 0) s.fx.talento('alvo', ...lugar(s, i)); },
        acertar: (s, i, dano) => (marcado(s, i) ? dano * 1.6 : dano), matar(s, x, z, f, i) { if (!marcado(s, i)) return; s.alvoDaVez = 0; moeda(s, x, z, 3); s.fx.talento('alvo', x, z, 1); } },
      b: { nome: 'Faro Fino', da: { isca: 0.25, sorte: 0.12 } },
      c: { nome: 'Chicotada', icone: 'cutucao', desc: 'A cada 6 segundos o chicote varre a pista toda: 6 tiros até 7 metros, e empurra',
        sempre(s, dt) { if (!temAlvo(s) || !cada(s, 'chicotada', dt, 6)) return; naFaixa(s, 11, 7, (i) => { baterTalento(s, i, 6); if (i !== CHEFE) s.ekz[i] -= 7; }); s.fx.talento('chicotada', s.x, 0); } },
      chave: { nome: 'Caça Grossa', da: { grande: 0.7, miudo: -0.15 } } },
    { nome: 'Vento', p: ['vel', 'cad', 'vel'],
      a: { nome: 'Pé de Vento', icone: 'fuga', da: { vel: 0.1 }, desc: 'Desvia 10% mais rápido. E 8% dos monstros que você derruba fazem você disparar por 4 segundos: corre 60% mais rápido pela fase',
        matar(s) { if (s.rng() < 0.08 && disparada(s)) s.fx.talento('vento', s.x, 0); } },
      b: { nome: 'Passo de Gato', da: { vel: 0.08, cad: 0.08 } },
      c: { nome: 'Poeira nos Olhos', icone: 'onda', desc: '1 em cada 8 golpes passa direto e não acerta nela',
        apanhar(s, d) { if (s.rng() >= 0.125) return d; s.fx.talento('poeira', s.x, 0); return 0; } },
      chave: { nome: 'Furacão', da: { vel: 0.25, cad: 0.3, vida: -0.3 } } },
  ],
  coroa: { nome: 'Estouro da Manada', desc: 'A cada 15 segundos uma manada de fantasmas atropela a pista inteira: 16 tiros em todo mundo',
    sempre(s, dt) {
      if (s.manada > 0) { const antes = 4 - (1.8 - s.manada) * 20; s.manada -= dt; const z = 4 - (1.8 - s.manada) * 20; for (let i = 0, n = s.n; i < n; i++) if (s.ehp[i] > 0 && s.ez[i] <= antes && s.ez[i] > z) { baterTalento(s, i, 16); s.ekz[i] -= 7; } const b = s.chefe; if (b && b.z <= antes && b.z > z) baterTalento(s, CHEFE, 16); return; }
      if (temAlvo(s) && cada(s, 'manada', dt, 15)) { s.manada = 1.8; s.fx.talento('manada', s.x, 0, 1); }
    } },
};
