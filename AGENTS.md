# AGENTS.md — Portfolio Upgrade Rules ("One Engine, Six Acts")

## 1. Identity & Aesthetic
- Preserve the Bayer-dither "one continuous material" aesthetic.
- Preserve typography (`Parabole`, `Inter`, `JetBrains Mono`) and the existing CSS token system.
- Preserve the two-hero architecture: plush `WebGLCanvas` stage -> flood -> editorial `#home`.
- Never generic-template this site.

## 2. Single Motion System
- Use **GSAP + ScrollTrigger + Lenis** exclusively via `src/motion/*` (`tokens.js`, `acts.js`, `scroll.js`).
- **NEVER** add `framer-motion`, `Barba.js`, `three.js`, or any new runtime dependency without explicit user approval.

## 3. WebGL / Canvas Census & Protected Files
- **9 live contexts**: `WebGLCanvas` (1), `BayerField` hero (1) + bands (2) + cards (3) + footer (1), `MascotBot` (1).
- **Protected files (do not modify unless a task explicitly scopes them)**:
  - `src/components/WebGLCanvas.jsx`
  - `src/components/BayerField.jsx`
  - `src/components/DitherBand.jsx`
  - `src/components/MascotBot.jsx`
  - `src/components/ArchitecturalBayerHero.jsx` (dead file — scheduled for Task 2)
  - `src/shaders/*`
  - `src/utils/colorEngine.js`, `src/utils/webglHelpers.js`
- **Never ADD** canvases or WebGL contexts; consolidation is a dedicated future task.
- **Known debts for later tasks**:
  - No `webglcontextlost` handlers yet
  - No `ErrorBoundary` yet
  - `picsum-on-mount` in `WebGLCanvas`
  - Plush engine lacks a `prefers-reduced-motion` path
  - Dead `ArchitecturalBayerHero.jsx`

## 4. Animation & Performance Budgets
- Animate `transform`, `opacity`, and `mask`/`clip-path` only. No `box-shadow`, `filter`, or layout-thrashing tweens.
- **Budgets**:
  - JS bundle: `<= 200 KB` brotli
  - Fonts: `<= 120 KB`
  - Frame rate: `60 fps` on mid-tier Android
  - `LCP <= 2.5s`, `CLS < 0.05`

## 5. Accessibility
- WCAG AA contrast; focus ring `>= 3:1` on dark surfaces.
- Full `prefers-reduced-motion` parity (masks/scrubs off, opacity-only `<= 150ms`, Lenis wheel smoothing off).
- Keyboard-complete navigation and controls.

## 6. Task Workflow
Every task follows:
1. Plan artifact -> user approval
2. Implement
3. Production build (`npm run build`) + bundle size check
4. Browser verification (desktop, reduced-motion, mobile, console error-free)
5. Walkthrough report
6. Single git commit
