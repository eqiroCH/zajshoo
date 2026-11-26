import { ImageResponse } from "next/og";

export const alt = "Coach Zajshoo – Training & Coaching";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", background: "#0a0a0a", display: "flex", flexDirection: "column", justifyContent: "center", padding: "72px" }}>
        <div style={{ color: "#a8a8a8", fontSize: 44, letterSpacing: 10, fontWeight: 700 }}>COACH</div>
        <div style={{ color: "#f2f2f2", fontSize: 200, fontWeight: 900, lineHeight: 1, letterSpacing: -6 }}>ZAJSHOO</div>
        <div style={{ display: "flex", marginTop: 36 }}>
          <div style={{ background: "#e5141b", color: "#fff", fontSize: 44, fontWeight: 800, padding: "12px 24px", transform: "rotate(-2deg)" }}>
            KLARER PLAN. ECHTE BETREUUNG.
          </div>
        </div>
      </div>
    ),
    size,
  );
}
