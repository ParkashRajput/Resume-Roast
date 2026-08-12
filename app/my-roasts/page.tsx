// app/my-roasts/page.tsx
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { sql } from "@/lib/db";
import Link from "next/link";
import Button from "@/components/Button";

function BadgeIcon({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="w-16 h-16 rounded-full border-4 border-redpen flex items-center justify-center text-redpen mb-5"
      style={{ transform: "rotate(-6deg)" }}
    >
      {children}
    </div>
  );
}

export default async function MyRoastsPage() {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as any)?.id;

  if (!userId) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center px-6 text-center">
        <BadgeIcon>
          <span className="font-mono text-xl">?</span>
        </BadgeIcon>
        <h1 className="font-display font-semibold text-3xl mb-3">Sign in to see your roasts</h1>
        <p className="text-paper/50 mb-8 max-w-sm">
          Your past roasts are saved to your account the moment you're signed in.
        </p>
        <Button href="/">Go home</Button>
      </main>
    );
  }

  const roasts = await sql`
    SELECT id, input_type, score, verdict, created_at
    FROM roasts
    WHERE user_id = ${userId}
    ORDER BY created_at DESC
  `;

  return (
    <main className="min-h-screen px-6 py-12 max-w-2xl mx-auto">
      <h1 className="font-display font-semibold text-3xl mb-8">My Roasts</h1>

      {roasts.length === 0 ? (
        <div className="flex flex-col items-center text-center py-16">
          <BadgeIcon>
            <span className="font-mono text-2xl">0</span>
          </BadgeIcon>
          <h2 className="font-display font-semibold text-xl mb-2">No roasts yet</h2>
          <p className="text-paper/50 mb-8 max-w-xs">
            Paste your resume or LinkedIn profile and see what a hiring manager would really think.
          </p>
          <Button href="/">Get roasted</Button>
        </div>
      ) : (
        <div className="space-y-3">
          {roasts.map((r: any) => (
            <Link
              key={r.id}
              href={`/r/${r.id}`}
              className="flex items-center justify-between bg-paper text-ink rounded-lg px-5 py-4 hover:opacity-90 transition-opacity"
            >
              <div>
                <p className="font-display font-medium text-lg">{r.verdict}</p>
                <p className="text-xs text-ink/50 font-mono uppercase">
                  {r.input_type} · {new Date(r.created_at).toLocaleDateString()}
                </p>
              </div>
              <div className="font-mono text-2xl font-semibold">{r.score}</div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}