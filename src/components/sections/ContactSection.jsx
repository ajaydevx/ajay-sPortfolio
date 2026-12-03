import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { profile } from '../../data/profile';
import { DUR, EASE, TRIGGER, prefersReducedMotion } from '../../motion/tokens';
import { splitWords, EASE_EXPO } from '../../utils/text';

gsap.registerPlugin(ScrollTrigger);

function getIstClock() {
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  })
    .format(new Date())
    .toUpperCase();
}

function CopyIcon() {
  return (
    <svg className="ch-ico" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <rect x="5.2" y="5.2" width="8.3" height="8.3" rx="1.8" stroke="currentColor" strokeWidth="1.35" />
      <path d="M10.8 5.2V3.8C10.8 2.9 10.1 2.2 9.2 2.2H3.8C2.9 2.2 2.2 2.9 2.2 3.8V9.2C2.2 10.1 2.9 10.8 3.8 10.8H5.2" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg className="ch-ico" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M3.2 8.4L6.4 11.6L12.8 4.8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ArrowUpRightIcon() {
  return (
    <svg className="ch-ico" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M4.5 11.5L11.5 4.5M11.5 4.5H6M11.5 4.5V10" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function ContactSection() {
  const ref = useRef(null);
  const titleRef = useRef(null);
  const ctaRef = useRef(null);
  const [copied, setCopied] = useState(false);
  const [istClock, setIstClock] = useState(getIstClock);

  useEffect(() => {
    const id = window.setInterval(() => setIstClock(getIstClock()), 30000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const el = ctaRef.current;
    if (!el || prefersReducedMotion() || window.matchMedia('(pointer: coarse)').matches) return;

    const qx = gsap.quickTo(el, 'x', { duration: 0.35, ease: EASE.out });
    const qy = gsap.quickTo(el, 'y', { duration: 0.35, ease: EASE.out });
    const qs = gsap.quickTo(el, 'scale', { duration: 0.2, ease: EASE.out });

    const onMove = (e) => {
      const r = el.getBoundingClientRect();
      qx(Math.max(-10, Math.min(10, (e.clientX - (r.left + r.width / 2)) * 0.24)));
      qy(Math.max(-7, Math.min(7, (e.clientY - (r.top + r.height / 2)) * 0.24)));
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

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      const words = splitWords(titleRef.current);
      gsap.from(words, {
        yPercent: 110,
        duration: 1.0,
        stagger: 0.05,
        ease: EASE_EXPO,
        scrollTrigger: { trigger: ref.current, start: TRIGGER.std },
      });
      gsap.from('.contact-reveal', {
        autoAlpha: 0,
        y: 22,
        duration: DUR.base,
        stagger: 0.07,
        ease: EASE.out,
        scrollTrigger: { trigger: ref.current, start: TRIGGER.late },
        clearProps: 'transform,opacity',
      });
    }, ref);
    return () => ctx.revert();
  }, []);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = profile.email;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };

  return (
    <section id="contact" className="pf-section contact-section" ref={ref}>
      <div className="container">
        <div className="contact-grid">
          <div className="contact-left">
            <div className="contact-status contact-reveal">
              <span className="contact-status-pulse" aria-hidden="true" />
              <span>Available for SWE &amp; Frontend roles</span>
              <span className="contact-status-sep" aria-hidden="true">·</span>
              <span className="contact-status-clock">{istClock} IST</span>
            </div>

            <h2 className="contact-title" ref={titleRef}>
              Let&apos;s build something tactile together.
            </h2>

            <p className="contact-note contact-reveal">
              Based in Vadodara, Gujarat — collaborating remotely across India and worldwide on
              full-stack MERN products, React interfaces, and creative web systems.
            </p>

            <div className="contact-cta-row contact-reveal">
              <button
                ref={ctaRef}
                type="button"
                className={`bayer-cta${copied ? ' is-copied' : ''}`}
                onClick={copyEmail}
              >
                <span className="bayer-cta-fill" aria-hidden="true" />
                <span className="bayer-cta-label" aria-live="polite">
                  <span>{copied ? 'Email Copied' : 'Copy Email Address'}</span>
                  {copied ? <CheckIcon /> : <CopyIcon />}
                </span>
              </button>

              <a
                className="direct-mail-link"
                href={`${profile.emailHref}?subject=Hello%20Ajay`}
              >
                <span>Or open mail app</span>
                <ArrowUpRightIcon />
              </a>
            </div>
          </div>

          <div className="contact-right contact-reveal" aria-label="Direct contact channels">
            <div className="channels-eyebrow">Direct Channels</div>
            <ul className="channels-list">
              <li className="channel-item">
                <button type="button" className="channel-link" onClick={copyEmail}>
                  <span className="channel-name">
                    <svg className="ch-ico" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                      <rect x="2" y="3.2" width="12" height="9.6" rx="2" stroke="currentColor" strokeWidth="1.3" />
                      <path d="M2.6 4.4L8 8.4L13.4 4.4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <span>Email</span>
                  </span>
                  <span className="channel-val">{copied ? 'Copied to clipboard' : profile.email}</span>
                  <span className="channel-arrow">{copied ? <CheckIcon /> : <CopyIcon />}</span>
                </button>
              </li>

              <li className="channel-item">
                <a className="channel-link" href={profile.phoneHref}>
                  <span className="channel-name">
                    <svg className="ch-ico" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                      <path d="M4.2 2.4H6.4L7.4 5.2L5.9 6.3C6.7 7.9 8.1 9.3 9.7 10.1L10.8 8.6L13.6 9.6V11.8C13.6 12.7 12.9 13.4 12 13.4C6.8 13.1 2.9 9.2 2.6 4C2.6 3.1 3.3 2.4 4.2 2.4Z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
                    </svg>
                    <span>Phone</span>
                  </span>
                  <span className="channel-val">{profile.phone}</span>
                  <span className="channel-arrow"><ArrowUpRightIcon /></span>
                </a>
              </li>

              <li className="channel-item">
                <a
                  className="channel-link"
                  href={profile.github}
                  target="_blank"
                  rel="noreferrer"
                >
                  <span className="channel-name">
                    <svg className="ch-ico" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                      <path d="M6 12.6C3.2 13.5 3.2 11.2 2 10.8M10 14V11.8C10.1 11.1 9.8 10.4 9.3 9.9C11.3 9.7 13.4 8.9 13.4 5.5C13.4 4.6 13.1 3.8 12.5 3.2C12.8 2.4 12.7 1.6 12.4 0.9C12.4 0.9 11.6 0.7 9.9 1.8C8.6 1.5 7.2 1.5 5.9 1.8C4.2 0.7 3.4 0.9 3.4 0.9C3.1 1.6 3 2.4 3.3 3.2C2.7 3.8 2.4 4.6 2.4 5.5C2.4 8.9 4.5 9.7 6.5 9.9C6 10.4 5.8 11.1 5.9 11.8V14" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <span>GitHub</span>
                  </span>
                  <span className="channel-val">@ajaydevx</span>
                  <span className="channel-arrow"><ArrowUpRightIcon /></span>
                </a>
              </li>

              <li className="channel-item">
                <a
                  className="channel-link"
                  href={profile.linkedin}
                  target="_blank"
                  rel="noreferrer"
                >
                  <span className="channel-name">
                    <svg className="ch-ico" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                      <rect x="2.2" y="2.2" width="11.6" height="11.6" rx="2.4" stroke="currentColor" strokeWidth="1.3" />
                      <path d="M5.2 7.2V11.2M5.2 5V5.1M8 11.2V7.2M8 8.7C8 7.7 8.8 7.1 9.7 7.1C10.6 7.1 11.2 7.7 11.2 8.7V11.2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <span>LinkedIn</span>
                  </span>
                  <span className="channel-val">in/parmar-ajay</span>
                  <span className="channel-arrow"><ArrowUpRightIcon /></span>
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
