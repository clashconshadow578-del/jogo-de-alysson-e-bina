// As montarias. QUALQUER monstro que morre pode deixar uma para trás; ela é sua para sempre (até depois do rebirth).
//   chance = por monstro morto (0.002 = 0,2%, a mais fácil de todas; as raras ficam na casa de 0,002%)   rar = raridade, de 1 a 5 (ver RARIDADE_MONTARIA)   vel = passo de lado (para desviar)   corre = quantas vezes mais rápido ela corre pela fase (ver marcha.js)
//   skill  = igual à das personagens (sempre, apanhar, matar). f = força: sobe com o nível
// Repetida soma uma cópia, e cópias viram nível. O corpo de cada uma fica em visual/modelos/montarias.js, e a cara da skill em visual/montarias.js
import { baterMontaria, atordoar, naFaixa } from '../regras/armas.js';
import { cada, emVolta, maisForte, lugar, proximos, temAlvo, pct } from '../regras/magias.js';
import { curar } from '../regras/atributos.js';
import { moeda } from '../regras/dano.js';
import { RITMO } from './ritmo.js';

const naTela = (s, fn) => { for (let i = 0, n = s.n; i < n; i++) if (s.ehp[i] > 0 && s.ez[i] > -RITMO.vista && s.ez[i] < 2) fn(i); if (s.chefe && !s.chefe.entrando) fn(-1); };

export const MONTARIAS = {
  caramelo: {
    nome: 'Caramelo', titulo: 'Vira-lata de raça nenhuma', chance: 0.002, rar: 1, vel: 1.12, corre: 1.25, historia: 'Apareceu na porta da masmorra pedindo um pedaço de osso. Nunca mais foi embora.',
    skill: { nome: 'Faro fino', desc: (f) => `A cada 9 segundos desenterra ${pct(4 * f)} moedas (mais, em mapas fundos) e late: quem está perto trava de susto`,
      sempre(s, dt, f) { if (!cada(s, 'caramelo', dt, 9)) return; moeda(s, s.x, -1.4, (4 + (s.fase - 1) * 2) * f); s.fx.montaria('caramelo', s.x, 0); emVolta(s, s.x, -1, 6, (i) => atordoar(s, i, 1.6)); } },
  },
  capivara: {
    nome: 'Capivara', titulo: 'Doutora em paz de espírito', chance: 0.0008, rar: 1, vel: 1.1, corre: 1.2, historia: 'Nada abala a capivara. Nem dragão. A laranja na cabeça é parte do tratamento.',
    skill: { nome: 'Fica de boa', desc: (f) => `A cada 10 segundos uma onda de calma: quem está até 11 metros anda devagar por 3 segundos, e você recupera ${pct(3 * f)}% da vida`,
      sempre(s, dt, f) { if (!temAlvo(s) || !cada(s, 'capivara', dt, 10)) return; s.fx.montaria('capivara', s.x, 0); curar(s, s.S.vida * 0.03 * f); emVolta(s, s.x, 0, 11, (i) => atordoar(s, i, 3)); } },
  },
  jabuti: {
    nome: 'Jabuti Tanque', titulo: 'Devagar é só fama', chance: 0.0004, rar: 2, vel: 1.08, corre: 1.15, historia: 'Ganhou da lebre faz uns duzentos anos e ainda fala nisso.',
    skill: { nome: 'Dentro do casco', desc: (f) => `Segura uma pancada inteira, de qualquer tamanho. O casco volta depois de ${pct(18 / f)} segundos`,
      sempre(s, dt) { if (s.casco > 0) s.casco -= dt; },
      apanhar(s, d, f) { if (s.casco > 0) return d; s.casco = 18 / f; s.fx.montaria('jabuti', s.x, 0); return 0; } },
  },
  javali: {
    nome: 'Javali Marrento', titulo: 'Não freia, não pede licença', chance: 0.0002, rar: 2, vel: 1.2, corre: 1.4, historia: 'Já derrubou três portões. Dois estavam abertos.',
    skill: { nome: 'Chifrada', desc: (f) => `A cada 7 segundos dispara pela sua faixa: ${pct(7 * f)} tiros em todos até 16 metros, e joga longe quem está perto`,
      sempre(s, dt, f) { if (!temAlvo(s) || !cada(s, 'javali', dt, 7)) return; s.fx.montaria('javali', s.x, -1); naFaixa(s, 1.7, 16, (i) => { if (i >= 0 && s.ez[i] > -RITMO.empurra) { s.ekz[i] -= 16; atordoar(s, i, 0.8); } baterMontaria(s, i, 7 * f); }); } },
  },
  onca: {
    nome: 'Onça-Pintada', titulo: 'Dona da noite', chance: 0.0001, rar: 3, vel: 1.3, corre: 1.5, historia: 'Ela deixa você montar. Não confunda com ser mansa.',
    skill: { nome: 'Bote', desc: (f) => `A cada 5 segundos salta no mais forte à vista: ${pct(18 * f)} tiros, e casca não segura. Se matar, salta de novo na hora, até 4 vezes`,
      sempre(s, dt, f) {
        if (!temAlvo(s) || !cada(s, 'onca', dt, 5)) return; const i = maisForte(s, RITMO.vista), k = i === -2 ? (s.chefe && !s.chefe.entrando ? -1 : null) : i; if (k === null) return;
        const [x, z] = lugar(s, k); if (k >= 0) s.ecasca[k] = 0; s.fx.montaria('onca', x, z); baterMontaria(s, k, 18 * f);
        if (k >= 0 && s.ehp[k] <= 0 && (s.botes = (s.botes || 0) + 1) < 4) s.relogio.onca = 0.22; else s.botes = 0;
      } },
  },
  mula: {
    nome: 'Mula sem Cabeça', titulo: 'Assombração de sexta-feira', chance: 0.00005, rar: 3, vel: 1.36, corre: 1.6, historia: 'Perdeu a cabeça numa quinta e resolveu pôr fogo no lugar. Ficou melhor.',
    skill: { nome: 'Relincho de fogo', desc: (f) => `A cada 9 segundos cospe um corredor de fogo por 3 segundos: ${pct(3 * f)} tiros, duas vezes por segundo, em toda a sua faixa`,
      sempre(s, dt, f) {
        if (!(s.relincho > 0)) { if (temAlvo(s) && cada(s, 'mula', dt, 9)) { s.relincho = 3; s.relinchoT = 0; s.fx.montaria('mula', s.x, -1, 1); } return; }
        s.relincho -= dt; if ((s.relinchoT -= dt) > 0) return; s.relinchoT = 0.5; s.fx.montaria('mula', s.x, -1, 0); naFaixa(s, 1.5, RITMO.vista, (i) => baterMontaria(s, i, 3 * f));
      } },
  },
  boitata: {
    nome: 'Boitatá', titulo: 'A cobra feita de brasa', chance: 0.00003, rar: 4, vel: 1.42, corre: 1.7, historia: 'Engoliu tantos olhos no escuro que agora brilha por dentro. Guarda a mata, e agora guarda você.',
    skill: { nome: 'Mil olhos', desc: (f) => `A cada 11 segundos abre os olhos: todos na tela pegam fogo e levam ${pct(3 * f)} tiros por segundo, por 4 segundos`,
      sempre(s, dt, f) {
        if (!(s.olhos > 0)) { if (temAlvo(s) && cada(s, 'boitata', dt, 11)) { s.olhos = 4; s.olhosT = 0; s.fx.montaria('boitata', s.x, 0, 1); } return; }
        s.olhos -= dt; if ((s.olhosT -= dt) > 0) return; s.olhosT = 0.5; naTela(s, (i) => { const [x, z] = lugar(s, i); s.fx.montaria('boitata', x, z, 0); baterMontaria(s, i, 1.5 * f); });
      } },
  },
  estrela: {
    nome: 'Cavalo-Estrela', titulo: 'Filho de uma cadente', chance: 0.00002, rar: 4, vel: 1.5, corre: 1.85, historia: 'Dizem que só existe um. Dizem também que ele escolhe quem monta, e que tem péssimo gosto.',
    skill: { nome: 'Galope no céu', desc: (f) => `A cada 13 segundos levanta voo por 3: nada machuca você, e 9 estrelas caem nos monstros com ${pct(14 * f)} tiros cada`,
      apanhar: (s, d) => (s.voo > 0 ? 0 : d),
      sempre(s, dt, f) {
        if (!(s.voo > 0)) { if (temAlvo(s) && cada(s, 'estrela', dt, 13)) { s.voo = 3; s.vooT = 0.3; s.fx.montaria('estrela', s.x, 0, 1); } return; }
        s.voo -= dt; if ((s.vooT -= dt) > 0) return; s.vooT = 0.3; const l = proximos(s, 8, RITMO.vista); if (!l.length) return;
        const [x, z] = lugar(s, l[Math.floor(s.rng() * l.length)]); s.fx.montaria('estrela', x, z, 0); emVolta(s, x, z, 2.2, (i) => baterMontaria(s, i, 14 * f)); const b = s.chefe; if (b && !b.entrando && Math.hypot(b.x - x, b.z - z) < 2.2 + b.r) baterMontaria(s, -1, 14 * f);
      } },
  },
  leao: { // a mais rara de todas: 1 em 100 mil monstros
    nome: 'Leão Albino', titulo: 'O último rei branco', chance: 0.00001, rar: 5, vel: 1.6, corre: 2.1, historia: 'A masmorra inteira conta a história dele baixinho. Quem viu, ajoelhou. Quem montou, só você.',
    skill: { nome: 'Rugido do Rei', desc: (f) => `A cada 12 segundos ruge: a tela inteira congela de medo por 2,5 segundos e leva ${pct(30 * f)} tiros. Por 5 segundos depois, você bate ${Math.round(100 * f)}% mais forte`,
      acertar: (s, i, dano, w, f) => (s.reinado > 0 ? dano * (1 + f) : dano),
      sempre(s, dt, f) { if (s.reinado > 0) s.reinado -= dt; if (!temAlvo(s) || !cada(s, 'leao', dt, 12)) return; s.reinado = 5; s.fx.montaria('leao', s.x, 0); naTela(s, (i) => { if (i >= 0) { s.ecasca[i] = 0; atordoar(s, i, 2.5); } baterMontaria(s, i, 30 * f); }); s.congela = Math.max(s.congela, 2.5); } },
  },
};
for (const id in MONTARIAS) MONTARIAS[id].id = id;

export const RARIDADE_MONTARIA = ['', 'Comum', 'Rara', 'Épica', 'Lendária', 'Única no mundo'];
// cópias viram nível: 1 cópia = nível 1, 3 = nível 2, 6 = nível 3, 10 = nível 4... sem limite
export const nivelDaMontaria = (copias) => Math.floor((Math.sqrt(8 * (copias || 0) + 1) - 1) / 2);
export const copiasDoNivel = (nv) => nv * (nv + 1) / 2;
export const NIVEL_MONTARIA = { skill: 0.12, vel: 0.02, velMax: 0.2, corre: 0.03, correMax: 0.3 }; // cada nível: +12% na skill, +2% de passo de lado (até +20%) e +3% de corrida (até +30%)
export const forcaDaMontaria = (copias) => 1 + NIVEL_MONTARIA.skill * Math.max(0, nivelDaMontaria(copias) - 1);
export const passoDaMontaria = (id, copias) => MONTARIAS[id].vel + Math.min(NIVEL_MONTARIA.velMax, NIVEL_MONTARIA.vel * Math.max(0, nivelDaMontaria(copias) - 1));
export const correDaMontaria = (id, copias) => MONTARIAS[id].corre + Math.min(NIVEL_MONTARIA.correMax, NIVEL_MONTARIA.corre * Math.max(0, nivelDaMontaria(copias) - 1));
export const CHANCE_MONTARIA = Object.values(MONTARIAS).reduce((t, m) => t + m.chance, 0); // de cair qualquer uma
