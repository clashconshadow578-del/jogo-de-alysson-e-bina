// Os dez chefões. Cada monstro mora no seu arquivo em chefes/ e é montado só na hora em que alguém precisa dele.
import { Modelo } from '../construtor.js';
import caveirao from './chefes/caveirao.js';
import siri from './chefes/siri.js';
import aranha from './chefes/aranha.js';
import trovoada from './chefes/trovoada.js';
import dragao from './chefes/dragao.js';
import polvo from './chefes/polvo.js';
import golem from './chefes/golem.js';
import pudim from './chefes/pudim.js';
import lich from './chefes/lich.js';
import olhao from './chefes/olhao.js';

const FORMAS = { caveirao, siri, aranha, trovoada, dragao, polvo, golem, pudim, lich, olhao };
export const MODELOS_CHEFES = Object.fromEntries(Object.entries(FORMAS).map(([id, fn]) => [id, () => { const m = new Modelo(); fn(m); return m.geo(); }]));
// cor do contorno de cada um e quanto flutua (0 = pé no chão)
export const AURA_CHEFE = { caveirao: '#ff3a1a', siri: '#ff7a2a', aranha: '#b01cff', trovoada: '#5aa8ff', dragao: '#ff4a0a', polvo: '#22e0b8', golem: '#ff7a1a', pudim: '#ff8a2a', lich: '#4ac8ff', olhao: '#c03aff' };
// a segunda forma: cor da aura e a tinta por cima do corpo
export const AURA_FORMA2 = { aranha: '#ff2a8a', dragao: '#ffd23c', golem: '#ff3a0a', lich: '#7dff9a', olhao: '#ff2a4a' };
export const TINTA_FORMA2 = { aranha: [1.7, 0.75, 1.1], dragao: [2.6, 1.15, 0.6], golem: [1.9, 0.8, 0.6], lich: [0.65, 1.7, 0.95], olhao: [1.9, 0.6, 0.8] };
export const auraDe = (b) => (b.forma === 2 && AURA_FORMA2[b.d.id]) || (b.forma === 2 ? '#ff2a3c' : AURA_CHEFE[b.d.id]);
export const FLUTUA_CHEFE = { trovoada: 0.35, lich: 0.3, olhao: 0.4 };
