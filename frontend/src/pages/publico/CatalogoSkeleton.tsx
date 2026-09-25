export function ExcursionCardSkeleton() {
  return (
    <div className="animate-pulse overflow-hidden rounded-xl border border-outline-variant/50 bg-surface-container-lowest shadow-sm flex flex-col">
      <div className="h-64 bg-surface-container" />
      <div className="space-y-3 p-6">
        <div className="h-4 w-3/4 rounded bg-surface-container" />
        <div className="h-3 w-1/2 rounded bg-surface-container-low" />
        <div className="h-3 w-1/3 rounded bg-surface-container-low" />
        <div className="pt-4 mt-2 border-t border-outline-variant/30 flex justify-between">
          <div className="h-3 w-1/3 rounded bg-surface-container-low" />
          <div className="h-8 w-24 rounded-lg bg-surface-container" />
        </div>
      </div>
    </div>
  );
}

export function TrasladoCardSkeleton() {
  return (
    <div className="flex animate-pulse items-center gap-5 rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-6">
      <div className="h-14 w-14 flex-shrink-0 rounded-lg bg-surface-container" />
      <div className="flex-1 space-y-2">
        <div className="h-4 w-2/3 rounded bg-surface-container" />
        <div className="h-3 w-1/2 rounded bg-surface-container-low" />
        <div className="h-3 w-1/4 rounded bg-surface-container-low" />
      </div>
      <div className="h-9 w-20 flex-shrink-0 rounded-lg bg-surface-container" />
    </div>
  );
}
