"use client";

import { useEffect, useRef, useState } from "react";
import { Bloom, type BloomVariant } from "@/components/flower";

interface Burst {
  id: number;
  x: number;
  y: number;
  size: number;
  variant: BloomVariant;
}

const VARIANTS: BloomVariant[] = ["pink", "flame", "gold"];

/**
 * Click anywhere and a flower blooms there, then withers away.
 * Purely decorative and pointer-transparent: it never intercepts
 * a click meant for the page underneath.
 */
export function FlowerBurst() {
  const [bursts, setBursts] = useState<Burst[]>([]);
  const nextId = useRef(1);
  const timers = useRef(new Map<number, ReturnType<typeof setTimeout>>());

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    function onPointerDown(event: PointerEvent) {
      const id = nextId.current++;
      const burst: Burst = {
        id,
        x: event.clientX,
        y: event.clientY,
        size: 46 + Math.random() * 44,
        variant: VARIANTS[id % VARIANTS.length],
      };
      setBursts((prev) => [...prev.slice(-14), burst]);
      const timer = setTimeout(() => {
        setBursts((prev) => prev.filter((b) => b.id !== id));
        timers.current.delete(id);
      }, 980);
      timers.current.set(id, timer);
    }

    window.addEventListener("pointerdown", onPointerDown);
    const owned = timers.current;
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      for (const t of owned.values()) clearTimeout(t);
      owned.clear();
    };
  }, []);

  if (bursts.length === 0) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[80] overflow-hidden">
      {bursts.map((b) => (
        <span
          key={b.id}
          className="bloom-burst absolute"
          style={{ left: b.x, top: b.y, width: b.size, height: b.size }}
        >
          <Bloom size={b.size} variant={b.variant} ring={false} />
        </span>
      ))}
    </div>
  );
}
