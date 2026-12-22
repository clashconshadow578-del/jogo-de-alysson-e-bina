// Mira do inimigo i na Prilili: chama fn com a velocidade do tiro.
export function mirar(s, i, fn, vel) {
  const dx = s.x - s.ex[i], dz = -s.ez[i], d = Math.hypot(dx, dz) || 1;
  fn(dx / d * vel, dz / d * vel);
}
