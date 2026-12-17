import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * The BlazeZoneX mark: a flower in full bloom on pure black —
 * pink petals melting into flame orange around a warm heart.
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
      <defs>
        <linearGradient id="bz-mark-petal" x1="16" y1="4" x2="16" y2="26" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FF3D6E" />
          <stop offset="1" stopColor="#FF8A3D" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="9" fill="#000000" stroke="#FFFFFF" strokeOpacity="0.18" strokeWidth="1.2" />
      <g fill="url(#bz-mark-petal)">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
          <ellipse key={a} cx="16" cy="10.2" rx="3.1" ry="5.4" transform={`rotate(${a} 16 16)`} />
        ))}
      </g>
      <circle cx="16" cy="16" r="3.4" fill="#FFD3A3" />
      <circle cx="16" cy="16" r="1.5" fill="#FF3D6E" />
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
