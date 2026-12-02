import './HeroOverlay.css';

export default function HeroOverlay({
  heroUiRef,
  plushOn,
  seedLabel,
  onShuffle,
  onTogglePlush,
  onEnterPortfolio,
}) {
  return (
    <header className="hero-ui" ref={heroUiRef}>
      <div className="hero-top">
        <div className="brand-mark">
          <span className="swatch-dot" />
          <span>AJAY</span>
        </div>

        <div className="controls">
          <button type="button" className="ctrl-btn" onClick={onShuffle}>
            Shuffle
          </button>
          <button
            type="button"
            className={`ctrl-btn ${plushOn ? 'active' : ''}`}
            onClick={onTogglePlush}
          >
            Plush
          </button>
        </div>
      </div>

      <div className="hero-center">
        <h1 className="liquid-glass-title" data-text="PORTFOLIO">
          PORTFOLIO
        </h1>
      </div>

      <div className="hero-bottom">
        <div className="hero-caption">
          <strong>{seedLabel || 'Bayer Pixel Engine'}</strong>
          Move to feel the surface · click to plant the seed · scroll to flood
          the pixel into the portfolio.
        </div>
        <button type="button" className="scroll-cue" onClick={onEnterPortfolio}>
          <span>Enter portfolio</span>
          <span className="scroll-arrow" aria-hidden="true">↓</span>
        </button>
      </div>
    </header>
  );
}
