// app/api/roast/[id]/event/route.ts
import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getClientIp, hashIp } from "@/lib/ip";
import { isRateLimited } from "@/lib/rateLimit";

const ALLOWED_EVENTS = ["image_download", "share_view"];

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const ip = getClientIp();
  const ipHash = hashIp(ip);

  if (await isRateLimited(ipHash, "generic_event", 10, 30)) {
    return NextResponse.json({ error: "Too many requests." }, { status: 429 });
  }

  const body = await req.json().catch(() => ({}));
  const eventType = body.eventType;

  if (!ALLOWED_EVENTS.includes(eventType)) {
    return NextResponse.json({ error: "Invalid event type" }, { status: 400 });
  }

  await sql`INSERT INTO events (roast_id, event_type, ip_hash) VALUES (${params.id}, ${eventType}, ${ipHash})`;
  return NextResponse.json({ ok: true });
}