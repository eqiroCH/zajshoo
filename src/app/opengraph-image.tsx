import { ImageResponse } from "next/og";

export const alt = "Zajshoo – Training & Coaching";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: "#f4f1eb",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px",
          color: "#17150f",
        }}
      >
        <div style={{ display: "flex", alignItems: "flex-end", fontSize: 64, fontWeight: 900, letterSpacing: -1 }}>
          ZAJSHOO
          <div style={{ width: 18, height: 18, borderRadius: 18, background: "#e1251b", marginLeft: 6, marginBottom: 12 }} />
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 96, fontWeight: 800, lineHeight: 1, letterSpacing: -3 }}>Trainiere mit Plan.</div>
          <div style={{ fontSize: 96, fontWeight: 800, lineHeight: 1.05, letterSpacing: -3, color: "#e1251b" }}>Und mit Coach.</div>
        </div>
        <div style={{ display: "flex", gap: 16, fontSize: 30, color: "#5c564c" }}>
          Trainingsplan · Ernährungsplan · Live-Coaching
        </div>
      </div>
    ),
    size,
  );
}
