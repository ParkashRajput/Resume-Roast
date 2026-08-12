// app/r/[id]/opengraph-image.tsx
import { ImageResponse } from "next/og";
import { sql } from "@/lib/db";

export const runtime = "nodejs";
export const alt = "RoastMyResume result";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

async function loadFont() {
  const res = await fetch(
    "https://github.com/google/fonts/raw/main/apache/roboto/static/Roboto-Regular.ttf"
  );
  return res.arrayBuffer();
}

export default async function OgImage({ params }: { params: { id: string } }) {
  const [rows, fontData] = await Promise.all([
    sql`SELECT score, verdict FROM roasts WHERE id = ${params.id}`,
    loadFont(),
  ]);
  const roast = rows[0] ?? { score: 0, verdict: "Not found" };

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#171512",
          padding: 80,
          fontFamily: "Roboto",
        }}
      >
        <div
          style={{
            display: "flex",
            width: 140,
            height: 140,
            borderRadius: "50%",
            border: "6px solid #D62828",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 64,
            fontWeight: 600,
            color: "#F7F3EA",
            transform: "rotate(-6deg)",
            marginBottom: 40,
          }}
        >
          {roast.score}
        </div>
        <div
          style={{
            fontSize: 56,
            fontWeight: 600,
            color: "#F7F3EA",
            textAlign: "center",
            maxWidth: 900,
            lineHeight: 1.2,
          }}
        >
          {roast.verdict}
        </div>
        <div
          style={{
            fontSize: 28,
            color: "#8A8578",
            marginTop: 40,
          }}
        >
          RoastMyResume
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        {
          name: "Roboto",
          data: fontData,
          style: "normal",
          weight: 400,
        },
      ],
    }
  );
}