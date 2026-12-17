"use client";

import { useEffect, useRef } from "react";

const GLYPH_COLORS = ["#FF3D6E", "#FF6A3D", "#FF8A3D", "#FF9AB8", "#FFD3A3"];
const GLYPH_POOL = "<>/{}[]01✿#$".split("");
const COLUMN_GAP = 46;
const SS = 2;

interface FallGlyph {
  x: number;
  y: number;
  speed: number; // px per second
  size: number;
  alpha: number;
  color: string;
  char: string;
}

type Sprite = { canvas: HTMLCanvasElement; w: number; h: number };

/**
 * Code raining gently over the whole site in neat columns —
 * orderly, not scattered. Glyphs are pre-rendered sprites,
 * capped at ~30fps and 1.25x pixel ratio, so it costs almost
 * nothing. Renders nothing for reduced-motion users.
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

    const sprites = new Map<string, Sprite>();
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
    let glyphs: FallGlyph[] = [];
    let raf = 0;
    let lastTime = 0;
    let lastDraw = 0;

    function spawn(x: number, anywhere: boolean): FallGlyph {
      return {
        x,
        y: anywhere ? Math.random() * height : -30 - Math.random() * 60,
        speed: 26 + Math.random() * 34,
        size: 13 + Math.random() * 4,
        alpha: 0.28 + Math.random() * 0.4,
        color: GLYPH_COLORS[(Math.random() * GLYPH_COLORS.length) | 0],
        char: GLYPH_POOL[(Math.random() * GLYPH_POOL.length) | 0],
      };
    }

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      cvs.width = Math.floor(width * dpr);
      cvs.height = Math.floor(height * dpr);
      cvs.style.width = `${width}px`;
      cvs.style.height = `${height}px`;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const columns = Math.max(4, Math.floor(width / COLUMN_GAP));
      glyphs = [];
      for (let i = 0; i < columns; i++) {
        const x = (i + 0.5) * (width / columns);
        glyphs.push(spawn(x, true));
      }
    }

    function frame(time: number) {
      raf = requestAnimationFrame(frame);
      if (time - lastDraw < 33) return; // ~30fps cap
      const dt = lastTime ? Math.min(time - lastTime, 100) : 16;
      lastTime = time;
      lastDraw = time;

      g.clearRect(0, 0, width, height);
      for (let i = 0; i < glyphs.length; i++) {
        const gl = glyphs[i];
        gl.y += (gl.speed * dt) / 1000;
        if (gl.y > height + 32) glyphs[i] = spawn(gl.x, false);
        const s = spriteFor(gl.char, gl.color, Math.round(gl.size));
        g.globalAlpha = gl.alpha;
        g.drawImage(s.canvas, gl.x - s.w / 2, gl.y - s.h / 2, s.w, s.h);
      }
      g.globalAlpha = 1;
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
