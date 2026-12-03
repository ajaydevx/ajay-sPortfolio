import { useCallback, useEffect, useRef, useState } from 'react';
import WebGLCanvas from './components/WebGLCanvas';
import ErrorBoundary from './components/ErrorBoundary';
import HeroOverlay from './components/HeroOverlay';
import HUDPill from './components/HUDPill';
import ScrollRunway from './components/ScrollRunway';
import Portfolio from './components/Portfolio';
import { createScroll } from './motion/scroll';
import { LenisContext } from './utils/scrollContext';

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
    const { lenis, destroy } = createScroll();
    lenisRef.current = lenis;
    return () => {
      destroy();
      lenisRef.current = null;
    };
  }, []);

  const handleThemeChange = useCallback((info) => {
    setThemeInfo((prev) => ({ ...prev, ...info }));
  }, []);

  const handleHudUpdate = useCallback((nextHud) => {
    setHud(nextHud);
  }, []);

  const handleShuffle = useCallback(() => {
    setShuffleCount((c) => c + 1);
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
      <ErrorBoundary fallback={<div className="stage gl-fallback" />}>
        <WebGLCanvas
          plushOn={plushOn}
          shuffleCount={shuffleCount}
          runwayRef={runwayRef}
          heroUiRef={heroUiRef}
          onThemeChange={handleThemeChange}
          onHudUpdate={handleHudUpdate}
        />
      </ErrorBoundary>

      <HeroOverlay
        heroUiRef={heroUiRef}
        plushOn={plushOn}
        seedLabel={themeInfo.seedLabel}
        onShuffle={handleShuffle}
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
        onReplay={handleReplay}
        onShuffle={handleShuffle}
      />
    </LenisContext.Provider>
  );
}