// Sombra de verdade: a cada quadro o mundo é desenhado de novo, visto do sol, guardando só a altura de cada ponto.
// Depois cada pixel pergunta ao mapa se tem alguém mais alto no caminho da luz (solAqui, em luz.js).
// O mapa é deitado no chão e inclinado na direção do sol, então toda a resolução cai na pista.
import * as THREE from 'three';
import { U, AREA } from './luz.js';

export const cenaSombra = new THREE.Scene(); cenaSombra.matrixWorldAutoUpdate = false;
const LIMITE = 1.7; // sol muito baixo faria a sombra sair do mapa

export class Sombras {
  constructor(r) { this.r = r; this.cam = new THREE.Camera(); this.rt = null; this.nivel(2); }
  // 2 = nítida, 1 = leve, 0 = desligada (volta a mancha redonda embaixo de cada um)
  nivel(n) {
    this.liga = n > 0; const [w, h] = n > 1 ? [1024, 2048] : n ? [512, 1024] : [4, 4]; this.rt?.dispose(); this.rt?.depthTexture.dispose();
    const d = new THREE.DepthTexture(w, h, THREE.UnsignedIntType); d.compareFunction = THREE.LessEqualCompare; d.minFilter = d.magFilter = THREE.LinearFilter;
    this.rt = new THREE.WebGLRenderTarget(w, h, { depthTexture: d, format: THREE.RedFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    this.r.initRenderTarget(this.rt); U.uMapa.value = d; U.uPonto.value.set(1 / w, 1 / h); U.uSolK.value.w = n > 1 ? 1.7 : 1.1; U.uContato.value = this.liga ? 0.55 : 1;
  }
  desenhar() {
    const d = U.uSolDir.value, k = U.uSolK.value, m = Math.max(1, Math.hypot(d.x, d.z) / d.y / LIMITE); k.x = d.x / d.y / m; k.y = d.z / d.y / m; k.z = this.liga ? 0.92 : 0;
    if (!this.liga) return;
    // (x, y, z) do mundo para o mapa: anda x e z conforme a altura, e a profundidade é a própria altura
    const a = 2 / AREA.larg, b = 2 / AREA.comp; U.uLuzMat.value.set(a, -k.x * a, 0, 0, 0, -k.y * b, b, 1 - AREA.atras * b, 0, -2 / AREA.alto, 0, 1, 0, 0, 0, 1);
    this.r.setRenderTarget(this.rt); this.r.render(cenaSombra, this.cam); this.r.setRenderTarget(null);
  }
}
