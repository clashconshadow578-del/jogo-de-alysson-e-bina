// Ajudante para montar telas: h('button', { class: 'x', onclick }, 'texto', outroElemento)
export function h(tag, at = {}, ...filhos) {
  const e = document.createElement(tag);
  for (const k in at) {
    const v = at[k];
    if (v === null || v === undefined || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'html') e.innerHTML = v; // só recebe ícones nossos, nunca texto de fora
    else if (k === 'style') e.style.cssText = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...filhos.flat().filter((f) => f !== null && f !== undefined && f !== false));
  return e;
}
export const $raiz = () => document.getElementById('telas');

// Uma camada por vez em cima do jogo (menu, cartas, pausa...)
let atual = null;
export function mostrar(e) {
  const antes = atual; atual = e;
  if (antes) antes.remove();
  $raiz().classList.toggle('coberto', !!e); // esconde os avisos do jogo atrás da tela
  if (e) { $raiz().append(e); (e.querySelector('[autofocus]') || e).focus?.({ preventScroll: true }); }
}
export const telaAtual = () => atual;
