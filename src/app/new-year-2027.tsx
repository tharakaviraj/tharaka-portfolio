'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import styles from './new-year-2027.module.css';

const CAMPAIGN_START = Date.UTC(2026, 11, 31, 18, 30, 0); // 1 Jan 2027, 00:00 in Sri Lanka
const CAMPAIGN_END = Date.UTC(2027, 0, 30, 18, 30, 0); // 31 Jan 2027, 00:00 in Sri Lanka
const STORAGE_KEY = 'tharaka-portfolio-new-year-2027-seen';
const confettiPieces = Array.from({ length: 28 }, (_, index) => index);

export default function NewYear2027Intro() {
  const [visible, setVisible] = useState(false);
  const continueButtonRef = useRef<HTMLButtonElement>(null);

  const dismiss = useCallback(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, '1');
    } catch {
      // The intro still works when browser storage is unavailable.
    }
    setVisible(false);
  }, []);

  useEffect(() => {
    const now = Date.now();
    if (now < CAMPAIGN_START || now >= CAMPAIGN_END) return;

    try {
      if (window.localStorage.getItem(STORAGE_KEY) === '1') return;
    } catch {
      // Continue without persistence when storage is blocked.
    }

    setVisible(true);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timer = window.setTimeout(dismiss, reducedMotion ? 2400 : 8400);
    return () => window.clearTimeout(timer);
  }, [dismiss]);

  useEffect(() => {
    if (!visible) return;

    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement as HTMLElement | null;
    document.body.style.overflow = 'hidden';
    continueButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') dismiss();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      previousFocus?.focus?.();
    };
  }, [visible, dismiss]);

  if (!visible) return null;

  return (
    <section
      id="new-year-2027-intro"
      className={styles.root}
      role="dialog"
      aria-modal="true"
      aria-label="2027 New Year welcome"
    >
      <div className={styles.starfield} aria-hidden="true" />
      <div className={styles.horizonGrid} aria-hidden="true" />
      <div className={styles.glowLeft} aria-hidden="true" />
      <div className={styles.glowRight} aria-hidden="true" />

      <div className={styles.fireworkOne} aria-hidden="true" />
      <div className={styles.fireworkTwo} aria-hidden="true" />
      <div className={styles.fireworkThree} aria-hidden="true" />

      <div className={styles.confettiLayer} aria-hidden="true">
        {confettiPieces.map((piece) => (
          <i
            key={piece}
            className={`${styles.confetti} ${styles[`confettiTone${piece % 4}`]}`}
            style={{
              left: `${(piece * 37) % 100}%`,
              top: `${-12 - ((piece * 17) % 48)}%`,
              animationDelay: `-${(piece % 11) * 0.58}s`,
              animationDuration: `${8 + (piece % 5)}s`,
            }}
          />
        ))}
      </div>

      <div className={styles.content}>
        <div className={styles.topline}>
          <span className={styles.toplineDot} />
          A NEW YEAR · A NEW BEGINNING
          <span className={styles.toplineDot} />
        </div>

        <div className={styles.yearStage}>
          <div className={styles.orbit} aria-hidden="true">
            <span />
          </div>
          <h1 className={styles.year} aria-label="2027">
            <span>2</span><span>0</span><span>2</span><span>7</span>
          </h1>
          <div className={styles.yearReflection} aria-hidden="true">2027</div>
        </div>

        <p className={styles.sinhalaGreeting}>සුභ නව වසරක් වේවා!</p>
        <p className={styles.englishGreeting}>HAPPY NEW YEAR</p>
        <div className={styles.goldDivider} aria-hidden="true"><span /></div>
        <p className={styles.message}>
          May this year bring new opportunities, bold ideas
          <br className={styles.desktopBreak} /> and extraordinary achievements.
        </p>

        <button
          ref={continueButtonRef}
          type="button"
          className={styles.continueButton}
          onClick={dismiss}
        >
          <span>ENTER PORTFOLIO</span>
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M4 12h15m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>

        <p className={styles.signature}>THARAKA VIRAJ <span>·</span> 2027</p>
      </div>

      <div className={styles.bottomProgress} aria-hidden="true"><span /></div>
      <p className={styles.skipHint}>Press ESC or continue to explore</p>
    </section>
  );
}
