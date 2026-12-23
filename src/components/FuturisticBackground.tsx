import React, { useEffect, useRef } from 'react';

export const FuturisticBackground: React.FC = React.memo(() => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const coarsePointer = window.matchMedia('(pointer: coarse)');
    const device = navigator as Navigator & { deviceMemory?: number };
    const lowPowerDevice = coarsePointer.matches
      || (device.deviceMemory !== undefined && device.deviceMemory <= 2)
      || (navigator.hardwareConcurrency !== undefined && navigator.hardwareConcurrency <= 2);
    const animate = !reducedMotion.matches && !lowPowerDevice;

    let width = 0;
    let height = 0;
    let animationFrameId = 0;
    let time = 0;
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;

    const resize = () => {
      width = Math.max(1, window.innerWidth);
      height = Math.max(1, window.innerHeight);
      // A 1x backing store keeps this decorative canvas inexpensive on high-DPI displays.
      canvas.width = width;
      canvas.height = height;
      drawFrame();
    };

    const stars = Array.from({ length: animate ? 60 : 24 }, () => ({
      x: Math.random() * Math.max(1, window.innerWidth),
      y: Math.random() * Math.max(1, window.innerHeight),
      size: Math.random() * 1.5 + 0.4,
      alpha: Math.random() * 0.6 + 0.2,
      depth: Math.random() * 0.8 + 0.2,
      speed: animate ? Math.random() * 0.12 + 0.04 : 0,
    }));

    function drawFrame() {
      ctx.clearRect(0, 0, width, height);
      for (const star of stars) {
        if (animate) {
          star.y -= star.speed;
          if (star.y < 0) {
            star.y = height;
            star.x = Math.random() * width;
          }
        }

        const alphaPulse = animate
          ? star.alpha + Math.sin(time * 2 + star.x * 0.01) * 0.15
          : star.alpha;
        const offsetX = animate ? mouseX * 18 * star.depth : 0;
        const offsetY = animate ? mouseY * 18 * star.depth : 0;

        ctx.fillStyle = `rgba(186, 230, 253, ${Math.max(0.1, Math.min(0.9, alphaPulse))})`;
        ctx.beginPath();
        ctx.arc(star.x + offsetX, star.y + offsetY, star.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const render = () => {
      if (!animate || document.hidden) {
        animationFrameId = 0;
        return;
      }

      time += 0.008;
      mouseX += (targetX - mouseX) * 0.05;
      mouseY += (targetY - mouseY) * 0.05;
      drawFrame();

      if (containerRef.current) {
        containerRef.current.style.transform =
          `translate3d(${mouseX * 12}px, ${mouseY * 12}px, 0)`;
      }
      animationFrameId = window.requestAnimationFrame(render);
    };

    const startAnimation = () => {
      if (!animate || document.hidden || animationFrameId) return;
      animationFrameId = window.requestAnimationFrame(render);
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (!animate || (event.pointerType !== 'mouse' && event.pointerType !== 'pen')) return;
      targetX = (event.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      targetY = (event.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        if (animationFrameId) window.cancelAnimationFrame(animationFrameId);
        animationFrameId = 0;
        return;
      }
      drawFrame();
      startAnimation();
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });
    if (animate) {
      window.addEventListener('pointermove', handlePointerMove, { passive: true });
      document.addEventListener('visibilitychange', handleVisibilityChange);
      startAnimation();
    }

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (animationFrameId) window.cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden="true">
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full opacity-90" />

      <div ref={containerRef} className="absolute inset-0 pointer-events-none transition-transform duration-75 ease-out">
        <div
          className="talkmate-nebula-glow absolute top-[15%] left-[5%] w-[55vw] h-[55vw] max-w-[650px] max-h-[650px] rounded-full bg-[radial-gradient(circle,rgba(34,211,238,0.18)_0%,rgba(99,102,241,0.08)_50%,transparent_75%)] blur-[120px] pointer-events-none animate-pulse"
          style={{ animationDuration: '10s' }}
        />
        <div
          className="talkmate-nebula-glow absolute top-[35%] right-[-5%] w-[50vw] h-[50vw] max-w-[600px] max-h-[600px] rounded-full bg-[radial-gradient(circle,rgba(167,139,250,0.14)_0%,rgba(14,165,233,0.07)_55%,transparent_75%)] blur-[130px] pointer-events-none animate-pulse"
          style={{ animationDuration: '14s', animationDelay: '2s' }}
        />
        <div
          className="talkmate-nebula-glow absolute -bottom-[10%] left-[25%] w-[45vw] h-[45vw] max-w-[550px] max-h-[550px] rounded-full bg-[radial-gradient(circle,rgba(168,85,247,0.12)_0%,rgba(6,182,212,0.08)_50%,transparent_75%)] blur-[140px] pointer-events-none animate-pulse"
          style={{ animationDuration: '16s', animationDelay: '4s' }}
        />
      </div>

      <div className="absolute inset-0 opacity-[0.05] bg-[linear-gradient(to_right,#67e8f9_1px,transparent_1px),linear-gradient(to_bottom,#67e8f9_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_45%,rgba(3,7,18,0.45)_100%)] pointer-events-none" />
    </div>
  );
});

FuturisticBackground.displayName = 'FuturisticBackground';
