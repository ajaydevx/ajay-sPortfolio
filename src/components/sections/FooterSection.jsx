import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import BayerField from '../BayerField';
import { profile } from '../../data/profile';
import { DUR, EASE, prefersReducedMotion } from '../../motion/tokens';

gsap.registerPlugin(ScrollTrigger);

/**
 * The closing bookend: paper dissolves back into the deep theme color through
 * the same Bayer material the page opened with — the loop closes at the feet.
 */
export default function FooterSection({ hex, palette, sectionRef, onReplay, onNavigate }) {
  const innerRef = useRef(null);
  const chars = profile.name.split('');

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.from('.footer-name', {
        autoAlpha: 0,
        y: 52,
        duration: 1.0,
        ease: EASE.out,
        scrollTrigger: { trigger: sectionRef.current, start: 'top 72%' },
      });
      gsap.from('.footer-anim', {
        autoAlpha: 0,
        y: 18,
        duration: DUR.base,
        stagger: 0.08,
        ease: EASE.out,
        scrollTrigger: { trigger: sectionRef.current, start: 'top 58%' },
      });
    }, innerRef);
    return () => ctx.revert();
  }, [sectionRef]);

  return (
    <footer className="pf-footer" ref={sectionRef}>
      <BayerField hex={hex} palette={palette} variant="footer" hostRef={sectionRef} />
      <div className="container footer-inner" ref={innerRef}>
        <div className="footer-top-bar footer-anim">
          <span className="footer-meta">
            {profile.role} · {profile.location}
          </span>
          <button type="button" className="replay-btn" onClick={onReplay}>
            <span>Back to Pixel</span>
            <svg className="replay-ico" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M8 12.5V3.5M8 3.5L4 7.5M8 3.5L12 7.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>

        <span className="footer-name" aria-label={profile.name}>
          {chars.map((ch, idx) =>
            ch === ' ' ? (
              <span key={`sp-${idx}`} className="wm-space" aria-hidden="true">
                &nbsp;
              </span>
            ) : (
              <span key={`${ch}-${idx}`} className="wm-char" aria-hidden="true">
                {ch}
              </span>
            )
          )}
        </span>

        <div className="footer-row footer-anim">
          <nav className="footer-links" aria-label="Footer navigation">
            <a href="#about" onClick={(e) => onNavigate(e, 'about')}>About</a>
            <a href="#work" onClick={(e) => onNavigate(e, 'work')}>Work</a>
            <a href="#stack" onClick={(e) => onNavigate(e, 'stack')}>Stack</a>
            <a href="#journey" onClick={(e) => onNavigate(e, 'journey')}>Journey</a>
            <a href="#contact" onClick={(e) => onNavigate(e, 'contact')}>Contact</a>
          </nav>
          <span className="footer-copy">© 2026 {profile.name} · 8×8 Bayer Material</span>
        </div>
      </div>
    </footer>
  );
}
