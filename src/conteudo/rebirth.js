// Tudo que envolve estrelas e níveis de caos.
export const REBIRTH = { faseMin: 3, bonusDano: 0.3, bonusOuro: 0.3 };
export const ARVORE = {
  raio: { nome: 'Raio', txt: 'Libera a runa do Raio nos portões', custo: 2, max: 1 },
  laser: { nome: 'Laser', txt: 'Libera a runa do Laser nos portões', custo: 4, max: 1 },
  bumerangue: { nome: 'Bumerangue', txt: 'Libera a runa do Bumerangue nos portões', custo: 3, max: 1 },
  forca: { nome: 'Força estelar', txt: '+35% de dano para sempre', custo: 1, cresce: 1.5, max: 20 },
  tesouro: { nome: 'Tesouro estelar', txt: '+40% de moedas para sempre', custo: 1, cresce: 1.6, max: 15 },
  comeco: { nome: 'Começo turbinado', txt: '+1 portão de runas no início', custo: 2, cresce: 1.7, max: 5 },
  slotArma: { nome: 'Mochila', txt: '+1 runa para escolher em todo portão', custo: 6, cresce: 2.5, max: 2 },
  slotLivro: { nome: 'Estante', txt: '+1 produto na lojinha', custo: 5, cresce: 2.5, max: 2 },
  heranca: { nome: 'Herança', txt: 'Mantém 8% dos níveis da loja no rebirth', custo: 3, cresce: 1.8, max: 5 },
  constelacao: { nome: 'Constelação', txt: '+10% de dano e moedas em cima de tudo. Não tem fim.', preco: (n) => 4 + n * 2, max: Infinity },
  reliquia: { nome: 'Relíquia de família', txt: 'Começa com uma relíquia', custo: 8, max: 1 },
};
export const CAOS = { vida: 0.45, dano: 0.25, ouro: 0.6 }; // por nível de caos
