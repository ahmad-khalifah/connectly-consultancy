import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { ImageResponse } from "next/og";

export const alt = "Connectly: expand your business into Northern Nigeria";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  const [font, logo] = await Promise.all([
    readFile(join(process.cwd(), "node_modules/@fontsource/figtree/files/figtree-latin-700-normal.woff")),
    readFile(join(process.cwd(), "public/brand/connectly-horizontal-reverse.png")),
  ]);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#0e3b2e", fontFamily: "Figtree", padding: 72 }}>
        <img src={`data:image/png;base64,${logo.toString("base64")}`} width={276} height={64} alt="" />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 76, lineHeight: 1.02, color: "#f5efe4", letterSpacing: -2, maxWidth: 900 }}>Expand your business into Northern Nigeria.</div>
          <div style={{ marginTop: 28, width: 120, height: 8, background: "#e8742c" }} />
        </div>
        <div style={{ fontSize: 26, color: "#f5efe4", opacity: 0.8 }}>Market intelligence, market entry and customer acquisition</div>
      </div>
    ),
    { ...size, fonts: [{ name: "Figtree", data: font, style: "normal", weight: 700 }] },
  );
}
