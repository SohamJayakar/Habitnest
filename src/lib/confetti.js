import { COLORS } from './habits.js';

export function confetti() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const canvas = document.createElement('canvas');
  canvas.id = 'confetti';
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  document.body.appendChild(canvas);
  const g = canvas.getContext('2d');
  const colors = Object.values(COLORS);
  const bits = Array.from({ length: 170 }, () => ({
    x: canvas.width / 2 + (Math.random() - 0.5) * 200,
    y: canvas.height * 0.45,
    vx: (Math.random() - 0.5) * 19,
    vy: -Math.random() * 17 - 3,
    a: Math.random() * 6,
    c: colors[(Math.random() * colors.length) | 0],
  }));
  let frame = 0;
  (function draw() {
    g.clearRect(0, 0, canvas.width, canvas.height);
    for (const b of bits) {
      b.x += b.vx;
      b.y += b.vy;
      b.vy += 0.38;
      b.vx *= 0.985;
      b.a += 0.2;
      g.save();
      g.translate(b.x, b.y);
      g.rotate(b.a);
      g.fillStyle = b.c;
      g.fillRect(-4, -3, 8, 6 * Math.abs(Math.cos(b.a)) + 1);
      g.restore();
    }
    if (++frame < 130) requestAnimationFrame(draw);
    else canvas.remove();
  })();
}
