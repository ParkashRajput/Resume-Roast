// app/api/roast/[id]/email/route.ts
import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getClientIp, hashIp } from "@/lib/ip";
import { isRateLimited, logRateLimitEvent } from "@/lib/rateLimit";

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const ip = getClientIp();
  const ipHash = hashIp(ip);

  if (await isRateLimited(ipHash, "email_submit_attempt", 60, 10)) {
    return NextResponse.json({ error: "Too many attempts. Try again later." }, { status: 429 });
  }
  await logRateLimitEvent(ipHash, "email_submit_attempt");

  const body = await req.json().catch(() => ({}));
  const email = body.email;

  if (!email || typeof email !== "string" || !EMAIL_REGEX.test(email)) {
    return NextResponse.json({ error: "Invalid email" }, { status: 400 });
  }

  const rows = await sql`
    SELECT user_id, email, ip_hash, created_at FROM roasts WHERE id = ${params.id}
  `;
  if (rows.length === 0) {
    return NextResponse.json({ error: "Roast not found" }, { status: 404 });
  }
  const roast = rows[0];

  if (roast.user_id) {
    return NextResponse.json({ error: "Signed-in roasts don't need email capture" }, { status: 400 });
  }

  // --- ownership check: only the creator's own IP can attach an email ---
  if (roast.ip_hash !== ipHash) {
    return NextResponse.json({ error: "You can't edit this roast." }, { status: 403 });
  }

  // --- freshness check: only allow within 30 minutes of creation ---
  const createdAt = new Date(roast.created_at).getTime();
  if (Date.now() - createdAt > 30 * 60 * 1000) {
    return NextResponse.json({ error: "This roast is no longer editable." }, { status: 403 });
  }

  if (roast.email) {
    return NextResponse.json({ error: "Email already saved for this roast." }, { status: 400 });
  }

  await sql`UPDATE roasts SET email = ${email} WHERE id = ${params.id}`;
  await sql`INSERT INTO events (roast_id, event_type, ip_hash) VALUES (${params.id}, 'email_submitted', ${ipHash})`;

  return NextResponse.json({ ok: true });
}