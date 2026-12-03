import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import folderIconUrl from '../../assets/folericon.png';
import jacketIconUrl from '../../assets/jscketicon.jpg';
import assistantIconUrl from '../../assets/desktop asistent.png';
import { profile } from '../../data/profile';
import { DUR, EASE, TRIGGER, prefersReducedMotion } from '../../motion/tokens';

gsap.registerPlugin(ScrollTrigger);

const GRID = 64;

const ICON_SOURCES = {
  resume: folderIconUrl,
  jacket: jacketIconUrl,
  assistant: assistantIconUrl,
};

const BAYER_8X8 = [
  [0, 32, 8, 40, 2, 34, 10, 42],
  [48, 16, 56, 24, 50, 18, 58, 26],
  [12, 44, 4, 36, 14, 46, 6, 38],
  [60, 28, 52, 20, 62, 30, 54, 22],
  [3, 35, 11, 43, 1, 33, 9, 41],
  [51, 19, 59, 27, 49, 17, 57, 25],
  [15, 47, 7, 39, 13, 45, 5, 37],
  [63, 31, 55, 23, 61, 29, 53, 21],
];

const BW_RAMP = [
  [28, 35, 49],
  [76, 86, 104],
  [148, 160, 178],
  [222, 228, 236],
];

function hexToRgb(hex) {
  const h = (hex || '#3d5a80').replace('#', '');
  if (h.length !== 6) return [61, 90, 128];
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16),
  ];
}

function mixRgb(a, b, t) {
  return [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t),
  ];
}

function buildColorRamp(hex) {
  const base = hexToRgb(hex);
  return [
    mixRgb(base, [18, 24, 38], 0.42),      // Mid-dark shadow (never crushed black)
    mixRgb(base, [28, 36, 54], 0.16),      // Rich mid-low tone
    mixRgb(base, [255, 255, 255], 0.16),   // Vibrant mid-high tone
    mixRgb(base, [255, 255, 255], 0.44),   // Soft highlight (never blown-out white)
  ];
}

function extractLumaFromImage(img, zoom = 1.0, contrast = 1.15) {
  const c = document.createElement('canvas');
  c.width = GRID;
  c.height = GRID;
  const ctx = c.getContext('2d');

  const minSide = Math.min(img.naturalWidth, img.naturalHeight);
  const cropSize = minSide / zoom;
  const sx = (img.naturalWidth - cropSize) / 2;
  const sy = (img.naturalHeight - cropSize) / 2;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, GRID, GRID);
  ctx.drawImage(img, sx, sy, cropSize, cropSize, 0, 0, GRID, GRID);

  const raw = ctx.getImageData(0, 0, GRID, GRID).data;
  const luma = new Float32Array(GRID * GRID);
  for (let i = 0; i < GRID * GRID; i++) {
    const r = raw[i * 4] / 255;
    const g = raw[i * 4 + 1] / 255;
    const b = raw[i * 4 + 2] / 255;
    let y = 0.299 * r + 0.587 * g + 0.114 * b;
    y = Math.max(0, Math.min(1, (y - 0.5) * contrast + 0.5));
    luma[i] = y;
  }
  return luma;
}

function buildCenterDarkLuma() {
  const luma = new Float32Array(GRID * GRID);
  for (let y = 0; y < GRID; y++) {
    for (let x = 0; x < GRID; x++) {
      const nx = (x / (GRID - 1)) * 2 - 1;
      const ny = (y / (GRID - 1)) * 2 - 1;
      const dist = Math.hypot(nx, ny) / Math.SQRT2;
      luma[y * GRID + x] = Math.max(0.02, Math.min(0.98, Math.pow(dist, 1.15) * 0.94 + 0.04));
    }
  }
  return luma;
}

const CENTER_DARK_LUMA = buildCenterDarkLuma();

function renderBayerIcon(ctx, lumaData, fill, themeRamp) {
  const out = ctx.createImageData(GRID, GRID);
  const data = out.data;
  const easedFill =
    fill < 0.5 ? 2 * fill * fill : 1 - Math.pow(-2 * fill + 2, 2) / 2;

  for (let y = 0; y < GRID; y++) {
    const fromBottom = 1.0 - y / (GRID - 1);
    for (let x = 0; x < GRID; x++) {
      const i = y * GRID + x;
      const luma = lumaData[i];
      const th = (BAYER_8X8[y & 7][x & 7] + 0.5) / 64.0;

      const waveLine = fromBottom * 0.86 + th * 0.24;
      const useColor = easedFill > 0.01 && easedFill * 1.15 > waveLine;

      const level = Math.min(3, Math.max(0, Math.floor(luma * 3.15 + (th - 0.12))));
      const rgb = useColor ? themeRamp[level] : BW_RAMP[level];

      const px = i * 4;
      data[px] = rgb[0];
      data[px + 1] = rgb[1];
      data[px + 2] = rgb[2];
      data[px + 3] = 255;
    }
  }

  ctx.putImageData(out, 0, 0);
}

function BayerProjectIcon({ project, hex, active }) {
  const canvasRef = useRef(null);
  const stateRef = useRef({
    luma: project.iconKey === 'bayer' ? CENTER_DARK_LUMA : null,
    fill: 0,
    targetFill: 0,
    ramp: buildColorRamp(hex),
    rafId: 0,
    lastFrame: 0,
    wake: () => {},
  });

  useEffect(() => {
    const src = ICON_SOURCES[project.iconKey];
    if (!src) {
      stateRef.current.luma = CENTER_DARK_LUMA;
      stateRef.current.wake();
      return;
    }

    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (cancelled) return;
      stateRef.current.luma = extractLumaFromImage(img, project.cropZoom, project.contrast);
      stateRef.current.wake();
    };
    img.onerror = () => {
      if (cancelled) return;
      stateRef.current.luma = CENTER_DARK_LUMA;
      stateRef.current.wake();
    };
    img.src = src;

    return () => {
      cancelled = true;
    };
  }, [project.iconKey, project.cropZoom, project.contrast]);

  useEffect(() => {
    stateRef.current.ramp = buildColorRamp(hex);
    stateRef.current.wake();
  }, [hex]);

  useEffect(() => {
    stateRef.current.targetFill = active ? 1 : 0;
    stateRef.current.wake();
  }, [active]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const st = stateRef.current;

    const draw = () => {
      if (!st.luma) return;
      renderBayerIcon(ctx, st.luma, st.fill, st.ramp);
    };

    const tick = (now) => {
      st.rafId = 0;
      if (prefersReducedMotion()) {
        st.fill = st.targetFill;
        draw();
        return;
      }

      if (now - st.lastFrame < 30) {
        st.rafId = requestAnimationFrame(tick);
        return;
      }
      st.lastFrame = now;

      st.fill += (st.targetFill - st.fill) * 0.14;
      if (Math.abs(st.targetFill - st.fill) < 0.004) {
        st.fill = st.targetFill;
      }

      draw();

      if (Math.abs(st.targetFill - st.fill) > 0.001) {
        st.rafId = requestAnimationFrame(tick);
      }
    };

    st.wake = () => {
      if (prefersReducedMotion()) {
        st.fill = st.targetFill;
        draw();
        return;
      }
      if (!st.rafId) {
        st.rafId = requestAnimationFrame(tick);
      }
    };

    st.wake();

    return () => {
      if (st.rafId) cancelAnimationFrame(st.rafId);
      st.rafId = 0;
    };
  }, []);

  return (
    <div className="work-bayer-icon" aria-hidden="true">
      <canvas ref={canvasRef} width={GRID} height={GRID} />
    </div>
  );
}

function WorkCard({ project, hex, index, total, slotRef }) {
  const [hovered, setHovered] = useState(false);
  const [inView, setInView] = useState(false);
  const localSlotRef = useRef(null);
  const primaryUrl = project.url || project.repo;
  const primaryLabel = project.url ? 'Visit Live' : 'View GitHub';

  useEffect(() => {
    const el = localSlotRef.current;
    if (!el || !window.matchMedia('(pointer: coarse)').matches) return;
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: '-25% 0px -35% 0px', threshold: 0.1 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      className="work-slot"
      ref={(el) => {
        localSlotRef.current = el;
        slotRef(el);
      }}
      style={{ '--i': index }}
    >
      <article
        className="work-card"
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
      >
        <div className="work-card-top">
          <div className="work-icon-heading">
            <BayerProjectIcon project={project} hex={hex} active={hovered || inView} />
            <div>
              <div className="card-tag">
                {project.id} / {String(total).padStart(2, '0')} · {project.type}
              </div>
              <h3 className="work-card-title">{project.title}</h3>
              <div className="work-inline-meta">
                <span>{project.role}</span>
                <span className="work-meta-dot" aria-hidden="true">·</span>
                <span>{project.year}</span>
                <span className="work-meta-dot" aria-hidden="true">·</span>
                <span className="work-meta-highlight">{project.metric}</span>
              </div>
            </div>
          </div>

          <span className={`work-badge${project.status === 'Live' ? ' is-live' : ''}`}>
            {project.status === 'Live' ? (
              <span className="work-status-dot" aria-hidden="true" />
            ) : (
              <svg className="work-badge-ico" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <circle cx="7" cy="7" r="5.2" stroke="currentColor" strokeWidth="1.25" />
                <path d="M4.6 7.1L6.3 8.8L9.6 5.4" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
            <span>{project.meta || project.status}</span>
          </span>
        </div>

        <p className="work-card-lead">{project.lead}</p>

        <ul className="work-points">
          {project.points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>

        <div className="work-card-bottom">
          <div className="stack-row">
            {project.stack.map((tech) => (
              <span className="stack-chip" key={tech}>
                {tech}
              </span>
            ))}
          </div>

          {primaryUrl && (
            <div className="work-actions">
              {project.url && project.repo && (
                <a
                  className="work-btn-ghost"
                  href={project.repo}
                  target="_blank"
                  rel="noreferrer"
                >
                  <span>GitHub</span>
                  <svg className="btn-ico" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path d="M4.5 11.5L11.5 4.5M11.5 4.5H6M11.5 4.5V10" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </a>
              )}
              <a
                className="work-btn-visit"
                href={primaryUrl}
                target="_blank"
                rel="noreferrer"
              >
                <span>{primaryLabel}</span>
                <svg className="btn-ico" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path d="M4.5 11.5L11.5 4.5M11.5 4.5H6M11.5 4.5V10" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </a>
            </div>
          )}
        </div>
      </article>
    </div>
  );
}

export default function WorkSection({ hex }) {
  const ref = useRef(null);
  const slotRefs = useRef([]);
  const projects = profile.projects;

  useLayoutEffect(() => {
    const reduce = prefersReducedMotion();
    if (reduce) return;

    const ctx = gsap.context(() => {
      gsap.from('.work-head > *', {
        autoAlpha: 0,
        y: 20,
        duration: DUR.base,
        stagger: 0.08,
        ease: EASE.out,
        scrollTrigger: { trigger: ref.current, start: TRIGGER.std },
      });

      slotRefs.current.forEach((slot) => {
        if (!slot) return;
        const card = slot.querySelector('.work-card');
        if (!card) return;
        gsap.from(card, {
          autoAlpha: 0,
          y: 28,
          duration: DUR.base,
          ease: EASE.settle,
          scrollTrigger: { trigger: slot, start: TRIGGER.early, once: true },
          clearProps: 'transform,opacity',
        });
      });
    }, ref);

    const setters = slotRefs.current.map((slot) =>
      slot
        ? {
            scale: gsap.quickTo(slot, 'scale', { duration: 0.35, ease: EASE.out }),
            opacity: gsap.quickTo(slot, 'opacity', { duration: 0.35, ease: EASE.out }),
            y: gsap.quickTo(slot, 'y', { duration: 0.35, ease: EASE.out }),
          }
        : null
    );

    const updateStackDepth = () => {
      const slots = slotRefs.current;
      const isMobile = window.innerWidth <= 680;
      const range = isMobile ? 260 : 380;
      const scaleAmt = isMobile ? 0.032 : 0.045;
      const opacityAmt = isMobile ? 0.16 : 0.22;
      const yAmt = isMobile ? 4 : 8;

      for (let i = 0; i < slots.length - 1; i++) {
        const curr = slots[i];
        const next = slots[i + 1];
        const set = setters[i];
        if (!curr || !next || !set) continue;
        const cTop = curr.getBoundingClientRect().top;
        const nTop = next.getBoundingClientRect().top;
        const raw = Math.max(0, Math.min(1, 1 - (nTop - cTop) / range));
        const eased = 1 - Math.pow(1 - raw, 2.2);
        set.scale(1 - eased * scaleAmt);
        set.opacity(1 - eased * opacityAmt);
        set.y(-eased * yAmt);
      }
    };

    window.addEventListener('scroll', updateStackDepth, { passive: true });
    window.addEventListener('resize', updateStackDepth);
    updateStackDepth();

    return () => {
      ctx.revert();
      window.removeEventListener('scroll', updateStackDepth);
      window.removeEventListener('resize', updateStackDepth);
    };
  }, []);

  return (
    <section id="work" className="pf-section work-section" ref={ref}>
      <div className="container">
        <div className="section-head work-head">
          <h2 className="section-label">Selected Work</h2>
          <span className="section-label">01 — {String(projects.length).padStart(2, '0')}</span>
        </div>

        <div className="work-stack-track">
          {projects.map((project, idx) => (
            <WorkCard
              key={project.id}
              project={project}
              hex={hex}
              index={idx}
              total={projects.length}
              slotRef={(el) => {
                slotRefs.current[idx] = el;
              }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
