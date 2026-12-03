import { useEffect, useState } from 'react';
import { Ghost, Search as SearchIcon, X } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import MovieCard from '../components/MovieCard';
import { GridSkeleton } from '../components/Skeletons';
import { useDebounce } from '../hooks/useDebounce';
import { getApiErrorMessage, moviesApi } from '../services/api';

const QUICK_SUGGESTIONS = [
  'Living Dead',
  'Nosferatu',
  'Vampire',
  'Haunted',
  'Zombie',
  'Carnival',
  'Castle',
];

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const debouncedQuery = useDebounce(query, 350);

  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const trimmed = debouncedQuery.trim();
    if (trimmed) {
      setSearchParams({ q: trimmed }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }

    if (!trimmed) {
      setResults([]);
      setError('');
      return;
    }

    let active = true;
    setLoading(true);
    setError('');
    moviesApi
      .search(trimmed)
      .then((data) => {
        if (active) setResults(data.movies || []);
      })
      .catch((err) => {
        if (active) setError(getApiErrorMessage(err, 'Search failed.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [debouncedQuery, setSearchParams]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16 space-y-6">
      <div className="max-w-2xl">
        <h1 className="font-display text-4xl sm:text-5xl tracking-wider text-white">
          Summon a <span className="text-ghost">Nightmare</span>
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Live search across public-domain vault films and TMDB horror titles.
        </p>

        <div className="relative mt-5">
          <SearchIcon className="w-5 h-5 text-ghost absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by title, director, monster, or keyword..."
            className="w-full pl-12 pr-11 py-3.5 rounded-xl bg-[#13101D] border border-white/15 focus:border-ghost/60 focus:outline-none text-white placeholder:text-slate-500 shadow-card"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-white"
              aria-label="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 mt-3">
          <span className="text-xs text-slate-500">Try:</span>
          {QUICK_SUGGESTIONS.map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => setQuery(term)}
              className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-blood/75 text-xs text-slate-300 hover:text-white transition"
            >
              {term}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <GridSkeleton count={6} />
      ) : error ? (
        <div className="rounded-xl border border-blood/40 bg-blood/10 p-6 text-rose-200 text-sm">
          {error}
        </div>
      ) : !debouncedQuery.trim() ? (
        <div className="rounded-xl border border-white/10 bg-white/[0.02] p-12 text-center">
          <Ghost className="w-12 h-12 text-ghost/60 mx-auto mb-3" />
          <p className="text-slate-300 font-medium">Type a title or keyword to search the void.</p>
        </div>
      ) : results.length === 0 ? (
        <div className="rounded-xl border border-white/10 bg-white/[0.02] p-12 text-center">
          <p className="text-white font-semibold">
            No horror movies matched &ldquo;{debouncedQuery}&rdquo;.
          </p>
          <p className="text-xs text-slate-400 mt-1">
            Check your spelling or try a broader sub-genre keyword.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-xs uppercase tracking-widest text-slate-400">
            Found {results.length} {results.length === 1 ? 'title' : 'titles'}
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-5">
            {results.map((movie) => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
