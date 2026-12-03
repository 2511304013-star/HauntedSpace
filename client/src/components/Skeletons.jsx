export function HeroSkeleton() {
  return (
    <div className="relative h-[78vh] min-h-[520px] max-h-[760px] w-full overflow-hidden rounded-b-3xl bg-[#110D1B] animate-pulse">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex flex-col justify-end pb-16">
        <div className="h-5 w-44 rounded-full bg-white/10 mb-4" />
        <div className="h-12 w-2/3 max-w-xl rounded-xl bg-white/10 mb-4" />
        <div className="h-4 w-full max-w-lg rounded bg-white/10 mb-2" />
        <div className="h-4 w-3/4 max-w-md rounded bg-white/10 mb-7" />
        <div className="flex gap-3">
          <div className="h-12 w-36 rounded-xl bg-blood/40" />
          <div className="h-12 w-36 rounded-xl bg-white/10" />
        </div>
      </div>
    </div>
  );
}

export function CardSkeleton() {
  return (
    <div className="rounded-xl bg-[#13101D] border border-white/5 overflow-hidden animate-pulse">
      <div className="aspect-[2/3] bg-white/5" />
      <div className="p-3 space-y-2">
        <div className="h-4 w-3/4 rounded bg-white/10" />
        <div className="h-3 w-1/2 rounded bg-white/5" />
      </div>
    </div>
  );
}

export function CarouselSkeleton({ count = 6 }) {
  return (
    <div className="py-5 space-y-4">
      <div className="h-7 w-52 rounded-lg bg-white/10 animate-pulse" />
      <div className="flex gap-4 overflow-hidden">
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="w-[162px] sm:w-[190px] md:w-[210px] shrink-0">
            <CardSkeleton />
          </div>
        ))}
      </div>
    </div>
  );
}

export function GridSkeleton({ count = 12 }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-5">
      {Array.from({ length: count }).map((_, i) => (
        <CardSkeleton key={i} />
      ))}
    </div>
  );
}
