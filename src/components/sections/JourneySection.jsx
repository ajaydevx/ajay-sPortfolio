import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { profile } from '../../data/profile';

gsap.registerPlugin(ScrollTrigger);

// One true chronological sequence: school → degree → internship.
const TIMELINE = [
  ...profile.education.map((edu) => ({
    kind: 'education',
    date: edu.duration,
    title: edu.degree,
    subtitle: edu.institution,
    grade: edu.grade,
  })),
  ...profile.experience.map((job) => ({
    kind: 'experience',
    date: `${job.startDate} — ${job.endDate}`,
    title: job.jobTitle,
    subtitle: job.company,
    bullets: job.responsibilities,
  })),
];

export default function JourneySection() {
  const ref = useRef(null);

  useLayoutEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;

    const ctx = gsap.context(() => {
      gsap.from('.journey-head > *', {
        autoAlpha: 0,
        y: 20,
        duration: 0.7,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: { trigger: ref.current, start: 'top 78%' },
      });

      gsap.fromTo(
        '.timeline-line',
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          transformOrigin: 'top center',
          scrollTrigger: {
            trigger: '.timeline',
            start: 'top 75%',
            end: 'bottom 60%',
            scrub: 0.5,
          },
        }
      );

      gsap.utils.toArray('.timeline-entry').forEach((entry) => {
        gsap.from(entry, {
          autoAlpha: 0,
          x: -28,
          duration: 0.9,
          ease: 'power3.out',
          scrollTrigger: { trigger: entry, start: 'top 82%' },
        });
      });

      gsap.from('.journey-card', {
        autoAlpha: 0,
        y: 40,
        duration: 0.9,
        stagger: 0.12,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.journey-side', start: 'top 82%' },
      });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <section id="journey" className="pf-section journey-section" ref={ref}>
      <div className="container">
        <div className="section-head journey-head">
          <span className="section-label">Journey</span>
          <span className="section-label">2022 — 2025</span>
        </div>

        <div className="journey-grid">
          <div className="timeline">
            <span className="timeline-line" aria-hidden="true" />
            {TIMELINE.map((item) => (
              <article className="timeline-entry" key={item.title}>
                <span className="timeline-dot" aria-hidden="true" />
                <span className="card-tag">{item.date}</span>
                <h3>
                  {item.title}
                  {item.kind === 'experience' && (
                    <> · <span className="timeline-company">{item.subtitle}</span></>
                  )}
                </h3>
                {item.kind === 'education' ? (
                  <p className="timeline-sub">
                    {item.subtitle} · <span className="timeline-grade">{item.grade}</span>
                  </p>
                ) : (
                  <ul>
                    {item.bullets.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                )}
              </article>
            ))}
          </div>

          <div className="journey-side">
            {profile.certifications.map((cert) => (
              <article className="journey-card cert-card" key={cert.name}>
                <div className="journey-card-top">
                  <span className="card-tag">Certification</span>
                  <span className="cert-issuer">{cert.issuer}</span>
                </div>
                <h3>{cert.name}</h3>
              </article>
            ))}
            <article className="journey-card">
              <div className="journey-card-top">
                <span className="card-tag">Focus</span>
              </div>
              <h3>AI-assisted full-stack delivery</h3>
              <p>
                MERN · MongoDB · AI integration — shipping robust, scalable
                products across the whole lifecycle, from concept to maintenance.
              </p>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}