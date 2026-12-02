import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { profile } from '../../data/profile';
import { useLenis } from '../../utils/scrollContext';

gsap.registerPlugin(ScrollTrigger);

function MarqueeRow({ items, reverse, outline }) {
  const doubled = [...items, ...items];
  return (
    <div className={`marquee-row${reverse ? ' reverse' : ''}${outline ? ' outline' : ''}`}>
      <div className="marquee-track">
        {doubled.map((skill, i) => (
          <span className="marquee-item" key={`${skill}-${i}`}>
            {skill}
            <span className="marquee-dot" aria-hidden="true" />
          </span>
        ))}
      </div>
    </div>
  );
}

export default function SkillsSection() {
  const ref = useRef(null);
  const lenisRef = useLenis();

  useLayoutEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;

    const ctx = gsap.context(() => {
      gsap.from('.stack-head > *', {
        autoAlpha: 0,
        y: 20,
        duration: 0.7,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: { trigger: ref.current, start: 'top 78%' },
      });
      gsap.from('.skill-group', {
        autoAlpha: 0,
        y: 44,
        duration: 0.9,
        stagger: 0.12,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.skill-groups', start: 'top 84%' },
      });
    }, ref);

    // Scroll-velocity skew: the marquees lean into your momentum (Lenis-driven)
    const rows = ref.current.querySelectorAll('.marquee-row');
    const setters = Array.from(rows).map((row) =>
      gsap.quickTo(row, 'skewY', { duration: 0.5, ease: 'power3.out' })
    );
    const onScroll = ({ velocity }) => {
      const lean = gsap.utils.clamp(-5, 5, velocity * 0.22);
      setters.forEach((set) => set(lean));
    };
    // Lenis is created in App's effect (after children mount) — attach when ready
    let cancelled = false;
    let attached = null;
    const tryAttach = () => {
      if (cancelled) return;
      const lenis = lenisRef?.current;
      if (lenis) {
        lenis.on('scroll', onScroll);
        attached = lenis;
      } else {
        requestAnimationFrame(tryAttach);
      }
    };
    tryAttach();

    return () => {
      cancelled = true;
      ctx.revert();
      attached?.off('scroll', onScroll);
    };
  }, [lenisRef]);

  return (
    <section id="stack" className="pf-section skills-section" ref={ref}>
      <div className="container">
        <div className="section-head stack-head">
          <span className="section-label">Stack</span>
          <span className="section-label">{profile.skills.length} technologies</span>
        </div>
      </div>

      <div className="marquee-block" aria-hidden="true">
        <MarqueeRow items={profile.skills} />
        <MarqueeRow items={[...profile.skills].reverse()} reverse outline />
      </div>

      <div className="container">
        <div className="skill-groups">
          {profile.skillGroups.map((group) => (
            <article className="skill-group" key={group.tag}>
              <span className="card-tag">{group.tag}</span>
              <h3>{group.title}</h3>
              <div className="stack-row">
                {group.items.map((item) => (
                  <span className="stack-chip" key={item}>
                    {item}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}