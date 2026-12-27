export function TableSkeleton({ rows = 5, cols = 6 }) {
  return (
    <div className="p-4 space-y-3">
      {Array.from({ length: rows }).map((_, rIdx) => (
        <div key={rIdx} className="grid gap-3" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
          {Array.from({ length: cols }).map((__, cIdx) => (
            <div key={cIdx} className="skeleton h-5 w-full rounded-md" />
          ))}
        </div>
      ))}
    </div>
  );
}

export function CardsSkeleton({ count = 4 }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="page-card p-5 space-y-3">
          <div className="skeleton h-3 w-24" />
          <div className="skeleton h-8 w-20" />
          <div className="skeleton h-3 w-32" />
        </div>
      ))}
    </div>
  );
}

export default TableSkeleton;
