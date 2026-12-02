export default function DashboardLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="space-y-2 pt-2">
        <div className="h-8 w-56 rounded-lg bg-slate-200/80" />
        <div className="h-4 w-40 rounded-md bg-slate-200/60" />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-28 rounded-2xl bg-white border border-slate-100 p-4 shadow-sm space-y-3">
            <div className="h-3 w-20 rounded bg-slate-200/80" />
            <div className="h-7 w-16 rounded bg-slate-200" />
            <div className="h-3 w-24 rounded bg-slate-100" />
          </div>
        ))}
      </div>

      <div className="h-64 rounded-3xl bg-white border border-slate-100 p-5 shadow-sm space-y-4">
        <div className="h-5 w-36 rounded bg-slate-200/80" />
        <div className="h-40 rounded-xl bg-slate-100" />
      </div>
    </div>
  )
}
