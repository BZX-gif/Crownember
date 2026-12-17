import { ImageResponse } from "next/og";

export const runtime = "nodejs";
export const alt = "CrownRemember — Remember. Relive. Forever.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 76,
          background: "#050407",
          color: "#f5f2fa",
          fontFamily: "sans-serif",
          border: "1px solid #2b1650",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <svg width="52" height="52" viewBox="0 0 64 64" fill="none">
            <defs>
              <linearGradient id="og-bg" x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
                <stop stopColor="#8B35FF" />
                <stop offset="1" stopColor="#B56BFF" />
              </linearGradient>
            </defs>
            <rect width="64" height="64" rx="15" fill="url(#og-bg)" />
            <path d="M16.4 43.2 13.8 24.8l9.6 6.2L32 18.8l8.6 12.2 9.6-6.2-2.6 18.4z" fill="#ffffff" />
            <rect x="16" y="46" width="32" height="4.2" rx="2.1" fill="#ffffff" fillOpacity="0.92" />
            <circle cx="32" cy="16.4" r="2.7" fill="#ffffff" />
          </svg>
          <div style={{ display: "flex", fontSize: 30, fontWeight: 600, letterSpacing: 0.5 }}>
            <span>Crown</span>
            <span style={{ color: "#B56BFF" }}>Remember</span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 22, color: "#B56BFF", letterSpacing: 3 }}>
            REMEMBER. RELIVE. FOREVER.
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 18,
              fontSize: 82,
              fontWeight: 600,
              lineHeight: 1.04,
              letterSpacing: -2,
              maxWidth: 920,
            }}
          >
            Your Memories. Lifelong.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: 19,
            color: "#bdb2cf",
            borderTop: "1px solid #2b1650",
            paddingTop: 26,
          }}
        >
          <span>Forum · Rooms · Messages</span>
          <span style={{ color: "#9a8fb3" }}>crownember.vercel.app</span>
        </div>
      </div>
    ),
    size,
  );
}
