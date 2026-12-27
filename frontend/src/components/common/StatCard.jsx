export default function StatCard({ title, value, subtitle, icon: Icon, accent = 'bg-primary/10 text-primary' }) {
  return (
    <div className="page-card p-5 flex items-start justify-between gap-4">
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wider text-base-content/55">
          {title}
        </p>
        <p className="text-2xl sm:text-3xl font-bold mt-1.5 tracking-tight truncate">
          {value}
        </p>
        {subtitle && (
          <p className="text-xs text-base-content/60 mt-1 truncate">{subtitle}</p>
        )}
      </div>
      {Icon && (
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${accent}`}>
          <Icon className="w-5 h-5" />
        </div>
      )}
    </div>
  );
}
