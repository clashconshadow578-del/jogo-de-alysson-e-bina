// Memória de tudo que existe aos montes. Tamanho fixo e arrays tipados:
// nada é criado nem jogado fora no meio da ação, então o jogo não engasga.
export const MAX_INI = 1400, MAX_BALA = 2400, MAX_TIRO = 500;
export const LONGE = -62; // onde as coisas nascem
export const GX = 9, GZ = 40; // células da grade espacial

const F = (n) => new Float32Array(n);
const GRANDE = { ehp: 1, emax: 1, ed: 1, bd: 1, td: 1 }; // vida e dano crescem sem fim: precisam de número maior
const cria = (k, n) => (GRANDE[k] ? new Float64Array(n) : F(n));

export function criarMemoria(s) {
  // inimigos: posição, vida, raio, velocidade, dano, empurrão, brilho, lentidão, fase da animação, recarga, tamanho, altura, velocidade de lado, quanto falta para voltar da trombada
  s.n = 0;
  for (const k of ['ex', 'ez', 'ehp', 'emax', 'er', 'ev', 'ed', 'ekz', 'eflash', 'elento', 'efase', 'ecd', 'eesc', 'ey', 'ekx', 'evolta']) s[k] = cria(k, MAX_INI);
  s.etipo = new Uint8Array(MAX_INI); s.eelite = new Uint8Array(MAX_INI); s.eid = new Uint32Array(MAX_INI);
  s.emut = new Uint16Array(MAX_INI); s.ecasca = new Uint8Array(MAX_INI); // mutações e acertos que a casca ainda segura
  for (const k of ['efogo', 'epraga', 'eeco', 'eveneno']) s[k] = new Float64Array(MAX_INI + 1); // potes de dano das runas (ver estados.js); a última vaga é do chefão
  s.eecoT = new Float32Array(MAX_INI + 1); s.emarca = new Float32Array(MAX_INI + 1);
  s.emissao = new Uint8Array(MAX_INI); s.egolpe = new Uint8Array(MAX_INI).fill(1); // está com a chave da tarefa; quantas vezes a vida dele ele tira de você
  // balas: posição, velocidade, dano, raio, vida, relógio, perfuração, tipo, arma, último inimigo e último objeto acertados
  s.bn = 0;
  for (const k of ['bx', 'bz', 'bvx', 'bvz', 'bd', 'br', 'bl', 'bt']) s[k] = cria(k, MAX_BALA);
  s.bp = new Int16Array(MAX_BALA); s.bk = new Uint8Array(MAX_BALA); s.bw = new Uint8Array(MAX_BALA);
  s.bu = new Uint32Array(MAX_BALA); s.bprop = new Uint32Array(MAX_BALA);
  // tiros dos inimigos
  s.tn = 0;
  for (const k of ['tx', 'tz', 'tvx', 'tvz', 'td', 'tr']) s[k] = cria(k, MAX_TIRO);
  s.tk = new Uint8Array(MAX_TIRO);
  // grade espacial
  s.gIni = new Int32Array(GX * GZ + 1); s.gItem = new Int32Array(MAX_INI); s.gCel = new Int32Array(MAX_INI);

  s._ini = [s.ex, s.ez, s.ehp, s.emax, s.er, s.ev, s.ed, s.ekz, s.eflash, s.elento, s.efase, s.ecd, s.etipo, s.eelite, s.eid, s.eesc, s.emut, s.ecasca, s.ey, s.ekx, s.evolta, s.efogo, s.epraga, s.eveneno, s.eeco, s.eecoT, s.emarca, s.emissao, s.egolpe];
  s._bal = [s.bx, s.bz, s.bvx, s.bvz, s.bd, s.br, s.bl, s.bt, s.bp, s.bk, s.bw, s.bu, s.bprop];
  s._tir = [s.tx, s.tz, s.tvx, s.tvz, s.td, s.tr, s.tk];
}

// tira os mortos trocando com o último da fila
function limpar(n, vida, arrays) {
  for (let i = n - 1; i >= 0; i--) if (vida[i] <= 0) { const u = --n; if (u !== i) for (const a of arrays) a[i] = a[u]; }
  return n;
}

export function compactar(s) {
  s.n = limpar(s.n, s.ehp, s._ini);
  s.bn = limpar(s.bn, s.bl, s._bal);
  s.tn = limpar(s.tn, s.tr, s._tir);
}
