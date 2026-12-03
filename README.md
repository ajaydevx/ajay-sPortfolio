<!-- <div align="center">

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

</div> -->

<div align="center">

# ◼ Bayer Pixel Portfolio

**One engine, six acts — a portfolio made of a single continuous dithered material.**

An interactive WebGL experience where classic **8×8 ordered Bayer dithering** becomes a tactile UI material:
a plush, touchable hero image floods pixel-by-pixel into an editorial portfolio — and **one extracted hex
re-themes every surface on the page**, from GLSL shaders to CSS tokens.

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white)](https://vite.dev)
[![GSAP](https://img.shields.io/badge/GSAP-3.13-88CE02?logo=greensock&logoColor=white)](https://gsap.com)
[![Lenis](https://img.shields.io/badge/Lenis-1.3-black)](https://lenis.darkroom.engineering)
[![WebGL](https://img.shields.io/badge/WebGL-custom_GLSL-red)](src/shaders/fragment.glsl)

[Experience](#-the-experience--one-engine-six-acts) ·
[Architecture](#-architecture) ·
[Shader Deep Dive](#-shader-deep-dive) ·
[Run Locally](#-getting-started) ·
[Make It Yours](#-make-it-yours)

</div>

---

## What is this?

Most portfolios are pages. This one is **a material**.

A random studio photograph loads into a custom WebGL shader that renders it as a living, dithered
"plush" surface — your cursor raises a soft 3D dome under it, leaves a memory-foam wake, and clicks
send real surface ripples through it. The engine extracts the image's **dominant color** and a
**focal seed pixel**. When you scroll, that seed pixel *floods* the screen through an 8×8 Bayer
wavefront until the whole viewport is one solid theme color — and the editorial portfolio underneath
(hero, about, work, stack, journey, contact, footer) is rendered in **the exact same hue family**,
derived from that single hex.

Shuffle the image (or click the mascot 🤖 — everything is procedural, no image assets for it) and the
**entire site re-themes live**: GLSL uniforms lerp to the new palette while CSS custom properties
transition in sync. No static slate/white values exist below the theme engine.

> **No three.js. No framer-motion.** Raw WebGL1 + hand-written GLSL + GSAP ScrollTrigger + Lenis —
> four runtime dependencies total (`react`, `react-dom`, `gsap`, `lenis`).

## 🎬 The Experience — One Engine, Six Acts

The site is choreographed as six acts (registry: [`src/motion/acts.js`](src/motion/acts.js)):

| Act | Verb | Section | What happens |
|-----|------|---------|--------------|
| 01 | `BLOOM` | Hero / Home | Plush WebGL image → Bayer pixel flood → editorial hero with drifting SVG butterflies and a peeking SDF mascot |
| 02 | `RESOLVE` | About | Ink-fill word reveal (scrubbed opacity stagger) + count-up stat counters |
| 03 | `DEAL` | Work | Sticky card stack with physical depth — covered cards scale/fade back; project icons are **CPU-dithered** with a bottom-up color flood on hover |
| 04 | `QUANTIZE` | Stack | Dual CSS marquee rows that **skew with Lenis scroll velocity**, plus grouped skill cards |
| 05 | `PRINT` | Journey | Scrub-drawn vertical timeline (education + internship) and a Microsoft certification card |
| 06 | `TRANSMIT` | Contact | Magnetic copy-email CTA, live IST clock, direct channels — then a giant per-character footer wordmark over a dithered dissolve |

**The two-hero architecture:** a fixed plush `WebGLCanvas` stage sits behind everything. A 75vh
invisible `ScrollRunway` measures the flood. At ~81% of the runway, a ScrollTrigger gate flips the
editorial world's `pointer-events` on — the WebGL engine then **sleeps permanently** (0% GPU) until
you replay or shuffle.

## 🏗 Architecture

```
                        ┌────────────────────────────────────────────┐
                        │                  App.jsx                   │
                        │  LenisContext · themeInfo · HUD · shuffle  │
                        └──────┬──────────────┬──────────────┬───────┘
                               │              │              │
              ┌────────────────▼───┐   ┌──────▼──────┐  ┌─────▼─────────────────┐
              │    WebGLCanvas     │   │ HeroOverlay │  │      Portfolio        │
              │  (Act 1 · plush)   │   │  HUDPill    │  │  (Acts 1–6 · editorial)│
              │                    │   └─────────────┘  │                       │
              │ picsum image       │                    │ Nav (gliding pill)    │
              │   ↓                │   ┌─────────────┐  │ Hero + MascotBot      │
              │ colorEngine.js     │   │ScrollRunway │  │ About / Work / Stack  │
              │  · dominant color  │──▶│  (75vh)     │  │ Journey / Contact     │
              │  · seed pixel UV   │   │ flood ruler │  │ Footer                │
              │  · adaptive theme  │   └─────────────┘  │   ↑ BayerField ×4     │
              └────────┬───────────┘                    └───────────────────────┘
                       │ one hex + palette
                       ▼
        ┌──────────────────────────────────────────────┐
        │  CSS custom properties  (--paper --ink …)    │
        │  + GLSL uniforms (lerped per frame)          │
        │  = every surface is the same material        │
        └──────────────────────────────────────────────┘

   Motion spine (single clock):  Lenis.raf ── gsap.ticker ── ScrollTrigger.update
```

**Ten live render contexts** (6 WebGL + 4 CPU), all sharing one Bayer vocabulary:

| Context | Renderer | Where |
|---|---|---|
| `WebGLCanvas` ×1 | WebGL1, high-perf | Act 1 plush hero + scroll flood |
| `BayerField` ×4 | WebGL1, low-power | Editorial hero, 2 `DitherBand` seams, footer |
| `MascotBot` ×1 | WebGL1, SDF | Peeking palette-shuffle companion |
| `BayerProjectIcon` ×4* | 2D canvas, CPU | Work cards (only render when active) |

\* four cards, each with its own 2D context — image luma → literal `BAYER_8X8` matrix → 4-level ramp.

## 🔬 Shader Deep Dive

[`src/shaders/fragment.glsl`](src/shaders/fragment.glsl) — one fullscreen quad, five stages:

### 1 · Analytical 3D plush heightfield
No mesh, no normals texture — the surface is pure math. Height **and its exact gradient** are
accumulated from three sources, then turned into a normal for lighting:
- **Cursor dome** — Gaussian swell under the pointer; press flips the sign (`mix(1.0, -0.85, press)`)
  so clicks *indent* the fabric.
- **20-node memory-foam trail** — a ring buffer of stamped positions; each node decays (`×0.935`)
  while its radius grows (`+0.0016`/frame), so the wake flattens and spreads like foam.
- **4 click ripples** — expanding cosine wavefronts with a Gaussian envelope and analytically
  differentiated gradient (real surface waves, not a post effect).

### 2 · Zoom-into-pixel + optical lens
Scroll drives an accelerating zoom (`1 + pow(scroll, 2.2) * 2.6`) **into the seed pixel**. The
heightfield gradient refracts the sampling UVs, and R/G/B are sampled at slightly different offsets
through the refracted field — velocity-coupled **chromatic dispersion**.

### 3 · Procedural 8×8 Bayer print
The Bayer matrix is computed arithmetically (three nested 2×2 recursions — **no lookup texture**):
```glsl
float bayer8x8(vec2 px){
  vec2 p = mod(floor(px), 8.0);
  return (16.0*bayer2(p) + 4.0*bayer2(floor(p*0.5)) + bayer2(floor(p*0.25)) + 0.5) / 64.0;
}
```
Colors quantize to 3 levels against the 64-step threshold → a 180-cell halftone print. Hero cell
size is locked to an exact **1:2 ratio** with the flood grid (8px desktop / 6px mobile × DPR).

### 4 · Studio plush lighting
Key + rim Blinn-Phong speculars gated by surface slope, Fresnel edge lift, animated micro-velvet
grain, and a soft vignette — the "fabric" look.

### 5 · Scroll-driven Bayer pixel flood
Each flood cell computes `threshold = normalizedDistanceFromSeed + bayer8x8(cell) * 0.36`. A
wavefront sweeps past it; cells ignite as **dots that grow into squares** (circle→square SDF mix),
flash slightly (`sin(stage·π)`), and merge into solid theme color. Corner-distance normalization
guarantees the flood completes regardless of seed position. Clicking plants a **custom seed** —
the flood literally blooms from where you touched.

## 🎨 Theme Engine — one hex drives everything

[`src/utils/colorEngine.js`](src/utils/colorEngine.js)

1. **Extraction** — the image is downsampled to 72×72; a quantized 3D histogram (4 bits/channel)
   votes with a *saturation boost* and a *white penalty*, so the winner is a meaningful brand-ish
   color, not the background. A second pass finds the closest matching pixel in the central safe
   zone → the flood's **origin UV**.
2. **Adaptation** — the raw color is clamped into a usable HSL range (S 24–72, L 16–42; neutrals
   fall back to hue 218). From that one hue, five roles are derived:
   `paper` (tinted near-white — never `#fff`), `paper-2`, `ink` (theme-tinted near-black),
   `accent`, `accent-soft`.
3. **Propagation** — roles are written to CSS custom properties; downstream tokens
   (`--ink-muted`, `--line`, `--surface`, …) are computed with `color-mix()` in
   [`index.css`](src/index.css). GLSL-side, `BayerField` **lerps its uniforms** toward the new
   palette at 0.07/frame, so GPU and DOM re-theme in perceptual sync.
4. **Resilience** — textures are downscaled to ≤1440px for mobile GPU memory, and if the network
   image fails, a **procedural fallback artwork** is painted on a canvas (gradient + dune + sun).

## 🎞 Motion System — one clock, one pipeline

All motion lives in [`src/motion/`](src/motion/) and nowhere else:

- **[`scroll.js`](src/motion/scroll.js)** — Lenis is driven by `gsap.ticker` (not its own RAF), and
  every Lenis scroll event calls `ScrollTrigger.update`. One clock eliminates the classic
  smooth-scroll/ScrollTrigger jitter. `lagSmoothing(0)` keeps scrubs honest after tab switches.
- **[`tokens.js`](src/motion/tokens.js)** — single source of truth for durations
  (`tap 0.18 → act 0.9`), easings, staggers, trigger positions, and the reduced-motion contract.
- **[`acts.js`](src/motion/acts.js)** — the six-act registry.

Signature choreography:
- **Word-mask reveals** — [`utils/text.js`](src/utils/text.js) splits headings into
  `.w-wrap > .w-inner` spans; wraps use an `overflow:hidden` + padding/margin trick so descenders
  never clip. GSAP staggers `yPercent:110 → 0`.
- **Sticky work stack with depth** — cards are CSS-sticky with a 14px-per-card offset; a scroll
  handler measures adjacent-card overlap and drives `gsap.quickTo` scale/opacity/y setters, so the
  covered card physically recedes.
- **Velocity skew** — the Stack marquees lean up to ±5° proportional to Lenis scroll velocity.
- **Magnetic CTA** — three `gsap.quickTo` setters clamp the contact button's pull to ±10/±7px.
- **Nav pill glide** — the active-link pill measures `offsetLeft/offsetWidth` and tweens with
  `back.out(1.2)`; a ResizeObserver re-syncs instantly.
- **MascotBot state machine** — randomized blinks (2.6–5s, 28% double-blink), window-wide cursor
  tracking, hover peek-lift, and a spring squash on click (`v += -0.18x; v *= 0.8`) that fires the
  palette shuffle. Fully SDF-rendered: 8-lobe scalloped body, capsule eyes that morph into happy
  crescents, dithered alpha edges. Keyboard accessible (Enter/Space).

## ⚡ Performance Engineering

The site runs ten render contexts yet idles at **0% GPU**. How:

| Technique | Where | Detail |
|---|---|---|
| **Smart sleep** | every canvas | RAF loops stop when all energy/scroll/palette deltas settle below ~0.002; any pointer/scroll/prop event calls `wake()`. The HUD pill shows a live `ZZZ` badge when the hero engine sleeps. |
| **Permanent sleep after flood** | `WebGLCanvas` | past 99.6% flood the engine stops entirely and the stage gets `pointer-events:none` — the editorial world takes over |
| **Visibility gating** | `BayerField` | `IntersectionObserver` (80px rootMargin) — off-screen fields never render |
| **Frame caps** | fields & icons | dither fields ~30fps, project icons ~33fps — only the plush hero runs at 60 |
| **DPR clamps** | all GL | hero/mascot ≤2, fields ≤1.75; textures downscaled ≤1440px |
| **Compositor-only animation** | GSAP/CSS | `transform`, `opacity`, `mask/clip-path` only — no layout-thrashing tweens |
| **Zero-cost idle mascot** | `MascotBot` | blink timers schedule the next wake; no continuous RAF |
| **CPU dithering where cheap** | work icons | 64×64 luma grids on 2D canvas instead of four more GL contexts |

Budgets enforced by [`AGENTS.md`](AGENTS.md): JS ≤ 200KB brotli, fonts ≤ 120KB, 60fps on mid-tier
Android, LCP ≤ 2.5s, CLS < 0.05.

## 📁 Project Structure

```
├── index.html                  # Fonts: Inter · Instrument Serif · JetBrains Mono · Clash Display
├── vite.config.js              # dev/preview on :3000, host: true
├── AGENTS.md                   # engineering rules: protected files, budgets, task workflow
└── src/
    ├── main.jsx / App.jsx      # composition root · LenisContext · theme/HUD state
    ├── index.css               # design tokens (theme engine overwrites ALL of them)
    ├── assets/
    │   └── Parabole.ttf        # self-hosted variable display font (100–900)
    ├── shaders/
    │   ├── vertex.glsl         # fullscreen quad, flipped UV
    │   └── fragment.glsl       # plush heightfield · Bayer print · lighting · flood
    ├── motion/
    │   ├── tokens.js           # durations, easings, staggers, reduced-motion contract
    │   ├── scroll.js           # Lenis ⇄ GSAP single-clock pipeline
    │   └── acts.js             # six-act registry
    ├── utils/
    │   ├── colorEngine.js      # dominant color + seed extraction · adaptive theme
    │   ├── webglHelpers.js     # shader compile/link · texture factory
    │   ├── text.js             # word-splitter for mask reveals
    │   └── scrollContext.js    # LenisContext + useLenis()
    ├── data/
    │   └── profile.js          # ← ALL content lives here (single file)
    └── components/
        ├── WebGLCanvas.jsx     # Act 1 engine: pointer physics, trail/ripple buffers, sleep
        ├── HeroOverlay.jsx     # hero UI: shuffle / plush toggle / enter cue
        ├── HUDPill.jsx         # live hex swatch · scroll % · ZZZ sleep badge
        ├── ScrollRunway.jsx    # invisible 75vh flood ruler
        ├── BayerField.jsx      # reusable dithered material (hero/band/footer variants)
        ├── DitherBand.jsx      # breathing section seam
        ├── MascotBot.jsx       # SDF companion · blink/track/squish state machine
        ├── Portfolio.jsx       # nav + six acts + GSAP choreography
        └── sections/
            ├── AboutSection.jsx    # ink-fill reveal · count-up stats
            ├── WorkSection.jsx     # sticky depth stack · CPU Bayer icons
            ├── SkillsSection.jsx   # velocity-skew marquees · skill groups
            ├── JourneySection.jsx  # scrub-drawn timeline · certification
            ├── ContactSection.jsx  # magnetic copy-email CTA · IST clock
            └── FooterSection.jsx   # per-character wordmark · dithered dissolve
```

## 🚀 Getting Started

**Prerequisites:** Node.js 18+ (20+ recommended) and npm.

```bash
git clone https://github.com/ajaydevx/ajay-sPortfolio.git
cd ajay-sPortfolio
npm install
npm run dev        # → http://localhost:3000
```

| Script | What it does |
|---|---|
| `npm run dev` | Vite dev server with HMR on port 3000 (LAN-exposed via `host: true`) |
| `npm run build` | Production build → `dist/` |
| `npm run preview` | Serve the production build on port 3000 |

**Notes**
- The hero loads a random image from `picsum.photos` at runtime. Offline or blocked? The engine
  paints its own procedural fallback artwork — the experience never breaks.
- WebGL is required for the full effect; the editorial portfolio still renders without it
  (the entry gate is independent of GL availability).
- Deploy `dist/` to any static host (Netlify, Vercel, GitHub Pages). No backend, no env vars.

## 🛠 Make It Yours

All content is data-driven from **one file**: [`src/data/profile.js`](src/data/profile.js).

| Field | Feeds |
|---|---|
| `name`, `role`, `location` | nav brand, hero eyebrow, footer wordmark, contact |
| `summary`, `stats[]` | About ink-fill statement + count-up counters (`value/decimals/suffix`) |
| `skills[]`, `skillGroups[]` | Stack marquees + grouped cards |
| `education[]`, `experience[]`, `certifications[]` | Journey timeline + cert card |
| `projects[]` | Work cards — `iconKey`, `cropZoom`, `contrast` tune each icon's dithering; `url`/`repo` control the action buttons; `status:'Live'` gets a pulsing dot |
| `email`, `phone`, `github`, `linkedin` | Contact channels (copy-to-clipboard + `mailto:`/`tel:`) |

To change the visual identity:
- **Display font** — replace `src/assets/Parabole.ttf` (variable, 100–900) or edit the `@font-face`
  in `src/index.css`.
- **Default theme** — the `:root` tokens in `src/index.css` are only *defaults*; the theme engine
  overwrites them from the hero image on every load.
- **Dither feel** — cell sizes, levels, and flood spread live in `fragment.glsl` (§3/§5) and
  `BayerField.jsx`'s `fieldPalette()`.

⚠️ Before contributing, read [`AGENTS.md`](AGENTS.md): it lists **protected files** (shaders, GL
components), the "no new runtime dependencies" rule, animation budgets, and the required
plan → build → verify workflow.

## ♿ Accessibility

- **`prefers-reduced-motion` parity** — masks/scrubs off, opacity-only transitions ≤150ms, Lenis
  wheel smoothing disabled (`lerp:1`), static single-frame dither fields, instant icon fills.
  A global CSS kill-switch backs this up.
- **Keyboard-complete** — mascot is a real `role="button"` with Enter/Space handling; work-card
  icons flood on focus (parity with hover); mobile drawer manages `aria-expanded` and tab order.
- **Touch parity** — coarse pointers get scroll-snap on the entry scrub and IntersectionObserver-
  driven icon floods instead of hover.
- **Live regions** — the copy-email confirmation announces via `aria-live="polite"`; decorative
  canvases/bands are `aria-hidden`; the footer wordmark exposes the full name via `aria-label`.

## 🗺 Known Debt & Roadmap

Tracked honestly (from `AGENTS.md` + code audit):

- [ ] `webglcontextlost` / `restored` handlers on GL canvases
- [ ] React `ErrorBoundary` around the GL stage
- [ ] Replace `picsum-on-mount` with a curated local image set (first paint currently depends on network)
- [ ] `prefers-reduced-motion` path for the plush engine and `MascotBot` (fields/sections already covered)
- [ ] Remove dead `ArchitecturalBayerHero.jsx` (superseded by `BayerField variant="hero"`)
- [ ] Canvas consolidation pass (9 contexts → fewer)
- [ ] Minor cleanups: unused `fieldPalette('card')` variant, unused `palette` prop on `WorkSection`,
      orphaned `.work-grid`/`.contact-sub` CSS, `onerror` fallback for project-icon images,
      Journey timeline order (education array lists BCA before HSC despite the chronological comment),
      stale canvas census in `AGENTS.md` (says 9; actual: 6 WebGL + 4 CPU 2D)

## 📄 License

No license file is currently included — default copyright applies
(© Ajay Parmar). If you want others to learn from or reuse this code, add an explicit license
(e.g. MIT for code). The design, content, and personal data remain the author's.

## 👤 Author

**Ajay Parmar** — Full-Stack Developer (MERN · MongoDB · AI), Vadodara, Gujarat, IN.

[![GitHub](https://img.shields.io/badge/GitHub-ajaydevx-181717?logo=github)](https://github.com/ajaydevx)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-parmar--ajay-0A66C2?logo=linkedin)](https://linkedin.com/in/parmar-ajay)
[![Email](https://img.shields.io/badge/Email-parmarajay0865%40gmail.com-EA4335?logo=gmail&logoColor=white)](mailto:parmarajay0865@gmail.com)

---

<div align="center">

*Built as one continuous material — 8×8 Bayer, from first pixel to footer.*

**◼◻◼◻◼◻◼◻**

</div>