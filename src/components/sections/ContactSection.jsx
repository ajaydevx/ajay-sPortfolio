import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { profile } from '../../data/profile';
import { DUR, EASE, prefersReducedMotion } from '../../motion/tokens';
import { splitWords, EASE_EXPO } from '../../utils/text';

gsap.registerPlugin(ScrollTrigger);

function MagneticLink({ href, children, primary, external }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    const qx = gsap.quickTo(el, 'x', { duration: 0.4, ease: EASE.out });
    const qy = gsap.quickTo(el, 'y', { duration: 0.4, ease: EASE.out });
    const qs = gsap.quickTo(el, 'scale', { duration: 0.2, ease: EASE.out });

    const onMove = (e) => {
      const rect = el.getBoundingClientRect();
      qx((e.clientX - rect.left - rect.width / 2) * 0.28);
      qy((e.clientY - rect.top - rect.height / 2) * 0.34);
    };
    const onDown = () => qs(0.96);
    const onUp = () => qs(1);
    const onLeave = () => {
      qx(0);
      qy(0);
      qs(1);
    };

    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointerleave', onLeave);

    return () => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointerup', onUp);
      el.removeEventListener('pointerleave', onLeave);
      gsap.killTweensOf(el);
    };
  }, []);

  return (
    <a
      ref={ref}
      href={href}
      className={`contact-link${primary ? ' primary' : ''}`}
      {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
    >
      {children}
    </a>
  );
}

export default function ContactSection() {
  const ref = useRef(null);
  const titleRef = useRef(null);
  const chipRef = useRef(null);
  const chipInitRef = useRef(false);
  const [copied, setCopied] = useState(false);
  const [label, setLabel] = useState('Copy');

  useLayoutEffect(() => {
    if (!chipInitRef.current) {
      chipInitRef.current = true;
      return;
    }
    const nextLabel = copied ? 'Copied' : 'Copy';
    if (prefersReducedMotion() || !chipRef.current) {
      setLabel(nextLabel);
      return;
    }
    const el = chipRef.current;
    gsap.killTweensOf(el);
    const tl = gsap.timeline();
    tl.to(el, {
      y: -6,
      autoAlpha: 0,
      duration: DUR.tap,
      ease: EASE.out,
      onComplete: () => setLabel(nextLabel),
    }).fromTo(
      el,
      { y: 6, autoAlpha: 0 },
      { y: 0, autoAlpha: 1, duration: DUR.tap, ease: EASE.out }
    );
    return () => tl.kill();
  }, [copied]);

  useLayoutEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;
    const ctx = gsap.context(() => {
      const words = splitWords(titleRef.current);
      gsap.from(words, {
        yPercent: 110,
        duration: 1.0,
        stagger: 0.05,
        ease: EASE_EXPO,
        scrollTrigger: { trigger: ref.current, start: 'top 74%' },
      });
      gsap.from('.contact-actions > *, .contact-sub > *', {
        autoAlpha: 0,
        y: 22,
        duration: 0.7,
        stagger: 0.07,
        ease: 'power3.out',
        scrollTrigger: { trigger: ref.current, start: 'top 66%' },
      });
    }, ref);
    return () => ctx.revert();
  }, []);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard unavailable — the mailto link still works */
    }
  };

  return (
    <section id="contact" className="pf-section contact-section" ref={ref}>
      <div className="container">
        <span className="section-label">Get in touch</span>
        <h2 className="contact-title" ref={titleRef}>
          Let&apos;s build something tactile together.
        </h2>
        <div className="contact-sub">
          <p className="contact-note">
            Open to full-stack roles and freelance products. Based in Vadodara —
            working everywhere.
          </p>
          <button type="button" className="copy-email" onClick={copyEmail}>
            <span className="copy-email-text">{profile.email}</span>
            <span ref={chipRef} className="copy-email-state">
              {label}
            </span>
          </button>
        </div>
        <div className="contact-actions">
          <MagneticLink href={profile.emailHref} primary>
            Email me <span aria-hidden="true">↗</span>
          </MagneticLink>
          <MagneticLink href={profile.linkedin} external>
            LinkedIn
          </MagneticLink>
          <MagneticLink href={profile.github} external>
            GitHub
          </MagneticLink>
          <MagneticLink href={profile.phoneHref}>{profile.phone}</MagneticLink>
        </div>
      </div>
    </section>
  );
}