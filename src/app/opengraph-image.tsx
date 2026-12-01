import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "Zajshoo – Training & Coaching";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OgImage() {
  const font = (w: number) => readFile(join(process.cwd(), `assets/fonts/archivo-latin-${w}-normal.woff`));
  const [heavy, black] = await Promise.all([font(800), font(900)]);
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: "#fbf6ee",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px",
          color: "#1f1a14",
          fontFamily: "Archivo",
          fontWeight: 800,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ display: "flex", alignItems: "flex-end", fontSize: 64, fontWeight: 900, letterSpacing: -3 }}>
            zajshoo
            <div style={{ width: 16, height: 16, borderRadius: 16, background: "#ee2a1e", marginLeft: 4, marginBottom: 12 }} />
          </div>
          <div style={{ display: "flex", background: "#d4f25a", borderRadius: 999, padding: "6px 18px", fontSize: 26, fontWeight: 800, transform: "rotate(-3deg)" }}>
            COACH
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 96, fontWeight: 800, lineHeight: 1, letterSpacing: -3 }}>
            Trainiere mit&nbsp;<span style={{ background: "#d4f25a", padding: "0 8px" }}>Plan.</span>
          </div>
          <div style={{ fontSize: 96, fontWeight: 800, lineHeight: 1.05, letterSpacing: -3, color: "#ee2a1e" }}>Und mit Coach.</div>
        </div>
        <div style={{ display: "flex", gap: 14, fontSize: 28, fontWeight: 700 }}>
          <div style={{ display: "flex", background: "#d4f25a", borderRadius: 999, padding: "10px 24px" }}>Trainingsplan</div>
          <div style={{ display: "flex", background: "#ddd2ff", borderRadius: 999, padding: "10px 24px" }}>Ernährungsplan</div>
          <div style={{ display: "flex", background: "#ffe4df", borderRadius: 999, padding: "10px 24px" }}>Live-Coaching</div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Archivo", data: heavy, weight: 800, style: "normal" },
        { name: "Archivo", data: black, weight: 900, style: "normal" },
      ],
    },
  );
}
