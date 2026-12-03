<div align="center">

# ◼ AJAY — Bayer Pixel Portfolio

**A living, breathing portfolio rendered as one continuous dithered material.**
Move to feel the surface · Click to plant the seed · Scroll to flood the pixel into the portfolio.

[![React](https://img.shields.io/badge/React-19.1-61DAFB?logo=react&logoColor=black)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-7.1-646CFF?logo=vite&logoColor=white)](https://vite.dev)
[![WebGL](https://img.shields.io/badge/WebGL-Custom_GLCL-990000?logo=webgl&logoColor=white)](https://www.khronos.org/webgl/)
[![GSAP](https://img.shields.io/badge/GSAP-3.13-88CE02?logo=greensock&logoColor=black)](https://gsap.com)
[![Lenis](https://img.shields.io/badge/Lenis-1.3-000000)](https://lenis.darkroom.engineering)
[![Framer Motion](https://img.shields.io/badge/Framer_Motion-12-0055FF?logo=framer&logoColor=white)](https://motion.dev)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](https://github.com/ajaydevx/ajay-sPortfolio/pulls)

</div>

---

## ✨ What is this?

Most portfolios *display* pixels. This one **is** pixels.

A random image loads into a hand-written WebGL engine and gets printed as a plush,
3D-feeling **8×8 Bayer-dithered halftone**. Its dominant color is extracted live and
becomes the theme for the *entire site*. As you scroll, the camera zooms into a single
seed pixel and a **Bayer-ordered pixel flood** washes over the screen — landing you in
an editorial portfolio where every card, seam and the footer are rendered from the
**same dithered material**.

> No three.js. No textures of Bayer matrices. No static theme colors.
> One fullscreen quad, one draw call, one hex.

## 🎞 The Experience

1. **Load** → a random photo is dithered into a tactile halftone "plush" surface
2. **Hover** → a 3D dome swells under your cursor, leaving a 20-node memory-foam wake
3. **Click** → tactile ripples + the flood's *seed pixel* is planted where you clicked
4. **Shuffle** (or click the mascot 🤖) → new image, new dominant color — every surface morphs in sync
5. **Scroll** → accelerating zoom-into-pixel → Bayer pixel flood → solid theme color
6. **Explore** → About / Work / Stack / Journey / Contact, with dithered seams between sections
7. **Idle** → the GPU literally falls asleep (`ZZZ` in the HUD). 0% idle GPU cost.

## 🧠 How It Works

```
picsum.photos image ──► 72×72 downsample ──► 12-bit RGB histogram
        │                                        │
        │                              dominant color + seed pixel
        ▼                                        ▼
  WebGL texture                        HSL theme engine (one hex)
        │                                        │
        ▼                          ┌─────────────┼──────────────┐
  fragment.glsl (single pass)      ▼             ▼              ▼
  ┌─────────────────────────┐  CSS vars     BayerField      MascotBot
  │ 1. Plush heightfield    │  (paper/ink/  palettes        theme tint
  │    + analytic gradient  │   accent…)    (4 variants)
  │ 2. Zoom + chromatic     │
  │    dispersion           │      Lenis ⇄ GSAP ScrollTrigger
  │ 3. 8×8 Bayer print      │      (one ticker, one scroll clock)
  │ 4. Studio plush lighting│
  │ 5. Scroll pixel flood   │
  └─────────────────────────┘
```

### The shader, in five stages

| Stage | Technique |
|---|---|
| **Plush heightfield** | Cursor Gaussian dome + 20-node trail + 4 click ripples, summed **with their analytic gradients** — normals come free, no extra render passes |
| **Zoom & dispersion** | `zoom = 1 + scroll^2.2 × 2.6` toward the seed; gradient-driven refraction with per-channel RGB offsets (chromatic aberration) |
| **Bayer print** | Procedural 8×8 ordered-dither matrix (64 thresholds) built by recursion in GLSL; 4-shade quantization with theme-tinted shadows |
| **Plush lighting** | Blinn-Phong key + rim lights, Fresnel edge glow, micro-velvet grain, studio vignette |
| **Pixel flood** | Per-cell threshold = `distance(seed) + bayer × 0.36`; a wavefront sweeps with scroll while dots grow, morph **circle → square**, flash on ignition, and fuse into the solid theme color |

### One hex → the whole world

`colorEngine.js` extracts the dominant color (saturation-boosted, white-penalized
histogram), clamps it in HSL space, and derives `paper`, `ink`, `accent` roles from the
**same hue family**. These become CSS custom properties; every derived tone on the page
uses `color-mix()` — there is not a single hardcoded slate/white below the hero.

## ⚡ Performance Engineering

This site is fast *because it stops working when you do.*

| Technique | Detail |
|---|---|
| **Event-driven RAF** | Render loop only runs while there's pointer/scroll energy; sleeps fully when idle |
| **Post-flood shutdown** | Past the flood, the hero canvas is hidden & the loop halts — 0% GPU while reading |
| **Visibility gating** | Every `BayerField` renders only when on-screen (IntersectionObserver) |
| **Frame caps** | Ambient fields at ~30fps; DPR capped (2.0 hero / 1.75 fields) |
| **Single draw call** | Trail & ripples uploaded as uniform arrays — one fullscreen pass, zero geometry churn |
| **Throttled React** | Engine state lives in refs; React updates only when the integer scroll-% changes |
| **One scroll clock** | Lenis is driven by GSAP's ticker (`lagSmoothing(0)`) — no dual-RAF jitter |
| **Texture budget** | Images downscaled to ≤1440px; color analysis on a 72×72 sample |
| **Reduced motion** | `prefers-reduced-motion` respected in JS loops, GSAP timelines and CSS |

## 🛠 Tech Stack

| Layer | Tool |
|---|---|
| UI | React 19 (`StrictMode`) |
| Build | Vite 7 (`?raw` GLSL imports) |
| Graphics | Raw WebGL 1 + hand-written GLSL (no 3D library) |
| Scroll | Lenis + GSAP ScrollTrigger on a shared ticker |
| Micro-interactions | Framer Motion (nav pill `layoutId`, magnetic links, springs) |
| Type | Parabole (bundled) · Inter · Instrument Serif · JetBrains Mono · Clash Display |

## 📁 Project Structure

```
├── index.html                  # Meta + font loading
├── vite.config.js              # React plugin, port 3000 (dev & preview)
└── src/
    ├── App.jsx                 # Lenis⇄GSAP clock, theme/HUD state, layering
    ├── shaders/
    │   ├── vertex.glsl         # Fullscreen quad (Y-flipped UVs)
    │   └── fragment.glsl       # 5-stage plush → dither → flood pipeline
    ├── components/
    │   ├── WebGLCanvas.jsx     # Render engine: physics, ring buffers, smart sleep
    │   ├── BayerField.jsx      # Shared dithered material (hero/card/band/footer)
    │   ├── MascotBot.jsx       # SDF mascot: blinks, looks, squishes, shuffles
    │   ├── HeroOverlay.jsx     # Liquid-glass title, Shuffle/Plush controls
    │   ├── HUDPill.jsx         # Theme swatch · scroll % · GPU sleep indicator
    │   ├── ScrollRunway.jsx    # 75vh runway that drives the flood
    │   ├── Portfolio.jsx       # Sticky nav, entry scrub, section orchestration
    │   └── sections/           # About · Work · Skills · Journey · Contact · Footer
    ├── data/profile.js         # ← ALL content lives here (single source of truth)
    └── utils/
        ├── colorEngine.js      # Dominant color, seed finder, adaptive theme
        ├── webglHelpers.js     # Shader compile/link, texture setup
        ├── scrollContext.js    # Lenis context
        └── text.js             # Word-splitting for GSAP stagger reveals
```

## 🚀 Getting Started

**Prerequisites:** Node.js **20.19+** or **22.12+** (Vite 7 requirement)

```bash
# clone
git clone https://github.com/ajaydevx/ajay-sPortfolio.git
cd ajay-sPortfolio

# install
npm install

# develop → http://localhost:3000 (LAN-friendly, host: true)
npm run dev

# production build + local preview
npm run build
npm run preview
```

## 🎨 Make It Yours

| Want to change… | Edit |
|---|---|
| Name, role, stats, skills, projects, links | `src/data/profile.js` — everything reads from here |
| Hero image source | `loadRandom()` in `WebGLCanvas.jsx` (swap picsum for your own images) |
| Theme mood (saturation/lightness clamps) | `applyAdaptiveTheme()` in `colorEngine.js` |
| Flood feel | `fragment.glsl` → `spread` (0.36), zoom power (2.2), cell size (8/6px) |
| Plush feel | dome radius `0.19`, trail decay `0.935`, ripple freq `36.0` |
| Dither density | `levels` & `pixel` per variant in `BayerField.jsx → fieldPalette()` |

## ♿ Accessibility & Resilience

- Mascot is keyboard-operable (`role="button"`, Enter/Space) with a focus-visible speech hint
- `prefers-reduced-motion`: instant Lenis, static dither fields, disabled GSAP reveals
- Semantic sections, aria labels, visible focus rings
- If the network image fails, a **procedural canvas artwork** is generated — never a blank hero

## 🗺 Roadmap

- [ ] Static-image fallback when WebGL is unavailable
- [ ] OpenGraph / Twitter meta + social preview image
- [ ] Self-hosted fonts (remove CDN dependency)
- [ ] Remove unused `ArchitecturalBayerHero.jsx` (superseded by `BayerField variant="hero"`)
- [ ] License file & CI (lint + build check)

## 👤 Author

**Ajay Parmar** — Full-Stack Developer (MERN · MongoDB · AI), Vadodara, Gujarat, IN

[![GitHub](https://img.shields.io/badge/GitHub-ajaydevx-181717?logo=github)](https://github.com/ajaydevx)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-parmar--ajay-0A66C2?logo=linkedin)](https://linkedin.com/in/parmar-ajay)
[![Email](https://img.shields.io/badge/Email-parmarajay0865%40gmail.com-EA4335?logo=gmail&logoColor=white)](mailto:parmarajay0865@gmail.com)

## 📄 License

No license file yet — currently all rights reserved by the author.
If you'd like others to learn from / reuse this code, add an `MIT LICENSE` file.

---

<div align="center">

**React · WebGL · GSAP · Lenis — one continuous dithered material.**

*If this made your pixels happy, consider leaving a ⭐*

</div>