// components/ResultCard.tsx
type RoastItem = { quote: string; critique: string };

type ResultCardProps = {
  score: number;
  verdict: string;
  roasts: RoastItem[];
  fixes: string[];
  strengths: string[];
};

const CIRCUMFERENCE = 2 * Math.PI * 44; // r=44

function scoreColor(score: number) {
  if (score >= 70) return "text-highlight";
  if (score >= 40) return "text-amber";
  return "text-redpen";
}

export default function ResultCard({ score, verdict, roasts, fixes, strengths }: ResultCardProps) {
  return (
    <div
      id="result-card"
      className="relative bg-paper text-ink rounded-2xl p-6 sm:p-10 max-w-2xl w-full mx-auto shadow-card overflow-hidden"
    >
      {/* Subtle paper grain texture */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.035] mix-blend-multiply"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />

      {/* Score + verdict header */}
      <div className="flex flex-col sm:flex-row items-center sm:items-center gap-4 sm:gap-6 mb-8 text-center sm:text-left">
        <div className="relative shrink-0 w-24 h-24" style={{ transform: "rotate(-6deg)" }}>
          <svg viewBox="0 0 100 100" className="w-24 h-24 -rotate-90">
            <circle cx="50" cy="50" r="44" fill="none" strokeWidth="6" className="stroke-ink/10" />
            <circle
              cx="50"
              cy="50"
              r="44"
              fill="none"
              strokeWidth="6"
              strokeLinecap="round"
              stroke="currentColor"
              className={`${scoreColor(score)} animate-drawCircle`}
            />
          </svg>
          <div
            className={`absolute inset-0 flex items-center justify-center font-mono text-3xl font-semibold ${scoreColor(
              score
            )} animate-fadeIn`}
            style={{ animationDelay: "900ms" }}
          >
            {score}
          </div>
        </div>
        <div className="animate-fadeInUp" style={{ animationDelay: "200ms" }}>
          <p className="font-mono text-xs uppercase tracking-widest text-ink/40 mb-1">
            RoastMyResume verdict
          </p>
          <h2 className="font-display font-semibold text-2xl sm:text-3xl leading-tight">{verdict}</h2>
        </div>
      </div>

      {/* Roast callouts, staggered in one by one */}
      <div className="space-y-4 mb-8">
        {roasts.map((r, i) => (
          <div
            key={i}
            className="border-l-4 border-redpen pl-4 py-1 animate-fadeInUp"
            style={{ animationDelay: `${350 + i * 120}ms` }}
          >
            <p className="font-body text-sm italic text-ink/70 mb-1">"{r.quote}"</p>
            <p className="font-body text-sm text-ink">{r.critique}</p>
          </div>
        ))}
      </div>

      {/* Fixes */}
      {fixes.length > 0 && (
        <div
          className="mb-6 animate-fadeInUp"
          style={{ animationDelay: `${350 + roasts.length * 120 + 100}ms` }}
        >
          <p className="font-mono text-xs uppercase tracking-widest text-ink/40 mb-2">
            Fix these
          </p>
          <ul className="space-y-1.5">
            {fixes.map((f, i) => (
              <li key={i} className="text-sm flex gap-2">
                <span className="text-redpen shrink-0">→</span>
                <span>{f}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Strengths */}
      {strengths.length > 0 && (
        <div
          className="bg-highlight/20 rounded-lg px-4 py-3 animate-fadeInUp"
          style={{ animationDelay: `${350 + roasts.length * 120 + 200}ms` }}
        >
          <p className="font-mono text-xs uppercase tracking-widest text-ink/40 mb-2">
            What's working
          </p>
          <ul className="space-y-1">
            {strengths.map((s, i) => (
              <li key={i} className="text-sm">
                {s}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}