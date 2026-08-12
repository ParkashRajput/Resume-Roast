// app/r/[id]/loading.tsx
export default function LoadingRoast() {
  return (
    <main className="min-h-screen flex flex-col items-center px-6 py-16">
      <div className="h-4 w-24 bg-paper/10 rounded mb-8 animate-pulse" />
      <div className="bg-paper/10 rounded-2xl p-6 sm:p-10 max-w-2xl w-full mx-auto animate-pulse">
        <div className="flex items-center gap-6 mb-8">
          <div className="w-24 h-24 rounded-full bg-paper/20 shrink-0" />
          <div className="flex-1 space-y-2">
            <div className="h-3 w-32 bg-paper/20 rounded" />
            <div className="h-7 w-64 bg-paper/20 rounded" />
          </div>
        </div>
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-14 bg-paper/20 rounded" />
          ))}
        </div>
      </div>
    </main>
  );
}