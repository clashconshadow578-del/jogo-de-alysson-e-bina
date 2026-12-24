// Tela inicial.
import { h, mostrar } from './dom.js';
import { ic, foto } from './icones.js';
import { num } from './formato.js';
import { BENCAOS } from '../conteudo/bencaos/index.js';
import { CAOS } from '../conteudo/rebirth.js';
import { RELIQUIAS } from '../conteudo/reliquias.js';
import { podeRebirth } from '../progresso/progresso.js';
import { HEROINAS } from '../conteudo/heroinas.js';
import { ARMAS } from '../conteudo/armas/index.js';
import { MONTARIAS } from '../conteudo/montarias.js';
import { fotoMontaria } from './montarias.js';
import { RAMOS, especialidade } from '../conteudo/arvore/index.js';
import { pontosLivres } from '../progresso/arvore.js';

export const carteira = (s) => h('div', { class: 'carteira' }, h('span', { class: 'ouro' }, ic('ouro'), num(s.moedas)), s.rebirths || s.estrelas ? h('span', { class: 'estrelas' }, ic('estrela'), num(s.estrelas)) : null);

export function telaMenu({ save, salvar, compraveis, ir }) {
  const refaz = () => telaMenu({ save, salvar, compraveis, ir });
  const n = compraveis(), pontos = pontosLivres(save), esp = especialidade(save.talentos);
  mostrar(h('section', { class: 'tela menu' },
    carteira(save), h('button', { class: 'redondo engrenagem', 'aria-label': 'Ajustes', onclick: () => ir('ajustes') }, ic('ajustes')),
    h('button', { class: 'redondo trofeu', 'aria-label': 'Metas', onclick: () => ir('metas') }, ic('trofeu')),
    h('button', { class: 'redondo album', 'aria-label': 'Álbum de segredos', onclick: () => ir('album') }, ic('segredo')),
    h('header', {}, h('h1', {}, h('span', {}, 'Prilili'), h('small', {}, 'na Masmorra')), h('p', {}, 'Um jogo de Alysson e Bina')),
    h('div', { class: 'painel' },
      h('div', { class: 'quem' }, [['heroinas', 'Personagem', HEROINAS[save.heroina].nome, foto('heroina', save.heroina, 0, 0, 'cabeca')], ['armas', 'Arma', ARMAS[save.arma].nome, foto('arma', save.arma, 0, 0, 'dano')], ['montarias', 'Montaria', save.montaria ? MONTARIAS[save.montaria].nome : 'A pé', save.montaria ? fotoMontaria(save.montaria) : h('span', { class: 'medalha' }, ic('montaria'))]].map(([onde, rotulo, nome, f]) =>
        h('button', { onclick: () => ir(onde), 'aria-label': `Trocar ${rotulo.toLowerCase()}. Agora: ${nome}` }, f, h('span', {}, h('small', {}, rotulo), h('strong', {}, nome)), ic('trocar')))),
      h('div', { class: 'bencaos', role: 'radiogroup', 'aria-label': 'Bênção da partida' }, Object.values(BENCAOS).map((b) =>
        h('button', { role: 'radio', 'aria-checked': String(save.bencao === b.id), class: `bencao ${b.id}`, onclick: () => { save.bencao = b.id; salvar(); refaz(); } },
          h('strong', {}, `Bênção de ${b.nome}`), h('span', {}, b.passiva), h('span', { class: 'pd' }, ic('ult'), b.poder), h('small', {}, b.poderDesc)))),
      save.rebirths ? h('div', { class: 'caos' }, h('button', { class: 'redondo', 'aria-label': 'Menos caos', disabled: save.caos <= 0, onclick: () => { save.caos--; salvar(); refaz(); } }, '−'),
        h('span', {}, h('strong', {}, `Caos ${save.caos}`), h('small', {}, save.caos ? `Monstros +${Math.round(save.caos * CAOS.vida * 100)}% de vida, moedas +${Math.round(save.caos * CAOS.ouro * 100)}%` : 'Aumente para ganhar mais moedas')),
        h('button', { class: 'redondo', 'aria-label': 'Mais caos', disabled: save.caos >= save.rebirths, onclick: () => { save.caos++; salvar(); refaz(); } }, '+')) : null,
      save.reliquias.length ? h('p', { class: 'guardadas' }, save.reliquias.slice(0, 6).map((id) => ic(id)), h('span', {}, save.reliquias.length > 1 ? `${save.reliquias.length} relíquias guardadas para esta partida` : `${RELIQUIAS[save.reliquias[0]].nome} guardada para esta partida`)) : null,
      h('button', { class: 'botao habilidades', style: esp ? `--c:${RAMOS[esp].cor[0]}` : '', onclick: () => ir('habilidades') }, ic(esp ? RAMOS[esp].icone : 'arvore'), esp ? `Habilidades: ${RAMOS[esp].nome}` : 'Árvore de habilidades', pontos ? h('b', { class: 'bolinha' }, pontos) : null),
      h('button', { class: 'botao jogar', onclick: () => ir('jogar') }, 'Jogar'),
      h('nav', {},
        h('button', { class: 'botao', onclick: () => ir('loja') }, 'Upgrades', n ? h('b', { class: 'bolinha' }, n) : null),
        h('button', { class: 'botao', onclick: () => ir('rebirth') }, 'Rebirth', podeRebirth(save) ? h('b', { class: 'bolinha' }, '!') : null),
        h('button', { class: 'botao', onclick: () => ir('itens') }, 'Itens')),
      save.partidas ? h('p', { class: 'recorde' }, `Recorde: mapa ${save.melhorFase}${save.melhorAto ? `, ato ${save.melhorAto}` : ''}. ${num(save.abates)} monstros em ${num(save.partidas)} ${save.partidas === 1 ? 'partida' : 'partidas'}.`) : null)));
}

export function telaAjustes({ save, mudar, aoApagar, voltar }) {
  let certeza = false;
  const chave = (k, nome) => h('button', { class: 'chave', role: 'switch', 'aria-checked': String(save[k]), onclick: (e) => { mudar(k); e.currentTarget.setAttribute('aria-checked', String(save[k])); } }, nome, h('i'));
  mostrar(h('section', { class: 'tela lista curta' }, h('header', {}, h('button', { class: 'redondo', 'aria-label': 'Voltar', onclick: voltar }, ic('voltar')), h('h2', {}, 'Ajustes')),
    h('div', { class: 'rolar' }, chave('som', 'Efeitos sonoros'), chave('musica', 'Música'), chave('voz', 'Voz da Prilili'), chave('vibrar', 'Vibração'), chave('luz', 'Sombras e luzes realistas'),
      h('p', { class: 'nota' }, 'No PC: mexa o mouse ou use A e D. Espaço solta o poder, P pausa. No portão, 1 a 5 escolhe a faixa, Enter passa logo e R sorteia de novo. No celular: arraste o dedo ou toque na runa.'),
      h('p', { class: 'nota' }, 'O progresso fica salvo neste navegador.'),
      h('button', { class: 'botao perigo', onclick: (e) => { if (certeza) aoApagar(); else { certeza = true; e.currentTarget.textContent = 'Toque de novo para apagar tudo'; } } }, 'Apagar progresso'))));
}
