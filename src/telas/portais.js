// Painel dos portais: o que cada um dos dois faz, e o preço do pacto. Aparece quando eles entram na vista.
import { h } from './dom.js';
import { ic } from './icones.js';
import { DONS, PRECOS } from '../conteudo/dons.js';
import { valorDom } from '../regras/dons.js';

export const VISTA_PORTAL = -40; // distância em que o painel abre
export function criarPortais() {
  const raiz = h('div', { class: 'portais', hidden: true }); let par = 0, fichas = [], lado = -1;
  const fechar = () => { if (par) { par = 0; lado = -1; raiz.hidden = true; } };
  return {
    raiz, fechar,
    atualizar(s) { // devolve se está aberto
      const l = s.escolha ? [] : s.objetos.filter((o) => o.t === 'portal' && !o.fora && o.z > VISTA_PORTAL && o.z < 0.5); if (l.length < 2) { fechar(); return false; }
      const dois = l.slice(0, 2).sort((a, b) => a.x - b.x);
      if (dois[0].par !== par) {
        par = dois[0].par; raiz.hidden = false; lado = -1;
        fichas = dois.map((p) => { const d = DONS[p.g], v = h('em'), desc = h('p'); return { v, desc, visto: null, raiz: h('div', { class: `ficha-dom ${p.preco ? 'pacto' : ''}`, style: `--c:${d.cor}` }, h('div', { class: 'cab' }, ic(d.icone), h('strong', {}, d.nome), v), desc, p.preco ? h('small', {}, ic('algoz'), `Preço: ${PRECOS[p.preco].txt.toLowerCase()} até o fim do mapa`) : s.dons[p.g] ? h('small', { class: 'tem' }, `Você já tem ${valorDom(s.dons[p.g].v)}`) : null) }; });
        raiz.replaceChildren(...fichas.map((f) => f.raiz));
      }
      dois.forEach((p, i) => { const f = fichas[i]; if (f.visto === p.v) return; f.visto = p.v; f.v.textContent = `+${valorDom(p.v)}`; f.desc.textContent = DONS[p.g].desc(valorDom(p.v)); });
      const k = s.x < 0 ? 0 : 1; if (k !== lado) { lado = k; fichas.forEach((f, i) => f.raiz.classList.toggle('on', i === k)); } return true;
    },
  };
}
