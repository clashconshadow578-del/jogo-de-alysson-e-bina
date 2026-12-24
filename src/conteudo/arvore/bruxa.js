// Galho da Bruxa: runas, veneno, gelo e coisas que caem do céu.
import { baterTalento, atordoar, envenenar, livre } from '../../regras/armas.js';
import { danoTiro } from '../../regras/arma.js';
import { cada, temAlvo, proximos, emVolta, maisForte, lugar } from '../../regras/magias.js';
import { CHEFE } from '../../regras/dano.js';
import { RITMO } from '../ritmo.js';

const alvoForte = (s) => { const i = maisForte(s, RITMO.vista - 1); return i === -2 ? (s.chefe && !s.chefe.entrando ? CHEFE : null) : i; };
const area = (s, x, z, r, tiros, pega) => { emVolta(s, x, z, r, (i) => { baterTalento(s, i, tiros); pega?.(i); }); const b = s.chefe; if (b && Math.hypot(b.x - x, b.z - z) < r + b.r) baterTalento(s, CHEFE, tiros); };

export const bruxa = {
  nome: 'Bruxa', lema: 'Ela avisou. Ninguém ouviu.', cor: ['#a85cff', '#6dffb8'], icone: 'runa', tronco: ['magia', 'giro'], marco: { nome: 'Varinha de Condão', da: { magia: 0.2 } }, broto: 'magia',
  galhos: [
    { nome: 'Caldeirão', p: ['magia', 'dano', 'magia'],
      a: { nome: 'Contágio', icone: 'catapora', desc: '1 em cada 5 mortos solta uma nuvem de veneno: 2 tiros em quem está perto',
        matar(s, x, z) { if (s.rng() > 0.2 || !livre(s, 0.06)) return; area(s, x, z, 2.8, 1, (i) => envenenar(s, i, danoTiro(s))); s.fx.talento('contagio', x, z); } },
      b: { nome: 'Tempero Forte', da: { magia: 0.25 } },
      c: { nome: 'Caldeirada', icone: 'brasa', desc: 'A cada 7 segundos vira um caldeirão fervendo em cima do mais forte: 9 tiros em volta',
        sempre(s, dt) { if (!temAlvo(s) || !cada(s, 'caldeirada', dt, 7)) return; const i = alvoForte(s); if (i === null) return; const [x, z] = lugar(s, i); area(s, x, z, 3.4, 9); s.fx.talento('caldeirada', x, z); } },
      chave: { nome: 'Pacto da Bruxa', da: { magia: 0.9, tiro: -0.35 } } },
    { nome: 'Gelo', p: ['giro', 'magia', 'vida'],
      a: { nome: 'Coração Gelado', icone: 'gelo', desc: '8% dos tiros congelam por 1,2 segundo, e quem está gelado leva 25% a mais',
        acertar(s, i, dano, w) { const frio = s.elento[i] > 0; if (w < 1 && s.rng() < 0.08) { atordoar(s, i, 1.2); if (livre(s, 0.06)) s.fx.talento('gelado', s.ex[i], s.ez[i]); } return frio ? dano * 1.25 : dano; } },
      b: { nome: 'Geada Fina', da: { giro: 0.1, magia: 0.1 } },
      c: { nome: 'Estilhaço', icone: 'cristal', desc: 'Quem morre gelado explode em cacos: 3 tiros em volta',
        matar(s, x, z, f, i) { if (!(s.elento[i] > 0) || !livre(s, 0.06)) return; area(s, x, z, 2.6, 3); s.fx.talento('estilhaco', x, z); } },
      chave: { nome: 'Inverno Eterno', da: { lerdo: 0.14, cad: -0.15 } } },
    { nome: 'Astros', p: ['giro', 'magia', 'sorte'],
      a: { nome: 'Fofoca Elétrica', icone: 'raio', desc: 'A cada 5 segundos um raio pula de boca em boca: 5 tiros em até 7 monstros',
        sempre(s, dt) { if (!temAlvo(s) || !cada(s, 'fofoca', dt, 5)) return; let x = s.x, z = -0.8; for (const i of proximos(s, 7, 24)) { const [a, b] = lugar(s, i); s.fx.talento('fofoca', x, z, a, b); x = a; z = b; baterTalento(s, i, 5); } } },
      b: { nome: 'Relógio Adiantado', da: { giro: 0.2 } },
      c: { nome: 'Pedrada do Além', icone: 'trambolho', desc: 'A cada 9 segundos um meteoro cai no mais forte: 24 tiros nele e em volta',
        sempre(s, dt) { if (!temAlvo(s) || !cada(s, 'pedrada', dt, 9)) return; const i = alvoForte(s); if (i === null) return; const [x, z] = lugar(s, i); area(s, x, z, 2.8, 24); s.fx.talento('pedrada', x, z); } },
      chave: { nome: 'Conta de Horas', da: { giro: 0.6, vida: -0.25 } } },
  ],
  coroa: { nome: 'Lua de Sangue', desc: 'A cada 14 segundos a lua fica vermelha por 4 segundos e atira 26 raios, de 6 tiros cada um',
    sempre(s, dt) {
      if (s.lua > 0) { s.lua -= dt; s.luaT = (s.luaT || 0) - dt; if (s.luaT > 0) return; s.luaT = 0.15; const vivos = []; for (let i = 0; i < s.n; i++) if (s.ehp[i] > 0 && s.ez[i] < 0 && s.ez[i] > -RITMO.vista) vivos.push(i); if (s.chefe && !s.chefe.entrando) vivos.push(CHEFE); if (!vivos.length) return; const i = vivos[Math.floor(s.rng() * vivos.length)], [x, z] = lugar(s, i); s.fx.talento('lua', x, z, 0); baterTalento(s, i, 6); return; }
      if (temAlvo(s) && cada(s, 'lua', dt, 14)) { s.lua = 4; s.luaT = 0.3; s.fx.talento('lua', s.x, 0, 1); }
    } },
};
