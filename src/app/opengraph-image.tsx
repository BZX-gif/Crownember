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
          <div
            style={{
              position: "relative",
              width: 60,
              height: 60,
              borderRadius: 14,
              background: "#000000",
              border: "1px solid #404040",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {["<", ">", "/", "{", "}", "0", "1", "*"].map((glyph, i) => {
              const a = (i / 8) * Math.PI * 2;
              const x = 30 + 19 * Math.cos(a);
              const y = 30 + 19 * Math.sin(a);
              return (
                <span
                  key={i}
                  style={{
                    position: "absolute",
                    left: x - 6,
                    top: y - 8,
                    fontSize: 11,
                    fontWeight: 700,
                    color: i % 2 ? "#FF8A3D" : "#FF3D6E",
                    fontFamily: "monospace",
                    transform: `rotate(${(a * 180) / Math.PI + 90}deg)`,
                  }}
                >
                  {glyph}
                </span>
              );
            })}
            <span style={{ fontSize: 13, fontWeight: 700, color: "#FFD3A3", fontFamily: "monospace" }}>
              {"</>"}
            </span>
          </div>
          <div style={{ display: "flex", fontSize: 32, fontWeight: 600, letterSpacing: 0.5 }}>
            <span>Blaze</span>
            <span style={{ color: "#FF6A3D" }}>ZoneX</span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 22, color: "#FF8A3D", letterSpacing: 3 }}>
            {"<>/{}[]01 * WHERE THE WILD WEB BLOOMS"}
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
