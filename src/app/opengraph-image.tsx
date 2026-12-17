import { ImageResponse } from "next/og";

export const runtime = "nodejs";
export const alt = "BlazeZoneX — Where the wild web blooms";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const PETALS = [0, 45, 90, 135, 180, 225, 270, 315];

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
          background: "#000000",
          color: "#fafafa",
          fontFamily: "sans-serif",
          border: "1px solid #262626",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <svg width="56" height="56" viewBox="0 0 32 32" fill="none">
            <defs>
              <linearGradient id="og-petal" x1="16" y1="4" x2="16" y2="26" gradientUnits="userSpaceOnUse">
                <stop stopColor="#FF3D6E" />
                <stop offset="1" stopColor="#FF8A3D" />
              </linearGradient>
            </defs>
            <rect width="32" height="32" rx="9" fill="#000000" stroke="#ffffff" strokeOpacity="0.25" strokeWidth="1.2" />
            <g fill="url(#og-petal)">
              {PETALS.map((a) => (
                <ellipse key={a} cx="16" cy="10.2" rx="3.1" ry="5.4" transform={`rotate(${a} 16 16)`} />
              ))}
            </g>
            <circle cx="16" cy="16" r="3.4" fill="#FFD3A3" />
          </svg>
          <div style={{ display: "flex", fontSize: 32, fontWeight: 600, letterSpacing: 0.5 }}>
            <span>Blaze</span>
            <span style={{ color: "#FF6A3D" }}>ZoneX</span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 22, color: "#FF8A3D", letterSpacing: 3 }}>
            {"</>"} WHERE THE WILD WEB BLOOMS {"{ }"}
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 18,
              fontSize: 84,
              fontWeight: 600,
              lineHeight: 1.04,
              letterSpacing: -2,
              maxWidth: 940,
            }}
          >
            Plant it. Post it. Watch it bloom.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: 19,
            color: "#b8b8b8",
            borderTop: "1px solid #262626",
            paddingTop: 26,
          }}
        >
          <span>Forum · Rooms · Groups · Messages</span>
          <span style={{ color: "#8f8f8f" }}>crownember.vercel.app</span>
        </div>
      </div>
    ),
    size,
  );
}
