'use client';

import { type PointerEvent, type ReactNode, useRef } from 'react';

export default function Hero3DScene({ children }: { children: ReactNode }) {
  const stageRef = useRef<HTMLDivElement>(null);

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== 'mouse' || !stageRef.current) return;
    const bounds = stageRef.current.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2;
    const y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 2;
    stageRef.current.style.setProperty('--pointer-x', x.toFixed(3));
    stageRef.current.style.setProperty('--pointer-y', y.toFixed(3));
  }

  function resetPointer() {
    if (!stageRef.current) return;
    stageRef.current.style.setProperty('--pointer-x', '0');
    stageRef.current.style.setProperty('--pointer-y', '0');
  }

  return (
    <div ref={stageRef} data-hero-3d className="hero-3d-stage" onPointerMove={handlePointerMove} onPointerLeave={resetPointer}>
      <div className="hero-3d-world" aria-hidden="true">
        <div className="hero-3d-aura" />
        <div className="hero-3d-floor" />
        <div className="hero-3d-orbit hero-3d-orbit--one"><span className="hero-3d-orbit-node" /></div>
        <div className="hero-3d-orbit hero-3d-orbit--two"><span className="hero-3d-orbit-node hero-3d-orbit-node--mint" /></div>
        <div className="hero-3d-orbit hero-3d-orbit--three"><span className="hero-3d-orbit-node hero-3d-orbit-node--violet" /></div>
        <div className="hero-3d-core">
          <div className="hero-3d-core-glow" />
          <div className="hero-3d-core-surface" />
          <div className="hero-3d-core-latitude" />
          <div className="hero-3d-core-longitude" />
          <span className="hero-3d-core-mark">TV</span>
        </div>
        <div className="hero-3d-cube">
          <span className="hero-3d-cube-face hero-3d-cube-face--front">AI</span>
          <span className="hero-3d-cube-face hero-3d-cube-face--back">TV</span>
          <span className="hero-3d-cube-face hero-3d-cube-face--right">SEC</span>
          <span className="hero-3d-cube-face hero-3d-cube-face--left">SYS</span>
          <span className="hero-3d-cube-face hero-3d-cube-face--top">01</span>
          <span className="hero-3d-cube-face hero-3d-cube-face--bottom">3D</span>
        </div>
        <div className="hero-3d-chip hero-3d-chip--security"><span className="hero-3d-chip-dot" />CYBER / SECURE</div>
        <div className="hero-3d-chip hero-3d-chip--systems"><span className="hero-3d-chip-dot hero-3d-chip-dot--mint" />AI / SYSTEMS</div>
        <span className="hero-3d-star hero-3d-star--one" />
        <span className="hero-3d-star hero-3d-star--two" />
        <span className="hero-3d-star hero-3d-star--three" />
        <span className="hero-3d-star hero-3d-star--four" />
        <span className="hero-3d-star hero-3d-star--five" />
      </div>
      <div className="hero-3d-content"><div className="hero-3d-photo">{children}</div></div>
      <div className="hero-3d-hint" aria-hidden="true"><span className="hero-3d-hint-dot" />INTERACTIVE 3D FIELD</div>
    </div>
  );
}
