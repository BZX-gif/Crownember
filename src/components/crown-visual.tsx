/**
 * The CrownRemember hero crown: a translucent crystal crown drawn in SVG
 * with violet facet gradients, orbital light rings and drifting sparks.
 * Pure markup + CSS motion — no images, no external assets, and every
 * animation stops under prefers-reduced-motion (globals.css).
 */
export function CrownVisual({ className }: { className?: string }) {
  return (
    <div className={className} aria-hidden="true">
      <div className="animate-crown-float relative mx-auto aspect-square w-full max-w-[520px]">
        {/* Halo */}
        <div className="animate-crown-halo absolute inset-[8%] rounded-full bg-[radial-gradient(circle,rgba(139,53,255,0.34)_0%,rgba(139,53,255,0.12)_42%,transparent_68%)] blur-2xl" />
        {/* Orbital rings */}
        <div className="animate-crown-orbit absolute inset-[4%] [transform-style:preserve-3d]">
          <svg viewBox="0 0 400 400" className="h-full w-full -rotate-12">
            <ellipse cx="200" cy="200" rx="188" ry="74" fill="none" stroke="rgba(181,107,255,0.35)" strokeWidth="1.2" strokeDasharray="3 7" />
            <circle cx="374" cy="168" r="3.2" fill="#B56BFF" />
          </svg>
        </div>
        <div className="animate-crown-orbit-rev absolute inset-[13%]">
          <svg viewBox="0 0 400 400" className="h-full w-full rotate-12">
            <ellipse cx="200" cy="200" rx="186" ry="88" fill="none" stroke="rgba(139,53,255,0.28)" strokeWidth="1" />
            <circle cx="36" cy="238" r="2.4" fill="#DCBFFF" />
          </svg>
        </div>

        {/* Crystal crown */}
        <svg viewBox="0 0 420 340" className="absolute inset-0 m-auto h-[78%] w-[86%] drop-shadow-[0_18px_60px_rgba(139,53,255,0.45)]">
          <defs>
            <linearGradient id="cr-crown-body" x1="60" y1="60" x2="360" y2="280" gradientUnits="userSpaceOnUse">
              <stop stopColor="#C99AFF" stopOpacity="0.95" />
              <stop offset="0.38" stopColor="#8B35FF" stopOpacity="0.82" />
              <stop offset="0.72" stopColor="#5E1BB8" stopOpacity="0.9" />
              <stop offset="1" stopColor="#9D4DFF" stopOpacity="0.85" />
            </linearGradient>
            <linearGradient id="cr-crown-facet" x1="210" y1="40" x2="210" y2="270" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FFFFFF" stopOpacity="0.75" />
              <stop offset="0.45" stopColor="#E3CCFF" stopOpacity="0.28" />
              <stop offset="1" stopColor="#8B35FF" stopOpacity="0.08" />
            </linearGradient>
            <linearGradient id="cr-crown-band" x1="70" y1="236" x2="350" y2="236" gradientUnits="userSpaceOnUse">
              <stop stopColor="#B56BFF" />
              <stop offset="0.5" stopColor="#8B35FF" />
              <stop offset="1" stopColor="#B56BFF" />
            </linearGradient>
            <radialGradient id="cr-gem" cx="0.35" cy="0.3" r="0.9">
              <stop stopColor="#FFFFFF" />
              <stop offset="0.45" stopColor="#D6B3FF" />
              <stop offset="1" stopColor="#8B35FF" />
            </radialGradient>
          </defs>

          {/* Crown body */}
          <path
            d="M62 252 44 96l78 62 88-118 88 118 78-62-18 156z"
            fill="url(#cr-crown-body)"
            stroke="rgba(220,191,255,0.65)"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Centre facet light */}
          <path d="M210 40 122 158l88 94 88-94z" fill="url(#cr-crown-facet)" opacity="0.7" />
          {/* Side facets */}
          <path d="M44 96l78 62-60 94z" fill="#FFFFFF" opacity="0.12" />
          <path d="M376 96l-78 62 60 94z" fill="#3B0E7A" opacity="0.35" />
          <path d="M122 158 210 252 150 262z" fill="#FFFFFF" opacity="0.1" />
          <path d="M298 158 210 252l60 10z" fill="#2A0754" opacity="0.3" />
          {/* Rim highlights */}
          <path d="M44 96l78 62" stroke="rgba(255,255,255,0.75)" strokeWidth="2" strokeLinecap="round" />
          <path d="M376 96l-78 62" stroke="rgba(255,255,255,0.5)" strokeWidth="2" strokeLinecap="round" />
          {/* Band */}
          <rect x="58" y="246" width="304" height="26" rx="9" fill="url(#cr-crown-band)" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
          <rect x="58" y="246" width="304" height="9" rx="4.5" fill="#FFFFFF" opacity="0.22" />

          {/* Point jewels */}
          <circle cx="210" cy="34" r="11" fill="url(#cr-gem)" stroke="rgba(255,255,255,0.8)" strokeWidth="1.4" />
          <circle cx="44" cy="90" r="8" fill="url(#cr-gem)" stroke="rgba(255,255,255,0.7)" strokeWidth="1.2" />
          <circle cx="376" cy="90" r="8" fill="url(#cr-gem)" stroke="rgba(255,255,255,0.7)" strokeWidth="1.2" />
          <circle cx="122" cy="152" r="6.5" fill="url(#cr-gem)" opacity="0.95" />
          <circle cx="298" cy="152" r="6.5" fill="url(#cr-gem)" opacity="0.95" />
          {/* Band gems */}
          <circle cx="122" cy="259" r="5" fill="#F3E9FF" />
          <circle cx="210" cy="259" r="6.5" fill="#FFFFFF" stroke="#B56BFF" strokeWidth="1.4" />
          <circle cx="298" cy="259" r="5" fill="#F3E9FF" />
        </svg>

        {/* Sparks */}
        <span className="absolute left-[16%] top-[22%] h-1 w-1 rounded-full bg-[#DCBFFF] shadow-[0_0_10px_2px_rgba(181,107,255,0.8)]" />
        <span className="absolute right-[20%] top-[30%] h-1.5 w-1.5 rounded-full bg-white shadow-[0_0_12px_3px_rgba(139,53,255,0.75)]" />
        <span className="absolute bottom-[24%] left-[28%] h-1 w-1 rounded-full bg-[#B56BFF] shadow-[0_0_9px_2px_rgba(181,107,255,0.8)]" />
        <span className="absolute bottom-[32%] right-[14%] h-1 w-1 rounded-full bg-[#DCBFFF] shadow-[0_0_9px_2px_rgba(139,53,255,0.8)]" />
      </div>
    </div>
  );
}
