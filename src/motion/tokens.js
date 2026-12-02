/**
 * Shared motion tokens — single source of truth for timing, easing, stagger,
 * ScrollTrigger thresholds, and Bayer 8×8 mask vocabulary.
 *
 * Reduced-motion contract:
 * - Masks and scroll scrubs are disabled.
 * - Opacity-only transitions <= 150ms.
 * - Lenis wheel smoothing is disabled (lerp: 1, smoothWheel: false).
 */

export const DUR = { tap: 0.18, fast: 0.45, base: 0.7, act: 0.9, flood: 0.9 };

export const EASE = {
  out: 'power3.out',
  settle: 'power4.out',
  inOut: 'power2.inOut',
  scrub: 'none',
  pill: 'back.out(1.2)',
};

export const STAGGER = { tight: 0.05, base: 0.06, cards: 0.12 };

export const TRIGGER = { early: 'top 85%', std: 'top 78%', late: 'top 66%' };

export const MASK = { steps: 8, tile: 8 }; // Bayer 8×8 vocabulary for later acts

export const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;
