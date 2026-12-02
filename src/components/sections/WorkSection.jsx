import { useLayoutEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import BayerField from '../BayerField';
import { profile } from '../../data/profile';

gsap.registerPlugin(ScrollTrigger);

function WorkCard({ project, hex, palette, featured }) {
  const cardRef = useRef(null);

  return (
    <motion.article
      ref={cardRef}
      className={`work-card${featured ? ' featured' : ''}`}
      whileHover={{ y: -6 }}
      transition={{ type: 'spring', stiffness: 320, damping: 26 }}
    >
      <div className="work-window">
        <BayerField hex={hex} palette={palette} variant="card" hostRef={cardRef} />
        <span className="work-metric">{project.metric}</span>
        {project.meta && <span className="work-meta-chip">{project.meta}</span>}
      </div>
      <div className="work-body">
        <div className="work-top">
          <span className="card-tag">
            {project.id} / {project.type}
          </span>
          <motion.span className="work-arrow" aria-hidden="true" whileHover={{ x: 3, y: -3 }}>
            ↗
          </motion.span>
        </div>
        <h3>{project.title}</h3>
        <p>{project.desc}</p>
        <div className="stack-row">
          {project.stack.map((tech) => (
            <span className="stack-chip" key={tech}>
              {tech}
            </span>
          ))}
        </div>
      </div>
    </motion.article>
  );
}

export default function WorkSection({ hex, palette }) {
  const ref = useRef(null);
  const featured = profile.projects.find((p) => p.featured);
  const rest = profile.projects.filter((p) => !p.featured);

  useLayoutEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;
    const ctx = gsap.context(() => {
      gsap.from('.work-head > *', {
        autoAlpha: 0,
        y: 20,
        duration: 0.7,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: { trigger: ref.current, start: 'top 78%' },
      });
      gsap.from('.work-card', {
        autoAlpha: 0,
        y: 64,
        duration: 1.0,
        stagger: 0.14,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.work-grid', start: 'top 82%' },
      });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <section id="work" className="pf-section work-section" ref={ref}>
      <div className="container">
        <div className="section-head work-head">
          <span className="section-label">Selected Work</span>
          <span className="section-label">01 — 03</span>
        </div>
        <div className="work-grid">
          {featured && <WorkCard project={featured} hex={hex} palette={palette} featured />}
          {rest.map((project) => (
            <WorkCard key={project.id} project={project} hex={hex} palette={palette} />
          ))}
        </div>
      </div>
    </section>
  );
}