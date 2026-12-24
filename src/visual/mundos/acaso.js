// Sorteios que dão sempre o mesmo resultado para o mesmo número: assim o enfeite não troca de lugar entre um quadro e outro.
export const fr = (v) => v - Math.floor(v);
export const hash = (i) => fr(Math.sin(i * 91.7 + 1.3) * 43758.5); // de 0 a 1
// pontinho i num volume em volta da pista que rola junto com o chão: devolve [x, z]
export const solto = (i, rol, larg = 26, comp = 46) => [(hash(i) - 0.5) * larg, fr(hash(i + 500) + rol / comp) * comp - comp + 6];
