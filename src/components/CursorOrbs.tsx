import { useEffect, useRef } from 'react';

/**
 * Lightweight cursor-following ambient orbs.
 * Updates only when the pointer moves; no permanent animation loop.
 * Disabled for touch-first devices and reduced-motion preferences.
 */
export function CursorOrbs() {
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = layerRef.current;
    if (!layer) return;

    const finePointer = window.matchMedia('(pointer: fine)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!finePointer.matches || reducedMotion.matches) return;

    let frame = 0;
    let pointerX = -100;
    let pointerY = -100;

    const hide = () => {
      if (layer) layer.dataset.visible = 'false';
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
      pointerX = event.clientX;
      pointerY = event.clientY;
      if (frame) return;

      frame = window.requestAnimationFrame(() => {
        layer.style.setProperty('--cursor-x', `${pointerX}px`);
        layer.style.setProperty('--cursor-y', `${pointerY}px`);
        layer.dataset.visible = 'true';
        frame = 0;
      });
    };

    const handlePointerOut = (event: PointerEvent) => {
      if (!event.relatedTarget) hide();
    };

    const handleVisibility = () => {
      if (document.visibilityState !== 'visible') hide();
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('blur', hide);
    window.addEventListener('pointerout', handlePointerOut);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('blur', hide);
      window.removeEventListener('pointerout', handlePointerOut);
      document.removeEventListener('visibilitychange', handleVisibility);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={layerRef} className="cursor-orbs-layer" aria-hidden="true">
      <span className="cursor-orb cursor-orb--outer" />
      <span className="cursor-orb cursor-orb--middle" />
      <span className="cursor-orb cursor-orb--core" />
    </div>
  );
}
