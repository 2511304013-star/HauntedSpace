import { useCallback, useEffect, useState } from 'react';
import { Filter, RotateCcw, Skull } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import MovieCard from '../components/MovieCard';
import { GridSkeleton } from '../components/Skeletons';
import { getApiErrorMessage, moviesApi } from '../services/api';
import { HORROR_GENRES, LANGUAGES, SORT_OPTIONS } from '../utils/constants';

export default function BrowsePage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [genre, setGenre] = useState(searchParams.get('genre') || 'All');
  const [year, setYear] = useState(searchParams.get('year') || '');
  const [rating, setRating] = useState(searchParams.get('rating') || '');
  const [language, setLanguage] = useState(searchParams.get('language') || 'all');
  const [sort, setSort] = useState(searchParams.get('sort') || 'trending');
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);

  const [movies, setMovies] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Sync URL query params into state when navigating via navbar/chips
  useEffect(() => {
    setGenre(searchParams.get('genre') || 'All');
    setSort(searchParams.get('sort') || 'trending');
    setYear(searchParams.get('year') || '');
    setRating(searchParams.get('rating') || '');
    setLanguage(searchParams.get('language') || 'all');
    setPage(Number(searchParams.get('page')) || 1);
  }, [searchParams]);

  const fetchMovies = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await moviesApi.getMovies({
        genre: genre === 'All' ? undefined : genre,
        year: year || undefined,
        rating: rating || undefined,
        language: language === 'all' ? undefined : language,
        sort,
        page,
        limit: 18,
      });
      setMovies(data.movies || []);
      setTotalPages(data.totalPages || 1);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load horror catalog.'));
    } finally {
      setLoading(false);
    }
  }, [genre, year, rating, language, sort, page]);

  useEffect(() => {
    fetchMovies();
  }, [fetchMovies]);

  const updateFilter = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'All' || value === 'all') {
      next.delete(key);
    } else {
      next.set(key, String(value));
    }
    if (key !== 'page') next.delete('page');
    setSearchParams(next);
  };

  const resetFilters = () => {
    setSearchParams({});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl sm:text-5xl tracking-wider text-white">
            Browse the <span className="text-blood-hover">Nightmare Vault</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Filter by horror sub-genre, release year, minimum score, or language.
          </p>
        </div>

        <button
          type="button"
          onClick={resetFilters}
          className="self-start inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-slate-300 transition"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Filters
        </button>
      </div>

      {/* Genre Pills */}
      <div className="flex flex-wrap gap-2">
        {['All', ...HORROR_GENRES].map((g) => {
          const active = genre === g;
          return (
            <button
              key={g}
              type="button"
              onClick={() => updateFilter('genre', g)}
              className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-medium border transition ${
                active
                  ? 'bg-blood border-rose-400/50 text-white shadow-blood'
                  : 'bg-[#141020] border-white/10 text-slate-300 hover:text-white hover:border-ghost/40'
              }`}
            >
              {g}
            </button>
          );
        })}
      </div>

      {/* Filter Bar */}
      <div className="rounded-xl glass-panel p-4 grid grid-cols-2 sm:grid-cols-4 gap-3 items-center">
        <div>
          <label className="block text-[11px] uppercase tracking-wider text-slate-400 mb-1">
            Year
          </label>
          <input
            type="number"
            min={1895}
            max={2030}
            value={year}
            onChange={(e) => updateFilter('year', e.target.value)}
            placeholder="e.g. 1968"
            className="w-full px-3 py-2 rounded-xl bg-void border border-white/10 text-sm text-white placeholder:text-slate-600 focus:border-ghost focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-wider text-slate-400 mb-1">
            Min Rating
          </label>
          <select
            value={rating}
            onChange={(e) => updateFilter('rating', e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-void border border-white/10 text-sm text-white focus:border-ghost focus:outline-none"
          >
            <option value="">Any Rating</option>
            <option value="8">8.0+ Masterpiece</option>
            <option value="7">7.0+ Great</option>
            <option value="6">6.0+ Solid</option>
            <option value="5">5.0+ Cult</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-wider text-slate-400 mb-1">
            Language
          </label>
          <select
            value={language}
            onChange={(e) => updateFilter('language', e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-void border border-white/10 text-sm text-white focus:border-ghost focus:outline-none"
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] uppercase tracking-wider text-slate-400 mb-1">
            Sort By
          </label>
          <select
            value={sort}
            onChange={(e) => updateFilter('sort', e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-void border border-white/10 text-sm text-white focus:border-ghost focus:outline-none"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <GridSkeleton count={12} />
      ) : error ? (
        <div className="rounded-xl border border-blood/40 bg-blood/10 p-8 text-center">
          <p className="text-rose-200 font-medium">{error}</p>
          <button
            type="button"
            onClick={fetchMovies}
            className="mt-4 px-5 py-2 rounded-xl bg-blood text-white text-sm font-semibold"
          >
            Try Again
          </button>
        </div>
      ) : movies.length === 0 ? (
        <div className="rounded-xl border border-white/10 bg-white/[0.02] p-12 text-center">
          <Skull className="w-12 h-12 text-slate-500 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-white">No Horrors Found</h3>
          <p className="text-sm text-slate-400 mt-1">
            Try loosening your filters to uncover more films from the dark.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blood text-white text-sm font-semibold"
          >
            <Filter className="w-4 h-4" />
            Clear All Filters
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-5">
            {movies.map((movie) => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-8">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => updateFilter('page', page - 1)}
                className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 disabled:opacity-40 border border-white/10 text-sm text-slate-200 transition"
              >
                Previous
              </button>
              <span className="px-4 py-2 text-sm text-slate-400">
                Page <span className="text-white font-semibold">{page}</span> of {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => updateFilter('page', page + 1)}
                className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 disabled:opacity-40 border border-white/10 text-sm text-slate-200 transition"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
