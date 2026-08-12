// app/not-found.tsx
import Button from "@/components/Button";

export default function NotFound() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6 text-center">
      <div
        className="w-20 h-20 rounded-full border-4 border-redpen flex items-center justify-center font-mono text-2xl font-semibold text-redpen mb-6"
        style={{ transform: "rotate(-6deg)" }}
      >
        404
      </div>
      <h1 className="font-display font-semibold text-3xl mb-3">
        This page got roasted out of existence.
      </h1>
      <p className="text-paper/50 mb-8 max-w-md">
        The page you're looking for doesn't exist, or the link's a little off. Let's get you back on track.
      </p>
      <Button href="/">Roast my resume</Button>
    </main>
  );
}