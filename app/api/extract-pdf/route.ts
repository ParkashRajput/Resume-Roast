// app/api/extract-pdf/route.ts
import { NextRequest, NextResponse } from "next/server";
import pdfParse from "pdf-parse/lib/pdf-parse.js";
import { getClientIp, hashIp } from "@/lib/ip";
import { isRateLimited, logRateLimitEvent } from "@/lib/rateLimit";

const MAX_SIZE_BYTES = 5 * 1024 * 1024;

export async function POST(req: NextRequest) {
  try {
    // --- request size guard, before we read anything into memory ---
    const contentLength = req.headers.get("content-length");
    if (contentLength && parseInt(contentLength, 10) > MAX_SIZE_BYTES + 1024 * 1024) {
      return NextResponse.json({ error: "File too large" }, { status: 413 });
    }

    const ip = getClientIp();
    const ipHash = hashIp(ip);

    // --- rate limit: 10 PDF extractions per 15 minutes per IP ---
    if (await isRateLimited(ipHash, "pdf_extract", 15, 10)) {
      return NextResponse.json(
        { error: "Too many PDF uploads. Wait a bit and try again." },
        { status: 429 }
      );
    }

    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }
    if (file.type !== "application/pdf") {
      return NextResponse.json({ error: "Only PDF files are supported" }, { status: 400 });
    }
    if (file.size > MAX_SIZE_BYTES) {
      return NextResponse.json({ error: "File must be under 5MB" }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    // --- real content check: PDF files start with the "%PDF" magic bytes ---
    // (file.type is client-supplied and trivially spoofable, this isn't)
    if (buffer.subarray(0, 4).toString("ascii") !== "%PDF") {
      return NextResponse.json({ error: "That file isn't a valid PDF." }, { status: 400 });
    }

    const data = await pdfParse(buffer);
    const text = data.text.trim();

    if (text.length < 50) {
      return NextResponse.json(
        {
          error:
            "Couldn't extract readable text from this PDF. It might be a scanned image - try pasting the text instead.",
        },
        { status: 422 }
      );
    }

    await logRateLimitEvent(ipHash, "pdf_extract");

    return NextResponse.json({ text });
  } catch (err: any) {
    console.error("PDF extraction error:", err);
    return NextResponse.json({ error: "Couldn't read that PDF." }, { status: 500 });
  }
}