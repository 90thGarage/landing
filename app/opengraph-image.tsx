import { ImageResponse } from "next/og";

export const alt = "90th — fast. and done properly.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const NIGHT = "#1F1F1B";
const OLD_WHITE = "#E9E6D4";
const GOLD = "#FFFB26";
const ORANGE = "#FF5837";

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
          padding: "72px 80px",
          background: NIGHT,
          color: OLD_WHITE,
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: 22,
            letterSpacing: 2,
            textTransform: "uppercase",
            opacity: 0.7,
          }}
        >
          <span>90th · Tucumán, AR</span>
          <span style={{ color: GOLD }}>● LIVE</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div
            style={{
              fontSize: 280,
              fontWeight: 800,
              lineHeight: 0.9,
              letterSpacing: -8,
              color: OLD_WHITE,
              display: "flex",
            }}
          >
            90<span style={{ color: GOLD }}>th</span>
            <span style={{ color: ORANGE }}>.</span>
          </div>
          <div
            style={{
              fontSize: 48,
              fontWeight: 600,
              lineHeight: 1.05,
              maxWidth: 1000,
              color: OLD_WHITE,
              display: "flex",
            }}
          >
            Webs y productos digitales que funcionan de verdad.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            fontSize: 22,
            letterSpacing: 1.5,
            textTransform: "uppercase",
          }}
        >
          <span style={{ opacity: 0.75 }}>14 días · sin vueltas</span>
          <span style={{ color: GOLD }}>90th.tech →</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
