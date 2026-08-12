// app/my-roasts/loading.tsx
export default function LoadingMyRoasts() {
  return (
    <main className="min-h-screen px-6 py-12 max-w-2xl mx-auto">
      <div className="h-9 w-40 bg-paper/10 rounded mb-8 animate-pulse" />
      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-[72px] bg-paper/10 rounded-lg animate-pulse" />
        ))}
      </div>
    </main>
  );
}