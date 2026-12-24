// O maestro: lê a partitura (trilhas.js) e diz quem toca o quê em cada passo, conforme o calor da briga. Só contas, nada de áudio.
import { ESCALAS, TEMA, PONTE, trilhaDe } from './trilhas.js';

const mod = (n, m) => ((n % m) + m) % m, rampa = (c, a, b) => { const x = Math.min(1, Math.max(0, (c - a) / (b - a))); return x * x * (3 - 2 * x); };
// "5'" na escala vira semitons acima da casa
export function grau(txt, escala) {
  const n = +txt[0] - 1, e = ESCALAS[escala]; if (!(n >= 0 && n < 7)) throw new Error(`nota estranha: ${txt}`);
  const base = txt.includes('#') ? [0, 2, 4, 6, 7, 9, 11][n] : txt.includes('b') ? [0, 1, 3, 4, 6, 8, 10][n] : e[n];
  return base + 12 * (txt.split("'").length - txt.split(',').length);
}
export function acorde(txt, escala) { // três notas, em semitons acima da casa
  if (txt === 'N') return [1, 5, 8]; const n = +txt[0] - 1, e = ESCALAS[escala], g = (k) => e[(n + k) % 7] + 12 * Math.floor((n + k) / 7), r = g(0);
  return txt[1] === 'M' ? [r, r + 4, r + 7] : [r, g(2), g(4)];
}
export function melodia(txt, escala, passos) { // [compasso] = lista de { em, dur, n }, em passos
  const saida = []; let ultima = null;
  txt.split('|').forEach((c, i) => {
    const l = c.trim().split(/\s+/), linha = []; saida.push(linha);
    const em = (k) => { const b = k * 4 / l.length; return passos === 12 && l.length === 8 ? Math.floor(b) * 3 + (b % 1 ? 2 : 0) : k * passos / l.length; }; // colcheia vira balanço no 12 por 8
    l.forEach((v, k) => { if (v === '-') { if (ultima) ultima.dur += em(k + 1) - em(k); } else if (v === '.') ultima = null; else linha.push(ultima = { em: em(k), dur: em(k + 1) - em(k), n: grau(v, escala) }); });
  }); return saida;
}
const batida = (txt) => [...txt].map((v) => (v === 'X' ? 1 : v === 'x' ? 0.62 : 0));
const prontas = new Map();
export function peca(humor, mapa) {
  const chave = `${humor} ${mapa}`; if (prontas.has(chave)) return prontas.get(chave);
  const t = trilhaDe(humor, mapa), ac = (txt, e) => txt.split(' ').map((v) => acorde(v, e)), vazio = Array.from({ length: 8 }, () => []);
  const p = { ...t, partes: { A: { acordes: ac(t.acordes, t.escala), mel: melodia(t.notas, t.escala, t.passos) }, R: { acordes: ac(TEMA.acordes[t.refrao], t.refrao), mel: melodia(TEMA.notas, t.refrao, t.passos) }, P: { acordes: ac(PONTE, t.refrao), mel: vazio } }, arco: t.arco.includes(' ') ? t.arco.split(' ') : [...t.arco], harpa: t.harpa.split(' ').map(Number), taiko: batida(t.taiko), taikinho: batida(t.taikinho), caixa: batida(t.caixa) };
  p.compassos = p.forma.flatMap((f, v) => p.partes[f].acordes.map((_, i) => ({ f, i, v, ult: i === p.partes[f].acordes.length - 1 }))); prontas.set(chave, p); return p;
}
export function vozes(notas, tom, centros) { // espalha o acorde perto dos centros: assim um acorde desliza para o outro em vez de pular
  const usadas = []; for (const c of centros) { let m = null; for (const n of notas) { let v = mod(n + tom, 12); v += 12 * Math.round((c - v) / 12); for (const k of [v, v + 12, v - 12]) if (!usadas.includes(k) && (m === null || Math.abs(k - c) < Math.abs(m - c))) m = k; } usadas.push(m); } return usadas;
}
export const andamento = (p, humor, c) => (humor === 'menu' || humor === 'vitoria' ? p.bpm : p.bpm + (humor === 'chefe' ? 22 : 38) * c);

// O que soa no passo i do compasso k. toca(instrumento, nota, atraso em passos, duração em passos, volume)
export function passo(p, humor, k, i, c, sobe, toca) {
  const { f, i: comp, v, ult } = p.compassos[k], parte = p.partes[f], ac = parte.acordes[comp], P = p.passos, T = P / 4, tom = p.tom + sobe, menu = humor === 'menu', chefe = humor === 'chefe', vit = humor === 'vitoria';
  if (chefe || vit) c = 0.55 + 0.45 * c; // contra o chefão a orquestra já entra quase inteira
  const refrao = f === 'R', ponte = f === 'P', cheio = rampa(c, 0.35, 0.75), raiz = mod(ac[0] + tom, 12), forte = i % T === 0;
  // fundo: cordas longas, um acorde por compasso
  if (i === 0) {
    const vol = menu ? 0.5 : ponte ? 0.3 + 0.3 * c : 0.42 + 0.3 * c; for (const n of vozes(ac, tom, [24, 29, 34, 39])) toca('cordas', n, 0, P, vol * 0.62);
    toca('cordas', raiz + 12, 0, P, vol * 0.8);
    const coro = menu ? (refrao ? 0.4 : 0) : (refrao || ponte ? rampa(c, 0.18, 0.6) : rampa(c, 0.5, 0.8) * 0.7); if (coro > 0.03) for (const n of vozes(ac, tom, [29, 34, 38])) toca(menu ? 'coro' : p.cor, n, 0, P, coro * 0.62);
    if (refrao && cheio > 0.05) toca('coro', vozes([ac[2]], tom, [43])[0], 0, P, cheio * 0.42);
  }
  // o motor: violoncelos em cima, baixos nos tempos
  const a = p.arco[i];
  if (a !== '.' && (c > 0.22 || i % 2 === 0 || P === 12)) { const n = raiz + 12 + (a === 'r' ? 0 : a === '3' ? ac[1] - ac[0] : a === '5' ? ac[2] - ac[0] : a === '8' ? 12 : +a); toca('arco', n, 0, 2, (0.5 + 0.4 * c) * (forte ? 1 : 0.74)); if (forte) toca('arco', raiz, 0, 2, 0.5 + 0.3 * c); }
  else if (a === '.' && c > 0.72 && !menu) toca('arco', raiz + 12, 0, 1, 0.42 * rampa(c, 0.72, 0.95)); // na multidão os buracos do motor se fecham
  if (c > 0.6 && !menu && i % 2 === 0) toca('arco', vozes(ac, tom, [36])[0] + (i % 4 ? 0 : 12), 0, 1, 0.34 * rampa(c, 0.6, 0.9)); // violinos picotando por cima
  // harpa: a fantasia da coisa. Brilha no corredor vazio e se afasta quando a briga aperta
  const esc = vozes(ac, tom, [24, 28, 31]).sort((x, y) => x - y), h = menu || P === 12 ? (P === 12 || i % 2 === 0) : i % 2 === 0;
  if (h && !(ponte && !menu && c > 0.5)) { const q = p.harpa[(P === 12 ? i + 12 * comp : i / 2 + 8 * comp) % p.harpa.length]; toca('harpa', esc[q % 3] + 12 * Math.floor(q / 3), 0, 6, (menu ? 0.62 : 0.6 - 0.34 * c) * (forte ? 1 : 0.8)); }
  // o tema
  for (const n of parte.mel[comp]) if (Math.floor(n.em) === i) {
    const at = n.em - i, nota = n.n + tom + 24, calmo = p.voz[0], bravo = p.voz[1], q = menu ? 0 : rampa(c, 0.12, 0.42), alto = (id) => (id === 'flauta' || id === 'celesta' ? 12 : 0), dobra = refrao && v >= 2;
    if (q < 0.98) toca(calmo, nota + alto(calmo), at, n.dur, (0.85 - 0.25 * q) * (calmo === 'coro' ? 1.15 : 1));
    if (q > 0.04) toca(bravo, nota + alto(bravo), at, n.dur, q * 0.88);
    if (q > 0.5 && (refrao || chefe || vit)) { toca(bravo === 'metais' ? 'trompa' : 'metais', nota - 12 * (nota > 40), at, n.dur, (q - 0.5) * 1.1); if (dobra || c > 0.8) toca('cordas', nota + 12, at, n.dur, 0.5 * cheio); } // o refrão dobra com o naipe todo
    if (dobra && c > 0.3 && n.dur >= 2 && !menu) toca('celesta', nota + 24, at, 2, 0.3);
  }
  if (menu) return;
  // tambores
  const tk = p.taiko[i], tkv = rampa(c, 0.02, 0.3) * 0.55 + 0.3; if (tk && !(c < 0.12 && tk < 1)) toca('taiko', 0, 0, 1, tk * (tkv + 0.3 * cheio));
  const tm = p.taikinho[i] * (ponte ? 1 : 0.75) * rampa(c, ponte ? 0.1 : 0.3, 0.65); if (tm > 0.03) toca('taikinho', i % 3, 0, 1, tm);
  const cx = p.caixa[i] * rampa(c, 0.42, 0.7); if (cx > 0.03) toca('caixa', 0, 0, 1, cx);
  if (c > 0.28) toca('chocalho', 0, 0, 1, rampa(c, 0.28, 0.7) * (i % T === 2 ? 0.9 : i % 2 ? 0.35 : 0.55));
  if (forte && c > 0.88) toca('taiko', 1, 0, 1, 0.5); // no auge, um tambor em cada tempo
  // virada no fim de cada parte, e o prato que abre a próxima
  if (ult && i >= P / 2 && c > 0.2) toca('taikinho', (P - i) % 5, 0, 1, (0.3 + 0.7 * (i - P / 2) / (P / 2)) * rampa(c, 0.2, 0.5));
  if (ult && i === 0 && c > 0.35 && !vit) toca('subida', 0, P - 1.6 / 0.12, 1, 0.6 * cheio);
  if (comp === 0 && i === 0 && (c > 0.3 || refrao)) { toca('prato', 0, 0, 1, 0.35 + 0.5 * cheio); toca('timpano', raiz, 0, 1, 0.75); }
  if (forte && (i === 0 || (ult && i >= P / 2)) && c > 0.15) toca('timpano', raiz, 0, 1, 0.5 + 0.25 * c);
  // golpes dos metais e o coro de guerra
  const golpe = P === 12 ? i === 0 || i === 6 || i === 9 : i === 0 || i === 6 || i === 12; if (golpe && !refrao && c > 0.45) for (const n of vozes(ac, tom, [19, 26, 31])) toca('metais', n, 0, 1.6, 0.42 * rampa(c, 0.45, 0.75));
  if ((ponte || chefe || c > 0.8) && c > 0.4 && (P === 12 ? i % 3 === 0 : [0, 3, 6, 8, 11, 14].includes(i)) && !(refrao && !chefe)) for (const n of vozes(ac, tom, [21, 28])) toca('canto', n, 0, 2, rampa(c, 0.4, 0.8) * (i === 0 ? 0.85 : 0.6) * (ponte ? 1 : 0.7));
}
