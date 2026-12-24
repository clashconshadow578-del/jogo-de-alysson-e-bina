// Metas que nunca acabam: bateu uma, aparece a próxima, maior. Cada uma vale um bônus para sempre.
//   valor(save) = quanto você já fez     alvo(n) = quanto pede depois de já ter batido n vezes
const degraus = (n) => (n + 1) * (n + 2) / 2; // 1, 3, 6, 10, 15...
const redondo = (v) => { const p = 10 ** Math.max(0, Math.floor(Math.log10(v)) - 1); return Math.round(v / p) * p; };

export const BONUS_META = 0.02; // +2% de dano e de moedas por meta batida
export const METAS = {
  abates: { nome: 'Exterminador', txt: 'Derrote monstros', icone: 'abate', valor: (s) => s.abates, alvo: (n) => redondo(100 * 2.2 ** n) },
  mutantes: { nome: 'Dedetizador', txt: 'Derrote mutantes', icone: 'polvora', valor: (s) => s.conta.mutantes, alvo: (n) => redondo(30 * 2.2 ** n) },
  chefes: { nome: 'Caça-chefão', txt: 'Vença chefões', icone: 'algoz', valor: (s) => s.conta.chefes, alvo: degraus },
  fase: { nome: 'Fundo do poço', txt: 'Chegue ao mapa', icone: 'comeco', valor: (s) => s.melhorFase, alvo: (n) => n + 2 },
  tempo: { nome: 'Sobrevivente', txt: 'Aguente minutos em uma partida', icone: 'vida', valor: (s) => s.conta.minutos, alvo: (n) => 3 + n * 2 },
  evolucoes: { nome: 'Cientista maluco', txt: 'Encaixe joias únicas', icone: 'forca', valor: (s) => s.conta.evolucoes, alvo: degraus },
  fusao: { nome: 'Arma monstruosa', txt: 'Junte runas em uma partida', icone: 'runa', valor: (s) => s.conta.fusao, alvo: (n) => 3 + n * 4 },
  baus: { nome: 'Mão leve', txt: 'Abra baús', icone: 'reliquia', valor: (s) => s.conta.baus, alvo: (n) => redondo(3 * 1.9 ** n) },
  tarefas: { nome: 'Mão na massa', txt: 'Cumpra tarefas', icone: 'selo', valor: (s) => s.conta.tarefas, alvo: (n) => redondo(5 * 1.9 ** n) },
  itens: { nome: 'Guarda-roupa', txt: 'Junte itens de chefão e níveis neles', icone: 'corpo', valor: (s) => Object.keys(s.itens).length + Object.values(s.itemNivel).reduce((a, v) => a + v, 0), alvo: degraus },
  moedas: { nome: 'Pão-duro', txt: 'Junte moedas', icone: 'ouro', valor: (s) => s.moedasTotal, alvo: (n) => redondo(300 * 3 ** n) },
  rebirths: { nome: 'De novo!', txt: 'Faça rebirths', icone: 'estrela', valor: (s) => s.rebirths, alvo: (n) => n + 1 },
};
