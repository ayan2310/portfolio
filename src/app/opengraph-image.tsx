import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { hero } from "@/content/profile";

export const alt = `${hero.title}: ${hero.ask}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const FONT_DIR = join(process.cwd(), "node_modules/@fontsource/bricolage-grotesque/files");

const C = {
  canvas: "#eceff4",
  ink: "#121a33",
  ink2: "#39425a",
  layout: "#3146d4",
  copy: "#b8226e",
  github: "#97520a",
};

/** A finished slot with the dashed outline and the cursor that just built it (the site's motif). */
function Tag({ label, color }: { label: string; color: string }) {
  return (
    <div
      style={{
        position: "absolute",
        top: -13,
        left: 14,
        display: "flex",
        padding: "2px 10px",
        borderRadius: 999,
        background: color,
        color: "#fff",
        fontSize: 18,
      }}
    >
      {label}
    </div>
  );
}

/** Social preview (Open Graph / Twitter), rendered at build time. */
export default async function OpengraphImage() {
  const [bold, regular] = await Promise.all([
    readFile(join(FONT_DIR, "bricolage-grotesque-latin-700-normal.woff")),
    readFile(join(FONT_DIR, "bricolage-grotesque-latin-400-normal.woff")),
  ]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "flex-start",
          padding: "0 88px",
          background: C.canvas,
          fontFamily: "Bricolage",
          color: C.ink,
        }}
      >
        <div style={{ display: "flex", fontSize: 28, color: C.ink2 }}>{hero.kicker}</div>

        <div
          style={{
            position: "relative",
            display: "flex",
            marginTop: 30,
            padding: "6px 18px 14px",
            border: `2px dashed ${C.layout}`,
            borderRadius: 14,
          }}
        >
          <Tag label="layout" color={C.layout} />
          <div style={{ fontSize: 112, fontWeight: 700, letterSpacing: -4, lineHeight: 1, whiteSpace: "nowrap" }}>
            {hero.title}
          </div>
        </div>

        <div
          style={{
            position: "relative",
            display: "flex",
            marginTop: 40,
            padding: "14px 18px",
            border: `2px dashed ${C.copy}`,
            borderRadius: 14,
          }}
        >
          <Tag label="copy" color={C.copy} />
          <div style={{ fontSize: 36, fontWeight: 700, color: C.layout, whiteSpace: "nowrap" }}>{hero.ask}</div>
        </div>

        <div style={{ display: "flex", marginTop: 34, fontSize: 26, color: C.ink2 }}>{hero.winsLine}</div>

        {/* The github cursor, mid-flight. */}
        <div style={{ position: "absolute", right: 96, top: 118, display: "flex" }}>
          <svg width="34" height="44" viewBox="0 0 14 18">
            <path
              d="M1 1 L1 15.5 L4.9 11.9 L7.6 17.2 L10 16 L7.4 10.8 L12.6 10.8 Z"
              fill={C.github}
              stroke="#fff"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
          </svg>
          <div
            style={{
              display: "flex",
              marginTop: 38,
              marginLeft: -6,
              padding: "2px 10px",
              borderRadius: 999,
              background: C.github,
              color: "#fff",
              fontSize: 18,
            }}
          >
            github
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Bricolage", data: bold, weight: 700, style: "normal" },
        { name: "Bricolage", data: regular, weight: 400, style: "normal" },
      ],
    },
  );
}
