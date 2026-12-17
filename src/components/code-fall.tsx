"use client";

import { useEffect, useRef } from "react";

const GLYPH_COLORS = ["#FF3D6E", "#FF6A3D", "#FF8A3D", "#FF9AB8", "#FFD3A3", "#FF7AA8"];
const GLYPH_POOL = "<>/{}[]01✿❀#$bzx".split("");

interface Glyph {
  x: number;
  y: number;
  size: number;
  speed: number;
  sway: number;
  swaySpeed: number;
  phase: number;
  rotation: number;
  spin: number;
  alpha: number;
  color: string;
  char: string;
}

/**
 * Code tumbling over the whole site, forever: glyphs fall, sway
 * and revolve as they drop. One full-viewport canvas, ~55 glyphs.
 * Renders nothing for reduced-motion users.
 */
export function CodeFall() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const cvs: HTMLCanvasElement = canvas;
    const g: CanvasRenderingContext2D = ctx;

    let width = 0;
    let height = 0;
    let glyphs: Glyph[] = [];
    let raf = 0;

    function spawn(anywhere: boolean): Glyph {
      return {
        x: Math.random() * width,
        y: anywhere ? Math.random() * height : -24,
        size: 11 + Math.random() * 9,
        speed: 0.35 + Math.random() * 0.95,
        sway: 12 + Math.random() * 30,
        swaySpeed: 0.0006 + Math.random() * 0.0012,
        phase: Math.random() * Math.PI * 2,
        rotation: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.03,
        alpha: 0.3 + Math.random() * 0.5,
        color: GLYPH_COLORS[(Math.random() * GLYPH_COLORS.length) | 0],
        char: GLYPH_POOL[(Math.random() * GLYPH_POOL.length) | 0],
      };
    }

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cvs.width = Math.floor(width * dpr);
      cvs.height = Math.floor(height * dpr);
      cvs.style.width = `${width}px`;
      cvs.style.height = `${height}px`;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.max(16, Math.min(56, Math.floor(width / 26)));
      glyphs = Array.from({ length: count }, () => spawn(true));
    }

    function drawGlyph(gl: Glyph, t: number) {
      const x = gl.x + Math.sin(t * gl.swaySpeed + gl.phase) * gl.sway * 0.4;
      g.save();
      g.translate(x, gl.y);
      g.rotate(gl.rotation);
      g.globalAlpha = gl.alpha;
      g.fillStyle = gl.color;
      g.font = `600 ${gl.size}px ui-monospace, Menlo, monospace`;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(gl.char, 0, 0);
      g.restore();
    }

    function frame(t: number) {
      g.clearRect(0, 0, width, height);
      for (let i = 0; i < glyphs.length; i++) {
        const gl = glyphs[i];
        gl.y += gl.speed;
        gl.rotation += gl.spin;
        if (gl.y > height + 28) glyphs[i] = spawn(false);
        drawGlyph(gl, t);
      }
      raf = requestAnimationFrame(frame);
    }

    resize();
    raf = requestAnimationFrame(frame);
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[70]"
    />
  );
}
