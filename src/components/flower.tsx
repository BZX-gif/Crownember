"use client";

import { useId } from "react";
import { cn } from "@/lib/utils";

export type BloomVariant = "pink" | "flame" | "gold";

const GRADIENTS: Record<BloomVariant, [string, string]> = {
  pink: ["#FF3D6E", "#FF7AA8"],
  flame: ["#FF5E3D", "#FF8A3D"],
  gold: ["#FF8A3D", "#FFD3A3"],
};

function petalAngles(count: number, offset = 0) {
  return Array.from({ length: count }, (_, i) => offset + (360 / count) * i);
}

/**
 * A single flower revealing itself: layered petals unfurl from a
 * tight bud with the `bloom-in` animation (CSS handles motion and
 * reduced-motion). Centre the bud grows from viewBox (50,50).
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
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const gid = `bloom-${uid}`;
  const [c1, c2] = GRADIENTS[variant];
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
      <defs>
        <linearGradient id={gid} x1="50" y1="8" x2="50" y2="92" gradientUnits="userSpaceOnUse">
          <stop stopColor={c1} />
          <stop offset="1" stopColor={c2} />
        </linearGradient>
      </defs>
      <g fill={`url(#${gid})`}>
        {petalAngles(8).map((a) => (
          <ellipse key={`o-${a}`} cx="50" cy="25" rx="11.5" ry="24" transform={`rotate(${a} 50 50)`} />
        ))}
        {ring &&
          petalAngles(8, 22.5).map((a) => (
            <ellipse
              key={`i-${a}`}
              cx="50"
              cy="33"
              rx="8"
              ry="17"
              opacity="0.72"
              transform={`rotate(${a} 50 50)`}
            />
          ))}
      </g>
      <circle cx="50" cy="50" r="9.5" fill="#FFD3A3" />
      <circle cx="50" cy="50" r="4.2" fill="#FF3D6E" />
    </svg>
  );
}

/**
 * The hero flower: concentric petal rings counter-rotating around
 * a breathing heart of light. Pure SVG + CSS motion.
 */
export function FlowerMandala({ className }: { className?: string }) {
  return (
    <div className={cn("relative mx-auto aspect-square w-full max-w-[520px]", className)} aria-hidden="true">
      <div className="animate-bloom-breathe absolute inset-[10%] rounded-full bg-[radial-gradient(circle,rgba(255,61,110,0.32)_0%,rgba(255,138,61,0.14)_45%,transparent_68%)] blur-2xl" />
      <svg viewBox="0 0 400 400" className="absolute inset-0 h-full w-full drop-shadow-[0_18px_60px_rgba(255,61,110,0.35)]">
        <defs>
          <linearGradient id="mandala-outer" x1="200" y1="20" x2="200" y2="380" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FF3D6E" />
            <stop offset="1" stopColor="#FF8A3D" />
          </linearGradient>
          <linearGradient id="mandala-inner" x1="200" y1="90" x2="200" y2="310" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FF8A3D" />
            <stop offset="1" stopColor="#FFB03D" />
          </linearGradient>
        </defs>
        <g
          fill="url(#mandala-outer)"
          className="animate-bloom-spin"
          style={{ transformBox: "fill-box", transformOrigin: "center" }}
        >
          {petalAngles(12).map((a) => (
            <ellipse key={`mo-${a}`} cx="200" cy="86" rx="30" ry="78" opacity="0.85" transform={`rotate(${a} 200 200)`} />
          ))}
        </g>
        <g
          fill="url(#mandala-inner)"
          className="animate-bloom-spin-rev"
          style={{ transformBox: "fill-box", transformOrigin: "center" }}
        >
          {petalAngles(9, 20).map((a) => (
            <ellipse key={`mi-${a}`} cx="200" cy="122" rx="24" ry="60" opacity="0.8" transform={`rotate(${a} 200 200)`} />
          ))}
        </g>
        <circle cx="200" cy="200" r="42" fill="#FFD3A3" />
        <circle cx="200" cy="200" r="24" fill="#FF8A3D" />
        <circle cx="200" cy="200" r="11" fill="#FF3D6E" />
      </svg>
      <span className="absolute left-[16%] top-[24%] h-1.5 w-1.5 rounded-full bg-[#FFD3A3] shadow-[0_0_12px_3px_rgba(255,138,61,0.8)]" />
      <span className="absolute bottom-[20%] right-[14%] h-1 w-1 rounded-full bg-[#FF7AA8] shadow-[0_0_10px_2px_rgba(255,61,110,0.8)]" />
      <span className="absolute right-[26%] top-[12%] h-1 w-1 rounded-full bg-white shadow-[0_0_10px_2px_rgba(255,255,255,0.7)]" />
    </div>
  );
}
