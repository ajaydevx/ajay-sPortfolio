import { memo, useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import MascotBot from './MascotBot';
import BayerField from './BayerField';
import AboutSection from './sections/AboutSection';
import WorkSection from './sections/WorkSection';
import SkillsSection from './sections/SkillsSection';
import JourneySection from './sections/JourneySection';
import ContactSection from './sections/ContactSection';
import FooterSection from './sections/FooterSection';
import DitherBand from './DitherBand';
import { profile } from '../data/profile';
import { DUR, EASE, prefersReducedMotion } from '../motion/tokens';
import { useLenis } from '../utils/scrollContext';
import { splitWords, EASE_EXPO } from '../utils/text';
import './Portfolio.css';

gsap.registerPlugin(ScrollTrigger);

const NAV = [
  { id: 'about', label: 'About' },
  { id: 'work', label: 'Work' },
  { id: 'stack', label: 'Stack' },
  { id: 'journey', label: 'Journey' },
  { id: 'contact', label: 'Contact' },
];

const HERO_BUTTERFLIES = [
  { id: 'b1', x: '12%', y: '24%', scale: 0.92, dur: '17s', delay: '-2s', flap: '0.42s' },
  { id: 'b2', x: '84%', y: '20%', scale: 0.76, dur: '21s', delay: '-7s', flap: '0.48s' },
  { id: 'b3', x: '20%', y: '70%', scale: 0.68, dur: '19s', delay: '-11s', flap: '0.45s' },
  { id: 'b4', x: '78%', y: '64%', scale: 0.88, dur: '23s', delay: '-4s', flap: '0.52s' },
  { id: 'b5', x: '52%', y: '16%', scale: 0.62, dur: '25s', delay: '-14s', flap: '0.5s' },
];

function getIstTime() {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date());
}

function Portfolio({ hex, palette, runwayRef, onReplay, onShuffle }) {
  const containerRef = useRef(null);
  const heroHostRef = useRef(null);
  const heroInnerRef = useRef(null);
  const heroTitleRef = useRef(null);
  const lowerRef = useRef(null);
  const footerRef = useRef(null);
  const linksRef = useRef(null);
  const pillRef = useRef(null);
  const pillInitRef = useRef(false);
  const introPlayedRef = useRef(false);
  const lenisRef = useLenis();

  const [activeNav, setActiveNav] = useState('about');
  const [navOverLight, setNavOverLight] = useState(false);
  const [istTime, setIstTime] = useState(getIstTime);
  const [entered, setEntered] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => setIstTime(getIstTime()), 10000);
    return () => window.clearInterval(id);
  }, []);

  // ── Scroll-truth entry gate (independent of WebGL availability) ──
  useEffect(() => {
    const runway = runwayRef?.current;
    if (!runway) return;
    const st = ScrollTrigger.create({
      trigger: runway,
      start: '81% top',
      onEnter: () => setEntered(true),
      onLeaveBack: () => setEntered(false),
    });
    return () => st.kill();
  }, [runwayRef]);

  // ── Active nav pill glide (GSAP) + resize sync ──
  useLayoutEffect(() => {
    const linksEl = linksRef.current;
    const pill = pillRef.current;
    if (!linksEl || !pill) return;
    const activeLink = linksEl.querySelector('a.is-active');
    if (!activeLink) return;

    const x = activeLink.offsetLeft;
    const width = activeLink.offsetWidth;
    if (!pillInitRef.current || prefersReducedMotion()) {
      gsap.set(pill, { x, width });
      pillInitRef.current = true;
    } else {
      gsap.to(pill, {
        x,
        width,
        duration: DUR.fast,
        ease: EASE.pill,
        overwrite: 'auto',
      });
    }
  }, [activeNav]);

  useEffect(() => {
    const linksEl = linksRef.current;
    const pill = pillRef.current;
    if (!linksEl || !pill || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => {
      const activeLink = linksEl.querySelector('a.is-active');
      if (!activeLink) return;
      gsap.set(pill, { x: activeLink.offsetLeft, width: activeLink.offsetWidth });
    });
    ro.observe(linksEl);
    return () => ro.disconnect();
  }, []);

  // ── Continuous entry: scrubbed fade, no binary pop ──
  useLayoutEffect(() => {
    const main = containerRef.current;
    const runway = runwayRef?.current;
    if (!main || !runway) return;

    const ctx = gsap.context(() => {
      gsap.set(main, { autoAlpha: 0, y: 36 });
      const isCoarse = window.matchMedia('(pointer: coarse)').matches && !prefersReducedMotion();
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: runway,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.4,
          ...(isCoarse
            ? {
                snap: {
                  snapTo: [0, 1],
                  duration: { min: 0.25, max: 0.5 },
                  delay: 0.06,
                  ease: 'power2.out',
                },
              }
            : {}),
        },
      });
      // Hold invisible through the flood, then rise continuously into place
      tl.to(main, { autoAlpha: 0, y: 36, duration: 0.68, ease: 'none' });
      tl.to(main, { autoAlpha: 1, y: 0, duration: 0.32, ease: 'power2.out' });
    });
    return () => ctx.revert();
  }, [runwayRef]);

  // ── Hero intro: plays once when the flood completes ──
  useEffect(() => {
    if (!entered || introPlayedRef.current) return;
    introPlayedRef.current = true;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const title = heroTitleRef.current;
    if (!title || reduce) return;

    const words = splitWords(title);
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: EASE_EXPO } });
      tl.from('.hero-eyebrow', { autoAlpha: 0, y: 18, duration: 0.7 })
        .from(words, { yPercent: 110, duration: 1.1, stagger: 0.045 }, '-=0.4')
        .from('.hero-meta > *', { autoAlpha: 0, y: 14, duration: 0.6, stagger: 0.08, clearProps: 'transform' }, '-=0.7')
        .from('.mascot-dock', { autoAlpha: 0, y: 30, duration: 0.8 }, '-=0.5');
    }, heroHostRef);
    return () => ctx.revert();
  }, [entered]);

  // ── Hero content holds steady while pinned, then drifts away on release ──
  useLayoutEffect(() => {
    const reduce = prefersReducedMotion();
    if (reduce) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: '#home',
          start: 'top top',
          end: 'bottom 70%',
          scrub: true,
        },
      });
      tl.to(heroInnerRef.current, { yPercent: 0, autoAlpha: 1, duration: 0.55, ease: 'none' })
        .to(heroInnerRef.current, { yPercent: -18, autoAlpha: 0, duration: 0.45, ease: 'power1.in' });
    }, containerRef);
    return () => ctx.revert();
  }, []);

  // ── Active nav section ──
  useEffect(() => {
    const sections = ['home', ...NAV.map((n) => n.id)]
      .map((id) => document.getElementById(id))
      .filter(Boolean);
    if (!sections.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.target.id !== 'home') {
            setActiveNav(entry.target.id);
          }
        });
      },
      { rootMargin: '-35% 0px -45% 0px', threshold: 0 }
    );
    sections.forEach((sec) => io.observe(sec));
    return () => io.disconnect();
  }, []);

  // ── Nav ink adapts: light world → dark ink, dither footer → light ink ──
  useEffect(() => {
    const check = () => {
      const lower = lowerRef.current?.getBoundingClientRect();
      const footer = footerRef.current?.getBoundingClientRect();
      if (!lower) return;
      setNavOverLight(lower.top <= 64 && (!footer || footer.top > 64));
    };
    check();
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    return () => {
      window.removeEventListener('scroll', check);
      window.removeEventListener('resize', check);
    };
  }, []);

  const goTo = (e, id) => {
    e.preventDefault();
    setMenuOpen(false);
    const lenis = lenisRef?.current;
    if (lenis) lenis.scrollTo(`#${id}`, { offset: -72, duration: 1.4 });
    else document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <main className={`main-world${entered ? ' entered' : ''}`} ref={containerRef}>
      <div className={`pf-nav-wrap${navOverLight ? ' over-light' : ''}`}>
        <div className="container">
          <nav className="pf-nav" aria-label="Primary">
            <div className="pf-brand-group">
              <button type="button" className="pf-brand" onClick={onReplay} title="Back to Bayer Hero">
                <span>AJAY</span>
              </button>
              <div className="pf-status" aria-label="Location and availability">
                <span className="pf-status-loc">VADODARA, IN · {istTime} IST</span>
                <span className="pf-status-sep" aria-hidden="true">·</span>
                <span className="pf-status-avail">
                  <span className="pf-live-dot" aria-hidden="true" />
                  <span>OPEN TO ROLES</span>
                </span>
              </div>
            </div>

            <div className="pf-links" ref={linksRef}>
              <span className="nav-pill-bg" ref={pillRef} aria-hidden="true" />
              {NAV.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => goTo(e, item.id)}
                  className={activeNav === item.id ? 'is-active' : ''}
                >
                  <span className="nav-label">{item.label}</span>
                </a>
              ))}
            </div>

            <a href="#contact" className="pf-action" onClick={(e) => goTo(e, 'contact')}>
              <span>Let&apos;s Talk</span>
              <span aria-hidden="true">↗</span>
            </a>

            <button
              type="button"
              className={`pf-burger${menuOpen ? ' is-open' : ''}`}
              aria-expanded={menuOpen}
              aria-controls="pf-mobile-drawer"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              onClick={() => setMenuOpen((o) => !o)}
            >
              <span aria-hidden="true" />
              <span aria-hidden="true" />
            </button>
          </nav>

          <div
            id="pf-mobile-drawer"
            className={`pf-mobile-drawer${menuOpen ? ' is-open' : ''}`}
            aria-hidden={!menuOpen}
          >
            <div className="pf-mobile-drawer-inner">
              {NAV.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  tabIndex={menuOpen ? 0 : -1}
                  onClick={(e) => goTo(e, item.id)}
                  className={activeNav === item.id ? 'is-active' : ''}
                >
                  <span>{item.label}</span>
                  <span className="pf-mobile-arrow" aria-hidden="true">↗</span>
                </a>
              ))}
              <a
                href="#contact"
                tabIndex={menuOpen ? 0 : -1}
                className="pf-mobile-cta"
                onClick={(e) => goTo(e, 'contact')}
              >
                <span>Let&apos;s Talk</span>
                <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      <div id="home" className="pf-hero-pin">
        <div className="pf-hero-stage">
          <section className="pf-hero" ref={heroHostRef}>
            <BayerField hex={hex} palette={palette} variant="hero" hostRef={heroHostRef} />
            <div className="hero-butterflies" aria-hidden="true">
              {HERO_BUTTERFLIES.map((b) => (
                <span
                  key={b.id}
                  className="hero-butterfly"
                  style={{
                    '--bx': b.x,
                    '--by': b.y,
                    '--bscale': b.scale,
                    '--bdur': b.dur,
                    '--bdelay': b.delay,
                    '--bflap': b.flap,
                  }}
                >
                  <svg viewBox="0 0 32 24" width="28" height="21" fill="none">
                    <g className="bf-wing bf-left">
                      <path
                        d="M15.5 12C11.5 4.2 3.8 2.2 2.2 6.8C0.8 10.6 5.6 13.8 11.4 13.6C6.4 15.2 4.2 19.2 6.8 21.4C9.5 23.6 14 19.6 15.5 14.5"
                        fill="currentColor"
                        fillOpacity="0.24"
                        stroke="currentColor"
                        strokeWidth="1.2"
                        strokeLinejoin="round"
                      />
                    </g>
                    <g className="bf-wing bf-right">
                      <path
                        d="M16.5 12C20.5 4.2 28.2 2.2 29.8 6.8C31.2 10.6 26.4 13.8 20.6 13.6C25.6 15.2 27.8 19.2 25.2 21.4C22.5 23.6 18 19.6 16.5 14.5"
                        fill="currentColor"
                        fillOpacity="0.24"
                        stroke="currentColor"
                        strokeWidth="1.2"
                        strokeLinejoin="round"
                      />
                    </g>
                    <line
                      x1="16"
                      y1="7"
                      x2="16"
                      y2="18.5"
                      stroke="currentColor"
                      strokeWidth="1.3"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              ))}
            </div>
            <div className="container pf-hero-inner" ref={heroInnerRef}>
              <p className="hero-eyebrow">
                {profile.name} · {profile.role} · Gujarat, IN
              </p>
              <h1 className="hero-title" ref={heroTitleRef}>
                I build and scale web products with the MERN stack and AI — from first pixel to production.
              </h1>
              <div className="hero-meta">
                <span className="hero-meta-chip">
                  <svg className="pill-ico" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path d="M8 2L14 5.2L8 8.4L2 5.2L8 2Z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
                    <path d="M2 8.2L8 11.4L14 8.2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M2 11.2L8 14.4L14 11.2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <span>MERN · MongoDB · AI</span>
                </span>
                <span className="hero-meta-chip">
                  <svg className="pill-ico" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path d="M1.5 6L8 3L14.5 6L8 9L1.5 6Z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
                    <path d="M4 7.3V11.2C4 12.2 5.8 13 8 13C10.2 13 12 12.2 12 11.2V7.3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
                  </svg>
                  <span>BCA · 8.8 CGPA</span>
                </span>
                <span className="hero-meta-chip">
                  <svg className="pill-ico" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path d="M8 1.8L13 3.8V7.6C13 10.9 10.8 13.5 8 14.4C5.2 13.5 3 10.9 3 7.6V3.8L8 1.8Z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
                    <path d="M5.7 8.1L7.3 9.7L10.5 6.4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <span>Microsoft Certified · AI &amp; Cloud</span>
                </span>
                <a
                  href="#contact"
                  className="hero-meta-chip is-cta"
                  onClick={(e) => goTo(e, 'contact')}
                >
                  <svg className="pill-ico" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <rect x="2" y="3.2" width="12" height="9.6" rx="2" stroke="currentColor" strokeWidth="1.3" />
                    <path d="M2.6 4.4L8 8.4L13.4 4.4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <span>Let&apos;s Connect</span>
                  <svg className="pill-ico pill-arrow" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path d="M4.5 11.5L11.5 4.5M11.5 4.5H6M11.5 4.5V10" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </a>
              </div>
            </div>
            <MascotBot isLight hex={hex} onShuffle={onShuffle} />
          </section>
        </div>
      </div>

      <div className="pf-lower-world" ref={lowerRef}>
        <AboutSection />
        <DitherBand hex={hex} palette={palette} />
        <WorkSection hex={hex} palette={palette} />
        <SkillsSection />
        <DitherBand hex={hex} palette={palette} />
        <JourneySection />
        <ContactSection />
      </div>

      <FooterSection
        hex={hex}
        palette={palette}
        sectionRef={footerRef}
        onReplay={onReplay}
        onNavigate={goTo}
      />
    </main>
  );
}

export default memo(Portfolio);