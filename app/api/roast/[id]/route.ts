// app/api/roast/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const { id } = params;

  const rows = await sql`
    SELECT id, input_type, score, verdict, roasts_json, fixes_json, strengths_json, created_at
    FROM roasts
    WHERE id = ${id}
  `;

  if (rows.length === 0) {
    return NextResponse.json({ error: "Roast not found" }, { status: 404 });
  }

  const roast = rows[0];
  return NextResponse.json({
    id: roast.id,
    inputType: roast.input_type,
    score: roast.score,
    verdict: roast.verdict,
    roasts: roast.roasts_json,
    fixes: roast.fixes_json,
    strengths: roast.strengths_json,
    createdAt: roast.created_at,
  });
}