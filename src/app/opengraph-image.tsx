import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { ImageResponse } from "next/og";

import shapes from "@/data/generated/state-shapes.json";

export const alt = "Connectly: expand into Northern Nigeria with confidence";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const FILL: Record<string, string> = { "north-west": "#0e3b2e", "north-east": "#e8742c", "north-central": "#8db3a2" };

export default async function OpengraphImage() {
  const [font, logo] = await Promise.all([
    readFile(join(process.cwd(), "node_modules/@fontsource/figtree/files/figtree-latin-700-normal.woff")),
    readFile(join(process.cwd(), "public/brand/connectly-horizontal.png")),
  ]);
  const logoSrc = `data:image/png;base64,${logo.toString("base64")}`;
  const [, , w, h] = shapes.viewBox;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#ffffff", fontFamily: "Figtree", padding: 64 }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 560 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logoSrc} width={276} height={64} alt="" />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 62, lineHeight: 1.05, color: "#0e3b2e", letterSpacing: -1.5 }}>Expand into Northern Nigeria with confidence.</div>
            <div style={{ marginTop: 24, width: 96, height: 6, background: "#e8742c" }} />
          </div>
          <div style={{ fontSize: 22, color: "#52605b" }}>Market access and intelligence</div>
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
    { ...size, fonts: [{ name: "Figtree", data: font, style: "normal", weight: 700 }] },
  );
}
