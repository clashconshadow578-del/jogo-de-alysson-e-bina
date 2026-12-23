// Um chefão por mapa, na mesma ordem de conteudo/fases.js. Os ataques disponíveis estão em ataques.js.
// Cada arquivo tem: nome e título, tamanho, ataques comuns, a mecânica única (unica), as falas e o canto. O modelo 3D fica em visual/modelos/chefes/.
// A vida de cada fase está em conteudo/ritmo.js (hpChefe); um chefão pode ter "vida: 1.2" para ser mais duro que o normal.
import caveirao from './caveirao.js';
import siri from './siri.js';
import aranha from './aranha.js';
import trovoada from './trovoada.js';
import dragao from './dragao.js';
import polvo from './polvo.js';
import golem from './golem.js';
import pudim from './pudim.js';
import lich from './lich.js';
import olhao from './olhao.js';

export const CHEFES = [caveirao, siri, aranha, trovoada, dragao, polvo, golem, pudim, lich, olhao];
