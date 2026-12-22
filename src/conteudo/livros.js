// Passivas da partida (até 4). v = ganho da carta comum; a raridade multiplica.
export const LIVROS = {
  dano: { nome: 'Livro da Porrada', stat: 'dano', v: 0.1, txt: 'Dano', pct: true },
  cad: { nome: 'Livro da Pressa', stat: 'cad', v: 0.08, txt: 'Cadência', pct: true },
  crit: { nome: 'Livro da Mira', stat: 'crit', v: 0.05, txt: 'Chance de crítico', pct: true },
  critD: { nome: 'Livro da Maldade', stat: 'critD', v: 0.25, txt: 'Dano crítico', pct: true },
  tam: { nome: 'Livro do Exagero', stat: 'tam', v: 0.09, txt: 'Tamanho', pct: true },
  vida: { nome: 'Livro do Coração', stat: 'vida', v: 14, txt: 'Vida máxima' },
  regen: { nome: 'Livro da Soneca', stat: 'regen', v: 0.5, txt: 'Vida por segundo' },
  arm: { nome: 'Livro do Casco', stat: 'arm', v: 1.2, txt: 'Armadura' },
  sorte: { nome: 'Livro do Trevo', stat: 'sorte', v: 0.14, txt: 'Sorte', pct: true },
  ouro: { nome: 'Livro da Ganância', stat: 'ouro', v: 0.12, txt: 'Moedas', pct: true },
  xp: { nome: 'Livro do Nerd', stat: 'xp', v: 0.1, txt: 'Experiência', pct: true },
  sold: { nome: 'Livro do Sargento', stat: 'soldDano', v: 0.22, txt: 'Dano das fadinhas', pct: true },
};
