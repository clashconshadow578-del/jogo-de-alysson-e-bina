# Prilili na Masmorra

Um jogo de Alysson e Bina. Runner de tiro roguelike em 3D para navegador, no celular ou no PC.

A Prilili corre pela masmorra e atira sozinha. Você só desvia, escolhe o portal e tenta não morrer.

- **Cada inimigo comum morto dá 1 moeda, e ela é sua para sempre**, mesmo morrendo. Elites e baús dão mais.
- **Upgrades** permanentes comprados com moedas.
- **Cartas** a cada nível: armas, livros e raridades, do comum ao lendário.
- **Evolução de armas**: arma no nível 7 mais o livro certo vira uma versão absurda. São 9 receitas; a carta avisa qual livro combina.
- **Baús** com roleta de 1, 3 ou 5 prêmios, e presentes que caem no chão: frango cura, relógio congela, rosário limpa a tela.
- **5 fases**, cada uma com um chefão. Depois da quinta a masmorra não acaba mais, só piora.
- **Mutações**: da fase 2 em diante os monstros vêm gigantes, turbinados, cascudos, cuspidores, regenerantes ou com duas cabeças.
- **Fadinhas que se fundem**: no máximo 10 em campo. As extras carregam uma fusão que deixa todas mais fortes, e o preço sobe a cada 2 fusões.
- **Portais sem limite**: enquanto leva tiro, o número não para de subir.
- **Itens de chefão** para vestir na Prilili: 20 peças (cabeça, corpo, asas e mão), cinco raridades, atributos e modificações. Ficam para sempre, e repetido sobe o nível da peça.
- **Relíquias** com efeitos únicos ao derrotar chefões. Cada relíquia de chefão tem 30% de chance de ir com você para a próxima partida.
- **Rebirth** a partir do terceiro chefão: zera moedas e upgrades em troca de estrelas, armas novas e bônus para sempre.
- **Progresso sem fim**: metas que sempre têm uma próxima, upgrades sem nível máximo e a Constelação, que multiplica dano e moedas.
- **Caos**: dificuldade extra que paga mais moedas, liberada depois do rebirth.

## Controles

| | Celular | PC |
|---|---|---|
| Andar | arrastar o dedo | mouse, ou A / D, ou setas |
| Poder especial | botão da estrela | espaço |
| Escolher carta | tocar | clicar, ou 1 / 2 / 3 |
| Pausar | botão de pausa | P ou Esc |

## Rodar no computador

Precisa do Node 22 ou mais novo.

```bash
npm install
```

```bash
npm run dev
```

O jogo pronto para publicar sai em um único arquivo, `dist/index.html`:

```bash
npm run build
```

Outros comandos: `npm test` (testes das regras), `npm run bot` (um robô joga várias partidas e mostra a curva de dificuldade) e `npm run bench` (custo das regras com a tela lotada).

## Onde mexer

Veja [docs/ARQUITETURA.md](docs/ARQUITETURA.md). Resumo: para criar arma, monstro, chefão, relíquia ou upgrade, quase sempre basta mexer em `src/conteudo/`.

## Créditos

A Prilili é uma personagem do criador [@fae.eyes](https://www.tiktok.com/@fae.eyes) (Fae Nest). Este é um jogo de fã, sem ligação oficial. Publicar em loja ou ganhar dinheiro com ele depende de autorização do criador.

Motor 3D: [Three.js](https://threejs.org). Fontes: Grenze Gotisch e Barlow Condensed (licença OFL).
