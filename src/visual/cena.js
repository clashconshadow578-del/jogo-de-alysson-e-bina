// Junta tudo o que aparece na tela. Lê o estado da partida e desenha; nunca muda as regras.
import * as THREE from 'three';
import { U, atualizarLuzes } from './luz.js';
import { Lote, material, POSE, PASSO, MONTA } from './lote.js';
import { Sombras } from './sombras.js';
import { Lente } from './lente.js';
import { Brilhos, F } from './brilhos.js';
import { Letras } from './letras.js';
import { Cenario } from './cenario.js';
import { Efeitos } from './efeitos.js';
import { modeloHeroina, modeloAsas, enfeite } from './modelos/heroinas.js';
import { HEROINAS } from '../conteudo/heroinas.js';
import { MODELOS_MONTARIA, SELA, cabecaBoitata, anelBoitata } from './modelos/montarias.js';
import { AURA_MONTARIA, alturaMontaria, peleMontaria } from './montarias.js';
import { lerTalentos, auraTalentos, manada } from './talentos.js';
import { MODELOS_INIMIGOS } from './modelos/inimigos.js';
import { Chefao } from './chefao.js';
import { desenharCapanga } from './capanga.js';
import { TK } from '../regras/tiros.js';
import { MODELOS_OBJETOS as O, modeloEscuro } from './modelos/objetos.js';
import { INIMIGOS } from '../conteudo/inimigos/index.js';
import { MAX_INI } from '../regras/memoria.js';
import { RITMO } from '../conteudo/ritmo.js';
import { num } from '../telas/formato.js';
import { peca, COR_RARIDADE } from './modelos/itens.js';
import { MODELOS_MIMOS } from './modelos/mimos.js';
import { MIMOS } from '../conteudo/mimos.js';
import { MODELOS_MUTACOES, TINTA, CABECA } from './modelos/mutacoes.js';
import { ITENS, ESPACOS, conjuntoCompleto } from '../conteudo/itens/index.js';
import { MUTACOES } from '../conteudo/mutacoes.js';
import { PISTA } from '../conteudo/fases.js';
import { RUNAS } from '../conteudo/runas/index.js';
import { faixaDe, centroDa } from '../regras/runas.js';
import { mataria } from '../regras/trombada.js';
import { Arsenal, ARCO, COR_RUNA } from './arsenal.js';
import { desenharAura, desenharConjunto, encantoDe } from './auras.js';
import { RELIQUIA } from './magias.js';
import { MODELOS_TAREFAS } from './modelos/tarefas.js';
import { desenharTarefa } from './tarefas.js';
import { desenharMarcha } from './marcha.js';
import { desenharPortal } from './portais.js';

const PERTO = -15; // a vida só aparece em cima de quem já está chegando
const NUMEROS = 60; // até quantos monstros mostram a vida em cima da cabeça; com mais gente, alterna
const rgb = (h) => new THREE.Color(h).toArray();
const RGB_MIMO = Object.fromEntries(Object.entries(MIMOS).map(([k, m]) => [k, new THREE.Color(m.cor).toArray()]));
// tiro inimigo: figura, tamanho, giro (0 = aponta para onde vai), cor. A ordem é a de TK em regras/tiros.js
const TIRO = [[F.bola, 0.75, 0, 1, 0.75, 0.85], [F.redemoinho, 0.95, 9, 1, 0.95, 0.75], [F.flor, 0.8, 3, 0.75, 1, 0.35], [F.coracao, 0.85, 0, 1, 0.75, 0.85], [F.cristal, 0.85, 0, 1, 0.9, 0.35], [F.raio, 0.95, 0, 0.6, 1, 0.5], [F.runa, 0.85, 7, 1, 0.85, 0.6], [F.floco, 0.95, 4, 0.85, 0.97, 1], [F.caveira, 1.1, 5, 0.9, 0.97, 1]];
const RGB_RUNA = Object.fromEntries(Object.entries(COR_RUNA).map(([k, c]) => [k, [rgb(c[0]), rgb(c[1])]]));
const RGB_MUT = MUTACOES.map((m) => rgb(m.cor));
const COR_REL = Object.fromEntries(Object.entries(RELIQUIA).map(([k, [f, c]]) => [k, [F[f], ...rgb(c)]]));

const { sin } = Math, ALTO = INIMIGOS.map(() => 2); // altura do número em cima de cada tipo: medida no modelo quando a cena nasce

export class Cena {
  constructor(canvas, fonte) {
    this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', stencil: false });
    this.cena = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(50, 1, 0.5, 130);
    this.sombras = new Sombras(this.r); this.lente = new Lente(this.r); this.nivelLuz = 2; // 2 = tudo, 1 = leve, 0 = sem sombra nem lente
    const c = this.cena, m = material({ aspero: 0.42, espelho: 0.2 }), mq = material({ quica: true }), mqAnda = material({ quica: true, anda: true }), bicho = (g, max) => new Lote(c, g, g.userData.anda ? mqAnda : mq, max); // quem tem joelho caminha com o corpo todo
    this.cenario = new Cenario(c); this.cenario.lente = true;
    const L = (this.L = {});
    L.sombra = new Brilhos(c, 1700, true, 1); L.chao = new Brilhos(c, 400, false, 2); L.brilhos = new Brilhos(c, 5200, false, 6);
    const perto = INIMIGOS.map((d) => MODELOS_INIMIGOS[d.id](0.8)); L.inimigos = perto.map((g) => bicho(g, MAX_INI));
    L.longe = INIMIGOS.map((d) => bicho(MODELOS_INIMIGOS[d.id](0.35), MAX_INI)); // o mesmo monstro com menos triângulos, para quem ainda está lá no fundo
    L.inimigos.forEach((l, k) => { l.g.computeBoundingBox(); ALTO[k] = l.g.boundingBox.max.y + 0.28; });
    L.gas = {}; INIMIGOS.forEach((d, k) => { if (d.passa) L.gas[k] = new Lote(c, perto[k], material({ alfa: 0.22, quica: true, anda: perto[k].userData.anda }), 400, 4); }); // versão transparente
    L.mut = MUTACOES.map((d) => new Lote(c, MODELOS_MUTACOES[d.id](), mq, 700));
    L.mimos = Object.fromEntries(Object.keys(MIMOS).map((k) => [k, new Lote(c, MODELOS_MIMOS[k](), mq, 4)]));
    L.arco = new Lote(c, O.arco(), m, 16); L.painel = new Lote(c, O.painel(), material({ alfa: 0.4 }), 16, 5);
    L.pino = new Lote(c, O.pino(), m, 80).semSombra(); for (const k of ['bau', 'barricada', 'barril', 'idolo']) L[k] = new Lote(c, O[k](), m, 16);
    for (const k in MODELOS_TAREFAS) L[k] = new Lote(c, MODELOS_TAREFAS[k](), mq, 24);
    L.moeda = new Lote(c, O.moeda(), m, 300).semSombra(); L.escuro = new Lote(c, modeloEscuro(), m, 8); L.peixinho = new Lote(c, MODELOS_INIMIGOS.peixe(), m, 80);
    L.serra = new Lote(c, O.serra(), m, 24); L.caco = new Lote(c, O.caco(), m, 500).semSombra();
    L.letras = new Letras(c, 1400, fonte);
    this.fx = new Efeitos();
    this.lotes = [L.sombra, L.chao, L.brilhos, ...L.inimigos, ...L.longe, ...Object.values(L.gas), ...L.mut, ...Object.values(L.mimos), L.arco, L.painel, L.pino, L.bau, L.barricada, L.barril, L.idolo, ...Object.keys(MODELOS_TAREFAS).map((k) => L[k]), L.moeda, L.escuro, L.peixinho, L.serra, L.caco, L.letras];
    this.arsenal = new Arsenal(c, this.lotes); this.chefao = new Chefao(c, this.lotes); this.luta = 0; this.chefao.pronto = () => this.r.compileAsync?.(this.cena, this.cam).catch(() => {});
    this.fx.boca = this.arsenal.boca; this.mPeca = material({ quica: true, dois: true, heroi: true }); this.mAsa = material({ alfa: 0.55, heroi: true }); this.passo = 0; this.corre = 0; this.tomba = 0; this.po = []; this.pecas = {}; this.roupa = []; this.vestir({ itens: {}, equip: {} });
    this.t = 0; this.rol = 0; this.menu = 1; this.leu = [];
    this.pos = new THREE.Vector3(); this.olha = new THREE.Vector3();
    this.escala = 1; this.lento = 0; this.sofre = 0; this.quadros = 0; this.somaDt = 0;
    this.ajustar(); addEventListener('resize', () => this.ajustar()); this.aquecer();
  }

  // Prepara todos os desenhos da placa de vídeo no começo, para o jogo não engasgar quando aparecer um mapa ou um item novo.
  aquecer() {
    const enc = encantoDe('osso_cabeca', 4), g = O.caco(), extra = [material({ encanto: enc }), material({ quica: true, dois: true, heroi: true, encanto: enc }), material({ dois: true, encanto: enc })].map((m) => { const o = new THREE.Mesh(g, m); o.visible = false; this.cena.add(o); return o; });
    this.r.compileAsync?.(this.cena, this.cam).catch(() => {}).then(() => extra.forEach((o) => this.cena.remove(o)));
  }

  // Troca a personagem, a arma e a roupa. As malhas só nascem na primeira vez que aparecem.
  malha(k, faz) { if (!(k in this.pecas)) { const l = (this.pecas[k] = faz()); if (l) this.lotes.push(l); } return this.pecas[k]; }
  vestir(save) {
    const c = this.cena, quem = save.heroina || 'prilili', { equip } = save, segura = !!equip.mao, vestida = !equip.corpo; this.quem = quem; this.arma = save.arma || 'pistolinha';
    this.heroi = this.malha(`quem ${quem} ${segura} ${vestida}`, () => new Lote(c, modeloHeroina(quem, segura, vestida), this.mPeca, 1));
    this.roupa = Object.keys(ESPACOS).map((espaco) => {
      const id = equip[espaco], rar = id ? save.itens[id] : 0;
      const lote = id ? this.malha(id + rar, () => { const enc = encantoDe(id, rar); return new Lote(c, peca(espaco, ITENS[id].conjunto.id, rar), enc ? material({ quica: true, dois: true, heroi: true, encanto: enc }) : this.mPeca, 1); })
        : espaco === 'cabeca' ? this.malha('enfeite ' + quem, () => new Lote(c, enfeite(quem), this.mPeca, 1)) : null; // sem item na cabeça, usa o enfeite dela
      return { espaco, id, lote, rar, tem: !!id };
    });
    this.conjunto = conjuntoCompleto(equip); const mo = save.montaria || null, pele = mo && (() => material({ quica: true, dois: true, encanto: peleMontaria(mo) }));
    this.monta = mo && { id: mo, sela: SELA[mo], ...(mo === 'boitata' ? { cabeca: this.malha('monta cabeca', () => new Lote(c, cabecaBoitata(), pele(), 1)), anel: this.malha('monta anel', () => new Lote(c, anelBoitata(), pele(), 16)), xs: new Array(14).fill(0) } : { lote: this.malha('monta ' + mo, () => new Lote(c, MODELOS_MONTARIA[mo](), pele(), 1)) }) };
    this.tal = lerTalentos(save); this.fantasmas = this.tal.coroa === 'domadora' ? ['caramelo', 'javali', 'onca', 'capivara'].map((id) => this.malha('manada ' + id, () => new Lote(c, MODELOS_MONTARIA[id](), material({ quica: true, dois: true, encanto: { forma: 1, forca: 0.85, tam: 2, vel: 2, a: '#5fff6a', b: '#fff08a' } }), 3))) : null;
    this.asas = equip.asas ? null : this.malha('asas ' + quem, () => new Lote(c, modeloAsas(quem), this.mAsa, 1, 4));
  }

  ajustar() {
    const w = innerWidth || 1, h = innerHeight || 1;
    this.r.setPixelRatio(Math.min(devicePixelRatio || 1, 2) * this.escala); this.r.setSize(w, h, false); this.lente.ajustar(this.r.domElement.width, this.r.domElement.height);
    this.cam.aspect = w / h;
  }

  // Aparelho sofrendo? Baixa a resolução aos poucos. Sobrou folga? Sobe de novo.
  regular(dt) {
    this.somaDt += dt; if (++this.quadros < 45) return;
    const ms = this.somaDt / this.quadros * 1000; this.quadros = 0; this.somaDt = 0; this.fps = 1000 / ms;
    const nova = ms > 21 ? Math.max(0.45, this.escala - 0.12) : ms < 17.4 && this.escala < 1 ? Math.min(1, this.escala + 0.04) : this.escala;
    if (ms > 21 && this.escala <= 0.7 && this.nivelLuz > 0 && ++this.sofre > 1) { this.sofre = 0; this.escala = 0.8; this.luz(this.nivelLuz - 1); return; } // não volta sozinho: ficar ligando e desligando incomoda mais
    if (nova !== this.escala && ++this.lento > 1) { this.escala = nova; this.lento = 0; this.ajustar(); } else if (nova === this.escala) this.lento = 0;
  }

  // Aparelho fraco: depois de baixar a resolução, a luz fica mais leve; se ainda assim sofrer, desliga
  luz(n) {
    if (n === this.nivelLuz) return; this.nivelLuz = n; this.sombras.nivel(n); this.lente.liga = n > 0; this.lente.amostras = n > 1 ? 4 : 0; this.lente.solta(); this.cenario.lente = n > 0; this.ajustar();
  }

  camera(dt, s, menu) {
    this.luta += ((s?.chefe ? 1 : 0) - this.luta) * Math.min(1, dt * 1.5); const lu = this.luta; // chefão gigante: a câmera recua e levanta o olhar
    this.menu += ((menu ? 1 : 0) - this.menu) * Math.min(1, dt * 4.5);
    const a = this.cam.aspect, k = this.menu, e = Math.min(1, Math.max(0, (a - 0.6) / 0.8)); // 0 = celular em pé, 1 = tela deitada
    const mix = (x, y, t) => x + (y - x) * t;
    // jogo
    const y = mix(mix(12.2, 9.2, e), mix(11, 6.8, e), lu), z = mix(mix(8.4, 9.2, e), mix(10.4, 10.6, e), lu), alvoZ = mix(mix(-9.2, -7.7, e), mix(-13.5, -14, e), lu), alvoY = mix(0, mix(0.6, 1.6, e), lu), hx = s ? s.x : 0;
    const dist = (y * y + z * (z - alvoZ)) / Math.hypot(y, z - alvoZ);
    const fovJ = Math.min(86, Math.max(mix(48, 54, lu), 2 * Math.atan(5.3 / dist / a) * 57.3));
    // menu: de frente para a Prilili
    const mx = e > 0.5 ? -2.05 : 0, fovM = mix(56, 40, e);
    const mo = this.monta ? 1 : 0; // montada ocupa mais: a câmera do menu recua e olha mais para baixo
    this.pos.set(mix(hx * 0.22, mx, k), mix(y, 2.3, k), mix(z, mix(8.6 + mo * 2.6, 6.2 + mo * 1.1, e), k)); this.olha.set(mix(hx * 0.12, mx, k), mix(alvoY, mix(0.8 - mo * 0.55, 1.55 - mo * 0.1, e), k), mix(alvoZ, 0, k));
    const T = this.fx.treme * this.fx.treme * 0.55, t = this.t * 38;
    this.pos.x += Math.sin(t * 1.1) * T; this.pos.y += Math.sin(t * 1.37 + 2) * T;
    const vento = s ? Math.min(9, (s.marcha - 1) * 5.5) : 0; // correndo mais, a lente abre: a pista estica
    this.cam.position.copy(this.pos); this.cam.fov = mix(Math.min(90, fovJ + vento), fovM, k); this.cam.lookAt(this.olha);
    this.cam.rotateZ(Math.sin(t * 0.9) * T * 0.02); this.cam.updateProjectionMatrix();
  }

  desenhar(dt, s, menu) {
    this.t += dt; this.dt = dt; U.uTempo.value = this.t;
    const L = this.L, t = this.t, fx = this.fx, X = s ? s.x : 0;
    const antes = this.rol; this.rol = s ? s.dist : this.rol + dt * 0.8;
    const rola = Math.max(0, Math.min(1, this.rol - antes));
    this.camera(dt, s, menu); atualizarLuzes(dt);
    this.cenario.desenhar(this.rol, t, L.brilhos, dt);
    fx.hx = X; fx.vivos = s ? s.n : 0;
    U.uHeroi.value.set(X, 0, 0);

    const vira = Math.PI * (1 - this.menu) - this.menu * 0.55, inclina = s ? s.vx * 0.045 : Math.sin(t * 0.8) * 0.18, morto = s && s.modo === 'fim';
    if (!morto) this.grupo(L, t, s, X, vira + inclina, dt);
    if (s) { if (!morto) { this.estados(L, s, t, X); this.arsenal.skills(L, s, t, X); } this.monstros(L, s); desenharCapanga(L, s, t); this.chefao.alvos(L, s, t); this.arsenal.feixes(L, s, t, X); this.balas(L, s, t); this.objetos(L, s, t); desenharTarefa(L, s, t); if (s.escolha) this.portao(L, s, t); this.avisos(L, s); }
    this.chefao.desenhar(L, s, t, dt, fx); fx.desenhar(dt, s ? rola : 0, L);
    for (const l of this.lotes) l.envia();
    this.sombras.desenhar(); this.lente.desenhar(this.cena, this.cam);
  }

  // A montaria, embaixo dela. Devolve quanto a Prilili sobe para ficar sentada
  montada(L, t, s, X, rot, dt, e) {
    const m = this.monta, sr = Math.sin(rot), cr = Math.cos(rot), [alto, tras] = m.sela, voo = alturaMontaria(s), pulo = Math.abs(Math.sin(this.passo)) * 0.09 * e, y = 0.02 + voo, X0 = X - sr * tras * e, Z0 = -cr * tras * e;
    if (m.lote) m.lote.poe(X0, y, Z0, e, rot, voo > 0 ? this.passo * 0.6 : this.passo);
    else { // Boitatá: cada anel segue o da frente, e o corpo todo serpenteia
      const n = m.xs.length, vira = (i) => Math.sin(i * 0.72 - t * 5.5) * 0.34 * Math.min(1, i / 3), v = Math.min(1, dt * 16); m.xs[0] = X; for (let i = 1; i < n; i++) m.xs[i] += (m.xs[i - 1] - m.xs[i]) * v;
      const p = (i, d, lado) => [(s ? m.xs[Math.max(0, i)] : X) + (cr * lado - sr * d) * e, (-sr * lado - cr * d) * e];
      for (let i = 0; i < n; i++) { const [x, z] = p(i, i * 0.36, vira(i)), g = i < 9 ? 1 : 1 - (i - 8) * 0.15; m.anel.poe(x, y + Math.max(0, 0.36 - i * 0.2) * e, z, e * g, rot + Math.cos(i * 0.72 - t * 5.5) * 0.5 * Math.min(1, i / 3), this.passo); if (i % 3 === 0) L.sombra.poe(F.risco, x, 0.03, z, 1.2 * g, 0, 1, 0.55, 0, 0, 0); }
      const [x, z] = p(0, -0.28, Math.sin(t * 2) * 0.05); m.cabeca.poe(x, y + 0.5 * e, z, e * 1.05, rot + Math.sin(t * 2) * 0.1, this.passo);
    }
    AURA_MONTARIA[m.id](L, t, X, y, s); if (voo > 0) L.sombra.poe(F.risco, X, 0.03, 0, 2.4, 0, 1, 0.5, 0, 0, 0);
    return alto * e + voo + pulo;
  }

  grupo(L, t, s, X, rot, dt) {
    // a passada: corre na partida, descansa no menu; andando de lado ela acelera o passo e tomba o corpo para onde vai
    const vx = s ? s.vx : 0, liga = Math.min(1, dt * 7), antes = this.passo; this.corre += ((s ? (s.escolha ? 0.55 : 1) : 0.12) - this.corre) * liga; this.tomba += (Math.max(-0.3, Math.min(0.3, vx * 0.032)) - this.tomba) * liga;
    this.passo += dt * (s ? (9.5 + Math.min(6, Math.abs(vx) * 0.7)) * Math.sqrt(s.marcha) : 2.6); PASSO.value = this.passo; MONTA.value = this.monta ? 1 : 0; POSE.value.set(this.tomba, s ? 0.1 + Math.min(1, this.fx.recuo) * -0.1 : 0, this.corre * (this.monta ? 0.3 : 1), 0);
    if (s && !this.monta && Math.floor(this.passo / Math.PI) !== Math.floor(antes / Math.PI)) { const l = Math.floor(this.passo / Math.PI) % 2 ? 1 : -1; this.po.push([X + l * 0.16, 0.1, 0]); if (this.po.length > 7) this.po.shift(); } // poeirinha onde o pé bate
    for (const p of this.po) { p[2] += dt; p[1] += dt * 4; const k = p[2] / 0.5; if (k < 1) L.sombra.poe(F.bola, p[0] + vx * -0.02 * k, 0.12 + k * 0.28, p[1], 0.35 + k * 0.75, 0, 1, 0.3 * (1 - k), 0.62, 0.55, 0.5); }
    const fase = this.passo, fl = s && s.furiaVisual, bate = 1 + this.fx.recuo * 0.05;
    const encolhe = this.monta && !s ? 0.92 : 1, porte = 1.18 * encolhe * (HEROINAS[this.quem].porte ?? 1) * (1 + (s ? s.A.corpo * 0.5 : 0)), y = (s ? 0.03 : 0.05) + (this.monta ? this.montada(L, t, s, X, rot, dt, 1.18 * (s ? 1.28 : encolhe)) : 0), recuo = Math.min(1, this.fx.recuo);
    this.heroi.poe(X, y, this.fx.recuo * 0.12, porte, rot, fase, 0, 0, 1, fl ? 0.7 : 1, fl ? 0.7 : 1, bate);
    this.asas?.poe(X, y, 0, porte, rot, fase * 1.6);
    const sr = Math.sin(rot), cr = Math.cos(rot);
    for (const { espaco, id, lote, rar, tem } of this.roupa) {
      if (lote) lote.poe(X, y, espaco === 'asas' ? 0 : this.fx.recuo * 0.12, porte, rot, espaco === 'asas' ? fase * 1.6 : fase, 0, 0, 1, 1, 1, espaco === 'asas' ? 1 : bate);
      if (tem) desenharAura(L, id, rar, t, X, y, 0, sr, cr);
    }
    if (s) desenharMarcha(L, s, t, X, y); auraTalentos(L, this.tal, t, s, X, y); if (s?.manada > 0 && this.fantasmas) manada(s, (k, x, z, e, f) => this.fantasmas[k].poe(x, 0.05, z, e, Math.PI, this.passo * 1.5 + f));
    if (this.conjunto) desenharConjunto(L, this.conjunto, t, X, 0);
    L.sombra.poe(F.risco, X, 0.03, 0, this.monta ? 2.3 : 1.7, 0, 1, 0.75, 0, 0, 0);
    if (s && s.ultAtivo > 0) L.chao.poe(F.anel, X, 0.06, 0, 3 + Math.sin(t * 20) * 0.3, 0, 1, 1, 1, 0.35, 0.5);
    if (!s) { // no menu, umas runas passeiam em volta dela
      this.arsenal.empunhar(L, this.arma, 0, this.arma === 'pistolinha' ? 1.2 : 1.05, t, X, y, rot, porte, 0);
      ['brasa', 'coquinho', 'cotovelo', 'raio', 'foco'].forEach((id, i) => { const a = t * 0.7 + i * 1.257, c = RGB_RUNA[id][0], X2 = Math.cos(a) * 2.1, Z2 = Math.sin(a) * 1.3 - 0.4, Y2 = 1.25 + Math.sin(t * 1.7 + i * 2) * 0.35; this.arsenal.peca(id, 0).poe(X2, Y2, Z2, 0.42, t + i, t * 3); L.brilhos.poe(F.halo, X2, Y2, Z2, 0.95, 0, 1, 0.3, c[0], c[1], c[2]); });
    }
    if (s) { this.arsenal.montada(L, s, t, X, y, rot, porte, recuo, dt); if (s.raiva > 0) for (let i = 0; i < s.raiva; i++) { L.brilhos.poe(F.anel, X, 0.5 + i * 0.35, 0, 2.2 + Math.sin(t * 14 + i) * 0.2, 0, 1, 0.55, 1, 0.12, 0.15); L.brilhos.poe(F.chama, X + (i % 2 ? 0.55 : -0.55), 2.5, -0.1, 0.55 + 0.1 * Math.sin(t * 11 + i), 0, 1, 0.8, 1, 0.2, 0.12); } if (s.reliquias.escudo && s.escudoCd <= 0) L.brilhos.poe(F.anel, X, 0.9, 0, 2.5, 0, 1, 0.45, 0.6, 0.8, 1); }
  }

  // Efeitos dos itens e relíquias que ficam ligados o tempo todo
  estados(L, s, t, X) {
    if (s.glace) { const R = s.glace * 2 * (1 + Math.sin(t * 2) * 0.02); L.chao.poe(F.poca, X, 0.035, 0, R, t * 0.12, 1, 0.75, 1, 0.62, 0.84); L.chao.poe(F.poca, X, 0.04, 0, R * 0.62, -t * 0.2, 1, 0.7, 1, 0.9, 0.96); }
    if (s.bolha) { const p = 1 + Math.sin(t * 3) * 0.04; L.brilhos.poe(F.bolha, X, 1.25, 0, 3.5 * p, Math.sin(t) * 0.2, 2 - p, 0.9, 0.6, 0.98, 1); }
    if (s.acucar > 0.4) { const k = s.acucar; for (let i = 0; i < 6; i++) { const c = ARCO[(i + Math.floor(t * 6)) % 7]; L.brilhos.poe(F.gota, X + Math.sin(i * 2.1) * 0.5, 0.7 + (i % 3) * 0.5, 0.9 + ((t * 5 + i * 0.4) % 1.2), 0.7 * k, 0, 0.35, k, c[0], c[1], c[2]); } }
    if (s.radar) for (let i = 0; i < s.n; i++) if (s.eid[i] === s.radar && s.ehp[i] > 0) { const e = s.eesc[i], z = s.ez[i], x = s.ex[i]; L.chao.poe(F.circulo, x, 0.09, z, 2.2 * e, t * 3, 1, 0.9, 1, 0.65, 0.15); L.brilhos.poe(F.anel, x, 1 * e, z, 1.9 * e, 0, 1, 0.9, 1, 0.3, 0.85); for (let k = 0; k < 4; k++) { const a = k * 1.571 + t * 2; L.brilhos.poe(F.gota, x + Math.sin(a) * 1.25 * e, 1 * e + Math.cos(a) * 1.25 * e, z, 0.4, -a, 0.8, 1, 1, 0.75, 0.2); } break; }
    const rel = Object.keys(s.reliquias); // cada relíquia acena com a figura dela, uma de cada vez
    if (rel.length) { const T = 1.6, p = (t / T) % 1, id = rel[Math.floor(t / T) % rel.length], [f, r, g, b] = COR_REL[id], a = Math.sin(p * Math.PI); L.brilhos.poe(f, X - 1.05, 1.5 + p * 1.1, 0.3, 0.55, Math.sin(t * 2) * 0.25, 1, a, r, g, b); L.brilhos.poe(F.bola, X - 1.05, 1.5 + p * 1.1, 0.3, 1.1, 0, 1, a * 0.3, r, g, b); }
    if (s.reliquias.fenix && !s.fenixUsada) L.brilhos.poe(F.chama, X, 2.95 + Math.sin(t * 5) * 0.05, -0.1, 0.5, 0, 1, 0.8, 1, 0.55, 0.15);
    if (s.reliquias.pimenta && s.vida < s.S.vida * 0.6) for (let i = 0; i < 3; i++) L.brilhos.poe(F.chama, X + (i - 1) * 0.35, 2.5 + Math.sin(t * 9 + i) * 0.08, -0.1, 0.6 * (1.4 - s.vida / s.S.vida), 0, 1, 0.9, 1, 0.25, 0.1);
  }

  monstros(L, s) {
    let vistos = 0; for (let i = 0; i < s.n; i++) if (s.ehp[i] > 0 && s.ez[i] > PERTO) vistos++;
    const troca = this.nivelLuz < 1 ? 9 : vistos > 45 ? -5 : -12, pula = Math.ceil(vistos / NUMEROS), brasa = s.runas.brasa, tt = this.t;
    for (let i = 0; i < s.n; i++) {
      if (s.ehp[i] <= 0) continue;
      const k = s.etipo[i], el = s.eelite[i], e = s.eesc[i], y = s.ey[i], z = s.ez[i], x = s.ex[i], mut = s.emut[i], fase = s.efase[i] * 1.4, alt = 1 - s.eflash[i] * 0.09;
      let r = el ? 1.5 : 1, g = el ? 0.95 : 1, b = el ? 0.6 : 1; if (s.efogo[i] > 0) { r *= 1.35; g *= 0.8; b *= 0.6; } if (s.epraga[i] > 0) { r *= 0.78; g *= 1.2; b *= 0.6; }
      if (mut) for (let q = 0, [cy, cz, cr] = CABECA[INIMIGOS[k].id]; mut >> q; q++) {
        if (!(mut >> q & 1)) continue;
        const d = MUTACOES[q], c = TINTA[d.id]; r *= c[0]; g *= c[1]; b *= c[2];
        if (d.casca && !s.ecasca[i]) continue; // a casca já quebrou
        L.mut[q].poe(x, y + cy * e, z + cz * e, cr * e, 0, fase, s.eflash[i], 0, 1, 1, 1, alt);
        this.efeito(L, d.id, x, y, z, e, i);
      }
      const d = INIMIGOS[k], gas = d.passa?.(s, i); if (d.id === 'gargula' && s.ecd[i] < 99) { r *= 0.55; g *= 0.55; b *= 0.6; } // dormindo: pedra escura
      (gas ? L.gas[k] : z < troca && !el ? L.longe[k] : L.inimigos[k]).poe(x, y, z, e, 0, fase, s.eflash[i] * (el ? 0.3 : 1), s.elento[i] > 0 ? 1 : 0, r, g, b, alt);
      this.marca(L, s, i, d.id, x, y, z, e);
      if (z > -46) L.sombra.poe(F.risco, x, 0.025, z, s.er[i] * 3.1, 0, 1, 0.6, 0, 0, 0);
      if (s.ecasca[i] && !mut) L.brilhos.poe(F.bolha, x, y + 0.75 * e, z, s.er[i] * 3.4, 0, 1, 0.55, 0.55, 0.95, 1);
      if (s.efogo[i] > 0) L.brilhos.poe(F.chama, x + sin(i * 9) * 0.2, 0.9 * e, z + 0.2, (0.6 + 0.12 * sin(tt * 13 + i)) * e * (brasa?.joia ? 1.4 : 1), 0, 1, 0.9, 1, 0.5, 0.12);
      if (s.epraga[i] > 0) for (let q = 0; q < 2; q++) { const p = (tt * 0.8 + q * 0.5 + i * 0.37) % 1; L.brilhos.poe(F.bola, x + sin(i * 5 + q * 3) * 0.35, 0.5 + p * 1.3 * e, z + 0.25, 0.34, 0, 1, 1 - p, 0.7, 1, 0.25); }
      if (s.evolta[i] > 0) { const q = this.t * 5; for (let k = 0; k < 4; k++) L.brilhos.poe(F.estrela, x + Math.cos(q + k * 1.57) * 0.8 * e * 0.6, y + ALTO[s.etipo[i]] * e, z + Math.sin(q + k * 1.57) * 0.5 * e, 0.55, q, 1, 1, 1, 0.9, 0.3); }
      if (el) L.chao.poe(F.anel, x, 0.06, z, 3.6, 0, 1, 0.8, 1, 0.7, 0.15);
      if (z > (el ? -RITMO.vista - 6 : PERTO) && (el || s.eid[i] % pula === 0)) { const gol = s.egolpe[i], fim = mataria(s, s.ehp[i] * gol); if (mut) this.selo(L, s, i, mut, x, y + ALTO[k] * e, z); L.letras.poe(num(Math.max(1, Math.ceil(s.ehp[i]))) + (gol > 1 ? ` ×${gol}` : ''), x, y + ALTO[k] * e, z, (el ? 0.9 : 0.5) * (1 + Math.max(0, -z) * 0.02) * (1 + s.eflash[i] * 0.2), 1, fim ? 0.16 : el ? 0.8 : 1, fim ? 0.16 : el ? 0.3 : 1); } // o número é a vida que sai de você se ele encostar. Vermelho = mais do que você aguenta
    }
  }

  // o que cada efeito mostra em volta do monstro (o que nasce na cabeça fica em modelos/mutacoes.js)
  efeito(L, id, x, y, z, e, i) {
    const t = this.t + i * 0.37, b = L.brilhos;
    if (id === 'turbo') { for (let q = 0; q < 3; q++) b.poe(F.risco, x + (q - 1) * 0.35, (0.4 + q * 0.35) * e, z - 1.3, 3, 0, 0.14, 0.7, 1, 0.8, 0.15); }
    else if (id === 'brabo') { L.chao.poe(F.risco, x, 0.05, z, 2.6 * e, 0, 1, 0.7 + 0.3 * sin(t * 9), 1, 0.08, 0.08); for (let q = 0; q < 2; q++) { const p = (t * 1.3 + q * 0.5) % 1; b.poe(F.bola, x + (q ? 0.4 : -0.4) * e, y + (1.5 + p) * e, z, 0.7 * (1 - p), 0, 1, 1 - p, 1, 0.2, 0.15); } }
    else if (id === 'dourado') { b.poe(F.halo, x, y + 0.8 * e, z, 2.6 * e, 0, 1, 0.35, 1, 0.75, 0.2); for (let q = 0; q < 3; q++) { const p = (t * 0.8 + q / 3) % 1; b.poe(F.brilho, x + sin(q * 2.4 + i) * 0.6 * e, y + p * 2 * e, z + 0.2, 0.5, 0, 1, sin(p * 3.14), 1, 0.9, 0.4); } }
    else if (id === 'berrante') { const p = (t * 0.7) % 1; L.chao.poe(F.anel, x, 0.06, z, 1 + p * 6.5, 0, 1, 1 - p, 1, 0.6, 0.2); }
    else if (id === 'regenera') { const p = (t * 0.9) % 1; b.poe(F.brilho, x, y + (0.4 + p * 1.6) * e, z + 0.3, 0.6, 0, 1, 1 - p, 0.5, 1, 0.4); }
  }
  // o nome do efeito aparece até dar tempo de ler umas vezes; depois disso, a cor e o enfeite na cabeça já dizem qual é
  selo(L, s, i, mut, x, y, z) { if (z < PERTO) return; for (let q = 0, k = 0; mut >> q; q++) if (mut >> q & 1 && (this.leu[q] = (this.leu[q] || 0) + this.dt) < 7) { const [r, g, b] = RGB_MUT[q]; L.letras.poe(MUTACOES[q].selo, x, y + 0.62 + k++ * 0.45, z, 0.46 * (1 - z * 0.02), r, g, b); } }

  marca(L, s, i, id, x, y, z, e) { // sinal de quem está prestes a fazer alguma coisa
    if (id === 'carvao' && s.ecd[i] >= 99) { L.brilhos.poe(F.chama, x, 1.6 * e, z, 2.6 * e, 0, 1, 0.75, 1, 0.42, 0.1); L.brilhos.poe(F.bola, x, 1 * e, z, 3.4 * e, 0, 1, 0.4, 1, 0.35, 0.08); }
    else if (id === 'ogro' && s.ecd[i] >= 50 && s.ecd[i] < 99) L.chao.poe(F.circulo, x, 0.08, z + e, 2 + (s.ecd[i] - 50) * 2.4, s.ecd[i] * 4, 1, 0.9, 1, 0.5, 0.15);
    else if (id === 'rato' && s.ecd[i] >= 50 && s.ecd[i] < 99) L.letras.poe('!', x, y + 1.5 * e, z, 0.9, 1, 0.85, 0.2);
    else if (id === 'ladrao') { const t = this.t; for (let k = 0; k < 5; k++) { const a = t * 2 + k * 1.257; L.brilhos.poe(F.estrela, x + Math.cos(a) * 1.3, 1.2 + Math.sin(t * 3 + k) * 0.6, z + Math.sin(a) * 1.3, 0.5, a, 1, 1, 1, 0.8, 0.25); } L.chao.poe(F.circulo, x, 0.08, z, 4.4, t, 1, 0.9, 1, 0.75, 0.2); }
  }

  balas(L, s, t) {
    for (let i = 0; i < s.bn; i++) this.arsenal.bala(L, s, i, t);
    for (let i = 0; i < s.tn; i++) { // tiro inimigo: sempre com a bola rosa-choque, para nunca confundir com o seu; o miolo mostra de quem é
      const x = s.tx[i], z = s.tz[i], p = 1 + Math.sin(t * 18 + i) * 0.12, k = s.tk[i], [f, tam, gira, r, g, b] = TIRO[k], q = s.tr[i] / 0.3;
      L.brilhos.poe(F.bola, x, 0.9, z, 1.55 * p * q, 0, 1, 0.85, 1, 0.1, 0.4); if (k === TK.magia) L.brilhos.poe(F.bola, x, 0.9, z, 0.75 * p, 0, 1, 1.3, 1, 0.75, 0.85);
      else L.brilhos.poe(f, x, 0.95, z, tam * q, gira ? t * gira + i : -Math.atan2(s.tvx[i], -s.tvz[i]), 1, 1, r, g, b);
      L.chao.poe(F.risco, x, 0.05, z, 1.4 * q, 0, 1, 0.4, 1, 0.1, 0.35);
    }
    for (const a of s.zonas) { // chão queimando ou com esporos
      if (a.espera > 0) continue;
      const k = Math.min(1, a.t * 2, (a.T - a.t) * 5 + 0.2), fogo = a.tipo === 'fogo', R = a.r * 2.3 * k;
      if (fogo) { L.chao.poe(F.poca, a.x, 0.05, a.z, R, a.x, 1, 0.95, 1, 0.28, 0.06); L.chao.poe(F.anel, a.x, 0.06, a.z, R * 0.95, 0, 1, 1, 1, 0.75, 0.2); for (let i = 0; i < 1 + a.r * 4; i++) { const q = i * 2.4 + a.x, d = (i % 3) / 3 * a.r; L.brilhos.poe(F.chama, a.x + Math.cos(q) * d, 0.4, a.z + Math.sin(q) * d, (0.7 + 0.25 * Math.sin(t * 9 + i * 2)) * k * (0.6 + a.r * 0.5), 0, 1, 1, 1, i % 2 ? 0.75 : 0.35, 0.1); } }
      else { L.chao.poe(F.poca, a.x, 0.05, a.z, R, a.x + t * 0.3, 1, 0.8, 0.5, 0.85, 0.15); L.chao.poe(F.anel, a.x, 0.06, a.z, R * 0.95, 0, 1, 1, 0.85, 0.35, 1); for (let i = 0; i < 6; i++) { const p = (t * 0.5 + i / 6) % 1, q = i * 2.4; L.brilhos.poe(i % 2 ? F.bolha : F.bola, a.x + Math.cos(q) * a.r * 0.7, p * 1.6, a.z + Math.sin(q) * a.r * 0.7, 0.6, 0, 1, (1 - p) * 0.8, 0.75, 1, 0.3); } }
    }
    if (s.preso > 0) { const k = Math.min(1, s.preso * 3); L.brilhos.poe(F.redemoinho, s.x, 0.9, 0.2, 2.2, t * 6, 1, 0.8 * k, 0.75, 0.95, 1); L.chao.poe(F.teia, s.x, 0.06, 0, 2.6, t, 1, 0.8 * k, 0.85, 0.95, 1); }
  }

  objetos(L, s, t) {
    for (const p of s.objetos) {
      const f = p.flash * 0.6, z = p.z, longe = 1 + Math.max(0, -z) * 0.02;
      if (p.t === 'alvo') continue; // ver chefao.js
      if (p.t === 'selo' || p.t === 'alma') continue; // ver tarefas.js
      if (p.t === 'portal') { desenharPortal(L, s, p, t); continue; }
      if (p.t === 'mimo') {
        const [r, g, b] = RGB_MIMO[p.g], pulo = Math.abs(Math.sin(t * 3.5)) * 0.35;
        if (p.g === 'embrulho') { for (let i = 0; i < 10; i++) { const a = t * 1.4 + i * 0.628, c = ARCO[i % 7]; L.brilhos.poe(i % 2 ? F.estrela : F.brilho, p.x + Math.cos(a) * 2, 1.4 + Math.sin(t * 3 + i) * 0.8, z + Math.sin(a) * 2, 0.7, a, 1, 1, c[0], c[1], c[2]); } L.chao.poe(F.circulo, p.x, 0.08, z, 6.5, t, 1, 0.9, 1, 0.48, 0.88); L.brilhos.poe(F.gota, p.x, 6, z, 11, 0, 0.12, 0.6, 1, 0.6, 0.95); }
        L.mimos[p.g].poe(p.x, 0.25 + pulo, z, 1.25, p.g === 'frango' || p.g === 'embrulho' ? t * 1.5 : Math.sin(t * 2) * 0.6, t * 3); L.sombra.poe(F.risco, p.x, 0.03, z, 1.7, 0, 1, 0.6, 0, 0, 0);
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

  // o portão grande: uma runa por faixa. A faixa em que ela está fica acesa
  portao(L, s, t) {
    const e = s.escolha, n = e.ops.length, w = 2 * PISTA / n, k = w / 5, agora = faixaDe(e, s.x), z = e.z, longe = 1 + Math.max(0, -z) * 0.024;
    e.ops.forEach(({ id, q }, i) => {
      const x = centroDa(e, i), on = i === agora, [a, b] = RGB_RUNA[id], c = on ? 1 : 0.55, r = s.runas[id], comp = Math.max(1, -z);
      L.arco.poe(x, 0, z, k * 0.98, 0, 0, on ? 0.25 : 0, 0, 0.5 + a[0] * 0.7, 0.5 + a[1] * 0.7, 0.5 + a[2] * 0.7, 1.55); L.painel.poe(x, 0, z, k * 0.98, 0, 0, on ? 0.3 + 0.1 * sin(t * 8) : 0, 0, a[0] * c, a[1] * c, a[2] * c, 1.55);
      L.chao.poe(F.faixa, x, 0.05, z / 2, comp, 0, w * 0.94 / comp, on ? 0.7 : 0.22, a[0], a[1], a[2]);
      this.arsenal.peca(id, r?.joia).poe(x, 1.75 * Math.max(0.8, k * 1.35) + sin(t * 2.4 + i) * 0.1, z + 0.35, 1.75 * Math.min(1, k * 1.5) * (on ? 1.18 : 0.95), sin(t * 1.3 + i) * 0.7, t * 3);
      L.brilhos.poe(F.halo, x, 1.9, z + 0.2, 3.2 * Math.min(1, k * 1.5), 0, 1, on ? 0.5 : 0.25, a[0], a[1], a[2]); if (on) for (let j = 0; j < 6; j++) { const p = (t * 0.7 + j / 6) % 1; L.brilhos.poe(F.brilho, x + sin(j * 2.4) * w * 0.42, p * 3.6, z + 0.4, 0.45, t * 3, 1, 1 - p, b[0], b[1], b[2]); }
      if (n < 5) { const nome = RUNAS[id].nome.toUpperCase(); L.letras.poe(nome, x, 3.5 * Math.max(0.8, k * 1.4), z, Math.min(0.72, w * 1.9 / nome.length) * longe, 1, 1, 1); }
      if (q > 1) L.letras.poe(`×${q}`, x + w * 0.27, 2.6, z + 0.5, 1.25 * longe, 1, 0.85, 0.2);
    });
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
