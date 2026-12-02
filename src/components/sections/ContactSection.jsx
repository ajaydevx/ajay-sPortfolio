import { useLayoutEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { profile } from '../../data/profile';
import { splitWords, EASE_EXPO } from '../../utils/text';

gsap.registerPlugin(ScrollTrigger);

function MagneticLink({ href, children, primary, external }) {
  const ref = useRef(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 260, damping: 18 });
  const sy = useSpring(y, { stiffness: 260, damping: 18 });

  const onMove = (e) => {
    const rect = ref.current.getBoundingClientRect();
    x.set((e.clientX - rect.left - rect.width / 2) * 0.28);
    y.set((e.clientY - rect.top - rect.height / 2) * 0.34);
  };
  const onLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.a
      ref={ref}
      href={href}
      className={`contact-link${primary ? ' primary' : ''}`}
      style={{ x: sx, y: sy }}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      whileTap={{ scale: 0.96 }}
      {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
    >
      {children}
    </motion.a>
  );
}

export default function ContactSection() {
  const ref = useRef(null);
  const titleRef = useRef(null);
  const [copied, setCopied] = useState(false);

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
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={copied ? 'copied' : 'copy'}
                className="copy-email-state"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
              >
                {copied ? 'Copied' : 'Copy'}
              </motion.span>
            </AnimatePresence>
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