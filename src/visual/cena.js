// Junta tudo o que aparece na tela. Lê o estado da partida e desenha; nunca muda as regras.
import * as THREE from 'three';
import { U, atualizarLuzes } from './luz.js';
import { Lote, material } from './lote.js';
import { Brilhos, F } from './brilhos.js';
import { Letras } from './letras.js';
import { Cenario } from './cenario.js';
import { Efeitos } from './efeitos.js';
import { prilili, asas, fadinha } from './modelos/prilili.js';
import { MODELOS_INIMIGOS } from './modelos/inimigos.js';
import { MODELOS_CHEFES } from './modelos/chefes.js';
import { MODELOS_OBJETOS as O } from './modelos/objetos.js';
import { INIMIGOS } from '../conteudo/inimigos/index.js';
import { B } from '../regras/balas.js';
import { MAX_INI } from '../regras/memoria.js';
import { num } from '../telas/formato.js';
import { peca, COR_RARIDADE } from './modelos/itens.js';
import { MODELOS_MIMOS } from './modelos/mimos.js';
import { MIMOS } from '../conteudo/mimos.js';
import { MODELOS_MUTACOES, TINTA, CABECA } from './modelos/mutacoes.js';
import { ITENS, ESPACOS } from '../conteudo/itens/index.js';
import { MUTACOES } from '../conteudo/mutacoes.js';
import { MAX_FADAS } from '../conteudo/fadas.js';
import { COR_NIVEL, ENFEITES, enfeite } from './modelos/fadas.js';

const NOME_PORTAL = { sold: 'FADAS', dano: 'DANO', cad: 'CADÊNCIA', cura: 'VIDA' };
// aparência das balas: comprimento, largura, cor
const BALA = {
  [B.bala]: [1.5, 0.3, 1, 0.62, 0.2], [B.chumbo]: [1.0, 0.38, 1, 0.42, 0.16], [B.drone]: [0.9, 0.6, 0.5, 1, 0.25], [B.soldado]: [1.1, 0.26, 0.35, 0.85, 1], [B.osso]: [0.9, 0.5, 1, 0.9, 0.7],
};

// ponto de cada peça no corpo da Prilili, para o brilho das raras
const PONTO = { cabeca: [[0, 2.15, 0]], corpo: [[0, 0.95, -0.45]], asas: [[-0.95, 1.5, -0.35], [0.95, 1.5, -0.35]], mao: [[0.3, 1.15, 0.8]] };
const RGB = COR_RARIDADE.map((c) => new THREE.Color(c).toArray());

const RGB_MIMO = Object.fromEntries(Object.entries(MIMOS).map(([k, m]) => [k, new THREE.Color(m.cor).toArray()]));
const RGB_NIVEL = COR_NIVEL.map((c) => new THREE.Color(c).toArray());

export class Cena {
  constructor(canvas, fonte) {
    this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', stencil: false });
    this.cena = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(50, 1, 0.5, 130);
    const c = this.cena, m = material(), mq = material({ quica: true });
    this.cenario = new Cenario(c);
    const L = (this.L = {});
    L.sombra = new Brilhos(c, 1700, true, 1); L.chao = new Brilhos(c, 400, false, 2); L.brilhos = new Brilhos(c, 5200, false, 6);
    L.heroi = new Lote(c, prilili(), mq, 1); L.asas = new Lote(c, asas(), material({ alfa: 0.55 }), 1, 4);
    L.fadinha = new Lote(c, fadinha(), mq, MAX_FADAS); L.asinhas = new Lote(c, asas(), material({ alfa: 0.4 }), MAX_FADAS, 4);
    L.enfeites = ENFEITES.map((_, i) => new Lote(c, enfeite(i), mq, MAX_FADAS));
    L.inimigos = INIMIGOS.map((d) => new Lote(c, MODELOS_INIMIGOS[d.id](), mq, MAX_INI));
    L.mut = MUTACOES.map((d) => new Lote(c, MODELOS_MUTACOES[d.id](), mq, 700));
    L.mimos = Object.fromEntries(Object.keys(MIMOS).map((k) => [k, new Lote(c, MODELOS_MIMOS[k](), mq, 4)]));
    L.chefes = {}; for (const k in MODELOS_CHEFES) L.chefes[k] = new Lote(c, MODELOS_CHEFES[k](), m, 1);
    L.arco = new Lote(c, O.arco(), m, 12); L.painel = new Lote(c, O.painel(), material({ alfa: 0.4 }), 12, 5);
    for (const k of ['bau', 'barricada', 'barril', 'idolo']) L[k] = new Lote(c, O[k](), m, 16);
    L.moeda = new Lote(c, O.moeda(), m, 300); L.foguete = new Lote(c, O.foguete(), m, 160); L.bumerangue = new Lote(c, O.bumerangue(), m, 160);
    L.serra = new Lote(c, O.serra(), m, 24); L.caco = new Lote(c, O.caco(), m, 500);
    L.letras = new Letras(c, 1400, fonte);
    this.fx = new Efeitos();
    this.lotes = [L.sombra, L.chao, L.brilhos, L.heroi, L.asas, L.fadinha, L.asinhas, ...L.enfeites, ...L.inimigos, ...L.mut, ...Object.values(L.mimos), ...Object.values(L.chefes), L.arco, L.painel, L.bau, L.barricada, L.barril, L.idolo, L.moeda, L.foguete, L.bumerangue, L.serra, L.caco, L.letras];
    this.mPeca = material({ quica: true, dois: true }); this.pecas = {}; this.roupa = []; this.vestir({ itens: {}, equip: {} });
    this.t = 0; this.rol = 0; this.menu = 1; this.fadaX = new Float32Array(MAX_FADAS);
    this.pos = new THREE.Vector3(); this.olha = new THREE.Vector3();
    this.escala = 1; this.lento = 0; this.quadros = 0; this.somaDt = 0;
    this.ajustar(); addEventListener('resize', () => this.ajustar());
  }

  // Troca a roupa da Prilili. As peças só viram malha na primeira vez que aparecem.
  vestir(save) {
    this.roupa = Object.keys(ESPACOS).map((espaco) => {
      const id = save.equip[espaco], rar = id ? save.itens[id] : 0, k = id ? id + rar : espaco;
      if (!(k in this.pecas)) { const g = peca(espaco, id && ITENS[id].conjunto.id, rar); this.pecas[k] = g && new Lote(this.cena, g, this.mPeca, 1); if (g) this.lotes.push(this.pecas[k]); }
      return { espaco, lote: this.pecas[k], rar, tem: !!id };
    });
    this.asaPropria = !this.roupa.some((r) => r.espaco === 'asas' && r.tem);
  }

  ajustar() {
    const w = innerWidth || 1, h = innerHeight || 1;
    this.r.setPixelRatio(Math.min(devicePixelRatio || 1, 2) * this.escala); this.r.setSize(w, h, false);
    this.cam.aspect = w / h;
  }

  // Aparelho sofrendo? Baixa a resolução aos poucos. Sobrou folga? Sobe de novo.
  regular(dt) {
    this.somaDt += dt; if (++this.quadros < 45) return;
    const ms = this.somaDt / this.quadros * 1000; this.quadros = 0; this.somaDt = 0; this.fps = 1000 / ms;
    const nova = ms > 21 ? Math.max(0.45, this.escala - 0.12) : ms < 17.4 && this.escala < 1 ? Math.min(1, this.escala + 0.04) : this.escala;
    if (nova !== this.escala && ++this.lento > 1) { this.escala = nova; this.lento = 0; this.ajustar(); } else if (nova === this.escala) this.lento = 0;
  }

  camera(dt, s, menu) {
    this.menu += ((menu ? 1 : 0) - this.menu) * Math.min(1, dt * 4.5);
    const a = this.cam.aspect, k = this.menu, e = Math.min(1, Math.max(0, (a - 0.6) / 0.8)); // 0 = celular em pé, 1 = tela deitada
    const mix = (x, y, t) => x + (y - x) * t;
    // jogo
    const y = mix(12.2, 9.2, e), z = mix(8.4, 9.2, e), alvoZ = mix(-9.2, -6.6, e), hx = s ? s.x : 0;
    const dist = (y * y + z * (z - alvoZ)) / Math.hypot(y, z - alvoZ);
    const fovJ = Math.min(86, Math.max(48, 2 * Math.atan(5.3 / dist / a) * 57.3));
    // menu: de frente para a Prilili
    const mx = e > 0.5 ? -1.5 : 0, fovM = mix(50, 40, e);
    this.pos.set(mix(hx * 0.22, mx, k), mix(y, 2.3, k), mix(z, mix(8.6, 6.2, e), k)); this.olha.set(mix(hx * 0.12, mx, k), mix(0, mix(0.95, 1.55, e), k), mix(alvoZ, 0, k));
    const T = this.fx.treme * this.fx.treme * 0.55, t = this.t * 38;
    this.pos.x += Math.sin(t * 1.1) * T; this.pos.y += Math.sin(t * 1.37 + 2) * T;
    this.cam.position.copy(this.pos); this.cam.fov = mix(fovJ, fovM, k); this.cam.lookAt(this.olha);
    this.cam.rotateZ(Math.sin(t * 0.9) * T * 0.02); this.cam.updateProjectionMatrix();
  }

  desenhar(dt, s, menu) {
    this.t += dt; U.uTempo.value = this.t;
    const L = this.L, t = this.t, fx = this.fx, X = s ? s.x : 0;
    const antes = this.rol; this.rol = s ? s.dist : this.rol + dt * 0.8;
    const rola = Math.max(0, Math.min(1, this.rol - antes));
    this.camera(dt, s, menu); atualizarLuzes(dt);
    this.cenario.desenhar(this.rol, t, L.brilhos);
    fx.hx = X; fx.vivos = s ? s.n : 0;
    U.uHeroi.value.set(X, 0, 0);

    const vira = Math.PI * (1 - this.menu), inclina = s ? s.vx * 0.045 : Math.sin(t * 0.8) * 0.18, morto = s && s.modo === 'fim';
    if (!morto) this.grupo(L, t, s, X, vira + inclina, dt);
    if (s) { this.monstros(L, s); this.balas(L, s, t); this.objetos(L, s, t); this.avisos(L, s); }
    fx.desenhar(dt, s ? rola : 0, L);
    for (const l of this.lotes) l.envia();
    this.r.render(this.cena, this.cam);
  }

  grupo(L, t, s, X, rot, dt) {
    const fase = t * 9, fl = s && s.furiaVisual, bate = 1 + this.fx.recuo * 0.05;
    const y = 0.12 + Math.sin(t * 3) * 0.06;
    L.heroi.poe(X, y, this.fx.recuo * 0.12, 1.18, rot, fase, 0, 0, 1, fl ? 0.7 : 1, fl ? 0.7 : 1, bate);
    if (this.asaPropria) L.asas.poe(X, y, 0, 1.18, rot, fase * 1.6);
    const sr = Math.sin(rot), cr = Math.cos(rot);
    for (const { espaco, lote, rar, tem } of this.roupa) {
      if (lote) lote.poe(X, y, espaco === 'asas' ? 0 : this.fx.recuo * 0.12, 1.18, rot, espaco === 'asas' ? fase * 1.6 : fase, 0, 0, 1, 1, 1, espaco === 'asas' ? 1 : bate);
      if (!tem || rar < 3) continue; // épico e lendário soltam luz
      const c = RGB[rar], f = (rar - 2) * (espaco === 'corpo' ? 0.045 : 0.075) * (0.85 + Math.sin(t * 5 + espaco.length) * 0.15);
      for (const [px, py, pz] of PONTO[espaco]) {
        const x = X + (px * cr + pz * sr) * 1.18, z = (pz * cr - px * sr) * 1.18; L.brilhos.poe(F.bola, x, y + py * 1.18, z, 1.5, 0, 1, f, c[0], c[1], c[2]);
        if (rar > 3 && Math.random() < dt * 7) this.fx.faiscas(x, y + py * 1.18, z, COR_RARIDADE[rar], 1, 1.1, 0.24, 0.8);
      }
    }
    L.sombra.poe(F.risco, X, 0.03, 0, 1.7, 0, 1, 0.75, 0, 0, 0);
    if (s && s.ultAtivo > 0) L.chao.poe(F.anel, X, 0.06, 0, 3 + Math.sin(t * 20) * 0.3, 0, 1, 1, 1, 0.35, 0.5);
    // fadinhas: a cada fusão mudam de cor, crescem um pouco e ganham enfeites
    const q = s ? s.soldados : 4, nv = s ? s.fadaNivel : 0, cn = RGB_NIVEL[nv % RGB_NIVEL.length], cresce = 1 + Math.min(0.4, nv * 0.03) + this.fx.fundiu * 0.35;
    for (let i = 0; i < q; i++) {
      let x, z, r = rot, e = 0.7;
      if (s) { const a = i * 2.4 + 0.6, R = 1.2 + Math.sqrt(i) * 0.42; x = X + Math.cos(a) * R; z = 0.55 + Math.sin(a) * R * 0.62; e *= cresce; }
      else { x = [-1.5, 1.45, -2.5, 2.5][i]; z = [-0.6, -0.8, -1.9, -2.2][i]; r = -x * 0.25; e = 0.78; }
      if (Math.abs(this.fadaX[i] - x) > 6) this.fadaX[i] = x;
      this.fadaX[i] += (x - this.fadaX[i]) * Math.min(1, dt * (13 - i * 0.4));
      const fx = Math.max(-5.3, Math.min(5.3, this.fadaX[i])), v = i % 3, yy = 0.16 + Math.sin(t * 4 + i) * 0.08;
      L.fadinha.poe(fx, yy, z, e, r, fase + i * 1.7, 0, 0, [1, 0.86, 1][v] * (0.6 + cn[0] * 0.4), [1, 1, 0.88][v] * (0.6 + cn[1] * 0.4), [1, 1.12, 0.95][v] * (0.6 + cn[2] * 0.4));
      L.asinhas.poe(fx, yy, z, e, r, fase * 1.6 + i, 0, 0, cn[0], cn[1], cn[2]);
      ENFEITES.forEach((d, k) => { if (nv >= d.desde) L.enfeites[k].poe(fx, yy, z, e, r, k === 2 ? fase * 1.6 + i : fase + i * 1.7, 0, 0, cn[0], cn[1], cn[2]); });
      if (nv > 4) L.brilhos.poe(F.bola, fx, yy + 0.75, z - 0.3, 1.5 * e, 0, 1, Math.min(0.16, nv * 0.012), cn[0], cn[1], cn[2]);
      L.sombra.poe(F.risco, fx, 0.03, z, 1.05, 0, 1, 0.6, 0, 0, 0);
    }
    if (s) for (const w of s.armas) {
      if (w.id === 'serras' && w.qtd) for (let p = 0; p < w.qtd * (w.evo ? 2 : 1); p++) { const fora = p >= w.qtd, a = (fora ? -s.girar : s.girar) + p / w.qtd * 6.283, R = w.raio * (fora ? 1.9 : 1); L.serra.poe(X + Math.cos(a) * R, 0.75, Math.sin(a) * R, w.r * 1.9, 0, t * 18); L.sombra.poe(F.risco, X + Math.cos(a) * R, 0.03, Math.sin(a) * R, w.r * 2.4, 0, 1, 0.4, 0, 0, 0); }
      if (w.id === 'laser' && w.ativo > 0) { const k = Math.min(1, w.ativo * 6) * (0.9 + Math.sin(t * 60) * 0.1); L.brilhos.poe(F.risco, X, 1.1, -30, 66, 0, w.larg * 5 / 66 * k, 1.5, 1, 0.25, 0.7); L.brilhos.poe(F.risco, X, 1.15, -30, 64, 0, w.larg * 1.9 / 64 * k, 2, 1, 0.8, 0.95); L.brilhos.poe(F.bola, X, 1.2, -1.2, 1.5 * k, 0, 1, 0.7, 1, 0.4, 0.8); }
      if (w.id === 'drone') for (let p = 0; p < 2; p++) L.brilhos.poe(F.bola, X + Math.cos(t * 2.5 + p * 3.14) * 1.5, 2 + Math.sin(t * 4 + p) * 0.25, Math.sin(t * 2.5 + p * 3.14) * 0.9, 0.85, 0, 1, 1, 0.6, 1, 0.3);
    }
    if (s && s.reliquias.escudo && s.escudoCd <= 0) L.brilhos.poe(F.anel, X, 0.9, 0, 2.5, 0, 1, 0.45, 0.6, 0.8, 1);
  }

  monstros(L, s) {
    for (let i = 0; i < s.n; i++) {
      if (s.ehp[i] <= 0) continue;
      const k = s.etipo[i], el = s.eelite[i], e = s.eesc[i], z = s.ez[i], x = s.ex[i], mut = s.emut[i], fase = s.efase[i] * 1.4, alt = 1 - s.eflash[i] * 0.09;
      let r = el ? 1.5 : 1, g = el ? 0.95 : 1, b = el ? 0.6 : 1;
      if (mut) for (let q = 0, [cy, cz, cr] = CABECA[INIMIGOS[k].id]; mut >> q; q++) {
        if (!(mut >> q & 1)) continue;
        const d = MUTACOES[q], c = TINTA[d.id]; r *= c[0]; g *= c[1]; b *= c[2];
        if (d.casca && !s.ecasca[i]) continue; // a casca já quebrou
        L.mut[q].poe(x, cy * e, z + cz * e, cr * e, 0, fase, s.eflash[i], 0, 1, 1, 1, alt);
        if (d.id === 'turbo') L.brilhos.poe(F.risco, x, 0.5 * e, z - 1.1, 2.6, 0, 0.3, 0.5, 1, 0.8, 0.15);
      }
      L.inimigos[k].poe(x, 0, z, e, 0, fase, s.eflash[i] * (el ? 0.3 : 1), s.elento[i] > 0 ? 1 : 0, r, g, b, alt);
      if (z > -46) L.sombra.poe(F.risco, x, 0.025, z, s.er[i] * 3.1, 0, 1, 0.6, 0, 0, 0);
      if (el) { L.chao.poe(F.anel, x, 0.06, z, 3.6, 0, 1, 0.8, 1, 0.7, 0.15); if (s.ehp[i] < s.emax[i]) { const v = s.ehp[i] / s.emax[i]; L.letras.poe(num(s.ehp[i]), x, 4.3, z, 1.1, 1, 0.35 + v * 0.5, 0.3); } }
    }
    const b = s.chefe;
    if (b) {
      const ent = b.entrando ? 1 : 0, y = b.d.id === 'caveirao' ? 0.3 + Math.sin(b.anim * 1.7) * 0.35 : 0;
      L.chefes[b.d.id].poe(b.x, y, b.z, 1.08 + (b.furia ? Math.sin(b.anim * 14) * 0.012 : 0), b.x * -0.05, b.anim * (b.furia ? 4.6 : 3) * (1 + ent), b.flash * 0.2, 0, b.furia ? 1.25 : 1, b.furia ? 0.8 : 1, b.furia ? 0.8 : 1);
      L.sombra.poe(F.risco, b.x, 0.03, b.z, b.r * 4.6, 0, 1.15, 0.85, 0, 0, 0);
    }
  }

  balas(L, s, t) {
    for (let i = 0; i < s.bn; i++) {
      const k = s.bk[i], x = s.bx[i], z = s.bz[i];
      const evo = s.armas[s.bw[i]]?.evo; // bala de arma evoluída sai maior e mais clara
      if (k === B.foguete) { L.foguete.poe(x, 0.9, z, evo ? 1.8 : 1.1, Math.atan2(s.bvx[i], s.bvz[i])); L.brilhos.poe(F.bola, x, 0.9, z + 0.6, 1.25, 0, 1, 0.9, 1, 0.5, 0.15); continue; }
      if (k === B.bumerangue) { L.bumerangue.poe(x, 0.8, z, Math.min(2.4, s.br[i] * 1.5), 0, t * 16); L.brilhos.poe(F.bola, x, 0.8, z, s.br[i] * 2.4, 0, 1, 0.35, 1, 0.65, 0.2); continue; }
      const c = BALA[k], f = 1 + Math.min(1, s.bp[i] * 0.12);
      if (k === B.soldado && s.fadaNivel) { const n = RGB_NIVEL[s.fadaNivel % RGB_NIVEL.length], g = 1 + Math.min(0.9, s.fadaNivel * 0.06); L.brilhos.poe(F.risco, x, 0.95, z, c[0] * f * g, 0, c[1] / c[0] * 1.5, 1.35, n[0] * 0.9, n[1] * 0.9, n[2] * 0.9); continue; }
      L.brilhos.poe(F.risco, x, 0.95, z, c[0] * f * (evo ? 1.5 : 1), Math.atan2(s.bvx[i], s.bvz[i]), c[1] / c[0] * 1.5, 1.35, evo ? c[2] * 0.6 + 0.4 : c[2], evo ? c[3] * 0.5 + 0.12 : c[3], evo ? c[4] * 0.5 + 0.5 : c[4]);
    }
    for (let i = 0; i < s.tn; i++) { // magia inimiga: sempre rosa-choque, para nunca confundir com a sua
      const x = s.tx[i], z = s.tz[i], p = 1 + Math.sin(t * 18 + i) * 0.12;
      L.brilhos.poe(F.bola, x, 0.9, z, 1.55 * p, 0, 1, 0.85, 1, 0.1, 0.4); L.brilhos.poe(F.bola, x, 0.9, z, 0.75 * p, 0, 1, 1.3, 1, 0.75, 0.85);
      L.chao.poe(F.risco, x, 0.05, z, 1.4, 0, 1, 0.4, 1, 0.1, 0.35);
    }
  }

  objetos(L, s, t) {
    for (const p of s.objetos) {
      const f = p.flash * 0.6, z = p.z, longe = 1 + Math.max(0, -z) * 0.02;
      if (p.t === 'portal') {
        const bom = p.v > 0, cura = p.g === 'cura', [r, g, b] = !bom ? [1, 0.1, 0.18] : cura ? [0.25, 1, 0.4] : [0.12, 0.6, 1];
        L.arco.poe(p.x, 0, z, 1, 0, 0, 0, 0, 0.7 + r * 0.4, 0.7 + g * 0.4, 0.7 + b * 0.4); L.painel.poe(p.x, 0, z, 1, 0, 0, f, 0, r, g, b, 1 + Math.sin(t * 5 + p.x) * 0.02);
        L.chao.poe(F.risco, p.x, 0.05, z + 0.8, 5, 0, 1, 0.55, r, g, b);
        const pct = p.g === 'dano' || p.g === 'cad' ? '%' : '';
        const txt = (bom ? '+' : '-') + num(Math.abs(p.v)) + pct; // número grande encolhe para caber no portal
        L.letras.poe(txt, p.x, 1.95, z, (1.55 + p.flash * 0.25) * Math.min(1, 5.5 / txt.length) * longe, 1, 1, 1); L.letras.poe(NOME_PORTAL[p.g], p.x, 0.75, z, 0.72 * longe, 1, 1, 1);
        continue;
      }
      if (p.t === 'mimo') {
        const [r, g, b] = RGB_MIMO[p.g], pulo = Math.abs(Math.sin(t * 3.5)) * 0.35;
        L.mimos[p.g].poe(p.x, 0.25 + pulo, z, 1.25, p.g === 'frango' ? t * 1.5 : Math.sin(t * 2) * 0.6, t * 3); L.sombra.poe(F.risco, p.x, 0.03, z, 1.7, 0, 1, 0.6, 0, 0, 0);
        L.chao.poe(F.anel, p.x, 0.06, z, 2.5 + Math.sin(t * 5) * 0.2, 0, 1, 0.9, r, g, b); L.brilhos.poe(F.bola, p.x, 1, z, 3, 0, 1, 0.16, r, g, b);
        continue;
      }
      const [y, alt] = { bau: [2.4, 1.3], barricada: [2.2, 1.05], barril: [2, 0], idolo: [2.9, 0.95] }[p.t];
      L[p.t].poe(p.x, 0, z, p.t === 'bau' ? 1.12 : 1, p.t === 'idolo' ? Math.sin(t * 2) * 0.5 : 0, t * 3, f, 0, 1, 1, 1, 1 - p.flash * 0.07);
      L.sombra.poe(F.risco, p.x, 0.03, z, p.w * 3.2, 0, 1, 0.6, 0, 0, 0);
      if (p.t === 'bau') L.chao.poe(F.anel, p.x, 0.06, z, 3.6 + Math.sin(t * 5) * 0.25, 0, 1, 0.75, 1, 0.75, 0.15);
      if (alt) L.letras.poe(num(p.hp), p.x, y, z, (alt + p.flash * 0.2) * longe, 1, p.t === 'barricada' ? 1 : 0.85, p.t === 'barricada' ? 1 : 0.3);
      if (p.t === 'idolo') L.letras.poe('×2', p.x, 3.7, z, 1.1 * longe, 1, 0.85, 0.3);
    }
  }

  avisos(L, s) { // onde o chefão vai bater: enche de cor até a hora do golpe
    for (const p of s.perigos) {
      const k = 1 - p.t / p.T, x = p.x, w = p.w * 2, comp = 26;
      L.chao.poe(F.faixa, x, 0.07, -comp / 2 + 3, comp, 0, w / comp, 0.4 + k * 0.75, 1, 0.16, 0.12);
      L.chao.poe(F.faixa, x, 0.08, -comp / 2 + 3, comp, 0, w / comp * k, 0.5, 1, 0.45, 0.15);
      if (k > 0.8) L.brilhos.poe(F.risco, x, 3.2, -1, 5, 0, p.w * 0.6, (k - 0.8) * 5, 1, 0.5, 0.3);
    }
  }
}
