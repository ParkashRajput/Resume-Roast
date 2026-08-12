// lib/ip.ts
import { createHash } from "crypto";
import { headers } from "next/headers";

export function getClientIp(): string {
  const h = headers();
  // Vercel sets x-forwarded-for; fall back for local dev
  const forwarded = h.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return "127.0.0.1";
}

export function hashIp(ip: string): string {
  const salt = process.env.IP_HASH_SALT || "dev-salt-change-in-prod";
  return createHash("sha256").update(ip + salt).digest("hex");
}