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
export const FLUTUA_CHEFE = { trovoada: 0.35, lich: 0.3, olhao: 0.4 };
