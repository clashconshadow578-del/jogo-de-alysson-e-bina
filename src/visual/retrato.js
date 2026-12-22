// Tira foto 3D de uma arma, peça, monstro... para mostrar nas telas (cartas, armário, segredos).
// Usa a mesma tela do jogo: desenha pequeno num canto, copia e guarda. O próximo quadro cobre tudo.
import * as THREE from 'three';
import { U } from './luz.js';
import { Lote, material } from './lote.js';
import { modeloArma } from './modelos/armas.js';
import { COR_ARMA } from './arsenal.js';
import { peca } from './modelos/itens.js';
import { AURAS, encantoDe } from './auras.js';
import { ITENS } from '../conteudo/itens/index.js';
import { MODELOS_INIMIGOS } from './modelos/inimigos.js';
import { MODELOS_CHEFES } from './modelos/chefes.js';
import { MODELOS_MIMOS } from './modelos/mimos.js';
import { fadinha } from './modelos/prilili.js';
import { VISUAL, asasForma, enfeiteForma } from './modelos/fadas.js';
import { FORMAS } from '../conteudo/formas.js';

const LUZ = { uAmb: '#8f86a6', uSol: '#fff0e2', uTocha: '#000000' };
const PE = { chinelo: 1.15, serras: 1.05, bumerangue: 0.9 }; // armas chatas ficam de pé na foto
const deitada = (g, a) => (a ? g.clone().rotateX(a) : g);
// cada tipo devolve [malhas, giro, duas cores da aura]
const TIPO = {
  arma: (id, evo) => [[[deitada(modeloArma(id, !!evo), PE[id]), material({ dois: true })]], 0.9, COR_ARMA[id]],
  peca: (id, rar) => { const it = ITENS[id], enc = encantoDe(id, rar), a = AURAS[id]; return [[[peca(it.espaco, it.conjunto.id, rar), material({ dois: true, encanto: enc })]], it.espaco === 'asas' ? 0.25 : it.espaco === 'mao' ? 1.1 : 0.45, [a[2], a[3]]]; },
  monstro: (id) => [[[MODELOS_INIMIGOS[id](), material()]], 0.4],
  chefe: (id) => [[[MODELOS_CHEFES[id](), material()]], 0.35],
  mimo: (id) => [[[MODELOS_MIMOS[id](), material()]], 0.5],
  fada: (i) => { const v = VISUAL[FORMAS[i].id], dois = material({ dois: true }); return [[[fadinha(), material()], ...(i ? [[asasForma(i), dois], [enfeiteForma(i), dois]] : [])], 0.35, [v.cor, v.cor2]]; },
};

export class Retrato {
  constructor(cena, lado = 200) {
    this.r = cena.r; this.lado = lado; this.feitas = {};
    this.mundo = new THREE.Scene(); this.mundo.background = new THREE.Color(); this.cam = new THREE.PerspectiveCamera(24, 1, 0.1, 200);
    this.tela = document.createElement('canvas'); this.tela.width = this.tela.height = lado; this.c = this.tela.getContext('2d', { willReadFrequently: true });
  }

  // devolve { url, cores }
  tira(tipo, id, nivel = 0) {
    const chave = `${tipo} ${id} ${nivel}`; if (this.feitas[chave]) return this.feitas[chave];
    const [malhas, giro, cores] = TIPO[tipo](id, nivel), cx = new THREE.Box3();
    const lotes = malhas.map(([g, m]) => { g.computeBoundingBox(); cx.union(g.boundingBox); const l = new Lote(this.mundo, g, m, 1); l.poe(0, 0, 0, 1, giro, 0.6); l.envia(); return l; });
    const meio = cx.getCenter(new THREE.Vector3()), raio = cx.getSize(new THREE.Vector3()).length() / 2, d = raio / Math.sin(0.2095) * 1.02;
    meio.applyAxisAngle(new THREE.Vector3(0, 1, 0), giro); this.cam.position.set(meio.x, meio.y + d * 0.26, meio.z + d * 0.966); this.cam.lookAt(meio); this.cam.updateMatrixWorld();
    // luz de estúdio só para a foto
    const volta = Object.entries(LUZ).map(([k, v]) => { const a = U[k].value.clone(); U[k].value.set(v); return () => U[k].value.copy(a); });
    const [curva, fim, tempo] = [U.uCurva.value, U.uFim.value, U.uTempo.value], heroi = U.uHeroi.value.clone(), luzes = U.uLuz.value.map((l) => l.w);
    U.uCurva.value = 0; U.uFim.value = 1e6; U.uTempo.value = 2.1; U.uHeroi.value.set(meio.x - raio, meio.y, meio.z + raio); U.uLuz.value.forEach((l) => { l.w = 0; });
    const n = this.lado, t = this.r.domElement, q = Math.min(n, t.width, t.height), px = q / this.r.getPixelRatio(); this.r.setViewport(0, 0, px, px); this.r.setScissor(0, 0, px, px); this.r.setScissorTest(true);
    const pega = (cor) => { this.mundo.background.set(cor); this.r.render(this.mundo, this.cam); this.c.drawImage(t, 0, t.height - q, q, q, 0, 0, n, n); return this.c.getImageData(0, 0, n, n); };
    const preto = pega('#000000'), branco = pega('#ffffff'), a = preto.data, b = branco.data; // a diferença entre as duas dá a transparência
    for (let i = 0; i < a.length; i += 4) { const alfa = Math.max(0, 255 - (b[i + 1] - a[i + 1])); a[i + 3] = alfa; if (alfa) for (let k = 0; k < 3; k++) a[i + k] = Math.min(255, a[i + k] * 255 / alfa); }
    this.c.putImageData(preto, 0, 0);
    volta.forEach((f) => f()); U.uCurva.value = curva; U.uFim.value = fim; U.uTempo.value = tempo; U.uHeroi.value.copy(heroi); U.uLuz.value.forEach((l, i) => { l.w = luzes[i]; }); this.r.setScissorTest(false); this.r.setViewport(0, 0, t.width / this.r.getPixelRatio(), t.height / this.r.getPixelRatio());
    for (const l of lotes) { this.mundo.remove(l.mesh); l.g.dispose(); }
    return (this.feitas[chave] = { url: this.tela.toDataURL(), cores });
  }
}
