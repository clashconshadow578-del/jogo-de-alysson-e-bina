// Tira foto 3D de uma runa, peça, monstro... para mostrar nas telas (portão, lojinha, armário, álbum).
// Usa a mesma tela do jogo: desenha pequeno num canto, copia e guarda. O próximo quadro cobre tudo.
import * as THREE from 'three';
import { U } from './luz.js';
import { Lote, material } from './lote.js';
import { modeloRuna, modeloCorpo } from './modelos/runas.js';
import { COR_RUNA } from './arsenal.js';
import { peca } from './modelos/itens.js';
import { AURAS, encantoDe } from './auras.js';
import { ITENS } from '../conteudo/itens/index.js';
import { MODELOS_INIMIGOS } from './modelos/inimigos.js';
import { MODELOS_CHEFES, AURA_CHEFE } from './modelos/chefes.js';
import { MODELOS_MIMOS } from './modelos/mimos.js';
import { modeloArma } from './modelos/armas.js';
import { modeloHeroina, modeloAsas, enfeite } from './modelos/heroinas.js';
import { CARA } from './armas.js';
import { MODELOS_MONTARIA } from './modelos/montarias.js';
import { CARA_MONTARIA, peleMontaria } from './montarias.js';
import { ARMAS } from '../conteudo/armas/index.js';

const LUZ = { uAmb: '#8f86a6', uSol: '#fff0e2', uTocha: '#000000', uNeblina: '#2a2238', uCeu: '#b8b0d0' }, SOMBRIO = { uAmb: '#6a5f86', uSol: '#c9b6b0', uTocha: '#000000', uNeblina: '#1a1424', uCeu: '#5a5470' }; // chefão sai na penumbra
const PE = { chinelo: 1.15, serras: 1.05, bumerangue: 0.9 }; // peças chatas ficam de pé na foto
const deitada = (g, a) => (a ? g.clone().rotateX(a) : g);
// cada tipo devolve [malhas, giro, duas cores da aura, quanto chega perto]
const TIPO = {
  runa: (id, joia) => [[[deitada(modeloRuna(id, !!joia), PE[id]), material({ dois: true })]], 0.6, COR_RUNA[id]],
  arma: (id) => { const { cores: [a, b], forma } = CARA[id]; return [[[id === 'pistolinha' ? modeloCorpo(0) : modeloArma(id), material({ dois: true, ...(forma !== undefined && { encanto: { forma, forca: ARMAS[id].de ? 0.45 : 0.2, tam: 2, vel: 1, a, b } }) })]], 0.95, [a, b]]; },
  heroina: (id) => [[[modeloHeroina(id), material({ dois: true })], [enfeite(id), material({ dois: true })], [modeloAsas(id), material({ alfa: 0.55, dois: true })]], 0.38],
  montaria: (id) => [[[MODELOS_MONTARIA[id](), material({ dois: true, encanto: peleMontaria(id) })]], id === 'boitata' ? 1 : 0.7, CARA_MONTARIA[id].cores, 0.74],
  corpo: (k) => [[[modeloCorpo(+k), material({ dois: true })]], 1.1],
  peca: (id, rar) => { const it = ITENS[id], enc = encantoDe(id, rar), a = AURAS[id]; return [[[peca(it.espaco, it.conjunto.id, rar), material({ dois: true, encanto: enc })]], it.espaco === 'asas' ? 0.25 : it.espaco === 'mao' ? 1.1 : 0.45, [a[2], a[3]]]; },
  monstro: (id) => [[[MODELOS_INIMIGOS[id](), material()]], 0.4],
  chefe: (id) => [[[MODELOS_CHEFES[id](), material({ dois: true, chefe: AURA_CHEFE[id] })]], 0.28],
  mimo: (id) => [[[MODELOS_MIMOS[id](), material()]], 0.5],
};

export class Retrato {
  constructor(cena, lado = 200) {
    this.r = cena.r; this.lado = lado; this.feitas = {};
    this.mundo = new THREE.Scene(); this.mundo.background = new THREE.Color(); this.mundo.userData.semSombra = true; this.cam = new THREE.PerspectiveCamera(24, 1, 0.1, 200);
    this.tela = document.createElement('canvas'); this.tela.width = this.tela.height = lado; this.c = this.tela.getContext('2d', { willReadFrequently: true });
  }

  // devolve { url, cores }
  tira(tipo, id, nivel = 0) {
    const chave = `${tipo} ${id} ${nivel}`; if (this.feitas[chave]) return this.feitas[chave];
    const [malhas, giro, cores, perto = 1] = TIPO[tipo](id, nivel), cx = new THREE.Box3();
    const lotes = malhas.map(([g, m]) => { g.computeBoundingBox(); cx.union(g.boundingBox); const l = new Lote(this.mundo, g, m, 1); l.poe(0, 0, 0, 1, giro, 0.6); l.envia(); return l; });
    const meio = cx.getCenter(new THREE.Vector3()), raio = cx.getSize(new THREE.Vector3()).length() / 2, d = raio / Math.sin(0.2095) * 1.02 * perto;
    meio.applyAxisAngle(new THREE.Vector3(0, 1, 0), giro); this.cam.position.set(meio.x, meio.y + d * 0.26, meio.z + d * 0.966); this.cam.lookAt(meio); this.cam.updateMatrixWorld();
    // luz de estúdio só para a foto
    const volta = Object.entries(tipo === 'chefe' ? SOMBRIO : LUZ).map(([k, v]) => { const a = U[k].value.clone(); U[k].value.set(v); return () => U[k].value.copy(a); });
    const [curva, fim, tempo] = [U.uCurva.value, U.uFim.value, U.uTempo.value], heroi = U.uHeroi.value.clone(), luzes = U.uLuz.value.map((l) => l.w);
    const sk = U.uSolK.value.z, cn = U.uCena.value.clone(), sd = U.uSolDir.value.clone(); U.uSolK.value.z = 0; U.uCena.value.set(0, 0); U.uSolDir.value.set(-0.45, 0.72, 0.53).normalize(); U.uCurva.value = 0; U.uFim.value = 1e6; U.uTempo.value = 2.1; const [escuro, pose] = [U.uEscuro.value, U.uChefe.value.clone()]; U.uEscuro.value = 0; U.uChefe.value.set(0.45, 0.25, 0.2, 0); U.uHeroi.value.set(meio.x - raio, meio.y, meio.z + raio); U.uLuz.value.forEach((l) => { l.w = 0; });
    const n = this.lado, t = this.r.domElement, q = Math.min(n, t.width, t.height), px = q / this.r.getPixelRatio(); this.r.setViewport(0, 0, px, px); this.r.setScissor(0, 0, px, px); this.r.setScissorTest(true);
    const pega = (cor) => { this.mundo.background.set(cor); this.r.render(this.mundo, this.cam); this.c.drawImage(t, 0, t.height - q, q, q, 0, 0, n, n); return this.c.getImageData(0, 0, n, n); };
    const preto = pega('#000000'), branco = pega('#ffffff'), a = preto.data, b = branco.data; // a diferença entre as duas dá a transparência
    for (let i = 0; i < a.length; i += 4) { const alfa = Math.max(0, 255 - (b[i + 1] - a[i + 1])); a[i + 3] = alfa; if (alfa) for (let k = 0; k < 3; k++) a[i + k] = Math.min(255, a[i + k] * 255 / alfa); }
    this.c.putImageData(preto, 0, 0);
    volta.forEach((f) => f()); U.uSolK.value.z = sk; U.uCena.value.copy(cn); U.uSolDir.value.copy(sd); U.uCurva.value = curva; U.uFim.value = fim; U.uTempo.value = tempo; U.uEscuro.value = escuro; U.uChefe.value.copy(pose); U.uHeroi.value.copy(heroi); U.uLuz.value.forEach((l, i) => { l.w = luzes[i]; }); this.r.setScissorTest(false); this.r.setViewport(0, 0, t.width / this.r.getPixelRatio(), t.height / this.r.getPixelRatio());
    for (const l of lotes) { this.mundo.remove(l.mesh); l.g.dispose(); }
    return (this.feitas[chave] = { url: this.tela.toDataURL(), cores });
  }
}
