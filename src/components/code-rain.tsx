"use client";

import { useEffect, useRef } from "react";

const GLYPHS = "01<>/{}[]()=;✿✦#$bzx".split("");
const COLORS = ["rgba(255,61,110,0.55)", "rgba(255,138,61,0.5)", "rgba(255,211,163,0.45)", "rgba(255,255,255,0.35)"];
const FONT_SIZE = 14;
const COLUMN = 20;

/**
 * Code rain behind the hero: columns of glyphs — brackets, binary,
 * and the occasional flower — fading down a pure-black canvas.
 * Scoped to its (relatively positioned) parent.
 */
export function CodeRain({ className }: { className?: string }) {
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
    let columns = 0;
    let drops: number[] = [];
    let raf = 0;
    let last = 0;
    let visible = true;

    function resize() {
      const parent = cvs.parentElement;
      width = parent?.clientWidth ?? window.innerWidth;
      height = parent?.clientHeight ?? 480;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      cvs.width = Math.floor(width * dpr);
      cvs.height = Math.floor(height * dpr);
      cvs.style.width = `${width}px`;
      cvs.style.height = `${height}px`;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.fillStyle = "#000000";
      g.fillRect(0, 0, width, height);
      columns = Math.ceil(width / COLUMN);
      drops = Array.from({ length: columns }, () => Math.random() * (height / FONT_SIZE));
    }

    function frame(t: number) {
      raf = requestAnimationFrame(frame);
      if (!visible) return; // paused off-screen: zero cost
      if (t - last < 66) return; // ~15fps is plenty for rain
      last = t;
      g.fillStyle = "rgba(0,0,0,0.09)";
      g.fillRect(0, 0, width, height);
      g.font = `${FONT_SIZE}px ui-monospace, Menlo, monospace`;
      for (let i = 0; i < columns; i++) {
        const glyph = GLYPHS[(Math.random() * GLYPHS.length) | 0];
        g.fillStyle = COLORS[(Math.random() * COLORS.length) | 0];
        g.fillText(glyph, i * COLUMN, drops[i] * FONT_SIZE);
        if (drops[i] * FONT_SIZE > height && Math.random() > 0.976) {
          drops[i] = Math.random() * -8;
        }
        drops[i] += 0.55 + Math.random() * 0.5;
      }
    }

    resize();
    raf = requestAnimationFrame(frame);
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 },
    );
    io.observe(cvs);
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className={className} />;
}
