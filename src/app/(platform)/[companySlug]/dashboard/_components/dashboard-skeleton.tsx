export function DashboardSkeleton() {
  return (
    <div
      className="space-y-4 animate-pulse motion-reduce:animate-none"
      aria-label="Carregando métricas do dashboard"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-12">
        <div className="h-[132px] rounded-[20px] border border-border/85 bg-card p-5 sm:col-span-2 xl:col-span-6">
          <div className="h-6 w-44 rounded-lg bg-muted" />
          <div className="mt-4 h-2.5 w-full rounded-full bg-muted" />
          <div className="mt-4 flex gap-4">
            <div className="h-3.5 w-24 rounded bg-muted" />
            <div className="h-3.5 w-20 rounded bg-muted" />
            <div className="h-3.5 w-20 rounded bg-muted" />
          </div>
        </div>
        {[0, 1, 2].map((item) => (
          <div
            key={item}
            className="flex h-[132px] flex-col justify-between rounded-[20px] border border-border/85 bg-card p-5 xl:col-span-2"
          >
            <div className="flex items-center justify-between">
              <div className="h-3.5 w-16 rounded bg-muted" />
              <div className="h-8 w-8 rounded-lg bg-muted" />
            </div>
            <div className="space-y-1.5">
              <div className="h-7 w-16 rounded-lg bg-muted" />
              <div className="h-3 w-20 rounded bg-muted" />
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {[0, 1].map((item) => (
          <div
            key={item}
            className="h-[256px] rounded-[20px] border border-border/85 bg-card p-5 lg:col-span-6"
          >
            <div className="h-5 w-44 rounded bg-muted" />
            <div className="mt-2 h-3.5 w-52 rounded bg-muted" />
            <div className="mt-5 h-36 w-full rounded-xl bg-muted/70" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {[0, 1, 2].map((item) => (
          <div
            key={item}
            className="h-[268px] rounded-[20px] border border-border/85 bg-card p-5 lg:col-span-4"
          >
            <div className="h-5 w-36 rounded bg-muted" />
            <div className="mt-2 h-3.5 w-44 rounded bg-muted" />
            <div className="mt-5 h-40 w-full rounded-xl bg-muted/70" />
          </div>
        ))}
      </div>
    </div>
  );
}
