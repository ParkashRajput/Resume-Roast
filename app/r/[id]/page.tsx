// app/r/[id]/page.tsx
import { sql } from "@/lib/db";
import { notFound } from "next/navigation";
import ResultCard from "@/components/ResultCard";
import ShareActions from "@/components/ShareActions";
import Link from "next/link";
import type { Metadata } from "next";
import Button from "@/components/Button";

async function getRoast(id: string) {
  const rows = await sql`
    SELECT id, input_type, score, verdict, roasts_json, fixes_json, strengths_json
    FROM roasts
    WHERE id = ${id}
  `;
  if (rows.length === 0) return null;
  return rows[0];
}

export async function generateMetadata({
  params,
}: {
  params: { id: string };
}): Promise<Metadata> {
  const roast = await getRoast(params.id);
  if (!roast) return { title: "Roast not found — RoastMyResume" };

  const title = `${roast.score}/100 — "${roast.verdict}"`;
  const description = "I got roasted by an AI hiring manager. See your own score at RoastMyResume.";
  const ogImageUrl = `/r/${params.id}/opengraph-image`;

  return {
    title,
    description,
    openGraph: { title, description, images: [ogImageUrl], type: "website" },
    twitter: { card: "summary_large_image", title, description, images: [ogImageUrl] },
  };
}

export default async function RoastPage({
  params,
  searchParams,
}: {
  params: { id: string };
  searchParams: { new?: string };
}) {
  const roast = await getRoast(params.id);
  if (!roast) notFound();

  const isNew = searchParams.new === "1";

  // F5.1: log a share-link view, but not for the creator's own immediate landing
  if (!isNew) {
    await sql`INSERT INTO events (roast_id, event_type) VALUES (${params.id}, 'share_view')`;
  }

  return (
<main className="min-h-screen flex flex-col items-center px-6 py-16 animate-fadeIn">
   <Link href="/" className="font-mono text-xs uppercase tracking-widest text-paper/40 hover:text-paper/70 mb-8">
        ← Roast your own
      </Link>

      <ResultCard
        score={roast.score}
        verdict={roast.verdict}
        roasts={roast.roasts_json}
        fixes={roast.fixes_json}
        strengths={roast.strengths_json}
      />

      <ShareActions roastId={roast.id} isNew={isNew} />

      <div className="mt-8">
       <Button href="/" className="text-lg">
  Roast my resume too
</Button>
      </div>
    </main>
  );
}