"use client";

import { useEffect, useId, useRef } from "react";
import { cn } from "@/lib/utils";

export type BloomVariant = "pink" | "flame" | "gold";

const GLYPH_POOL = "<>/{}[]01✿".split("");

const VARIANT_COLORS: Record<BloomVariant, [string, string]> = {
  pink: ["#FF3D6E", "#FF7AA8"],
  flame: ["#FF5E3D", "#FF8A3D"],
  gold: ["#FF8A3D", "#FFD3A3"],
};

function petalAngles(count: number, offset = 0) {
  return Array.from({ length: count }, (_, i) => offset + (360 / count) * i);
}

/**
 * A code-flower: petals are not drawn — they are *arranged* out of
 * code glyphs (<>/{}01✿) laid along petal spokes, revolving slowly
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
  const glyphFor = (i: number) => GLYPH_POOL[(i * 3 + (variant === "gold" ? 2 : 0)) % GLYPH_POOL.length];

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
        {petalAngles(8).map((a, pi) => (
          <g key={a} transform={`rotate(${a} 50 50)`} fontSize="10" fill={pi % 2 ? c2 : c1}>
            <text x="50" y="18">{glyphFor(pi * 3)}</text>
            <text x="50" y="29">{glyphFor(pi * 3 + 1)}</text>
            <text x="50" y="40">{glyphFor(pi * 3 + 2)}</text>
          </g>
        ))}
        {ring &&
          petalAngles(8, 22.5).map((a, pi) => (
            <g key={`i-${a}`} transform={`rotate(${a} 50 50)`} fontSize="8" fill={pi % 2 ? c1 : "#FFD3A3"} opacity="0.85">
              <text x="50" y="30">{glyphFor(pi * 4 + 1)}</text>
              <text x="50" y="39">{glyphFor(pi * 4 + 3)}</text>
            </g>
          ))}
      </g>
      <text
        x="50"
        y="54"
        textAnchor="middle"
        dominantBaseline="central"
        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
        fontWeight="700"
        fontSize="14"
        fill="#FFD3A3"
      >
        {"</>"}
      </text>
    </svg>
  );
}

interface CodeGlyph {
  /** radians, in the glyph's local ring space */
  angle: number;
  /** 0..1 along the petal ellipse */
  t: number;
  ring: number;
  petal: number;
  char: string;
  phase: number;
  size: number;
}

const RINGS = [
  { petals: 12, dist: 0.52, a: 0.4, b: 0.19, glyphs: 13, spin: 1, colors: ["#FF3D6E", "#FF5E8A", "#FF7AA8"], font: 17 },
  { petals: 9, dist: 0.34, a: 0.27, b: 0.14, glyphs: 11, spin: -1.6, colors: ["#FF6A3D", "#FF8A3D", "#FF9E5E"], font: 15 },
  { petals: 7, dist: 0.2, a: 0.17, b: 0.1, glyphs: 10, spin: 2.4, colors: ["#FFD3A3", "#FFB03D", "#FFE9D2"], font: 13 },
] as const;

const CANVAS_GLYPHS = "<>/{}[]();=01✿❀✦#$bzx".split("");

/**
 * The hero code-flower: hundreds of glyphs arranged along petal
 * ellipses, each ring revolving at its own speed (counter-rotating
 * like a living mandala), characters mutating as they orbit,
 * around a pulsing "</>" heart. Canvas, no images.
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

    const glyphs: CodeGlyph[] = [];
    RINGS.forEach((ring, ri) => {
      for (let p = 0; p < ring.petals; p++) {
        for (let i = 0; i < ring.glyphs; i++) {
          glyphs.push({
            angle: (p / ring.petals) * Math.PI * 2 + (ri % 2 ? 0.35 : 0),
            t: (i / ring.glyphs) * Math.PI * 2,
            ring: ri,
            petal: p,
            char: CANVAS_GLYPHS[(Math.random() * CANVAS_GLYPHS.length) | 0],
            phase: Math.random() * Math.PI * 2,
            size: ring.font * (0.85 + Math.random() * 0.35),
          });
        }
      }
    });

    let raf = 0;
    let rotation = 0;
    let width = 0;
    let height = 0;

    function resize() {
      const parent = cvs.parentElement;
      width = parent?.clientWidth ?? 400;
      height = parent?.clientHeight ?? 400;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cvs.width = Math.floor(width * dpr);
      cvs.height = Math.floor(height * dpr);
      cvs.style.width = `${width}px`;
      cvs.style.height = `${height}px`;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reduced) draw(0);
    }

    function draw(time: number) {
      g.clearRect(0, 0, width, height);
      const cx = width / 2;
      const cy = height / 2;
      const unit = Math.min(width, height) / 400;

      // heart glow
      const glow = g.createRadialGradient(cx, cy, 0, cx, cy, 120 * unit);
      glow.addColorStop(0, "rgba(255,61,110,0.30)");
      glow.addColorStop(0.55, "rgba(255,138,61,0.12)");
      glow.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = glow;
      g.beginPath();
      g.arc(cx, cy, 120 * unit, 0, Math.PI * 2);
      g.fill();

      g.textAlign = "center";
      g.textBaseline = "middle";

      for (const glyph of glyphs) {
        const ring = RINGS[glyph.ring];
        const a = glyph.angle + rotation * ring.spin + (glyph.ring === 1 ? Math.PI : 0);
        const dist = ring.dist * 400 * unit;
        const along = ring.a * 400 * unit * Math.cos(glyph.t);
        const across = ring.b * 400 * unit * Math.sin(glyph.t);
        const ex = dist + along;
        const ey = across;
        const cos = Math.cos(a);
        const sin = Math.sin(a);
        const x = cx + ex * cos - ey * sin;
        const y = cy + ex * sin + ey * cos;
        const twinkle = 0.55 + 0.45 * Math.sin(time * 0.002 + glyph.phase);
        g.font = `600 ${glyph.size * unit}px ui-monospace, Menlo, monospace`;
        g.fillStyle = ring.colors[(glyph.petal + glyph.ring) % ring.colors.length];
        g.globalAlpha = reduced ? 0.9 : 0.35 + twinkle * 0.6;
        g.save();
        g.translate(x, y);
        g.rotate(a + Math.PI / 2);
        g.fillText(glyph.char, 0, 0);
        g.restore();
      }
      g.globalAlpha = 1;

      // pulsing heart
      const pulse = reduced ? 1 : 1 + 0.07 * Math.sin(time * 0.0024);
      g.font = `700 ${34 * unit * pulse}px ui-monospace, Menlo, monospace`;
      g.fillStyle = "#FFD3A3";
      g.fillText("</>", cx, cy + 1);
      g.font = `700 ${13 * unit}px ui-monospace, Menlo, monospace`;
      g.fillStyle = "rgba(255,61,110,0.9)";
      g.fillText("✿", cx, cy - 30 * unit * pulse);
    }

    function frame(time: number) {
      rotation += 0.0011;
      // glyphs mutate as they orbit — the code rewrites itself
      for (let i = 0; i < 7; i++) {
        const glyph = glyphs[(Math.random() * glyphs.length) | 0];
        glyph.char = CANVAS_GLYPHS[(Math.random() * CANVAS_GLYPHS.length) | 0];
      }
      draw(time);
      raf = requestAnimationFrame(frame);
    }

    resize();
    if (!reduced) raf = requestAnimationFrame(frame);
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <div className={cn("relative mx-auto aspect-square w-full max-w-[540px]", className)} aria-hidden="true">
      <canvas ref={canvasRef} className="absolute inset-0" />
    </div>
  );
}
