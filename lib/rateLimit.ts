// lib/rateLimit.ts
import { sql } from "@/lib/db";

export async function isRateLimited(
  ipHash: string,
  eventType: string,
  windowMinutes: number,
  maxCount: number
): Promise<boolean> {
  const [{ count }] = await sql`
    SELECT COUNT(*)::int as count FROM events
    WHERE ip_hash = ${ipHash} AND event_type = ${eventType}
      AND created_at > NOW() - (${windowMinutes} * INTERVAL '1 minute')
  `;
  return count >= maxCount;
}

export async function logRateLimitEvent(ipHash: string, eventType: string, roastId: string | null = null) {
  await sql`INSERT INTO events (roast_id, event_type, ip_hash) VALUES (${roastId}, ${eventType}, ${ipHash})`;
}