export default function SkeletonLoader() {
  return (
    <div className="flex flex-col gap-8 w-full max-w-6xl mx-auto px-6 py-8">
      {/* VibeMeter skeleton */}
      <div className="flex justify-center">
        <div
          className="rounded-2xl p-8 w-full max-w-md animate-pulse"
          style={{ background: "var(--bg-card)" }}
        >
          <div className="h-40 rounded-xl mb-4" style={{ background: "var(--bg-card-hover)" }} />
          <div className="h-6 w-32 mx-auto rounded" style={{ background: "var(--bg-card-hover)" }} />
        </div>
      </div>

      {/* DailyBrief skeleton */}
      <div
        className="rounded-xl p-6 animate-pulse"
        style={{ background: "var(--bg-card)" }}
      >
        <div className="h-3 w-24 rounded mb-4" style={{ background: "var(--bg-card-hover)" }} />
        <div className="space-y-3">
          <div className="h-5 w-full rounded" style={{ background: "var(--bg-card-hover)" }} />
          <div className="h-5 w-5/6 rounded" style={{ background: "var(--bg-card-hover)" }} />
          <div className="h-5 w-4/6 rounded" style={{ background: "var(--bg-card-hover)" }} />
        </div>
      </div>

      {/* NewsGrid skeleton */}
      <div>
        <div className="h-4 w-40 rounded mb-6 animate-pulse" style={{ background: "var(--bg-card-hover)" }} />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="rounded-xl p-5 animate-pulse"
              style={{ background: "var(--bg-card)" }}
            >
              <div className="flex justify-between mb-3">
                <div className="h-5 w-24 rounded-full" style={{ background: "var(--bg-card-hover)" }} />
                <div className="h-5 w-12 rounded" style={{ background: "var(--bg-card-hover)" }} />
              </div>
              <div className="h-5 w-full rounded mb-2" style={{ background: "var(--bg-card-hover)" }} />
              <div className="h-5 w-3/4 rounded mb-3" style={{ background: "var(--bg-card-hover)" }} />
              <div className="space-y-2 mb-4">
                <div className="h-4 w-full rounded" style={{ background: "var(--bg-card-hover)" }} />
                <div className="h-4 w-5/6 rounded" style={{ background: "var(--bg-card-hover)" }} />
              </div>
              <div className="h-3 w-full rounded mb-4" style={{ background: "var(--bg-card-hover)" }} />
              <div className="h-3 w-20 rounded" style={{ background: "var(--bg-card-hover)" }} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
