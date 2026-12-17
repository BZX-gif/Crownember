import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * The CrownRemember mark: a crystal crown on a royal-purple tile.
 * Jewelled points, a clean band, and a small gem — legible at 16px
 * in the tab bar and unmistakable at hero size.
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
      aria-label={standalone ? "CrownRemember" : undefined}
      aria-hidden={standalone ? undefined : true}
      focusable="false"
    >
      <defs>
        <linearGradient id="cr-mark-bg" x1="4" y1="3" x2="28" y2="29" gradientUnits="userSpaceOnUse">
          <stop stopColor="#8B35FF" />
          <stop offset="0.55" stopColor="#A24DFF" />
          <stop offset="1" stopColor="#B56BFF" />
        </linearGradient>
        <linearGradient id="cr-mark-crown" x1="9" y1="9" x2="23" y2="23" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#E9D9FF" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="9" fill="url(#cr-mark-bg)" />
      <rect x="0.75" y="0.75" width="30.5" height="30.5" rx="8.25" fill="none" stroke="#FFFFFF" strokeOpacity="0.22" strokeWidth="1.5" />
      <path
        d="M8.2 21.6 6.9 12.4l4.7 3.1L16 9.4l4.4 6.1 4.7-3.1-1.3 9.2z"
        fill="url(#cr-mark-crown)"
      />
      <rect x="8" y="23" width="16" height="2.1" rx="1.05" fill="#FFFFFF" fillOpacity="0.92" />
      <circle cx="16" cy="8.2" r="1.35" fill="#FFFFFF" />
      <circle cx="6.6" cy="10.8" r="1" fill="#FFFFFF" fillOpacity="0.85" />
      <circle cx="25.4" cy="10.8" r="1" fill="#FFFFFF" fillOpacity="0.85" />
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
      Crown<span className="text-gradient-royal">Remember</span>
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
      aria-label="CrownRemember — home"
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
