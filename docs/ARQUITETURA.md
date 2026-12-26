# Como o jogo é organizado

A ideia é uma só: **cada coisa mora em um lugar**. Mudar o preço de um upgrade não encosta no 3D, e mudar uma cor não encosta nas regras. O teste `test/modulos.test.js` falha se alguém misturar as pastas.

```
src/
  conteudo/    O QUE existe no jogo: runas, joias, monstros, chefões, preços, mapas
  regras/      COMO o jogo funciona: andar, atirar, dano, hordas, portões, lojinha (sem 3D e sem tela)
  progresso/   O que fica salvo: moedas, loja, rebirth
  visual/      O 3D: modelos, luz, cenário, efeitos (mundos/ = chão, céu e enfeites dos mapas abertos)
  telas/       Menu, loja, portão, lojinha, barra de vida, fim de jogo
  estilo/      Cores, letras e tamanhos das telas (CSS)
  som/         Efeitos, música, ambiente e voz, gerados por código (gravacoes/ = áudios seus)
  controle/    Toque, mouse e teclado
  main.js      Liga tudo
tools/         Robô que joga, medidor de desempenho e galeria dos modelos 3D
test/          Testes automáticos
```

## Quero mudar... onde mexo?

| Quero | Arquivo |
|---|---|
| Preço ou efeito de um upgrade da loja | `src/conteudo/loja.js` |
| Estrelas, árvore do rebirth, níveis de caos | `src/conteudo/rebirth.js` |
| Dificuldade geral (vida, dano e tempo por mapa) | `src/conteudo/ritmo.js` |
| Lei que cada mapa acrescenta | `src/conteudo/leis.js` |
| Elementos: quanto a fraqueza ajuda e a resistência atrapalha | `src/conteudo/elementos.js` (e `fraco` e `resiste` em `fases.js`) |
| Árvore de habilidades: poderes, galhos e coroas | `src/conteudo/arvore/` (a tela é `src/telas/arvore.js`, o visual dos poderes é `src/visual/talentos.js`) |
| Montarias: chance, velocidade e habilidade | `src/conteudo/montarias.js` |
| Tarefas de cada trecho, quanto pedem e quantos trechos tem um ato | `src/conteudo/tarefas.js` |
| Quanto quem foge deixa o chefão mais forte (`FUGA`) | `src/conteudo/tarefas.js` |
| Quantos monstros por segundo (`fluxo`) e o tamanho do caminho (`duracao`) | `src/conteudo/ritmo.js` |
| Dons dos portais, pactos e os preços deles | `src/conteudo/dons.js` |
| Velocidade da corrida: disparada, teto e o quanto portal e baú acompanham | `src/conteudo/marcha.js` (a montaria tem o `corre` dela em `montarias.js`) |
| Perigo: quando sobe, quando desce, o que ele piora, e a escada da vida (`subida`, `porTrecho`) | `src/conteudo/pressao.js` |
| Até onde as armas alcançam (`vista`) e empurram (`empurra`) | `src/conteudo/ritmo.js` |
| O que acontece em cada um dos 5 atos, e os números do capanga (vida, golpes, investida, quem se levanta) | `src/conteudo/atos.js` |
| Como o capanga luta | `src/regras/capanga.js` (o desenho em `src/visual/capanga.js`) |
| Quanto chefão e capanga aguentam de quem bate rápido demais | `src/regras/couro.js` |
| Quanto da vida dela todo golpe tira, no mínimo (`piso`) | `src/conteudo/ritmo.js` |
| Segunda forma de um chefão (`forma2`) | `src/conteudo/chefes/<chefao>.js` (cor em `src/visual/modelos/chefes.js`, efeitos em `<chefao>2` de `src/visual/chefao.js`) |
| Monstros de um mapa e o nome dos atos | `src/conteudo/fases.js` |
| Como descobrir cada runa secreta | `src/conteudo/segredos.js` |
| Base de toda arma (dano, cadência, peso) e os apelidos que ela ganha | `src/conteudo/arma.js` |
| Armas da loja de estrelas: preço, força e skill | `src/conteudo/armas/estrelas.js` |
| Armas que caem de chefão, e a chance de cair (`QUEDA`) | `src/conteudo/armas/trofeus.js` e `index.js` |
| Personagens: poder, vantagens e como liberar | `src/conteudo/heroinas.js` |
| Quando o Escorpião Rei aparece | `src/regras/diretor.js` |
| Força, peso e efeito de uma runa, e a joia única dela | `src/conteudo/runas/` |
| Joias comuns | `src/conteudo/joias.js` |
| Preços e trecos da lojinha | `src/conteudo/lojinha.js` |
| Quantas runas aparecem, tempo e velocidade do portão | `src/regras/runas.js` |
| Conta de dano, cadência e peso | `src/regras/arma.js` |
| Fogo, catapora e eco | `src/regras/estados.js` |
| Vida, velocidade ou dano de um monstro | `src/conteudo/inimigos/<monstro>.js` |
| Ataques, falas, canto e mecânica única de um chefão | `src/conteudo/chefes/<chefao>.js` |
| Tempo das etapas do chefão e de ele chegar na Prilili | `LUTA` em `src/regras/chefe.js` |
| Quanto dói encostar em alguém (vida bate com vida) | `src/regras/trombada.js` |
| Quanto a armadura segura | `defesa` em `src/regras/dano.js` |
| Runas de aguentar que o portão costuma oferecer | `CORPO` em `src/conteudo/runas/drama.js` |
| Livros (passivas da partida) | `src/conteudo/livros.js` |
| Chance e força das raridades | `src/conteudo/raridades.js` |
| Relíquias e a chance de guardar uma | `src/conteudo/reliquias.js` |
| Quanto tiro o portal pede para subir | `src/conteudo/ritmo.js` (`portal`) |
| Itens de chefão e as modificações | `src/conteudo/itens/<conjunto>.js` |
| Chance de item raro | `src/conteudo/itens/index.js` |
| Efeitos dos monstros (veloz, brabo, parrudo...) e a chance de virem | `src/conteudo/mutacoes.js` |
| Presentes do chão (frango, relógio, rosário) | `src/conteudo/mimos.js` |
| Chance de 3 ou 5 prêmios no baú | `src/regras/bau.js` |
| Metas e o bônus de cada uma | `src/conteudo/metas.js` |
| Bênçãos de Alysson e Bina | `src/conteudo/bencaos/` |
| Corpo, rosto e asas que todas dividem, e o lugar da mão (`MAO`) | `src/visual/modelos/prilili.js` |
| Cor, roupa e enfeite de cada personagem | `src/visual/modelos/heroinas.js` |
| Modelo 3D das armas iniciais | `src/visual/modelos/armas.js` |
| Tiro, boca do cano e efeito das skills | `src/visual/armas.js` |
| Tela de escolher personagem e arma, e a loja de armas | `src/telas/arsenal.js` |
| Cor e luz de um mapa, e de cada ato | `src/visual/temas.js` |
| Sombra que o sol faz: nitidez, área e força | `src/visual/sombras.js` |
| Como a luz bate em tudo: brilho, reflexo, tochas, luar das janelas | `src/visual/luz.js` |
| Contraste, luz que vaza e cantos escuros da imagem final | `src/visual/lente.js` |
| Raios de luz no ar | `src/visual/feixes.js` |
| Desenho e efeito dos portais, e das tarefas | `src/visual/portais.js` e `src/visual/tarefas.js` |
| Chão, céu e enfeites de um mapa aberto | `src/visual/mundos/` |
| Aura de cada peça e de cada raridade | `src/visual/auras.js` |
| Onde cada peça encaixa na arma, cores e balas | `src/visual/arsenal.js` |
| Modelo 3D das runas e do corpo da arma | `src/visual/modelos/runas.js` e `canos.js` |
| Magia que cada peça solta | `src/visual/magias.js` |
| Cores e tamanhos das telas | `src/estilo/` |
| Roupas da Prilili em 3D | `src/visual/modelos/itens.js` |
| Um som | `src/som/som.js` |
| Música de cada mapa, do chefão e da vitória (melodia, acordes, tambor) | `src/som/trilhas.js` |
| Quem toca o quê conforme a multidão cresce, e o quanto acelera | `src/som/composicao.js` |
| Timbre, volume e lugar de cada instrumento | `src/som/orquestra.js` |
| Volume geral da música | `VOL` em `src/som/musica.js` |
| Barulho de fundo de cada mapa | `src/som/ambiente.js` |
| Voz da Prilili: o que ela fala e quando | `src/som/voz.js` |
| Trocar a voz por gravações suas | `src/som/gravacoes/LEIA.md` |

Depois de mexer em dificuldade, rode `npm run bot`: ele joga três campanhas por 50 segundos e mostra até que mapa e ato cada partida chegou e quando sai cada rebirth. Para uma medição mais longa, passe o limite no fim: `npm run bot -- 60 1 300`.

## Criar coisas novas

**Runa.** Runa que só soma números é um bloco em `src/conteudo/runas/canos.js`, `temperos.js` ou `drama.js`: o que ela soma fica em `soma`, e o peso em `peso`. Runa que dispara algo próprio tem um arquivo só dela (copie `bazuca.js`) e entra no **fim** da lista do `index.js`. Ela pode agir em cinco momentos: `tiro` (a cada `cada` tiros), `sempre`, `acertar`, `matar` e `apanhar`.

Toda runa precisa de `joia`, a joia única: nome, descrição e o que muda. Falta então o visual: o modelo normal e o da joia em `src/visual/modelos/canos.js`, a cor em `COR_RUNA` no `src/visual/arsenal.js` e o ícone em `src/telas/icones.js`, sempre com o mesmo `id`.

**Arma inicial.** Um bloco em `src/conteudo/armas/estrelas.js` (com `preco`) ou `trofeus.js` (com `de`, o `id` do chefão), com `dano`, `cad`, `vel` e uma `skill` que reage a `sempre`, `tiro`, `acertar`, `matar` ou `apanhar`. Depois, com o mesmo `id`: o modelo em `ARMAS3D`, o tiro, a cor e o efeito em `src/visual/armas.js`, e o som `t_<id>` em `src/som/som.js`. `TABELA=1 node --test test/armas.test.js` mostra a força de cada uma comparada com a Pistolinha.

**Personagem.** Um bloco em `src/conteudo/heroinas.js`, o visual em `VISUAL` (`src/visual/modelos/heroinas.js`) e o efeito em `SKILL_HEROI` (`src/visual/armas.js`).

**Conjunto de itens.** Copie um arquivo de `src/conteudo/itens/`, coloque na lista do `index.js` e desenhe as 4 peças em `src/visual/modelos/itens.js`. A modificação pode reagir a três momentos: `acertar`, `matar` e `sempre`.

**Mutação.** Uma linha no **fim** da lista em `src/conteudo/mutacoes.js`, mais a peça e a tinta em `src/visual/modelos/mutacoes.js`.

**Meta.** Uma linha em `src/conteudo/metas.js`. Se ela precisar contar algo novo, some em `s.conta` nas regras e em `conta` no `src/progresso/progresso.js`.

**Monstro.** Copie um arquivo de `src/conteudo/inimigos/`, coloque no **fim** da lista do `index.js` e crie o modelo com o mesmo `id` em `src/visual/modelos/inimigos.js`.

**Chefão.** (Para dar segunda forma: `forma2` com `nome`, `titulo`, `dica`, `vida`, `ataques`, `furia` e `sempre`, que roda a cada instante; e a fala `volta`. Golpe extra só sai se `sobra(s, x, w)` disser que cabe.) Copie um arquivo de `src/conteudo/chefes/`, escolha os ataques entre os de `ataques.js`, escreva `falas`, `canto` e `unica` (a mecânica: `comecar` e `mover`, que devolve true quando acaba), coloque na lista, crie o modelo em `src/visual/modelos/chefes/<chefao>.js` e dê uma voz a ele em `VOZES`, em `src/som/vozchefe.js`. Se a mecânica precisa de algo desenhado, crie um método com o nome dele em `src/visual/chefao.js`. Cada chefão corresponde a um mapa, na mesma ordem.

**Mapa.** Uma linha em `src/conteudo/fases.js` (monstros e 5 nomes de ato), uma em `src/visual/temas.js` e uma trilha em `src/som/trilhas.js`, com o mesmo `id`. Se for a céu aberto, também um bloco em `src/visual/mundos/index.js`.

**Runa secreta.** Uma runa comum com `secreta: true` e a condição em `src/conteudo/segredos.js`. Ela aparece sozinha no Álbum.

`npm test` avisa se faltar modelo, cor, tema de mapa ou ícone. Para ver tudo em 3D lado a lado, rode `npm run dev` e abra `/tools/galeria.html`.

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

- Mais chefões e ataques, e mapas com caminho para escolher.
- Começar direto em um mapa avançado, para quem já é forte.
- APK para Android com Capacitor, usando o mesmo `dist/index.html`.
