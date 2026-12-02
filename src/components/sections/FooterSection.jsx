import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import BayerField from '../BayerField';
import { profile } from '../../data/profile';

gsap.registerPlugin(ScrollTrigger);

/**
 * The closing bookend: paper dissolves back into the deep theme color through
 * the same Bayer material the page opened with — the loop closes at the feet.
 */
export default function FooterSection({ hex, palette, sectionRef, onReplay, onNavigate }) {
  const innerRef = useRef(null);

  useLayoutEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;
    const ctx = gsap.context(() => {
      gsap.from('.footer-name', {
        autoAlpha: 0,
        y: 60,
        duration: 1.1,
        ease: 'power3.out',
        scrollTrigger: { trigger: sectionRef.current, start: 'top 70%' },
      });
      gsap.from('.footer-row > *', {
        autoAlpha: 0,
        y: 18,
        duration: 0.7,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: { trigger: sectionRef.current, start: 'top 55%' },
      });
    }, innerRef);
    return () => ctx.revert();
  }, [sectionRef]);

  return (
    <footer className="pf-footer" ref={sectionRef}>
      <BayerField hex={hex} palette={palette} variant="footer" hostRef={sectionRef} />
      <div className="container footer-inner" ref={innerRef}>
        <span className="footer-name">{profile.name}</span>
        <div className="footer-row">
          <span className="footer-meta">
            {profile.role} · {profile.location}
          </span>
          <div className="footer-links">
            <a href="#work" onClick={(e) => onNavigate(e, 'work')}>Work</a>
            <a href="#contact" onClick={(e) => onNavigate(e, 'contact')}>Contact</a>
            <a href={profile.github} target="_blank" rel="noreferrer">GitHub</a>
            <a href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
          </div>
          <button type="button" className="replay-btn" onClick={onReplay}>
            Back to Pixel ↑
          </button>
        </div>
        <div className="footer-row footer-fine">
          <span>© 2026 {profile.name}</span>
          <span>React · WebGL · GSAP · Lenis — one continuous dithered material</span>
        </div>
      </div>
    </footer>
  );
}