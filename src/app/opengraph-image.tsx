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
          background: "#f2efe9",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px",
          color: "#0f1b2d",
          fontFamily: "Archivo",
          fontWeight: 800,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ display: "flex", alignItems: "flex-end", fontSize: 60, fontWeight: 900, letterSpacing: -2 }}>
            ZAJSHOO
            <div style={{ width: 13, height: 13, background: "#e1251b", marginLeft: 4, marginBottom: 9 }} />
          </div>
          <div style={{ display: "flex", background: "#0f1b2d", color: "#ffffff", borderRadius: 4, padding: "6px 14px", fontSize: 24, fontWeight: 900, letterSpacing: 3 }}>
            COACH
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 92, fontWeight: 900, lineHeight: 1, letterSpacing: -3 }}>
            TRAINIERE MIT&nbsp;<span style={{ background: "#0f1b2d", color: "#ffffff", padding: "0 10px" }}>PLAN.</span>
          </div>
          <div style={{ fontSize: 92, fontWeight: 900, lineHeight: 1.08, letterSpacing: -3, color: "#e1251b" }}>UND MIT COACH.</div>
        </div>
        <div style={{ display: "flex", gap: 14, fontSize: 28, fontWeight: 700 }}>
          <div style={{ display: "flex", background: "#0f1b2d", color: "#fff", borderRadius: 6, padding: "10px 22px" }}>Trainingsplan</div>
          <div style={{ display: "flex", background: "#dce3ea", borderRadius: 6, padding: "10px 22px" }}>Ernährungsplan</div>
          <div style={{ display: "flex", background: "#e1251b", color: "#fff", borderRadius: 6, padding: "10px 22px" }}>Live-Coaching</div>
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
