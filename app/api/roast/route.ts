// app/api/roast/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { sql } from "@/lib/db";
import { generateRoast } from "@/lib/roast";
import { generateRoastId } from "@/lib/id";
import { getClientIp, hashIp } from "@/lib/ip";
import { scrubPii } from "@/lib/pii";

const MIN_LENGTH = 100;
const MAX_LENGTH = 15000;
const HOURLY_LIMIT = 50;
const DAILY_LIMIT = 200;

export async function POST(req: NextRequest) {
const contentLength = req.headers.get("content-length");
if (contentLength && parseInt(contentLength, 10) > 100 * 1024) {
  return NextResponse.json({ error: "Request too large" }, { status: 413 });
}
  try {
    const body = await req.json();
    const { text, inputType } = body as { text?: string; inputType?: string };

    // --- F1.4 validation ---
    if (!text || typeof text !== "string") {
      return NextResponse.json({ error: "Missing text" }, { status: 400 });
    }
    if (inputType !== "resume" && inputType !== "linkedin") {
      return NextResponse.json({ error: "Invalid inputType" }, { status: 400 });
    }
    if (text.length < MIN_LENGTH) {
      return NextResponse.json(
        { error: `Text too short. Minimum ${MIN_LENGTH} characters.` },
        { status: 400 }
      );
    }
    if (text.length > MAX_LENGTH) {
      return NextResponse.json(
        { error: `Text too long. Maximum ${MAX_LENGTH} characters.` },
        { status: 400 }
      );
    }

    // --- identify requester ---
    const ip = getClientIp();
    const ipHash = hashIp(ip);
    const session = await getServerSession(authOptions);
    const userId = (session?.user as any)?.id ?? null;

    // --- F4.1: rate limiting ---
    const [{ count: hourCount }] = await sql`
      SELECT COUNT(*)::int as count FROM roasts
      WHERE ip_hash = ${ipHash} AND created_at > NOW() - INTERVAL '1 hour'
    `;
    if (hourCount >= HOURLY_LIMIT) {
      return NextResponse.json(
        { error: `You've hit the hourly limit (${HOURLY_LIMIT} roasts/hour). Try again later.` },
        { status: 429 }
      );
    }

    const [{ count: dayCount }] = await sql`
      SELECT COUNT(*)::int as count FROM roasts
      WHERE ip_hash = ${ipHash} AND created_at > NOW() - INTERVAL '1 day'
    `;
    if (dayCount >= DAILY_LIMIT) {
      return NextResponse.json(
        { error: `You've hit the daily limit (${DAILY_LIMIT} roasts/day). Come back tomorrow.` },
        { status: 429 }
      );
    }

    // --- F2: generate the roast ---
    let result;
    try {
      result = await generateRoast({ text, inputType });
    } catch (err: any) {
      if (err.code === "INVALID_INPUT") {
        return NextResponse.json(
          {
            error: "This doesn't look like a resume or LinkedIn profile. Try pasting the real thing!",
          },
          { status: 422 }
        );
      }
      throw err;
    }

    // --- F4.4: scrub PII before persisting ---
    const storedText = scrubPii(text);

    // --- F3.1: persist ---
    const id = generateRoastId();
    await sql`
      INSERT INTO roasts (id, user_id, input_type, input_text, score, verdict, roasts_json, fixes_json, strengths_json, ip_hash)
      VALUES (
        ${id}, ${userId}, ${inputType}, ${storedText},
        ${result.score}, ${result.verdict},
        ${JSON.stringify(result.roasts)}, ${JSON.stringify(result.fixes)}, ${JSON.stringify(result.strengths)},
        ${ipHash}
      )
    `;

    // --- F5.1: log event ---
    await sql`INSERT INTO events (roast_id, event_type) VALUES (${id}, 'created')`;

    return NextResponse.json({
      id,
      score: result.score,
      verdict: result.verdict,
      roasts: result.roasts,
      fixes: result.fixes,
      strengths: result.strengths,
    });
  } catch (err: any) {
    console.error("POST /api/roast error:", err);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}