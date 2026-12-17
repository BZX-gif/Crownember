export { Avatar } from "@/components/avatar";

import { cn } from "@/lib/utils";
import type { RankInfo } from "@/lib/ranks";
import { DevGlyph, RankGlyph, SparkIcon } from "@/components/icons";

export function RankBadge({
  rank,
  size = "sm",
  className,
}: {
  rank: RankInfo;
  size?: "xs" | "sm" | "md";
  className?: string;
}) {
  const sizes = {
    xs: "h-5 px-1.5 text-[11px] gap-1",
    sm: "h-6 px-2 text-xs gap-1.5",
    md: "h-7 px-2.5 text-xs gap-1.5",
  } as const;
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border border-line bg-[rgba(139,53,255,0.07)] font-medium text-muted",
        sizes[size],
        className,
      )}
      title={`${rank.name} · ${rank.level} level`}
    >
      <RankGlyph tier={rank.tier} size={size === "md" ? 12 : 10} />
      {rank.name}
    </span>
  );
}

export function FounderChip({
  size = "xs",
  className,
}: {
  size?: "xs" | "sm" | "md";
  className?: string;
}) {
  const sizes = {
    xs: "h-5 px-1.5 text-[11px] gap-1",
    sm: "h-6 px-2 text-xs gap-1.5",
    md: "h-7 px-2.5 text-xs gap-1.5",
  } as const;
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border border-line-strong bg-[rgba(139,53,255,0.13)] font-medium text-fg shadow-[0_0_12px_rgba(139,53,255,0.18)]",
        sizes[size],
        className,
      )}
      title="Founding member — one of the first ten people on CrownRemember"
    >
      <SparkIcon size={size === "md" ? 12 : 10} />
      Founder
    </span>
  );
}

export function DevChip({
  size = "xs",
  className,
}: {
  size?: "xs" | "sm";
  className?: string;
}) {
  const sizes = {
    xs: "h-5 px-1.5 text-[11px] gap-1",
    sm: "h-6 px-2 text-xs gap-1.5",
  } as const;
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full bg-gradient-to-b from-[#A24DFF] to-[#8B35FF] font-semibold text-white shadow-[0_0_14px_rgba(139,53,255,0.4)]",
        sizes[size],
        className,
      )}
      title="CrownRemember builder"
    >
      <DevGlyph size={size === "sm" ? 11 : 9} />
      Builder
    </span>
  );
}


