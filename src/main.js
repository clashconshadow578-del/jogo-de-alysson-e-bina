// Liga tudo: regras + visual + telas + som. A lógica de cada parte mora na pasta dela.
import './estilo/base.css';
import './estilo/hud.css';
import './estilo/telas.css';
import { novaPartida, passo } from './regras/partida.js';
import { proximaReliquia, pegarReliquia } from './regras/premios.js';
import { centroDa, trocarRunas, totalRunas } from './regras/runas.js';
import { abrirLojinha } from './regras/lojinha.js';
import { usarPoder } from './regras/ataque.js';
import { recalcular } from './regras/atributos.js';
import { ferir } from './regras/dano.js';
import { mataria } from './regras/trombada.js';
import { dadosFase, dadosChefe } from './regras/diretor.js';
import { Cena } from './visual/cena.js';
import { Retrato } from './visual/retrato.js';
import { AURA_CHEFE, auraDe } from './visual/modelos/chefes.js';
import { usarFotos } from './telas/icones.js';
import { criarHud } from './telas/hud.js';
import { num } from './telas/formato.js';
import { mostrar, $raiz } from './telas/dom.js';
import { telaMenu, telaAjustes } from './telas/menu.js';
import { telaLoja, telaRebirth } from './telas/loja.js';
import { telaReliquias } from './telas/escolhas.js';
import { telaLojinha } from './telas/lojinha.js';
import { telaPausa, telaFim } from './telas/fim.js';
import { telaItemCaiu, telaArmario } from './telas/itens.js';
import { criarEntrada } from './controle/entrada.js';
import { ligarAudio, audio, tocar, somFx, volume, dormir } from './som/som.js';
import { musica, clima, agito } from './som/musica.js';
import { vozChefeFx } from './som/vozchefe.js';
import { ambiente, coracao } from './som/ambiente.js';
import { vozFx, voz, dizer, distrair, timbre } from './som/voz.js';
import { ler, gravar } from './progresso/guardar.js';
import { novoSave, ganharMoedas, guardarReliquias, custo } from './progresso/progresso.js';
import { abrirBau } from './regras/bau.js';
import { telaBau } from './telas/bau.js';
import { telaMetas } from './telas/metas.js';
import { telaArvore } from './telas/arvore.js';
import { telaAlbum, telaSegredo } from './telas/album.js';
import { telaVestiario, telaArmaCaiu } from './telas/arsenal.js';
import { telaMontariaCaiu } from './telas/montarias.js';
import { receberArma, escolherArma, receberMontaria, escolherMontaria } from './progresso/arsenal.js';
import { trocarArma, montar } from './regras/armas.js';
import { MONTARIAS } from './conteudo/montarias.js';
import { ARMAS } from './conteudo/armas/index.js';
import { HEROINAS } from './conteudo/heroinas.js';
import { fecharPartida, bonusMetas, niveisMetas } from './progresso/metas.js';
import { RUNAS } from './conteudo/runas/index.js';
import { nivelArma, nomeDaArma } from './conteudo/arma.js';
import { receberItem, equipar } from './progresso/itens.js';
import { ITENS } from './conteudo/itens/index.js';
import { alerta, novaTarefa } from './regras/tarefas.js';
import { inimigo, sortearTipo } from './regras/hordas.js';
import { TAREFAS } from './conteudo/tarefas.js';
import { LOJA } from './conteudo/loja.js';
import { FASES, mapaDe } from './conteudo/fases.js';
import { leiDoMapa } from './conteudo/leis.js';
import { ATOS } from './conteudo/atos.js';

const canvas = document.getElementById('jogo');
const save = ler(), salvar = () => gravar(save);
let modo = 'menu'; // menu | jogo | escolha | pausa | morrendo | fim
let metasAntes = {}; // nível das metas quando a partida começou
let novidade = null, corpoArma = 0; // joia única que acabou de encaixar: o aviso sai quando o jogo volta. corpoArma = o corpo da arma que ela já viu
let tarefaVista = null; // a última tarefa que a tela anunciou
let s = null, guardado = 0, aprendido = 0, relogioSalvar = 0, tMorte = 0, folga = 0;

const compraveis = () => Object.keys(LOJA).filter((k) => (save.loja[k] || 0) < LOJA[k].max && save.moedas >= custo(LOJA[k], save.loja[k] || 0)).length;
const vibrar = (p) => { if (save.vibrar) try { navigator.vibrate?.(p); } catch { /* sem vibração */ } };

await Promise.all([document.fonts.load("800 72px 'Barlow Condensed'"), document.fonts.load("800 40px 'Grenze Gotisch'"), document.fonts.load("600 18px 'Barlow Condensed'")]).catch(() => {});

let cena;
try { cena = new Cena(canvas, "'Barlow Condensed'"); } catch (e) {
  $raiz().innerHTML = '<p class="carregando">Este navegador não abriu o 3D (WebGL2).<br>Tente atualizar ou usar o Chrome.</p>'; throw e;
}
const retrato = new Retrato(cena); usarFotos((...a) => retrato.tira(...a));
$raiz().replaceChildren();
const noPortao = { // tocar na ficha ou apertar o número leva ela para a faixa
  aoFaixa: (i) => { if (modo === 'jogo' && s.escolha && i < s.escolha.ops.length) entrada.correr(centroDa(s.escolha, i)); },
  aoTrocar: () => { if (modo === 'jogo' && trocarRunas(s)) tocar('dado'); }, aoApressar: () => { if (modo === 'jogo' && s.escolha) s.escolha.pressa = true; },
};
const hud = criarHud({ aoPausar: pausar, aoPoder: poder, ...noPortao });
$raiz().append(hud.raiz);
cena.fx.aoPegarMoeda = () => { tocar('moeda'); hud.pulsoOuro(); };
const entrada = criarEntrada(canvas, { aoPoder: poder, aoPausar: pausar, ...noPortao, meiaLargura: () => Math.tan(cena.cam.fov / 114.6) * cena.cam.aspect * cena.cam.position.length() });

// O que as telas fazem quando algo acontece na partida
const telasFx = {
  dor: () => { hud.dor(); vibrar(35); }, chefeMorto: (b, fase) => { hud.palco.escurecer(); setTimeout(() => hud.palco.limpar(), 2600); hud.faixa('Chefão no chão!', fase === FASES.length ? 'Você passou pelos 10 mapas. Agora a jornada não tem mais fim.' : 'Pegue sua relíquia', 'bom'); vibrar([60, 50, 120]); clima('vitoria', mapaDe(fase).id); },
  alerta: () => hud.faixa('Silêncio...', 'Tem alguma coisa enorme vindo aí', 'mal'),
  chefe: () => { hud.palco.escurecer(); clima('silencio', mapaDe(s.fase).id); const al = Math.round(alerta(s) * 100); if (al >= 5) hud.faixa(`${num(s.fugas)} fugiram e contaram tudo`, `${dadosChefe(s).nome} chega com +${al}% de vida`, 'mal'); }, passoChefe: () => vibrar(18),
  chefeChegou: (b) => { hud.palco.nome(b.d, auraDe(b)); clima('chefe', mapaDe(s.fase).id); vibrar([120, 40, 160]); },
  falaChefe: (d, txt, tipo) => hud.palco.falar(txt, tipo, AURA_CHEFE[d.id]), versoChefe: (d, i, txt) => hud.palco.verso(txt, AURA_CHEFE[d.id]),
  unica: (d) => { hud.faixa(d.unica.nome, d.unica.dica, 'mal unica'); vibrar(40); }, etapaChefe: () => vibrar([80, 30, 80]),
  chegando: (b) => { const mata = mataria(s, b.hp); hud.faixa('Ele está chegando!', mata ? `Se encostar, tira ${num(b.hp)} da sua vida. Derrube antes!` : 'Você aguenta a trombada. Ele não!', mata ? 'mal unica' : 'bom'); vibrar([90, 40, 90, 40, 160]); },
  bote: () => vibrar(60), viu: () => vibrar(50),
  caiu: (b, f) => { hud.palco.escurecer(); if (f.finge) hud.faixa('Chefão no chão?', 'Ficou quieto demais...', 'bom'); clima('silencio', mapaDe(s.fase).id); vibrar([80, 60, 80]); },
  novaForma: (b, f) => { hud.palco.nome(f, auraDe(b)); clima('chefe', mapaDe(s.fase).id); vibrar([120, 40, 120, 40, 240]); setTimeout(() => { if (s?.chefe === b) hud.faixa('Segunda forma', f.dica, 'mal unica'); }, 3300); },
  investida: () => vibrar(40), capangaLevanta: (c) => { hud.faixa(`${c.nome} se levantou!`, 'Agora é sério', 'mal'); clima('chefe', mapaDe(s.fase).id); vibrar([90, 40, 160]); },
  joiaUnica: (id) => { novidade = RUNAS[id].joia; }, runa: () => { hud.itens(s); vibrar(30); novaArma(); }, joia: (id) => hud.pulsoJoia(id), novaFase: () => entrarFase(), novoAto: () => entrarAto(), atoVencido: () => { vibrar(40); clima('jogo', mapaDe(s.fase).id); },
  trancou: () => vibrar([60, 40, 60]), tarefaFeita: () => vibrar([30, 30, 60]), // a linha da tarefa já fica vermelha ou verde
  ovoQuebrou: () => vibrar(80), portal: (p) => { if (p.preco) vibrar([50, 40, 50]); },
  fenix: () => hud.faixa('A Fênix te salvou!', 'Só uma vez, hein', 'bom'),
  ladrao: () => hud.faixa('Ladrão de Tesouro!', 'Derrube antes que ele fuja com o saco', 'segredo'), ladraoCaiu: () => vibrar([40, 30, 40]), ladraoFugiu: () => hud.faixa('Ele fugiu!', 'O tesouro foi junto', 'mal'),
  escorpiao: () => { hud.faixa('Escorpião Rei!', 'Derrube: a cauda dele pode cair', 'segredo'); vibrar([50, 40, 50]); },
  segredo: () => { hud.faixa(`Psst... ${HEROINAS[s.heroina].nome}!`, 'Tem um embrulho no caminho', 'segredo'); vibrar([30, 60, 30]); },
};
const ouvintes = [cena.fx, somFx, vozFx, vozChefeFx, telasFx];
const fx = new Proxy({}, { get: (alvo, nome) => (alvo[nome] ||= (...a) => { for (const o of ouvintes) o[nome]?.(...a); }) });

// a arma troca de corpo conforme junta runas
function novaArma() { const k = nivelArma(totalRunas(s)); if (k <= corpoArma) return false; corpoArma = k; hud.faixa(`${nomeDaArma(totalRunas(s), ARMAS[s.arma].nome)}!`, '', 'bom'); return true; }
function entrarAto() { cena.cenario.ato(s.ato); hud.faixa(dadosFase(s).ato, `Ato ${s.ato} de ${ATOS.length}`); }
function entrarFase() { const f = dadosFase(s); cena.cenario.trocar(f.id); cena.chefao.preparar(dadosChefe(s).id); clima('jogo', f.id); ambiente(f.id); const lei = leiDoMapa(s.fase); hud.faixa(f.nome, lei ? `${lei.nome}: ${lei.desc.toLowerCase()}` : `Mapa ${s.fase}`, lei ? 'lei' : ''); }

function jogar() {
  ligarAudio(); metasAntes = niveisMetas(save); s = novaPartida({ save, fx, bonus: bonusMetas(save) }); guardado = aprendido = 0; folga = 0; corpoArma = 0; novidade = null; modo = 'jogo'; cena.arsenal.zerar(s);
  entrada.zerar(); entrada.ativo = true; mostrar(null); hud.ver(true); hud.comecar(s); entrarFase(); dizer('comeco');
  if (save.partidas === 0) hud.dica('Corra para a faixa da runa que você quer!');
}
function guardarMoedas() { if (s && s.moedas > guardado) { ganharMoedas(save, s.moedas - guardado); guardado = s.moedas; } if (s && s.saber > aprendido) { save.saber += s.saber - aprendido; aprendido = s.saber; } salvar(); }

function encerrar() { // morreu ou desistiu
  const recorde = s.fase * 10 + s.ato > save.melhorFase * 10 + save.melhorAto && save.partidas > 0;
  const guardadas = guardarReliquias(save, s.doChefe); guardarMoedas();
  const metas = fecharPartida(save, s, metasAntes); salvar(); if (metas.length) tocar('item'); else if (guardadas.length) tocar('reliquia');
  entrada.ativo = false; hud.ver(false); modo = 'fim'; clima('menu'); ambiente('menu');
  telaFim({ s, recorde, guardadas, metas, compraveis, denovo: () => { tocar('toque'); jogar(); }, loja: () => { s = null; ir('loja'); }, habilidades: () => { s = null; ir('habilidades'); }, menu: () => { s = null; ir('menu'); } });
}
function pausar() {
  if (modo === 'pausa') { modo = 'jogo'; entrada.ativo = true; mostrar(null); return; }
  if (modo !== 'jogo') return;
  modo = 'pausa'; guardarMoedas(); telaPausa({ s, continuar: pausar, sair: () => { mostrar(null); encerrar(); } });
}
function poder() { if (modo === 'jogo' && usarPoder(s)) vibrar(60); }

function abrirEscolha() {
  modo = 'escolha'; entrada.ativo = false;
  const voltar = () => { hud.itens(s); mostrar(null); if (!proximaEscolha()) { modo = 'jogo'; entrada.ativo = true; folga = 0.25; if (novidade) { hud.faixa(novidade.nome, novidade.desc, 'segredo'); vibrar([40, 40, 90]); novidade = null; } else novaArma(); } };
  if (s.armasPend.length) {
    const id = s.armasPend.shift(), res = receberArma(save, id); tocar('unica'); dizer('uau'); vibrar([40, 40, 40, 40, 160]);
    if (s.arma === id) recalcular(s); guardarMoedas();
    telaArmaCaiu({ id, res, usando: s.arma === id, aoSeguir: () => { tocar('carta'); voltar(); }, aoUsar: () => { escolherArma(save, id); trocarArma(s, id); salvar(); tocar('runa'); voltar(); } });
  } else if (s.montariasPend.length) {
    const id = s.montariasPend.shift(); receberMontaria(save, id); tocar('montariaNova'); dizer('uau'); vibrar([40, 40, 40, 40, 200]); guardarMoedas();
    telaMontariaCaiu({ id, montada: false, aoSeguir: () => { tocar('carta'); voltar(); }, aoMontar: () => { escolherMontaria(save, id); montar(s, id); cena.vestir(save); salvar(); tocar('monta'); voltar(); } });
  } else if (s.itensPend.length) {
    const item = s.itensPend.shift(), res = receberItem(save, item);
    tocar('item'); dizer(ITENS[item.id].conjunto.secreto || save.itens[item.id] > 2 ? 'uau' : 'item');
    const seguir = () => { recalcular(s); cena.vestir(save); guardarMoedas(); tocar('carta'); voltar(); };
    guardarMoedas(); telaItemCaiu({ item, res, save, aoSeguir: seguir, aoVestir: () => { equipar(save, item.id); dizer('vestiu'); seguir(); } });
  } else if (s.segredosPend.length) {
    const id = s.segredosPend.shift(); save.segredos[id] = 1; tocar('segredo'); dizer('segredo'); vibrar([40, 40, 40, 40, 120]);
    guardarMoedas(); telaSegredo({ id, aoSeguir: () => { tocar('carta'); voltar(); } });
  } else if (s.bausPend > 0) {
    const r = abrirBau(s); guardarMoedas(); telaBau({ ...r, som: tocar, aoSeguir: () => { tocar('carta'); voltar(); } });
  } else if (s.reliquiasPend > 0) {
    const { ids, doChefe } = proximaReliquia(s);
    if (!ids.length) return voltar();
    tocar('reliquia'); telaReliquias({ ids, doChefe, aoEscolher: (i) => { tocar('carta'); pegarReliquia(s, ids[i], doChefe); voltar(); } });
  } else {
    abrirLojinha(s); guardarMoedas(); tocar('lojinha'); telaLojinha({ s, som: tocar, aoMudar: () => { hud.itens(s); hud.atualizar(s, 0); }, aoSair: () => { tocar('carta'); voltar(); } });
  }
}
// montaria que ela já tem não para o jogo: guarda, e avisa só quando sobe de nível
function repetidas() {
  for (let i = s.montariasPend.length - 1; i >= 0; i--) { const id = s.montariasPend[i]; if (!save.montarias[id]) continue; s.montariasPend.splice(i, 1); const r = receberMontaria(save, id); if (r.subiu) { hud.faixa(`${MONTARIAS[id].nome} nível ${r.nivel}!`, '', 'bom'); tocar('monta'); if (s.montaria === id) recalcular(s); } }
}
const proximaEscolha = () => { if (s.modo === 'vitoria' && s.pausaFase > 2) return false; /* deixa ver o chefão explodir */ repetidas(); if (s.armasPend.length || s.montariasPend.length || s.itensPend.length || s.segredosPend.length || s.bausPend > 0 || s.reliquiasPend > 0 || s.lojaPend) { abrirEscolha(); return true; } return false; };

function ir(onde) {
  ligarAudio(); tocar('toque');
  if (onde === 'jogar') return jogar();
  modo = 'menu'; s = null; hud.ver(false); clima('menu'); ambiente('menu'); cena.cenario.trocar('catacumba');
  const voltar = () => ir('menu'), vestir = () => { trocarRoupa(); dizer('vestiu'); }, base = { save, salvar, som: tocar, voltar, mudou: vestir };
  if (onde === 'habilidades') { modo = 'arvore'; telaArvore(base); } // a tela cobre tudo: a cena 3D descansa
  else if (onde === 'loja') telaLoja({ ...base, jogar });
  else if (onde === 'rebirth') telaRebirth(base);
  else if (onde === 'metas') telaMetas(base);
  else if (onde === 'album') telaAlbum(base);
  else if (onde === 'itens') telaArmario(base);
  else if (onde === 'heroinas' || onde === 'armas' || onde === 'montarias') telaVestiario({ ...base, aba: onde });
  else if (onde === 'ajustes') telaAjustes({ save, voltar, mudar: (k) => { save[k] = !save[k]; aplicarSom(); salvar(); tocar('toque'); }, aoApagar: () => { Object.assign(save, novoSave()); trocarRoupa(); aplicarSom(); salvar(); ir('menu'); } });
  else telaMenu({ save, salvar, compraveis, ir });
}
function trocarRoupa() { cena.vestir(save); timbre(HEROINAS[save.heroina].voz); }
function aplicarSom() { cena.luz(save.luz ? 2 : 0); volume(save.som); musica(save.musica); voz(save.som && save.voz); }

addEventListener('pointerdown', ligarAudio, { capture: true }); addEventListener('keydown', ligarAudio, { capture: true });
document.addEventListener('visibilitychange', () => { dormir(document.hidden); if (document.hidden) { if (modo === 'jogo') pausar(); else salvar(); } });
addEventListener('pagehide', () => { if (s && modo !== 'fim') guardarMoedas(); });
document.addEventListener('contextmenu', (e) => e.preventDefault());

let antes = performance.now();
function quadro(agora) {
  requestAnimationFrame(quadro);
  const real = Math.min(0.1, (agora - antes) / 1000); antes = agora;
  const dt = Math.min(real, 0.05);
  let anda = 0;
  if (modo === 'jogo') {
    anda = dt; const e = cena.fx;
    if (e.parada > 0) { e.parada -= real; anda *= 0.18; } // câmera lenta quando o chefão cai
    if (folga > 0) { folga -= real; anda *= 0.35; }       // volta devagar depois da carta
    s.alvo = entrada.passo(anda, s.x);
    for (let r = anda; r > 0.0001 && s.modo !== 'fim'; r -= 1 / 60) passo(s, Math.min(r, 1 / 60));
    if (entrada.mexeu) hud.dica('');
    if ((relogioSalvar += dt) > 4) { relogioSalvar = 0; guardarMoedas(); }
    if (s.modo === 'corrida' && s.tarefa !== tarefaVista && !s.objetos.some((o) => o.t === 'portal')) { tarefaVista = s.tarefa; tocar('tarefa'); } // quem mostra é a linha da tarefa, no alto
    hud.atualizar(s, dt); agito(s.n, dt); coracao(s.vida / s.S.vida, dt); distrair(s.vida / s.S.vida, dt);
    if (s.modo === 'fim') { modo = 'morrendo'; tMorte = 1.3; entrada.ativo = false; vibrar([90, 60, 160]); }
    else proximaEscolha();
  } else if (modo === 'menu') { distrair(1, dt); }
  else if (modo === 'morrendo') { anda = dt * 0.4; if ((tMorte -= real) <= 0) encerrar(); }
  const parado = modo === 'pausa' || modo === 'escolha';
  if (modo !== 'arvore') cena.desenhar(parado ? dt * 0.06 : modo === 'jogo' ? anda : dt, s, modo === 'menu');
  if (!document.hidden && modo !== 'arvore') cena.regular(real);
}
trocarRoupa(); aplicarSom(); ir('menu');
requestAnimationFrame(quadro);

// atalho para os testes automáticos
window.__jogo = { get s() { return s; }, get modo() { return modo; }, save, cena, hud, passo, ferir, fx, audio, dadosChefe, entrada, novaTarefa, TAREFAS, dadosFase, inimigo, sortearTipo };
