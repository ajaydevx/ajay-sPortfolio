import { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import WebGLCanvas from './components/WebGLCanvas';
import HeroOverlay from './components/HeroOverlay';
import HUDPill from './components/HUDPill';
import ScrollRunway from './components/ScrollRunway';
import Portfolio from './components/Portfolio';
import { LenisContext } from './utils/scrollContext';
import './App.css';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const runwayRef = useRef(null);
  const heroUiRef = useRef(null);
  const lenisRef = useRef(null);

  const [plushOn, setPlushOn] = useState(true);
  const [shuffleCount, setShuffleCount] = useState(0);

  const [themeInfo, setThemeInfo] = useState({
    hex: '#0E1116',
    seedLabel: 'SEED PIXEL · AUTO DOMINANT',
    isLight: false,
    palette: null,
  });
  const [hud, setHud] = useState({ scrollPct: 0, isSleeping: false });

  // ── Lenis ⇄ GSAP ScrollTrigger: one clock, one scroll pipeline ──
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lenis = new Lenis({
      lerp: reduce ? 1 : 0.11,
      smoothWheel: !reduce,
      wheelMultiplier: 1,
      touchMultiplier: 1.4,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);
    const tick = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const handleThemeChange = useCallback((info) => {
    setThemeInfo((prev) => ({ ...prev, ...info }));
  }, []);

  const handleHudUpdate = useCallback((nextHud) => {
    setHud(nextHud);
  }, []);

  const handleEnterPortfolio = useCallback(() => {
    const runwayEl = runwayRef.current;
    const targetY = runwayEl ? runwayEl.offsetHeight : window.innerHeight * 0.75;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(targetY, { duration: 1.7 });
    } else {
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    }
  }, []);

  const handleReplay = useCallback(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { duration: 2.2 });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  return (
    <LenisContext.Provider value={lenisRef}>
      <WebGLCanvas
        plushOn={plushOn}
        shuffleCount={shuffleCount}
        runwayRef={runwayRef}
        heroUiRef={heroUiRef}
        onThemeChange={handleThemeChange}
        onHudUpdate={handleHudUpdate}
      />

      <HeroOverlay
        heroUiRef={heroUiRef}
        plushOn={plushOn}
        seedLabel={themeInfo.seedLabel}
        onShuffle={() => setShuffleCount((c) => c + 1)}
        onTogglePlush={() => setPlushOn((p) => !p)}
        onEnterPortfolio={handleEnterPortfolio}
      />

      <HUDPill
        hex={themeInfo.hex}
        scrollPct={hud.scrollPct}
        isSleeping={hud.isSleeping}
      />

      <ScrollRunway runwayRef={runwayRef} />

      <Portfolio
        hex={themeInfo.hex}
        palette={themeInfo.palette}
        runwayRef={runwayRef}
        scrollPct={hud.scrollPct}
        onReplay={handleReplay}
        onShuffle={() => setShuffleCount((c) => c + 1)}
      />
    </LenisContext.Provider>
  );
}