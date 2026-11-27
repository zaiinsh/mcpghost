/** Skeleton loading — never a bare spinner. */
export function Skeleton({ width = "100%", height = 14, radius = 6 }: { width?: string | number; height?: string | number; radius?: number }) {
  return <div className="zeej-skeleton" style={{ width, height, borderRadius: radius }} aria-hidden />;
}

/** Skeleton for a whole card (title + lines), matching the card shape. */
export function SkeletonCard({ lines = 3 }: { lines?: number }) {
  return (
    <div className="zeej-card" aria-label="Loading">
      <Skeleton width="45%" height={16} />
      <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 12 }}>
        {Array.from({ length: lines }).map((_, i) => (
          <Skeleton key={i} width={i === lines - 1 ? "70%" : "100%"} height={12} />
        ))}
      </div>
    </div>
  );
}
