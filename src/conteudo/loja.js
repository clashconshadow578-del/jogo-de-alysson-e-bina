// Comprado com moedas, fica para sempre até o rebirth.
// preço = custo x cresce^nível
export const LOJA = {
  dano: { nome: 'Dano', txt: '+12% de dano', stat: 'dano', v: 0.12, custo: 20, cresce: 1.32, max: Infinity },
  cad: { nome: 'Cadência', txt: '+6% de velocidade de tiro', stat: 'cad', v: 0.06, custo: 25, cresce: 1.38, max: 40 },
  vida: { nome: 'Vida', txt: 'Vida máxima ×1,1', stat: 'vida', v: 0.1, custo: 20, cresce: 1.32, max: Infinity },
  joia: { nome: 'Porta-joias', txt: '+2 joias comuns no começo', stat: 'joiaIni', v: 2, custo: 60, cresce: 1.8, max: 12 },
  ouro: { nome: 'Ganância', txt: '+10% de moedas', stat: 'ouro', v: 0.1, custo: 50, cresce: 1.57, max: Infinity },
  crit: { nome: 'Crítico', txt: '+2% de chance de crítico', stat: 'crit', v: 0.02, custo: 40, cresce: 1.47, max: 25 },
  arm: { nome: 'Armadura', txt: 'Golpes e trombadas doem menos', stat: 'arm', v: 1, custo: 75, cresce: 1.68, max: 15 },
  regen: { nome: 'Curativo', txt: '+0,2% da vida por segundo', stat: 'regen', v: 0.2, custo: 75, cresce: 1.68, max: 15 },
  xp: { nome: 'Estudo', txt: '+6% de experiência', stat: 'xp', v: 0.06, custo: 60, cresce: 1.61, max: 20 },
  sorte: { nome: 'Sorte', txt: '+8% de sorte', stat: 'sorte', v: 0.08, custo: 60, cresce: 1.61, max: 20 },
  troca: { nome: 'Dado da sorte', txt: '+1 sorteio de runas por partida', stat: 'trocas', v: 1, custo: 100, cresce: 2.6, max: 5 },
  ult: { nome: 'Especial', txt: 'Especial carrega 8% mais rápido', stat: 'ult', v: 0.08, custo: 75, cresce: 1.68, max: 12 },
};
