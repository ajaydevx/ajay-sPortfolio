import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from './tokens';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

/**
 * Creates the single Lenis + GSAP ScrollTrigger scroll pipeline.
 * Matches the original App.jsx config with reduced-motion parity.
 */
export function createScroll() {
  const reduce = prefersReducedMotion();
  const lenis = new Lenis({
    lerp: reduce ? 1 : 0.11,
    smoothWheel: !reduce,
    wheelMultiplier: 1,
    touchMultiplier: 1.4,
  });
  lenis.on('scroll', ScrollTrigger.update);
  const tick = (time) => lenis.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  return {
    lenis,
    destroy: () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    },
  };
}
