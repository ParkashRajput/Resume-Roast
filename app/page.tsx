// app/page.tsx
import RoastForm from "@/components/RoastForm";

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center px-6 py-8 sm:py-12">
      <div className="w-full max-w-2xl text-center mb-6">
        <p
          className="font-mono text-xs tracking-widest text-highlight uppercase mb-3 animate-fadeInUp"
          style={{ animationDelay: "0ms" }}
        >
          Free · Brutally honest · Takes 10 seconds
        </p>
        <h1
          className="font-display font-semibold tracking-tight text-3xl sm:text-5xl leading-tight mb-3 animate-fadeInUp"
          style={{ animationDelay: "100ms" }}
        >
          Your resume, <span className="text-redpen">circled in red pen.</span>
        </h1>
        <p
          className="text-paper/60 text-lg max-w-xl mx-auto animate-fadeInUp"
          style={{ animationDelay: "200ms" }}
        >
          Paste your resume or LinkedIn profile. Get a score, a verdict, and
          the specific lines a hiring manager would silently judge you for.
        </p>
      </div>

      <div className="w-full max-w-2xl animate-fadeInUp" style={{ animationDelay: "300ms" }}>
        <RoastForm />
      </div>

      <p className="mt-6 text-xs text-paper/30 animate-fadeInUp" style={{ animationDelay: "400ms" }}>
        No signup required. We'll ask if you want to save your roast after.
      </p>
    </main>
  );
}