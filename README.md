# Prilili na Masmorra

Um jogo de Alysson e Bina. Runner de tiro roguelike em 3D para navegador, no celular ou no PC.

A Prilili corre pela masmorra e atira sozinha. Você só desvia, escolhe o portal e tenta não morrer.

- **Cada inimigo comum morto dá 1 moeda, e ela é sua para sempre**, mesmo morrendo. Elites e baús dão mais.
- **Upgrades** permanentes comprados com moedas.
- **Cartas** a cada nível: armas, livros e raridades, do comum ao lendário.
- **5 fases**, cada uma com um chefão. Depois da quinta a masmorra não acaba mais, só piora.
- **Portais sem limite**: enquanto leva tiro, o número não para de subir.
- **Relíquias** com efeitos únicos ao derrotar chefões. Cada relíquia de chefão tem 30% de chance de ir com você para a próxima partida.
- **Rebirth** a partir do terceiro chefão: zera moedas e upgrades em troca de estrelas, armas novas e bônus para sempre.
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
