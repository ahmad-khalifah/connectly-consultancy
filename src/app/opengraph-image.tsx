import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { ImageResponse } from "next/og";

import shapes from "@/data/generated/state-shapes.json";

export const alt = "Connectly: expand into Northern Nigeria with confidence";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const FILL: Record<string, string> = { "north-west": "#6b1420", "north-east": "#22306b", "north-central": "#b8862b" };

export default async function OpengraphImage() {
  const [font, logo] = await Promise.all([
    readFile(join(process.cwd(), "node_modules/@fontsource/poppins/files/poppins-latin-600-normal.woff")),
    readFile(join(process.cwd(), "public/brand/connectly-logo-horizontal.svg")),
  ]);
  const logoSrc = `data:image/svg+xml;base64,${logo.toString("base64")}`;
  const [, , w, h] = shapes.viewBox;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#ffffff", fontFamily: "Poppins", padding: 64 }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 560 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logoSrc} width={281} height={51} alt="" />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 62, lineHeight: 1.05, color: "#1c1719", letterSpacing: -1.5 }}>Expand into Northern Nigeria with confidence.</div>
            <div style={{ marginTop: 24, width: 96, height: 6, background: "#d9a441" }} />
          </div>
          <div style={{ fontSize: 22, color: "#5d5559" }}>Market access and intelligence</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", flex: 1 }}>
          <svg viewBox={`0 0 ${w} ${h}`} width={520} height={Math.round((520 * h) / w)}>
            {shapes.shapes.map((s) => (
              <path key={s.slug} d={s.d} fill={FILL[s.region]} fillOpacity={0.88} stroke="#ffffff" strokeWidth={2} />
            ))}
          </svg>
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Poppins", data: font, style: "normal", weight: 600 }] },
  );
}
