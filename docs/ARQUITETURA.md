# Como o jogo é organizado

A ideia é uma só: **cada coisa mora em um lugar**. Mudar o preço de um upgrade não encosta no 3D, e mudar uma cor não encosta nas regras. O teste `test/modulos.test.js` falha se alguém misturar as pastas.

```
src/
  conteudo/    O QUE existe no jogo: armas, monstros, chefões, cartas, preços, fases
  regras/      COMO o jogo funciona: andar, atirar, dano, hordas, cartas (sem 3D e sem tela)
  progresso/   O que fica salvo: moedas, loja, rebirth
  visual/      O 3D: modelos, luz, cenário, efeitos
  telas/       Menu, loja, cartas, barra de vida, fim de jogo
  estilo/      Cores, letras e tamanhos das telas (CSS)
  som/         Efeitos e música, gerados por código
  controle/    Toque, mouse e teclado
  main.js      Liga tudo
tools/         Robô que joga e medidor de desempenho
test/          Testes automáticos
```

## Quero mudar... onde mexo?

| Quero | Arquivo |
|---|---|
| Preço ou efeito de um upgrade da loja | `src/conteudo/loja.js` |
| Estrelas, árvore do rebirth, níveis de caos | `src/conteudo/rebirth.js` |
| Dificuldade geral (vida e dano por fase) | `src/conteudo/ritmo.js` |
| Força de uma arma | `src/conteudo/armas/<arma>.js` |
| Vida, velocidade ou dano de um monstro | `src/conteudo/inimigos/<monstro>.js` |
| Vida e ataques de um chefão | `src/conteudo/chefes/<chefao>.js` |
| Livros (passivas da partida) | `src/conteudo/livros.js` |
| Chance e força das raridades | `src/conteudo/raridades.js` |
| Relíquias e a chance de guardar uma | `src/conteudo/reliquias.js` |
| Quanto tiro o portal pede para subir | `src/conteudo/ritmo.js` (`portal`) |
| Evolução de uma arma (receita e efeito) | `src/conteudo/armas/<arma>.js` (`evolui`) |
| Itens de chefão e as modificações | `src/conteudo/itens/<conjunto>.js` |
| Chance de item raro | `src/conteudo/itens/index.js` |
| Mutações e a chance de aparecerem | `src/conteudo/mutacoes.js` |
| Fadinhas: quantas cabem, preço e força da fusão | `src/conteudo/fadas.js` |
| Presentes do chão (frango, relógio, rosário) | `src/conteudo/mimos.js` |
| Chance de 3 ou 5 prêmios no baú | `src/regras/bau.js` |
| Metas e o bônus de cada uma | `src/conteudo/metas.js` |
| Bênçãos de Alysson e Bina | `src/conteudo/bencaos/` |
| Aparência da Prilili | `src/visual/modelos/prilili.js` |
| Cor e luz de uma fase | `src/visual/temas.js` |
| Cores e tamanhos das telas | `src/estilo/` |
| Roupas da Prilili em 3D | `src/visual/modelos/itens.js` |
| Um som | `src/som/som.js` |
| Música e o quanto ela acelera com a multidão | `src/som/musica.js` |

Depois de mexer em dificuldade, rode `npm run bot`: ele joga três campanhas e mostra em que partida cada chefão cai e quando sai o primeiro rebirth.

## Criar coisas novas

**Arma.** Copie um arquivo de `src/conteudo/armas/`, mude os números e coloque na lista do `index.js` da mesma pasta. Ela já aparece nas cartas. O ícone fica em `src/telas/icones.js`, com o mesmo `id`.

Toda arma precisa do campo `evolui`: o livro que combina (`com`), o nome novo e o que muda. Efeito especial da versão evoluída fica no próprio `atirar`, olhando `w.evo`.

**Conjunto de itens.** Copie um arquivo de `src/conteudo/itens/`, coloque na lista do `index.js` e desenhe as 4 peças em `src/visual/modelos/itens.js`. A modificação pode reagir a três momentos: `acertar`, `matar` e `sempre`.

**Mutação.** Uma linha no **fim** da lista em `src/conteudo/mutacoes.js`, mais a peça e a tinta em `src/visual/modelos/mutacoes.js`.

**Meta.** Uma linha em `src/conteudo/metas.js`. Se ela precisar contar algo novo, some em `s.conta` nas regras e em `conta` no `src/progresso/progresso.js`.

**Monstro.** Copie um arquivo de `src/conteudo/inimigos/`, coloque no **fim** da lista do `index.js` e crie o modelo com o mesmo `id` em `src/visual/modelos/inimigos.js`.

**Chefão.** Copie um arquivo de `src/conteudo/chefes/`, escolha os ataques entre os de `ataques.js`, coloque na lista e crie o modelo em `src/visual/modelos/chefes.js`. Cada chefão corresponde a uma fase, na mesma ordem.

**Fase.** Uma linha em `src/conteudo/fases.js` e uma em `src/visual/temas.js`, com o mesmo `id`.

`npm test` avisa se faltar modelo, tema de fase ou ícone.

## Como as partes conversam

As regras não sabem que existe tela. Quando algo acontece, elas avisam: `s.fx.explosao(x, z, r)`. O `main.js` repassa o aviso para quem quiser ouvir: efeitos 3D, som e telas. Para reagir a um acontecimento de um jeito novo, acrescente uma função com o nome do aviso em um desses ouvintes.

## Desempenho

- Tudo que se repete é desenhado em lote, então um quadro com dezenas de monstros usa cerca de 20 chamadas de desenho.
- Braços, pernas e asas mexem na placa de vídeo, não no processador.
- As regras usam listas de tamanho fixo (1.400 inimigos, 2.400 balas), sem criar lixo de memória durante a luta.
- Se o aparelho não acompanhar, a resolução do 3D cai sozinha. As telas continuam nítidas.

## Save

Fica no navegador, na chave `prilili-masmorra-v1`. **Não troque essa chave nem renomeie os `id` que já existem**, senão quem já joga perde o progresso.

## Ideias para as próximas versões

- Mais chefões e ataques, e fases com caminho para escolher.
- Começar direto em uma fase avançada, para quem já é forte.
- Personagens novos para desbloquear.
- APK para Android com Capacitor, usando o mesmo `dist/index.html`.
