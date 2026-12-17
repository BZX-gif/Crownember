"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

export type BloomVariant = "pink" | "flame" | "gold";

const GLYPH_POOL = "<>/{}[]01✿".split("");

const VARIANT_COLORS: Record<BloomVariant, [string, string]> = {
  pink: ["#FF3D6E", "#FF7AA8"],
  flame: ["#FF5E3D", "#FF8A3D"],
  gold: ["#FF8A3D", "#FFD3A3"],
};

interface OutlinePoint {
  x: number;
  y: number;
  /** tangent angle (rad) along the petal outline */
  rot: number;
  char: string;
}

/**
 * Points along one petal's outline (a pointed lens/teardrop from
 * base to tip and back). Glyphs sit ON the outline, rotated along
 * the path tangent — code literally drawing the petal shape.
 */
function petalOutline(
  cx: number,
  cy: number,
  angle: number,
  rBase: number,
  len: number,
  maxW: number,
  samples: number[],
  step: number,
): OutlinePoint[] {
  const dir = { x: Math.cos(angle), y: Math.sin(angle) };
  const perp = { x: -dir.y, y: dir.x };
  const left: { x: number; y: number }[] = [];
  const right: { x: number; y: number }[] = [];
  for (const s of samples) {
    const along = rBase + s * len;
    const w = Math.sin(Math.PI * s) * maxW;
    left.push({ x: cx + dir.x * along - perp.x * w, y: cy + dir.y * along - perp.y * w });
    right.push({ x: cx + dir.x * along + perp.x * w, y: cy + dir.y * along + perp.y * w });
  }
  // continuous outline: left edge out, right edge back (tip shared)
  const path = [...left.reverse(), ...right.slice(1)];
  return path.map((p, i) => {
    const prev = path[Math.max(0, i - 1)];
    const next = path[Math.min(path.length - 1, i + 1)];
    return {
      ...p,
      rot: Math.atan2(next.y - prev.y, next.x - prev.x),
      char: GLYPH_POOL[(step + i * 2) % GLYPH_POOL.length],
    };
  });
}

/**
 * A code-flower: petals are drawn by code glyphs (<>/{}01✿) laid
 * along clean petal outlines, revolving as one coherent flower
 * around a "</>" heart. Unfurls with the bloom-in animation.
 */
export function Bloom({
  size = 64,
  variant = "pink",
  delay = 0,
  className,
  ring = true,
}: {
  size?: number;
  variant?: BloomVariant;
  delay?: number;
  className?: string;
  ring?: boolean;
}) {
  const [c1, c2] = VARIANT_COLORS[variant];
  const samples = [0.16, 0.34, 0.52, 0.7, 0.86, 1];

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={cn("bloom-in shrink-0", className)}
      style={{ animationDelay: `${delay}s` }}
    >
      <g
        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
        textAnchor="middle"
        dominantBaseline="central"
        className="animate-bloom-spin"
        style={{ transformBox: "fill-box", transformOrigin: "center" }}
      >
        {Array.from({ length: 8 }, (_, pi) => {
          const angle = -Math.PI / 2 + (pi / 8) * Math.PI * 2;
          const pts = petalOutline(50, 50, angle, 13, 34, 10.5, samples, pi * 3);
          return pts.map((pt, i) => (
            <text
              key={`${pi}-${i}`}
              x={pt.x}
              y={pt.y}
              fontSize="8.5"
              fontWeight="700"
              fill={pi % 2 ? c2 : c1}
              transform={`rotate(${(pt.rot * 180) / Math.PI} ${pt.x} ${pt.y})`}
            >
              {pt.char}
            </text>
          ));
        })}
        {ring &&
          Array.from({ length: 8 }, (_, pi) => {
            const angle = -Math.PI / 2 + ((pi + 0.5) / 8) * Math.PI * 2;
            const pts = petalOutline(50, 50, angle, 11, 23, 7.5, [0.25, 0.5, 0.75, 1], pi * 4 + 1);
            return pts.map((pt, i) => (
              <text
                key={`i-${pi}-${i}`}
                x={pt.x}
                y={pt.y}
                fontSize="7"
                fontWeight="700"
                fill={pi % 2 ? "#FFD3A3" : c1}
                opacity="0.9"
                transform={`rotate(${(pt.rot * 180) / Math.PI} ${pt.x} ${pt.y})`}
              >
                {pt.char}
              </text>
            ));
          })}
      </g>
      <text
        x="50"
        y="54"
        textAnchor="middle"
        dominantBaseline="central"
        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
        fontWeight="700"
        fontSize="13"
        fill="#FFD3A3"
      >
        {"</>"}
      </text>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Hero code-flower (canvas, sprite-based for zero-lag rendering)      */
/* ------------------------------------------------------------------ */

interface FlowerGlyph {
  x: number;
  y: number;
  rot: number;
  ring: number;
  char: string;
  color: string;
  size: number;
  phase: number;
}

const CANVAS_GLYPHS = "<>/{}[]();=01✿❀#$bzx".split("");

function buildFlowerGlyphs(): FlowerGlyph[] {
  const glyphs: FlowerGlyph[] = [];
  const centre = 200;
  const rings = [
    { petals: 8, offset: 0, rBase: 40, len: 146, maxW: 54, size: 17, colors: ["#FF3D6E", "#FF5E8A", "#FF7AA8", "#FF6A3D"] },
    { petals: 8, offset: Math.PI / 8, rBase: 30, len: 102, maxW: 38, size: 14, colors: ["#FF8A3D", "#FFB03D", "#FFD3A3", "#FF7AA8"] },
  ];
  const samples = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.88, 0.95, 1];

  rings.forEach((ring, ri) => {
    for (let p = 0; p < ring.petals; p++) {
      const angle = -Math.PI / 2 + ring.offset + (p / ring.petals) * Math.PI * 2;
      const pts = petalOutline(centre, centre, angle, ring.rBase, ring.len, ring.maxW, samples, p * 3 + ri);
      for (const pt of pts) {
        glyphs.push({
          x: pt.x,
          y: pt.y,
          rot: pt.rot,
          ring: ri,
          char: pt.char,
          color: ring.colors[p % ring.colors.length],
          size: ring.size,
          phase: Math.random() * Math.PI * 2,
        });
      }
    }
  });

  // a clean ring of glyphs around the heart
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    glyphs.push({
      x: centre + 34 * Math.cos(a),
      y: centre + 34 * Math.sin(a),
      rot: a + Math.PI / 2,
      ring: 1,
      char: CANVAS_GLYPHS[i % CANVAS_GLYPHS.length],
      color: "#FFD3A3",
      size: 12,
      phase: Math.random() * Math.PI * 2,
    });
  }
  return glyphs;
}

type Sprite = { canvas: HTMLCanvasElement; w: number; h: number };

/**
 * The hero code-flower: glyphs trace clean petal outlines forming
 * one unmistakable flower that revolves in an endless loop —
 * slow rotation plus a gentle breathing bloom. Glyphs are
 * pre-rendered sprites (no per-frame font work), the loop pauses
 * off-screen, and everything caps at ~30fps. Zero lag.
 */
export function FlowerMandala({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const cvs: HTMLCanvasElement = canvas;
    const g: CanvasRenderingContext2D = ctx;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const glyphs = buildFlowerGlyphs();
    const sprites = new Map<string, Sprite>();
    const SS = 2; // supersample sprites for crispness

    function spriteFor(char: string, color: string, size: number): Sprite {
      const key = `${char}|${color}|${size}`;
      let s = sprites.get(key);
      if (s) return s;
      const px = Math.ceil(size * SS);
      const tile = document.createElement("canvas");
      tile.width = tile.height = px * 2;
      const tc = tile.getContext("2d")!;
      tc.font = `700 ${px}px ui-monospace, Menlo, monospace`;
      tc.fillStyle = color;
      tc.textAlign = "center";
      tc.textBaseline = "middle";
      tc.fillText(char, tile.width / 2, tile.height / 2 + px * 0.04);
      s = { canvas: tile, w: tile.width / SS, h: tile.height / SS };
      sprites.set(key, s);
      return s;
    }

    let width = 0;
    let height = 0;
    let raf = 0;
    let running = false;
    let visible = true;
    let lastTime = 0;
    let lastDraw = 0;
    let rotation = 0;

    function resize() {
      const parent = cvs.parentElement;
      width = parent?.clientWidth ?? 400;
      height = parent?.clientHeight ?? 400;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      cvs.width = Math.floor(width * dpr);
      cvs.height = Math.floor(height * dpr);
      cvs.style.width = `${width}px`;
      cvs.style.height = `${height}px`;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reduced) draw(0, 0);
    }

    function draw(time: number, rot: number) {
      g.clearRect(0, 0, width, height);
      const cx = width / 2;
      const cy = height / 2;
      const unit = Math.min(width, height) / 400;
      const breath = reduced ? 1 : 1 + 0.03 * Math.sin(time * 0.00085);

      const glow = g.createRadialGradient(cx, cy, 0, cx, cy, 130 * unit);
      glow.addColorStop(0, "rgba(255,61,110,0.26)");
      glow.addColorStop(0.55, "rgba(255,138,61,0.10)");
      glow.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = glow;
      g.beginPath();
      g.arc(cx, cy, 130 * unit, 0, Math.PI * 2);
      g.fill();

      for (const glyph of glyphs) {
        const ringRot = glyph.ring === 0 ? rot : rot * 1.25;
        const cos = Math.cos(ringRot);
        const sin = Math.sin(ringRot);
        const lx = (glyph.x - 200) * breath;
        const ly = (glyph.y - 200) * breath;
        const x = cx + (lx * cos - ly * sin) * unit;
        const y = cy + (lx * sin + ly * cos) * unit;
        const s = spriteFor(glyph.char, glyph.color, glyph.size);
        const tw = reduced ? 1 : 0.78 + 0.22 * Math.sin(time * 0.0016 + glyph.phase);
        g.save();
        g.globalAlpha = tw;
        g.translate(x, y);
        g.rotate(glyph.rot + ringRot);
        const w = s.w * unit;
        const h = s.h * unit;
        g.drawImage(s.canvas, -w / 2, -h / 2, w, h);
        g.restore();
      }
      g.globalAlpha = 1;

      // heart (never rotates — always readable)
      const pulse = reduced ? 1 : 1 + 0.05 * Math.sin(time * 0.0018);
      g.font = `700 ${32 * unit * pulse}px ui-monospace, Menlo, monospace`;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillStyle = "#FFD3A3";
      g.fillText("</>", cx, cy + 1);
    }

    function frame(time: number) {
      raf = requestAnimationFrame(frame);
      if (!visible) return;
      if (time - lastDraw < 33) return; // ~30fps cap
      const dt = lastTime ? Math.min(time - lastTime, 100) : 16;
      lastTime = time;
      lastDraw = time;
      rotation += dt * 0.00013; // one full revolution ≈ 48s
      // glyphs occasionally rewrite themselves — positions never move
      for (let i = 0; i < 3; i++) {
        const glyph = glyphs[(Math.random() * glyphs.length) | 0];
        glyph.char = CANVAS_GLYPHS[(Math.random() * CANVAS_GLYPHS.length) | 0];
      }
      draw(time, rotation);
    }

    function start() {
      if (running || reduced) return;
      running = true;
      lastTime = 0;
      lastDraw = 0;
      raf = requestAnimationFrame(frame);
    }
    function stop() {
      running = false;
      cancelAnimationFrame(raf);
    }

    resize();
    if (!reduced) {
      start();
      const io = new IntersectionObserver(
        (entries) => {
          visible = entries[0]?.isIntersecting ?? true;
          if (visible) start();
          else stop();
        },
        { threshold: 0.02 },
      );
      if (cvs.parentElement) io.observe(cvs.parentElement);
      window.addEventListener("resize", resize);
      return () => {
        stop();
        io.disconnect();
        window.removeEventListener("resize", resize);
      };
    }
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);

  return (
    <div className={cn("relative mx-auto aspect-square w-full max-w-[540px]", className)} aria-hidden="true">
      <canvas ref={canvasRef} className="absolute inset-0" />
    </div>
  );
}
