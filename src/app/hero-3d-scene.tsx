'use client';

import type { ReactNode } from 'react';

/**
 * A calm, static portrait frame. The animated 3D atmosphere lives behind the
 * entire page in Ambient3DBackground, not around the person's photograph.
 */
export default function Hero3DScene({ children }: { children: ReactNode }) {
  return (
    <div data-hero-photo className="hero-photo-stage">
      <div className="hero-photo-halo" aria-hidden="true" />
      <div className="hero-photo-content">{children}</div>
    </div>
  );
}
