'use client';

import { useEffect, useRef } from 'react';

export default function Ambient3DBackground() {
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = layerRef.current;
    if (!layer || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let frame = 0;
    let latestX = window.innerWidth / 2;
    let latestY = window.innerHeight / 2;

    const updatePointer = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      latestX = event.clientX;
      latestY = event.clientY;
      if (frame) return;

      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const x = Math.min(1, Math.max(0, latestX / Math.max(1, window.innerWidth)));
        const y = Math.min(1, Math.max(0, latestY / Math.max(1, window.innerHeight)));
        const dx = (x - 0.5) * 34;
        const dy = (y - 0.5) * 34;

        layer.style.setProperty('--ambient-x', `${(x * 100).toFixed(2)}%`);
        layer.style.setProperty('--ambient-y', `${(y * 100).toFixed(2)}%`);
        layer.style.setProperty('--ambient-dx', `${dx.toFixed(1)}px`);
        layer.style.setProperty('--ambient-dy', `${dy.toFixed(1)}px`);
        layer.style.setProperty('--ambient-dx-reverse', `${(-dx * 0.58).toFixed(1)}px`);
        layer.style.setProperty('--ambient-dy-reverse', `${(-dy * 0.58).toFixed(1)}px`);
        layer.style.setProperty('--ambient-tilt-x', `${(dy / 18).toFixed(2)}deg`);
        layer.style.setProperty('--ambient-tilt-y', `${(-dx / 18).toFixed(2)}deg`);
      });
    };

    window.addEventListener('pointermove', updatePointer, { passive: true });
    return () => {
      window.removeEventListener('pointermove', updatePointer);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={layerRef} className="ambient-3d-background" aria-hidden="true" data-ambient-3d>
      <div className="ambient-3d-cursor-light" />
      <div className="ambient-3d-grid" />
      <div className="ambient-3d-world">
        <div className="ambient-3d-orb ambient-3d-orb--cyan"><span /></div>
        <div className="ambient-3d-orb ambient-3d-orb--violet"><span /></div>
        <div className="ambient-3d-ring ambient-3d-ring--one"><i /></div>
        <div className="ambient-3d-ring ambient-3d-ring--two"><i /></div>
        <div className="ambient-3d-ring ambient-3d-ring--three"><i /></div>
        <div className="ambient-3d-panel ambient-3d-panel--left">
          <span className="ambient-3d-panel-kicker">01 / SECURITY</span>
          <span className="ambient-3d-panel-value">SECURE</span>
          <span className="ambient-3d-panel-line" />
          <span className="ambient-3d-panel-meta">SYSTEMS ONLINE</span>
        </div>
        <div className="ambient-3d-panel ambient-3d-panel--right">
          <span className="ambient-3d-panel-kicker">02 / INTELLIGENCE</span>
          <span className="ambient-3d-panel-value">AI × HUMAN</span>
          <span className="ambient-3d-panel-bars"><i /><i /><i /><i /><i /></span>
          <span className="ambient-3d-panel-meta">BUILD / CREATE / SECURE</span>
        </div>
        <span className="ambient-3d-particle ambient-3d-particle--one" />
        <span className="ambient-3d-particle ambient-3d-particle--two" />
        <span className="ambient-3d-particle ambient-3d-particle--three" />
        <span className="ambient-3d-particle ambient-3d-particle--four" />
        <span className="ambient-3d-particle ambient-3d-particle--five" />
      </div>
    </div>
  );
}
