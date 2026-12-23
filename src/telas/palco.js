// O palco do chefão: faixas pretas de cinema, o nome enorme, as falas, os versos do canto, a tinta e o aviso de não se mexer.
import { h } from './dom.js';

const espera = (el, cls) => { el.className = cls.split(' ')[0]; void el.offsetWidth; el.className = cls; };
export function criarPalco() {
  const placa = h('div', { class: 'placa' }), fala = h('div', { class: 'fala' }), tinta = h('div', { class: 'tinta', hidden: true }, [0, 1, 2, 3, 4, 5, 6].map((i) => h('i', { style: `--i:${i}` }))), olhar = h('div', { class: 'olhar' }, h('strong', {}, '')), cine = h('div', { class: 'cine' }, h('i'), h('i'));
  const raiz = h('div', { class: 'palco' }, tinta, olhar, cine, placa, fala); let v = {}, some = 0;
  // cada letra entra sozinha, tremendo
  const letras = (txt) => { let k = 0; return txt.split(' ').map((p) => h('span', { class: 'pal' }, [...p].map((c) => h('b', { style: `--k:${k++}` }, c)))); };
  const mostra = (txt, cls, cor, seg) => { fala.style.setProperty('--c', cor); fala.replaceChildren(...letras(txt)); espera(fala, `fala on ${cls}`); clearTimeout(some); some = setTimeout(() => { fala.className = 'fala'; }, seg * 1000); };
  return {
    raiz,
    limpar() { clearTimeout(some); fala.className = 'fala'; placa.className = 'placa'; cine.className = 'cine'; this.atualizar({ olhar: 0, tinta: 0 }); },
    escurecer() { cine.className = 'cine on'; },
    nome(d, cor) { placa.style.setProperty('--c', cor); placa.replaceChildren(h('strong', {}, d.nome), h('span', {}, d.titulo)); espera(placa, 'placa on'); setTimeout(() => { cine.className = 'cine'; }, 1900); },
    falar(txt, tipo, cor) { mostra(txt, tipo, cor, 1.6 + txt.length * 0.07); },
    verso(txt, cor) { mostra(txt, 'canto', cor, 2.7); },
    atualizar(s) {
      if (v.olhar !== s.olhar) { v.olhar = s.olhar; olhar.className = `olhar o${s.olhar}`; olhar.firstChild.textContent = s.olhar === 2 ? 'NÃO SE MEXA!' : s.olhar === 1 ? 'Prepare-se para parar...' : ''; }
      const suja = s.tinta > 0; if (v.suja !== suja) { v.suja = suja; if (suja) { tinta.hidden = false; tinta.className = 'tinta on'; } else tinta.className = 'tinta'; }
    },
  };
}
