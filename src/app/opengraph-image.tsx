import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "Zajshoo – Training & Coaching";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const INK = "#16130f";
const CHALK = "#f4f0e8";
const AURA = "#ff6b1f";

export default async function OgImage() {
  const font = (w: number) => readFile(join(process.cwd(), `assets/fonts/bricolage-grotesque-latin-${w}-normal.woff`));
  const [bold, heavy] = await Promise.all([font(700), font(800)]);
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: INK,
          backgroundImage: "radial-gradient(circle at 92% 108%, rgba(255,132,64,0.85) 0%, rgba(255,107,31,0.35) 22%, rgba(255,92,20,0) 48%)",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px",
          color: CHALK,
          fontFamily: "Bricolage",
          fontWeight: 800,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div style={{ display: "flex", width: 68, height: 68, borderRadius: 16, background: AURA, alignItems: "center", justifyContent: "center" }}>
            <svg width="44" height="48" viewBox="4 2 40 44">
              <path d="M6 8.5 15 14l9-11 9 11 9-5.5V19L20.5 35H42v9H6v-9l21.5-16H6z" fill={INK} />
            </svg>
          </div>
          <div style={{ display: "flex", fontSize: 64, letterSpacing: -2.5 }}>zajshoo</div>
          <div style={{ display: "flex", background: "rgba(244,240,232,0.12)", borderRadius: 999, padding: "6px 18px", fontSize: 26, fontWeight: 700 }}>
            Coach
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 104, lineHeight: 0.98, letterSpacing: -3 }}>Trainiere mit Plan.</div>
          <div style={{ display: "flex", fontSize: 104, lineHeight: 1.02, letterSpacing: -3, color: AURA }}>Und mit Coach.</div>
        </div>
        <div style={{ display: "flex", gap: 14, fontSize: 28, fontWeight: 700 }}>
          <div style={{ display: "flex", background: AURA, color: INK, borderRadius: 999, padding: "10px 24px" }}>Trainingsplan</div>
          <div style={{ display: "flex", border: "2px solid rgba(244,240,232,0.35)", borderRadius: 999, padding: "8px 22px" }}>Live-Coaching</div>
          <div style={{ display: "flex", border: "2px solid rgba(244,240,232,0.35)", borderRadius: 999, padding: "8px 22px" }}>Lifecoaching</div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Bricolage", data: bold, weight: 700, style: "normal" },
        { name: "Bricolage", data: heavy, weight: 800, style: "normal" },
      ],
    },
  );
}
