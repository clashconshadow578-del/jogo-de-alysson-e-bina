// Runas que mudam o próprio tiro da arma: força, pressa, quantas balas e para onde vão.
export const porrada = {
  id: 'porrada', nome: 'Porrada', desc: '+3 de dano em cada tiro.', peso: 12, soma: { dano: 3 },
  joia: { nome: 'Soco Inglês', desc: '+35% de cadência.', soma: { cad: 0.35 } },
};
export const pressa = {
  id: 'pressa', nome: 'Pé na Tábua', desc: '+40% de cadência e +6% de velocidade.', soma: { cad: 0.4, vel: 0.06 },
  joia: { nome: 'Turbo de Geladeira', desc: '+25% de dano.', soma: { mdano: 0.25 } },
};
export const furar = {
  id: 'furar', nome: 'Fura-Fila', desc: 'A bala atravessa +2 monstros. +1 de dano.', peso: 18, soma: { perf: 2, dano: 1 },
  joia: { nome: 'Broca de Dentista', desc: 'Atravessa mais 3 monstros e deixa de pesar.', soma: { perf: 3 }, leve: true },
};
export const boca = {
  id: 'boca', nome: 'Boca Larga', desc: '+45% de cadência. Os tiros saem de um cano bem mais largo.', soma: { cad: 0.45, boca: 0.55 },
  joia: { nome: 'Boca de Bueiro', desc: '+1 par de canos laterais.', soma: { pares: 1 } },
};
export const rajada = {
  id: 'rajada', nome: 'Gagueira', desc: 'Cada tiro sai com +1 bala logo atrás.', peso: 22, soma: { rajada: 1 },
  joia: { nome: 'Trava-Língua', desc: 'Mais +1 bala por tiro.', soma: { rajada: 1 } },
};
export const foco = {
  id: 'foco', nome: 'Olho Gordo', desc: 'O primeiro da fila bem na sua frente leva +4 de dano. +15% de cadência.', soma: { foco: 4, cad: 0.15 },
  joia: { nome: 'Praga de Vizinha', desc: 'O bônus do Olho Gordo dobra.', soma: {} },
};
export const balao = {
  id: 'balao', nome: 'Bala Balão', desc: 'Bala inchada e mais lenta, que atravessa +3 monstros.', peso: 15, soma: { perf: 3, tam: 0.7 },
  joia: { nome: 'Gás Hélio', desc: 'A bala cresce e fica mais forte enquanto voa.', soma: {} },
};
export const onda = {
  id: 'onda', nome: 'Montanha-Russa', desc: 'A cadência sobe e desce sem parar: de +10% até +130%.', soma: {},
  joia: { nome: 'Só na Descida', desc: 'Nunca mais cai abaixo de +75%.', soma: {} },
};
export const soluco = {
  id: 'soluco', nome: 'Soluço', desc: '+65% de cadência, mas a mira fica tremendo.', soma: { cad: 0.65, ruido: 0.05 },
  joia: { nome: 'Soluço Sortudo', desc: 'Cada bala sai com 70% a 230% do dano.', soma: {} },
};
export const trambolho = {
  id: 'trambolho', nome: 'Trambolho', desc: '+12 de dano e dano ×1,15. Bala enorme. Pesa uma tonelada.', peso: 70, soma: { dano: 12, mdano: 0.15, tam: 0.35 },
  joia: { nome: 'Rolo Compressor', desc: 'O dano que sobrou de um monstro passa para o de trás.', soma: {} },
};
