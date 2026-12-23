import { aviso } from '../../regras/perigos.js';
import { alvo } from '../../regras/alvos.js';
import { expor, falar, LIM } from '../../regras/chefe.js';

const FECHA = 5.5, APERTO = 1.45; // segundos até apertar tudo, e quanto sobra para cada lado
export default {
  id: 'polvo', nome: 'Polvo Abissal', titulo: 'O que Espera no Fundo',
  r: 3.2, tam: 1.79,
  ataques: ['tentaculos', 'leque', 'garra', 'chamar'],
  furia: 'dupla', // ataque extra da última etapa
  // ABRAÇO: joga tinta na tela e dois tentáculos vão fechando o corredor. Corte os dois a tiro
  unica: {
    nome: 'Abraço', dica: 'Corte os tentáculos antes que apertem!', escuro: 0.8,
    comecar(s, b, u) { s.tinta = 7; s.fx.tinta(); b.abre = 1; u.t0 = [-1, 1].map((l) => alvo(s, { g: 'tentaculo', x: l * (LIM + 1.2), z: -4.5, w: 1.45, hp: b.etapa >= 3 ? 0.04 : 0.03, dura: 9.5 })); },
    mover(s, b, u, dt, dano) {
      const f = Math.min(1, u.t / FECHA), ate = LIM - (LIM - APERTO) * f; let vivos = 0;
      u.t0.forEach((p, k) => { const l = k ? 1 : -1, on = !p.fora; if (on) { vivos++; p.x = l * (ate + 1.2); } const alvoL = on ? ate : LIM; if (k) s.limD = alvoL; else s.limE = -alvoL; });
      if (!vivos) { s.tinta = Math.min(s.tinta, 0.6); if (u.t0.every((p) => p.hp <= 0)) { expor(s, 3.6); falar(s, 'dor'); } return true; }
      if ((u.cd = (u.cd ?? 1.6) - dt) <= 0) { u.cd = 1.3; aviso(s, s.x, 0.5, dano * 1.3, 1.05); }
      return false;
    },
  },
  falas: {
    entra: 'AQUI EMBAIXO NÃO EXISTE LUZ.', furia: 'PARA O FUNDO!', dor: 'SOLTA!', cai: 'O fundo... é mais fundo... que eu...', mata: 'Ninguém vai te procurar aqui.',
    provoca: ['Um abraço. Só mais um abraço.', 'O fundo do mar tem o seu tamanho.', 'Tenho nove cérebros. Todos querem você.', 'Solta o ar. Devagar.'],
  },
  canto: ['Desce, desce, sem respirar', 'Não há estrela dentro do mar', 'Braço por braço vou te embalar', 'Dorme no fundo, não vai voltar'],
};
