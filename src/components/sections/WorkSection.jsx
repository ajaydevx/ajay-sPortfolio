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
  [12, 17, 29],
  [74, 85, 104],
  [160, 174, 192],
  [246, 248, 252],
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
    mixRgb(base, [6, 10, 18], 0.78),
    mixRgb(base, [10, 16, 28], 0.32),
    base,
    mixRgb(base, [255, 255, 255], 0.84),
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

  for (let y = 0; y < GRID; y++) {
    const fromBottom = 1.0 - y / (GRID - 1);
    for (let x = 0; x < GRID; x++) {
      const i = y * GRID + x;
      const luma = lumaData[i];
      const th = (BAYER_8X8[y & 7][x & 7] + 0.5) / 64.0;

      const waveLine = fromBottom * 0.86 + th * 0.24;
      const useColor = fill > 0.01 && fill * 1.15 > waveLine;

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
  const primaryUrl = project.url || project.repo;
  const primaryLabel = project.url ? 'Visit Live ↗' : 'View GitHub ↗';

  return (
    <div
      className="work-slot"
      ref={slotRef}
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
            <BayerProjectIcon project={project} hex={hex} active={hovered} />
            <div>
              <div className="card-tag">
                {project.id} / {String(total).padStart(2, '0')} · {project.type}
              </div>
              <h3 className="work-card-title">{project.title}</h3>
            </div>
          </div>

          <span className="work-badge">
            <span className="work-status-dot" aria-hidden="true" />
            <span>{project.meta || project.status}</span>
          </span>
        </div>

        <p className="work-card-copy">
          <strong>{project.lead}</strong> {project.desc}
        </p>

        <div className="work-meta-strip">
          <div className="work-meta-item">
            <span>Role</span>
            <strong>{project.role}</strong>
          </div>
          <div className="work-meta-item">
            <span>Highlight</span>
            <strong>{project.metric}</strong>
          </div>
          <div className="work-meta-item">
            <span>Year</span>
            <strong>{project.year}</strong>
          </div>
        </div>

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
                  GitHub ↗
                </a>
              )}
              <a
                className="work-btn-visit"
                href={primaryUrl}
                target="_blank"
                rel="noreferrer"
              >
                {primaryLabel}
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
    }, ref);

    const updateStackDepth = () => {
      const slots = slotRefs.current;
      if (window.innerWidth <= 680) {
        slots.forEach((slot) => {
          if (!slot) return;
          slot.style.transform = '';
          slot.style.opacity = '';
        });
        return;
      }

      for (let i = 0; i < slots.length - 1; i++) {
        const curr = slots[i];
        const next = slots[i + 1];
        if (!curr || !next) continue;
        const cTop = curr.getBoundingClientRect().top;
        const nTop = next.getBoundingClientRect().top;
        const progress = Math.max(0, Math.min(1, 1 - (nTop - cTop) / 380));
        const scale = 1 - progress * 0.055;
        const opacity = 1 - progress * 0.32;
        curr.style.transform = `scale(${scale.toFixed(4)})`;
        curr.style.opacity = opacity.toFixed(3);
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
