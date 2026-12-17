import Link from "next/link";
import { cn } from "@/lib/utils";

const MARK_GLYPHS = ["<", ">", "/", "{", "}", "0", "1", "✿"];

/**
 * The BlazeZoneX mark: a flower shaped out of code — glyphs
 * arranged as revolving petals around a "</>" heart, on black.
 */
export function BrandMark({
  size = 28,
  className,
  standalone = false,
}: {
  size?: number;
  className?: string;
  standalone?: boolean;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      role={standalone ? "img" : undefined}
      aria-label={standalone ? "BlazeZoneX" : undefined}
      aria-hidden={standalone ? undefined : true}
      focusable="false"
    >
      <rect width="32" height="32" rx="9" fill="#000000" stroke="#FFFFFF" strokeOpacity="0.18" strokeWidth="1.2" />
      <g
        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
        textAnchor="middle"
        dominantBaseline="central"
        fontWeight="700"
      >
        {MARK_GLYPHS.map((glyph, i) => {
          const a = (i / 8) * Math.PI * 2;
          const x = 16 + 9.4 * Math.cos(a);
          const y = 16 + 9.4 * Math.sin(a);
          return (
            <text
              key={`o-${i}`}
              x={x}
              y={y}
              fontSize="5.6"
              fill={i % 2 ? "#FF8A3D" : "#FF3D6E"}
              transform={`rotate(${(a * 180) / Math.PI + 90} ${x} ${y})`}
            >
              {glyph}
            </text>
          );
        })}
        {MARK_GLYPHS.map((glyph, i) => {
          const a = ((i + 0.5) / 8) * Math.PI * 2;
          const x = 16 + 6 * Math.cos(a);
          const y = 16 + 6 * Math.sin(a);
          return (
            <text
              key={`i-${i}`}
              x={x}
              y={y}
              fontSize="4"
              fill={i % 2 ? "#FFD3A3" : "#FF7AA8"}
              opacity="0.9"
              transform={`rotate(${(a * 180) / Math.PI + 90} ${x} ${y})`}
            >
              {glyph}
            </text>
          );
        })}
        <text x="16" y="16.5" fontSize="6.4" fill="#FFD3A3">
          {"</>"}
        </text>
      </g>
    </svg>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "text-[16px] font-semibold leading-none tracking-[-0.01em] text-fg",
        className,
      )}
    >
      Blaze<span className="text-gradient-royal">ZoneX</span>
    </span>
  );
}

export function Brand({
  href = "/",
  size = 28,
  wordmark = true,
  className,
}: {
  href?: string;
  size?: number;
  wordmark?: boolean;
  className?: string;
}) {
  return (
    <Link
      href={href}
      aria-label="BlazeZoneX — home"
      className={cn(
        "group inline-flex items-center gap-2.5 text-white transition-opacity hover:opacity-85",
        className,
      )}
    >
      <BrandMark size={size} />
      {wordmark && <Wordmark />}
    </Link>
  );
}
