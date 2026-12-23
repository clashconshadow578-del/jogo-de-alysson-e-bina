// Roleta do baú: os ícones giram e param um por um.
import { h, mostrar } from './dom.js';
import { ic, foto } from './icones.js';
import { num } from './formato.js';
import { RARIDADES } from '../conteudo/raridades.js';
import { RUNAS } from '../conteudo/runas/index.js';
import { LIVROS } from '../conteudo/livros.js';
import { JOIAS } from '../conteudo/joias.js';

const SELO = { unica: 'Joia única', runa: 'Runa', joia: 'Joias' };
const TITULO = { 1: 'Baú!', 3: 'Três prêmios!', 5: 'JACKPOT!' };

export function telaBau({ premios, moedas, som, aoSeguir }) {
  const giram = [...Object.keys(RUNAS), ...Object.keys(LIVROS)], casas = [];
  let parados = 0, acabou = false;
  const lista = h('ul', { class: `premios q${premios.length}` }, premios.map((c) => {
    const medalha = h('span', { class: 'medalha' }, ic(giram[0])), li = h('li', { class: 'premio gira' }, medalha,
      h('span', { class: 'txt' }, h('small', {}, SELO[c.tipo] || RARIDADES[c.rar].nome), h('strong', {}, c.nome), h('span', {}, c.linhas.join(', '))));
    casas.push({ c, li, medalha }); return li;
  }));
  const ouro = h('p', { class: 'bonus' }, ic('ouro'), `+${num(moedas)}`), botao = h('button', { class: 'botao jogar', autofocus: true, onclick: () => { if (acabou) aoSeguir(); else while (!acabou) parar(); } }, 'Parar tudo');
  const parar = () => {
    const { c, li, medalha } = casas[parados++];
    const unica = c.tipo === 'unica'; if (unica || c.tipo === 'runa') medalha.replaceWith(foto('runa', c.id, unica ? 1 : 0, c.rar)); else { medalha.replaceChildren(ic(c.tipo === 'joia' ? 'joia' : c.id)); if (c.tipo === 'joia') medalha.style.cssText = `--c:${JOIAS[c.id].cor};color:${JOIAS[c.id].cor}`; }
    li.className = `premio parou ${unica ? 'unica' : RARIDADES[c.rar].id}`; som(unica ? 'item' : 'compra');
    if (parados === casas.length) { acabou = true; clearInterval(giro); clearTimeout(espera); ouro.classList.add('on'); botao.textContent = 'Pegar tudo'; }
  };
  const giro = setInterval(() => { for (const k of casas.slice(parados)) k.medalha.replaceChildren(ic(giram[Math.floor(Math.random() * giram.length)])); }, 75);
  let espera; const agenda = () => { espera = setTimeout(() => { if (acabou || !lista.isConnected) { clearInterval(giro); return; } parar(); if (!acabou) agenda(); }, parados ? 380 : 750); };
  mostrar(h('section', { class: `tela escolha bau q${premios.length}`, 'aria-label': 'Baú' }, h('header', {}, h('h2', {}, TITULO[premios.length])), lista, ouro, h('footer', {}, botao)));
  agenda();
}
