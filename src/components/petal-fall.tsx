"use client";

import { useEffect, useRef } from "react";

const PETAL_COLORS = ["#FF3D6E", "#FF6A3D", "#FF8A3D", "#FF9AB8", "#FFD3A3", "#FF7AA8"];

interface Petal {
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
}

/**
 * Petals drifting over the whole site, forever. One full-viewport
 * canvas, transform-only per-petal motion, ~60 petals max.
 * Renders nothing for reduced-motion users (CSS also stops the
 * SVG blooms that accompany it).
 */
export function PetalFall() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    // Aliases with definite types for use inside nested closures.
    const cvs: HTMLCanvasElement = canvas;
    const g: CanvasRenderingContext2D = ctx;

    let width = 0;
    let height = 0;
    let petals: Petal[] = [];
    let raf = 0;

    function spawn(anywhere: boolean): Petal {
      return {
        x: Math.random() * width,
        y: anywhere ? Math.random() * height : -20,
        size: 5 + Math.random() * 8,
        speed: 0.35 + Math.random() * 0.9,
        sway: 14 + Math.random() * 34,
        swaySpeed: 0.0006 + Math.random() * 0.0012,
        phase: Math.random() * Math.PI * 2,
        rotation: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.02,
        alpha: 0.35 + Math.random() * 0.45,
        color: PETAL_COLORS[(Math.random() * PETAL_COLORS.length) | 0],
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
      const count = Math.max(18, Math.min(64, Math.floor(width / 22)));
      petals = Array.from({ length: count }, () => spawn(true));
    }

    function drawPetal(p: Petal, t: number) {
      const x = p.x + Math.sin(t * p.swaySpeed + p.phase) * p.sway * 0.4;
      g.save();
      g.translate(x, p.y);
      g.rotate(p.rotation);
      g.globalAlpha = p.alpha;
      g.fillStyle = p.color;
      g.beginPath();
      // A petal: pointed oval.
      g.moveTo(0, -p.size);
      g.bezierCurveTo(p.size * 0.75, -p.size * 0.3, p.size * 0.55, p.size * 0.7, 0, p.size);
      g.bezierCurveTo(-p.size * 0.55, p.size * 0.7, -p.size * 0.75, -p.size * 0.3, 0, -p.size);
      g.fill();
      g.restore();
    }

    function frame(t: number) {
      g.clearRect(0, 0, width, height);
      for (let i = 0; i < petals.length; i++) {
        const p = petals[i];
        p.y += p.speed;
        p.rotation += p.spin;
        if (p.y > height + 24) petals[i] = spawn(false);
        drawPetal(p, t);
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
