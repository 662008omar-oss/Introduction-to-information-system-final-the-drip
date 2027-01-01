// Lightweight canvas confetti burst with reduced-motion respect.

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
  vRot: number;
  life: number;
  maxLife: number;
}

const COLORS = ['#6366F1', '#22D3EE', '#10B981', '#F59E0B', '#A5B4FC', '#F43F5E'];

export function fireConfetti(canvas: HTMLCanvasElement | null, count = 90) {
  if (!canvas) return;
  if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = window.innerWidth;
  const h = window.innerHeight;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  canvas.style.width = `${w}px`;
  canvas.style.height = `${h}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const particles: Particle[] = [];
  for (let i = 0; i < count; i++) {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.4;
    const speed = 6 + Math.random() * 11;
    particles.push({
      x: w * (0.28 + Math.random() * 0.44),
      y: h * 0.35 + (Math.random() - 0.5) * 40,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 2,
      size: 5 + Math.random() * 6,
      color: COLORS[i % COLORS.length],
      rotation: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.25,
      life: 0,
      maxLife: 90 + Math.random() * 45,
    });
  }

  let rafId = 0;
  const step = () => {
    ctx.clearRect(0, 0, w, h);
    let alive = 0;
    for (const p of particles) {
      p.life += 1;
      if (p.life >= p.maxLife) continue;
      alive += 1;
      p.vy += 0.24;
      p.vx *= 0.99;
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.vRot;

      const alpha = Math.max(0, 1 - p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
      ctx.restore();
    }

    if (alive > 0) {
      rafId = requestAnimationFrame(step);
    } else {
      ctx.clearRect(0, 0, w, h);
      cancelAnimationFrame(rafId);
    }
  };

  rafId = requestAnimationFrame(step);
}
