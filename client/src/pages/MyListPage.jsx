import { Bookmark, Compass } from 'lucide-react';
import { Link } from 'react-router-dom';
import MovieCard from '../components/MovieCard';
import { useAuth } from '../context/AuthContext';

export default function MyListPage() {
  const { myList } = useAuth();

  const normalizedMovies = myList.map((item) => ({
    id: item.movieId,
    title: item.movieSnapshot?.title || 'Untitled',
    posterUrl: item.movieSnapshot?.posterUrl || '',
    backdropUrl: item.movieSnapshot?.backdropUrl || '',
    releaseYear: item.movieSnapshot?.releaseYear,
    runtime: item.movieSnapshot?.runtime || 90,
    genres: item.movieSnapshot?.genres || ['Horror'],
    scareRating: item.movieSnapshot?.scareRating || 3,
    tmdbRating: item.movieSnapshot?.tmdbRating || 7.0,
    jumpScareWarning: Boolean(item.movieSnapshot?.jumpScareWarning),
    sourceType: item.movieSnapshot?.sourceType || 'public_domain',
    playable: item.movieSnapshot?.sourceType !== 'tmdb',
  }));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16 space-y-6">
      <div className="flex items-center gap-3">
        <Bookmark className="w-7 h-7 text-ghost" />
        <div>
          <h1 className="font-display text-4xl tracking-wider text-white">My List</h1>
          <p className="text-sm text-slate-400">
            Your personally curated vault of midnight terrors ({normalizedMovies.length}).
          </p>
        </div>
      </div>

      {normalizedMovies.length === 0 ? (
        <div className="rounded-xl border border-white/10 bg-white/[0.02] p-12 text-center space-y-4">
          <Bookmark className="w-12 h-12 text-slate-500 mx-auto" />
          <h2 className="text-lg font-semibold text-white">Your Watchlist Is Empty</h2>
          <p className="text-sm text-slate-400 max-w-md mx-auto">
            Click the bookmark icon on any horror movie to save it here for a stormy night.
          </p>
          <Link
            to="/browse"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blood hover:bg-blood-hover text-white text-sm font-semibold shadow-blood transition"
          >
            <Compass className="w-4 h-4" />
            Explore Movies
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-5">
          {normalizedMovies.map((movie) => (
            <MovieCard key={movie.id} movie={movie} />
          ))}
        </div>
      )}
    </div>
  );
}
