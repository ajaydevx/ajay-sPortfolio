import { useEffect, useRef, useState } from 'react';
import { createProgram } from '../utils/webglHelpers';

/*
 * BayerField — the page's continuous dithered material.
 * One shader family, four variants (hero / card / band / footer), all colored
 * from the SAME extracted theme hex. Palettes lerp frame-by-frame so a shuffle
 * morphs every dithered surface on the page in sync with the WebGL flood.
 * Renders only while on-screen (IntersectionObserver) at ~30fps with a slow
 * breathing halo, and sleeps completely off-screen.
 */

const VS_SOURCE = `
  attribute vec2 aPos;
  varying vec2 vUv;
  void main() {
    vUv = vec2(aPos.x * 0.5 + 0.5, aPos.y * 0.5 + 0.5);
    gl_Position = vec4(aPos, 0.0, 1.0);
  }
`;

const FS_SOURCE = `
  precision highp float;
  varying vec2 vUv;

  uniform vec2  uResolution;
  uniform float uDpr;
  uniform float uTime;
  uniform vec3  uTopCol;
  uniform vec3  uMidCol;
  uniform vec3  uBottomCol;
  uniform vec3  uGlowCol;
  uniform vec2  uHaloPos;
  uniform float uHaloAmt;
  uniform float uTileAmt;
  uniform float uLevels;
  uniform float uPixel;
  uniform vec3  uCursor;   // x, y, strength
  uniform vec2  uVelocity;

  float bayer8x8(vec2 px) {
    vec2 p = floor(px);
    float b0 = mod(mod(floor(p.x / 4.0), 2.0) * 2.0 + mod(floor(p.y / 4.0), 2.0) * 3.0, 4.0);
    float b1 = mod(mod(floor(p.x / 2.0), 2.0) * 2.0 + mod(floor(p.y / 2.0), 2.0) * 3.0, 4.0);
    float b2 = mod(mod(p.x, 2.0) * 2.0 + mod(p.y, 2.0) * 3.0, 4.0);
    return (b2 * 16.0 + b1 * 4.0 + b0 + 0.5) / 64.0;
  }

  void main() {
    vec2 uv = vUv;
    float aspect = uResolution.x / max(uResolution.y, 1.0);

    // Cursor wake displacement (same physics as the plush hero)
    vec2 dMouse = (uv - uCursor.xy) * vec2(aspect, 1.0);
    float wake = exp(-dot(dMouse, dMouse) * 14.0) * uCursor.z;
    vec2 displacedUv = uv - dMouse * wake * 0.035 - uVelocity * wake * 0.02;

    // Optional micro-tile structure
    float tilePx = 10.0 * uDpr;
    vec2 tileCoord = floor(gl_FragCoord.xy / tilePx);
    vec2 inTile = fract(gl_FragCoord.xy / tilePx) - 0.5;
    float cellStruct = (1.0 - max(abs(inTile.x), abs(inTile.y)) * 1.35) * 0.085;
    float crossAccent = exp(-(abs(inTile.x) + abs(inTile.y)) * 7.5) * 0.075;

    vec2 tileUv = mix(displacedUv, (tileCoord + 0.5) * tilePx / uResolution, 0.65 * uTileAmt);

    float y = clamp(tileUv.y, 0.0, 1.0);

    // Vertical gradient: top -> mid -> bottom
    vec3 col = mix(uTopCol, uMidCol, smoothstep(1.0, 0.42, y));

    // Breathing halo — the "living" ambient pulse
    float breathe = 0.92 + 0.08 * sin(uTime * 0.55);
    vec2 haloDist = (tileUv - uHaloPos) * vec2(aspect * 0.78, 1.15);
    float halo = exp(-dot(haloDist, haloDist) * 3.2);
    col = mix(col, uGlowCol, halo * uHaloAmt * breathe);

    // Cursor luminous lift
    col = mix(col, uGlowCol, wake * 0.35);

    // Seamless dissolve into bottom anchor (kept low so headline zone stays dark)
    float bottomDissolve = pow(smoothstep(0.42, 0.0, y), 1.25);
    col = mix(col, uBottomCol, bottomDissolve);

    // Micro-tile modulation
    col += (cellStruct + crossAccent - 0.06) * uTileAmt;

    // Crisp 8x8 ordered Bayer quantization
    float pixelScale = uPixel * uDpr;
    vec2 bayerPx = floor((gl_FragCoord.xy + dMouse * wake * 28.0) / pixelScale);
    float threshold = bayer8x8(bayerPx);
    vec3 dithered = clamp(floor(col * uLevels + threshold) / uLevels, 0.0, 1.0);

    // Exact anchors at both edges → zero-seam joins with CSS surfaces
    dithered = mix(dithered, uTopCol, smoothstep(0.95, 1.0, y));
    dithered = mix(dithered, uBottomCol, smoothstep(0.05, 0.0, y));

    gl_FragColor = vec4(dithered, 1.0);
  }
`;

function hexNorm(hex) {
  const clean = (hex || '#0E1116').replace('#', '');
  const full =
    clean.length === 3
      ? clean.split('').map((c) => c + c).join('')
      : clean.padEnd(6, '0');
  const num = parseInt(full, 16);
  return [((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255];
}

const lift = (c, f, a) => c.map((v) => Math.min(1, v * f + a));

/** Every variant derives from the live theme — no static colors. */
export function fieldPalette(hex, palette, variant) {
  const deep = hexNorm(hex);
  const paper = hexNorm(palette?.paper || '#F6F7F9');
  const accent = hexNorm(palette?.accent || hex);
  const soft = hexNorm(palette?.accentSoft || '#E6E9EF');

  switch (variant) {
    case 'band':
      return {
        top: paper,
        mid: soft,
        bottom: paper,
        glow: lift(accent, 1.1, 0.3),
        haloPos: [0.5, 0.5],
        haloAmt: 0.55,
        tileAmt: 0,
        levels: 5,
        pixel: 2,
      };
    case 'footer':
      return {
        top: paper,
        mid: lift(deep, 1.48, 0.14),
        bottom: deep,
        glow: accent,
        haloPos: [0.5, 0.3],
        haloAmt: 0.42,
        tileAmt: 1,
        levels: 7,
        pixel: 2,
      };
    case 'hero':
    default:
      return {
        top: deep,
        mid: lift(deep, 1.28, 0.08),
        bottom: paper,
        glow: lift(deep, 1.5, 0.2),
        haloPos: [0.5, 0.56],
        haloAmt: 0.5,
        tileAmt: 1,
        levels: 7,
        pixel: 2,
      };
  }
}

export default function BayerField({
  hex,
  palette,
  variant = 'hero',
  className = '',
  hostRef,
}) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const [glKey, setGlKey] = useState(0);
  const stateRef = useRef({
    target: fieldPalette(hex, palette, variant),
    wake: () => {},
  });

  useEffect(() => {
    stateRef.current.target = fieldPalette(hex, palette, variant);
    stateRef.current.wake();
  }, [hex, palette, variant]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const host = hostRef?.current || wrap;
    if (!canvas || !host || !wrap) return;

    wrap.classList.remove('gl-fallback');

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      powerPreference: 'low-power',
    });
    if (!gl) {
      wrap.classList.add('gl-fallback');
      return;
    }

    let prog;
    try {
      prog = createProgram(gl, VS_SOURCE, FS_SOURCE);
    } catch {
      wrap.classList.add('gl-fallback');
      return;
    }
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const u = {};
    [
      'uResolution', 'uDpr', 'uTime', 'uTopCol', 'uMidCol', 'uBottomCol',
      'uGlowCol', 'uHaloPos', 'uHaloAmt', 'uTileAmt', 'uLevels', 'uPixel',
      'uCursor', 'uVelocity',
    ].forEach((name) => {
      u[name] = gl.getUniformLocation(prog, name);
    });

    // Live palette starts at target; lerps smoothly on theme changes
    const t0 = stateRef.current.target;
    const cur = {
      top: [...t0.top],
      mid: [...t0.mid],
      bottom: [...t0.bottom],
      glow: [...t0.glow],
      haloPos: [...t0.haloPos],
      haloAmt: t0.haloAmt,
      tileAmt: t0.tileAmt,
      levels: t0.levels,
      pixel: t0.pixel,
    };

    const mouse = { x: 0.5, y: 0.5, sx: 0.5, sy: 0.5, vx: 0, vy: 0, strength: 0, active: false };
    let rafId = 0;
    let visible = false;
    let lastFrame = 0;
    const startTime = performance.now();

    function lerpPalette() {
      const t = stateRef.current.target;
      let delta = 0;
      ['top', 'mid', 'bottom', 'glow'].forEach((key) => {
        for (let i = 0; i < 3; i++) {
          const d = t[key][i] - cur[key][i];
          cur[key][i] += d * 0.07;
          delta += Math.abs(d);
        }
      });
      cur.haloAmt += (t.haloAmt - cur.haloAmt) * 0.07;
      cur.tileAmt += (t.tileAmt - cur.tileAmt) * 0.07;
      cur.levels = t.levels;
      cur.pixel = t.pixel;
      cur.haloPos = t.haloPos;
      return delta;
    }

    function render(now) {
      rafId = 0;
      if (!visible) return;

      // ~30fps cap — dither is crisp static structure, no need for 60
      if (now - lastFrame < 33) {
        rafId = requestAnimationFrame(render);
        return;
      }
      lastFrame = now;

      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      const paletteDelta = lerpPalette();

      mouse.sx += (mouse.x - mouse.sx) * 0.16;
      mouse.sy += (mouse.y - mouse.sy) * 0.16;
      mouse.vx *= 0.85;
      mouse.vy *= 0.85;
      mouse.strength += ((mouse.active ? 1 : 0) - mouse.strength) * 0.1;

      gl.uniform2f(u.uResolution, canvas.width, canvas.height);
      gl.uniform1f(u.uDpr, dpr);
      gl.uniform1f(u.uTime, (now - startTime) * 0.001);
      gl.uniform3fv(u.uTopCol, cur.top);
      gl.uniform3fv(u.uMidCol, cur.mid);
      gl.uniform3fv(u.uBottomCol, cur.bottom);
      gl.uniform3fv(u.uGlowCol, cur.glow);
      gl.uniform2fv(u.uHaloPos, cur.haloPos);
      gl.uniform1f(u.uHaloAmt, cur.haloAmt);
      gl.uniform1f(u.uTileAmt, cur.tileAmt);
      gl.uniform1f(u.uLevels, cur.levels);
      gl.uniform1f(u.uPixel, cur.pixel);
      gl.uniform3f(u.uCursor, mouse.sx, mouse.sy, mouse.strength);
      gl.uniform2f(u.uVelocity, mouse.vx, mouse.vy);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      const settled =
        !mouse.active &&
        mouse.strength < 0.004 &&
        paletteDelta < 0.002;

      if (reduceMotion && settled) return; // static frame, zero idle GPU
      rafId = requestAnimationFrame(render);
    }

    function wake() {
      if (visible && !rafId) rafId = requestAnimationFrame(render);
    }
    stateRef.current.wake = wake;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas.width = Math.max(1, Math.round(wrap.clientWidth * dpr));
      canvas.height = Math.max(1, Math.round(wrap.clientHeight * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
      wake();
    }

    const onMove = (e) => {
      const rect = wrap.getBoundingClientRect();
      const x = (e.clientX - rect.left) / Math.max(1, rect.width);
      const y = 1 - (e.clientY - rect.top) / Math.max(1, rect.height);
      if (mouse.active) {
        mouse.vx += (x - mouse.x) * 0.4;
        mouse.vy += (y - mouse.y) * 0.4;
      } else {
        mouse.sx = x;
        mouse.sy = y;
      }
      mouse.x = x;
      mouse.y = y;
      mouse.active = true;
      wake();
    };
    const onLeave = () => {
      mouse.active = false;
      wake();
    };

    const onContextLost = (e) => {
      e.preventDefault();
      cancelAnimationFrame(rafId);
      wrap.classList.add('gl-fallback');
    };
    const onContextRestored = () => setGlKey((k) => k + 1);

    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);
    host.addEventListener('pointermove', onMove);
    host.addEventListener('pointerleave', onLeave);

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) wake();
      },
      { rootMargin: '80px' }
    );
    io.observe(wrap);

    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    resize();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      io.disconnect();
      ro.disconnect();
      host.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerleave', onLeave);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
    };
  }, [hostRef, glKey]);

  return (
    <div className={`bayer-field ${className}`} ref={wrapRef} aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  );
}