// Liga tudo: regras + visual + telas + som. A lógica de cada parte mora na pasta dela.
import './estilo/base.css';
import './estilo/hud.css';
import './estilo/telas.css';
import { novaPartida, passo } from './regras/partida.js';
import { sortearCartas, escolher, proximaReliquia, pegarReliquia } from './regras/cartas.js';
import { usarPoder } from './regras/ataque.js';
import { recalcular } from './regras/atributos.js';
import { dadosFase, dadosChefe } from './regras/diretor.js';
import { Cena } from './visual/cena.js';
import { criarHud } from './telas/hud.js';
import { mostrar, $raiz } from './telas/dom.js';
import { telaMenu, telaAjustes } from './telas/menu.js';
import { telaLoja, telaRebirth } from './telas/loja.js';
import { telaCartas, telaReliquias } from './telas/cartas.js';
import { telaPausa, telaFim } from './telas/fim.js';
import { telaItemCaiu, telaArmario } from './telas/itens.js';
import { criarEntrada } from './controle/entrada.js';
import { ligarAudio, tocar, somFx, volume, dormir } from './som/som.js';
import { musica, clima, agito } from './som/musica.js';
import { ler, gravar } from './progresso/guardar.js';
import { novoSave, ganharMoedas, guardarReliquias, custo } from './progresso/progresso.js';
import { abrirBau } from './regras/bau.js';
import { telaBau } from './telas/bau.js';
import { telaMetas } from './telas/metas.js';
import { fecharPartida, bonusMetas, niveisMetas } from './progresso/metas.js';
import { nomeArma } from './conteudo/armas/index.js';
import { receberItem, equipar } from './progresso/itens.js';
import { MUTACOES } from './conteudo/mutacoes.js';
import { LOJA } from './conteudo/loja.js';
import { RELIQUIAS } from './conteudo/reliquias.js';

const canvas = document.getElementById('jogo');
const save = ler(), salvar = () => gravar(save);
let modo = 'menu'; // menu | jogo | escolha | pausa | morrendo | fim
let metasAntes = {}; // nível das metas quando a partida começou
let evoluida = null; // arma que acabou de evoluir: o aviso sai quando o jogo volta
let s = null, guardado = 0, relogioSalvar = 0, tMorte = 0, folga = 0;

const compraveis = () => Object.keys(LOJA).filter((k) => (save.loja[k] || 0) < LOJA[k].max && save.moedas >= custo(LOJA[k], save.loja[k] || 0)).length;
const vibrar = (p) => { if (save.vibrar) try { navigator.vibrate?.(p); } catch { /* sem vibração */ } };

await Promise.all([document.fonts.load("800 72px 'Barlow Condensed'"), document.fonts.load("800 40px 'Grenze Gotisch'"), document.fonts.load("600 18px 'Barlow Condensed'")]).catch(() => {});

let cena;
try { cena = new Cena(canvas, "'Barlow Condensed'"); } catch (e) {
  $raiz().innerHTML = '<p class="carregando">Este navegador não abriu o 3D (WebGL2).<br>Tente atualizar ou usar o Chrome.</p>'; throw e;
}
$raiz().replaceChildren();
const hud = criarHud({ aoPausar: pausar, aoPoder: poder });
$raiz().append(hud.raiz);
cena.fx.aoPegarMoeda = () => { tocar('moeda'); hud.pulsoOuro(); };
const entrada = criarEntrada(canvas, { aoPoder: poder, aoPausar: pausar, meiaLargura: () => Math.tan(cena.cam.fov / 114.6) * cena.cam.aspect * cena.cam.position.length() });

// O que as telas fazem quando algo acontece na partida
const telasFx = {
  dor: () => { hud.dor(); vibrar(35); }, chefeMorto: (b, fase) => { hud.faixa('Chefão no chão!', fase === 5 ? 'Você zerou a masmorra. Agora ela não tem mais fim.' : 'Pegue sua relíquia', 'bom'); vibrar([60, 50, 120]); clima('jogo'); },
  alerta: (d) => hud.faixa(d.nome, d.titulo, 'mal'), chefe: () => clima('chefe'), furia: (d) => hud.faixa('Ficou com raiva!', `${d.nome} está mais rápido`, 'mal'),
  evoluiu: (w) => { evoluida = nomeArma(w); }, novaFase: () => entrarFase(), fenix: () => hud.faixa('A Fênix te salvou!', 'Só uma vez, hein', 'bom'),
};
const ouvintes = [cena.fx, somFx, telasFx];
const fx = new Proxy({}, { get: (alvo, nome) => (alvo[nome] ||= (...a) => { for (const o of ouvintes) o[nome]?.(...a); }) });

function entrarFase() { const f = dadosFase(s); cena.cenario.trocar(f.id); const t = s.fase === 1 ? s.trazidas : [], m = MUTACOES.filter((d) => d.desde === s.fase).map((d) => d.nome); hud.faixa(f.nome, `Fase ${s.fase}` + (t.length ? `, com ${t.length > 2 ? `${t.length} relíquias guardadas` : t.map((id) => RELIQUIAS[id].nome).join(' e ')}` : '') + (m.length ? `. Mutação nova: ${m.join(' e ')}` : '')); }

function jogar() {
  ligarAudio(); metasAntes = niveisMetas(save); s = novaPartida({ save, fx, bonus: bonusMetas(save) }); guardado = 0; folga = 0; modo = 'jogo';
  entrada.zerar(); entrada.ativo = true; mostrar(null); hud.ver(true); hud.comecar(s); clima('jogo'); entrarFase();
  if (save.partidas === 0) hud.dica('Arraste para o lado. A Prilili atira sozinha!');
}
function guardarMoedas() { if (s && s.moedas > guardado) { ganharMoedas(save, s.moedas - guardado); guardado = s.moedas; } salvar(); }

function encerrar() { // morreu ou desistiu
  const recorde = s.fase > save.melhorFase && save.partidas > 0;
  const guardadas = guardarReliquias(save, s.doChefe); guardarMoedas();
  const metas = fecharPartida(save, s, metasAntes); salvar(); if (metas.length) tocar('item'); else if (guardadas.length) tocar('reliquia');
  entrada.ativo = false; hud.ver(false); modo = 'fim'; clima('menu');
  telaFim({ s, recorde, guardadas, metas, compraveis, denovo: () => { tocar('toque'); jogar(); }, loja: () => { s = null; ir('loja'); }, menu: () => { s = null; ir('menu'); } });
}
function pausar() {
  if (modo === 'pausa') { modo = 'jogo'; entrada.ativo = true; mostrar(null); return; }
  if (modo !== 'jogo') return;
  modo = 'pausa'; guardarMoedas(); telaPausa({ s, continuar: pausar, sair: () => { mostrar(null); encerrar(); } });
}
function poder() { if (modo === 'jogo' && usarPoder(s)) vibrar(60); }

function abrirEscolha() {
  modo = 'escolha'; entrada.ativo = false;
  const voltar = () => { hud.itens(s); mostrar(null); if (!proximaEscolha()) { modo = 'jogo'; entrada.ativo = true; folga = 0.25; if (evoluida) { hud.faixa(evoluida, 'Sua arma evoluiu!', 'bom'); vibrar([40, 40, 90]); evoluida = null; } } };
  if (s.itensPend.length) {
    const item = s.itensPend.shift(), res = receberItem(save, item);
    tocar('item');
    const seguir = () => { recalcular(s); cena.vestir(save); guardarMoedas(); tocar('carta'); voltar(); };
    guardarMoedas(); telaItemCaiu({ item, res, save, aoSeguir: seguir, aoVestir: () => { equipar(save, item.id); seguir(); } });
  } else if (s.bausPend > 0) {
    const r = abrirBau(s); guardarMoedas(); telaBau({ ...r, som: tocar, aoSeguir: () => { tocar('carta'); voltar(); } });
  } else if (s.pendentes > 0) {
    const sorteio = () => { const cartas = sortearCartas(s); telaCartas({ s, cartas, nivel: s.nivel, trocas: s.trocas, aoEscolher: (i) => { tocar('carta'); escolher(s, cartas[i]); voltar(); }, aoTrocar: () => { s.trocas--; tocar('toque'); sorteio(); } }); };
    sorteio();
  } else {
    const { ids, doChefe } = proximaReliquia(s);
    if (!ids.length) return voltar();
    tocar('reliquia'); telaReliquias({ ids, doChefe, aoEscolher: (i) => { tocar('carta'); pegarReliquia(s, ids[i], doChefe); voltar(); } });
  }
}
const proximaEscolha = () => { if (s.modo === 'vitoria' && s.pausaFase > 2) return false; /* deixa ver o chefão explodir */ if (s.itensPend.length || s.bausPend > 0 || s.pendentes > 0 || s.reliquiasPend > 0) { abrirEscolha(); return true; } return false; };

function ir(onde) {
  ligarAudio(); tocar('toque');
  if (onde === 'jogar') return jogar();
  modo = 'menu'; s = null; hud.ver(false); clima('menu'); cena.cenario.trocar('catacumba');
  const voltar = () => ir('menu'), base = { save, salvar, som: tocar, voltar };
  if (onde === 'loja') telaLoja({ ...base, jogar });
  else if (onde === 'rebirth') telaRebirth(base);
  else if (onde === 'metas') telaMetas(base);
  else if (onde === 'itens') telaArmario({ ...base, mudou: () => cena.vestir(save) });
  else if (onde === 'ajustes') telaAjustes({ save, voltar, mudar: (k) => { save[k] = !save[k]; aplicarSom(); salvar(); tocar('toque'); }, aoApagar: () => { Object.assign(save, novoSave()); cena.vestir(save); aplicarSom(); salvar(); ir('menu'); } });
  else telaMenu({ save, salvar, compraveis, ir });
}
function aplicarSom() { volume(save.som); musica(save.musica); }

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
    hud.atualizar(s, dt); agito(s.n, dt);
    if (s.modo === 'fim') { modo = 'morrendo'; tMorte = 1.3; entrada.ativo = false; vibrar([90, 60, 160]); }
    else proximaEscolha();
  } else if (modo === 'morrendo') { anda = dt * 0.4; if ((tMorte -= real) <= 0) encerrar(); }
  const parado = modo === 'pausa' || modo === 'escolha';
  cena.desenhar(parado ? dt * 0.06 : modo === 'jogo' ? anda : dt, s, modo === 'menu');
  if (!document.hidden) cena.regular(real);
}
cena.vestir(save); aplicarSom(); ir('menu');
requestAnimationFrame(quadro);

// atalho para os testes automáticos
window.__jogo = { get s() { return s; }, get modo() { return modo; }, save, cena, dadosChefe };
