import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import MovieCard from './MovieCard';

export default function CarouselRow({
  title,
  subtitle,
  movies = [],
  viewAllTo,
  progressMap = {},
}) {
  const scrollerRef = useRef(null);

  if (!movies || movies.length === 0) return null;

  const scrollByAmount = (dir) => {
    if (!scrollerRef.current) return;
    const width = scrollerRef.current.clientWidth;
    scrollerRef.current.scrollBy({
      left: dir * Math.max(320, width * 0.78),
      behavior: 'smooth',
    });
  };

  return (
    <section className="relative py-5">
      <div className="flex items-end justify-between gap-4 mb-4 px-1">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl tracking-wider text-white flex items-center gap-2.5">
            <span>{title}</span>
          </h2>
          {subtitle && <p className="text-xs sm:text-sm text-slate-400 mt-0.5">{subtitle}</p>}
        </div>

        <div className="flex items-center gap-2">
          {viewAllTo && (
            <Link
              to={viewAllTo}
              className="text-xs sm:text-sm text-ghost hover:text-white transition mr-2 font-medium"
            >
              View all →
            </Link>
          )}
          <button
            type="button"
            onClick={() => scrollByAmount(-1)}
            className="hidden sm:flex items-center justify-center w-9 h-9 rounded-full bg-white/5 hover:bg-blood border border-white/10 text-slate-200 transition"
            aria-label={`Scroll ${title} left`}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollByAmount(1)}
            className="hidden sm:flex items-center justify-center w-9 h-9 rounded-full bg-white/5 hover:bg-blood border border-white/10 text-slate-200 transition"
            aria-label={`Scroll ${title} right`}
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div
        ref={scrollerRef}
        className="flex gap-4 overflow-x-auto no-scrollbar scroll-smooth pb-2"
      >
        {movies.map((movie) => (
          <div
            key={movie.id}
            className="w-[162px] sm:w-[190px] md:w-[210px] shrink-0"
          >
            <MovieCard
              movie={movie}
              progressPercent={progressMap[movie.id]}
            />
          </div>
        ))}
      </div>
    </section>
  );
}
