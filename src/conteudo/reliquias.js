// Prêmio de chefão e de inimigo de elite. "bonus" soma direto nos atributos;
// as que não têm bonus são tratadas pelo id dentro de src/regras.
export const CHANCE_GUARDAR = 0.3; // chance de cada relíquia de chefão ir junto para a próxima partida
export const RELIQUIAS = {
  polvora: { nome: 'Bolso de Pólvora', desc: '25% de chance do inimigo explodir ao morrer.' },
  vampiro: { nome: 'Dentadura de Vampiro', desc: '4% de chance de curar 1% da vida por abate.' },
  fenix: { nome: 'Pena de Fênix', desc: 'Volta à vida uma vez, com metade da vida.' },
  porquinho: { nome: 'Porquinho Gordo', desc: '8% de chance do inimigo soltar 5 moedas.' },
  dado: { nome: 'Dado Viciado', desc: '+50% de sorte.', bonus: { sorte: 0.5 } },
  cafe: { nome: 'Café Triplo', desc: '+22% de cadência.', bonus: { cad: 0.22 } },
  halter: { nome: 'Halter de Ferro', desc: '+28% de dano.', bonus: { dano: 0.28 } },
  espelho: { nome: 'Espelho Rachado', desc: '+1 par de canos laterais.', bonus: { proj: 1 } },
  escudo: { nome: 'Tampa de Panela', desc: 'Bloqueia um golpe a cada 8 segundos. Trombada de capanga ou chefão amassa a tampa: demora bem mais para voltar.' },
  geladeira: { nome: 'Geladeira Portátil', desc: '10% dos acertos deixam o inimigo lento.' },
  megafone: { nome: 'Megafone', desc: 'O especial carrega 50% mais rápido.', bonus: { ult: 0.5 } },
  colete: { nome: 'Colete de Lata', desc: 'Recebe 20% menos dano.' },
  pimenta: { nome: 'Pimenta Braba', desc: 'Quanto menos vida, mais dano (até +90%).' },
  trevo: { nome: 'Trevo de 5 Folhas', desc: '+1 runa para escolher em todo portão.' },
  furadeira: { nome: 'Furadeira', desc: '+1 de perfuração em todas as balas.', bonus: { perf: 1 } },
  algoz: { nome: 'Algoz de Chefão', desc: '+45% de dano em chefões e elites.' },
};
