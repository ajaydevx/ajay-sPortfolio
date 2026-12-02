import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { profile } from '../../data/profile';
import { splitWords } from '../../utils/text';

gsap.registerPlugin(ScrollTrigger);

export default function AboutSection() {
  const ref = useRef(null);
  const statementRef = useRef(null);

  useLayoutEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;

    const ctx = gsap.context(() => {
      // Signature scroll effect: the statement "ink-fills" word by word
      const words = splitWords(statementRef.current);
      gsap.fromTo(
        words,
        { opacity: 0.16 },
        {
          opacity: 1,
          stagger: 0.05,
          ease: 'none',
          scrollTrigger: {
            trigger: statementRef.current,
            start: 'top 78%',
            end: 'bottom 42%',
            scrub: 0.6,
          },
        }
      );

      gsap.from('.about-label', {
        autoAlpha: 0,
        y: 16,
        duration: 0.7,
        ease: 'power3.out',
        scrollTrigger: { trigger: ref.current, start: 'top 80%' },
      });

      // Stat counters tick up once in view
      gsap.utils.toArray('.stat-value').forEach((el) => {
        const target = parseFloat(el.dataset.value);
        const decimals = parseInt(el.dataset.decimals || '0', 10);
        const suffix = el.dataset.suffix || '';
        const obj = { v: 0 };
        gsap.to(obj, {
          v: target,
          duration: 1.6,
          ease: 'power2.out',
          scrollTrigger: { trigger: el, start: 'top 88%', once: true },
          onUpdate: () => {
            el.textContent = obj.v.toFixed(decimals) + suffix;
          },
        });
      });

      gsap.from('.stat-cell', {
        autoAlpha: 0,
        y: 28,
        duration: 0.8,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.about-stats', start: 'top 85%' },
      });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <section id="about" className="pf-section about-section" ref={ref}>
      <div className="container">
        <div className="section-head about-label">
          <span className="section-label">About</span>
          <span className="section-label">{profile.location}</span>
        </div>
        <p className="about-statement" ref={statementRef}>
          {profile.summary}
        </p>
        <div className="about-stats">
          {profile.stats.map((stat) => (
            <div className="stat-cell" key={stat.label}>
              <span
                className="stat-value"
                data-value={stat.value}
                data-decimals={stat.decimals}
                data-suffix={stat.suffix}
              >
                {stat.value.toFixed(stat.decimals)}
                {stat.suffix}
              </span>
              <span className="stat-label">{stat.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}