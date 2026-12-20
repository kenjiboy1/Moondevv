import { useEffect, useRef } from 'react';

interface Flake {
  x: number;
  y: number;
  size: number;
  speedY: number;
  driftAmp: number;
  driftSpeed: number;
  phase: number;
  alpha: number;
}

export function Snowfall({ enabled = true }: { enabled?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!enabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    // Pre-render one crisp soft-glow snowflake sprite for ultra-fast GPU blitting
    const spriteSize = 24;
    const sprite = document.createElement('canvas');
    sprite.width = spriteSize;
    sprite.height = spriteSize;
    const sctx = sprite.getContext('2d');
    if (sctx) {
      const grad = sctx.createRadialGradient(
        spriteSize / 2,
        spriteSize / 2,
        0,
        spriteSize / 2,
        spriteSize / 2,
        spriteSize / 2
      );
      grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
      grad.addColorStop(0.45, 'rgba(240, 240, 255, 0.78)');
      grad.addColorStop(1, 'rgba(240, 240, 255, 0)');
      sctx.fillStyle = grad;
      sctx.fillRect(0, 0, spriteSize, spriteSize);
    }

    let width = 0;
    let height = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const resize = (force = false) => {
      const nextW = document.documentElement.clientWidth || window.innerWidth;
      const nextH = window.innerHeight;
      if (!force && Math.abs(nextW - width) < 4 && Math.abs(nextH - height) < 4) {
        return;
      }
      width = nextW;
      height = nextH;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize(true);

    const count = Math.max(42, Math.min(82, Math.floor(width / 20)));
    const flakes: Flake[] = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: 4 + Math.random() * 8.5,
      speedY: 22 + Math.random() * 34,
      driftAmp: 12 + Math.random() * 26,
      driftSpeed: 0.38 + Math.random() * 0.55,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.32 + Math.random() * 0.55,
    }));

    let rafId = 0;
    let lastTime = performance.now();
    let hidden = document.hidden;

    const onVisibility = () => {
      hidden = document.hidden;
      if (!hidden) lastTime = performance.now();
    };

    const tick = (now: number) => {
      if (!hidden) {
        const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
        lastTime = now;
        const t = now * 0.001;

        ctx.clearRect(0, 0, width, height);

        for (let i = 0; i < flakes.length; i++) {
          const f = flakes[i];
          f.y += f.speedY * dt;
          const xDraw = f.x + Math.sin(t * f.driftSpeed + f.phase) * f.driftAmp;

          if (f.y - f.size > height) {
            f.y = -f.size;
            f.x = Math.random() * width;
          }

          ctx.globalAlpha = f.alpha;
          ctx.drawImage(sprite, xDraw - f.size / 2, f.y - f.size / 2, f.size, f.size);
        }
        ctx.globalAlpha = 1;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    let resizeTimer: number | undefined;
    const onResize = () => {
      if (resizeTimer) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => resize(false), 120);
    };

    window.addEventListener('resize', onResize, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      window.cancelAnimationFrame(rafId);
      if (resizeTimer) window.clearTimeout(resizeTimer);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[5] h-screen w-screen transform-gpu will-change-transform"
    />
  );
}
