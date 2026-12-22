// Comprado com moedas, fica para sempre até o rebirth.
// preço = custo x cresce^nível
export const LOJA = {
  dano: { nome: 'Dano', txt: '+12% de dano', stat: 'dano', v: 0.12, custo: 8, cresce: 1.24, max: Infinity },
  cad: { nome: 'Cadência', txt: '+6% de velocidade de tiro', stat: 'cad', v: 0.06, custo: 10, cresce: 1.28, max: 40 },
  vida: { nome: 'Vida', txt: '+10 de vida máxima', stat: 'vida', v: 10, custo: 8, cresce: 1.24, max: Infinity },
  sold: { nome: 'Recrutas', txt: '+1 fadinha no começo', stat: 'soldIni', v: 1, custo: 25, cresce: 1.6, max: 12 },
  ouro: { nome: 'Ganância', txt: '+10% de moedas', stat: 'ouro', v: 0.1, custo: 20, cresce: 1.42, max: Infinity },
  crit: { nome: 'Crítico', txt: '+2% de chance de crítico', stat: 'crit', v: 0.02, custo: 15, cresce: 1.35, max: 25 },
  arm: { nome: 'Armadura', txt: '-1 de dano por golpe', stat: 'arm', v: 1, custo: 30, cresce: 1.5, max: 15 },
  regen: { nome: 'Curativo', txt: '+0,2 de vida por segundo', stat: 'regen', v: 0.2, custo: 30, cresce: 1.5, max: 15 },
  xp: { nome: 'Estudo', txt: '+6% de experiência', stat: 'xp', v: 0.06, custo: 25, cresce: 1.45, max: 20 },
  sorte: { nome: 'Sorte', txt: '+8% de sorte', stat: 'sorte', v: 0.08, custo: 25, cresce: 1.45, max: 20 },
  troca: { nome: 'Trocar cartas', txt: '+1 troca de cartas por partida', stat: 'trocas', v: 1, custo: 40, cresce: 2.2, max: 5 },
  ult: { nome: 'Especial', txt: 'Especial carrega 8% mais rápido', stat: 'ult', v: 0.08, custo: 30, cresce: 1.5, max: 12 },
};
